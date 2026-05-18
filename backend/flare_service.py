"""
Flask backend service for flare anomaly detection.

The service owns the flare dataset and the anomaly scoring pipeline so the
frontend no longer does this work locally.
"""

import csv
import os
from pathlib import Path

import numpy as np
from flask import Flask, jsonify, request
from flask_cors import CORS


BASE_DIR = Path(__file__).resolve().parent
DEFAULT_FLARE_DATA_PATHS = [
    BASE_DIR.parent / "Frontend" / "public" / "test_data" / "flare" / "hour_stat.csv",
    Path("/app/test_data/flare/hour_stat.csv"),
]


def resolve_flare_data_path():
    configured_path = os.environ.get("FLARE_DATA_PATH")
    if configured_path:
        return Path(configured_path)

    for candidate_path in DEFAULT_FLARE_DATA_PATHS:
        if candidate_path.exists():
            return candidate_path

    return DEFAULT_FLARE_DATA_PATHS[0]


FLARE_DATA_PATH = resolve_flare_data_path()


COL = {
    "hour": 0,
    "20.27kHz_min": 1,
    "20.27kHz_max": 2,
    "20.27kHz_delta_abs": 5,
    "23.4kHz_min": 6,
    "23.4kHz_max": 7,
    "23.4kHz_delta_abs": 10,
    "22.1kHz_min": 11,
    "22.1kHz_max": 12,
    "22.1kHz_delta_abs": 15,
    "19.8kHz_min": 16,
    "19.8kHz_max": 17,
    "19.8kHz_delta_abs": 20,
    "24kHz_min": 21,
    "24kHz_max": 22,
    "24kHz_delta_abs": 25,
    "label": 26,
}


app = Flask("AstroHubFlare")
CORS(app)

_dataset_cache = None


def mean(values):
    return float(np.mean(values)) if values else 0.0


def std(values):
    if not values:
        return 1.0
    value = float(np.std(values))
    return value or 1.0


def percentile(values, p):
    if not values:
        return 0.0
    return float(np.percentile(values, p))


def load_dataset():
    global _dataset_cache
    if _dataset_cache is not None:
        return _dataset_cache

    if not FLARE_DATA_PATH.exists():
        raise FileNotFoundError(f"Flare dataset not found at {FLARE_DATA_PATH}")

    rows = []
    with FLARE_DATA_PATH.open("r", newline="", encoding="utf-8") as csv_file:
        reader = csv.reader(csv_file)
        next(reader, None)

        for columns in reader:
            if len(columns) < 27:
                continue

            rows.append(
                {
                    "hour": columns[COL["hour"]],
                    "20.27kHz_delta_abs": float(columns[COL["20.27kHz_delta_abs"]]),
                    "23.4kHz_delta_abs": float(columns[COL["23.4kHz_delta_abs"]]),
                    "22.1kHz_delta_abs": float(columns[COL["22.1kHz_delta_abs"]]),
                    "19.8kHz_delta_abs": float(columns[COL["19.8kHz_delta_abs"]]),
                    "24kHz_delta_abs": float(columns[COL["24kHz_delta_abs"]]),
                    "24kHz_min": float(columns[COL["24kHz_min"]]),
                    "label": int(float(columns[COL["label"]])),
                }
            )

    _dataset_cache = rows
    return rows


def filter_by_date_range(data, start_date_time):
    from datetime import datetime, timedelta

    start = datetime.fromisoformat(start_date_time)
    end = start + timedelta(hours=24)

    filtered = []
    for row in data:
        row_date = datetime.fromisoformat(row["hour"])
        if start <= row_date < end:
            filtered.append(row)
    return filtered


def train_model(all_data, threshold_percentile):
    features = ["20.27kHz_delta_abs", "24kHz_min"]
    normal_data = [row for row in all_data if row["label"] == 0]

    stats = {}
    for feature in features:
        values = [row[feature] for row in normal_data]
        stats[feature] = {"mean": mean(values), "std": std(values)}

    all_mse = []
    for row in all_data:
        mse = 0.0
        for feature in features:
            scaled = (row[feature] - stats[feature]["mean"]) / stats[feature]["std"]
            mse += scaled * scaled
        all_mse.append(mse / len(features))

    normal_mse = [mse for row, mse in zip(all_data, all_mse) if row["label"] == 0]
    threshold = percentile(normal_mse, threshold_percentile)
    predictions = [1 if mse > threshold else 0 for mse in all_mse]

    return predictions, all_mse, threshold


@app.route("/data", methods=["GET"])
def data():
    try:
        return jsonify({"rows": load_dataset()})
    except Exception as exc:
        return jsonify({"error": str(exc)}), 500


@app.route("/detect", methods=["POST"])
def detect():
    try:
        payload = request.get_json() or {}
        start_date_time = payload.get("startDateTime", "2013-05-07T07:00:00")
        threshold_percentile = int(payload.get("thresholdPercentile", 80))

        all_data = load_dataset()
        predictions, all_mse, threshold = train_model(all_data, threshold_percentile)

        data_with_preds = [
            {**row, "prediction": predictions[i], "mse": all_mse[i]}
            for i, row in enumerate(all_data)
        ]
        filtered = filter_by_date_range(data_with_preds, start_date_time)

        return jsonify(
            {
                "results": filtered,
                "threshold": threshold,
                "totalAnomalies": sum(1 for row in filtered if row["prediction"] == 1),
                "totalRows": len(filtered),
            }
        )
    except Exception as exc:
        import traceback

        traceback.print_exc()
        return jsonify({"error": str(exc)}), 500


@app.route("/health", methods=["GET"])
def health():
    rows = 0
    try:
        rows = len(load_dataset())
    except Exception:
        rows = 0

    return jsonify(
        {
            "status": "healthy",
            "service": "flare",
            "dataset_exists": FLARE_DATA_PATH.exists(),
            "rows": rows,
        }
    )


if __name__ == "__main__":
    print("=" * 50)
    print("AstroHub Flare Detection Service")
    print("=" * 50)
    print(f"Dataset: {FLARE_DATA_PATH} ({'Found' if FLARE_DATA_PATH.exists() else 'Not found'})")
    print("Endpoints:")
    print("  GET  /data   - Load flare dataset")
    print("  POST /detect - Run anomaly detection")
    print("  GET  /health - Health check")
    print("=" * 50)
    app.run(host="0.0.0.0", port=5003, debug=True)
