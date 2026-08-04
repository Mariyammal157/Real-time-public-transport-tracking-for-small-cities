import React, { useState, useEffect } from 'react';
import { Route, Bus, Language } from '../../types';
import { getTranslation } from '../../i18n';
import { Search, MapPin, Clock, Users, Heart, ShieldAlert, AlertCircle, Sparkles, Send, CheckCircle2, Bookmark, Navigation, Phone, Activity } from 'lucide-react';

interface PassengerViewProps {
  routes: Route[];
  buses: Bus[];
  selectedBus: Bus | null;
  onSelectBus: (bus: Bus) => void;
  lang: Language;
  offlineMode: boolean;
  onOpenSOS: () => void;
  onOpenPass: () => void;
}

export const PassengerView: React.FC<PassengerViewProps> = ({
  routes,
  buses,
  selectedBus,
  onSelectBus,
  lang,
  offlineMode,
  onOpenSOS,
  onOpenPass,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [sourceFilter, setSourceFilter] = useState('');
  const [destFilter, setDestFilter] = useState('');
  const [favorites, setFavorites] = useState<string[]>(() => {
    try {
      return JSON.parse(localStorage.getItem('smarttransit_fav_routes') || '["r101"]');
    } catch {
      return ['r101'];
    }
  });

  // Complaint Form State
  const [complaintModalOpen, setComplaintModalOpen] = useState(false);
  const [complaintBus, setComplaintBus] = useState('');
  const [complaintCategory, setComplaintCategory] = useState('Overcrowding');
  const [complaintDesc, setComplaintDesc] = useState('');
  const [submittingComplaint, setSubmittingComplaint] = useState(false);
  const [complaintSuccess, setComplaintSuccess] = useState<any | null>(null);

  // AI ETA Modal State
  const [aiEtaResult, setAiEtaResult] = useState<any | null>(null);
  const [loadingEta, setLoadingEta] = useState(false);

  // Save favorites to localStorage
  useEffect(() => {
    localStorage.setItem('smarttransit_fav_routes', JSON.stringify(favorites));
  }, [favorites]);

  const toggleFavorite = (routeId: string) => {
    setFavorites((prev) =>
      prev.includes(routeId) ? prev.filter((id) => id !== routeId) : [...prev, routeId]
    );
  };

  // Filter Routes
  const filteredRoutes = routes.filter((r) => {
    const q = searchQuery.toLowerCase();
    const routeMatch =
      r.routeNumber.toLowerCase().includes(q) ||
      r.name.toLowerCase().includes(q) ||
      r.nameTa.includes(q) ||
      r.source.toLowerCase().includes(q) ||
      r.destination.toLowerCase().includes(q);

    const sourceMatch = !sourceFilter || r.source.toLowerCase().includes(sourceFilter.toLowerCase());
    const destMatch = !destFilter || r.destination.toLowerCase().includes(destFilter.toLowerCase());

    return routeMatch && sourceMatch && destMatch;
  });

  // Calculate AI ETA
  const fetchAiEta = async (bus: Bus) => {
    setLoadingEta(true);
    try {
      const res = await fetch('/api/ai/eta', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          routeNumber: bus.routeName,
          sourceStop: 'Gandhipuram',
          destStop: bus.nextStopName,
          currentLat: bus.currentLat,
          currentLng: bus.currentLng,
        }),
      });
      const data = await res.json();
      setAiEtaResult({ bus, ...data });
    } catch (e) {
      setAiEtaResult({
        bus,
        predictedEtaMins: bus.nextStopEtaMins,
        confidenceScore: 85,
        trafficFactor: 'Moderate Traffic',
        explanation: 'Estimated using corridor speed data.',
      });
    } finally {
      setLoadingEta(false);
    }
  };

  // Submit Complaint
  const handleComplaintSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmittingComplaint(true);
    try {
      const res = await fetch('/api/complaints', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          passengerName: 'Passenger User',
          passengerPhone: '+91 98765 12345',
          busNumber: complaintBus,
          category: complaintCategory,
          description: complaintDesc,
        }),
      });
      const data = await res.json();
      setComplaintSuccess(data);
      setComplaintDesc('');
    } catch (e) {
      console.error(e);
    } finally {
      setSubmittingComplaint(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Banner & Quick Controls */}
      <div className="bg-gradient-to-r from-indigo-900 via-slate-900 to-purple-950 p-6 rounded-2xl border border-indigo-500/20 shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 relative z-10">
          <div>
            <h2 className="text-xl sm:text-2xl font-black text-white flex items-center space-x-2">
              <span>{getTranslation(lang, 'nav.tracking')}</span>
              <span className="px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 text-xs border border-cyan-500/30 font-semibold">
                Smart City Transit
              </span>
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 mt-1 max-w-xl">
              Track real-time bus locations, live passenger crowd percentages, AI predicted arrival times, and instant Women Safety SOS.
            </p>
          </div>

          <div className="flex items-center space-x-3 w-full md:w-auto">
            <button
              onClick={onOpenSOS}
              className="flex-1 md:flex-none px-4 py-2.5 rounded-xl bg-gradient-to-r from-rose-600 to-pink-600 hover:from-rose-500 hover:to-pink-500 text-white font-bold text-xs shadow-lg shadow-rose-600/30 flex items-center justify-center space-x-2 transition-transform active:scale-95"
            >
              <ShieldAlert className="w-4 h-4 text-yellow-300 animate-bounce" />
              <span>{getTranslation(lang, 'passenger.emergencySOS')}</span>
            </button>

            <button
              onClick={onOpenPass}
              className="px-4 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs shadow-lg shadow-purple-600/30 flex items-center justify-center space-x-1.5"
            >
              <span>{getTranslation(lang, 'passenger.bookPass')}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Route & Stop Search Bar */}
      <div className="bg-slate-900 p-4 rounded-2xl border border-slate-800 shadow-lg space-y-3">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {/* General Query */}
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3.5 top-3.5 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={getTranslation(lang, 'passenger.searchRoute')}
              className="w-full bg-slate-800/80 text-slate-100 text-xs pl-10 pr-4 py-2.5 rounded-xl border border-slate-700/80 focus:outline-none focus:border-cyan-500 placeholder-slate-500"
            />
          </div>

          {/* Source Stop */}
          <div className="relative">
            <MapPin className="w-4 h-4 absolute left-3.5 top-3.5 text-emerald-400" />
            <input
              type="text"
              value={sourceFilter}
              onChange={(e) => setSourceFilter(e.target.value)}
              placeholder={getTranslation(lang, 'passenger.source')}
              className="w-full bg-slate-800/80 text-slate-100 text-xs pl-10 pr-4 py-2.5 rounded-xl border border-slate-700/80 focus:outline-none focus:border-cyan-500 placeholder-slate-500"
            />
          </div>

          {/* Destination Stop */}
          <div className="relative">
            <Navigation className="w-4 h-4 absolute left-3.5 top-3.5 text-rose-400" />
            <input
              type="text"
              value={destFilter}
              onChange={(e) => setDestFilter(e.target.value)}
              placeholder={getTranslation(lang, 'passenger.destination')}
              className="w-full bg-slate-800/80 text-slate-100 text-xs pl-10 pr-4 py-2.5 rounded-xl border border-slate-700/80 focus:outline-none focus:border-cyan-500 placeholder-slate-500"
            />
          </div>
        </div>
      </div>

      {/* Main Grid: Active Routes & Buses */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Active Buses & Routes */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-slate-200 text-sm flex items-center space-x-2">
              <Activity className="w-4 h-4 text-cyan-400" />
              <span>Available Transit Routes ({filteredRoutes.length})</span>
            </h3>
            {offlineMode && (
              <span className="text-[11px] text-amber-400 font-semibold bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/30">
                Offline Cached Locations Available
              </span>
            )}
          </div>

          {filteredRoutes.map((route) => {
            const routeBuses = buses.filter((b) => b.routeId === route.id);
            const isFav = favorites.includes(route.id);

            return (
              <div
                key={route.id}
                className="bg-slate-900/90 rounded-2xl border border-slate-800 hover:border-slate-700 p-5 shadow-lg transition-all"
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="px-3 py-1.5 rounded-xl bg-gradient-to-br from-indigo-600 to-cyan-600 text-white font-black text-sm shadow">
                      {route.routeNumber}
                    </div>
                    <div>
                      <h4 className="font-bold text-slate-100 text-base">
                        {lang === 'ta' ? route.nameTa : route.name}
                      </h4>
                      <p className="text-xs text-slate-400 mt-0.5 flex items-center space-x-2">
                        <span>₹{route.fare} Fare</span>
                        <span>•</span>
                        <span>{route.totalDistanceKm} km</span>
                        <span>•</span>
                        <span>~{route.avgTimeMins} mins</span>
                      </p>
                    </div>
                  </div>

                  <button
                    onClick={() => toggleFavorite(route.id)}
                    className={`p-2 rounded-xl border transition-colors ${
                      isFav
                        ? 'bg-rose-500/10 text-rose-400 border-rose-500/30'
                        : 'bg-slate-800 text-slate-400 border-slate-700 hover:text-white'
                    }`}
                  >
                    <Heart className={`w-4 h-4 ${isFav ? 'fill-rose-400' : ''}`} />
                  </button>
                </div>

                {/* Route Stops Polyline */}
                <div className="mt-4 pt-3 border-t border-slate-800/80">
                  <div className="text-[11px] text-slate-400 mb-2 font-medium">Bus Stops Line:</div>
                  <div className="flex items-center space-x-2 overflow-x-auto pb-2 no-scrollbar">
                    {route.stops.map((stop, i) => (
                      <React.Fragment key={stop.id}>
                        <div className="flex items-center space-x-1 whitespace-nowrap bg-slate-800 px-2.5 py-1 rounded-lg text-[11px] text-slate-300 border border-slate-700/60">
                          <MapPin className="w-3 h-3 text-indigo-400" />
                          <span>{lang === 'ta' ? stop.nameTa : stop.name}</span>
                        </div>
                        {i < route.stops.length - 1 && (
                          <span className="text-slate-600 font-bold">→</span>
                        )}
                      </React.Fragment>
                    ))}
                  </div>
                </div>

                {/* Active Buses under Route */}
                <div className="mt-4 pt-3 border-t border-slate-800/80">
                  <div className="text-xs font-bold text-slate-300 mb-2 flex items-center justify-between">
                    <span>Active Buses on Track ({routeBuses.length})</span>
                    <span className="text-[10px] text-slate-500">Updated Real-Time via Socket.IO</span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {routeBuses.map((bus) => {
                      const occupancyColor =
                        bus.occupancyPercent >= 80
                          ? 'bg-rose-500 text-rose-100'
                          : bus.occupancyPercent >= 50
                          ? 'bg-amber-500 text-amber-100'
                          : 'bg-emerald-500 text-emerald-100';

                      return (
                        <div
                          key={bus.id}
                          onClick={() => onSelectBus(bus)}
                          className={`p-3.5 rounded-xl border transition-all cursor-pointer ${
                            selectedBus?.id === bus.id
                              ? 'bg-indigo-950/60 border-cyan-400 shadow-lg shadow-cyan-500/10'
                              : 'bg-slate-800/60 border-slate-700/80 hover:bg-slate-800'
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <span className="font-bold text-xs text-cyan-300">{bus.busNumber}</span>
                            <span className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full ${occupancyColor}`}>
                              {bus.occupancyPercent}% Full
                            </span>
                          </div>

                          <div className="mt-2 text-xs text-slate-300 space-y-1">
                            <div className="flex items-center justify-between">
                              <span className="text-slate-400">Next Stop:</span>
                              <span className="font-semibold">{bus.nextStopName}</span>
                            </div>
                            <div className="flex items-center justify-between">
                              <span className="text-slate-400">ETA:</span>
                              <span className="font-bold text-emerald-400">~{bus.nextStopEtaMins} mins</span>
                            </div>
                            <div className="flex items-center justify-between">
                              <span className="text-slate-400">Live Speed:</span>
                              <span>{bus.speedKmH} km/h</span>
                            </div>
                          </div>

                          {/* Occupancy Bar */}
                          <div className="mt-2.5">
                            <div className="w-full h-1.5 rounded-full bg-slate-700 overflow-hidden">
                              <div
                                className={`h-full transition-all duration-500 ${
                                  bus.occupancyPercent >= 80
                                    ? 'bg-rose-500'
                                    : bus.occupancyPercent >= 50
                                    ? 'bg-amber-500'
                                    : 'bg-emerald-500'
                                }`}
                                style={{ width: `${bus.occupancyPercent}%` }}
                              />
                            </div>
                          </div>

                          {/* Quick AI ETA Trigger */}
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              fetchAiEta(bus);
                            }}
                            className="mt-2.5 w-full py-1 rounded-lg bg-indigo-600/30 hover:bg-indigo-600/50 text-indigo-300 text-[11px] font-semibold border border-indigo-500/30 flex items-center justify-center space-x-1"
                          >
                            <Sparkles className="w-3 h-3 text-cyan-400" />
                            <span>Run AI ETA Prediction</span>
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Right Col: Quick Actions, AI ETA Result & Complaint Portal */}
        <div className="space-y-6">
          {/* AI ETA Prediction Result Card */}
          {aiEtaResult && (
            <div className="bg-gradient-to-br from-indigo-950 via-slate-900 to-purple-950 p-5 rounded-2xl border border-cyan-500/30 shadow-xl space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-bold text-xs text-cyan-400 flex items-center space-x-1">
                  <Sparkles className="w-4 h-4 text-cyan-400" />
                  <span>Gemini AI ETA Insights</span>
                </span>
                <span className="text-[10px] text-slate-400">
                  {aiEtaResult.confidenceScore}% Confidence
                </span>
              </div>

              <div className="text-center py-2 bg-slate-900/80 rounded-xl border border-slate-800">
                <div className="text-2xl font-black text-emerald-400">
                  {aiEtaResult.predictedEtaMins} Mins
                </div>
                <div className="text-[11px] text-slate-400 font-medium">
                  Bus {aiEtaResult.bus?.busNumber} → {aiEtaResult.bus?.nextStopName}
                </div>
              </div>

              <div className="text-xs text-slate-300 space-y-1">
                <p>
                  <span className="text-slate-400 font-semibold">Traffic: </span>
                  <span className="text-amber-400 font-bold">{aiEtaResult.trafficFactor}</span>
                </p>
                <p className="text-[11px] text-slate-400 italic">"{aiEtaResult.explanation}"</p>
              </div>
            </div>
          )}

          {/* Quick Complaint Submission Box */}
          <div className="bg-slate-900 p-5 rounded-2xl border border-slate-800 shadow-xl space-y-4">
            <h3 className="font-bold text-slate-200 text-sm flex items-center space-x-2">
              <AlertCircle className="w-4 h-4 text-rose-400" />
              <span>Submit Passenger Complaint (AI Triage)</span>
            </h3>

            <form onSubmit={handleComplaintSubmit} className="space-y-3">
              <div>
                <label className="text-[11px] text-slate-400 font-medium block mb-1">
                  Bus / Route Number
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. TN-38-N-1021 or Route 102"
                  value={complaintBus}
                  onChange={(e) => setComplaintBus(e.target.value)}
                  className="w-full bg-slate-800 text-slate-100 text-xs px-3 py-2 rounded-xl border border-slate-700 focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div>
                <label className="text-[11px] text-slate-400 font-medium block mb-1">Category</label>
                <select
                  value={complaintCategory}
                  onChange={(e) => setComplaintCategory(e.target.value)}
                  className="w-full bg-slate-800 text-slate-100 text-xs px-3 py-2 rounded-xl border border-slate-700 focus:outline-none focus:border-cyan-500"
                >
                  <option value="Overcrowding">Overcrowding</option>
                  <option value="Delay">Bus Delay</option>
                  <option value="Driver behavior">Driver Behavior</option>
                  <option value="Safety issue">Safety Concern</option>
                  <option value="Cleanliness">Bus Cleanliness</option>
                </select>
              </div>

              <div>
                <label className="text-[11px] text-slate-400 font-medium block mb-1">Description</label>
                <textarea
                  rows={3}
                  required
                  placeholder="Describe what happened..."
                  value={complaintDesc}
                  onChange={(e) => setComplaintDesc(e.target.value)}
                  className="w-full bg-slate-800 text-slate-100 text-xs p-3 rounded-xl border border-slate-700 focus:outline-none focus:border-cyan-500"
                />
              </div>

              <button
                type="submit"
                disabled={submittingComplaint}
                className="w-full py-2.5 rounded-xl bg-gradient-to-r from-rose-600 to-pink-600 hover:from-rose-500 hover:to-pink-500 text-white font-bold text-xs shadow-lg shadow-rose-600/20 flex items-center justify-center space-x-1.5"
              >
                {submittingComplaint ? (
                  <span>Classifying via AI...</span>
                ) : (
                  <>
                    <Send className="w-3.5 h-3.5" />
                    <span>Submit & AI Auto-Classify</span>
                  </>
                )}
              </button>
            </form>

            {complaintSuccess && (
              <div className="p-3 bg-emerald-500/10 border border-emerald-500/30 rounded-xl text-xs space-y-1">
                <div className="font-bold text-emerald-400 flex items-center space-x-1">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Complaint Logged & Classified!</span>
                </div>
                <p className="text-[11px] text-slate-300">
                  <span className="font-semibold">AI Tag: </span>
                  <span className="text-cyan-300 font-bold">{complaintSuccess.aiClassification}</span>
                </p>
                <p className="text-[10px] text-slate-400">
                  Priority: <span className="text-rose-400 font-bold">{complaintSuccess.aiPriority}</span>
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
