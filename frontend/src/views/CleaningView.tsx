import React, { useState } from 'react';
import {
  Wand2,
  Trash2,
  CheckCircle2,
  Sparkles,
  ArrowRight,
  ShieldAlert,
  Sliders,
  Filter,
  Save,
  Layers
} from 'lucide-react';
import { Dataset } from '../types';
import { api } from '../services/api';

interface CleaningViewProps {
  activeDataset?: Dataset;
  onDatasetCleaned?: () => void;
}

export const CleaningView: React.FC<CleaningViewProps> = ({ activeDataset, onDatasetCleaned }) => {
  const [cleanedName, setCleanedName] = useState('');
  const [imputeStrategy, setImputeStrategy] = useState('median');
  const [selectedImputeCols, setSelectedImputeCols] = useState<string[]>([]);
  const [removeDuplicates, setRemoveDuplicates] = useState(true);
  const [outlierMethod, setOutlierMethod] = useState<'none' | 'iqr' | 'zscore'>('iqr');
  const [outlierThreshold, setOutlierThreshold] = useState(1.5);
  const [selectedOutlierCols, setSelectedOutlierCols] = useState<string[]>([]);
  const [scalingMethod, setScalingMethod] = useState<'none' | 'standard' | 'minmax'>('none');
  const [selectedScaleCols, setSelectedScaleCols] = useState<string[]>([]);
  const [cleaningLogs, setCleaningLogs] = useState<string[]>([]);
  const [resultSummary, setResultSummary] = useState<any | null>(null);
  const [processing, setProcessing] = useState(false);

  const numericCols = activeDataset?.meta?.numeric_columns || [];
  const columns = activeDataset?.meta?.columns || [];

  const handleRunCleaning = async () => {
    if (!activeDataset) {
      alert('Please select an active dataset first');
      return;
    }

    const steps = [];

    // 1. Drop duplicates
    if (removeDuplicates) {
      steps.push({ action: 'drop_duplicates' });
    }

    // 2. Impute missing
    if (selectedImputeCols.length > 0) {
      steps.push({
        action: 'impute_missing',
        columns: selectedImputeCols,
        params: { strategy: imputeStrategy }
      });
    }

    // 3. Remove outliers
    if (outlierMethod !== 'none' && selectedOutlierCols.length > 0) {
      steps.push({
        action: 'remove_outliers',
        columns: selectedOutlierCols,
        params: { method: outlierMethod, threshold: outlierThreshold }
      });
    }

    // 4. Scale features
    if (scalingMethod !== 'none' && selectedScaleCols.length > 0) {
      steps.push({
        action: 'scale_features',
        columns: selectedScaleCols,
        params: { method: scalingMethod }
      });
    }

    if (steps.length === 0) {
      alert('Please configure at least one cleaning operation');
      return;
    }

    try {
      setProcessing(true);
      const res = await api.cleanDataset(
        activeDataset.id,
        cleanedName || `Cleaned - ${activeDataset.name}`,
        steps
      );
      setResultSummary(res);
      setCleaningLogs(res.cleaning_summary.logs || []);
      if (onDatasetCleaned) onDatasetCleaned();
    } catch (err: any) {
      alert(`Cleaning failed: ${err.message}`);
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="space-y-8 pb-12">
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">Data Cleaning & Transformation Studio</h1>
        <p className="text-sm text-zinc-400 mt-1">
          Apply production cleaning recipes, handle missing entries, purge outliers, and scale features without mutating raw data.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Transformation Builder */}
        <div className="lg:col-span-2 space-y-6">
          <div className="glass-card rounded-3xl p-6 border border-emerald-900/40 space-y-6">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <Wand2 className="w-4 h-4 text-emerald-400" />
              <span>Configure Cleaning Recipe</span>
            </h3>

            {/* Target Cleaned Name */}
            <div>
              <label className="text-xs font-semibold text-zinc-300 block mb-1.5">New Cleaned Dataset Name</label>
              <input
                type="text"
                placeholder={`Cleaned - ${activeDataset?.name || 'Dataset'}`}
                value={cleanedName}
                onChange={(e) => setCleanedName(e.target.value)}
                className="w-full bg-emerald-950/40 border border-emerald-900/60 rounded-xl px-3.5 py-2 text-xs text-white placeholder-zinc-500 focus:outline-none"
              />
            </div>

            {/* Step 1: Duplicate Purge */}
            <div className="p-4 rounded-2xl bg-emerald-950/30 border border-emerald-900/40 flex items-center justify-between">
              <div>
                <h4 className="text-xs font-bold text-white">Deduplication</h4>
                <p className="text-[11px] text-zinc-400">Purge exact duplicate rows detected in dataset</p>
              </div>
              <input
                type="checkbox"
                checked={removeDuplicates}
                onChange={(e) => setRemoveDuplicates(e.target.checked)}
                className="w-4 h-4 accent-emerald-500 rounded cursor-pointer"
              />
            </div>

            {/* Step 2: Missing Value Imputation */}
            <div className="p-4 rounded-2xl bg-emerald-950/30 border border-emerald-900/40 space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-xs font-bold text-white">Missing Value Imputation</h4>
                  <p className="text-[11px] text-zinc-400">Fill null values using statistical aggregations</p>
                </div>
                <select
                  value={imputeStrategy}
                  onChange={(e) => setImputeStrategy(e.target.value)}
                  className="bg-black/60 border border-emerald-800/60 rounded-lg px-2.5 py-1 text-xs text-emerald-400 font-mono"
                >
                  <option value="median">Median (Recommended)</option>
                  <option value="mean">Mean</option>
                  <option value="mode">Mode (Most Frequent)</option>
                  <option value="ffill">Forward Fill</option>
                  <option value="drop_rows">Drop Incomplete Rows</option>
                </select>
              </div>

              <div>
                <span className="text-[11px] text-zinc-400 block mb-1">Select Columns to Impute:</span>
                <div className="flex flex-wrap gap-1.5 max-h-24 overflow-y-auto">
                  {columns.map((c) => {
                    const sel = selectedImputeCols.includes(c.name);
                    return (
                      <button
                        key={c.name}
                        onClick={() => {
                          setSelectedImputeCols(
                            sel ? selectedImputeCols.filter((x) => x !== c.name) : [...selectedImputeCols, c.name]
                          );
                        }}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-mono transition-colors ${
                          sel
                            ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                            : 'bg-black/40 text-zinc-400 border border-emerald-950 hover:border-emerald-800'
                        }`}
                      >
                        {c.name} {c.null_count > 0 ? `(${c.null_count} nulls)` : ''}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Step 3: Outlier Removal */}
            <div className="p-4 rounded-2xl bg-emerald-950/30 border border-emerald-900/40 space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-xs font-bold text-white">Outlier Filtering</h4>
                  <p className="text-[11px] text-zinc-400">Trim statistical anomalies that distort regression models</p>
                </div>
                <select
                  value={outlierMethod}
                  onChange={(e) => setOutlierMethod(e.target.value as any)}
                  className="bg-black/60 border border-emerald-800/60 rounded-lg px-2.5 py-1 text-xs text-emerald-400 font-mono"
                >
                  <option value="none">Disabled</option>
                  <option value="iqr">Interquartile Range (IQR)</option>
                  <option value="zscore">Z-Score Normalizer</option>
                </select>
              </div>

              {outlierMethod !== 'none' && (
                <>
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-zinc-400">
                      {outlierMethod === 'iqr' ? 'IQR Threshold Multiplier:' : 'Z-Score Std Threshold:'}
                    </span>
                    <span className="font-mono text-emerald-400 font-bold">{outlierThreshold}</span>
                  </div>
                  <input
                    type="range"
                    min="1.0"
                    max="3.5"
                    step="0.1"
                    value={outlierThreshold}
                    onChange={(e) => setOutlierThreshold(parseFloat(e.target.value))}
                    className="w-full accent-emerald-500"
                  />

                  <div className="flex flex-wrap gap-1.5 max-h-24 overflow-y-auto">
                    {numericCols.map((c) => {
                      const sel = selectedOutlierCols.includes(c);
                      return (
                        <button
                          key={c}
                          onClick={() => {
                            setSelectedOutlierCols(
                              sel ? selectedOutlierCols.filter((x) => x !== c) : [...selectedOutlierCols, c]
                            );
                          }}
                          className={`px-2.5 py-1 rounded-lg text-[11px] font-mono transition-colors ${
                            sel
                              ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                              : 'bg-black/40 text-zinc-400 border border-emerald-950 hover:border-emerald-800'
                          }`}
                        >
                          {c}
                        </button>
                      );
                    })}
                  </div>
                </>
              )}
            </div>

            {/* Run Button */}
            <button
              onClick={handleRunCleaning}
              disabled={processing}
              className="w-full py-3.5 rounded-2xl text-xs font-bold text-black bg-gradient-to-r from-emerald-400 to-lime-400 hover:from-emerald-300 hover:to-lime-300 shadow-lg shadow-emerald-500/20 transition-all flex items-center justify-center gap-2"
            >
              <Save className="w-4 h-4" />
              <span>{processing ? 'Applying Transformations...' : 'Execute Recipe & Save Cleaned Dataset'}</span>
            </button>
          </div>
        </div>

        {/* Right 1 Col: Cleaning Execution Logs */}
        <div className="space-y-6">
          <div className="glass-card rounded-3xl p-6 border border-emerald-900/40">
            <h3 className="text-base font-bold text-white mb-2">Transformation Log</h3>
            <p className="text-xs text-zinc-400 mb-4">
              Real-time audit log of row reductions and imputations applied to data.
            </p>

            {cleaningLogs.length > 0 ? (
              <div className="space-y-2 max-h-96 overflow-y-auto">
                {cleaningLogs.map((log, i) => (
                  <div
                    key={i}
                    className="p-3 rounded-xl bg-black/50 border border-emerald-900/40 text-xs font-mono text-emerald-300 flex items-start gap-2"
                  >
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
                    <span>{log}</span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-8 text-center text-zinc-500 text-xs border border-dashed border-emerald-950 rounded-2xl">
                No cleaning recipe executed yet. Configure options on the left and run recipe.
              </div>
            )}

            {resultSummary && (
              <div className="mt-6 pt-4 border-t border-emerald-950 space-y-2 text-xs font-mono">
                <div className="flex justify-between">
                  <span className="text-zinc-400">Initial Shape:</span>
                  <span className="text-white">
                    {resultSummary.cleaning_summary.initial_shape[0]} rows ×{' '}
                    {resultSummary.cleaning_summary.initial_shape[1]} cols
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-zinc-400">Final Shape:</span>
                  <span className="text-emerald-400 font-bold">
                    {resultSummary.cleaning_summary.final_shape[0]} rows ×{' '}
                    {resultSummary.cleaning_summary.final_shape[1]} cols
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-zinc-400">Rows Removed:</span>
                  <span className="text-amber-400">{resultSummary.cleaning_summary.row_reduction}</span>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
