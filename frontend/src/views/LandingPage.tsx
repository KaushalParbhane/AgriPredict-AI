import React from 'react';
import {
  Sprout,
  ArrowRight,
  Sparkles,
  BarChart3,
  Brain,
  Database,
  Store,
  TrendingUp,
  ShieldCheck,
  Cpu,
  Layers,
  ChevronRight,
  CheckCircle2,
  Activity,
  FileText
} from 'lucide-react';
import { OverviewKPIs } from '../types';

interface LandingPageProps {
  onEnterDashboard: (view?: string) => void;
  kpis?: OverviewKPIs['kpis'];
}

export const LandingPage: React.FC<LandingPageProps> = ({ onEnterDashboard, kpis }) => {
  return (
    <div className="min-h-screen bg-[#050b08] text-white selection:bg-emerald-500 selection:text-black">
      {/* Top Floating Glass Header */}
      <header className="sticky top-0 z-50 backdrop-blur-xl bg-[#050b08]/80 border-b border-emerald-950/60 px-6 py-4 flex items-center justify-between max-w-7xl mx-auto">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-400 to-emerald-700 flex items-center justify-center shadow-lg shadow-emerald-950/60">
            <Sprout className="w-6 h-6 text-black" />
          </div>
          <div>
            <span className="font-bold text-lg tracking-wide text-white flex items-center gap-2">
              AgriPredict <span className="text-xs px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">AI</span>
            </span>
            <span className="text-[10px] text-emerald-400/70 font-mono block">TY B.Sc. Data Science Project</span>
          </div>
        </div>

        <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-zinc-300">
          <a href="#features" className="hover:text-emerald-400 transition-colors">Features</a>
          <a href="#analytics" className="hover:text-emerald-400 transition-colors">Agri Mall Analytics</a>
          <a href="#models" className="hover:text-emerald-400 transition-colors">ML Studio</a>
          <a href="#tech" className="hover:text-emerald-400 transition-colors">Tech Stack</a>
        </nav>

        <div className="flex items-center gap-3">
          <button
            onClick={() => onEnterDashboard('datasets')}
            className="hidden sm:inline-flex px-3.5 py-1.5 rounded-xl text-xs font-semibold text-emerald-300 bg-emerald-950/60 hover:bg-emerald-900/60 border border-emerald-800/50 transition-all"
          >
            Upload Dataset
          </button>
          <button
            onClick={() => onEnterDashboard('overview')}
            className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold text-black bg-gradient-to-r from-emerald-400 to-lime-400 hover:from-emerald-300 hover:to-lime-300 shadow-lg shadow-emerald-500/20 transition-all transform hover:-translate-y-0.5"
          >
            <span>Explore Dashboard</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative pt-20 pb-28 px-6 overflow-hidden">
        {/* Ambient background glows */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[400px] bg-gradient-to-tr from-emerald-500/15 via-lime-500/10 to-transparent rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -top-10 right-10 w-80 h-80 bg-emerald-600/10 rounded-full blur-3xl pointer-events-none" />

        <div className="max-w-6xl mx-auto text-center relative z-10">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-950/80 border border-emerald-500/30 text-emerald-300 text-xs font-medium mb-8 shadow-sm">
            <Sparkles className="w-3.5 h-3.5 text-lime-400 animate-pulse" />
            <span>AI-Driven Precision Agriculture & Commercial Mall Intelligence</span>
          </div>

          {/* Headline */}
          <h1 className="text-4xl sm:text-6xl md:text-7xl font-extrabold tracking-tight text-white mb-6 leading-tight">
            Predict Smarter. <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 via-teal-300 to-lime-400">
              Grow Better.
            </span>
          </h1>

          {/* Supporting Text */}
          <p className="max-w-3xl mx-auto text-base sm:text-lg text-zinc-300 leading-relaxed mb-10 font-normal">
            Transform agricultural data into intelligent crop-yield predictions, actionable agronomic insights,
            and smarter demand planning with production-grade AI. Built specifically for Maharashtra agricultural ecosystems and commercial Agro Mall operations.
          </p>

          {/* Action Buttons */}
          <div className="flex flex-wrap items-center justify-center gap-4 mb-16">
            <button
              onClick={() => onEnterDashboard('overview')}
              className="flex items-center gap-2 px-6 py-3.5 rounded-2xl text-sm font-bold text-black bg-gradient-to-r from-emerald-400 to-lime-400 hover:from-emerald-300 hover:to-lime-300 shadow-xl shadow-emerald-500/25 transition-all transform hover:-translate-y-0.5"
            >
              <span>Explore Dashboard</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <button
              onClick={() => onEnterDashboard('datasets')}
              className="flex items-center gap-2 px-6 py-3.5 rounded-2xl text-sm font-semibold text-zinc-200 bg-emerald-950/50 hover:bg-emerald-900/50 border border-emerald-800/40 hover:border-emerald-500/50 transition-all"
            >
              <Database className="w-4 h-4 text-emerald-400" />
              <span>Upload Dataset</span>
            </button>
          </div>

          {/* Animated Real-Application Metrics Bar */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-4xl mx-auto p-4 rounded-3xl glass-card border border-emerald-900/40 text-left">
            <div className="p-3 border-r border-emerald-950/80">
              <span className="text-xs text-zinc-400 uppercase tracking-wider block">Analyzed Records</span>
              <span className="text-2xl font-bold text-white font-mono">{kpis?.total_records?.toLocaleString() || '2,000+'}</span>
              <span className="text-[11px] text-emerald-400 flex items-center gap-1 mt-0.5">
                <CheckCircle2 className="w-3 h-3" /> Maharashtra Region
              </span>
            </div>
            <div className="p-3 border-r border-emerald-950/80">
              <span className="text-xs text-zinc-400 uppercase tracking-wider block">Best Model R²</span>
              <span className="text-2xl font-bold text-emerald-400 font-mono">
                {kpis?.best_model_r2 ? `${(kpis.best_model_r2 * 100).toFixed(1)}%` : '97.5%'}
              </span>
              <span className="text-[11px] text-zinc-400">XGBoost Regressor</span>
            </div>
            <div className="p-3 border-r border-emerald-950/80">
              <span className="text-xs text-zinc-400 uppercase tracking-wider block">Crop Varieties</span>
              <span className="text-2xl font-bold text-white font-mono">{kpis?.crop_count || 10} Major Crops</span>
              <span className="text-[11px] text-lime-400">Kharif, Rabi & Annual</span>
            </div>
            <div className="p-3">
              <span className="text-xs text-zinc-400 uppercase tracking-wider block">Mall Invoiced Sales</span>
              <span className="text-2xl font-bold text-white font-mono">
                ₹{kpis?.agrimall_revenue ? (kpis.agrimall_revenue / 1000).toFixed(1) + 'k' : '₹12.4 Lakh'}
              </span>
              <span className="text-[11px] text-emerald-400">Shivdatta Agro Mall</span>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Platform Feature Showcase */}
      <section id="features" className="py-20 px-6 max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <span className="text-xs font-semibold text-emerald-400 uppercase tracking-widest">Intelligent Architecture</span>
          <h2 className="text-3xl sm:text-4xl font-bold mt-2 text-white">Full-Stack Precision Agricultural Suite</h2>
          <p className="text-zinc-400 max-w-2xl mx-auto mt-3 text-sm">
            Designed for data scientists, agricultural officers, and agro-retailers. Every module is backed by live mathematical algorithms and real transaction data.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Card 1 */}
          <div className="glass-card glass-card-hover rounded-3xl p-7 border border-emerald-900/40 relative">
            <div className="w-12 h-12 rounded-2xl bg-emerald-950 border border-emerald-800/50 flex items-center justify-center text-emerald-400 mb-6">
              <Sparkles className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold text-white mb-2">AI Yield Prediction</h3>
            <p className="text-zinc-400 text-sm leading-relaxed mb-6">
              Input specific soil pH, rainfall mm, temperature, NPK nutrients, irrigation, and district to generate expected crop yield in quintals/ha with 95% confidence bounds.
            </p>
            <button
              onClick={() => onEnterDashboard('prediction')}
              className="text-xs font-bold text-emerald-400 flex items-center gap-1.5 hover:text-emerald-300"
            >
              <span>Test Prediction Engine</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          {/* Card 2 */}
          <div className="glass-card glass-card-hover rounded-3xl p-7 border border-emerald-900/40 relative">
            <div className="w-12 h-12 rounded-2xl bg-emerald-950 border border-emerald-800/50 flex items-center justify-center text-emerald-400 mb-6">
              <Cpu className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold text-white mb-2">ML Model Studio</h3>
            <p className="text-zinc-400 text-sm leading-relaxed mb-6">
              Train, evaluate, and benchmark 5 regressors: Dummy Baseline, Linear Regression, Decision Tree, Random Forest, and XGBoost with automated leakage-proof pipelines.
            </p>
            <button
              onClick={() => onEnterDashboard('models')}
              className="text-xs font-bold text-emerald-400 flex items-center gap-1.5 hover:text-emerald-300"
            >
              <span>Launch Model Studio</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          {/* Card 3 */}
          <div className="glass-card glass-card-hover rounded-3xl p-7 border border-emerald-900/40 relative">
            <div className="w-12 h-12 rounded-2xl bg-emerald-950 border border-emerald-800/50 flex items-center justify-center text-emerald-400 mb-6">
              <Store className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold text-white mb-2">Agri Mall Analytics</h3>
            <p className="text-zinc-400 text-sm leading-relaxed mb-6">
              Real-world commercial analytics from Shivdatta Krupa Krushi Agro Mall. Analyze seeds, fertilizer, and crop protectant sales across farming villages with fiscal trends.
            </p>
            <button
              onClick={() => onEnterDashboard('agrimall')}
              className="text-xs font-bold text-emerald-400 flex items-center gap-1.5 hover:text-emerald-300"
            >
              <span>View Commercial Intelligence</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Secondary Row of 3 Features */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-6">
          {/* Card 4 */}
          <div className="glass-card glass-card-hover rounded-3xl p-7 border border-emerald-900/40 relative">
            <div className="w-12 h-12 rounded-2xl bg-emerald-950 border border-emerald-800/50 flex items-center justify-center text-emerald-400 mb-6">
              <Layers className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold text-white mb-2">Batch Prediction Center</h3>
            <p className="text-zinc-400 text-sm leading-relaxed mb-6">
              Process thousands of regional crop records at once. Auto-maps column headers, validates schema, generates batch yield distributions, and exports enriched spreadsheets.
            </p>
            <button
              onClick={() => onEnterDashboard('batch')}
              className="text-xs font-bold text-emerald-400 flex items-center gap-1.5 hover:text-emerald-300"
            >
              <span>Batch Processor</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          {/* Card 5 */}
          <div className="glass-card glass-card-hover rounded-3xl p-7 border border-emerald-900/40 relative">
            <div className="w-12 h-12 rounded-2xl bg-emerald-950 border border-emerald-800/50 flex items-center justify-center text-emerald-400 mb-6">
              <TrendingUp className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold text-white mb-2">Demand Forecasting</h3>
            <p className="text-zinc-400 text-sm leading-relaxed mb-6">
              Time-series forecasting with chronological validation. Projects Kharif and Rabi agricultural input demands (seeds, fertilizers) to prevent rural stockouts.
            </p>
            <button
              onClick={() => onEnterDashboard('forecast')}
              className="text-xs font-bold text-emerald-400 flex items-center gap-1.5 hover:text-emerald-300"
            >
              <span>Run Demand Forecasts</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          {/* Card 6 */}
          <div className="glass-card glass-card-hover rounded-3xl p-7 border border-emerald-900/40 relative">
            <div className="w-12 h-12 rounded-2xl bg-emerald-950 border border-emerald-800/50 flex items-center justify-center text-emerald-400 mb-6">
              <FileText className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold text-white mb-2">Executive Reports & PDF</h3>
            <p className="text-zinc-400 text-sm leading-relaxed mb-6">
              One-click compile publication-ready academic and executive PDF reports with ReportLab, including data distributions, model benchmarks, and agronomic recommendations.
            </p>
            <button
              onClick={() => onEnterDashboard('reports')}
              className="text-xs font-bold text-emerald-400 flex items-center gap-1.5 hover:text-emerald-300"
            >
              <span>Generate PDF Report</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>

      {/* How it Works / Workflow */}
      <section className="py-20 px-6 border-y border-emerald-950/60 bg-[#070e0a]">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-14">
            <span className="text-xs font-semibold text-emerald-400 uppercase tracking-widest">Workflow</span>
            <h2 className="text-3xl font-bold text-white mt-1">From Raw Agricultural Data to Production AI</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 text-center">
            <div className="p-6 rounded-2xl bg-emerald-950/30 border border-emerald-900/40">
              <div className="w-10 h-10 rounded-full bg-emerald-500/20 text-emerald-400 font-bold flex items-center justify-center mx-auto mb-4 border border-emerald-500/30">
                1
              </div>
              <h4 className="font-bold text-white text-base mb-1">Ingest & Profile</h4>
              <p className="text-xs text-zinc-400">Drag-and-drop CSV or Excel. Automatic datatype inference, missing value scans, and target suggestion.</p>
            </div>

            <div className="p-6 rounded-2xl bg-emerald-950/30 border border-emerald-900/40">
              <div className="w-10 h-10 rounded-full bg-emerald-500/20 text-emerald-400 font-bold flex items-center justify-center mx-auto mb-4 border border-emerald-500/30">
                2
              </div>
              <h4 className="font-bold text-white text-base mb-1">Clean & Engineer</h4>
              <p className="text-xs text-zinc-400">Impute missing entries, filter outliers with IQR/Z-score, scale features, and create versioned datasets.</p>
            </div>

            <div className="p-6 rounded-2xl bg-emerald-950/30 border border-emerald-900/40">
              <div className="w-10 h-10 rounded-full bg-emerald-500/20 text-emerald-400 font-bold flex items-center justify-center mx-auto mb-4 border border-emerald-500/30">
                3
              </div>
              <h4 className="font-bold text-white text-base mb-1">Train & Benchmark</h4>
              <p className="text-xs text-zinc-400">Fit 5 regressors side-by-side with 5-fold cross-validation, MAE, RMSE, and feature importance rankings.</p>
            </div>

            <div className="p-6 rounded-2xl bg-emerald-950/30 border border-emerald-900/40">
              <div className="w-10 h-10 rounded-full bg-emerald-500/20 text-emerald-400 font-bold flex items-center justify-center mx-auto mb-4 border border-emerald-500/30">
                4
              </div>
              <h4 className="font-bold text-white text-base mb-1">Predict & Forecast</h4>
              <p className="text-xs text-zinc-400">Single & batch yield inference, retail Agro Mall demand forecasting, and downloadable PDF reports.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Technology Stack Grid */}
      <section id="tech" className="py-20 px-6 max-w-6xl mx-auto text-center">
        <span className="text-xs font-semibold text-emerald-400 uppercase tracking-widest">Engineering Foundation</span>
        <h2 className="text-3xl font-bold text-white mt-1 mb-10">Production-Grade Data Science Architecture</h2>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-left">
          <div className="p-4 rounded-2xl glass-card border border-emerald-900/40">
            <span className="text-xs text-emerald-400 font-mono">Frontend</span>
            <h4 className="font-bold text-white text-base mt-1">React 19 & Vite</h4>
            <p className="text-xs text-zinc-400 mt-1">TypeScript, Tailwind CSS, Framer Motion, Recharts</p>
          </div>

          <div className="p-4 rounded-2xl glass-card border border-emerald-900/40">
            <span className="text-xs text-emerald-400 font-mono">Backend Engine</span>
            <h4 className="font-bold text-white text-base mt-1">FastAPI & Python 3.12</h4>
            <p className="text-xs text-zinc-400 mt-1">Asynchronous REST API, Pydantic v2 validation</p>
          </div>

          <div className="p-4 rounded-2xl glass-card border border-emerald-900/40">
            <span className="text-xs text-emerald-400 font-mono">Machine Learning</span>
            <h4 className="font-bold text-white text-base mt-1">Scikit-Learn & XGBoost</h4>
            <p className="text-xs text-zinc-400 mt-1">Cross-Validation, Pipelines, Joblib serialization</p>
          </div>

          <div className="p-4 rounded-2xl glass-card border border-emerald-900/40">
            <span className="text-xs text-emerald-400 font-mono">Data & Persistence</span>
            <h4 className="font-bold text-white text-base mt-1">SQLAlchemy & SQLite</h4>
            <p className="text-xs text-zinc-400 mt-1">Pandas, NumPy, OpenPyXL, ReportLab PDF</p>
          </div>
        </div>
      </section>

      {/* CTA Footer */}
      <footer className="border-t border-emerald-950/80 bg-[#040806] py-14 px-6 text-center">
        <div className="max-w-4xl mx-auto">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-emerald-400 to-emerald-700 flex items-center justify-center mx-auto mb-4 shadow-lg shadow-emerald-950">
            <Sprout className="w-7 h-7 text-black" />
          </div>
          <h3 className="text-2xl font-bold text-white mb-2">AgriPredict AI</h3>
          <p className="text-zinc-400 text-sm mb-6 max-w-lg mx-auto">
            AI-Powered Crop Yield Prediction and Agricultural Analytics Platform using Shivdatta Krupa Krushi Agro Mall Data.
          </p>

          <button
            onClick={() => onEnterDashboard('overview')}
            className="px-6 py-3 rounded-2xl text-xs font-bold text-black bg-gradient-to-r from-emerald-400 to-lime-400 hover:from-emerald-300 hover:to-lime-300 shadow-xl shadow-emerald-500/20 transition-all inline-flex items-center gap-2"
          >
            <span>Launch AgriPredict AI Workspace</span>
            <ArrowRight className="w-4 h-4" />
          </button>

          <div className="mt-10 pt-6 border-t border-emerald-950/60 text-xs text-zinc-500 flex flex-col sm:flex-row items-center justify-between gap-3">
            <span>TY B.Sc. Data Science Capstone Project • Kaushal Parbhane</span>
            <span>Commercial Agro Mall Intelligence • Maharashtra, India</span>
          </div>
        </div>
      </footer>
    </div>
  );
};
