import React, { useState, useEffect } from 'react';
import {
  History,
  Trash2,
  Download,
  Search,
  Sparkles,
  Calendar,
  Layers,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import { PredictionLog } from '../types';
import { api } from '../services/api';

export const HistoryView: React.FC = () => {
  const [history, setHistory] = useState<PredictionLog[]>([]);
  const [search, setSearch] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(true);
  const [page, setPage] = useState<number>(0);

  useEffect(() => {
    loadHistory();
  }, []);

  const loadHistory = async () => {
    try {
      setLoading(true);
      const res = await api.getPredictionHistory();
      setHistory(res);
    } catch (err) {
      console.error('Failed to load history:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Delete this prediction from history?')) return;
    try {
      await api.deletePredictionHistory(id);
      setHistory((prev) => prev.filter((p) => p.id !== id));
    } catch (err: any) {
      alert(err.message);
    }
  };

  const handleExportCSV = () => {
    if (history.length === 0) return;
    const headers = ['ID', 'Date', 'Model', 'Algorithm', 'Predicted_Yield', 'Unit', 'Lower_Bound', 'Upper_Bound', 'Notes'];
    const rows = history.map((h) => [
      h.id,
      h.created_at,
      `"${h.model_name}"`,
      h.algorithm,
      h.predicted_yield,
      h.unit,
      h.confidence_lower || '',
      h.confidence_upper || '',
      `"${h.notes || ''}"`
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `agripredict_prediction_history_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const filtered = history.filter((item) => {
    if (!search) return true;
    const s = search.toLowerCase();
    return (
      item.model_name.toLowerCase().includes(s) ||
      item.algorithm.toLowerCase().includes(s) ||
      (item.notes && item.notes.toLowerCase().includes(s)) ||
      JSON.stringify(item.inputs).toLowerCase().includes(s)
    );
  });

  const pageSize = 12;
  const paged = filtered.slice(page * pageSize, (page + 1) * pageSize);

  return (
    <div className="space-y-8 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">Prediction History Log</h1>
          <p className="text-sm text-zinc-400 mt-1">
            Auditable repository of historical crop-yield inference runs with exact parameter snapshots.
          </p>
        </div>

        <button
          onClick={handleExportCSV}
          disabled={history.length === 0}
          className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold text-emerald-300 bg-emerald-950/60 hover:bg-emerald-900/60 border border-emerald-800/60 transition-all disabled:opacity-40"
        >
          <Download className="w-4 h-4" />
          <span>Export History (CSV)</span>
        </button>
      </div>

      {/* Main Table Card */}
      <div className="glass-card rounded-3xl p-6 border border-emerald-900/40">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4">
          <div className="relative w-full sm:w-72">
            <Search className="w-3.5 h-3.5 text-zinc-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search history by crop, model, notes..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-emerald-950/40 border border-emerald-900/50 rounded-lg pl-8 pr-3 py-1.5 text-xs text-white placeholder-zinc-500 focus:outline-none"
            />
          </div>

          <span className="text-xs text-zinc-400 font-mono">
            {filtered.length} total entries recorded
          </span>
        </div>

        <div className="overflow-x-auto rounded-2xl border border-emerald-950/80">
          <table className="w-full text-left text-xs whitespace-nowrap">
            <thead className="bg-emerald-950/80 text-zinc-400 font-mono uppercase text-[10px]">
              <tr>
                <th className="p-3">Timestamp</th>
                <th className="p-3">Model Pipeline</th>
                <th className="p-3">Predicted Yield</th>
                <th className="p-3">Confidence Interval</th>
                <th className="p-3">Key Features</th>
                <th className="p-3">Notes</th>
                <th className="p-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-emerald-950/60 font-mono text-[11px]">
              {paged.map((item) => (
                <tr key={item.id} className="hover:bg-emerald-950/20">
                  <td className="p-3 text-zinc-400">
                    {new Date(item.created_at).toLocaleString()}
                  </td>
                  <td className="p-3 font-bold text-white flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                    <span>{item.model_name}</span>
                  </td>
                  <td className="p-3 font-bold text-emerald-400">
                    {item.predicted_yield} {item.unit}
                  </td>
                  <td className="p-3 text-zinc-300">
                    [{item.confidence_lower || '-'} - {item.confidence_upper || '-'}]
                  </td>
                  <td className="p-3 text-zinc-400 max-w-xs truncate">
                    {Object.entries(item.inputs)
                      .slice(0, 3)
                      .map(([k, v]) => `${k}: ${v}`)
                      .join(' • ')}
                  </td>
                  <td className="p-3 text-zinc-400 italic max-w-xs truncate">
                    {item.notes || '-'}
                  </td>
                  <td className="p-3 text-right">
                    <button
                      onClick={() => handleDelete(item.id)}
                      className="p-1 text-red-400/80 hover:text-red-300"
                      title="Delete Record"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="flex items-center justify-between mt-4 text-xs text-zinc-400">
          <span>
            Showing {page * pageSize + 1} - {Math.min((page + 1) * pageSize, filtered.length)} of {filtered.length}
          </span>
          <div className="flex items-center gap-1">
            <button
              disabled={page === 0}
              onClick={() => setPage(page - 1)}
              className="p-1 rounded bg-emerald-950 border border-emerald-900 disabled:opacity-30"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="px-2 font-mono">{page + 1}</span>
            <button
              disabled={(page + 1) * pageSize >= filtered.length}
              onClick={() => setPage(page + 1)}
              className="p-1 rounded bg-emerald-950 border border-emerald-900 disabled:opacity-30"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
