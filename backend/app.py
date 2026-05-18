"""
Flask backend service for solar image segmentation.

This entrypoint serves the CH/AR model family. Galaxy and flare models are
exposed via separate backend services so they can be started and scaled
independently.
"""

import os
import re
import zlib
import base64
from datetime import datetime
from io import BytesIO

# Set matplotlib backend to 'Agg' before importing pyplot to avoid Tkinter threading issues
import matplotlib
matplotlib.use('Agg')

import torch
import numpy as np
import matplotlib.pyplot as plt
import matplotlib.patches as patches
import cv2
from PIL import Image
from skimage.measure import label, regionprops
from astropy.time import Time
from sunpy.coordinates.sun import B0, P
from torchvision import transforms
import segmentation_models_pytorch as smp
from flask import Flask, request, jsonify
from flask_cors import CORS

# ============================================
# Constants
# ============================================
R_SUN_Mm = 696                    # Solar radius in Mm
min_area_px = 50                  # Minimum pixel area to consider
shrink_factor_suvi = 0.93         # Shrink factor for SUVI disk
image_size = (512, 512)           # Image size for resizing

# Morphological kernels
close_kernel = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (25, 25))
open_kernel = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (5, 5))

# Model paths - configure these for your environment
MODEL_WEIGHTS_PATH = os.environ.get('MODEL_WEIGHTS_PATH', './models')
AR_MODEL_PATH = os.path.join(MODEL_WEIGHTS_PATH, 'checkpoint_epoch_51.pth.tar')
CH_MODEL_PATH = os.path.join(MODEL_WEIGHTS_PATH, 'GAN_epoch39_IoU0.7187.pth')


# ============================================
# Helper Functions
# ============================================

def decode_base64_image(base64_string):
    """Decode base64 image to PIL Image."""
    if ',' in base64_string:
        base64_string = base64_string.split(',')[1]
    image_data = base64.b64decode(base64_string)
    image = Image.open(BytesIO(image_data))
    return image


def encode_image_to_base64(image, format='PNG'):
    """Encode PIL Image to base64 string."""
    buffer = BytesIO()
    image.save(buffer, format=format)
    return base64.b64encode(buffer.getvalue()).decode('utf-8')


def compress_mask(mask_array):
    """Compress mask array using zlib and encode to base64."""
    mask_bytes = mask_array.astype(np.uint8).tobytes()
    compressed = zlib.compress(mask_bytes)
    return base64.b64encode(compressed).decode('utf-8')


# ============================================
# Solar Disk Detection
# ============================================

def detect_aia_disk_hough(img):
    """Detect solar disk in AIA image using Hough circles."""
    if img.dtype != np.uint8:
        img_u8 = cv2.normalize(img, None, 0, 255, cv2.NORM_MINMAX).astype(np.uint8)
    else:
        img_u8 = img
    
    circles = cv2.HoughCircles(
        img_u8,
        cv2.HOUGH_GRADIENT,
        dp=1,
        minDist=img_u8.shape[0] // 2,
        param1=50,
        param2=30,
        minRadius=int(img_u8.shape[0] * 0.3),
        maxRadius=int(img_u8.shape[0] * 0.6)
    )
    
    if circles is not None:
        circles = np.round(circles[0, :]).astype(int)
        cx, cy, r = circles[0]
        return cx, cy, r
    
    # Fallback to center estimation
    h, w = img.shape[:2]
    return w // 2, h // 2, min(w, h) // 2 - 10


def detect_suvi_disk_precise(img):
    """Detect solar disk in SUVI image."""
    if img.dtype != np.uint8:
        img_u8 = cv2.normalize(img, None, 0, 255, cv2.NORM_MINMAX).astype(np.uint8)
    else:
        img_u8 = img
    
    _, binary = cv2.threshold(img_u8, 10, 255, cv2.THRESH_BINARY)
    contours, _ = cv2.findContours(binary, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
    
    if contours:
        largest = max(contours, key=cv2.contourArea)
        (cx, cy), radius = cv2.minEnclosingCircle(largest)
        return int(cx), int(cy), int(radius)
    
    h, w = img.shape[:2]
    return w // 2, h // 2, min(w, h) // 2 - 10


# ============================================
# Structure Analysis
# ============================================

def analyze_structures(image, pred_bin, instrument, date, time):
    """
    Analyze solar structures and return statistics.
    
    Returns dict with:
      - obs_time, B0_deg, P_deg
      - regions (list of detected structures with coordinates)
    """
    dt = datetime.strptime(f"{date} {time}", "%Y-%m-%d %H:%M:%S")
    obs_time = dt.isoformat() + 'Z'
    
    # Compute solar tilt parameters
    t = Time(dt.isoformat(), scale='utc')
    B0_deg = B0(t).value
    P_deg = P(t).value
    
    # Get numpy arrays
    img = image.squeeze().cpu().numpy() if torch.is_tensor(image) else image
    mask = pred_bin.squeeze().cpu().numpy() if torch.is_tensor(pred_bin) else pred_bin
    
    mask_bin = (mask > 0).astype(np.uint8)
    
    # Detect solar disk
    if instrument.lower() == 'aia':
        cx, cy, r_px = detect_aia_disk_hough(img)
    else:
        cx, cy, r_px = detect_suvi_disk_precise(img)
        r_px *= shrink_factor_suvi
    
    scale = R_SUN_Mm / r_px  # Mm per pixel
    
    # Morphological cleaning
    m_closed = cv2.morphologyEx(mask_bin, cv2.MORPH_CLOSE, close_kernel)
    m_proc = cv2.morphologyEx(m_closed, cv2.MORPH_OPEN, open_kernel)
    
    # Label and filter regions
    labeled = label(m_proc, connectivity=2)
    regions = []
    
    for prop in regionprops(labeled):
        if prop.area < min_area_px:
            continue
        
        # Compute metrics
        area_mm2 = prop.area * scale ** 2
        cy_px, cx_px = prop.centroid
        x_mm = (cx_px - cx) * scale
        y_mm = (cy - cy_px) * scale
        
        # Correct for tilt and compute heliographic coords
        B0_rad = np.radians(B0_deg)
        P_rad = np.radians(P_deg)
        xp = x_mm * np.cos(P_rad) + y_mm * np.sin(P_rad)
        yp = -x_mm * np.sin(P_rad) + y_mm * np.cos(P_rad)
        
        lat_rad = np.arcsin(np.clip(yp / R_SUN_Mm, -1, 1)) + B0_rad
        cos_lat = np.cos(lat_rad)
        lon_rad = np.arcsin(np.clip(xp / (R_SUN_Mm * max(cos_lat, 0.001)), -1, 1))
        
        lat_deg = np.degrees(lat_rad)
        lon_deg = np.degrees(lon_rad)
        
        regions.append({
            'label': int(prop.label),
            'area_mm2': float(area_mm2),
            'centroid_px': [float(cx_px), float(cy_px)],
            'offset_Mm': [float(x_mm), float(y_mm)],
            'latitude': float(lat_deg),
            'longitude': float(lon_deg)
        })
    
    return {
        'obs_time': obs_time,
        'instrument': instrument,
        'B0_deg': float(B0_deg),
        'P_deg': float(P_deg),
        'regions': regions,
        'holes': regions  # For backward compatibility
    }


# ============================================
# Visualization
# ============================================

def create_visualization(image, pred_bin, instrument, stats, tasktype):
    """Create visualization with detected structures."""
    img = image.squeeze().cpu().numpy() if torch.is_tensor(image) else image
    mask = pred_bin.squeeze().cpu().numpy() if torch.is_tensor(pred_bin) else pred_bin
    
    fig, axs = plt.subplots(1, 3, figsize=(15, 5))
    
    vmin, vmax = img.min(), img.max()
    h, w = img.shape
    
    # Calculate solar disk parameters
    center_x, center_y = w / 2, h / 2
    radius = min(w, h) / 2 * (shrink_factor_suvi if instrument == 'suvi' else 1.0) * 0.95
    
    # Original image
    axs[0].imshow(img, cmap='gray', vmin=vmin, vmax=vmax)
    axs[0].set_title('Input Image')
    axs[0].axis('off')
    
    # Prediction mask
    axs[1].imshow(mask, cmap='gray')
    axs[1].set_title('Prediction Mask')
    axs[1].axis('off')
    
    # Overlay with detections
    axs[2].imshow(img, cmap='gray', vmin=vmin, vmax=vmax)
    
    # Add solar limb circle (white)
    limb_circle = patches.Circle(
        (center_x, center_y), 
        radius, 
        fill=False, 
        edgecolor='white', 
        linewidth=1.5,
        linestyle='-'
    )
    axs[2].add_patch(limb_circle)
    
    # Find contours of detected structures and draw red outlines
    mask_uint8 = (mask * 255).astype(np.uint8)
    contours, _ = cv2.findContours(mask_uint8, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
    
    for contour in contours:
        if cv2.contourArea(contour) >= min_area_px:
            # Convert contour to matplotlib format
            contour_points = contour.squeeze()
            if len(contour_points.shape) == 2 and len(contour_points) > 2:
                # Close the contour by appending the first point
                contour_closed = np.vstack([contour_points, contour_points[0]])
                axs[2].plot(contour_closed[:, 0], contour_closed[:, 1], 
                           color='red', linewidth=1.5)
    
    # Add region labels with detailed info
    for region in stats.get('regions', []):
        cx, cy = region['centroid_px']
        label_num = region['label']
        area = region.get('area_mm2', 0)
        lat = region.get('latitude', 0)
        lon = region.get('longitude', 0)
        
        # Format label text with area and coordinates
        label_text = f"{label_num}: {area:.1f}Mm²\n{lat:.1f}°, {lon:.1f}°"
        
        axs[2].annotate(
            label_text,
            (cx, cy),
            color='yellow',
            fontsize=7,
            fontweight='bold',
            ha='center',
            va='center',
        )
    
    axs[2].set_title(f'Image with detected structures')
    axs[2].axis('off')
    
    plt.tight_layout()
    
    buffer = BytesIO()
    plt.savefig(buffer, format='png', bbox_inches='tight', dpi=100)
    buffer.seek(0)
    encoded = base64.b64encode(buffer.read()).decode('utf-8')
    plt.close(fig)
    
    return encoded


# ============================================
# Model Loading and Inference
# ============================================

def load_model(tasktype, device):
    """Load the appropriate model for the task type."""
    generator = smp.Unet(
        encoder_name='resnet34',
        encoder_weights='imagenet',
        in_channels=1,
        classes=1,
        activation='sigmoid' if tasktype == 'AR' else None,
        decoder_attention_type='scse'
    ).to(device)
    
    if tasktype == 'AR':
        model_path = AR_MODEL_PATH
        checkpoint = torch.load(model_path, map_location=device)
        generator.load_state_dict(checkpoint['generator_state_dict'])
    else:
        model_path = CH_MODEL_PATH
        checkpoint = torch.load(model_path, map_location=device)
        generator.load_state_dict(checkpoint['G'])
    
    generator.eval()
    return generator


def get_threshold_value(threshold_param, tasktype):
    """Convert threshold parameter to numeric value."""
    if tasktype == 'AR':
        thresholds = {
            'conservative': 0.01,
            'medium': 0.4,
            'non-conservative': 0.9
        }
    else:  # CH
        thresholds = {
            'conservative': 0.0001,
            'medium': 0.5,
            'non-conservative': 0.99
        }
    return thresholds.get(threshold_param, 0.5)


# ============================================
# Flask Application
# ============================================

app = Flask("SCSSNet")
CORS(app)


@app.route('/predict', methods=['POST'])
def predict():
    """
    Main prediction endpoint.
    
    Expected JSON body:
    {
        "image": "<base64 encoded image>",
        "threshold": "conservative" | "medium" | "non-conservative",
        "tasktype": "CH" | "AR",
        "instrument": "aia" | "suvi",
        "date": "YYYY-MM-DD",
        "time": "HH:MM:SS"
    }
    """
    try:
        device = torch.device('cuda' if torch.cuda.is_available() else 'cpu')
        data = request.get_json()
        
        # Validate required fields
        required_fields = ['image', 'threshold', 'tasktype', 'instrument']
        for field in required_fields:
            if field not in data:
                return jsonify({'error': f'Missing required field: {field}'}), 400
        
        # Extract parameters
        image_b64 = data['image']
        threshold_param = data['threshold']
        tasktype = data['tasktype']
        instrument = data['instrument']
        date = data.get('date', datetime.now().strftime('%Y-%m-%d'))
        time_str = data.get('time', datetime.now().strftime('%H:%M:%S'))
        
        # Decode and preprocess image
        image = decode_base64_image(image_b64).convert('L')
        
        transform = transforms.Compose([
            transforms.ToTensor(),
            transforms.Normalize((0.5,), (0.5,))
        ])
        input_tensor = transform(image)
        
        # Get threshold value
        threshold = get_threshold_value(threshold_param, tasktype)
        
        # Load model and run inference
        generator = load_model(tasktype, device)
        
        with torch.no_grad():
            pred = generator(input_tensor.unsqueeze(0).to(device))
            pred_bin = (pred > threshold).float()
        
        # Analyze structures
        stats = analyze_structures(input_tensor, pred_bin, instrument, date, time_str)
        
        # Create visualization
        encoded_image = create_visualization(input_tensor, pred_bin, instrument, stats, tasktype)
        
        # Compress mask
        mask_array = pred_bin.squeeze().cpu().numpy().astype(np.uint8)
        encoded_mask = compress_mask(mask_array)
        
        # Prepare response (compatible with both old and new frontend)
        response = {
            'image': f'data:image/png;base64,{encoded_image}',
            'mask': encoded_mask,
            'mask_shape': list(mask_array.shape),
            'threshold': threshold,
            'tasktype': tasktype,
            'instrument': instrument,
            'date': date,
            'time': time_str,
            'stats': stats
        }
        
        return jsonify(response)
    
    except Exception as e:
        import traceback
        traceback.print_exc()
        return jsonify({'error': str(e)}), 500


@app.route('/health', methods=['GET'])
def health():
    """Health check endpoint."""
    device = 'cuda' if torch.cuda.is_available() else 'cpu'
    return jsonify({
        'status': 'healthy',
        'version': '2.1.0',
        'device': device,
        'models': {
            'AR': os.path.exists(AR_MODEL_PATH),
            'CH': os.path.exists(CH_MODEL_PATH)
        }
    })


@app.route('/thresholds', methods=['GET'])
def get_thresholds():
    """Get available threshold options."""
    return jsonify({
        'thresholds': [
            {'value': 'conservative', 'label': 'Conservative', 'description': 'Fewer, more certain regions'},
            {'value': 'medium', 'label': 'Medium', 'description': 'Balanced detection'},
            {'value': 'non-conservative', 'label': 'Non-conservative', 'description': 'More, possibly less certain regions'}
        ]
    })


if __name__ == '__main__':
    print("=" * 50)
    print("AstroHub Solar Segmentation Service")
    print("=" * 50)
    print(f"Device: {'CUDA' if torch.cuda.is_available() else 'CPU'}")
    print(f"AR Model: {AR_MODEL_PATH} ({'Found' if os.path.exists(AR_MODEL_PATH) else 'Not found'})")
    print(f"CH Model: {CH_MODEL_PATH} ({'Found' if os.path.exists(CH_MODEL_PATH) else 'Not found'})")
    print()
    print("Endpoints:")
    print("  POST /predict   - Run solar segmentation")
    print("  GET  /health    - Health check")
    print("  GET  /thresholds - Available thresholds")
    print("=" * 50)
    app.run(host='0.0.0.0', port=5001, debug=True)
