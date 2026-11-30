import React from 'react';
import {
  LayoutDashboard,
  Database,
  Compass,
  Wand2,
  Sparkles,
  Cpu,
  Layers,
  Store,
  TrendingUp,
  History,
  FileText,
  Settings,
  ChevronLeft,
  ChevronRight,
  Sprout,
  ShieldCheck,
  Brain
} from 'lucide-react';

interface SidebarProps {
  currentView: string;
  onSelectView: (view: string) => void;
  collapsed: boolean;
  onToggleCollapse: () => void;
  bestModelName?: string;
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentView,
  onSelectView,
  collapsed,
  onToggleCollapse,
  bestModelName,
}) => {
  const navItems = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'datasets', label: 'My Datasets', icon: Database },
    { id: 'explorer', label: 'Data Explorer', icon: Compass },
    { id: 'cleaning', label: 'Data Cleaning', icon: Wand2 },
    { id: 'prediction', label: 'AI Yield Prediction', icon: Sparkles },
    { id: 'models', label: 'ML Model Studio', icon: Cpu },
    { id: 'batch', label: 'Batch Predictions', icon: Layers },
    { id: 'agrimall', label: 'Agri Mall Analytics', icon: Store },
    { id: 'forecast', label: 'Demand Forecasting', icon: TrendingUp },
    { id: 'history', label: 'Prediction History', icon: History },
    { id: 'reports', label: 'Reports', icon: FileText },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  return (
    <aside
      className={`fixed top-0 left-0 h-screen z-40 transition-all duration-300 ease-in-out flex flex-col justify-between border-r border-emerald-950/60 bg-[#070d0a]/95 backdrop-blur-xl ${
        collapsed ? 'w-20' : 'w-64'
      }`}
    >
      {/* Brand Header */}
      <div>
        <div className="flex items-center justify-between p-4 border-b border-emerald-950/60 h-16">
          {!collapsed && (
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-400 to-emerald-700 flex items-center justify-center shadow-lg shadow-emerald-950/50">
                <Sprout className="w-6 h-6 text-black" />
              </div>
              <div>
                <h1 className="font-bold text-base tracking-wide text-white flex items-center gap-1.5">
                  AgriPredict <span className="text-xs px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">AI</span>
                </h1>
                <p className="text-[10px] text-emerald-400/70 font-mono">Agricultural Intelligence</p>
              </div>
            </div>
          )}

          {collapsed && (
            <div className="w-10 h-10 mx-auto rounded-xl bg-gradient-to-br from-emerald-400 to-emerald-700 flex items-center justify-center shadow-lg shadow-emerald-950/50">
              <Sprout className="w-6 h-6 text-black" />
            </div>
          )}

          <button
            onClick={onToggleCollapse}
            className="p-1.5 rounded-lg text-emerald-400/80 hover:text-white hover:bg-emerald-950/80 transition-colors"
            title={collapsed ? 'Expand Sidebar' : 'Collapse Sidebar'}
          >
            {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          </button>
        </div>

        {/* Navigation List */}
        <nav className="p-3 space-y-1 overflow-y-auto max-h-[calc(100vh-14rem)]">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentView === item.id;
            return (
              <button
                key={item.id}
                onClick={() => onSelectView(item.id)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl font-medium text-sm transition-all duration-200 group relative ${
                  isActive
                    ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 shadow-sm shadow-emerald-500/10'
                    : 'text-zinc-400 hover:text-zinc-100 hover:bg-emerald-950/40'
                }`}
                title={collapsed ? item.label : undefined}
              >
                <Icon
                  className={`w-5 h-5 flex-shrink-0 transition-transform group-hover:scale-110 ${
                    isActive ? 'text-emerald-400' : 'text-zinc-400 group-hover:text-emerald-400'
                  }`}
                />
                {!collapsed && <span className="truncate">{item.label}</span>}

                {/* Subtle active indicator pill */}
                {isActive && (
                  <span className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-5 bg-emerald-400 rounded-r-full" />
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Model Status Card at bottom */}
      {!collapsed ? (
        <div className="p-3 m-3 rounded-xl border border-emerald-500/20 bg-gradient-to-b from-emerald-950/40 to-black/60 backdrop-blur-md">
          <div className="flex items-center gap-2 mb-1.5 text-xs font-semibold text-emerald-400">
            <Brain className="w-4 h-4 text-emerald-400" />
            <span>Active ML Pipeline</span>
          </div>
          <p className="text-xs text-zinc-300 truncate font-mono">
            {bestModelName || 'XGBoost Regressor (0.97 R²)'}
          </p>
          <div className="mt-2 flex items-center justify-between text-[11px] text-zinc-400">
            <span className="flex items-center gap-1 text-emerald-400">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              Operational
            </span>
            <span>TY B.Sc. AI</span>
          </div>
        </div>
      ) : (
        <div className="p-3 flex justify-center border-t border-emerald-950/60">
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" title="System Operational" />
        </div>
      )}
    </aside>
  );
};
