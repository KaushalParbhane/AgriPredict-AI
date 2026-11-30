import React, { useState, useEffect } from 'react';
import {
  TrendingUp,
  Calendar,
  AlertCircle,
  Sliders,
  CheckCircle2,
  Sparkles,
  Info,
  Clock,
  Layers,
  ArrowRight
} from 'lucide-react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  Area,
  ComposedChart
} from 'recharts';
import { DemandForecast } from '../types';
import { api } from '../services/api';

export const ForecastView: React.FC = () => {
  const [category, setCategory] = useState<string>('ALL');
  const [horizon, setHorizon] = useState<number>(6);
  const [modelType, setModelType] = useState<string>('holt_winters');
  const [forecast, setForecast] = useState<DemandForecast | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    loadForecast();
  }, [category, horizon, modelType]);

  const loadForecast = async () => {
    try {
      setLoading(true);
      const res = await api.getForecast(category, horizon, modelType);
      setForecast(res);
    } catch (err) {
      console.error('Failed to load forecast:', err);
    } finally {
      setLoading(false);
    }
  };

  // Combine historical and forecast for seamless plotting
  const combinedData = forecast
    ? [
        ...forecast.historical_data.map((h) => ({
          period: h.period,
          actual: h.actual_demand,
          predicted: null,
          lower: null,
          upper: null,
          season: h.season,
          is_forecast: false
        })),
        ...forecast.forecast_data.map((f) => ({
          period: f.period,
          actual: null,
          predicted: f.predicted_demand,
          lower: f.lower_bound,
          upper: f.upper_bound,
          season: f.season,
          is_forecast: true
        }))
      ]
    : [];

  return (
    <div className="space-y-8 pb-12">
      {/* Header */}
      <div>
        <div className="flex items-center gap-2">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">Agricultural Demand Forecasting</h1>
          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
            Time-Series Engine
          </span>
        </div>
        <p className="text-sm text-zinc-400 mt-1">
          Forecast product demand and rural inventory requirements across upcoming Kharif and Rabi planting cycles.
        </p>
      </div>

      {/* Control Configuration Bar */}
      <div className="glass-card rounded-3xl p-6 border border-emerald-900/40">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="text-xs font-semibold text-zinc-300 block mb-1.5">Product Category</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full bg-emerald-950/40 border border-emerald-900/60 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none"
            >
              <option value="ALL">All Categories Combined</option>
              <option value="SEEDS">Seeds (Soya, Bajari, Maize)</option>
              <option value="FERTILIZER">Fertilizers (Urea, Potash, Boron)</option>
              <option value="INSECTICIDE">Insecticides & Crop Care</option>
              <option value="HERBICIDE">Herbicides & Weed Control</option>
            </select>
          </div>

          <div>
            <label className="text-xs font-semibold text-zinc-300 block mb-1.5">Forecast Horizon</label>
            <select
              value={horizon}
              onChange={(e) => setHorizon(parseInt(e.target.value))}
              className="w-full bg-emerald-950/40 border border-emerald-900/60 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none"
            >
              <option value="3">Next 3 Months (Immediate Planting)</option>
              <option value="6">Next 6 Months (Kharif Season)</option>
              <option value="9">Next 9 Months (Kharif + Early Rabi)</option>
              <option value="12">Next 12 Months (Full Fiscal Year)</option>
            </select>
          </div>

          <div>
            <label className="text-xs font-semibold text-zinc-300 block mb-1.5">Forecasting Algorithm</label>
            <select
              value={modelType}
              onChange={(e) => setModelType(e.target.value)}
              className="w-full bg-emerald-950/40 border border-emerald-900/60 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none"
            >
              <option value="holt_winters">Holt-Winters Seasonal Smoothing</option>
              <option value="moving_average">3-Month Moving Average Baseline</option>
              <option value="linear_trend">Linear Trend Extrapolation</option>
            </select>
          </div>
        </div>
      </div>

      {/* Main Chart Canvas */}
      <div className="glass-card rounded-3xl p-6 border border-emerald-900/40">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-6">
          <div>
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-emerald-400" />
              <span>Historical Invoiced Demand vs Projected Future Requirement</span>
            </h3>
            <p className="text-xs text-zinc-400">
              Shaded bounds represent 95% forecast confidence interval
            </p>
          </div>

          {forecast?.metrics && (
            <div className="flex items-center gap-2 font-mono text-xs">
              <span className="p-1.5 rounded-lg bg-black/50 border border-emerald-950 text-zinc-300">
                Holdout MAPE: <strong className="text-emerald-400">{forecast.metrics.mape_pct}%</strong>
              </span>
              <span className="p-1.5 rounded-lg bg-black/50 border border-emerald-950 text-zinc-300">
                RMSE: <strong className="text-white">{forecast.metrics.rmse}</strong>
              </span>
            </div>
          )}
        </div>

        <div className="h-80 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={combinedData} margin={{ top: 10, right: 10, left: 0, bottom: 25 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#13241b" />
              <XAxis dataKey="period" stroke="#71717a" fontSize={10} angle={-25} textAnchor="end" />
              <YAxis stroke="#71717a" fontSize={11} unit=" units" />
              <Tooltip
                contentStyle={{ backgroundColor: '#09130e', borderColor: '#064e3b', borderRadius: '12px', fontSize: '12px' }}
              />
              <Legend verticalAlign="top" wrapperStyle={{ paddingBottom: '10px' }} />

              {/* Shaded Upper and Lower Confidence Bounds */}
              <Area
                type="monotone"
                dataKey="upper"
                name="95% Upper Bound"
                stroke="none"
                fill="#10b981"
                fillOpacity={0.12}
              />
              <Area
                type="monotone"
                dataKey="lower"
                name="95% Lower Bound"
                stroke="none"
                fill="#10b981"
                fillOpacity={0.06}
              />

              {/* Historical actuals */}
              <Line
                type="monotone"
                dataKey="actual"
                name="Historical Demand"
                stroke="#10b981"
                strokeWidth={3}
                dot={{ r: 4, fill: '#10b981' }}
              />

              {/* Future forecast */}
              <Line
                type="monotone"
                dataKey="predicted"
                name="Projected Forecast"
                stroke="#84cc16"
                strokeWidth={3}
                strokeDasharray="5 5"
                dot={{ r: 4, fill: '#84cc16' }}
              />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Insights & Limitations Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="glass-card rounded-3xl p-6 border border-emerald-900/40">
          <h4 className="text-xs font-bold text-emerald-400 uppercase tracking-wider flex items-center gap-1.5 mb-3">
            <Sparkles className="w-4 h-4 text-lime-400" />
            <span>Agricultural Demand Insights</span>
          </h4>
          <div className="space-y-2.5 text-xs text-zinc-300">
            {forecast?.insights.map((ins, i) => (
              <div key={i} className="flex items-start gap-2 p-2.5 rounded-xl bg-black/40 border border-emerald-950">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
                <span>{ins}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="glass-card rounded-3xl p-6 border border-emerald-900/40">
          <h4 className="text-xs font-bold text-amber-400 uppercase tracking-wider flex items-center gap-1.5 mb-3">
            <AlertCircle className="w-4 h-4 text-amber-400" />
            <span>Scientific Limitations & Assumptions</span>
          </h4>
          <p className="text-xs text-zinc-400 leading-relaxed p-3 rounded-xl bg-black/40 border border-emerald-950">
            {forecast?.limitations}
          </p>
          <div className="mt-4 p-2.5 rounded-xl bg-emerald-950/20 border border-emerald-900/30 text-[11px] text-zinc-400 font-mono">
            Distinction Note: Agro mall product demand measures farmer input consumption, not field crop yield output.
          </div>
        </div>
      </div>
    </div>
  );
};
