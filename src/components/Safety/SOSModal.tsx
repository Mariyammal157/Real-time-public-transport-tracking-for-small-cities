import React, { useState, useEffect } from 'react';
import { Language, SOSAlert } from '../../types';
import { getTranslation } from '../../i18n';
import { ShieldAlert, X, MapPin, Phone, CheckCircle2, AlertTriangle, Radio } from 'lucide-react';

interface SOSModalProps {
  isOpen: boolean;
  onClose: () => void;
  lang: Language;
  onTriggerSOS: (data: { passengerName: string; passengerPhone: string; busNumber: string }) => void;
  sosAlerts: SOSAlert[];
}

export const SOSModal: React.FC<SOSModalProps> = ({
  isOpen,
  onClose,
  lang,
  onTriggerSOS,
  sosAlerts,
}) => {
  const [passengerName, setPassengerName] = useState('Ananya R.');
  const [passengerPhone, setPassengerPhone] = useState('+91 97890 12345');
  const [busNumber, setBusNumber] = useState('TN-38-N-1021');
  const [triggered, setTriggered] = useState(false);
  const [holdProgress, setHoldProgress] = useState(0);

  useEffect(() => {
    let timer: any;
    if (holdProgress > 0 && holdProgress < 100) {
      timer = setTimeout(() => setHoldProgress((p) => p + 20), 200);
    } else if (holdProgress >= 100 && !triggered) {
      setTriggered(true);
      onTriggerSOS({ passengerName, passengerPhone, busNumber });
    }
    return () => clearTimeout(timer);
  }, [holdProgress, triggered, passengerName, passengerPhone, busNumber, onTriggerSOS]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-rose-500/50 rounded-3xl max-w-lg w-full p-6 shadow-2xl relative space-y-5">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-full bg-slate-800 text-slate-400 hover:text-white"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center space-x-3">
          <div className="w-12 h-12 rounded-2xl bg-rose-600 flex items-center justify-center text-yellow-300 shadow-lg shadow-rose-600/50 animate-bounce">
            <ShieldAlert className="w-7 h-7" />
          </div>
          <div>
            <h3 className="font-black text-xl text-rose-400">
              {getTranslation(lang, 'sos.panicTitle')}
            </h3>
            <p className="text-xs text-slate-300 mt-0.5">
              {getTranslation(lang, 'sos.panicDesc')}
            </p>
          </div>
        </div>

        {/* Form Inputs */}
        <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800 space-y-3">
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="text-xs text-slate-400 block mb-1">Your Name</label>
              <input
                type="text"
                value={passengerName}
                onChange={(e) => setPassengerName(e.target.value)}
                className="w-full bg-slate-900 text-slate-100 text-xs p-2.5 rounded-xl border border-slate-700"
              />
            </div>
            <div>
              <label className="text-xs text-slate-400 block mb-1">Phone Number</label>
              <input
                type="text"
                value={passengerPhone}
                onChange={(e) => setPassengerPhone(e.target.value)}
                className="w-full bg-slate-900 text-slate-100 text-xs p-2.5 rounded-xl border border-slate-700"
              />
            </div>
          </div>

          <div>
            <label className="text-xs text-slate-400 block mb-1">Bus Plate Number</label>
            <input
              type="text"
              value={busNumber}
              onChange={(e) => setBusNumber(e.target.value)}
              className="w-full bg-slate-900 text-slate-100 text-xs p-2.5 rounded-xl border border-slate-700"
            />
          </div>
        </div>

        {/* Panic Button Trigger */}
        {!triggered ? (
          <div className="text-center space-y-3">
            <button
              onMouseDown={() => setHoldProgress(20)}
              onMouseUp={() => setHoldProgress(0)}
              onTouchStart={() => setHoldProgress(20)}
              onTouchEnd={() => setHoldProgress(0)}
              className="w-full py-5 rounded-2xl bg-gradient-to-r from-rose-600 via-pink-600 to-rose-700 hover:from-rose-500 hover:to-pink-500 text-white font-black text-sm tracking-wider shadow-2xl shadow-rose-600/50 flex flex-col items-center justify-center space-y-1 active:scale-95 transition-transform"
            >
              <div className="flex items-center space-x-2">
                <AlertTriangle className="w-5 h-5 text-yellow-300" />
                <span>PRESS & HOLD FOR EMERGENCY DISPATCH</span>
              </div>
              <span className="text-[10px] text-rose-200 font-semibold">
                Hold button down to confirm emergency alert
              </span>
            </button>

            {/* Progress Bar */}
            {holdProgress > 0 && (
              <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
                <div
                  className="bg-rose-500 h-full transition-all duration-200"
                  style={{ width: `${holdProgress}%` }}
                />
              </div>
            )}
          </div>
        ) : (
          <div className="p-5 bg-rose-950/60 border border-rose-500/50 rounded-2xl text-center space-y-3">
            <div className="w-12 h-12 rounded-full bg-emerald-500 text-white flex items-center justify-center mx-auto shadow-lg shadow-emerald-500/50">
              <CheckCircle2 className="w-7 h-7" />
            </div>
            <h4 className="font-extrabold text-white text-base">
              {getTranslation(lang, 'sos.dispatched')}
            </h4>
            <p className="text-xs text-slate-300">
              Emergency Police Dispatcher & City Transit Security have received your exact GPS coordinates and contact details.
            </p>
          </div>
        )}

        {/* Recent Live SOS Alerts List */}
        {sosAlerts.length > 0 && (
          <div className="pt-3 border-t border-slate-800 space-y-2">
            <span className="text-[11px] font-bold text-slate-400 block">Active Dispatch Requests ({sosAlerts.length})</span>
            <div className="max-h-32 overflow-y-auto space-y-2">
              {sosAlerts.map((sos) => (
                <div key={sos.id} className="p-2.5 bg-slate-950 rounded-xl border border-slate-800 text-xs flex items-center justify-between">
                  <div>
                    <div className="font-bold text-slate-200">{sos.passengerName} ({sos.busNumber})</div>
                    <div className="text-[10px] text-slate-400">{sos.address}</div>
                  </div>
                  <span className="px-2 py-0.5 bg-rose-500/20 text-rose-400 rounded text-[10px] font-bold">
                    {sos.status}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
