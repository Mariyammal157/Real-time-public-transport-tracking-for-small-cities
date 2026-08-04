import React, { useState, useEffect } from 'react';
import { io, Socket } from 'socket.io-client';
import { UserRole, Language, Bus, Route, Driver, Complaint, SOSAlert } from './types';
import { Navbar } from './components/Navbar';
import { Sidebar, SidebarMenuItemId } from './components/Sidebar/Sidebar';
import { LoginModal, UserProfile } from './components/Auth/LoginModal';
import { FloatingSOSButton } from './components/Safety/FloatingSOSButton';
import { LiveBusMap } from './components/Map/LiveBusMap';
import { PassengerView } from './components/Passenger/PassengerView';
import { DriverView } from './components/Driver/DriverView';
import { TransportAdminView } from './components/Admin/TransportAdminView';
import { CityAdminView } from './components/CityAdmin/CityAdminView';
import { AIPredictionsView } from './components/AI/AIPredictionsView';
import { WomenSafetyView } from './components/Safety/WomenSafetyView';
import { SettingsView } from './components/Settings/SettingsView';
import { RoutesView } from './components/Routes/RoutesView';
import { NotificationsView } from './components/Notifications/NotificationsView';
import { VoiceAssistantModal } from './components/AI/VoiceAssistantModal';
import { QRPassModal } from './components/Pass/QRPassModal';
import { SOSModal } from './components/Safety/SOSModal';
import { Activity, Radio, Sparkles, MapPin, Bus as BusIcon, ShieldAlert, Cpu } from 'lucide-react';

const INITIAL_USER: UserProfile = {
  id: 'usr_ca1',
  name: 'Dr. Mariyammal G.',
  email: 'Mariyammal.commissioner@transit.gov.in',
  role: 'city_admin',
  avatarUrl: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80',
  phone: '+91 99001 12233',
  badgeTitle: 'Smart City Commissioner',
};

export default function App() {
  const [currentUser, setCurrentUser] = useState<UserProfile>(INITIAL_USER);
  const [activeTab, setActiveTab] = useState<SidebarMenuItemId>('dashboard');
  const [lang, setLang] = useState<Language>('en');
  const [darkMode, setDarkMode] = useState(true);
  const [offlineMode, setOfflineMode] = useState(false);
  const [socketConnected, setSocketConnected] = useState(false);

  // Layout states
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  // Data States
  const [routes, setRoutes] = useState<Route[]>([]);
  const [buses, setBuses] = useState<Bus[]>([]);
  const [drivers, setDrivers] = useState<Driver[]>([]);
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [sosAlerts, setSosAlerts] = useState<SOSAlert[]>([]);
  const [selectedBus, setSelectedBus] = useState<Bus | null>(null);

  // Modals
  const [loginModalOpen, setLoginModalOpen] = useState(false);
  const [sosModalOpen, setSosModalOpen] = useState(false);
  const [voiceAIModalOpen, setVoiceAIModalOpen] = useState(false);
  const [passModalOpen, setPassModalOpen] = useState(false);

  // Handle Tab Selections that open Modals directly
  const handleSelectTab = (tab: SidebarMenuItemId) => {
    setActiveTab(tab);
    if (tab === 'voice_assistant') {
      setVoiceAIModalOpen(true);
    } else if (tab === 'qr_pass') {
      setPassModalOpen(true);
    }
  };

  // Synchronize Login User with Current Role
  const handleLoginSuccess = (user: UserProfile) => {
    setCurrentUser(user);
  };

  // Initialize Socket.IO & Initial REST Fetch
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [rRes, bRes, dRes, cRes, sRes] = await Promise.all([
          fetch('/api/routes'),
          fetch('/api/buses'),
          fetch('/api/drivers'),
          fetch('/api/complaints'),
          fetch('/api/sos'),
        ]);

        const [rData, bData, dData, cData, sData] = await Promise.all([
          rRes.json(),
          bRes.json(),
          dRes.json(),
          cRes.json(),
          sRes.json(),
        ]);

        setRoutes(rData);
        setBuses(bData);
        setDrivers(dData);
        setComplaints(cData);
        setSosAlerts(sData);
      } catch (err) {
        console.error("Failed to fetch initial data:", err);
      }
    };

    fetchData();

    const socket: Socket = io();

    socket.on('connect', () => {
      setSocketConnected(true);
    });

    socket.on('disconnect', () => {
      setSocketConnected(false);
    });

    socket.on('init_data', (data) => {
      if (data.routes) setRoutes(data.routes);
      if (data.buses) setBuses(data.buses);
      if (data.complaints) setComplaints(data.complaints);
      if (data.sosAlerts) setSosAlerts(data.sosAlerts);
    });

    socket.on('bus_positions_update', (updatedBuses: Bus[]) => {
      setBuses(updatedBuses);
      localStorage.setItem('smarttransit_buses_cache', JSON.stringify(updatedBuses));
    });

    socket.on('sos_alert_broadcast', (newSOS: SOSAlert) => {
      setSosAlerts((prev) => [newSOS, ...prev]);
    });

    socket.on('new_complaint_alert', (newComplaint: Complaint) => {
      setComplaints((prev) => [newComplaint, ...prev]);
    });

    return () => {
      socket.disconnect();
    };
  }, []);

  const handleUpdateOccupancy = (busId: string, currentPassengers: number) => {
    fetch(`/api/buses/${busId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        currentPassengers,
        occupancyPercent: Math.round((currentPassengers / 60) * 100),
      }),
    });
  };

  const handleUpdateLocation = (busId: string, lat: number, lng: number) => {
    fetch(`/api/buses/${busId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ currentLat: lat, currentLng: lng }),
    });
  };

  const handleTriggerSOS = async (data: { passengerName: string; passengerPhone: string; busNumber: string }) => {
    try {
      const res = await fetch('/api/sos', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      const newSOS = await res.json();
      setSosAlerts((prev) => [newSOS, ...prev]);
    } catch (e) {
      console.error(e);
    }
  };

  const activeSOSCount = sosAlerts.filter((s) => s.status === 'active').length;

  return (
    <div className={`min-h-screen font-sans transition-colors duration-300 flex ${
      darkMode ? 'bg-slate-950 text-slate-100' : 'bg-slate-50 text-slate-900'
    }`}>
      {/* Collapsible Left Sidebar */}
      <Sidebar
        activeTab={activeTab}
        onSelectTab={handleSelectTab}
        isCollapsed={isSidebarCollapsed}
        onToggleCollapse={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
        mobileOpen={mobileSidebarOpen}
        onCloseMobile={() => setMobileSidebarOpen(false)}
        currentUser={currentUser}
        lang={lang}
        activeSOSCount={activeSOSCount}
      />

      {/* Main Content Workspace Wrapper */}
      <div className="flex-1 flex flex-col min-w-0 min-h-screen">
        {/* Top Navbar Header */}
        <Navbar
          currentUser={currentUser}
          lang={lang}
          onLangChange={setLang}
          darkMode={darkMode}
          onToggleDarkMode={() => setDarkMode(!darkMode)}
          offlineMode={offlineMode}
          onToggleOfflineMode={() => setOfflineMode(!offlineMode)}
          onToggleSidebarMobile={() => setMobileSidebarOpen(true)}
          onOpenLoginModal={() => setLoginModalOpen(true)}
          onSelectTab={handleSelectTab}
          sosAlerts={sosAlerts}
          complaints={complaints}
          onOpenSOS={() => setSosModalOpen(true)}
        />

        {/* Main Body */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 space-y-6 max-w-[1600px] w-full mx-auto">
          {/* Top Banner Warning if active SOS */}
          {activeSOSCount > 0 && (
            <div className="bg-rose-600 text-white text-xs font-bold p-3 rounded-2xl flex items-center justify-between shadow-lg animate-pulse">
              <div className="flex items-center space-x-2">
                <ShieldAlert className="w-5 h-5 text-yellow-300" />
                <span>
                  EMERGENCY SOS ALERT ACTIVE! {activeSOSCount} live location broadcast(s) received by dispatch center.
                </span>
              </div>
              <button
                onClick={() => handleSelectTab('women_safety')}
                className="px-3 py-1 bg-yellow-400 text-slate-950 rounded-lg text-xs font-black hover:bg-yellow-300"
              >
                View Safety Center
              </button>
            </div>
          )}

          {/* VIEW: DASHBOARD OR LIVE TRACKING */}
          {(activeTab === 'dashboard' || activeTab === 'tracking') && (
            <div className="space-y-8 w-full">
              {/* 1. LARGE MAP SECTION (Hero Full Width - Occupies 85-90% dashboard focus, NO side column) */}
              <section className="space-y-3 w-full">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <h2 className="text-xs sm:text-sm font-black tracking-wider uppercase text-slate-300 flex items-center space-x-2">
                    <Activity className="w-4 h-4 text-cyan-400" />
                    <span>Smart City Live Transit Fleet Corridor Map</span>
                  </h2>
                  <div className="flex items-center space-x-3 text-xs">
                    <div className="flex items-center space-x-1.5">
                      <span className={`w-2.5 h-2.5 rounded-full ${socketConnected ? 'bg-emerald-400 animate-ping' : 'bg-rose-400'}`} />
                      <span className="text-slate-300 font-mono text-[11px]">
                        {socketConnected ? 'Socket.IO Telemetry Active' : 'Disconnected'}
                      </span>
                    </div>
                    <span className="text-slate-700">|</span>
                    <span className="text-cyan-400 font-mono font-bold">{buses.length} Active Fleet Buses</span>
                  </div>
                </div>

                {/* Hero Map Container - Full Width */}
                <div className="w-full">
                  <LiveBusMap
                    buses={buses}
                    routes={routes}
                    selectedBusId={selectedBus?.id}
                    onSelectBus={setSelectedBus}
                    activeSOSAlerts={sosAlerts}
                    lang={lang}
                  />
                </div>

                {/* Selected Bus Live Telemetry Banner (Below Map) */}
                <div className="bg-slate-900 p-4 rounded-2xl border border-slate-800 shadow-xl">
                  {selectedBus ? (
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 text-xs">
                      <div className="flex items-center space-x-3">
                        <div className="w-10 h-10 rounded-xl bg-cyan-500/20 border border-cyan-500/40 text-cyan-300 font-black flex items-center justify-center text-sm shadow">
                          {selectedBus.busNumber}
                        </div>
                        <div>
                          <div className="font-bold text-slate-100 text-sm flex items-center space-x-2">
                            <span>{selectedBus.routeName}</span>
                            <span className="text-[10px] px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-400 font-bold">
                              {selectedBus.occupancyPercent}% Load
                            </span>
                          </div>
                          <div className="text-slate-400 text-xs">Driver: {selectedBus.driverName || 'Assigned Driver'}</div>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-slate-300">
                        <div className="p-2.5 bg-slate-950 rounded-xl border border-slate-800 text-center">
                          <span className="text-slate-400 block text-[10px] uppercase font-bold">Next Stop</span>
                          <span className="font-bold text-slate-100 text-xs truncate max-w-[130px] inline-block">{selectedBus.nextStopName}</span>
                        </div>
                        <div className="p-2.5 bg-slate-950 rounded-xl border border-slate-800 text-center">
                          <span className="text-slate-400 block text-[10px] uppercase font-bold">Predicted ETA</span>
                          <span className="font-black text-emerald-400 text-sm">~{selectedBus.nextStopEtaMins} Mins</span>
                        </div>
                        <div className="p-2.5 bg-slate-950 rounded-xl border border-slate-800 text-center">
                          <span className="text-slate-400 block text-[10px] uppercase font-bold">Live Speed</span>
                          <span className="font-bold text-slate-200 text-xs">{selectedBus.speedKmH} km/h</span>
                        </div>
                        <div className="p-2.5 bg-slate-950 rounded-xl border border-slate-800 text-center">
                          <span className="text-slate-400 block text-[10px] uppercase font-bold">GPS Sync</span>
                          <span className="font-bold text-cyan-400 text-xs">Active</span>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-center justify-between text-xs text-slate-400">
                      <span className="flex items-center space-x-2">
                        <BusIcon className="w-4 h-4 text-cyan-400 shrink-0" />
                        <span>Click any bus marker on the live corridor map to view detailed speed, route progress, and live ETA telemetry.</span>
                      </span>
                      <span className="text-[11px] font-mono text-cyan-400 font-bold hidden md:inline">
                        Interactive Map Active
                      </span>
                    </div>
                  )}
                </div>
              </section>

              {/* 2. ANALYTICS & CITY COMMAND PANELS (BELOW THE MAP) */}
              <CityAdminView lang={lang} />

              {/* Role-Specific Management Panels (BELOW THE MAP) */}
              {currentUser.role === 'admin' && (
                <TransportAdminView
                  buses={buses}
                  routes={routes}
                  drivers={drivers}
                  complaints={complaints}
                  lang={lang}
                  onRefreshData={() => {
                    fetch('/api/buses').then(r => r.json()).then(setBuses);
                  }}
                />
              )}
              {currentUser.role === 'driver' && (
                <DriverView
                  buses={buses}
                  drivers={drivers}
                  lang={lang}
                  onUpdateOccupancy={handleUpdateOccupancy}
                  onUpdateLocation={handleUpdateLocation}
                />
              )}
              {currentUser.role === 'passenger' && (
                <PassengerView
                  routes={routes}
                  buses={buses}
                  selectedBus={selectedBus}
                  onSelectBus={setSelectedBus}
                  lang={lang}
                  offlineMode={offlineMode}
                  onOpenSOS={() => setSosModalOpen(true)}
                  onOpenPass={() => setPassModalOpen(true)}
                />
              )}
            </div>
          )}

          {/* VIEW: ROUTES */}
          {activeTab === 'routes' && <RoutesView routes={routes} lang={lang} />}

          {/* VIEW: AI PREDICTIONS */}
          {activeTab === 'ai_predictions' && <AIPredictionsView routes={routes} buses={buses} lang={lang} />}

          {/* VIEW: WOMEN SAFETY */}
          {activeTab === 'women_safety' && (
            <WomenSafetyView
              sosAlerts={sosAlerts}
              buses={buses}
              lang={lang}
              onOpenSOSModal={() => setSosModalOpen(true)}
            />
          )}

          {/* VIEW: COMPLAINTS */}
          {activeTab === 'complaints' && (
            <PassengerView
              routes={routes}
              buses={buses}
              selectedBus={selectedBus}
              onSelectBus={setSelectedBus}
              lang={lang}
              offlineMode={offlineMode}
              onOpenSOS={() => setSosModalOpen(true)}
              onOpenPass={() => setPassModalOpen(true)}
            />
          )}

          {/* VIEW: NOTIFICATIONS */}
          {activeTab === 'notifications' && <NotificationsView sosAlerts={sosAlerts} complaints={complaints} lang={lang} />}

          {/* VIEW: SETTINGS */}
          {activeTab === 'settings' && (
            <SettingsView
              darkMode={darkMode}
              onToggleDarkMode={() => setDarkMode(!darkMode)}
              lang={lang}
              onLangChange={setLang}
              offlineMode={offlineMode}
              onToggleOfflineMode={() => setOfflineMode(!offlineMode)}
              currentUser={currentUser}
              onOpenLoginModal={() => setLoginModalOpen(true)}
            />
          )}
        </main>

        {/* Footer */}
        <footer className="border-t border-slate-800 bg-slate-900/50 py-4 px-6 text-center text-xs text-slate-400">
          <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
            <p>© 2026 SmartTransit AI — Real-Time Smart City Public Transport Command & Safety System</p>
            <div className="flex items-center space-x-3 text-[11px] text-slate-500">
              <span>SIH Presentation Ready</span>
              <span>•</span>
              <span>Gemini AI Engine</span>
              <span>•</span>
              <span>Women Safety SOS</span>
            </div>
          </div>
        </footer>
      </div>

      {/* Floating Emergency Women Safety SOS Button */}
      <FloatingSOSButton
        onOpenSOSModal={() => setSosModalOpen(true)}
        activeSOSCount={activeSOSCount}
      />

      {/* Global Login & Role Switcher System Modal */}
      <LoginModal
        isOpen={loginModalOpen}
        onClose={() => setLoginModalOpen(false)}
        onLoginSuccess={handleLoginSuccess}
        lang={lang}
        currentRole={currentUser.role}
      />

      {/* Global Modals */}
      <VoiceAssistantModal
        isOpen={voiceAIModalOpen}
        onClose={() => setVoiceAIModalOpen(false)}
        lang={lang}
      />

      <QRPassModal
        isOpen={passModalOpen}
        onClose={() => setPassModalOpen(false)}
        lang={lang}
      />

      <SOSModal
        isOpen={sosModalOpen}
        onClose={() => setSosModalOpen(false)}
        lang={lang}
        onTriggerSOS={handleTriggerSOS}
        sosAlerts={sosAlerts}
      />
    </div>
  );
}
