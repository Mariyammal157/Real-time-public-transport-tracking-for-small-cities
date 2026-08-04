import React, { useState } from 'react';
import { Bus, Driver, Language } from '../../types';
import { getTranslation } from '../../i18n';
import { Play, Square, Users, AlertTriangle, Navigation, MapPin, CheckCircle, ShieldAlert, Radio } from 'lucide-react';

interface DriverViewProps {
  buses: Bus[];
  drivers: Driver[];
  lang: Language;
  onUpdateOccupancy: (busId: string, currentPassengers: number) => void;
  onUpdateLocation: (busId: string, lat: number, lng: number) => void;
}

export const DriverView: React.FC<DriverViewProps> = ({
  buses,
  drivers,
  lang,
  onUpdateOccupancy,
  onUpdateLocation,
}) => {
  const [selectedDriverId, setSelectedDriverId] = useState(drivers[0]?.id || 'd1');
  const [selectedBusId, setSelectedBusId] = useState(buses[0]?.id || 'b101');

  const selectedDriver = drivers.find((d) => d.id === selectedDriverId) || drivers[0];
  const selectedBus = buses.find((b) => b.id === selectedBusId) || buses[0];

  const [tripActive, setTripActive] = useState(true);
  const [passengersCount, setPassengersCount] = useState(selectedBus?.currentPassengers || 35);
  const [breakdownReported, setBreakdownReported] = useState(false);
  const [gpsSimulating, setGpsSimulating] = useState(true);

  const handlePassengerChange = (delta: number) => {
    const updated = Math.max(0, Math.min(selectedBus?.capacity || 60, passengersCount + delta));
    setPassengersCount(updated);
    if (selectedBus) {
      onUpdateOccupancy(selectedBus.id, updated);
    }
  };

  const handleReportBreakdown = () => {
    setBreakdownReported(true);
    // Notify server
    fetch(`/api/buses/${selectedBus.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: 'breakdown' }),
    });
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 p-6 rounded-2xl border border-indigo-500/20 shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-black text-white flex items-center space-x-2">
            <Radio className="w-5 h-5 text-emerald-400 animate-pulse" />
            <span>{getTranslation(lang, 'driver.tripControl')}</span>
          </h2>
          <p className="text-xs text-slate-300 mt-1">
            Broadcast live GPS position, manage passenger count in real-time, and dispatch breakdown/emergency alerts.
          </p>
        </div>

        {/* Driver Selection */}
        <div className="bg-slate-800 p-2 rounded-xl border border-slate-700 flex items-center space-x-2">
          <label className="text-xs text-slate-400 font-semibold">Active Driver:</label>
          <select
            value={selectedDriverId}
            onChange={(e) => setSelectedDriverId(e.target.value)}
            className="bg-slate-900 text-slate-100 text-xs px-3 py-1.5 rounded-lg border border-slate-700 focus:outline-none"
          >
            {drivers.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name} ({d.licenseNumber})
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Left Column: Active Trip Controls */}
        <div className="bg-slate-900 p-6 rounded-2xl border border-slate-800 shadow-xl space-y-6">
          <div className="flex items-center justify-between border-b border-slate-800 pb-4">
            <div>
              <span className="text-xs text-slate-400 block font-medium">Assigned Vehicle</span>
              <select
                value={selectedBusId}
                onChange={(e) => {
                  setSelectedBusId(e.target.value);
                  const newB = buses.find((b) => b.id === e.target.value);
                  if (newB) setPassengersCount(newB.currentPassengers);
                }}
                className="bg-slate-800 text-cyan-300 font-bold text-sm px-3 py-1.5 rounded-xl border border-slate-700 mt-1 focus:outline-none"
              >
                {buses.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.busNumber} ({b.routeName})
                  </option>
                ))}
              </select>
            </div>

            <div className="text-right">
              <span className="text-xs text-slate-400 block font-medium">Status</span>
              <span
                className={`inline-block px-2.5 py-1 rounded-full text-xs font-extrabold mt-1 ${
                  tripActive
                    ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                    : 'bg-slate-800 text-slate-400'
                }`}
              >
                {tripActive ? 'ON TRIP' : 'IDLE'}
              </span>
            </div>
          </div>

          {/* Start / End Trip Buttons */}
          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={() => setTripActive(true)}
              disabled={tripActive}
              className={`py-3 rounded-xl font-bold text-xs flex items-center justify-center space-x-2 transition-all ${
                tripActive
                  ? 'bg-slate-800 text-slate-600 cursor-not-allowed'
                  : 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-lg shadow-emerald-600/30'
              }`}
            >
              <Play className="w-4 h-4 fill-white" />
              <span>{getTranslation(lang, 'driver.startTrip')}</span>
            </button>

            <button
              onClick={() => setTripActive(false)}
              disabled={!tripActive}
              className={`py-3 rounded-xl font-bold text-xs flex items-center justify-center space-x-2 transition-all ${
                !tripActive
                  ? 'bg-slate-800 text-slate-600 cursor-not-allowed'
                  : 'bg-rose-600 hover:bg-rose-500 text-white shadow-lg shadow-rose-600/30'
              }`}
            >
              <Square className="w-4 h-4 fill-white" />
              <span>{getTranslation(lang, 'driver.endTrip')}</span>
            </button>
          </div>

          {/* Passenger Count Adjuster */}
          <div className="bg-slate-800/80 p-5 rounded-xl border border-slate-700/80 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-200 flex items-center space-x-1.5">
                <Users className="w-4 h-4 text-cyan-400" />
                <span>{getTranslation(lang, 'driver.updateOccupancy')}</span>
              </span>
              <span className="text-xs font-extrabold text-cyan-300">
                {passengersCount} / {selectedBus?.capacity || 60} Seats
              </span>
            </div>

            <div className="flex items-center justify-center space-x-4 py-2">
              <button
                onClick={() => handlePassengerChange(-5)}
                className="w-12 h-12 rounded-xl bg-slate-700 hover:bg-slate-600 text-white font-extrabold text-lg flex items-center justify-center shadow"
              >
                -5
              </button>

              <button
                onClick={() => handlePassengerChange(-1)}
                className="w-12 h-12 rounded-xl bg-slate-700 hover:bg-slate-600 text-white font-extrabold text-lg flex items-center justify-center shadow"
              >
                -1
              </button>

              <div className="text-3xl font-black text-white px-4">
                {passengersCount}
              </div>

              <button
                onClick={() => handlePassengerChange(+1)}
                className="w-12 h-12 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-extrabold text-lg flex items-center justify-center shadow"
              >
                +1
              </button>

              <button
                onClick={() => handlePassengerChange(+5)}
                className="w-12 h-12 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-extrabold text-lg flex items-center justify-center shadow"
              >
                +5
              </button>
            </div>

            <div className="w-full bg-slate-700 h-2 rounded-full overflow-hidden">
              <div
                className="bg-cyan-400 h-full transition-all duration-300"
                style={{ width: `${Math.round((passengersCount / (selectedBus?.capacity || 60)) * 100)}%` }}
              />
            </div>
          </div>
        </div>

        {/* Right Column: Live Location Broadcasting & Emergency Alerts */}
        <div className="bg-slate-900 p-6 rounded-2xl border border-slate-800 shadow-xl space-y-6">
          <div className="space-y-3">
            <h3 className="font-bold text-slate-200 text-sm flex items-center space-x-2">
              <Navigation className="w-4 h-4 text-emerald-400" />
              <span>{getTranslation(lang, 'driver.currentLocation')}</span>
            </h3>

            <div className="bg-slate-800/80 p-4 rounded-xl border border-slate-700 space-y-2 text-xs text-slate-300">
              <div className="flex items-center justify-between">
                <span className="text-slate-400">Current Coordinates:</span>
                <span className="font-mono text-cyan-300">
                  {selectedBus?.currentLat.toFixed(4)}, {selectedBus?.currentLng.toFixed(4)}
                </span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-slate-400">Current Speed:</span>
                <span className="font-semibold">{selectedBus?.speedKmH} km/h</span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-slate-400">Next Scheduled Stop:</span>
                <span className="font-bold text-emerald-400">{selectedBus?.nextStopName}</span>
              </div>
            </div>
          </div>

          {/* Vehicle Breakdown Reporting Button */}
          <div className="pt-4 border-t border-slate-800 space-y-3">
            <h3 className="font-bold text-slate-200 text-sm flex items-center space-x-2">
              <AlertTriangle className="w-4 h-4 text-rose-400" />
              <span>{getTranslation(lang, 'driver.reportBreakdown')}</span>
            </h3>

            {breakdownReported ? (
              <div className="p-4 bg-rose-500/10 border border-rose-500/30 rounded-xl text-xs space-y-1">
                <div className="font-bold text-rose-400 flex items-center space-x-1">
                  <ShieldAlert className="w-4 h-4" />
                  <span>Breakdown Reported to Dispatch!</span>
                </div>
                <p className="text-slate-300">
                  Replacement vehicle requested for passengers on {selectedBus?.routeName}.
                </p>
              </div>
            ) : (
              <button
                onClick={handleReportBreakdown}
                className="w-full py-3 rounded-xl bg-rose-600/20 hover:bg-rose-600/30 text-rose-300 font-bold text-xs border border-rose-500/30 flex items-center justify-center space-x-2 transition-all"
              >
                <AlertTriangle className="w-4 h-4 text-rose-400" />
                <span>Report Breakdown / Emergency Delay</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
