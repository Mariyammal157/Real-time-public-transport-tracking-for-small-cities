import React, { useState } from 'react';
import { Language, Route, Bus } from '../../types';
import { Sparkles, TrendingUp, Users, Clock, AlertTriangle, ShieldCheck, Cpu, ArrowRight, RefreshCw } from 'lucide-react';

interface AIPredictionsViewProps {
  routes: Route[];
  buses: Bus[];
  lang: Language;
}

export const AIPredictionsView: React.FC<AIPredictionsViewProps> = ({ routes, buses, lang }) => {
  const [selectedRoute, setSelectedRoute] = useState(routes[0]?.routeNumber || '101');
  const [analyzing, setAnalyzing] = useState(false);

  const handleRefreshPredictions = () => {
    setAnalyzing(true);
    setTimeout(() => setAnalyzing(false), 800);
  };

  return (
    <div className="space-y-6">
      {/* Banner */}
      <div className="bg-gradient-to-r from-amber-950 via-slate-900 to-indigo-950 p-6 rounded-2xl border border-amber-500/30 shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-72 h-72 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 relative z-10">
          <div>
            <div className="flex items-center space-x-2">
              <Sparkles className="w-6 h-6 text-amber-400 animate-pulse" />
              <h2 className="text-xl sm:text-2xl font-black text-white">
                AI Transit Demand & Delay Predictions
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-slate-300 mt-1 max-w-2xl">
              Powered by Gemini AI Engine. Analyzes historical ridership, real-time corridor congestion, weather, and crowd density to predict peak hour loads and recommend dynamic bus scheduling.
            </p>
          </div>

          <button
            onClick={handleRefreshPredictions}
            disabled={analyzing}
            className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-400 hover:to-orange-500 text-slate-950 font-black text-xs shadow-lg shadow-amber-500/20 flex items-center space-x-2 transition-transform active:scale-95 disabled:opacity-50"
          >
            <RefreshCw className={`w-4 h-4 ${analyzing ? 'animate-spin' : ''}`} />
            <span>{analyzing ? 'Re-running Models...' : 'Re-run Gemini AI Predictions'}</span>
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-slate-900 p-4 rounded-2xl border border-slate-800 shadow-lg space-y-1">
          <div className="flex items-center justify-between text-slate-400 text-xs">
            <span>Predicted Peak Load</span>
            <Users className="w-4 h-4 text-cyan-400" />
          </div>
          <div className="text-2xl font-black text-slate-100">5,840 Commuters</div>
          <p className="text-[10px] text-emerald-400 flex items-center space-x-1 font-semibold">
            <span>↑ +18% expected at 5:30 PM - 7:00 PM</span>
          </p>
        </div>

        <div className="bg-slate-900 p-4 rounded-2xl border border-slate-800 shadow-lg space-y-1">
          <div className="flex items-center justify-between text-slate-400 text-xs">
            <span>Predicted Delay Index</span>
            <Clock className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-2xl font-black text-amber-400">+4.2 Mins Avg</div>
          <p className="text-[10px] text-slate-400">Low congestion impact on Town Hall corridor</p>
        </div>

        <div className="bg-slate-900 p-4 rounded-2xl border border-slate-800 shadow-lg space-y-1">
          <div className="flex items-center justify-between text-slate-400 text-xs">
            <span>AI Fleet Optimization</span>
            <Cpu className="w-4 h-4 text-purple-400" />
          </div>
          <div className="text-2xl font-black text-purple-300">94.8% Efficiency</div>
          <p className="text-[10px] text-purple-400 font-semibold">+3 reserve buses injected</p>
        </div>

        <div className="bg-slate-900 p-4 rounded-2xl border border-slate-800 shadow-lg space-y-1">
          <div className="flex items-center justify-between text-slate-400 text-xs">
            <span>Women Safety Corridor Rating</span>
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-2xl font-black text-emerald-400">98 / 100 Safe</div>
          <p className="text-[10px] text-slate-400">All night routes monitored</p>
        </div>
      </div>

      {/* Main AI Forecast Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Hourly Demand Graph & Corridor Heatmap */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-slate-900 p-5 rounded-2xl border border-slate-800 shadow-xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-slate-200 text-sm flex items-center space-x-2">
                <TrendingUp className="w-4 h-4 text-cyan-400" />
                <span>24-Hour Passenger Crowd Demand Forecast</span>
              </h3>
              <select
                value={selectedRoute}
                onChange={(e) => setSelectedRoute(e.target.value)}
                className="bg-slate-800 text-slate-200 text-xs px-3 py-1.5 rounded-xl border border-slate-700"
              >
                {routes.map((r) => (
                  <option key={r.id} value={r.routeNumber}>
                    Route {r.routeNumber} ({r.source} → {r.destination})
                  </option>
                ))}
              </select>
            </div>

            {/* Simulated Chart Bars */}
            <div className="space-y-3 pt-2">
              {[
                { time: '08:00 AM - 10:00 AM (Morning Peak)', actual: 85, predicted: 92, label: 'Heavy Crowd' },
                { time: '10:00 AM - 01:00 PM (Mid-Day Regular)', actual: 45, predicted: 48, label: 'Moderate' },
                { time: '01:00 PM - 04:00 PM (Afternoon)', actual: 55, predicted: 60, label: 'Moderate' },
                { time: '04:00 PM - 08:00 PM (Evening Peak)', actual: 90, predicted: 95, label: 'Critical Heavy' },
                { time: '08:00 PM - 11:00 PM (Night Service)', actual: 30, predicted: 35, label: 'Low Crowd' },
              ].map((slot, i) => (
                <div key={i} className="p-3 bg-slate-950 rounded-xl border border-slate-800 space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-slate-200">{slot.time}</span>
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                      slot.actual >= 80 ? 'bg-rose-500/20 text-rose-400' : 'bg-emerald-500/20 text-emerald-400'
                    }`}>
                      {slot.label} ({slot.predicted}% Forecast)
                    </span>
                  </div>

                  <div className="space-y-1">
                    <div className="flex items-center justify-between text-[10px] text-slate-400">
                      <span>Predicted Crowd Density</span>
                      <span>{slot.predicted}%</span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-700 ${
                          slot.predicted >= 80 ? 'bg-rose-500' : slot.predicted >= 50 ? 'bg-amber-500' : 'bg-cyan-500'
                        }`}
                        style={{ width: `${slot.predicted}%` }}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Col: Gemini AI Dynamic Recommendations */}
        <div className="space-y-6">
          <div className="bg-slate-900 p-5 rounded-2xl border border-slate-800 shadow-xl space-y-4">
            <h3 className="font-bold text-slate-200 text-sm flex items-center space-x-2">
              <Sparkles className="w-4 h-4 text-amber-400" />
              <span>AI Dynamic Schedule Recommendations</span>
            </h3>

            <div className="space-y-3">
              <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/30 space-y-2 text-xs">
                <div className="font-bold text-amber-300 flex items-center space-x-1.5">
                  <AlertTriangle className="w-4 h-4 text-amber-400" />
                  <span>Deploy +2 Reserve Buses on Route 101</span>
                </div>
                <p className="text-slate-300 text-[11px]">
                  Ridership prediction indicates 95% crowd density between 5:30 PM - 7:00 PM near Gandhipuram. Deploying 2 extra buses will reduce passenger wait time by 12 minutes.
                </p>
                <button className="w-full py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-[11px]">
                  Approve & Dispatch Fleet
                </button>
              </div>

              <div className="p-3.5 rounded-xl bg-indigo-500/10 border border-indigo-500/30 space-y-2 text-xs">
                <div className="font-bold text-indigo-300 flex items-center space-x-1.5">
                  <Cpu className="w-4 h-4 text-indigo-400" />
                  <span>Route 42 Corridor Speed Tuning</span>
                </div>
                <p className="text-slate-300 text-[11px]">
                  Traffic signals at Ukkadam junction can be dynamically synchronized with Bus 42A to ensure zero halt delay during school departure hours.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
