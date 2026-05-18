"""
Flask backend service for galaxy detection.

This service is isolated from solar segmentation so it can be scaled and
restarted independently.
"""

import base64
import os
from io import BytesIO

import torch
from flask import Flask, jsonify, request
from flask_cors import CORS
from PIL import Image


MODEL_WEIGHTS_PATH = os.environ.get("MODEL_WEIGHTS_PATH", "./models")
GALAXY_MODEL_PATH = os.path.join(MODEL_WEIGHTS_PATH, "best.pt")
GALAXY_CONF_THRESHOLD = 0.3
GALAXY_IOU_THRESHOLD = 0.25
GALAXY_IMG_SIZE = 1280


def decode_base64_image(base64_string):
    if "," in base64_string:
        base64_string = base64_string.split(",")[1]
    image_data = base64.b64decode(base64_string)
    return Image.open(BytesIO(image_data))


app = Flask("AstroHubGalaxy")
CORS(app)

_model = None


def get_model():
    global _model
    if _model is None:
        _model = torch.hub.load(
            "ultralytics/yolov5",
            "custom",
            path=GALAXY_MODEL_PATH,
            force_reload=False,
        )
        _model.conf = GALAXY_CONF_THRESHOLD
        _model.iou = GALAXY_IOU_THRESHOLD
        _model.max_det = 100
    return _model


@app.route("/predict_galaxy", methods=["POST"])
def predict_galaxy():
    try:
        data = request.get_json() or {}

        if "image" not in data:
            return jsonify({"error": "Missing required field: image"}), 400

        image = decode_base64_image(data["image"]).convert("RGB")
        results = get_model()(image, size=GALAXY_IMG_SIZE)

        detections = []
        df = results.pandas().xyxy[0]

        for _, row in df.iterrows():
            x1, y1, x2, y2 = row["xmin"], row["ymin"], row["xmax"], row["ymax"]
            detections.append(
                {
                    "confidence": float(row["confidence"]),
                    "x_center": float((x1 + x2) / 2),
                    "y_center": float((y1 + y2) / 2),
                    "width": float(x2 - x1),
                    "height": float(y2 - y1),
                    "class": int(row["class"]),
                    "class_name": str(row["name"]),
                }
            )

        response = {
            "galaxy_detected": len(detections) > 0,
            "detections_count": len(detections),
            "max_confidence": max([d["confidence"] for d in detections], default=0.0),
            "detections": detections,
        }

        return jsonify(response)
    except Exception as exc:
        import traceback

        traceback.print_exc()
        return jsonify({"error": str(exc)}), 500


@app.route("/health", methods=["GET"])
def health():
    return jsonify(
        {
            "status": "healthy",
            "service": "galaxy",
            "model": os.path.exists(GALAXY_MODEL_PATH),
        }
    )


if __name__ == "__main__":
    print("=" * 50)
    print("AstroHub Galaxy Detection Service")
    print("=" * 50)
    print(f"Galaxy Model: {GALAXY_MODEL_PATH} ({'Found' if os.path.exists(GALAXY_MODEL_PATH) else 'Not found'})")
    print("Endpoints:")
    print("  POST /predict_galaxy - Run galaxy detection")
    print("  GET  /health         - Health check")
    print("=" * 50)
    app.run(host="0.0.0.0", port=5002, debug=True)
