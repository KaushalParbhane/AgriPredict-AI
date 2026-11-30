import React, { useState, useEffect } from 'react';
import {
  Sparkles,
  Sprout,
  Cpu,
  Layers,
  ArrowRight,
  ShieldAlert,
  Info,
  CheckCircle2,
  BookmarkPlus,
  RefreshCw,
  Scale
} from 'lucide-react';
import { MLModel, PredictionResult } from '../types';
import { api } from '../services/api';

interface PredictionViewProps {
  onSavedToHistory?: () => void;
}

export const PredictionView: React.FC<PredictionViewProps> = ({ onSavedToHistory }) => {
  const [models, setModels] = useState<MLModel[]>([]);
  const [selectedModelId, setSelectedModelId] = useState<string>('');
  const [requirements, setRequirements] = useState<any | null>(null);
  const [formData, setFormData] = useState<Record<string, any>>({});
  const [prediction, setPrediction] = useState<PredictionResult | null>(null);
  const [predicting, setPredicting] = useState<boolean>(false);
  const [notes, setNotes] = useState<string>('');
  const [savedSuccess, setSavedSuccess] = useState<boolean>(false);

  useEffect(() => {
    loadModels();
  }, []);

  const loadModels = async () => {
    try {
      const list = await api.getModels();
      setModels(list);
      const best = list.find((m) => m.is_best) || list[0];
      if (best) {
        setSelectedModelId(best.id);
        loadRequirements(best.id);
      }
    } catch (err) {
      console.error('Failed to load models:', err);
    }
  };

  const loadRequirements = async (modelId: string) => {
    try {
      const reqs = await api.getModelRequirements(modelId);
      setRequirements(reqs);

      // Pre-fill defaults based on numeric ranges or first categorical options
      const initial: Record<string, any> = {};
      reqs.numerical_features.forEach((feat: string) => {
        const r = reqs.numeric_ranges?.[feat];
        initial[feat] = r ? r.default : 50;
      });
      reqs.categorical_features.forEach((feat: string) => {
        const opts = reqs.categorical_options?.[feat];
        initial[feat] = opts && opts.length > 0 ? opts[0] : '';
      });

      setFormData(initial);
      setPrediction(null);
    } catch (err) {
      console.error('Failed to load requirements:', err);
    }
  };

  const handlePredict = async () => {
    if (!selectedModelId) {
      alert('Select a trained model');
      return;
    }

    try {
      setPredicting(true);
      setSavedSuccess(false);
      const res = await api.predictYield(selectedModelId, formData, notes);
      setPrediction(res);
      setSavedSuccess(true);
      if (onSavedToHistory) onSavedToHistory();
    } catch (err: any) {
      alert(`Prediction failed: ${err.message}`);
    } finally {
      setPredicting(false);
    }
  };

  const selectedModel = models.find((m) => m.id === selectedModelId);

  return (
    <div className="space-y-8 pb-12">
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">AI Crop-Yield Prediction Studio</h1>
        <p className="text-sm text-zinc-400 mt-1">
          Perform single-field harvest yield estimations using trained machine learning models fitted with ColumnTransformer pipelines.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Dynamic Input Form */}
        <div className="lg:col-span-2 space-y-6">
          <div className="glass-card rounded-3xl p-6 border border-emerald-900/40">
            {/* Model Selector Bar */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-6 border-b border-emerald-950/60 mb-6">
              <div>
                <label className="text-xs font-semibold text-zinc-400 block mb-1">Active Machine Learning Model</label>
                <select
                  value={selectedModelId}
                  onChange={(e) => {
                    setSelectedModelId(e.target.value);
                    loadRequirements(e.target.value);
                  }}
                  className="bg-emerald-950/50 border border-emerald-800/60 rounded-xl px-3.5 py-2 text-xs font-bold text-white focus:outline-none"
                >
                  {models.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.name} ({m.algorithm.toUpperCase()}) • R²: {(m.r2 * 100).toFixed(1)}% {m.is_best ? '★ BEST' : ''}
                    </option>
                  ))}
                </select>
              </div>

              {selectedModel && (
                <div className="flex items-center gap-2">
                  <span className="text-[11px] font-mono text-zinc-400 bg-black/40 px-2.5 py-1 rounded-lg border border-emerald-950">
                    Test RMSE: {selectedModel.rmse.toFixed(2)}
                  </span>
                  <span className="text-[11px] font-mono text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded-lg border border-emerald-500/20">
                    R²: {(selectedModel.r2 * 100).toFixed(1)}%
                  </span>
                </div>
              )}
            </div>

            {/* Dynamic Inputs Form */}
            {requirements ? (
              <div className="space-y-6">
                {/* Categorical Features */}
                {requirements.categorical_features.length > 0 && (
                  <div>
                    <h4 className="text-xs font-bold text-zinc-300 uppercase tracking-wider mb-3">
                      Agricultural & Regional Parameters
                    </h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {requirements.categorical_features.map((feat: string) => {
                        const opts = requirements.categorical_options?.[feat] || [];
                        return (
                          <div key={feat}>
                            <label className="text-xs font-semibold text-zinc-300 block mb-1.5">{feat}</label>
                            {opts.length > 0 ? (
                              <select
                                value={formData[feat] || ''}
                                onChange={(e) => setFormData({ ...formData, [feat]: e.target.value })}
                                className="w-full bg-emerald-950/40 border border-emerald-900/60 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none"
                              >
                                {opts.map((opt: string) => (
                                  <option key={opt} value={opt}>
                                    {opt}
                                  </option>
                                ))}
                              </select>
                            ) : (
                              <input
                                type="text"
                                value={formData[feat] || ''}
                                onChange={(e) => setFormData({ ...formData, [feat]: e.target.value })}
                                className="w-full bg-emerald-950/40 border border-emerald-900/60 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none"
                              />
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Numerical Features */}
                {requirements.numerical_features.length > 0 && (
                  <div>
                    <h4 className="text-xs font-bold text-zinc-300 uppercase tracking-wider mb-3">
                      Soil, Climate & Nutrient Inputs
                    </h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {requirements.numerical_features.map((feat: string) => {
                        const r = requirements.numeric_ranges?.[feat];
                        return (
                          <div key={feat} className="p-3 rounded-xl bg-emerald-950/20 border border-emerald-950">
                            <div className="flex items-center justify-between text-xs mb-1">
                              <span className="font-semibold text-zinc-300">{feat}</span>
                              <span className="font-mono text-emerald-400 font-bold">{formData[feat] || 0}</span>
                            </div>
                            <input
                              type="number"
                              step="any"
                              value={formData[feat] ?? ''}
                              onChange={(e) =>
                                setFormData({ ...formData, [feat]: parseFloat(e.target.value) || 0 })
                              }
                              className="w-full bg-black/60 border border-emerald-900/60 rounded-lg px-2.5 py-1 text-xs text-white font-mono"
                            />
                            {r && (
                              <div className="flex justify-between text-[10px] text-zinc-500 font-mono mt-1">
                                <span>Min: {r.min}</span>
                                <span>Max: {r.max}</span>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Notes Input */}
                <div>
                  <label className="text-xs font-semibold text-zinc-300 block mb-1">Observation / Agronomist Notes (Optional)</label>
                  <input
                    type="text"
                    placeholder="e.g., Kharif early sowing with drip irrigation system in Nashik block"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    className="w-full bg-emerald-950/40 border border-emerald-900/60 rounded-xl px-3.5 py-2 text-xs text-white placeholder-zinc-500 focus:outline-none"
                  />
                </div>

                {/* Predict Action Button */}
                <button
                  onClick={handlePredict}
                  disabled={predicting}
                  className="w-full py-4 rounded-2xl text-xs font-bold text-black bg-gradient-to-r from-emerald-400 to-lime-400 hover:from-emerald-300 hover:to-lime-300 shadow-xl shadow-emerald-500/25 transition-all flex items-center justify-center gap-2 transform hover:-translate-y-0.5"
                >
                  <Sparkles className={`w-4 h-4 ${predicting ? 'animate-spin' : ''}`} />
                  <span>{predicting ? 'Calculating Yield Pipeline...' : 'Predict Crop Yield'}</span>
                </button>
              </div>
            ) : (
              <div className="text-center py-12 text-zinc-500 text-xs">
                Loading model feature requirements...
              </div>
            )}
          </div>
        </div>

        {/* Right 1 Col: Prediction Result Card */}
        <div className="space-y-6">
          {prediction ? (
            <div className="glass-card rounded-3xl p-6 border border-emerald-500/50 glow-emerald relative overflow-hidden">
              <div className="flex items-center justify-between mb-4">
                <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-400 flex items-center gap-1.5">
                  <Sprout className="w-4 h-4" />
                  <span>Estimated Yield Output</span>
                </span>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300">
                  {prediction.algorithm.toUpperCase()}
                </span>
              </div>

              {/* Big Yield Display */}
              <div className="text-center py-4 bg-gradient-to-b from-emerald-950/60 to-black/80 rounded-2xl border border-emerald-800/40 mb-6">
                <span className="text-5xl font-extrabold tracking-tight text-white font-mono">
                  {prediction.predicted_yield}
                </span>
                <span className="text-sm font-bold text-emerald-400 block mt-1">
                  {prediction.target_unit}
                </span>
              </div>

              {/* Confidence & Uncertainty Interval */}
              <div className="space-y-3 p-4 rounded-2xl bg-emerald-950/30 border border-emerald-900/40 text-xs font-mono mb-6">
                <div className="flex items-center justify-between">
                  <span className="text-zinc-400">95% Confidence Range:</span>
                  <span className="text-emerald-300 font-bold">
                    [{prediction.confidence_lower} - {prediction.confidence_upper}] {prediction.target_unit}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-zinc-400">Model Error Margin:</span>
                  <span className="text-zinc-200">±{prediction.uncertainty_pct}%</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-zinc-400">Algorithm Test R²:</span>
                  <span className="text-emerald-400 font-bold">
                    {(prediction.metrics.r2 * 100).toFixed(1)}%
                  </span>
                </div>
              </div>

              {/* Input Feature Summary */}
              <div>
                <h5 className="text-[11px] font-bold text-zinc-400 uppercase tracking-wider mb-2">Input Context</h5>
                <div className="grid grid-cols-2 gap-2 text-xs font-mono">
                  {Object.entries(prediction.inputs)
                    .slice(0, 6)
                    .map(([k, v]) => (
                      <div key={k} className="p-2 rounded bg-black/40 border border-emerald-950/80">
                        <span className="text-zinc-500 block text-[9px] truncate">{k}</span>
                        <span className="text-white font-bold truncate block">{String(v)}</span>
                      </div>
                    ))}
                </div>
              </div>

              {savedSuccess && (
                <div className="mt-4 p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-[11px] text-emerald-300 flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0" />
                  <span>Saved to Prediction History Log</span>
                </div>
              )}
            </div>
          ) : (
            <div className="glass-card rounded-3xl p-8 border border-emerald-950/60 text-center flex flex-col items-center justify-center min-h-[380px]">
              <div className="w-14 h-14 rounded-2xl bg-emerald-950/50 border border-emerald-900/40 flex items-center justify-center text-emerald-400 mb-4">
                <Sparkles className="w-7 h-7" />
              </div>
              <h4 className="text-sm font-bold text-white mb-1">Awaiting Agricultural Parameters</h4>
              <p className="text-xs text-zinc-500 max-w-xs">
                Configure regional crop variables on the left and click "Predict Crop Yield" to run inference.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
