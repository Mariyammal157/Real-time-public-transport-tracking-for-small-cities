import React from 'react';
import { SOSAlert, Complaint, Language } from '../../types';
import { Bell, ShieldAlert, Sparkles, CheckCircle2, MessageSquareWarning, Info } from 'lucide-react';

interface NotificationsViewProps {
  sosAlerts: SOSAlert[];
  complaints: Complaint[];
  lang: Language;
}

export const NotificationsView: React.FC<NotificationsViewProps> = ({ sosAlerts, complaints, lang }) => {
  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div className="bg-slate-900 p-6 rounded-2xl border border-slate-800 shadow-xl flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-xl bg-indigo-600/20 text-indigo-400 border border-indigo-500/30 flex items-center justify-center">
            <Bell className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-100">Live System & Security Notifications Feed</h2>
            <p className="text-xs text-slate-400">Real-time alerts broadcast from Smart City Transit Dispatch & Gemini AI Engine.</p>
          </div>
        </div>
      </div>

      <div className="space-y-3">
        {/* Women Safety Emergency Notifications */}
        {sosAlerts.map((sos) => (
          <div key={sos.id} className="p-4 rounded-2xl bg-rose-950/40 border border-rose-500/50 text-rose-100 flex items-start space-x-3 shadow-lg">
            <ShieldAlert className="w-5 h-5 text-rose-400 flex-shrink-0 mt-0.5 animate-bounce" />
            <div className="flex-1 text-xs space-y-1">
              <div className="flex items-center justify-between font-bold text-rose-300">
                <span>EMERGENCY SOS: {sos.passengerName}</span>
                <span className="text-[10px] text-slate-400">{sos.timestamp}</span>
              </div>
              <p className="text-rose-200">Bus {sos.busNumber || 'Fleet'} • {sos.address || 'Live Location'}</p>
            </div>
          </div>
        ))}

        {/* AI Congestion Prediction Feed */}
        <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 flex items-start space-x-3 shadow-lg">
          <Sparkles className="w-5 h-5 text-amber-400 flex-shrink-0 mt-0.5" />
          <div className="flex-1 text-xs space-y-1">
            <div className="flex items-center justify-between font-bold text-slate-200">
              <span>AI Congestion & Schedule Tuning Alert</span>
              <span className="text-[10px] text-slate-500">Just Now</span>
            </div>
            <p className="text-slate-300">
              Corridor 12B experiencing +15% commuter volume. Reserve buses dispatched to minimize passenger queue times.
            </p>
          </div>
        </div>

        {/* Complaints Notifications */}
        {complaints.map((c) => (
          <div key={c.id} className="p-4 rounded-2xl bg-slate-900 border border-slate-800 flex items-start space-x-3 shadow-lg">
            <MessageSquareWarning className="w-5 h-5 text-indigo-400 flex-shrink-0 mt-0.5" />
            <div className="flex-1 text-xs space-y-1">
              <div className="flex items-center justify-between font-bold text-slate-200">
                <span>Complaint Logged: {c.category}</span>
                <span className="text-[10px] text-slate-500">{c.createdAt}</span>
              </div>
              <p className="text-slate-400">{c.description}</p>
              {c.aiClassification && (
                <div className="text-[10px] text-cyan-400 font-semibold pt-1">
                  AI Triage: {c.aiClassification} ({c.aiPriority} Priority)
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
