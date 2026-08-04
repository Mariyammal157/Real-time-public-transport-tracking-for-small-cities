import React from 'react';
import { ShieldAlert, Radio } from 'lucide-react';

interface FloatingSOSButtonProps {
  onOpenSOSModal: () => void;
  activeSOSCount?: number;
}

export const FloatingSOSButton: React.FC<FloatingSOSButtonProps> = ({
  onOpenSOSModal,
  activeSOSCount = 0,
}) => {
  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end space-y-2">
      {/* Active Emergency Pulse Alert Tag */}
      {activeSOSCount > 0 && (
        <div className="bg-rose-600 text-white text-[11px] font-extrabold px-3 py-1 rounded-full shadow-lg border border-yellow-300 flex items-center space-x-1.5 animate-bounce">
          <Radio className="w-3.5 h-3.5 text-yellow-300" />
          <span>{activeSOSCount} SOS ALARM ACTIVE</span>
        </div>
      )}

      {/* Main Floating Action Button */}
      <button
        onClick={onOpenSOSModal}
        className="group relative flex items-center space-x-2.5 bg-gradient-to-r from-rose-600 via-pink-600 to-rose-700 hover:from-rose-500 hover:to-pink-500 text-white px-5 py-3.5 rounded-full font-black text-xs shadow-[0_0_30px_rgba(244,63,94,0.6)] transition-all duration-300 hover:scale-105 active:scale-95 border-2 border-yellow-300/80"
        title="Women Safety Emergency SOS Panic Dispatch"
      >
        <div className="relative">
          <ShieldAlert className="w-5 h-5 text-yellow-300 animate-bounce" />
          <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-yellow-400 rounded-full animate-ping" />
        </div>

        <span className="tracking-wider uppercase text-xs font-black drop-shadow">
          WOMEN SAFETY SOS
        </span>

        {activeSOSCount > 0 && (
          <span className="bg-yellow-400 text-slate-950 text-[10px] w-5 h-5 rounded-full flex items-center justify-center font-black shadow-inner">
            {activeSOSCount}
          </span>
        )}
      </button>
    </div>
  );
};
