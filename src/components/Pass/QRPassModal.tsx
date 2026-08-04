import React, { useState, useEffect } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { DigitalPass, Language } from '../../types';
import { getTranslation } from '../../i18n';
import { QrCode, X, CheckCircle2, Ticket, Sparkles, Download, ShieldCheck } from 'lucide-react';

interface QRPassModalProps {
  isOpen: boolean;
  onClose: () => void;
  lang: Language;
}

export const QRPassModal: React.FC<QRPassModalProps> = ({ isOpen, onClose, lang }) => {
  const [passes, setPasses] = useState<DigitalPass[]>([]);
  const [selectedPassType, setSelectedPassType] = useState<'daily' | 'weekly' | 'monthly' | 'student'>('monthly');
  const [passengerName, setPassengerName] = useState('Mariyammal G.');
  const [generating, setGenerating] = useState(false);

  useEffect(() => {
    if (isOpen) {
      fetch('/api/passes')
        .then((res) => res.json())
        .then((data) => setPasses(data))
        .catch((e) => console.error(e));
    }
  }, [isOpen]);

  const handleGeneratePass = async (e: React.FormEvent) => {
    e.preventDefault();
    setGenerating(true);
    try {
      const res = await fetch('/api/passes/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          passengerName,
          passType: selectedPassType,
        }),
      });
      const data = await res.json();
      setPasses((prev) => [data, ...prev]);
    } catch (e) {
      console.error(e);
    } finally {
      setGenerating(false);
    }
  };

  if (!isOpen) return null;

  const currentPass = passes[0];

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-purple-500/30 rounded-3xl max-w-lg w-full p-6 shadow-2xl relative space-y-5 max-h-[90vh] overflow-y-auto">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-full bg-slate-800 text-slate-400 hover:text-white"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center space-x-3">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-purple-600 to-indigo-600 flex items-center justify-center text-white shadow-lg shadow-purple-500/30">
            <Ticket className="w-7 h-7" />
          </div>
          <div>
            <h3 className="font-black text-lg text-white">
              {getTranslation(lang, 'passenger.bookPass')}
            </h3>
            <p className="text-xs text-slate-400">
              Encrypted QR Pass for instant conductor validation in low-internet environments.
            </p>
          </div>
        </div>

        {/* Generate Pass Form */}
        <form onSubmit={handleGeneratePass} className="bg-slate-950 p-4 rounded-2xl border border-slate-800 space-y-3">
          <div>
            <label className="text-xs text-slate-400 block mb-1">Passenger Name</label>
            <input
              type="text"
              required
              value={passengerName}
              onChange={(e) => setPassengerName(e.target.value)}
              className="w-full bg-slate-900 text-slate-100 text-xs p-2.5 rounded-xl border border-slate-700"
            />
          </div>

          <div>
            <label className="text-xs text-slate-400 block mb-1">Pass Plan</label>
            <div className="grid grid-cols-2 gap-2">
              {[
                { type: 'daily', label: 'Daily Pass', price: '₹50' },
                { type: 'weekly', label: 'Weekly Pass', price: '₹250' },
                { type: 'monthly', label: 'Monthly Unlimited', price: '₹650' },
                { type: 'student', label: 'Student Pass', price: '₹300' },
              ].map((p) => (
                <button
                  type="button"
                  key={p.type}
                  onClick={() => setSelectedPassType(p.type as any)}
                  className={`p-2.5 rounded-xl border text-left text-xs transition-all ${
                    selectedPassType === p.type
                      ? 'bg-purple-600/30 border-purple-500 text-purple-200 font-bold'
                      : 'bg-slate-900 border-slate-800 text-slate-400'
                  }`}
                >
                  <div className="font-semibold">{p.label}</div>
                  <div className="text-cyan-400 font-extrabold mt-0.5">{p.price}</div>
                </button>
              ))}
            </div>
          </div>

          <button
            type="submit"
            disabled={generating}
            className="w-full py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs shadow-lg shadow-purple-600/30 flex items-center justify-center space-x-1.5"
          >
            <Sparkles className="w-4 h-4" />
            <span>{generating ? 'Generating Pass...' : 'Issue Digital Bus Pass'}</span>
          </button>
        </form>

        {/* Display Current Generated Pass Card */}
        {currentPass && (
          <div className="bg-gradient-to-br from-purple-950 via-slate-900 to-indigo-950 p-6 rounded-2xl border border-purple-500/40 shadow-2xl text-center space-y-4">
            <div className="flex items-center justify-between text-xs text-slate-300 border-b border-purple-500/20 pb-3">
              <span className="font-extrabold text-purple-300 uppercase tracking-wide">
                {currentPass.passType} BUS PASS
              </span>
              <span className="flex items-center space-x-1 text-emerald-400 font-bold">
                <ShieldCheck className="w-4 h-4" />
                <span>Active</span>
              </span>
            </div>

            {/* QR Code SVG */}
            <div className="bg-white p-4 rounded-2xl inline-block shadow-inner my-2">
              <QRCodeSVG value={currentPass.qrCodeData} size={150} />
            </div>

            <div className="text-xs text-slate-300 space-y-1">
              <p className="font-bold text-white text-sm">{currentPass.passengerName}</p>
              <p className="text-slate-400">Valid Until: <span className="text-cyan-300 font-mono font-bold">{currentPass.validUntil}</span></p>
              <p className="text-[10px] text-slate-500 font-mono break-all mt-1">{currentPass.qrCodeData}</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
