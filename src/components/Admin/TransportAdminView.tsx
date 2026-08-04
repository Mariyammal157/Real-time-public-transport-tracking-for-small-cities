import React, { useState } from 'react';
import { Bus, Route, Driver, Complaint, Language } from '../../types';
import { getTranslation } from '../../i18n';
import { Plus, Trash2, Edit3, ShieldAlert, CheckCircle2, MessageSquare, Bus as BusIcon, Route as RouteIcon, Users, Send, AlertTriangle, Sparkles } from 'lucide-react';

interface TransportAdminViewProps {
  buses: Bus[];
  routes: Route[];
  drivers: Driver[];
  complaints: Complaint[];
  lang: Language;
  onRefreshData: () => void;
}

export const TransportAdminView: React.FC<TransportAdminViewProps> = ({
  buses,
  routes,
  drivers,
  complaints,
  lang,
  onRefreshData,
}) => {
  const [activeTab, setActiveTab] = useState<'buses' | 'routes' | 'drivers' | 'complaints'>('buses');

  // Add Bus Modal State
  const [showAddBusModal, setShowAddBusModal] = useState(false);
  const [newBusNumber, setNewBusNumber] = useState('');
  const [newBusRouteId, setNewBusRouteId] = useState(routes[0]?.id || 'r101');
  const [newBusCapacity, setNewBusCapacity] = useState(60);

  // Broadcast Notification State
  const [broadcastMsg, setBroadcastMsg] = useState('');
  const [broadcastSent, setBroadcastSent] = useState(false);

  // Add New Bus Submit
  const handleAddBus = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await fetch('/api/buses', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          busNumber: newBusNumber,
          routeId: newBusRouteId,
          capacity: newBusCapacity,
        }),
      });
      setShowAddBusModal(false);
      setNewBusNumber('');
      onRefreshData();
    } catch (err) {
      console.error(err);
    }
  };

  // Delete Bus
  const handleDeleteBus = async (busId: string) => {
    try {
      await fetch(`/api/buses/${busId}`, { method: 'DELETE' });
      onRefreshData();
    } catch (err) {
      console.error(err);
    }
  };

  // Send Broadcast
  const handleSendBroadcast = (e: React.FormEvent) => {
    e.preventDefault();
    if (!broadcastMsg) return;
    setBroadcastSent(true);
    setTimeout(() => {
      setBroadcastSent(false);
      setBroadcastMsg('');
    }, 4000);
  };

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="bg-gradient-to-r from-slate-900 via-purple-950 to-slate-900 p-6 rounded-2xl border border-purple-500/20 shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-black text-white flex items-center space-x-2">
            <BusIcon className="w-5 h-5 text-purple-400" />
            <span>{getTranslation(lang, 'admin.fleetTitle')}</span>
          </h2>
          <p className="text-xs text-slate-300 mt-1">
            Control fleet operations, route stop assignments, driver rosters, AI-prioritized complaints, and emergency broadcasts.
          </p>
        </div>

        {/* Tab Switcher */}
        <div className="flex items-center space-x-2 bg-slate-800 p-1 rounded-xl border border-slate-700 overflow-x-auto w-full md:w-auto no-scrollbar">
          {(['buses', 'routes', 'drivers', 'complaints'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold capitalize transition-all whitespace-nowrap ${
                activeTab === tab
                  ? 'bg-purple-600 text-white shadow'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {/* Broadcast Notification Bar */}
      <div className="bg-slate-900 p-4 rounded-2xl border border-slate-800 shadow-lg space-y-2">
        <form onSubmit={handleSendBroadcast} className="flex flex-col sm:flex-row items-center gap-2">
          <input
            type="text"
            placeholder="Send instant transit emergency alert broadcast to all mobile pass holders..."
            value={broadcastMsg}
            onChange={(e) => setBroadcastMsg(e.target.value)}
            className="flex-1 bg-slate-800 text-slate-100 text-xs px-3.5 py-2.5 rounded-xl border border-slate-700 focus:outline-none focus:border-purple-500"
          />
          <button
            type="submit"
            className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs flex items-center justify-center space-x-1.5 shadow"
          >
            <Send className="w-3.5 h-3.5" />
            <span>Broadcast Alert</span>
          </button>
        </form>
        {broadcastSent && (
          <p className="text-xs text-emerald-400 font-semibold flex items-center space-x-1">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>Emergency Broadcast Alert sent to all active transit screens & devices!</span>
          </p>
        )}
      </div>

      {/* TAB 1: BUSES MANAGER */}
      {activeTab === 'buses' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-slate-200 text-sm">Active Fleet Buses ({buses.length})</h3>
            <button
              onClick={() => setShowAddBusModal(true)}
              className="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold flex items-center space-x-1.5 shadow"
            >
              <Plus className="w-4 h-4" />
              <span>{getTranslation(lang, 'admin.addBus')}</span>
            </button>
          </div>

          <div className="overflow-x-auto rounded-2xl border border-slate-800 shadow-xl bg-slate-900">
            <table className="w-full text-left text-xs text-slate-300">
              <thead className="bg-slate-800/80 text-slate-400 font-semibold border-b border-slate-700">
                <tr>
                  <th className="p-3.5">Bus Number</th>
                  <th className="p-3.5">Assigned Route</th>
                  <th className="p-3.5">Assigned Driver</th>
                  <th className="p-3.5">Occupancy</th>
                  <th className="p-3.5">Status</th>
                  <th className="p-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {buses.map((bus) => (
                  <tr key={bus.id} className="hover:bg-slate-800/50 transition-colors">
                    <td className="p-3.5 font-bold text-cyan-300">{bus.busNumber}</td>
                    <td className="p-3.5">{bus.routeName}</td>
                    <td className="p-3.5">{bus.driverName || 'Unassigned'}</td>
                    <td className="p-3.5 font-semibold">
                      <span className={bus.occupancyPercent > 80 ? 'text-rose-400 font-bold' : 'text-slate-200'}>
                        {bus.currentPassengers} / {bus.capacity} ({bus.occupancyPercent}%)
                      </span>
                    </td>
                    <td className="p-3.5">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold capitalize ${
                          bus.status === 'active'
                            ? 'bg-emerald-500/20 text-emerald-400'
                            : bus.status === 'breakdown'
                            ? 'bg-rose-500/20 text-rose-400'
                            : 'bg-amber-500/20 text-amber-400'
                        }`}
                      >
                        {bus.status}
                      </span>
                    </td>
                    <td className="p-3.5 text-right">
                      <button
                        onClick={() => handleDeleteBus(bus.id)}
                        className="p-1.5 rounded-lg bg-rose-500/10 text-rose-400 hover:bg-rose-500/20 border border-rose-500/30"
                        title="Delete Bus"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 2: ROUTES MANAGER */}
      {activeTab === 'routes' && (
        <div className="space-y-4">
          <h3 className="font-bold text-slate-200 text-sm">Configured Transit Corridors ({routes.length})</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {routes.map((route) => (
              <div key={route.id} className="bg-slate-900 p-5 rounded-2xl border border-slate-800 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-extrabold text-cyan-400 text-sm">
                    Route {route.routeNumber}: {route.name}
                  </span>
                  <span className="text-xs font-semibold text-slate-400">
                    ₹{route.fare} | {route.totalDistanceKm} km
                  </span>
                </div>
                <div className="text-xs text-slate-400 space-y-1">
                  <p>Source: <span className="text-slate-200 font-medium">{route.source}</span></p>
                  <p>Destination: <span className="text-slate-200 font-medium">{route.destination}</span></p>
                  <p>Total Bus Stops: <span className="text-indigo-300 font-bold">{route.stops.length} stops</span></p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: DRIVERS ROSTER */}
      {activeTab === 'drivers' && (
        <div className="space-y-4">
          <h3 className="font-bold text-slate-200 text-sm">Registered Bus Drivers ({drivers.length})</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {drivers.map((driver) => (
              <div key={driver.id} className="bg-slate-900 p-4 rounded-2xl border border-slate-800 space-y-2 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-100 text-sm">{driver.name}</span>
                  <span className="text-amber-400 font-bold">★ {driver.rating}</span>
                </div>
                <p className="text-slate-400">License: <span className="text-slate-200 font-mono">{driver.licenseNumber}</span></p>
                <p className="text-slate-400">Phone: <span className="text-slate-200">{driver.phone}</span></p>
                <div className="pt-2 border-t border-slate-800 flex items-center justify-between text-[11px]">
                  <span className="text-slate-400">Duty Status:</span>
                  <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 font-bold uppercase">
                    {driver.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 4: COMPLAINTS & AI TRIAGE */}
      {activeTab === 'complaints' && (
        <div className="space-y-4">
          <h3 className="font-bold text-slate-200 text-sm flex items-center space-x-2">
            <MessageSquare className="w-4 h-4 text-rose-400" />
            <span>Passenger Complaints & Gemini AI Automated Triage</span>
          </h3>

          <div className="space-y-3">
            {complaints.map((c) => (
              <div key={c.id} className="bg-slate-900 p-5 rounded-2xl border border-slate-800 shadow-lg space-y-2 text-xs">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <span className="font-bold text-slate-100">{c.passengerName}</span>
                    <span className="text-slate-500">•</span>
                    <span className="text-cyan-400 font-semibold">Bus {c.busNumber}</span>
                  </div>

                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold ${
                      c.aiPriority === 'High'
                        ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                        : 'bg-amber-500/20 text-amber-400'
                    }`}
                  >
                    AI Priority: {c.aiPriority || 'Medium'}
                  </span>
                </div>

                <p className="text-slate-300 italic bg-slate-800/60 p-2.5 rounded-xl border border-slate-800">
                  "{c.description}"
                </p>

                {c.aiSuggestedAction && (
                  <div className="p-2.5 bg-indigo-950/40 border border-indigo-500/30 rounded-xl space-y-1">
                    <div className="font-bold text-cyan-300 flex items-center space-x-1 text-[11px]">
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>Gemini AI Action Suggestion:</span>
                    </div>
                    <p className="text-slate-300 text-[11px]">{c.aiSuggestedAction}</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Modal: Add New Bus */}
      {showAddBusModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 p-6 rounded-2xl border border-slate-800 max-w-md w-full space-y-4 shadow-2xl">
            <h3 className="font-extrabold text-white text-base">Add New Fleet Bus</h3>

            <form onSubmit={handleAddBus} className="space-y-3">
              <div>
                <label className="text-xs text-slate-400 block mb-1">Bus Number Plate</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. TN-38-N-1099"
                  value={newBusNumber}
                  onChange={(e) => setNewBusNumber(e.target.value)}
                  className="w-full bg-slate-800 text-slate-100 text-xs p-2.5 rounded-xl border border-slate-700"
                />
              </div>

              <div>
                <label className="text-xs text-slate-400 block mb-1">Assigned Route</label>
                <select
                  value={newBusRouteId}
                  onChange={(e) => setNewBusRouteId(e.target.value)}
                  className="w-full bg-slate-800 text-slate-100 text-xs p-2.5 rounded-xl border border-slate-700"
                >
                  {routes.map((r) => (
                    <option key={r.id} value={r.id}>
                      Route {r.routeNumber}: {r.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-xs text-slate-400 block mb-1">Seating Capacity</label>
                <input
                  type="number"
                  value={newBusCapacity}
                  onChange={(e) => setNewBusCapacity(Number(e.target.value))}
                  className="w-full bg-slate-800 text-slate-100 text-xs p-2.5 rounded-xl border border-slate-700"
                />
              </div>

              <div className="flex items-center justify-end space-x-2 pt-3">
                <button
                  type="button"
                  onClick={() => setShowAddBusModal(false)}
                  className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold"
                >
                  Save Bus
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
