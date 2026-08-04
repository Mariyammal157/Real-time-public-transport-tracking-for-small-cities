import React from 'react';
import { Language, UserRole } from '../../types';
import { UserProfile } from '../Auth/LoginModal';
import { 
  Settings, Sun, Moon, Globe, Wifi, WifiOff, ShieldCheck, UserCheck, Key, Database, Sparkles, LogOut, CheckCircle2 
} from 'lucide-react';

interface SettingsViewProps {
  darkMode: boolean;
  onToggleDarkMode: () => void;
  lang: Language;
  onLangChange: (lang: Language) => void;
  offlineMode: boolean;
  onToggleOfflineMode: () => void;
  currentUser: UserProfile;
  onOpenLoginModal: () => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  darkMode,
  onToggleDarkMode,
  lang,
  onLangChange,
  offlineMode,
  onToggleOfflineMode,
  currentUser,
  onOpenLoginModal,
}) => {
  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Banner */}
      <div className="bg-slate-900 p-6 rounded-2xl border border-slate-800 shadow-xl flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="w-12 h-12 rounded-2xl bg-indigo-600/20 border border-indigo-500/30 text-indigo-400 flex items-center justify-center">
            <Settings className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-100">System Settings & User Preferences</h2>
            <p className="text-xs text-slate-400">Configure theme, language, offline mode, and role access settings.</p>
          </div>
        </div>

        <button
          onClick={onOpenLoginModal}
          className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 flex items-center space-x-2"
        >
          <UserCheck className="w-4 h-4 text-cyan-400" />
          <span>Switch User Role</span>
        </button>
      </div>

      {/* Settings Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Profile Card */}
        <div className="bg-slate-900 p-5 rounded-2xl border border-slate-800 shadow-lg space-y-4">
          <h3 className="font-bold text-slate-200 text-sm border-b border-slate-800 pb-2">
            Active Account Identity
          </h3>

          <div className="flex items-center space-x-4">
            <img
              src={currentUser.avatarUrl}
              alt={currentUser.name}
              className="w-14 h-14 rounded-2xl object-cover border-2 border-cyan-500/50 shadow-md"
            />
            <div>
              <div className="font-extrabold text-slate-100 text-base">{currentUser.name}</div>
              <div className="text-xs text-slate-400">{currentUser.email}</div>
              <span className="inline-block mt-1.5 px-2 py-0.5 rounded text-[10px] font-bold bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                {currentUser.badgeTitle || currentUser.role.toUpperCase()}
              </span>
            </div>
          </div>
        </div>

        {/* Display & Theme */}
        <div className="bg-slate-900 p-5 rounded-2xl border border-slate-800 shadow-lg space-y-4">
          <h3 className="font-bold text-slate-200 text-sm border-b border-slate-800 pb-2">
            Appearance & Language
          </h3>

          <div className="space-y-3 text-xs">
            {/* Dark/Light mode */}
            <div className="flex items-center justify-between p-3 bg-slate-950 rounded-xl border border-slate-800">
              <div className="flex items-center space-x-2.5">
                {darkMode ? <Moon className="w-4 h-4 text-indigo-400" /> : <Sun className="w-4 h-4 text-yellow-400" />}
                <div>
                  <div className="font-bold text-slate-200">Theme Mode</div>
                  <div className="text-[10px] text-slate-400">{darkMode ? 'Dark Slate Glassmorphism' : 'Clean Light Mode'}</div>
                </div>
              </div>
              <button
                onClick={onToggleDarkMode}
                className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold border border-slate-700"
              >
                {darkMode ? 'Light' : 'Dark'} Mode
              </button>
            </div>

            {/* Language */}
            <div className="flex items-center justify-between p-3 bg-slate-950 rounded-xl border border-slate-800">
              <div className="flex items-center space-x-2.5">
                <Globe className="w-4 h-4 text-cyan-400" />
                <div>
                  <div className="font-bold text-slate-200">Interface Language</div>
                  <div className="text-[10px] text-slate-400">{lang === 'en' ? 'English (US)' : 'தமிழ் (Tamil)'}</div>
                </div>
              </div>
              <button
                onClick={() => onLangChange(lang === 'en' ? 'ta' : 'en')}
                className="px-3 py-1.5 rounded-lg bg-cyan-600/20 text-cyan-300 font-semibold border border-cyan-500/30"
              >
                {lang === 'en' ? 'தமிழ்' : 'English'}
              </button>
            </div>

            {/* Offline Low Net */}
            <div className="flex items-center justify-between p-3 bg-slate-950 rounded-xl border border-slate-800">
              <div className="flex items-center space-x-2.5">
                {offlineMode ? <WifiOff className="w-4 h-4 text-amber-400" /> : <Wifi className="w-4 h-4 text-emerald-400" />}
                <div>
                  <div className="font-bold text-slate-200">Low-Internet Caching Mode</div>
                  <div className="text-[10px] text-slate-400">Cache offline bus locations locally</div>
                </div>
              </div>
              <button
                onClick={onToggleOfflineMode}
                className={`px-3 py-1.5 rounded-lg font-semibold border ${
                  offlineMode ? 'bg-amber-500/20 text-amber-300 border-amber-500/40' : 'bg-slate-800 text-slate-300 border-slate-700'
                }`}
              >
                {offlineMode ? 'Enabled' : 'Disabled'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
