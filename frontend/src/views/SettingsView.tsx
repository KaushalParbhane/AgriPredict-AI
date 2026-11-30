import React, { useState, useEffect } from 'react';
import {
  Settings,
  Server,
  Database,
  ShieldCheck,
  CheckCircle2,
  RefreshCw,
  Code,
  GraduationCap,
  HardDrive,
  Cpu
} from 'lucide-react';
import { api } from '../services/api';

export const SettingsView: React.FC = () => {
  const [health, setHealth] = useState<any | null>(null);
  const [checking, setChecking] = useState<boolean>(false);

  useEffect(() => {
    checkHealth();
  }, []);

  const checkHealth = async () => {
    try {
      setChecking(true);
      const res = await api.getHealth();
      setHealth(res);
    } catch (err) {
      console.error(err);
    } finally {
      setChecking(false);
    }
  };

  return (
    <div className="space-y-8 pb-12">
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">Platform System & Project Settings</h1>
        <p className="text-sm text-zinc-400 mt-1">
          Technical specifications, database status, system diagnostics, and TY B.Sc. Data Science academic metadata.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* System Diagnostics Card */}
        <div className="glass-card rounded-3xl p-6 border border-emerald-900/40 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <Server className="w-4 h-4 text-emerald-400" />
              <span>Backend Engine Status</span>
            </h3>

            <button
              onClick={checkHealth}
              disabled={checking}
              className="p-1.5 rounded-lg bg-emerald-950/60 border border-emerald-800/40 text-emerald-400 hover:text-white"
              title="Ping Backend"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${checking ? 'animate-spin' : ''}`} />
            </button>
          </div>

          <div className="space-y-2.5 font-mono text-xs">
            <div className="flex justify-between p-2.5 rounded-xl bg-black/40 border border-emerald-950">
              <span className="text-zinc-400">API Status:</span>
              <span className="text-emerald-400 font-bold flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5" /> {health?.status || 'Active'}
              </span>
            </div>
            <div className="flex justify-between p-2.5 rounded-xl bg-black/40 border border-emerald-950">
              <span className="text-zinc-400">Framework:</span>
              <span className="text-white">FastAPI 0.162.0 (ASGI)</span>
            </div>
            <div className="flex justify-between p-2.5 rounded-xl bg-black/40 border border-emerald-950">
              <span className="text-zinc-400">Runtime Python:</span>
              <span className="text-white">Python 3.12 (64-bit)</span>
            </div>
            <div className="flex justify-between p-2.5 rounded-xl bg-black/40 border border-emerald-950">
              <span className="text-zinc-400">Database Engine:</span>
              <span className="text-white">SQLite 3 via SQLAlchemy 2.1</span>
            </div>
            <div className="flex justify-between p-2.5 rounded-xl bg-black/40 border border-emerald-950">
              <span className="text-zinc-400">Machine Learning:</span>
              <span className="text-white">Scikit-Learn 1.5.2 & XGBoost</span>
            </div>
          </div>
        </div>

        {/* Academic Project Credits */}
        <div className="glass-card rounded-3xl p-6 border border-emerald-900/40 space-y-4">
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <GraduationCap className="w-4 h-4 text-emerald-400" />
            <span>Academic Project Credentials</span>
          </h3>

          <div className="p-4 rounded-2xl bg-gradient-to-b from-emerald-950/40 to-black/60 border border-emerald-800/40 space-y-2 text-xs">
            <div>
              <span className="text-zinc-400 block text-[10px] uppercase font-mono">Project Title</span>
              <h4 className="text-sm font-bold text-white">AgriPredict AI: Crop Yield Prediction & Agro Mall Analytics</h4>
            </div>

            <div>
              <span className="text-zinc-400 block text-[10px] uppercase font-mono">Curriculum</span>
              <p className="text-zinc-200">TY B.Sc. Data Science Capstone Project</p>
            </div>

            <div>
              <span className="text-zinc-400 block text-[10px] uppercase font-mono">Real-World Case Study</span>
              <p className="text-zinc-200">Shivdatta Krupa Krushi Agro Mall (1,283 Transaction Ledger)</p>
            </div>

            <div className="pt-2 border-t border-emerald-950 flex items-center justify-between text-[11px] font-mono text-emerald-400">
              <span>Developer: Kaushal Parbhane</span>
              <span>Class of 2026-27</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
