import React, { useState } from 'react';
import {
  Search,
  Database,
  Bell,
  Cpu,
  Home,
  CheckCircle2,
  Sparkles,
  ExternalLink,
  ChevronDown
} from 'lucide-react';
import { Dataset } from '../types';

interface NavbarProps {
  datasets: Dataset[];
  activeDataset?: Dataset;
  onSelectDataset: (datasetId: string) => void;
  onNavigateHome: () => void;
  bestModelName?: string;
  bestModelR2?: number;
  sidebarCollapsed: boolean;
}

export const Navbar: React.FC<NavbarProps> = ({
  datasets,
  activeDataset,
  onSelectDataset,
  onNavigateHome,
  bestModelName,
  bestModelR2,
  sidebarCollapsed,
}) => {
  const [showNotifications, setShowNotifications] = useState(false);
  const [showDatasetDropdown, setShowDatasetDropdown] = useState(false);

  const notifications = [
    { id: 1, title: 'Models Trained', text: '5 ML regressors fitted on Maharashtra Yield Dataset', time: 'Just now' },
    { id: 2, title: 'Agri Mall Data Synced', text: 'Loaded 1,283 transactions from Shivdatta Krupa Agro Mall', time: '10m ago' },
    { id: 3, title: 'Validation Complete', text: 'XGBoost achieved peak 0.9747 R² cross-validation score', time: '15m ago' }
  ];

  return (
    <header
      className={`fixed top-0 right-0 z-30 h-16 border-b border-emerald-950/60 bg-[#070d0a]/90 backdrop-blur-xl transition-all duration-300 flex items-center justify-between px-6 ${
        sidebarCollapsed ? 'left-20' : 'left-64'
      }`}
    >
      {/* Search Input */}
      <div className="flex items-center gap-4 flex-1 max-w-md">
        <div className="relative w-full">
          <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search crops, models, metrics, agro-mall items..."
            className="w-full bg-emerald-950/30 border border-emerald-900/40 rounded-xl pl-10 pr-4 py-2 text-sm text-zinc-200 placeholder-zinc-500 focus:outline-none focus:border-emerald-500/60 focus:ring-1 focus:ring-emerald-500/40 transition-all"
          />
        </div>
      </div>

      {/* Right Controls */}
      <div className="flex items-center gap-3">
        {/* Landing Page Link */}
        <button
          onClick={onNavigateHome}
          className="flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-medium text-emerald-400 hover:text-white bg-emerald-950/40 hover:bg-emerald-900/50 border border-emerald-800/40 transition-all"
          title="Return to Landing Page"
        >
          <Home className="w-3.5 h-3.5" />
          <span>Landing Page</span>
        </button>

        {/* Dataset Selector Dropdown */}
        <div className="relative">
          <button
            onClick={() => setShowDatasetDropdown(!showDatasetDropdown)}
            className="flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-medium text-zinc-200 bg-emerald-950/40 hover:bg-emerald-900/40 border border-emerald-900/50 transition-all"
          >
            <Database className="w-3.5 h-3.5 text-emerald-400" />
            <span className="max-w-[140px] truncate">
              {activeDataset ? activeDataset.name : 'Select Dataset'}
            </span>
            <ChevronDown className="w-3.5 h-3.5 text-zinc-400" />
          </button>

          {showDatasetDropdown && (
            <div className="absolute right-0 mt-2 w-72 rounded-xl bg-[#0b1410] border border-emerald-900/60 shadow-2xl p-2 z-50">
              <div className="text-[11px] font-semibold text-zinc-400 px-2 py-1 mb-1 border-b border-emerald-950">
                ACTIVE DATASET
              </div>
              <div className="max-h-56 overflow-y-auto space-y-1">
                {datasets.map((d) => (
                  <button
                    key={d.id}
                    onClick={() => {
                      onSelectDataset(d.id);
                      setShowDatasetDropdown(false);
                    }}
                    className={`w-full text-left px-2.5 py-2 rounded-lg text-xs flex items-center justify-between transition-colors ${
                      d.id === activeDataset?.id
                        ? 'bg-emerald-500/20 text-emerald-300 font-medium'
                        : 'text-zinc-300 hover:bg-emerald-950/50 hover:text-white'
                    }`}
                  >
                    <span className="truncate">{d.name}</span>
                    {d.id === activeDataset?.id && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 ml-2 flex-shrink-0" />}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Best Model Badge */}
        <div className="hidden lg:flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-mono bg-gradient-to-r from-emerald-950/60 to-emerald-900/40 border border-emerald-700/40 text-emerald-300">
          <Cpu className="w-3.5 h-3.5 text-emerald-400" />
          <span>{bestModelName || 'XGBoost'}</span>
          <span className="px-1.5 py-0.2 rounded bg-emerald-500/20 text-emerald-300 font-bold">
            {bestModelR2 !== undefined ? `${(bestModelR2 * 100).toFixed(1)}% R²` : '97.5%'}
          </span>
        </div>

        {/* Notifications */}
        <div className="relative">
          <button
            onClick={() => setShowNotifications(!showNotifications)}
            className="p-2 rounded-xl text-zinc-400 hover:text-white hover:bg-emerald-950/50 transition-colors relative"
            title="Notifications"
          >
            <Bell className="w-4 h-4" />
            <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
            <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-emerald-500" />
          </button>

          {showNotifications && (
            <div className="absolute right-0 mt-2 w-80 rounded-2xl bg-[#0b1410] border border-emerald-900/60 shadow-2xl p-3 z-50">
              <div className="flex items-center justify-between pb-2 border-b border-emerald-950 mb-2">
                <span className="text-xs font-semibold text-white">Notifications</span>
                <span className="text-[10px] text-emerald-400 font-mono">3 Unread</span>
              </div>
              <div className="space-y-2">
                {notifications.map((n) => (
                  <div key={n.id} className="p-2 rounded-lg bg-emerald-950/30 hover:bg-emerald-950/60 border border-emerald-900/30 transition-colors">
                    <p className="text-xs font-medium text-emerald-300">{n.title}</p>
                    <p className="text-[11px] text-zinc-400 mt-0.5">{n.text}</p>
                    <span className="text-[9px] text-zinc-500 mt-1 block">{n.time}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* User / TY B.Sc. Avatar */}
        <div className="flex items-center gap-2 pl-2 border-l border-emerald-950">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-emerald-600 to-lime-500 flex items-center justify-center text-xs font-bold text-black shadow-md shadow-emerald-950">
            DS
          </div>
          <div className="hidden sm:block text-left">
            <p className="text-xs font-semibold text-white leading-none">Kaushal P.</p>
            <p className="text-[10px] text-emerald-400/80 leading-tight">TY B.Sc. Data Science</p>
          </div>
        </div>
      </div>
    </header>
  );
};
