import React, { useState, useEffect, useRef } from 'react';
import {
  Database,
  UploadCloud,
  FileSpreadsheet,
  CheckCircle2,
  Trash2,
  Edit2,
  Download,
  Eye,
  Columns,
  Layers,
  ArrowRightLeft,
  AlertTriangle,
  Sparkles,
  BarChart,
  Search,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import { Dataset } from '../types';
import { api } from '../services/api';

interface DatasetsViewProps {
  onDatasetActivated?: (dataset: Dataset) => void;
}

export const DatasetsView: React.FC<DatasetsViewProps> = ({ onDatasetActivated }) => {
  const [datasets, setDatasets] = useState<Dataset[]>([]);
  const [activeDataset, setActiveDataset] = useState<Dataset | null>(null);
  const [selectedDataset, setSelectedDataset] = useState<Dataset | null>(null);
  const [previewData, setPreviewData] = useState<{ columns: string[]; rows: any[]; total: number } | null>(null);
  const [previewSearch, setPreviewSearch] = useState('');
  const [previewPage, setPreviewPage] = useState(0);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [renameId, setRenameId] = useState<string | null>(null);
  const [renameValue, setRenameValue] = useState('');
  const [compareId1, setCompareId1] = useState<string>('');
  const [compareId2, setCompareId2] = useState<string>('');
  const [comparisonResult, setComparisonResult] = useState<any | null>(null);
  const [dragOver, setDragOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    loadDatasets();
  }, []);

  const loadDatasets = async () => {
    try {
      setLoading(true);
      const list = await api.getDatasets();
      setDatasets(list);
      const active = list.find((d) => d.is_active) || list[0] || null;
      setActiveDataset(active);
      setSelectedDataset(active);
      if (active) {
        loadPreview(active.id, 0, '');
      }
    } catch (err) {
      console.error('Failed to load datasets:', err);
    } finally {
      setLoading(false);
    }
  };

  const loadPreview = async (datasetId: string, page: number, search: string) => {
    try {
      const res = await api.getDatasetPreview(datasetId, 25, page * 25, search);
      setPreviewData(res);
      setPreviewPage(page);
    } catch (err) {
      console.error('Failed to load preview:', err);
    }
  };

  const handleFileUpload = async (file: File) => {
    try {
      setUploading(true);
      const newDs = await api.uploadDataset(file);
      await loadDatasets();
      setSelectedDataset(newDs);
      loadPreview(newDs.id, 0, '');
    } catch (err: any) {
      alert(`Upload error: ${err.message}`);
    } finally {
      setUploading(false);
    }
  };

  const handleActivate = async (id: string) => {
    try {
      const activated = await api.activateDataset(id);
      setActiveDataset(activated);
      setDatasets((prev) => prev.map((d) => ({ ...d, is_active: d.id === id })));
      if (onDatasetActivated) onDatasetActivated(activated);
    } catch (err: any) {
      alert(err.message);
    }
  };

  const handleDelete = async (id: string, name: string) => {
    if (!window.confirm(`Are you sure you want to delete dataset "${name}"?`)) return;
    try {
      await api.deleteDataset(id);
      await loadDatasets();
    } catch (err: any) {
      alert(err.message);
    }
  };

  const handleRename = async (id: string) => {
    if (!renameValue.trim()) return;
    try {
      await api.renameDataset(id, renameValue.trim());
      setRenameId(null);
      await loadDatasets();
    } catch (err: any) {
      alert(err.message);
    }
  };

  const handleCompare = async () => {
    if (!compareId1 || !compareId2 || compareId1 === compareId2) {
      alert('Please select two distinct datasets to compare');
      return;
    }
    try {
      const res = await api.compareDatasets(compareId1, compareId2);
      setComparisonResult(res);
    } catch (err: any) {
      alert(err.message);
    }
  };

  return (
    <div className="space-y-8 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">Dataset Intelligence Lab</h1>
          <p className="text-sm text-zinc-400 mt-1">
            Ingest, profile, audit, and compare agricultural datasets with automatic schema and target detection.
          </p>
        </div>

        <button
          onClick={() => fileInputRef.current?.click()}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold text-black bg-gradient-to-r from-emerald-400 to-lime-400 hover:from-emerald-300 hover:to-lime-300 shadow-lg shadow-emerald-500/20 transition-all"
        >
          <UploadCloud className="w-4 h-4" />
          <span>Upload New Dataset</span>
        </button>
        <input
          ref={fileInputRef}
          type="file"
          accept=".csv,.xlsx,.xls,.json"
          className="hidden"
          onChange={(e) => {
            if (e.target.files && e.target.files[0]) {
              handleFileUpload(e.target.files[0]);
            }
          }}
        />
      </div>

      {/* Drag and Drop Zone */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragOver(false);
          if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            handleFileUpload(e.dataTransfer.files[0]);
          }
        }}
        onClick={() => fileInputRef.current?.click()}
        className={`glass-card rounded-3xl p-8 border-2 border-dashed transition-all cursor-pointer text-center relative overflow-hidden ${
          dragOver
            ? 'border-emerald-400 bg-emerald-950/40 glow-emerald'
            : 'border-emerald-900/60 hover:border-emerald-500/50 hover:bg-emerald-950/20'
        }`}
      >
        <div className="w-14 h-14 rounded-2xl bg-emerald-950/90 border border-emerald-800/60 flex items-center justify-center text-emerald-400 mx-auto mb-3">
          <UploadCloud className="w-7 h-7" />
        </div>
        <h3 className="text-base font-bold text-white mb-1">
          {uploading ? 'Profiling and Uploading...' : 'Drag and Drop Agricultural Dataset Here'}
        </h3>
        <p className="text-xs text-zinc-400 max-w-md mx-auto mb-2">
          Supports CSV, Excel (.xlsx, .xls), and structured JSON. Automatic data type inference, missing value detection, and target recommendations.
        </p>
        <div className="inline-flex items-center gap-2 text-[11px] font-mono text-emerald-400 bg-emerald-950/80 px-3 py-1 rounded-full border border-emerald-800/50">
          <span>Max 100MB</span> • <span>Preserves Original Unchanged</span>
        </div>
      </div>

      {/* Datasets List Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Left Column: Dataset Cards */}
        <div className="md:col-span-1 space-y-3">
          <h3 className="text-sm font-bold text-zinc-300 uppercase tracking-wider flex items-center justify-between">
            <span>Available Datasets ({datasets.length})</span>
          </h3>

          <div className="space-y-2.5 max-h-[600px] overflow-y-auto pr-1">
            {datasets.map((d) => {
              const isSel = selectedDataset?.id === d.id;
              const isAct = activeDataset?.id === d.id;

              return (
                <div
                  key={d.id}
                  onClick={() => {
                    setSelectedDataset(d);
                    loadPreview(d.id, 0, '');
                  }}
                  className={`p-4 rounded-2xl border transition-all cursor-pointer relative ${
                    isSel
                      ? 'bg-emerald-950/50 border-emerald-500/50 shadow-md shadow-emerald-500/10'
                      : 'glass-card border-emerald-950/60 hover:border-emerald-800/50'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-lg bg-emerald-950 border border-emerald-800/50 flex items-center justify-center text-emerald-400">
                        <FileSpreadsheet className="w-4 h-4" />
                      </div>
                      <div>
                        {renameId === d.id ? (
                          <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
                            <input
                              type="text"
                              value={renameValue}
                              onChange={(e) => setRenameValue(e.target.value)}
                              className="px-2 py-0.5 text-xs bg-black border border-emerald-500 rounded text-white"
                            />
                            <button
                              onClick={() => handleRename(d.id)}
                              className="text-xs text-emerald-400 font-bold px-1"
                            >
                              ✓
                            </button>
                          </div>
                        ) : (
                          <h4 className="text-sm font-bold text-white truncate max-w-[170px]">{d.name}</h4>
                        )}
                        <p className="text-[11px] text-zinc-400 font-mono">
                          {d.row_count?.toLocaleString()} rows • {d.col_count} cols • {d.file_type.toUpperCase()}
                        </p>
                      </div>
                    </div>

                    {isAct && (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                        Active
                      </span>
                    )}
                  </div>

                  {/* Actions Bar */}
                  <div className="flex items-center justify-between mt-3 pt-2.5 border-t border-emerald-950/60 text-xs">
                    {!isAct && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleActivate(d.id);
                        }}
                        className="text-emerald-400 hover:text-emerald-300 font-semibold text-[11px]"
                      >
                        Set as Active
                      </button>
                    )}
                    {isAct && <span className="text-[11px] text-zinc-500 font-mono">In Use for ML</span>}

                    <div className="flex items-center gap-2">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setRenameId(d.id);
                          setRenameValue(d.name);
                        }}
                        className="p-1 text-zinc-400 hover:text-white"
                        title="Rename"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>

                      <a
                        href={`/api/datasets/${d.id}/download`}
                        onClick={(e) => e.stopPropagation()}
                        download
                        className="p-1 text-zinc-400 hover:text-white"
                        title="Download Original"
                      >
                        <Download className="w-3.5 h-3.5" />
                      </a>

                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDelete(d.id, d.name);
                        }}
                        className="p-1 text-red-400/80 hover:text-red-300"
                        title="Delete"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Column: Profiling Summary & Audit */}
        <div className="md:col-span-2 space-y-6">
          {selectedDataset && (
            <div className="glass-card rounded-3xl p-6 border border-emerald-900/40">
              <div className="flex items-start justify-between mb-6">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-xl font-bold text-white">{selectedDataset.name}</h3>
                    {selectedDataset.is_cleaned && (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-lime-500/20 text-lime-400 border border-lime-500/30">
                        Cleaned Version
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-zinc-400 font-mono mt-0.5">
                    Original File: {selectedDataset.filename} • Created: {new Date(selectedDataset.created_at).toLocaleDateString()}
                  </p>
                </div>

                <div className="text-right">
                  <span className="text-xs text-zinc-400 block">Quality Health</span>
                  <span className="text-2xl font-bold text-emerald-400 font-mono">
                    {selectedDataset.meta?.quality_score || 95} / 100
                  </span>
                </div>
              </div>

              {/* Quick Health Stats */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
                <div className="p-3 rounded-xl bg-emerald-950/30 border border-emerald-900/40">
                  <span className="text-[10px] text-zinc-400 uppercase">Records</span>
                  <p className="text-base font-bold text-white font-mono">{selectedDataset.row_count?.toLocaleString()}</p>
                </div>
                <div className="p-3 rounded-xl bg-emerald-950/30 border border-emerald-900/40">
                  <span className="text-[10px] text-zinc-400 uppercase">Columns</span>
                  <p className="text-base font-bold text-white font-mono">{selectedDataset.col_count}</p>
                </div>
                <div className="p-3 rounded-xl bg-emerald-950/30 border border-emerald-900/40">
                  <span className="text-[10px] text-zinc-400 uppercase">Missing Values</span>
                  <p className="text-base font-bold text-white font-mono">
                    {selectedDataset.meta?.missing_total || 0} ({selectedDataset.meta?.missing_pct || 0}%)
                  </p>
                </div>
                <div className="p-3 rounded-xl bg-emerald-950/30 border border-emerald-900/40">
                  <span className="text-[10px] text-zinc-400 uppercase">Duplicates</span>
                  <p className="text-base font-bold text-white font-mono">{selectedDataset.meta?.duplicates_count || 0}</p>
                </div>
              </div>

              {/* Recommended Targets Section */}
              {selectedDataset.meta?.recommended_targets && selectedDataset.meta.recommended_targets.length > 0 && (
                <div className="mb-6 p-4 rounded-2xl bg-emerald-950/40 border border-emerald-800/40">
                  <div className="flex items-center gap-2 mb-2 text-xs font-bold text-emerald-400">
                    <Sparkles className="w-4 h-4" />
                    <span>Recommended Machine Learning Prediction Targets</span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {selectedDataset.meta.recommended_targets.map((tgt, idx) => (
                      <span
                        key={idx}
                        className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl text-xs font-mono bg-black/50 border border-emerald-700/40 text-emerald-300"
                      >
                        <span className="font-bold">{tgt.column}</span>
                        <span className="text-[10px] text-zinc-400">({tgt.confidence} Confidence)</span>
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Columns Table */}
              <div className="mb-6">
                <h4 className="text-xs font-bold text-zinc-300 uppercase tracking-wider mb-2">Column Data Profiles</h4>
                <div className="max-h-60 overflow-y-auto rounded-xl border border-emerald-950/80">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-emerald-950/60 text-zinc-400 font-mono uppercase text-[10px]">
                      <tr>
                        <th className="p-2.5">Column</th>
                        <th className="p-2.5">Type</th>
                        <th className="p-2.5">Missing</th>
                        <th className="p-2.5">Unique</th>
                        <th className="p-2.5">Distribution Summary</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-emerald-950/60 font-mono text-[11px]">
                      {selectedDataset.meta?.columns?.map((c) => (
                        <tr key={c.name} className="hover:bg-emerald-950/30">
                          <td className="p-2.5 font-bold text-white">{c.name}</td>
                          <td className="p-2.5">
                            <span
                              className={`px-1.5 py-0.5 rounded text-[10px] ${
                                c.type === 'numeric'
                                  ? 'bg-blue-500/20 text-blue-300'
                                  : c.type === 'datetime'
                                  ? 'bg-purple-500/20 text-purple-300'
                                  : 'bg-emerald-500/20 text-emerald-300'
                              }`}
                            >
                              {c.type}
                            </span>
                          </td>
                          <td className="p-2.5 text-zinc-400">
                            {c.null_count} ({c.null_pct}%)
                          </td>
                          <td className="p-2.5 text-zinc-400">{c.unique_count}</td>
                          <td className="p-2.5 text-zinc-300">
                            {c.type === 'numeric'
                              ? `Min: ${c.min} | Mean: ${c.mean} | Max: ${c.max}`
                              : c.top_values
                              ? Object.keys(c.top_values).slice(0, 3).join(', ')
                              : '-'}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Live Preview Table */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <h4 className="text-xs font-bold text-zinc-300 uppercase tracking-wider">Dataset Records Preview</h4>
                  <div className="flex items-center gap-2">
                    <div className="relative">
                      <Search className="w-3.5 h-3.5 text-zinc-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        placeholder="Search records..."
                        value={previewSearch}
                        onChange={(e) => {
                          setPreviewSearch(e.target.value);
                          loadPreview(selectedDataset.id, 0, e.target.value);
                        }}
                        className="bg-emerald-950/40 border border-emerald-900/50 rounded-lg pl-8 pr-3 py-1 text-xs text-white placeholder-zinc-500 focus:outline-none"
                      />
                    </div>
                  </div>
                </div>

                <div className="overflow-x-auto rounded-xl border border-emerald-950/80 max-h-72">
                  <table className="w-full text-left text-xs whitespace-nowrap">
                    <thead className="bg-emerald-950/80 text-zinc-400 font-mono uppercase text-[10px]">
                      <tr>
                        {previewData?.columns.map((col) => (
                          <th key={col} className="p-2.5">
                            {col}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-emerald-950/60 font-mono text-[11px]">
                      {previewData?.rows.map((row, rIdx) => (
                        <tr key={rIdx} className="hover:bg-emerald-950/20">
                          {previewData.columns.map((col) => (
                            <td key={col} className="p-2.5 text-zinc-300">
                              {row[col] !== null && row[col] !== undefined ? String(row[col]) : '-'}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Pagination */}
                <div className="flex items-center justify-between mt-3 text-xs text-zinc-400">
                  <span>
                    Showing {previewPage * 25 + 1} - {Math.min((previewPage + 1) * 25, previewData?.total || 0)} of{' '}
                    {previewData?.total || 0} rows
                  </span>
                  <div className="flex items-center gap-1">
                    <button
                      disabled={previewPage === 0}
                      onClick={() => loadPreview(selectedDataset.id, previewPage - 1, previewSearch)}
                      className="p-1 rounded bg-emerald-950 border border-emerald-900 disabled:opacity-30"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <span className="px-2 font-mono">{previewPage + 1}</span>
                    <button
                      disabled={(previewPage + 1) * 25 >= (previewData?.total || 0)}
                      onClick={() => loadPreview(selectedDataset.id, previewPage + 1, previewSearch)}
                      className="p-1 rounded bg-emerald-950 border border-emerald-900 disabled:opacity-30"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Dataset Comparison Tool */}
          <div className="glass-card rounded-3xl p-6 border border-emerald-900/40">
            <h4 className="text-sm font-bold text-white flex items-center gap-2 mb-3">
              <ArrowRightLeft className="w-4 h-4 text-emerald-400" />
              <span>Dataset Comparison & Difference Auditor</span>
            </h4>
            <p className="text-xs text-zinc-400 mb-4">
              Compare schemas, column sets, row volume, and data quality between raw and cleaned versions.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-4">
              <select
                value={compareId1}
                onChange={(e) => setCompareId1(e.target.value)}
                className="bg-emerald-950/40 border border-emerald-900/60 rounded-xl px-3 py-2 text-xs text-white"
              >
                <option value="">Select First Dataset</option>
                {datasets.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name}
                  </option>
                ))}
              </select>

              <select
                value={compareId2}
                onChange={(e) => setCompareId2(e.target.value)}
                className="bg-emerald-950/40 border border-emerald-900/60 rounded-xl px-3 py-2 text-xs text-white"
              >
                <option value="">Select Second Dataset</option>
                {datasets.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name}
                  </option>
                ))}
              </select>

              <button
                onClick={handleCompare}
                className="px-4 py-2 rounded-xl text-xs font-bold text-black bg-emerald-400 hover:bg-emerald-300 transition-colors"
              >
                Compare Datasets
              </button>
            </div>

            {comparisonResult && (
              <div className="p-4 rounded-2xl bg-black/50 border border-emerald-900/60 space-y-3 text-xs">
                <div className="grid grid-cols-2 gap-4 border-b border-emerald-950 pb-3">
                  <div>
                    <span className="text-zinc-400 block">Dataset 1</span>
                    <strong className="text-white text-sm">{comparisonResult.dataset1.name}</strong>
                    <p className="text-zinc-500 font-mono">{comparisonResult.dataset1.row_count} rows</p>
                  </div>
                  <div>
                    <span className="text-zinc-400 block">Dataset 2</span>
                    <strong className="text-white text-sm">{comparisonResult.dataset2.name}</strong>
                    <p className="text-zinc-500 font-mono">{comparisonResult.dataset2.row_count} rows</p>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2 text-center font-mono text-[11px]">
                  <div className="p-2 rounded bg-emerald-950/40">
                    <span className="text-zinc-400 block text-[10px]">Common Columns</span>
                    <strong className="text-emerald-400">{comparisonResult.common_columns.length}</strong>
                  </div>
                  <div className="p-2 rounded bg-emerald-950/40">
                    <span className="text-zinc-400 block text-[10px]">Row Diff</span>
                    <strong className="text-white">{comparisonResult.row_difference}</strong>
                  </div>
                  <div className="p-2 rounded bg-emerald-950/40">
                    <span className="text-zinc-400 block text-[10px]">Quality Score Diff</span>
                    <strong className="text-emerald-400">{comparisonResult.quality_score_diff} pts</strong>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
