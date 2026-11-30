import React, { useState, useEffect } from 'react';
import {
  Cpu,
  Play,
  CheckCircle2,
  Trophy,
  Activity,
  Layers,
  Sparkles,
  BarChart2,
  Trash2,
  Info,
  Clock,
  Sliders,
  CheckSquare,
  Square
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Cell,
  LineChart,
  Line
} from 'recharts';
import { MLModel, Dataset } from '../types';
import { api } from '../services/api';

const ALGO_OPTIONS = [
  { id: 'xgboost', name: 'XGBoost Regressor', desc: 'Gradient boosted trees with regularized objective' },
  { id: 'random_forest', name: 'Random Forest Regressor', desc: 'Ensemble bagging across 100 decision trees' },
  { id: 'decision_tree', name: 'Decision Tree Regressor', desc: 'Single non-linear recursive partitioning tree' },
  { id: 'linear_regression', name: 'Linear Regression', desc: 'Ordinary least-squares parametric baseline' },
  { id: 'dummy', name: 'Dummy Regressor', desc: 'Baseline predicting constant dataset target mean' }
];

interface ModelStudioViewProps {
  activeDataset?: Dataset;
}

export const ModelStudioView: React.FC<ModelStudioViewProps> = ({ activeDataset }) => {
  const [models, setModels] = useState<MLModel[]>([]);
  const [selectedAlgorithms, setSelectedAlgorithms] = useState<string[]>([
    'xgboost',
    'random_forest',
    'decision_tree',
    'linear_regression',
    'dummy'
  ]);
  const [targetColumn, setTargetColumn] = useState<string>('');
  const [selectedFeatures, setSelectedFeatures] = useState<string[]>([]);
  const [testSplit, setTestSplit] = useState<number>(0.2);
  const [training, setTraining] = useState<boolean>(false);
  const [trainingStatus, setTrainingStatus] = useState<string>('');
  const [activeTab, setActiveTab] = useState<'comparison' | 'importances'>('comparison');
  const [selectedModelForImportances, setSelectedModelForImportances] = useState<MLModel | null>(null);

  const columns = activeDataset?.meta?.columns || [];
  const numericCols = activeDataset?.meta?.numeric_columns || [];

  useEffect(() => {
    loadModels();
  }, []);

  useEffect(() => {
    if (activeDataset && columns.length > 0) {
      // Pick best target: 'Yield_Quintals_Per_Ha' or recommended
      const rec = activeDataset.meta?.recommended_targets?.[0]?.column;
      const initialTarget = rec || numericCols.find((c) => c.toLowerCase().includes('yield')) || numericCols[0] || '';
      setTargetColumn(initialTarget);

      // Default features: all columns except the target
      const feats = columns.map((c) => c.name).filter((c) => c !== initialTarget);
      setSelectedFeatures(feats);
    }
  }, [activeDataset]);

  const loadModels = async () => {
    try {
      const list = await api.getModels();
      setModels(list);
      const best = list.find((m) => m.is_best) || list[0] || null;
      setSelectedModelForImportances(best);
    } catch (err) {
      console.error('Failed to load models:', err);
    }
  };

  const handleTrain = async () => {
    if (!activeDataset) {
      alert('Active dataset is required');
      return;
    }
    if (!targetColumn) {
      alert('Target column is required');
      return;
    }
    if (selectedFeatures.length === 0) {
      alert('Select at least one input feature');
      return;
    }
    if (selectedAlgorithms.length === 0) {
      alert('Select at least one algorithm to train');
      return;
    }

    try {
      setTraining(true);
      setTrainingStatus('Preprocessing data & fitting ColumnTransformer pipelines...');

      const res = await api.trainModels({
        dataset_id: activeDataset.id,
        target_column: targetColumn,
        feature_columns: selectedFeatures,
        selected_algorithms: selectedAlgorithms,
        test_size: testSplit,
        target_unit: 'quintals/ha'
      });

      setTrainingStatus('Benchmarking cross-validation scores...');
      await loadModels();
      setTrainingStatus('Training completed successfully!');
    } catch (err: any) {
      alert(`Training failed: ${err.message}`);
    } finally {
      setTraining(false);
    }
  };

  const handleDeleteModel = async (id: string) => {
    if (!window.confirm('Delete this trained model artifact?')) return;
    try {
      await api.deleteModel(id);
      await loadModels();
    } catch (err: any) {
      alert(err.message);
    }
  };

  // Prepare feature importance data
  const featureImpData = selectedModelForImportances?.feature_importances
    ? Object.entries(selectedModelForImportances.feature_importances)
        .map(([feature, weight]) => ({
          feature,
          weight: Number((weight * 100).toFixed(2))
        }))
        .sort((a, b) => b.weight - a.weight)
        .slice(0, 10)
    : [];

  return (
    <div className="space-y-8 pb-12">
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">Machine Learning Model Studio</h1>
        <p className="text-sm text-zinc-400 mt-1">
          Train, benchmark, and evaluate regression models with cross-validation and feature attribution analysis.
        </p>
      </div>

      {/* Model Studio Configuration Panel */}
      <div className="glass-card rounded-3xl p-6 border border-emerald-900/40">
        <h3 className="text-base font-bold text-white flex items-center gap-2 mb-4">
          <Sliders className="w-4 h-4 text-emerald-400" />
          <span>Training Pipeline Configuration</span>
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Target & Dataset */}
          <div className="space-y-3">
            <div>
              <label className="text-xs font-semibold text-zinc-300 block mb-1">Target Variable (y)</label>
              <select
                value={targetColumn}
                onChange={(e) => {
                  const newTgt = e.target.value;
                  setTargetColumn(newTgt);
                  setSelectedFeatures((prev) => prev.filter((f) => f !== newTgt));
                }}
                className="w-full bg-emerald-950/40 border border-emerald-900/60 rounded-xl px-3 py-2 text-xs text-white focus:outline-none"
              >
                {numericCols.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <div className="flex items-center justify-between text-xs mb-1">
                <span className="text-zinc-300 font-semibold">Holdout Test Split:</span>
                <span className="font-mono text-emerald-400 font-bold">{Math.round(testSplit * 100)}%</span>
              </div>
              <input
                type="range"
                min="0.1"
                max="0.4"
                step="0.05"
                value={testSplit}
                onChange={(e) => setTestSplit(parseFloat(e.target.value))}
                className="w-full accent-emerald-500"
              />
              <span className="text-[10px] text-zinc-500 font-mono">
                {Math.round((1 - testSplit) * 100)}% Train / {Math.round(testSplit * 100)}% Validation
              </span>
            </div>
          </div>

          {/* Select Algorithms */}
          <div className="space-y-2">
            <label className="text-xs font-semibold text-zinc-300 block">Algorithms to Benchmark</label>
            <div className="space-y-1.5 max-h-44 overflow-y-auto">
              {ALGO_OPTIONS.map((algo) => {
                const checked = selectedAlgorithms.includes(algo.id);
                return (
                  <button
                    key={algo.id}
                    onClick={() => {
                      setSelectedAlgorithms(
                        checked ? selectedAlgorithms.filter((x) => x !== algo.id) : [...selectedAlgorithms, algo.id]
                      );
                    }}
                    className={`w-full flex items-start gap-2.5 p-2 rounded-xl text-left border transition-all ${
                      checked
                        ? 'bg-emerald-950/60 border-emerald-500/40 text-emerald-300'
                        : 'bg-black/40 border-emerald-950/60 text-zinc-400 hover:border-emerald-900'
                    }`}
                  >
                    {checked ? (
                      <CheckSquare className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
                    ) : (
                      <Square className="w-4 h-4 text-zinc-600 flex-shrink-0 mt-0.5" />
                    )}
                    <div>
                      <p className="text-xs font-bold leading-tight">{algo.name}</p>
                      <p className="text-[10px] text-zinc-400 leading-tight">{algo.desc}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Select Features */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold text-zinc-300">Feature Inputs ({selectedFeatures.length})</label>
              <button
                onClick={() => {
                  const allF = columns.map((c) => c.name).filter((c) => c !== targetColumn);
                  setSelectedFeatures(selectedFeatures.length === allF.length ? [] : allF);
                }}
                className="text-[10px] text-emerald-400 hover:underline"
              >
                Toggle All
              </button>
            </div>
            <div className="flex flex-wrap gap-1.5 max-h-40 overflow-y-auto p-1 border border-emerald-950 rounded-xl bg-black/40">
              {columns
                .filter((c) => c.name !== targetColumn)
                .map((c) => {
                  const checked = selectedFeatures.includes(c.name);
                  return (
                    <button
                      key={c.name}
                      onClick={() => {
                        setSelectedFeatures(
                          checked ? selectedFeatures.filter((x) => x !== c.name) : [...selectedFeatures, c.name]
                        );
                      }}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-mono transition-colors ${
                        checked
                          ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                          : 'bg-emerald-950/20 text-zinc-400 border border-emerald-950 hover:border-emerald-800'
                      }`}
                    >
                      {c.name}
                    </button>
                  );
                })}
            </div>
          </div>
        </div>

        {/* Start Training Action Button */}
        <div className="mt-6 pt-4 border-t border-emerald-950/60 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="text-xs text-zinc-400 font-mono">
            {trainingStatus || 'Ready to fit models with 5-Fold Cross Validation'}
          </div>

          <button
            onClick={handleTrain}
            disabled={training}
            className="w-full sm:w-auto px-6 py-2.5 rounded-xl text-xs font-bold text-black bg-gradient-to-r from-emerald-400 to-lime-400 hover:from-emerald-300 hover:to-lime-300 shadow-lg shadow-emerald-500/20 transition-all flex items-center justify-center gap-2"
          >
            <Play className={`w-3.5 h-3.5 ${training ? 'animate-spin' : ''}`} />
            <span>{training ? 'Training Pipeline...' : 'Train Selected Regressors'}</span>
          </button>
        </div>
      </div>

      {/* Model Benchmark Leaderboard Table */}
      <div className="glass-card rounded-3xl p-6 border border-emerald-900/40">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <Trophy className="w-4 h-4 text-emerald-400" />
              <span>Model Leaderboard & Metric Benchmarks</span>
            </h3>
            <p className="text-xs text-zinc-400">Ranked by held-out R² score (Coefficient of Determination)</p>
          </div>
        </div>

        <div className="overflow-x-auto rounded-2xl border border-emerald-950/80">
          <table className="w-full text-left text-xs whitespace-nowrap">
            <thead className="bg-emerald-950/80 text-zinc-400 font-mono uppercase text-[10px]">
              <tr>
                <th className="p-3">Rank</th>
                <th className="p-3">Model Algorithm</th>
                <th className="p-3">R² Score</th>
                <th className="p-3">RMSE</th>
                <th className="p-3">MAE</th>
                <th className="p-3">5-Fold CV Mean</th>
                <th className="p-3">Train Time</th>
                <th className="p-3">Status</th>
                <th className="p-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-emerald-950/60 font-mono text-[11px]">
              {models.map((m, idx) => (
                <tr
                  key={m.id}
                  onClick={() => setSelectedModelForImportances(m)}
                  className={`hover:bg-emerald-950/30 cursor-pointer ${
                    m.is_best ? 'bg-emerald-950/20' : ''
                  }`}
                >
                  <td className="p-3 font-bold text-zinc-400">#{idx + 1}</td>
                  <td className="p-3 font-bold text-white flex items-center gap-2">
                    <span>{m.name}</span>
                    {m.is_best && (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                        ★ Best
                      </span>
                    )}
                  </td>
                  <td className="p-3 font-bold text-emerald-400">
                    {(m.r2 * 100).toFixed(2)}%
                  </td>
                  <td className="p-3 text-zinc-300">{m.rmse.toFixed(3)}</td>
                  <td className="p-3 text-zinc-300">{m.mae.toFixed(3)}</td>
                  <td className="p-3 text-zinc-400">
                    {m.cv_mean_r2 ? `${(m.cv_mean_r2 * 100).toFixed(1)}%` : 'N/A'}
                  </td>
                  <td className="p-3 text-zinc-400">{m.training_duration_ms} ms</td>
                  <td className="p-3 text-emerald-400 flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                    Fitted
                  </td>
                  <td className="p-3 text-right">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDeleteModel(m.id);
                      }}
                      className="p-1 text-red-400/80 hover:text-red-300"
                      title="Delete Model"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Feature Importances & Explanations */}
      {selectedModelForImportances && (
        <div className="glass-card rounded-3xl p-6 border border-emerald-900/40">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-base font-bold text-white">
                Agronomic Feature Importance: {selectedModelForImportances.name}
              </h3>
              <p className="text-xs text-zinc-400">Relative weight attributed to each agricultural input factor</p>
            </div>
            <span className="text-xs font-mono text-emerald-400 bg-emerald-950 px-2.5 py-1 rounded-lg border border-emerald-800/40">
              Tree Gini Importance / Coefficients
            </span>
          </div>

          <div className="h-72 w-full">
            {featureImpData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={featureImpData}
                  layout="vertical"
                  margin={{ top: 10, right: 20, left: 60, bottom: 10 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#13241b" />
                  <XAxis type="number" stroke="#71717a" fontSize={11} unit="%" />
                  <YAxis dataKey="feature" type="category" stroke="#71717a" fontSize={11} width={80} />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#09130e', borderColor: '#064e3b', borderRadius: '12px', fontSize: '12px' }}
                    formatter={(val: any) => [`${val}%`, 'Importance Weight']}
                  />
                  <Bar dataKey="weight" fill="#10b981" radius={[0, 6, 6, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-zinc-500 text-sm">
                Linear or Dummy models do not compute non-linear feature importances. Select XGBoost or Random Forest.
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
