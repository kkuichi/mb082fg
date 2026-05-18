/**
 * API service for communicating with the Flask backend
 * for solar image segmentation (Coronal Holes and Active Regions)
 */

// Service-specific API URLs - can be configured via environment variables
// For production: uses Nginx proxy paths (/api/solar, /api/galaxy, /api/flare)
// For development: override with VITE_*_API_URL environment variables
const SOLAR_API_BASE_URL =
  import.meta.env.VITE_SOLAR_API_URL ||
  import.meta.env.VITE_FLASK_API_URL ||
  '/api/solar';

const GALAXY_API_BASE_URL =
  import.meta.env.VITE_GALAXY_API_URL || '/api/galaxy';

const FLARE_API_BASE_URL =
  import.meta.env.VITE_FLARE_API_URL || '/api/flare';

/**
 * Extract metadata from filename
 * Expected format: {instrument}_{tasktype}_{date}T{time}.png
 * Example: aia_ch_2019_09_10T12_00_00.png -> { instrument: 'aia', date: '2019-09-10', time: '12:00:00' }
 * Example: suvi_ar_2023_10_13T06_00_09.png -> { instrument: 'suvi', date: '2023-10-13', time: '06:00:09' }
 */
export const extractMetadataFromFilename = (filename) => {
  // Remove extension
  const nameWithoutExt = filename.replace(/\.(png|jpg|jpeg|fits)$/i, '');
  
  // Pattern: instrument_tasktype_YYYY_MM_DDTHH_MM_SS or instrument_tasktype_YYYY_MM_DDTHH_MM_SS
  const regex = /^(aia|suvi)_(?:ch|ar)_(\d{4})_(\d{2})_(\d{2})T(\d{2})_(\d{2})_(\d{2})$/i;
  const match = nameWithoutExt.match(regex);
  
  if (match) {
    const [, instrument, year, month, day, hour, minute, second] = match;
    return {
      instrument: instrument.toLowerCase(),
      date: `${year}-${month}-${day}`,
      time: `${hour}:${minute}:${second}`,
    };
  }
  
  // Fallback: try to extract what we can
  const parts = nameWithoutExt.split('_');
  const instrumentMatch = parts[0]?.toLowerCase();
  const instrument = ['aia', 'suvi'].includes(instrumentMatch) ? instrumentMatch : 'aia';
  
  // Default to current date/time if can't parse
  const now = new Date();
  return {
    instrument,
    date: now.toISOString().split('T')[0],
    time: now.toTimeString().split(' ')[0],
  };
};

/**
 * Convert file to base64 string
 */
export const fileToBase64 = (file) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      // Remove the data URL prefix (e.g., "data:image/png;base64,")
      const base64 = reader.result.split(',')[1];
      resolve(base64);
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
};

/**
 * Decompress zlib-compressed base64 mask
 */
export const decompressMask = async (compressedBase64) => {
  try {
    // Convert base64 to Uint8Array
    const binaryString = atob(compressedBase64);
    const bytes = new Uint8Array(binaryString.length);
    for (let i = 0; i < binaryString.length; i++) {
      bytes[i] = binaryString.charCodeAt(i);
    }
    
    // Use DecompressionStream for zlib (deflate) decompression
    const ds = new DecompressionStream('deflate');
    const writer = ds.writable.getWriter();
    writer.write(bytes);
    writer.close();
    
    const decompressedStream = ds.readable;
    const reader = decompressedStream.getReader();
    const chunks = [];
    
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      chunks.push(value);
    }
    
    // Combine chunks
    const totalLength = chunks.reduce((acc, chunk) => acc + chunk.length, 0);
    const result = new Uint8Array(totalLength);
    let offset = 0;
    for (const chunk of chunks) {
      result.set(chunk, offset);
      offset += chunk.length;
    }
    
    return result;
  } catch (error) {
    console.error('Failed to decompress mask:', error);
    throw new Error('Failed to decompress segmentation mask');
  }
};

/**
 * Convert decompressed mask to downloadable PNG
 */
export const maskToImageUrl = (maskData, width = 512, height = 512) => {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  
  const imageData = ctx.createImageData(width, height);
  for (let i = 0; i < maskData.length; i++) {
    const value = maskData[i] * 255;
    imageData.data[i * 4] = value;     // R
    imageData.data[i * 4 + 1] = value; // G
    imageData.data[i * 4 + 2] = value; // B
    imageData.data[i * 4 + 3] = 255;   // A
  }
  
  ctx.putImageData(imageData, 0, 0);
  return canvas.toDataURL('image/png');
};

/**
 * Send prediction request to Flask backend
 * @param {Object} params - Request parameters
 * @param {File} params.file - The image file to process
 * @param {string} params.threshold - 'conservative' | 'medium' | 'nonconservative'
 * @param {string} params.tasktype - 'CH' for Coronal Holes (model 1), 'AR' for Active Regions (model 2)
 * @param {string} params.instrument - 'aia' or 'suvi' (extracted from filename)
 * @param {string} params.date - Date in YYYY-MM-DD format
 * @param {string} params.time - Time in HH:MM:SS format
 * @returns {Promise<Object>} API response with image, mask, and stats
 */
export const predictImage = async ({ file, threshold, tasktype, instrument, date, time }) => {
  const base64Image = await fileToBase64(file);
  
  const requestBody = {
    image: base64Image,
    threshold,
    tasktype,
    instrument,
    date,
    time,
  };
  
  const response = await fetch(`${SOLAR_API_BASE_URL}/predict`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(requestBody),
  });
  
  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`API request failed: ${response.status} - ${errorText}`);
  }
  
  const result = await response.json();
  // Add original image to result for display purposes
  result.originalImage = `data:image/png;base64,${base64Image}`;
  return result;
};

/**
 * Process multiple images in parallel
 * @param {Array<Object>} requests - Array of request parameters (same as predictImage)
 * @param {Function} onProgress - Callback for progress updates (0-100)
 * @returns {Promise<Array<Object>>} Array of API responses
 */
export const predictMultipleImages = async (requests, onProgress) => {
  const results = [];
  const total = requests.length;
  let completed = 0;
  
  // Process in parallel with concurrency limit
  const concurrencyLimit = 3;
  const chunks = [];
  for (let i = 0; i < requests.length; i += concurrencyLimit) {
    chunks.push(requests.slice(i, i + concurrencyLimit));
  }
  
  for (const chunk of chunks) {
    const chunkResults = await Promise.all(
      chunk.map(async (request) => {
        try {
          const result = await predictImage(request);
          completed++;
          onProgress?.(Math.round((completed / total) * 100));
          return { success: true, data: result, filename: request.file.name };
        } catch (error) {
          completed++;
          onProgress?.(Math.round((completed / total) * 100));
          return { success: false, error: error.message, filename: request.file.name };
        }
      })
    );
    results.push(...chunkResults);
  }
  
  return results;
};

/**
 * Send galaxy detection request to Flask backend
 * @param {Object} params - Request parameters
 * @param {File} params.file - The image file to process
 * @returns {Promise<Object>} API response with detection results
 */
export const predictGalaxy = async ({ file }) => {
  const base64Image = await fileToBase64(file);
  
  const requestBody = {
    image: base64Image,
  };
  
  const response = await fetch(`${GALAXY_API_BASE_URL}/predict_galaxy`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(requestBody),
  });
  
  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`API request failed: ${response.status} - ${errorText}`);
  }
  
  const result = await response.json();
  result.image = `data:image/jpeg;base64,${base64Image}`;
  return result;
};

/**
 * Process multiple galaxy images
 */
export const predictMultipleGalaxies = async (files, onProgress) => {
  const results = [];
  const total = files.length;
  
  for (let i = 0; i < files.length; i++) {
    try {
      const result = await predictGalaxy({ file: files[i].rawFile });
      results.push({ success: true, data: result, filename: files[i].name });
    } catch (error) {
      results.push({ success: false, error: error.message, filename: files[i].name });
    }
    onProgress?.(Math.round(((i + 1) / total) * 100));
  }
  
  return results;
};

/**
 * Download mask as PNG file
 */
export const downloadMask = async (compressedMask, filename = 'mask.png') => {
  try {
    const maskData = await decompressMask(compressedMask);
    const imageUrl = maskToImageUrl(maskData);
    
    const link = document.createElement('a');
    link.href = imageUrl;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  } catch (error) {
    console.error('Failed to download mask:', error);
    throw error;
  }
};

/**
 * Download base64 image as file
 */
export const downloadBase64Image = (base64Data, filename = 'result.png') => {
  const link = document.createElement('a');
  link.href = base64Data.startsWith('data:') ? base64Data : `data:image/png;base64,${base64Data}`;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};
