import React, { useState, useEffect, useRef } from 'react';
import {
  Layers,
  UploadCloud,
  FileSpreadsheet,
  CheckCircle2,
  AlertTriangle,
  Download,
  Play,
  Search,
  BarChart2,
  ChevronLeft,
  ChevronRight,
  Sparkles
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Cell
} from 'recharts';
import { MLModel, BatchPredictionResult } from '../types';
import { api } from '../services/api';

export const BatchPredictionView: React.FC = () => {
  const [models, setModels] = useState<MLModel[]>([]);
  const [selectedModelId, setSelectedModelId] = useState<string>('');
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [filePreview, setFilePreview] = useState<any | null>(null);
  const [columnMapping, setColumnMapping] = useState<Record<string, string>>({});
  const [modelFeatures, setModelFeatures] = useState<string[]>([]);
  const [processing, setProcessing] = useState<boolean>(false);
  const [batchResult, setBatchResult] = useState<BatchPredictionResult | null>(null);
  const [resultSearch, setResultSearch] = useState<string>('');
  const [resultPage, setResultPage] = useState<number>(0);
  const fileInputRef = useRef<HTMLInputElement>(null);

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
        setModelFeatures(best.feature_columns || []);
      }
    } catch (err) {
      console.error('Failed to load models:', err);
    }
  };

  const handleModelChange = async (modelId: string) => {
    setSelectedModelId(modelId);
    const m = models.find((x) => x.id === modelId);
    if (m) {
      setModelFeatures(m.feature_columns || []);
      if (filePreview?.columns) {
        // Auto suggest mapping
        const res = await api.suggestBatchMapping(filePreview.columns, modelId);
        setColumnMapping(res.mapping || {});
      }
    }
  };

  const handleFileSelect = async (file: File) => {
    try {
      setUploadedFile(file);
      const preview = await api.previewBatchFile(file);
      setFilePreview(preview);

      // Auto suggest mapping
      if (selectedModelId) {
        const res = await api.suggestBatchMapping(preview.columns, selectedModelId);
        setColumnMapping(res.mapping || {});
      }
    } catch (err: any) {
      alert(`File preview error: ${err.message}`);
    }
  };

  const handleRunBatch = async () => {
    if (!filePreview || !selectedModelId) {
      alert('Upload a file and select a model');
      return;
    }

    // Validate that all required features have a mapping
    const unmapped = modelFeatures.filter((f) => !columnMapping[f]);
    if (unmapped.length > 0) {
      alert(`Please map columns for: ${unmapped.join(', ')}`);
      return;
    }

    try {
      setProcessing(true);
      const res = await api.runBatchPredict({
        file_path: filePreview.temp_file_path,
        model_id: selectedModelId,
        column_mapping: columnMapping
      });
      setBatchResult(res);
      setResultPage(0);
    } catch (err: any) {
      alert(`Batch prediction failed: ${err.message}`);
    } finally {
      setProcessing(false);
    }
  };

  // Filter preview records
  const filteredRows = batchResult?.preview_records
    ? batchResult.preview_records.filter((row) =>
        resultSearch
          ? Object.values(row).some((val) =>
              String(val).toLowerCase().includes(resultSearch.toLowerCase())
            )
          : true
      )
    : [];

  const pageSize = 15;
  const pagedRows = filteredRows.slice(resultPage * pageSize, (resultPage + 1) * pageSize);

  return (
    <div className="space-y-8 pb-12">
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">Batch Prediction Center</h1>
        <p className="text-sm text-zinc-400 mt-1">
          Upload spreadsheets containing hundreds of agricultural field records to execute high-throughput yield inference.
        </p>
      </div>

      {/* Step 1: Upload File & Select Model */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Upload Box */}
        <div className="glass-card rounded-3xl p-6 border border-emerald-900/40">
          <h3 className="text-sm font-bold text-white mb-2">1. Upload Prediction File</h3>
          <p className="text-xs text-zinc-400 mb-4">Upload CSV or Excel file containing field inputs.</p>

          <div
            onClick={() => fileInputRef.current?.click()}
            className="border-2 border-dashed border-emerald-900/80 hover:border-emerald-500/50 rounded-2xl p-6 text-center cursor-pointer transition-colors bg-black/40"
          >
            <UploadCloud className="w-8 h-8 text-emerald-400 mx-auto mb-2" />
            <span className="text-xs font-bold text-white block">
              {uploadedFile ? uploadedFile.name : 'Choose CSV or Excel File'}
            </span>
            <span className="text-[10px] text-zinc-500">
              {filePreview ? `${filePreview.total_rows} records detected` : 'Click to select batch file'}
            </span>
          </div>
          <input
            ref={fileInputRef}
            type="file"
            accept=".csv,.xlsx,.xls"
            className="hidden"
            onChange={(e) => {
              if (e.target.files && e.target.files[0]) {
                handleFileSelect(e.target.files[0]);
              }
            }}
          />
        </div>

        {/* Model Selection Box */}
        <div className="glass-card rounded-3xl p-6 border border-emerald-900/40 flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-bold text-white mb-2">2. Select Inference Model</h3>
            <p className="text-xs text-zinc-400 mb-4">Choose trained model pipeline for vectorized predictions.</p>

            <select
              value={selectedModelId}
              onChange={(e) => handleModelChange(e.target.value)}
              className="w-full bg-emerald-950/40 border border-emerald-900/60 rounded-xl px-3.5 py-2.5 text-xs font-bold text-white focus:outline-none mb-3"
            >
              {models.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name} • R²: {(m.r2 * 100).toFixed(1)}% {m.is_best ? '★ BEST' : ''}
                </option>
              ))}
            </select>
          </div>

          <div className="p-3 rounded-xl bg-emerald-950/30 border border-emerald-950 text-xs font-mono text-zinc-400">
            <span>Required Model Features: </span>
            <span className="text-emerald-400 font-bold">{modelFeatures.length} attributes</span>
          </div>
        </div>
      </div>

      {/* Step 2: Column Mapping Interface */}
      {filePreview && modelFeatures.length > 0 && (
        <div className="glass-card rounded-3xl p-6 border border-emerald-900/40">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-base font-bold text-white">3. Intelligent Column Schema Mapping</h3>
              <p className="text-xs text-zinc-400">
                Match each model feature requirement with the corresponding column in your uploaded file.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 mb-6">
            {modelFeatures.map((feat) => {
              const mapped = columnMapping[feat];
              return (
                <div key={feat} className="p-3 rounded-xl bg-black/40 border border-emerald-950">
                  <div className="flex items-center justify-between text-xs mb-1">
                    <span className="font-mono font-bold text-emerald-300">{feat}</span>
                    {mapped ? (
                      <span className="text-[10px] text-emerald-400 flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3" /> Mapped
                      </span>
                    ) : (
                      <span className="text-[10px] text-amber-400 flex items-center gap-1">
                        <AlertTriangle className="w-3 h-3" /> Missing
                      </span>
                    )}
                  </div>
                  <select
                    value={columnMapping[feat] || ''}
                    onChange={(e) => setColumnMapping({ ...columnMapping, [feat]: e.target.value })}
                    className="w-full bg-emerald-950/40 border border-emerald-900/60 rounded-lg px-2.5 py-1 text-xs text-white"
                  >
                    <option value="">-- Select File Column --</option>
                    {filePreview.columns.map((c: string) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
              );
            })}
          </div>

          <button
            onClick={handleRunBatch}
            disabled={processing}
            className="w-full py-3.5 rounded-2xl text-xs font-bold text-black bg-gradient-to-r from-emerald-400 to-lime-400 hover:from-emerald-300 hover:to-lime-300 shadow-xl shadow-emerald-500/25 transition-all flex items-center justify-center gap-2"
          >
            <Play className={`w-4 h-4 ${processing ? 'animate-spin' : ''}`} />
            <span>{processing ? 'Processing High-Throughput Inference...' : 'Generate Batch Predictions'}</span>
          </button>
        </div>
      )}

      {/* Step 3: Batch Results, Distributions & Download */}
      {batchResult && (
        <div className="space-y-6">
          {/* Summary KPIs */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="glass-card rounded-2xl p-4 border border-emerald-900/40">
              <span className="text-xs text-zinc-400 uppercase">Records Processed</span>
              <h4 className="text-2xl font-bold text-white font-mono">{batchResult.total_records.toLocaleString()}</h4>
            </div>
            <div className="glass-card rounded-2xl p-4 border border-emerald-900/40">
              <span className="text-xs text-zinc-400 uppercase">Average Predicted Yield</span>
              <h4 className="text-2xl font-bold text-emerald-400 font-mono">
                {batchResult.stats.mean} {batchResult.target_unit}
              </h4>
            </div>
            <div className="glass-card rounded-2xl p-4 border border-emerald-900/40">
              <span className="text-xs text-zinc-400 uppercase">Yield Range (Min - Max)</span>
              <h4 className="text-xl font-bold text-white font-mono">
                {batchResult.stats.min} - {batchResult.stats.max}
              </h4>
            </div>
            <div className="glass-card rounded-2xl p-4 border border-emerald-900/40">
              <span className="text-xs text-zinc-400 uppercase">Standard Deviation</span>
              <h4 className="text-2xl font-bold text-lime-400 font-mono">±{batchResult.stats.std}</h4>
            </div>
          </div>

          {/* Distribution Histogram & Download Links */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 glass-card rounded-3xl p-6 border border-emerald-900/40">
              <h3 className="text-base font-bold text-white mb-2">Predicted Yield Distribution</h3>
              <p className="text-xs text-zinc-400 mb-4">Histogram frequency of predicted harvest outputs</p>
              <div className="h-60 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={batchResult.distribution_bins}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#13241b" />
                    <XAxis dataKey="bin" stroke="#71717a" fontSize={10} angle={-20} textAnchor="end" />
                    <YAxis stroke="#71717a" fontSize={11} />
                    <Tooltip
                      contentStyle={{ backgroundColor: '#09130e', borderColor: '#064e3b', borderRadius: '12px', fontSize: '12px' }}
                    />
                    <Bar dataKey="count" fill="#10b981" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="glass-card rounded-3xl p-6 border border-emerald-900/40 flex flex-col justify-between">
              <div>
                <h3 className="text-base font-bold text-white mb-2">Export Enriched Dataset</h3>
                <p className="text-xs text-zinc-400 mb-6">
                  Original spreadsheet columns preserved with appended prediction output columns.
                </p>

                <div className="space-y-3">
                  <a
                    href={`/api/batch/download/${batchResult.export_csv}`}
                    download
                    className="w-full py-3 px-4 rounded-xl text-xs font-bold text-emerald-300 bg-emerald-950/60 hover:bg-emerald-900/60 border border-emerald-800/60 transition-all flex items-center justify-center gap-2"
                  >
                    <Download className="w-4 h-4" />
                    <span>Download CSV Dataset</span>
                  </a>

                  <a
                    href={`/api/batch/download/${batchResult.export_xlsx}`}
                    download
                    className="w-full py-3 px-4 rounded-xl text-xs font-bold text-lime-300 bg-lime-950/60 hover:bg-lime-900/60 border border-lime-800/60 transition-all flex items-center justify-center gap-2"
                  >
                    <FileSpreadsheet className="w-4 h-4" />
                    <span>Download Excel XLSX</span>
                  </a>
                </div>
              </div>

              <div className="p-3 rounded-xl bg-black/40 border border-emerald-950 text-[11px] font-mono text-zinc-500">
                Preserves all original input rows and adds column: {batchResult.prediction_column}
              </div>
            </div>
          </div>

          {/* Results Table */}
          <div className="glass-card rounded-3xl p-6 border border-emerald-900/40">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4">
              <h3 className="text-base font-bold text-white">Prediction Table Preview</h3>
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-zinc-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Search batch rows..."
                  value={resultSearch}
                  onChange={(e) => setResultSearch(e.target.value)}
                  className="bg-emerald-950/40 border border-emerald-900/50 rounded-lg pl-8 pr-3 py-1 text-xs text-white placeholder-zinc-500"
                />
              </div>
            </div>

            <div className="overflow-x-auto rounded-2xl border border-emerald-950/80 max-h-72">
              <table className="w-full text-left text-xs whitespace-nowrap">
                <thead className="bg-emerald-950/80 text-zinc-400 font-mono uppercase text-[10px]">
                  <tr>
                    {batchResult.preview_columns.map((c) => (
                      <th
                        key={c}
                        className={`p-2.5 ${
                          c === batchResult.prediction_column ? 'bg-emerald-900/60 text-emerald-300' : ''
                        }`}
                      >
                        {c}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-emerald-950/60 font-mono text-[11px]">
                  {pagedRows.map((row, idx) => (
                    <tr key={idx} className="hover:bg-emerald-950/20">
                      {batchResult.preview_columns.map((col) => {
                        const isPred = col === batchResult.prediction_column;
                        return (
                          <td
                            key={col}
                            className={`p-2.5 ${isPred ? 'font-bold text-emerald-400 bg-emerald-950/30' : 'text-zinc-300'}`}
                          >
                            {row[col] !== null && row[col] !== undefined ? String(row[col]) : '-'}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination Controls */}
            <div className="flex items-center justify-between mt-3 text-xs text-zinc-400">
              <span>
                Showing {resultPage * pageSize + 1} -{' '}
                {Math.min((resultPage + 1) * pageSize, filteredRows.length)} of {filteredRows.length} preview rows
              </span>
              <div className="flex items-center gap-1">
                <button
                  disabled={resultPage === 0}
                  onClick={() => setResultPage(resultPage - 1)}
                  className="p-1 rounded bg-emerald-950 border border-emerald-900 disabled:opacity-30"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <span className="px-2 font-mono">{resultPage + 1}</span>
                <button
                  disabled={(resultPage + 1) * pageSize >= filteredRows.length}
                  onClick={() => setResultPage(resultPage + 1)}
                  className="p-1 rounded bg-emerald-950 border border-emerald-900 disabled:opacity-30"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
