import React, { useState, useEffect } from 'react';
import { Language, CityAnalyticsData } from '../../types';
import { getTranslation } from '../../i18n';
import { BarChart3, TrendingUp, Zap, Fuel, Users, Sparkles, MapPin, AlertCircle, RefreshCw, Layers } from 'lucide-react';

interface CityAdminViewProps {
  lang: Language;
}

export const CityAdminView: React.FC<CityAdminViewProps> = ({ lang }) => {
  const [analytics, setAnalytics] = useState<CityAnalyticsData | null>(null);
  const [loadingAiSchedule, setLoadingAiSchedule] = useState(false);
  const [dynamicRecommendations, setDynamicRecommendations] = useState<any[]>([]);

  useEffect(() => {
    fetch('/api/analytics')
      .then((res) => res.json())
      .then((data) => {
        setAnalytics(data);
        setDynamicRecommendations(data.aiRecommendations || []);
      })
      .catch((e) => console.error(e));
  }, []);

  const triggerAiFleetOptimization = async () => {
    setLoadingAiSchedule(true);
    try {
      const res = await fetch('/api/ai/dynamic-schedule', { method: 'POST' });
      const data = await res.json();
      if (data.recommendations) {
        setDynamicRecommendations(
          data.recommendations.map((r: any) => `${r.action} on Route ${r.route} (${r.period}): ${r.reason}`)
        );
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoadingAiSchedule(false);
    }
  };

  if (!analytics) {
    return (
      <div className="p-8 text-center text-slate-400 font-semibold flex items-center justify-center space-x-2">
        <RefreshCw className="w-5 h-5 animate-spin text-cyan-400" />
        <span>Loading Smart City Transit Analytics...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-cyan-950 to-slate-900 p-6 rounded-2xl border border-cyan-500/20 shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-black text-white flex items-center space-x-2">
            <BarChart3 className="w-5 h-5 text-cyan-400" />
            <span>{getTranslation(lang, 'cityAdmin.analyticsTitle')}</span>
          </h2>
          <p className="text-xs text-slate-300 mt-1">
            Real-Time Smart City Public Mobility Dashboard with AI Crowd Prediction, Demand Forecasting, and Dynamic Fleet Re-allocation.
          </p>
        </div>

        <button
          onClick={triggerAiFleetOptimization}
          disabled={loadingAiSchedule}
          className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-cyan-600 to-indigo-600 hover:from-cyan-500 hover:to-indigo-500 text-white font-extrabold text-xs shadow-lg shadow-cyan-600/30 flex items-center space-x-2"
        >
          <Sparkles className="w-4 h-4 text-yellow-300 animate-spin" />
          <span>{loadingAiSchedule ? 'Re-optimizing via AI...' : 'Run AI Dynamic Fleet Optimization'}</span>
        </button>
      </div>

      {/* Top Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-slate-900 p-5 rounded-2xl border border-slate-800 shadow-lg space-y-2">
          <div className="flex items-center justify-between text-slate-400 text-xs font-semibold">
            <span>{getTranslation(lang, 'cityAdmin.totalPassengers')}</span>
            <Users className="w-4 h-4 text-cyan-400" />
          </div>
          <div className="text-2xl font-black text-white">
            {analytics.totalPassengersToday.toLocaleString()}
          </div>
          <p className="text-[11px] text-emerald-400 font-medium">↑ +12.4% vs yesterday peak</p>
        </div>

        <div className="bg-slate-900 p-5 rounded-2xl border border-slate-800 shadow-lg space-y-2">
          <div className="flex items-center justify-between text-slate-400 text-xs font-semibold">
            <span>{getTranslation(lang, 'cityAdmin.activeBusesCount')}</span>
            <Zap className="w-4 h-4 text-indigo-400" />
          </div>
          <div className="text-2xl font-black text-white">
            {analytics.totalBusesActive} Buses
          </div>
          <p className="text-[11px] text-cyan-400 font-medium">100% GPS Live Sync Active</p>
        </div>

        <div className="bg-slate-900 p-5 rounded-2xl border border-slate-800 shadow-lg space-y-2">
          <div className="flex items-center justify-between text-slate-400 text-xs font-semibold">
            <span>Average Fleet Occupancy</span>
            <TrendingUp className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-2xl font-black text-amber-400">
            {analytics.avgOccupancyRate}%
          </div>
          <p className="text-[11px] text-slate-400">Optimal Target: 65 - 75%</p>
        </div>

        <div className="bg-slate-900 p-5 rounded-2xl border border-slate-800 shadow-lg space-y-2">
          <div className="flex items-center justify-between text-slate-400 text-xs font-semibold">
            <span>Estimated Fuel Efficiency</span>
            <Fuel className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-2xl font-black text-emerald-400">
            5.6 km/L
          </div>
          <p className="text-[11px] text-emerald-400 font-medium">45 Liters saved via AI routing</p>
        </div>
      </div>

      {/* Middle Grid: AI Recommendations & Peak Hour Analysis */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* AI Recommendations Panel */}
        <div className="bg-gradient-to-br from-slate-900 via-indigo-950/40 to-slate-900 p-6 rounded-2xl border border-indigo-500/30 shadow-xl space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-extrabold text-white text-sm flex items-center space-x-2">
              <Sparkles className="w-4 h-4 text-cyan-400" />
              <span>AI Dynamic Scheduling & Route Recommendations</span>
            </h3>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-cyan-500/20 text-cyan-300">
              Gemini AI Engine
            </span>
          </div>

          <div className="space-y-3">
            {dynamicRecommendations.map((rec, i) => (
              <div
                key={i}
                className="p-3.5 bg-slate-900/90 rounded-xl border border-slate-800 text-xs text-slate-200 flex items-start space-x-2.5 shadow"
              >
                <span className="w-5 h-5 rounded-full bg-cyan-500/20 text-cyan-300 font-bold flex items-center justify-center shrink-0 mt-0.5">
                  {i + 1}
                </span>
                <p className="leading-relaxed">{rec}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Crowded Bus Stops Heatmap Table */}
        <div className="bg-slate-900 p-6 rounded-2xl border border-slate-800 shadow-xl space-y-4">
          <h3 className="font-bold text-slate-200 text-sm flex items-center space-x-2">
            <MapPin className="w-4 h-4 text-rose-400" />
            <span>{getTranslation(lang, 'cityAdmin.crowdHeatmap')}</span>
          </h3>

          <div className="space-y-2.5">
            {analytics.crowdedStops.map((stop, i) => (
              <div
                key={i}
                className="p-3 bg-slate-800/60 rounded-xl border border-slate-700/60 flex items-center justify-between text-xs"
              >
                <div>
                  <div className="font-bold text-slate-100">{stop.stopName}</div>
                  <div className="text-[10px] text-slate-400">{stop.count} waiting passengers</div>
                </div>

                <span
                  className={`px-2.5 py-1 rounded-full font-extrabold text-[10px] ${
                    stop.crowdLevel === 'Heavy'
                      ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                      : 'bg-amber-500/20 text-amber-400'
                  }`}
                >
                  {stop.crowdLevel} Load
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Hourly Ridership Bar Chart Simulation */}
      <div className="bg-slate-900 p-6 rounded-2xl border border-slate-800 shadow-xl space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-bold text-slate-200 text-sm flex items-center space-x-2">
            <TrendingUp className="w-4 h-4 text-emerald-400" />
            <span>Peak Hour Passenger Volume & AI Demand Prediction</span>
          </h3>
          <div className="flex items-center space-x-3 text-xs text-slate-400">
            <span className="flex items-center space-x-1">
              <span className="w-3 h-3 rounded bg-indigo-500" />
              <span>Actual Passengers</span>
            </span>
            <span className="flex items-center space-x-1">
              <span className="w-3 h-3 rounded bg-cyan-400" />
              <span>AI Predicted</span>
            </span>
          </div>
        </div>

        {/* Bar Visualizer */}
        <div className="h-44 flex items-end justify-between gap-2 pt-6 border-b border-slate-800 px-2">
          {analytics.hourlyRidership.map((item, i) => {
            const maxVal = 1000;
            const actualH = Math.round((item.passengers / maxVal) * 100);
            const predictedH = Math.round((item.predicted / maxVal) * 100);

            return (
              <div key={i} className="flex-1 flex flex-col items-center gap-1 group">
                <div className="w-full flex items-end justify-center space-x-1 h-32">
                  <div
                    className="w-1/2 bg-indigo-500 rounded-t transition-all group-hover:bg-indigo-400"
                    style={{ height: `${actualH}%` }}
                    title={`Actual: ${item.passengers}`}
                  />
                  <div
                    className="w-1/2 bg-cyan-400/80 rounded-t transition-all group-hover:bg-cyan-300"
                    style={{ height: `${predictedH}%` }}
                    title={`Predicted: ${item.predicted}`}
                  />
                </div>
                <span className="text-[10px] text-slate-400 font-mono mt-1">{item.hour}</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
