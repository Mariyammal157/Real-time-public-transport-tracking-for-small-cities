import React from 'react';
import { 
  LayoutDashboard, 
  Navigation, 
  Route as RouteIcon, 
  QrCode, 
  Sparkles, 
  Mic, 
  ShieldAlert, 
  MessageSquareWarning, 
  Bell, 
  Settings, 
  ChevronLeft, 
  ChevronRight, 
  X, 
  Bus,
  UserCheck
} from 'lucide-react';
import { UserRole, Language } from '../../types';
import { UserProfile } from '../Auth/LoginModal';

export type SidebarMenuItemId = 
  | 'dashboard'
  | 'tracking'
  | 'routes'
  | 'qr_pass'
  | 'ai_predictions'
  | 'voice_assistant'
  | 'women_safety'
  | 'complaints'
  | 'notifications'
  | 'settings';

interface SidebarProps {
  activeTab: SidebarMenuItemId;
  onSelectTab: (tab: SidebarMenuItemId) => void;
  isCollapsed: boolean;
  onToggleCollapse: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  currentUser: UserProfile;
  lang: Language;
  unreadNotificationsCount?: number;
  activeSOSCount?: number;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  onSelectTab,
  isCollapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
  currentUser,
  lang,
  unreadNotificationsCount = 2,
  activeSOSCount = 0,
}) => {
  const menuItems: {
    id: SidebarMenuItemId;
    label: string;
    labelTa: string;
    icon: React.ReactNode;
    badge?: string | number;
    badgeColor?: string;
  }[] = [
    {
      id: 'dashboard',
      label: 'Dashboard',
      labelTa: 'டாஷ்போர்டு',
      icon: <LayoutDashboard className="w-5 h-5" />,
    },
    {
      id: 'tracking',
      label: 'Live Tracking',
      labelTa: 'நேரடி கண்காணிப்பு',
      icon: <Navigation className="w-5 h-5 text-cyan-400" />,
      badge: 'LIVE',
      badgeColor: 'bg-cyan-500/10 text-cyan-400 border-cyan-500/30',
    },
    {
      id: 'routes',
      label: 'Routes',
      labelTa: 'பாதைகள்',
      icon: <RouteIcon className="w-5 h-5 text-indigo-400" />,
    },
    {
      id: 'qr_pass',
      label: 'QR Pass',
      labelTa: 'டிஜிட்டல் பாஸ்',
      icon: <QrCode className="w-5 h-5 text-purple-400" />,
    },
    {
      id: 'ai_predictions',
      label: 'AI Predictions',
      labelTa: 'AI கணிப்புகள்',
      icon: <Sparkles className="w-5 h-5 text-amber-400" />,
      badge: 'AI',
      badgeColor: 'bg-amber-500/10 text-amber-400 border-amber-500/30',
    },
    {
      id: 'voice_assistant',
      label: 'Voice Assistant',
      labelTa: 'குரல் உதவி',
      icon: <Mic className="w-5 h-5 text-teal-400" />,
    },
    {
      id: 'women_safety',
      label: 'Women Safety',
      labelTa: 'பெண்கள் பாதுகாப்பு',
      icon: <ShieldAlert className="w-5 h-5 text-rose-400" />,
      badge: activeSOSCount > 0 ? activeSOSCount : undefined,
      badgeColor: 'bg-rose-600 text-white animate-pulse',
    },
    {
      id: 'complaints',
      label: 'Complaints',
      labelTa: 'புகார்கள்',
      icon: <MessageSquareWarning className="w-5 h-5 text-amber-400" />,
    },
    {
      id: 'notifications',
      label: 'Notifications',
      labelTa: 'அறிவிப்புகள்',
      icon: <Bell className="w-5 h-5 text-indigo-400" />,
      badge: unreadNotificationsCount > 0 ? unreadNotificationsCount : undefined,
      badgeColor: 'bg-indigo-500 text-white',
    },
    {
      id: 'settings',
      label: 'Settings',
      labelTa: 'அமைப்புகள்',
      icon: <Settings className="w-5 h-5 text-slate-400" />,
    },
  ];

  const handleItemClick = (id: SidebarMenuItemId) => {
    onSelectTab(id);
    onCloseMobile();
  };

  const getRoleBadge = (role: UserRole) => {
    switch (role) {
      case 'city_admin':
        return { name: 'City Admin', color: 'bg-amber-500/10 text-amber-400 border-amber-500/30' };
      case 'admin':
        return { name: 'Transport Admin', color: 'bg-purple-500/10 text-purple-400 border-purple-500/30' };
      case 'driver':
        return { name: 'Bus Driver', color: 'bg-indigo-500/10 text-indigo-400 border-indigo-500/30' };
      default:
        return { name: 'Passenger', color: 'bg-cyan-500/10 text-cyan-400 border-cyan-500/30' };
    }
  };

  const roleInfo = getRoleBadge(currentUser.role);

  return (
    <>
      {/* Mobile Backdrop Overlay */}
      {mobileOpen && (
        <div 
          onClick={onCloseMobile} 
          className="fixed inset-0 z-40 bg-slate-950/80 backdrop-blur-sm lg:hidden animate-fadeIn" 
        />
      )}

      {/* Sidebar Main Container */}
      <aside
        className={`fixed lg:sticky top-0 left-0 z-40 h-screen bg-slate-900/95 border-r border-slate-800 text-slate-100 backdrop-blur-xl flex flex-col justify-between transition-all duration-300 ease-in-out ${
          /* Desktop Width */
          isCollapsed ? 'lg:w-20' : 'lg:w-64'
        } ${
          /* Mobile Drawer Transform */
          mobileOpen ? 'translate-x-0 w-64' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        {/* Top Branding Section */}
        <div className="p-4 border-b border-slate-800/80 flex items-center justify-between">
          <div className="flex items-center space-x-3 overflow-hidden">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-cyan-500 via-indigo-600 to-purple-600 flex items-center justify-center text-white shadow-lg shadow-indigo-500/30 flex-shrink-0">
              <Bus className="w-5 h-5" />
            </div>
            {(!isCollapsed || mobileOpen) && (
              <div className="truncate">
                <h2 className="font-extrabold text-sm tracking-tight bg-gradient-to-r from-cyan-400 via-indigo-300 to-purple-400 bg-clip-text text-transparent truncate">
                  SmartTransit AI
                </h2>
                <p className="text-[10px] text-slate-400 font-mono tracking-wider truncate uppercase">
                  Command Center
                </p>
              </div>
            )}
          </div>

          {/* Mobile Close Button */}
          <button
            onClick={onCloseMobile}
            className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* User Mini Profile Header inside Sidebar (if collapsed or mobile) */}
        {(!isCollapsed || mobileOpen) && (
          <div className="px-4 py-3 mx-3 my-2 rounded-xl bg-slate-950/60 border border-slate-800 flex items-center space-x-3">
            <img
              src={currentUser.avatarUrl}
              alt={currentUser.name}
              className="w-8 h-8 rounded-full border border-cyan-500/50 object-cover flex-shrink-0"
            />
            <div className="truncate">
              <div className="text-xs font-bold text-slate-200 truncate">{currentUser.name}</div>
              <span className={`inline-block px-1.5 py-0.2 rounded text-[9px] font-semibold border ${roleInfo.color}`}>
                {roleInfo.name}
              </span>
            </div>
          </div>
        )}

        {/* Menu Items List */}
        <nav className="flex-1 px-3 py-3 space-y-1 overflow-y-auto custom-scrollbar">
          {menuItems.map((item) => {
            const isActive = activeTab === item.id;
            const displayLabel = lang === 'ta' ? item.labelTa : item.label;

            return (
              <button
                key={item.id}
                onClick={() => handleItemClick(item.id)}
                title={isCollapsed && !mobileOpen ? displayLabel : undefined}
                className={`w-full flex items-center px-3 py-2.5 rounded-xl font-medium text-xs transition-all duration-200 group ${
                  isActive
                    ? 'bg-gradient-to-r from-cyan-600/30 via-indigo-600/30 to-purple-600/20 text-white border border-cyan-500/40 shadow-md shadow-cyan-500/10'
                    : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/60 border border-transparent'
                } ${isCollapsed && !mobileOpen ? 'justify-center' : 'justify-between'}`}
              >
                <div className="flex items-center space-x-3 truncate">
                  <span className={`transition-transform duration-200 ${isActive ? 'scale-110' : 'group-hover:scale-105'}`}>
                    {item.icon}
                  </span>
                  {(!isCollapsed || mobileOpen) && (
                    <span className="truncate">{displayLabel}</span>
                  )}
                </div>

                {(!isCollapsed || mobileOpen) && item.badge !== undefined && (
                  <span className={`px-1.5 py-0.5 text-[10px] font-bold rounded-full border ${item.badgeColor}`}>
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Footer Collapse Desktop Toggle Button */}
        <div className="hidden lg:flex p-3 border-t border-slate-800/80 items-center justify-between">
          {!isCollapsed && (
            <div className="text-[11px] text-slate-500 font-mono">
              SIH 2026 • Build v2.4
            </div>
          )}
          <button
            onClick={onToggleCollapse}
            className={`p-2 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-300 hover:text-white border border-slate-700/80 transition-colors ${
              isCollapsed ? 'mx-auto' : ''
            }`}
            title={isCollapsed ? 'Expand Sidebar' : 'Collapse Sidebar'}
          >
            {isCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          </button>
        </div>
      </aside>
    </>
  );
};
