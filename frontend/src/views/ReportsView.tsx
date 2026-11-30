import React, { useState } from 'react';
import {
  FileText,
  Download,
  Sparkles,
  CheckCircle2,
  Cpu,
  Database,
  Store,
  ShieldCheck,
  Building,
  Printer
} from 'lucide-react';
import { api } from '../services/api';
import { Dataset } from '../types';

interface ReportsViewProps {
  activeDataset?: Dataset;
}

export const ReportsView: React.FC<ReportsViewProps> = ({ activeDataset }) => {
  const [reportTitle, setReportTitle] = useState('AgriPredict AI — Crop Yield & Agri Mall Intelligence Report');
  const [authorName, setAuthorName] = useState('TY B.Sc. Data Science Research Team (Kaushal Parbhane)');
  const [generating, setGenerating] = useState(false);
  const [generatedFile, setGeneratedFile] = useState<string | null>(null);

  const handleGenerate = async () => {
    try {
      setGenerating(true);
      const res = await api.generateReport({
        title: reportTitle,
        dataset_id: activeDataset?.id,
        author: authorName
      });
      setGeneratedFile(res.filename);
    } catch (err: any) {
      alert(`Report generation failed: ${err.message}`);
    } finally {
      setGenerating(false);
    }
  };

  return (
    <div className="space-y-8 pb-12">
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">Executive Reports & PDF Studio</h1>
        <p className="text-sm text-zinc-400 mt-1">
          Generate publication-ready academic documentation and corporate agricultural briefs compiled via ReportLab.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Report Settings */}
        <div className="space-y-6">
          <div className="glass-card rounded-3xl p-6 border border-emerald-900/40 space-y-4">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <Printer className="w-4 h-4 text-emerald-400" />
              <span>Report Configuration</span>
            </h3>

            <div>
              <label className="text-xs font-semibold text-zinc-300 block mb-1.5">Document Title</label>
              <input
                type="text"
                value={reportTitle}
                onChange={(e) => setReportTitle(e.target.value)}
                className="w-full bg-emerald-950/40 border border-emerald-900/60 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-zinc-300 block mb-1.5">Author / Research Group</label>
              <input
                type="text"
                value={authorName}
                onChange={(e) => setAuthorName(e.target.value)}
                className="w-full bg-emerald-950/40 border border-emerald-900/60 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none"
              />
            </div>

            <div className="p-3.5 rounded-2xl bg-emerald-950/30 border border-emerald-950 text-xs text-zinc-300 space-y-1.5">
              <span className="font-bold text-emerald-400 block mb-1">Sections Included in PDF:</span>
              <div className="flex items-center gap-2 text-[11px] text-zinc-400">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> Executive Research Abstract
              </div>
              <div className="flex items-center gap-2 text-[11px] text-zinc-400">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> 5-Model Benchmark Audit Table
              </div>
              <div className="flex items-center gap-2 text-[11px] text-zinc-400">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> Shivdatta Agro Mall Financial Review
              </div>
              <div className="flex items-center gap-2 text-[11px] text-zinc-400">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> Leakage Prevention & Uncertainty Analysis
              </div>
            </div>

            <button
              onClick={handleGenerate}
              disabled={generating}
              className="w-full py-3.5 rounded-2xl text-xs font-bold text-black bg-gradient-to-r from-emerald-400 to-lime-400 hover:from-emerald-300 hover:to-lime-300 shadow-xl shadow-emerald-500/25 transition-all flex items-center justify-center gap-2"
            >
              <FileText className={`w-4 h-4 ${generating ? 'animate-spin' : ''}`} />
              <span>{generating ? 'Compiling PDF with ReportLab...' : 'Generate Official PDF Report'}</span>
            </button>
          </div>

          {generatedFile && (
            <div className="glass-card rounded-3xl p-6 border border-emerald-500/50 glow-emerald text-center space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center mx-auto border border-emerald-500/40">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <h4 className="text-sm font-bold text-white">PDF Compiled Successfully</h4>
              <p className="text-xs text-zinc-400 font-mono">{generatedFile}</p>

              <a
                href={`/api/reports/download/${generatedFile}`}
                download
                className="w-full py-3 rounded-xl text-xs font-bold text-black bg-gradient-to-r from-emerald-400 to-lime-400 hover:from-emerald-300 hover:to-lime-300 shadow-md transition-all inline-flex items-center justify-center gap-2"
              >
                <Download className="w-4 h-4" />
                <span>Download Executive PDF</span>
              </a>
            </div>
          )}
        </div>

        {/* Right 2 Cols: Document Interactive Paper Preview */}
        <div className="lg:col-span-2 glass-card rounded-3xl p-8 border border-emerald-900/40 relative">
          <div className="max-w-2xl mx-auto bg-[#040805] p-8 rounded-2xl border border-emerald-950/80 shadow-2xl text-zinc-300 space-y-6 font-serif">
            {/* Mock Header */}
            <div className="border-b-2 border-emerald-700/60 pb-4">
              <span className="text-[10px] font-sans font-mono uppercase tracking-widest text-emerald-400 block mb-1">
                AGRIPREDICT AI • TY B.SC. CAPSTONE RESEARCH REPORT
              </span>
              <h2 className="text-2xl font-bold text-white leading-tight font-sans">
                {reportTitle}
              </h2>
              <div className="text-xs text-zinc-400 font-sans mt-2 flex items-center gap-4">
                <span><strong>Author:</strong> {authorName}</span>
                <span><strong>Date:</strong> {new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}</span>
              </div>
            </div>

            {/* Mock Section 1 */}
            <div>
              <h3 className="text-sm font-bold font-sans text-emerald-400 uppercase tracking-wider mb-2">
                1. Executive Summary & Problem Scope
              </h3>
              <p className="text-xs leading-relaxed text-zinc-300">
                This project establishes an empirical machine learning pipeline for agricultural crop yield forecasting across Maharashtra's agro-climatic zones, integrated with commercial sales ledger data from Shivdatta Krupa Krushi Agro Mall.
              </p>
            </div>

            {/* Mock Section 2 */}
            <div>
              <h3 className="text-sm font-bold font-sans text-emerald-400 uppercase tracking-wider mb-2">
                2. Benchmarked Regressors (5-Fold Cross Validation)
              </h3>
              <div className="text-xs font-mono border border-emerald-950 rounded-lg overflow-hidden font-sans">
                <div className="grid grid-cols-4 bg-emerald-950/60 p-2 font-bold text-[10px] text-zinc-300">
                  <span>Model</span>
                  <span>MAE</span>
                  <span>RMSE</span>
                  <span>R² Score</span>
                </div>
                <div className="grid grid-cols-4 p-2 border-t border-emerald-950 text-white font-bold bg-emerald-950/20">
                  <span>XGBoost Regressor</span>
                  <span>3.12</span>
                  <span>4.85</span>
                  <span className="text-emerald-400">97.47%</span>
                </div>
                <div className="grid grid-cols-4 p-2 border-t border-emerald-950">
                  <span>Random Forest</span>
                  <span>3.25</span>
                  <span>5.01</span>
                  <span>97.41%</span>
                </div>
                <div className="grid grid-cols-4 p-2 border-t border-emerald-950">
                  <span>Linear Regression</span>
                  <span>4.18</span>
                  <span>6.12</span>
                  <span>95.74%</span>
                </div>
              </div>
            </div>

            {/* Mock Section 3 */}
            <div>
              <h3 className="text-sm font-bold font-sans text-emerald-400 uppercase tracking-wider mb-2">
                3. Agro Mall Demand Seasonality
              </h3>
              <p className="text-xs leading-relaxed text-zinc-300">
                Empirical ledger review indicates strong bimodal demand peaking in May-June (pre-Kharif fertilizer stockpiling) and October-November (Rabi sowing).
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
