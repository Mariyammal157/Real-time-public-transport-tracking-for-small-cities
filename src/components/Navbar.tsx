import React, { useState } from 'react';
import { 
  Menu, 
  Bell, 
  Settings, 
  LogOut, 
  Globe, 
  Sun, 
  Moon, 
  Wifi, 
  WifiOff, 
  UserCheck, 
  Bus,
  ChevronDown,
  ShieldAlert
} from 'lucide-react';
import { Language, UserRole, SOSAlert, Complaint } from '../types';
import { UserProfile } from './Auth/LoginModal';
import { NotificationsDropdown } from './Notifications/NotificationsDropdown';
import { getTranslation } from '../i18n';

interface NavbarProps {
  currentUser: UserProfile;
  lang: Language;
  onLangChange: (lang: Language) => void;
  darkMode: boolean;
  onToggleDarkMode: () => void;
  offlineMode: boolean;
  onToggleOfflineMode: () => void;
  onToggleSidebarMobile: () => void;
  onOpenLoginModal: () => void;
  onSelectTab: (tab: any) => void;
  sosAlerts: SOSAlert[];
  complaints: Complaint[];
  onOpenSOS: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentUser,
  lang,
  onLangChange,
  darkMode,
  onToggleDarkMode,
  offlineMode,
  onToggleOfflineMode,
  onToggleSidebarMobile,
  onOpenLoginModal,
  onSelectTab,
  sosAlerts,
  complaints,
  onOpenSOS,
}) => {
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);

  const activeSOS = sosAlerts.filter((s) => s.status === 'active');
  const unreadCount = activeSOS.length + 2;

  const getRoleBadgeColor = (role: UserRole) => {
    switch (role) {
      case 'city_admin':
        return 'bg-amber-500/10 text-amber-400 border-amber-500/30';
      case 'admin':
        return 'bg-purple-500/10 text-purple-400 border-purple-500/30';
      case 'driver':
        return 'bg-indigo-500/10 text-indigo-400 border-indigo-500/30';
      default:
        return 'bg-cyan-500/10 text-cyan-400 border-cyan-500/30';
    }
  };

  return (
    <header className={`sticky top-0 z-30 border-b backdrop-blur-xl h-14 sm:h-16 flex items-center transition-colors duration-300 ${
      darkMode ? 'bg-slate-900/90 border-slate-800 text-slate-100' : 'bg-white/90 border-slate-200 text-slate-800 shadow-sm'
    }`}>
      <div className="w-full px-4 sm:px-6 flex items-center justify-between">
        {/* Left Side: Mobile Sidebar Hamburger & Brand Title */}
        <div className="flex items-center space-x-3">
          <button
            onClick={onToggleSidebarMobile}
            className="lg:hidden p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
            title="Open Mobile Navigation"
          >
            <Menu className="w-5 h-5" />
          </button>

          <div className="flex items-center space-x-2.5">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-cyan-500 via-indigo-600 to-purple-600 flex items-center justify-center text-white shadow-md shadow-indigo-500/20">
              <Bus className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h1 className="font-black text-base tracking-tight bg-gradient-to-r from-cyan-400 via-indigo-300 to-purple-400 bg-clip-text text-transparent">
                  SmartTransit AI
                </h1>
                <span className="hidden sm:inline-flex items-center px-2 py-0.5 rounded-full text-[9px] font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 mr-1 animate-ping" />
                  COMMAND CENTER
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Side: Quick Tools & Profile Section */}
        <div className="flex items-center space-x-2 sm:space-x-3">
          {/* Low Net Mode Toggle */}
          <button
            onClick={onToggleOfflineMode}
            className={`p-1.5 sm:px-2.5 sm:py-1.5 rounded-xl border text-xs font-semibold flex items-center space-x-1.5 transition-colors ${
              offlineMode
                ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                : 'bg-slate-800/80 text-slate-300 border-slate-700/80 hover:bg-slate-700'
            }`}
            title="Low-Internet Caching Mode"
          >
            {offlineMode ? <WifiOff className="w-3.5 h-3.5 text-amber-400" /> : <Wifi className="w-3.5 h-3.5 text-emerald-400" />}
            <span className="hidden md:inline">{offlineMode ? 'Low-Net On' : 'Low-Net'}</span>
          </button>

          {/* Language Toggle */}
          <button
            onClick={() => onLangChange(lang === 'en' ? 'ta' : 'en')}
            className="p-1.5 sm:px-2.5 sm:py-1.5 rounded-xl bg-slate-800/80 text-slate-300 hover:text-white border border-slate-700/80 text-xs font-semibold flex items-center space-x-1 transition-colors"
            title="Switch Language (Tamil / English)"
          >
            <Globe className="w-3.5 h-3.5 text-cyan-400" />
            <span className="hidden sm:inline">{lang === 'en' ? 'தமிழ்' : 'English'}</span>
          </button>

          {/* Theme Toggle */}
          <button
            onClick={onToggleDarkMode}
            className="p-2 rounded-xl bg-slate-800/80 text-slate-300 hover:text-white border border-slate-700/80 transition-colors"
            title="Toggle Dark/Light Mode"
          >
            {darkMode ? <Sun className="w-4 h-4 text-yellow-400" /> : <Moon className="w-4 h-4 text-indigo-400" />}
          </button>

          {/* Notification Bell Button with Dropdown */}
          <div className="relative">
            <button
              onClick={() => setNotificationsOpen(!notificationsOpen)}
              className="p-2 rounded-xl bg-slate-800/80 text-slate-300 hover:text-white border border-slate-700/80 relative transition-colors"
              title="System Notifications & Emergency Alerts"
            >
              <Bell className="w-4 h-4 text-indigo-300" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-rose-500 text-white text-[9px] w-4 h-4 rounded-full flex items-center justify-center font-extrabold animate-pulse">
                  {unreadCount}
                </span>
              )}
            </button>

            <NotificationsDropdown
              isOpen={notificationsOpen}
              onClose={() => setNotificationsOpen(false)}
              sosAlerts={sosAlerts}
              complaints={complaints}
              onOpenSOS={onOpenSOS}
              onOpenComplaints={() => onSelectTab('complaints')}
            />
          </div>

          {/* Settings Icon */}
          <button
            onClick={() => onSelectTab('settings')}
            className="p-2 rounded-xl bg-slate-800/80 text-slate-300 hover:text-white border border-slate-700/80 transition-colors"
            title="Settings"
          >
            <Settings className="w-4 h-4 text-slate-400" />
          </button>

          {/* Profile Section (User Avatar, Name, Role Badge, Logout) */}
          <div className="relative pl-1 sm:pl-2 border-l border-slate-800">
            <button
              onClick={() => setUserDropdownOpen(!userDropdownOpen)}
              className="flex items-center space-x-2.5 p-1 rounded-xl hover:bg-slate-800/80 transition-colors text-left"
            >
              <img
                src={currentUser.avatarUrl}
                alt={currentUser.name}
                className="w-8 h-8 rounded-full object-cover border-2 border-cyan-500/60 shadow-md"
              />
              <div className="hidden md:block">
                <div className="text-xs font-bold text-slate-100 flex items-center space-x-1">
                  <span>{currentUser.name}</span>
                  <ChevronDown className="w-3 h-3 text-slate-400" />
                </div>
                <div className="text-[10px] text-cyan-400 font-semibold truncate max-w-[120px]">
                  {getTranslation(lang, `roles.${currentUser.role}`)}
                </div>
              </div>
            </button>

            {/* Profile Dropdown Menu */}
            {userDropdownOpen && (
              <div className="absolute right-0 mt-2 w-56 bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl p-2 z-50 text-slate-100 backdrop-blur-xl animate-fadeIn space-y-1">
                <div className="px-3 py-2 border-b border-slate-800">
                  <div className="text-xs font-bold text-slate-100">{currentUser.name}</div>
                  <div className="text-[10px] text-slate-400 truncate">{currentUser.email}</div>
                  <span className={`inline-block mt-1 px-1.5 py-0.2 rounded text-[9px] font-bold border ${getRoleBadgeColor(currentUser.role)}`}>
                    {getTranslation(lang, `roles.${currentUser.role}`)}
                  </span>
                </div>

                <button
                  onClick={() => {
                    setUserDropdownOpen(false);
                    onOpenLoginModal();
                  }}
                  className="w-full text-left px-3 py-2 rounded-xl text-xs font-medium text-slate-300 hover:text-white hover:bg-slate-800 flex items-center space-x-2 transition-colors"
                >
                  <UserCheck className="w-4 h-4 text-cyan-400" />
                  <span>Switch Role / Login System</span>
                </button>

                <button
                  onClick={() => {
                    setUserDropdownOpen(false);
                    onSelectTab('settings');
                  }}
                  className="w-full text-left px-3 py-2 rounded-xl text-xs font-medium text-slate-300 hover:text-white hover:bg-slate-800 flex items-center space-x-2 transition-colors"
                >
                  <Settings className="w-4 h-4 text-slate-400" />
                  <span>Account Settings</span>
                </button>

                <button
                  onClick={() => {
                    setUserDropdownOpen(false);
                    onOpenLoginModal();
                  }}
                  className="w-full text-left px-3 py-2 rounded-xl text-xs font-bold text-rose-400 hover:bg-rose-500/10 flex items-center space-x-2 transition-colors border-t border-slate-800/80 mt-1"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Logout</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};
