import React from 'react';
import { Bell, ShieldAlert, AlertTriangle, CheckCircle2, Bus, Sparkles, X } from 'lucide-react';
import { SOSAlert, Complaint } from '../../types';

interface NotificationsDropdownProps {
  isOpen: boolean;
  onClose: () => void;
  sosAlerts: SOSAlert[];
  complaints: Complaint[];
  onOpenSOS: () => void;
  onOpenComplaints: () => void;
}

export const NotificationsDropdown: React.FC<NotificationsDropdownProps> = ({
  isOpen,
  onClose,
  sosAlerts,
  complaints,
  onOpenSOS,
  onOpenComplaints,
}) => {
  if (!isOpen) return null;

  const activeSOS = sosAlerts.filter((s) => s.status === 'active');
  const recentComplaints = complaints.slice(0, 3);

  return (
    <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl z-50 text-slate-100 overflow-hidden backdrop-blur-xl animate-fadeIn">
      {/* Header */}
      <div className="px-4 py-3 bg-slate-950/80 border-b border-slate-800 flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <Bell className="w-4 h-4 text-cyan-400" />
          <h4 className="text-xs font-bold tracking-tight">System Alerts & Notifications</h4>
        </div>
        <button onClick={onClose} className="text-slate-400 hover:text-white p-1">
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="p-3 space-y-3 max-h-96 overflow-y-auto custom-scrollbar text-xs">
        {/* Active Emergency SOS Alerts */}
        {activeSOS.length > 0 ? (
          <div className="p-3 rounded-xl bg-rose-950/40 border border-rose-500/50 text-rose-200 space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-extrabold text-rose-400 flex items-center space-x-1.5">
                <ShieldAlert className="w-4 h-4 animate-bounce text-yellow-300" />
                <span>ACTIVE SOS PANIC BROADCAST ({activeSOS.length})</span>
              </span>
              <span className="w-2 h-2 rounded-full bg-rose-500 animate-ping" />
            </div>
            {activeSOS.map((sos) => (
              <div key={sos.id} className="bg-rose-900/40 p-2 rounded-lg border border-rose-800 text-[11px]">
                <div className="font-bold">{sos.passengerName} (Bus {sos.busNumber || 'Fleet'})</div>
                <div className="text-rose-300 text-[10px] mt-0.5">{sos.address || 'Live Location Beacon Dispatched'}</div>
              </div>
            ))}
            <button
              onClick={() => {
                onOpenSOS();
                onClose();
              }}
              className="w-full mt-1 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white font-bold text-[11px] text-center"
            >
              Open Safety Dispatch Center
            </button>
          </div>
        ) : (
          <div className="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 flex items-center space-x-2 text-[11px]">
            <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
            <span>All Women Safety Corridors Nominal. Zero active SOS.</span>
          </div>
        )}

        {/* AI Traffic & Delay Predictions Notification */}
        <div className="p-2.5 rounded-xl bg-slate-950 border border-slate-800 space-y-1">
          <div className="flex items-center justify-between font-bold text-slate-200">
            <span className="flex items-center space-x-1.5">
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              <span>AI Congestion Prediction</span>
            </span>
            <span className="text-[10px] text-slate-500">2m ago</span>
          </div>
          <p className="text-[11px] text-slate-400">
            Heavy traffic detected near Town Hall Corridor. Route 12B ETA updated by +6 mins.
          </p>
        </div>

        {/* Recent Complaints Triage */}
        {recentComplaints.length > 0 && (
          <div className="space-y-1.5">
            <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
              Recent Complaints (AI Triaged)
            </div>
            {recentComplaints.map((c) => (
              <div key={c.id} className="p-2 rounded-xl bg-slate-950 border border-slate-800 text-[11px] space-y-0.5">
                <div className="flex items-center justify-between font-semibold text-slate-200">
                  <span>{c.category} ({c.busNumber || 'Fleet'})</span>
                  <span className={`px-1.5 py-0.2 rounded text-[9px] font-bold ${
                    c.aiPriority === 'High' ? 'bg-rose-500/20 text-rose-400' : 'bg-amber-500/20 text-amber-400'
                  }`}>
                    {c.aiPriority || 'Medium'}
                  </span>
                </div>
                <p className="text-slate-400 truncate">{c.description}</p>
              </div>
            ))}
            <button
              onClick={() => {
                onOpenComplaints();
                onClose();
              }}
              className="w-full text-center text-cyan-400 hover:underline text-[11px] pt-1"
            >
              View All Complaints & Triage
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
