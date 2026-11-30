import React, { useState, useEffect } from 'react';
import {
  Store,
  DollarSign,
  Package,
  Layers,
  TrendingUp,
  Award,
  BarChart2,
  Calendar,
  Building,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend
} from 'recharts';
import { AgriMallSummary } from '../types';
import { api } from '../services/api';

const COLORS = ['#10b981', '#34d399', '#6ee7b7', '#059669', '#047857', '#84cc16', '#a3e635', '#22c55e', '#15803d'];

export const AgriMallView: React.FC = () => {
  const [data, setData] = useState<AgriMallSummary | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [activeTab, setActiveTab] = useState<'revenue' | 'volume' | 'manufacturers'>('revenue');

  useEffect(() => {
    loadMallData();
  }, []);

  const loadMallData = async () => {
    try {
      setLoading(true);
      const res = await api.getAgriMallSummary();
      setData(res);
    } catch (err) {
      console.error('Failed to load Agri Mall data:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8 pb-12">
      {/* Header */}
      <div>
        <div className="flex items-center gap-2">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">Agri Mall Commercial Intelligence</h1>
          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
            Shivdatta Krupa Agro Mall
          </span>
        </div>
        <p className="text-sm text-zinc-400 mt-1">
          Real-world commercial analytics spanning agricultural seeds, fertilizers, pesticides, and farmer purchasing trends.
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="glass-card rounded-2xl p-5 border border-emerald-900/40">
          <span className="text-xs text-zinc-400 uppercase font-medium">Invoiced Mall Sales</span>
          <h3 className="text-2xl font-bold text-white mt-1 font-mono">
            ₹{(data?.total_revenue || 0).toLocaleString('en-IN', { maximumFractionDigits: 0 })}
          </h3>
          <span className="text-[11px] text-emerald-400 mt-2 block">1,283 Transaction Ledger Items</span>
        </div>

        <div className="glass-card rounded-2xl p-5 border border-emerald-900/40">
          <span className="text-xs text-zinc-400 uppercase font-medium">Units Sold</span>
          <h3 className="text-2xl font-bold text-emerald-400 mt-1 font-mono">
            {(data?.total_quantity_sold || 0).toLocaleString()} Units
          </h3>
          <span className="text-[11px] text-zinc-400 mt-2 block">Bags, bottles, and packets</span>
        </div>

        <div className="glass-card rounded-2xl p-5 border border-emerald-900/40">
          <span className="text-xs text-zinc-400 uppercase font-medium">Inventory Stocked</span>
          <h3 className="text-2xl font-bold text-white mt-1 font-mono">
            {(data?.total_stock_units || 0).toLocaleString()} Units
          </h3>
          <span className="text-[11px] text-lime-400 mt-2 block">Available Warehouse Reserve</span>
        </div>

        <div className="glass-card rounded-2xl p-5 border border-emerald-900/40">
          <span className="text-xs text-zinc-400 uppercase font-medium">Unique SKUs</span>
          <h3 className="text-2xl font-bold text-white mt-1 font-mono">
            {data?.total_unique_items || 0} Products
          </h3>
          <span className="text-[11px] text-emerald-400 mt-2 block">Certified agro-chemical brands</span>
        </div>
      </div>

      {/* Main Charts: Monthly Trend & Category Split */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Monthly Curve */}
        <div className="lg:col-span-2 glass-card rounded-3xl p-6 border border-emerald-900/40">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-base font-bold text-white">Monthly Sales Seasonality</h3>
              <p className="text-xs text-zinc-400">Peak demand coincides with Kharif monsoon sowing (Jun-Jul-Aug)</p>
            </div>
            <span className="text-xs font-mono text-emerald-400 bg-emerald-950 px-2.5 py-1 rounded-lg border border-emerald-800/40">
              FY 2026-27 Ledger
            </span>
          </div>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data?.monthly_trends || []} margin={{ top: 10, right: 10, left: 10, bottom: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#13241b" />
                <XAxis dataKey="month" stroke="#71717a" fontSize={11} />
                <YAxis stroke="#71717a" fontSize={11} tickFormatter={(v) => `₹${(v / 1000).toFixed(0)}k`} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#09130e', borderColor: '#064e3b', borderRadius: '12px', fontSize: '12px' }}
                  formatter={(val: any) => [`₹${Number(val).toLocaleString()}`, 'Invoiced Revenue']}
                />
                <Line
                  type="monotone"
                  dataKey="revenue"
                  stroke="#10b981"
                  strokeWidth={3}
                  dot={{ r: 4, fill: '#10b981' }}
                  activeDot={{ r: 6, fill: '#84cc16' }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Category Pie */}
        <div className="glass-card rounded-3xl p-6 border border-emerald-900/40">
          <h3 className="text-base font-bold text-white mb-1">Product Category Split</h3>
          <p className="text-xs text-zinc-400 mb-4">Gross revenue contribution by category</p>

          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data?.categories || []}
                  dataKey="revenue"
                  nameKey="category"
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={80}
                  paddingAngle={3}
                >
                  {(data?.categories || []).map((_, idx) => (
                    <Cell key={`pie-${idx}`} fill={COLORS[idx % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{ backgroundColor: '#09130e', borderColor: '#064e3b', borderRadius: '12px', fontSize: '12px' }}
                  formatter={(v: any) => [`₹${Number(v).toLocaleString()}`, 'Revenue']}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="space-y-1.5 mt-2 max-h-28 overflow-y-auto">
            {(data?.categories || []).map((c, i) => (
              <div key={c.category} className="flex items-center justify-between text-xs">
                <span className="flex items-center gap-1.5 truncate">
                  <span className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ backgroundColor: COLORS[i % COLORS.length] }} />
                  <span className="text-zinc-300 truncate">{c.category}</span>
                </span>
                <span className="text-emerald-400 font-mono text-[11px]">{c.revenue_pct}%</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Top Products & Brand Market Share Tabs */}
      <div className="glass-card rounded-3xl p-6 border border-emerald-900/40">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6 pb-4 border-b border-emerald-950/60">
          <div>
            <h3 className="text-base font-bold text-white">Commercial Product Rankings</h3>
            <p className="text-xs text-zinc-400">Actual top items sold at Shivdatta Agro Mall</p>
          </div>

          <div className="flex items-center gap-2 bg-black/50 p-1 rounded-xl border border-emerald-950">
            <button
              onClick={() => setActiveTab('revenue')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                activeTab === 'revenue'
                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              Top by Revenue
            </button>
            <button
              onClick={() => setActiveTab('volume')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                activeTab === 'volume'
                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              Top by Quantity
            </button>
            <button
              onClick={() => setActiveTab('manufacturers')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                activeTab === 'manufacturers'
                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              Brand Share
            </button>
          </div>
        </div>

        {/* Table View based on activeTab */}
        <div className="overflow-x-auto rounded-2xl border border-emerald-950/80">
          {activeTab === 'revenue' && (
            <table className="w-full text-left text-xs whitespace-nowrap">
              <thead className="bg-emerald-950/80 text-zinc-400 font-mono uppercase text-[10px]">
                <tr>
                  <th className="p-3">Rank</th>
                  <th className="p-3">Product Name</th>
                  <th className="p-3">Category</th>
                  <th className="p-3">Brand / Manufacturer</th>
                  <th className="p-3">Quantity Sold</th>
                  <th className="p-3">Avg Rate (₹)</th>
                  <th className="p-3 text-right">Total Revenue (₹)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-emerald-950/60 font-mono text-[11px]">
                {data?.top_revenue_products.map((p, idx) => (
                  <tr key={idx} className="hover:bg-emerald-950/20">
                    <td className="p-3 font-bold text-zinc-400">#{idx + 1}</td>
                    <td className="p-3 font-bold text-white">{p.item_name}</td>
                    <td className="p-3">
                      <span className="px-2 py-0.5 rounded text-[10px] bg-emerald-500/20 text-emerald-300">
                        {p.category}
                      </span>
                    </td>
                    <td className="p-3 text-zinc-300">{p.mfg}</td>
                    <td className="p-3 text-zinc-300">{p.quantity}</td>
                    <td className="p-3 text-zinc-400">₹{p.avg_rate}</td>
                    <td className="p-3 font-bold text-emerald-400 text-right">
                      ₹{p.revenue.toLocaleString('en-IN', { maximumFractionDigits: 2 })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {activeTab === 'volume' && (
            <table className="w-full text-left text-xs whitespace-nowrap">
              <thead className="bg-emerald-950/80 text-zinc-400 font-mono uppercase text-[10px]">
                <tr>
                  <th className="p-3">Rank</th>
                  <th className="p-3">Product Name</th>
                  <th className="p-3">Category</th>
                  <th className="p-3">Brand / Manufacturer</th>
                  <th className="p-3">Quantity Sold</th>
                  <th className="p-3 text-right">Revenue (₹)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-emerald-950/60 font-mono text-[11px]">
                {data?.top_quantity_products.map((p, idx) => (
                  <tr key={idx} className="hover:bg-emerald-950/20">
                    <td className="p-3 font-bold text-zinc-400">#{idx + 1}</td>
                    <td className="p-3 font-bold text-white">{p.item_name}</td>
                    <td className="p-3">
                      <span className="px-2 py-0.5 rounded text-[10px] bg-emerald-500/20 text-emerald-300">
                        {p.category}
                      </span>
                    </td>
                    <td className="p-3 text-zinc-300">{p.mfg}</td>
                    <td className="p-3 font-bold text-lime-400">{p.quantity} Units</td>
                    <td className="p-3 text-emerald-400 text-right">
                      ₹{p.revenue.toLocaleString('en-IN', { maximumFractionDigits: 2 })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {activeTab === 'manufacturers' && (
            <table className="w-full text-left text-xs whitespace-nowrap">
              <thead className="bg-emerald-950/80 text-zinc-400 font-mono uppercase text-[10px]">
                <tr>
                  <th className="p-3">Rank</th>
                  <th className="p-3">Manufacturer / Brand</th>
                  <th className="p-3">Total Volume</th>
                  <th className="p-3 text-right">Total Invoiced Revenue (₹)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-emerald-950/60 font-mono text-[11px]">
                {data?.manufacturer_share.map((m, idx) => (
                  <tr key={idx} className="hover:bg-emerald-950/20">
                    <td className="p-3 font-bold text-zinc-400">#{idx + 1}</td>
                    <td className="p-3 font-bold text-white">{m.mfg}</td>
                    <td className="p-3 text-zinc-300">{m.quantity} Units</td>
                    <td className="p-3 font-bold text-emerald-400 text-right">
                      ₹{m.revenue.toLocaleString('en-IN', { maximumFractionDigits: 2 })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
};
