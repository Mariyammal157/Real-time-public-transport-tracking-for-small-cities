import React, { useState } from 'react';
import { Route, Language } from '../../types';
import { Route as RouteIcon, MapPin, Clock, Navigation, Search, CheckCircle2 } from 'lucide-react';

interface RoutesViewProps {
  routes: Route[];
  lang: Language;
}

export const RoutesView: React.FC<RoutesViewProps> = ({ routes, lang }) => {
  const [search, setSearch] = useState('');

  const filtered = routes.filter((r) =>
    r.routeNumber.toLowerCase().includes(search.toLowerCase()) ||
    r.name.toLowerCase().includes(search.toLowerCase()) ||
    r.source.toLowerCase().includes(search.toLowerCase()) ||
    r.destination.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="bg-slate-900 p-6 rounded-2xl border border-slate-800 shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-100 flex items-center space-x-2">
            <RouteIcon className="w-5 h-5 text-indigo-400" />
            <span>Smart City Transit Routes Directory</span>
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">Explore active city bus corridors, stop sequences, total distance & standard fares.</p>
        </div>

        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search Route # or Stop Name..."
            className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-4 py-2 text-xs text-slate-100 focus:outline-none focus:border-indigo-500"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filtered.map((route) => (
          <div key={route.id} className="bg-slate-900 p-5 rounded-2xl border border-slate-800 shadow-lg space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <span className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-indigo-600 to-cyan-600 text-white font-black text-sm shadow">
                  Route {route.routeNumber}
                </span>
                <div>
                  <h3 className="font-bold text-slate-100 text-sm">{route.name}</h3>
                  <p className="text-xs text-slate-400">{route.source} → {route.destination}</p>
                </div>
              </div>
              <span className="text-xs font-bold text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded-lg border border-emerald-500/30">
                ₹{route.fare} Fare
              </span>
            </div>

            <div className="pt-2 border-t border-slate-800">
              <div className="text-[11px] text-slate-400 font-medium mb-2">Bus Stop Polyline Sequence:</div>
              <div className="space-y-1.5 max-h-40 overflow-y-auto custom-scrollbar">
                {route.stops.map((stop, i) => (
                  <div key={stop.id} className="flex items-center justify-between p-2 rounded-lg bg-slate-950 text-xs border border-slate-800">
                    <span className="flex items-center space-x-2 text-slate-200">
                      <MapPin className="w-3.5 h-3.5 text-indigo-400" />
                      <span>{stop.name}</span>
                    </span>
                    {stop.isCrowded ? (
                      <span className="text-[10px] text-rose-400 font-bold bg-rose-500/10 px-1.5 py-0.5 rounded">High Crowd</span>
                    ) : (
                      <span className="text-[10px] text-emerald-400 font-semibold">Normal Stop</span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
