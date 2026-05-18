/**
 * Solar Flare Detection Service
 * Anomaly detection using autoencoder-inspired approach.
 * Uses z-score based reconstruction error on VLF signal features.
 * 
 * Model features (from notebook): 20.27kHz_delta_abs, 24kHz_min
 * Display columns: hour, 5x max values, label, prediction
 */

const FLARE_API_BASE_URL =
  import.meta.env.VITE_FLARE_API_URL || '/api/flare';

// CSV column indices (0-based)
const COL = {
  hour: 0,
  '20.27kHz_min': 1,
  '20.27kHz_max': 2,
  '20.27kHz_delta_abs': 5,
  '23.4kHz_min': 6,
  '23.4kHz_max': 7,
  '23.4kHz_delta_abs': 10,
  '22.1kHz_min': 11,
  '22.1kHz_max': 12,
  '22.1kHz_delta_abs': 15,
  '19.8kHz_min': 16,
  '19.8kHz_max': 17,
  '19.8kHz_delta_abs': 20,
  '24kHz_min': 21,
  '24kHz_max': 22,
  '24kHz_delta_abs': 25,
  label: 26,
};

/**
 * Parse the raw CSV into structured data
 */
export const parseFlareCSV = (csvText) => {
  const lines = csvText.trim().split('\n');
  // Skip header
  const data = [];
  
  for (let i = 1; i < lines.length; i++) {
    const cols = lines[i].split(',');
    if (cols.length < 27) continue;
    
    const parse = (key) => parseFloat(cols[COL[key]]);
    const avg = (minKey, maxKey) => (parse(minKey) + parse(maxKey)) / 2;

    data.push({
      hour: cols[COL.hour],
      '20.27kHz_delta_abs': parse('20.27kHz_delta_abs'),
      '23.4kHz_delta_abs': parse('23.4kHz_delta_abs'),
      '22.1kHz_delta_abs': parse('22.1kHz_delta_abs'),
      '19.8kHz_delta_abs': parse('19.8kHz_delta_abs'),
      '24kHz_delta_abs': parse('24kHz_delta_abs'),
      // Model features
      '24kHz_min': parse('24kHz_min'),
      label: parseInt(cols[COL.label]),
    });
  }
  
  return data;
};

/**
 * Get date range of dataset
 */
export const getDatasetDateRange = (data) => {
  if (!data.length) return { min: '', max: '' };
  return {
    min: data[0].hour,
    max: data[data.length - 1].hour,
  };
};

/**
 * Filter data by 24h time window
 */
export const filterByDateRange = (data, startDateTime) => {
  const start = new Date(startDateTime);
  const end = new Date(start.getTime() + 24 * 60 * 60 * 1000);
  
  return data.filter(row => {
    const rowDate = new Date(row.hour);
    return rowDate >= start && rowDate < end;
  });
};

/**
 * Compute mean of an array
 */
const mean = (arr) => arr.reduce((a, b) => a + b, 0) / arr.length;

/**
 * Compute standard deviation
 */
const std = (arr) => {
  const m = mean(arr);
  return Math.sqrt(arr.reduce((sum, x) => sum + (x - m) ** 2, 0) / arr.length);
};

/**
 * Compute percentile of an array
 */
const percentile = (arr, p) => {
  const sorted = [...arr].sort((a, b) => a - b);
  const idx = (p / 100) * (sorted.length - 1);
  const lower = Math.floor(idx);
  const upper = Math.ceil(idx);
  if (lower === upper) return sorted[lower];
  return sorted[lower] + (sorted[upper] - sorted[lower]) * (idx - lower);
};

/**
 * Run anomaly detection (autoencoder-inspired)
 * 
 * Approach: 
 * 1. Standardize features using normal data (label=0) statistics
 * 2. Compute MSE (squared distance from mean after standardization)
 * 3. Apply percentile threshold on normal data MSE
 * 4. Classify as anomaly if MSE > threshold
 * 
 * @param {Array} allData - Full dataset
 * @param {number} thresholdPercentile - Percentile value (1-99)
 * @returns {Object} - { threshold, normalMSEs } for reuse
 */
export const trainModel = (allData, thresholdPercentile) => {
  const features = ['20.27kHz_delta_abs', '24kHz_min'];
  
  // Get normal data (label == 0)
  const normalData = allData.filter(d => d.label === 0);
  
  // Compute mean and std from normal data
  const stats = {};
  for (const feat of features) {
    const values = normalData.map(d => d[feat]);
    stats[feat] = { mean: mean(values), std: std(values) || 1 };
  }
  
  // Compute MSE for all data
  const allMSE = allData.map(row => {
    let mse = 0;
    for (const feat of features) {
      const scaled = (row[feat] - stats[feat].mean) / stats[feat].std;
      mse += scaled * scaled;
    }
    return mse / features.length;
  });
  
  // MSE for normal data only
  const normalMSE = allData
    .map((row, i) => ({ label: row.label, mse: allMSE[i] }))
    .filter(d => d.label === 0)
    .map(d => d.mse);
  
  // Compute threshold
  const threshold = percentile(normalMSE, thresholdPercentile);
  
  // Generate predictions for all data
  const predictions = allMSE.map(mse => mse > threshold ? 1 : 0);
  
  return { predictions, allMSE, threshold, stats };
};

/**
 * Run full flare detection pipeline
 * @param {Array} allData - Full parsed CSV data
 * @param {string} startDateTime - Start of 24h window
 * @param {number} thresholdPercentile - 1-99
 * @returns {Array} Filtered results with predictions
 */
export const detectFlares = async (allData, startDateTime, thresholdPercentile) => {
  const response = await fetch(`${FLARE_API_BASE_URL}/detect`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      startDateTime,
      thresholdPercentile,
    }),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`API request failed: ${response.status} - ${errorText}`);
  }

  return response.json();
};

/**
 * Load CSV from public folder
 */
export const loadFlareData = async () => {
  const response = await fetch(`${FLARE_API_BASE_URL}/data`);

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`API request failed: ${response.status} - ${errorText}`);
  }

  const result = await response.json();
  return result.rows ?? [];
};
