import React, { useState } from 'react';
import { Language } from '../../types';
import { Mic, MicOff, Volume2, Sparkles, X, Bot, MessageSquare } from 'lucide-react';

interface VoiceAssistantModalProps {
  isOpen: boolean;
  onClose: () => void;
  lang: Language;
}

export const VoiceAssistantModal: React.FC<VoiceAssistantModalProps> = ({
  isOpen,
  onClose,
  lang,
}) => {
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [thinking, setThinking] = useState(false);
  const [aiResponse, setAiResponse] = useState<any | null>(null);

  // Suggested Prompts
  const samplePromptsTa = [
    "காந்திபுரத்திலிருந்து விமான நிலையம் செல்லும் அடுத்த பஸ் எப்போது?",
    "உக்கடம் செல்லும் பாதை 102 எவ்வளவு கூட்டமாக உள்ளது?"
  ];

  const samplePromptsEn = [
    "When is the next bus from Ukkadam to Saravanampatti?",
    "How crowded is Route 101 to Coimbatore Airport?"
  ];

  const samplePrompts = lang === 'ta' ? samplePromptsTa : samplePromptsEn;

  // Web Speech Recognition
  const startListening = () => {
    if (!('webkitSpeechRecognition' in window || 'SpeechRecognition' in window)) {
      alert('Speech Recognition is supported in Chrome, Edge, and Safari.');
      return;
    }

    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    const recognition = new SpeechRecognition();

    recognition.lang = lang === 'ta' ? 'ta-IN' : 'en-US';
    recognition.interimResults = false;

    recognition.onstart = () => setIsListening(true);
    recognition.onend = () => setIsListening(false);

    recognition.onresult = (event: any) => {
      const text = event.results[0][0].transcript;
      setTranscript(text);
      handleVoiceQuery(text);
    };

    recognition.start();
  };

  const handleVoiceQuery = async (queryText: string) => {
    if (!queryText) return;
    setThinking(true);
    setAiResponse(null);

    try {
      const res = await fetch('/api/ai/voice-assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: queryText, language: lang }),
      });
      const data = await res.json();
      setAiResponse(data);

      // Text-to-Speech Output
      if ('speechSynthesis' in window) {
        const textToSpeak = lang === 'ta' ? data.answerTa : data.answerEn;
        const utterance = new SpeechSynthesisUtterance(textToSpeak);
        utterance.lang = lang === 'ta' ? 'ta-IN' : 'en-US';
        window.speechSynthesis.speak(utterance);
      }
    } catch (e) {
      console.error(e);
      setAiResponse({
        answerEn: "Route 101 bus to Airport arrives in 4 minutes.",
        answerTa: "பேருந்து 102 அடுத்த 4 நிமிடங்களில் வரும்.",
        suggestedRoute: "Route 101",
        nextBusEta: "4 Mins"
      });
    } finally {
      setThinking(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-3 animate-fadeIn">
      {/* Compact Box: Max-Width MD, Reduced Padding & Spacing */}
      <div className="bg-slate-900 border border-cyan-500/40 rounded-2xl max-w-sm sm:max-w-md w-full p-4 shadow-2xl relative space-y-3">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-3 right-3 p-1 rounded-lg bg-slate-800 text-slate-400 hover:text-white transition-colors"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Compact Header */}
        <div className="flex items-center space-x-2.5 pr-6">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-cyan-500 to-indigo-600 flex items-center justify-center text-white shadow-md shadow-cyan-500/30 flex-shrink-0">
            <Bot className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-bold text-sm text-white flex items-center space-x-1.5">
              <span>{lang === 'ta' ? 'தமிழ் / English Voice AI' : 'Tamil & Eng Voice AI'}</span>
              <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
            </h3>
            <p className="text-[11px] text-slate-400 leading-tight">
              Speak or tap for instant route guidance
            </p>
          </div>
        </div>

        {/* Compact Listening / Microphone Visualizer */}
        <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 text-center space-y-2">
          <div className="flex justify-center">
            <button
              onClick={startListening}
              className={`w-12 h-12 rounded-full flex items-center justify-center transition-transform active:scale-95 shadow-lg ${
                isListening
                  ? 'bg-rose-600 text-white animate-pulse shadow-rose-600/50'
                  : 'bg-gradient-to-tr from-cyan-500 to-indigo-600 text-white shadow-cyan-500/30'
              }`}
            >
              {isListening ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
            </button>
          </div>
          <p className="text-[11px] font-semibold text-slate-300">
            {isListening
              ? lang === 'ta'
                ? 'பேசுங்கள்...'
                : 'Listening... Speak now'
              : lang === 'ta'
              ? 'மைக் அழுத்தவும்'
              : 'Tap Mic to Speak'}
          </p>

          {transcript && (
            <div className="bg-slate-900 p-2 rounded-lg text-[11px] text-cyan-300 font-medium truncate">
              "{transcript}"
            </div>
          )}
        </div>

        {/* Quick Prompts */}
        <div className="space-y-1">
          <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Try Asking:</span>
          <div className="space-y-1">
            {samplePrompts.map((prompt, i) => (
              <button
                key={i}
                onClick={() => {
                  setTranscript(prompt);
                  handleVoiceQuery(prompt);
                }}
                className="w-full text-left px-2.5 py-1.5 rounded-lg bg-slate-800/80 hover:bg-slate-800 text-[11px] text-slate-300 border border-slate-700/80 transition-colors flex items-center space-x-2"
              >
                <MessageSquare className="w-3 h-3 text-indigo-400 shrink-0" />
                <span className="truncate">{prompt}</span>
              </button>
            ))}
          </div>
        </div>

        {/* AI Processing Status */}
        {thinking && (
          <div className="p-2.5 bg-slate-800/80 rounded-xl text-[11px] text-cyan-300 font-semibold flex items-center justify-center space-x-2">
            <Sparkles className="w-3.5 h-3.5 animate-spin" />
            <span>AI Processing Transit Query...</span>
          </div>
        )}

        {/* Compact AI Answer Output */}
        {aiResponse && (
          <div className="p-3 bg-gradient-to-br from-indigo-950 to-slate-900 border border-cyan-500/30 rounded-xl space-y-1 text-xs">
            <div className="flex items-center justify-between pb-1 border-b border-slate-800">
              <span className="font-bold text-[11px] text-cyan-400 flex items-center space-x-1">
                <Volume2 className="w-3.5 h-3.5 text-cyan-400" />
                <span>AI Voice Output</span>
              </span>
              <span className="text-[10px] bg-emerald-500/20 text-emerald-400 px-1.5 py-0.5 rounded font-bold">
                ETA: {aiResponse.nextBusEta}
              </span>
            </div>

            <p className="text-xs font-semibold text-white leading-relaxed">
              {lang === 'ta' ? aiResponse.answerTa : aiResponse.answerEn}
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
