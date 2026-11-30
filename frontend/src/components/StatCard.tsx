import React from 'react';
import { LucideIcon } from 'lucide-react';

interface StatCardProps {
  title: string;
  value: string | number;
  subtext?: string;
  icon: LucideIcon;
  badge?: string;
  badgePositive?: boolean;
  glow?: boolean;
}

export const StatCard: React.FC<StatCardProps> = ({
  title,
  value,
  subtext,
  icon: Icon,
  badge,
  badgePositive = true,
  glow = false,
}) => {
  return (
    <div
      className={`glass-card glass-card-hover rounded-2xl p-5 relative overflow-hidden group ${
        glow ? 'glow-emerald' : ''
      }`}
    >
      {/* Subtle background glow */}
      <div className="absolute -top-12 -right-12 w-28 h-28 bg-emerald-500/10 rounded-full blur-2xl group-hover:bg-emerald-500/20 transition-all duration-500" />

      <div className="flex items-start justify-between relative z-10">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-zinc-400 mb-1">{title}</p>
          <h3 className="text-2xl font-bold tracking-tight text-white">{value}</h3>
        </div>

        <div className="w-10 h-10 rounded-xl bg-emerald-950/80 border border-emerald-800/40 flex items-center justify-center text-emerald-400 group-hover:text-emerald-300 group-hover:scale-110 transition-transform">
          <Icon className="w-5 h-5" />
        </div>
      </div>

      {(subtext || badge) && (
        <div className="mt-3 flex items-center gap-2 relative z-10">
          {badge && (
            <span
              className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${
                badgePositive
                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                  : 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
              }`}
            >
              {badge}
            </span>
          )}
          {subtext && <p className="text-xs text-zinc-400 truncate">{subtext}</p>}
        </div>
      )}
    </div>
  );
};
