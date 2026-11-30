import {
  Dataset,
  MLModel,
  PredictionResult,
  PredictionLog,
  BatchPredictionResult,
  AgriMallSummary,
  DemandForecast,
  OverviewKPIs
} from '../types';

const API_BASE = '/api';

export const api = {
  // Health & Overview
  getHealth: async () => {
    const res = await fetch(`${API_BASE}/health`);
    if (!res.ok) throw new Error('Health check failed');
    return res.json();
  },

  getOverview: async (): Promise<OverviewKPIs> => {
    const res = await fetch(`${API_BASE}/overview`);
    if (!res.ok) throw new Error('Failed to fetch overview metrics');
    return res.json();
  },

  // Datasets
  getDatasets: async (): Promise<Dataset[]> => {
    const res = await fetch(`${API_BASE}/datasets`);
    if (!res.ok) throw new Error('Failed to fetch datasets');
    return res.json();
  },

  getDataset: async (id: string): Promise<Dataset> => {
    const res = await fetch(`${API_BASE}/datasets/${id}`);
    if (!res.ok) throw new Error('Failed to fetch dataset');
    return res.json();
  },

  getDatasetPreview: async (id: string, limit = 50, offset = 0, search = '') => {
    const url = new URL(`${window.location.origin}${API_BASE}/datasets/${id}/preview`);
    url.searchParams.append('limit', limit.toString());
    url.searchParams.append('offset', offset.toString());
    if (search) url.searchParams.append('search', search);

    const res = await fetch(url.toString());
    if (!res.ok) throw new Error('Failed to fetch preview');
    return res.json();
  },

  uploadDataset: async (file: File, name?: string): Promise<Dataset> => {
    const formData = new FormData();
    formData.append('file', file);
    if (name) formData.append('name', name);

    const res = await fetch(`${API_BASE}/datasets/upload`, {
      method: 'POST',
      body: formData,
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({ detail: 'Upload failed' }));
      throw new Error(err.detail || 'Upload failed');
    }
    return res.json();
  },

  activateDataset: async (id: string): Promise<Dataset> => {
    const res = await fetch(`${API_BASE}/datasets/${id}/activate`, { method: 'POST' });
    if (!res.ok) throw new Error('Failed to activate dataset');
    return res.json();
  },

  renameDataset: async (id: string, name: string): Promise<Dataset> => {
    const res = await fetch(`${API_BASE}/datasets/${id}/rename`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name }),
    });
    if (!res.ok) throw new Error('Failed to rename dataset');
    return res.json();
  },

  deleteDataset: async (id: string): Promise<void> => {
    const res = await fetch(`${API_BASE}/datasets/${id}`, { method: 'DELETE' });
    if (!res.ok) throw new Error('Failed to delete dataset');
  },

  compareDatasets: async (id1: string, id2: string) => {
    const res = await fetch(`${API_BASE}/datasets/compare/${id1}/${id2}`);
    if (!res.ok) throw new Error('Failed to compare datasets');
    return res.json();
  },

  // Cleaning
  cleanDataset: async (datasetId: string, cleanedName: string, steps: any[]) => {
    const res = await fetch(`${API_BASE}/cleaning/clean`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ dataset_id: datasetId, cleaned_name: cleanedName, steps }),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({ detail: 'Cleaning failed' }));
      throw new Error(err.detail || 'Cleaning failed');
    }
    return res.json();
  },

  // Explorer
  getChartData: async (payload: {
    dataset_id: string;
    chart_type: string;
    x_axis: string;
    y_axis?: string;
    filters?: Record<string, any>;
  }) => {
    const res = await fetch(`${API_BASE}/explorer/chart-data`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({ detail: 'Failed to generate chart' }));
      throw new Error(err.detail || 'Failed to generate chart');
    }
    return res.json();
  },

  // Models
  getModels: async (): Promise<MLModel[]> => {
    const res = await fetch(`${API_BASE}/models`);
    if (!res.ok) throw new Error('Failed to fetch models');
    return res.json();
  },

  getModel: async (id: string): Promise<MLModel> => {
    const res = await fetch(`${API_BASE}/models/${id}`);
    if (!res.ok) throw new Error('Failed to fetch model');
    return res.json();
  },

  trainModels: async (payload: {
    dataset_id: string;
    target_column: string;
    feature_columns: string[];
    selected_algorithms: string[];
    test_size?: number;
    target_unit?: string;
  }) => {
    const res = await fetch(`${API_BASE}/models/train`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({ detail: 'Training failed' }));
      throw new Error(err.detail || 'Training failed');
    }
    return res.json();
  },

  deleteModel: async (id: string): Promise<void> => {
    const res = await fetch(`${API_BASE}/models/${id}`, { method: 'DELETE' });
    if (!res.ok) throw new Error('Failed to delete model');
  },

  // Yield Prediction
  getModelRequirements: async (modelId: string) => {
    const res = await fetch(`${API_BASE}/predictions/requirements/${modelId}`);
    if (!res.ok) throw new Error('Failed to fetch model requirements');
    return res.json();
  },

  predictYield: async (modelId: string, inputs: Record<string, any>, notes?: string): Promise<PredictionResult> => {
    const res = await fetch(`${API_BASE}/predictions/predict`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ model_id: modelId, inputs, notes }),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({ detail: 'Prediction failed' }));
      throw new Error(err.detail || 'Prediction failed');
    }
    return res.json();
  },

  getPredictionHistory: async (): Promise<PredictionLog[]> => {
    const res = await fetch(`${API_BASE}/predictions/history`);
    if (!res.ok) throw new Error('Failed to fetch prediction history');
    return res.json();
  },

  deletePredictionHistory: async (id: string): Promise<void> => {
    const res = await fetch(`${API_BASE}/predictions/history/${id}`, { method: 'DELETE' });
    if (!res.ok) throw new Error('Failed to delete prediction');
  },

  // Batch
  previewBatchFile: async (file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    const res = await fetch(`${API_BASE}/batch/preview`, {
      method: 'POST',
      body: formData,
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({ detail: 'Failed to read batch file' }));
      throw new Error(err.detail || 'Failed to read batch file');
    }
    return res.json();
  },

  suggestBatchMapping: async (fileColumns: string[], modelId: string) => {
    const res = await fetch(`${API_BASE}/batch/suggest-mapping`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ file_columns: fileColumns, model_id: modelId }),
    });
    if (!res.ok) throw new Error('Failed to suggest column mapping');
    return res.json();
  },

  runBatchPredict: async (payload: {
    file_path: string;
    model_id: string;
    column_mapping: Record<string, string>;
    actual_target_column?: string;
  }): Promise<BatchPredictionResult> => {
    const res = await fetch(`${API_BASE}/batch/predict`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({ detail: 'Batch prediction failed' }));
      throw new Error(err.detail || 'Batch prediction failed');
    }
    return res.json();
  },

  getBatchHistory: async () => {
    const res = await fetch(`${API_BASE}/batch/history`);
    if (!res.ok) throw new Error('Failed to fetch batch history');
    return res.json();
  },

  // Agri Mall
  getAgriMallSummary: async (): Promise<AgriMallSummary> => {
    const res = await fetch(`${API_BASE}/agrimall/summary`);
    if (!res.ok) throw new Error('Failed to fetch Agri Mall summary');
    return res.json();
  },

  // Forecast
  getForecast: async (category = 'ALL', horizon = 6, modelType = 'holt_winters'): Promise<DemandForecast> => {
    const url = new URL(`${window.location.origin}${API_BASE}/forecast`);
    url.searchParams.append('category', category);
    url.searchParams.append('horizon_months', horizon.toString());
    url.searchParams.append('model_type', modelType);

    const res = await fetch(url.toString());
    if (!res.ok) throw new Error('Failed to fetch forecast');
    return res.json();
  },

  // Reports
  generateReport: async (payload: { title?: string; dataset_id?: string; author?: string }) => {
    const res = await fetch(`${API_BASE}/reports/generate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!res.ok) throw new Error('Failed to generate report');
    return res.json();
  },
};
