export interface DatasetColumn {
  name: string;
  type: 'numeric' | 'categorical' | 'datetime';
  raw_dtype: string;
  null_count: number;
  null_pct: number;
  unique_count: number;
  min?: number;
  max?: number;
  mean?: number;
  median?: number;
  std?: number;
  skew?: number;
  top_values?: Record<string, number>;
}

export interface DatasetMeta {
  row_count: number;
  col_count: number;
  columns: DatasetColumn[];
  numeric_columns: string[];
  categorical_columns: string[];
  date_columns: string[];
  missing_total: number;
  missing_pct: number;
  duplicates_count: number;
  quality_score: number;
  correlation_matrix: Record<string, Record<string, number>>;
  recommended_targets: Array<{ column: string; confidence: string; reason: string }>;
}

export interface Dataset {
  id: string;
  name: string;
  filename: string;
  file_type: string;
  row_count: number;
  col_count: number;
  created_at: string;
  is_active: boolean;
  is_cleaned: boolean;
  parent_id?: string;
  meta: DatasetMeta;
}

export interface MLModel {
  id: string;
  name: string;
  algorithm: 'dummy' | 'linear_regression' | 'decision_tree' | 'random_forest' | 'xgboost';
  dataset_id: string;
  target_column: string;
  target_unit: string;
  feature_columns: string[];
  categorical_features: string[];
  numerical_features: string[];
  train_test_split: number;
  validation_strategy: string;
  mae: number;
  rmse: number;
  r2: number;
  cv_mean_r2: number;
  cv_std_r2: number;
  training_duration_ms: number;
  feature_importances: Record<string, number>;
  is_best: boolean;
  created_at: string;
}

export interface PredictionResult {
  prediction_id: string;
  predicted_yield: number;
  target_unit: string;
  confidence_lower: number;
  confidence_upper: number;
  uncertainty_pct: number;
  model_name: string;
  algorithm: string;
  metrics: {
    mae: number;
    rmse: number;
    r2: number;
  };
  inputs: Record<string, any>;
}

export interface PredictionLog {
  id: string;
  model_id: string;
  model_name: string;
  algorithm: string;
  inputs: Record<string, any>;
  predicted_yield: number;
  unit: string;
  confidence_lower?: number;
  confidence_upper?: number;
  uncertainty_pct: number;
  notes?: string;
  created_at: string;
}

export interface BatchPredictionResult {
  batch_id: string;
  total_records: number;
  prediction_column: string;
  target_unit: string;
  stats: {
    count: number;
    mean: number;
    median: number;
    std: number;
    min: number;
    max: number;
  };
  distribution_bins: Array<{ bin: string; count: number }>;
  evaluation?: {
    mae: number;
    rmse: number;
    r2: number;
    evaluated_records: number;
  };
  export_csv: string;
  export_xlsx: string;
  preview_columns: string[];
  preview_records: Array<Record<string, any>>;
}

export interface AgriMallSummary {
  mall_name: string;
  total_revenue: number;
  total_quantity_sold: number;
  total_stock_units: number;
  total_unique_items: number;
  categories: Array<{
    category: string;
    revenue: number;
    quantity: number;
    product_count: number;
    revenue_pct: number;
  }>;
  top_revenue_products: Array<{
    item_name: string;
    category: string;
    mfg: string;
    revenue: number;
    quantity: number;
    avg_rate: number;
  }>;
  top_quantity_products: Array<{
    item_name: string;
    category: string;
    mfg: string;
    quantity: number;
    revenue: number;
  }>;
  manufacturer_share: Array<{
    mfg: string;
    revenue: number;
    quantity: number;
  }>;
  monthly_trends: Array<{
    month: string;
    revenue: number;
    quantity: number;
    season: string;
  }>;
  inventory_health: {
    total_units: number;
    in_stock_count: number;
    low_stock_count: number;
  };
}

export interface DemandForecast {
  target_category: string;
  model_used: string;
  horizon_months: number;
  metrics: {
    mae: number;
    rmse: number;
    mape_pct: number;
    validation_method: string;
  };
  historical_data: Array<{
    period: string;
    actual_demand: number;
    season: string;
    is_forecast: boolean;
  }>;
  forecast_data: Array<{
    period: string;
    predicted_demand: number;
    lower_bound: number;
    upper_bound: number;
    season: string;
    is_forecast: boolean;
  }>;
  insights: string[];
  limitations: string;
}

export interface OverviewKPIs {
  kpis: {
    total_datasets: number;
    total_records: number;
    crop_count: number;
    trained_models: number;
    best_model_name: string;
    best_model_r2: number;
    latest_prediction?: PredictionLog;
    dataset_quality_score: number;
    agrimall_revenue: number;
    agrimall_units_sold: number;
  };
  active_dataset?: Dataset;
}
