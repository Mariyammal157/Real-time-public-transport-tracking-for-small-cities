import React from 'react';
import { Language, SOSAlert, Bus } from '../../types';
import { ShieldAlert, PhoneCall, MapPin, Radio, AlertOctagon, Heart, CheckCircle2, Bell, ShieldCheck } from 'lucide-react';

interface WomenSafetyViewProps {
  sosAlerts: SOSAlert[];
  buses: Bus[];
  lang: Language;
  onOpenSOSModal: () => void;
}

export const WomenSafetyView: React.FC<WomenSafetyViewProps> = ({
  sosAlerts,
  buses,
  lang,
  onOpenSOSModal,
}) => {
  const activeSOS = sosAlerts.filter((s) => s.status === 'active');
  const resolvedSOS = sosAlerts.filter((s) => s.status === 'resolved' || s.status === 'dispatched');

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-rose-950 via-slate-900 to-pink-950 p-6 rounded-2xl border border-rose-500/30 shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-rose-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 relative z-10">
          <div>
            <div className="flex items-center space-x-2">
              <ShieldAlert className="w-6 h-6 text-rose-400 animate-bounce" />
              <h2 className="text-xl sm:text-2xl font-black text-white">
                Women Safety & Emergency SOS Corridor
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-slate-300 mt-1 max-w-2xl">
              24/7 Smart City Emergency Panic Dispatch System. One-tap instant GPS location broadcast to Women Police Squads, Bus Control Room, and Emergency Contacts.
            </p>
          </div>

          <button
            onClick={onOpenSOSModal}
            className="px-6 py-3 rounded-xl bg-gradient-to-r from-rose-600 to-pink-600 hover:from-rose-500 hover:to-pink-500 text-white font-black text-xs shadow-xl shadow-rose-600/40 flex items-center space-x-2 transition-transform active:scale-95"
          >
            <ShieldAlert className="w-5 h-5 text-yellow-300 animate-pulse" />
            <span>TRIGGER WOMEN SAFETY SOS PANIC</span>
          </button>
        </div>
      </div>

      {/* Safety Status & Dispatch Console */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Active Emergency Broadcasts */}
        <div className="lg:col-span-2 space-y-4">
          <div className="bg-slate-900 p-5 rounded-2xl border border-slate-800 shadow-xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-slate-200 text-sm flex items-center space-x-2">
                <Radio className="w-4 h-4 text-rose-400" />
                <span>Live Emergency SOS Dispatch Log ({sosAlerts.length})</span>
              </h3>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-300 font-bold border border-rose-500/30">
                {activeSOS.length} Active Panic Alarms
              </span>
            </div>

            {sosAlerts.length === 0 ? (
              <div className="p-8 text-center bg-slate-950 rounded-xl border border-slate-800 space-y-2">
                <ShieldCheck className="w-10 h-10 text-emerald-400 mx-auto" />
                <h4 className="font-bold text-slate-200 text-sm">All Transit Corridors Safe</h4>
                <p className="text-xs text-slate-400">Zero active SOS panic broadcasts reported across the city transit fleet.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {sosAlerts.map((sos) => (
                  <div
                    key={sos.id}
                    className={`p-4 rounded-xl border space-y-2 transition-all ${
                      sos.status === 'active'
                        ? 'bg-rose-950/40 border-rose-500/60 text-rose-100 shadow-lg shadow-rose-600/10'
                        : 'bg-slate-950 border-slate-800 text-slate-300'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <AlertOctagon className={`w-4 h-4 ${sos.status === 'active' ? 'text-rose-400 animate-pulse' : 'text-slate-500'}`} />
                        <span className="font-bold text-sm">{sos.passengerName}</span>
                        <span className="text-xs text-slate-400">({sos.passengerPhone})</span>
                      </div>

                      <span className={`px-2 py-0.5 rounded text-[10px] font-extrabold uppercase ${
                        sos.status === 'active'
                          ? 'bg-rose-600 text-white animate-pulse'
                          : 'bg-emerald-500/20 text-emerald-400'
                      }`}>
                        {sos.status}
                      </span>
                    </div>

                    <div className="text-xs text-slate-300 flex flex-wrap gap-x-4 gap-y-1">
                      <span>Bus Number: <strong className="text-cyan-300">{sos.busNumber || 'Fleet Vehicle'}</strong></span>
                      <span>Location: <strong className="text-slate-200">{sos.address || `${sos.lat.toFixed(4)}, ${sos.lng.toFixed(4)}`}</strong></span>
                      <span>Time: <strong className="text-slate-400">{sos.timestamp}</strong></span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Safe Transit Guidelines & Helpline */}
        <div className="space-y-6">
          <div className="bg-slate-900 p-5 rounded-2xl border border-slate-800 shadow-xl space-y-4">
            <h3 className="font-bold text-slate-200 text-sm flex items-center space-x-2">
              <PhoneCall className="w-4 h-4 text-emerald-400" />
              <span>Direct Emergency Helpline Helplines</span>
            </h3>

            <div className="space-y-2.5 text-xs">
              <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between">
                <div>
                  <div className="font-bold text-slate-200">Women Helpline Toll-Free</div>
                  <div className="text-[10px] text-slate-400">24/7 Police Response</div>
                </div>
                <a href="tel:1091" className="px-3 py-1 rounded-lg bg-emerald-600 text-white font-bold text-xs">
                  1091
                </a>
              </div>

              <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between">
                <div>
                  <div className="font-bold text-slate-200">National Emergency Control</div>
                  <div className="text-[10px] text-slate-400">Police & Ambulance</div>
                </div>
                <a href="tel:112" className="px-3 py-1 rounded-lg bg-cyan-600 text-white font-bold text-xs">
                  112
                </a>
              </div>

              <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between">
                <div>
                  <div className="font-bold text-slate-200">Smart Transit Security Dispatch</div>
                  <div className="text-[10px] text-slate-400">Control Center Direct Line</div>
                </div>
                <a href="tel:18004251000" className="px-3 py-1 rounded-lg bg-indigo-600 text-white font-bold text-xs">
                  1800-425-1000
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
