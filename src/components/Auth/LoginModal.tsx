import React, { useState } from 'react';
import { UserRole, Language } from '../../types';
import { 
  Bus, UserCheck, ShieldCheck, KeyRound, Mail, Lock, ArrowRight, X, Sparkles, CheckCircle2, User, Truck, Building2, Crown, Edit3, RotateCcw, Phone, Badge
} from 'lucide-react';
import { getTranslation } from '../../i18n';

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatarUrl: string;
  phone?: string;
  badgeTitle?: string;
}

interface LoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLoginSuccess: (user: UserProfile) => void;
  lang: Language;
  currentRole: UserRole;
}

const DEFAULT_PRESET_USERS: Record<UserRole, UserProfile & { password?: string }> = {
  passenger: {
    id: 'usr_p1',
    name: 'Ananya Sharma',
    email: 'ananya.sharma@transit.gov.in',
    role: 'passenger',
    avatarUrl: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80',
    phone: '+91 98765 43210',
    badgeTitle: 'Verified Citizen Passenger',
    password: 'password123',
  },
  driver: {
    id: 'usr_d1',
    name: 'Rajesh Kumar',
    email: 'rajesh.driver@transit.gov.in',
    role: 'driver',
    avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
    phone: '+91 98123 45678',
    badgeTitle: 'Route 42 Senior Driver',
    password: 'password123',
  },
  admin: {
    id: 'usr_a1',
    name: 'Vikram Rathore',
    email: 'vikram.admin@transit.gov.in',
    role: 'admin',
    avatarUrl: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80',
    phone: '+91 97654 32109',
    badgeTitle: 'Fleet Operations Director',
    password: 'password123',
  },
  city_admin: {
    id: 'usr_ca1',
    name: 'Dr.Mariyammal G.',
    email: 'Mariyammal.commissioner@transit.gov.in',
    role: 'city_admin',
    avatarUrl: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80',
    phone: '+91 99001 12233',
    badgeTitle: 'Smart City Commissioner',
    password: 'password123',
  },
};

export const LoginModal: React.FC<LoginModalProps> = ({
  isOpen,
  onClose,
  onLoginSuccess,
  lang,
  currentRole,
}) => {
  const [selectedRole, setSelectedRole] = useState<UserRole>(currentRole || 'passenger');
  
  // Editable demo user profiles state for each role
  const [editableProfiles, setEditableProfiles] = useState<Record<UserRole, UserProfile & { password?: string }>>(
    DEFAULT_PRESET_USERS
  );

  const currentProfile = editableProfiles[selectedRole];

  const [isRegisterMode, setIsRegisterMode] = useState(false);
  const [isForgotPassword, setIsForgotPassword] = useState(false);
  const [resetSent, setResetSent] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  if (!isOpen) return null;

  const handleRoleSelect = (role: UserRole) => {
    setSelectedRole(role);
  };

  const handleProfileFieldChange = (field: keyof (UserProfile & { password?: string }), value: string) => {
    setEditableProfiles((prev) => ({
      ...prev,
      [selectedRole]: {
        ...prev[selectedRole],
        [field]: value,
      },
    }));
  };

  const handleResetToDefaults = () => {
    setEditableProfiles((prev) => ({
      ...prev,
      [selectedRole]: { ...DEFAULT_PRESET_USERS[selectedRole] },
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    setTimeout(() => {
      setIsLoading(false);
      const profile = editableProfiles[selectedRole];
      const userObj: UserProfile = {
        id: profile.id,
        name: profile.name.trim() || DEFAULT_PRESET_USERS[selectedRole].name,
        email: profile.email.trim() || DEFAULT_PRESET_USERS[selectedRole].email,
        role: selectedRole,
        avatarUrl: profile.avatarUrl,
        phone: profile.phone?.trim() || DEFAULT_PRESET_USERS[selectedRole].phone,
        badgeTitle: profile.badgeTitle?.trim() || DEFAULT_PRESET_USERS[selectedRole].badgeTitle,
      };
      onLoginSuccess(userObj);
      onClose();
    }, 500);
  };

  const handleForgotPasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setResetSent(true);
    setTimeout(() => {
      setResetSent(false);
      setIsForgotPassword(false);
    }, 2200);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-fadeIn">
      <div className="relative w-full max-w-xl bg-slate-900/95 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden text-slate-100 backdrop-blur-xl">
        {/* Top Header */}
        <div className="relative px-6 pt-5 pb-4 border-b border-slate-800 bg-gradient-to-r from-slate-900 via-indigo-950/40 to-slate-900 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-cyan-500 to-indigo-600 flex items-center justify-center shadow-lg shadow-indigo-500/30 text-white">
              <Bus className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-extrabold tracking-tight bg-gradient-to-r from-cyan-400 via-indigo-300 to-purple-400 bg-clip-text text-transparent">
                {getTranslation(lang, 'appTitle')} Access Control Portal
              </h3>
              <p className="text-xs text-slate-400">
                Editable Role & Demo Credentials System
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 sm:p-6 space-y-5 max-h-[85vh] overflow-y-auto custom-scrollbar">
          {/* FORGOT PASSWORD FLOW */}
          {isForgotPassword ? (
            <div className="space-y-4">
              <div className="text-center space-y-1">
                <div className="w-12 h-12 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 mx-auto flex items-center justify-center">
                  <KeyRound className="w-6 h-6" />
                </div>
                <h4 className="text-base font-bold text-slate-100">Reset Your Password</h4>
                <p className="text-xs text-slate-400">
                  Enter your registered transit account email to receive a secure password reset token.
                </p>
              </div>

              {resetSent ? (
                <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs flex items-center space-x-3">
                  <CheckCircle2 className="w-5 h-5 flex-shrink-0" />
                  <span>
                    Password reset token sent to <strong>{currentProfile.email}</strong>! Check your inbox.
                  </span>
                </div>
              ) : (
                <form onSubmit={handleForgotPasswordSubmit} className="space-y-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">
                      Registered Email ID
                    </label>
                    <div className="relative">
                      <Mail className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
                      <input
                        type="email"
                        required
                        value={currentProfile.email}
                        onChange={(e) => handleProfileFieldChange('email', e.target.value)}
                        placeholder="yourname@transit.gov.in"
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-4 py-2.5 text-xs text-slate-100 focus:outline-none focus:border-cyan-500"
                      />
                    </div>
                  </div>

                  <div className="flex items-center justify-end space-x-3 pt-2">
                    <button
                      type="button"
                      onClick={() => setIsForgotPassword(false)}
                      className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-400 hover:text-white hover:bg-slate-800"
                    >
                      Back to Login
                    </button>
                    <button
                      type="submit"
                      className="px-5 py-2 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-cyan-600 to-indigo-600 hover:from-cyan-500 hover:to-indigo-500 shadow-md shadow-indigo-500/20"
                    >
                      Send Reset Instructions
                    </button>
                  </div>
                </form>
              )}
            </div>
          ) : (
            /* MAIN LOGIN FORM WITH EDITABLE DEMO ACCOUNT FIELDS */
            <form onSubmit={handleSubmit} className="space-y-5">
              {/* 1. Role Selection Grid */}
              <div>
                <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-400 mb-2 flex items-center justify-between">
                  <span>1. Select Account Role</span>
                  <span className="text-[10px] text-cyan-400 font-medium flex items-center space-x-1">
                    <Sparkles className="w-3 h-3 text-cyan-400" />
                    <span>Editable Demo Fields Enabled</span>
                  </span>
                </label>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  <button
                    type="button"
                    onClick={() => handleRoleSelect('passenger')}
                    className={`p-3 rounded-xl border text-left transition-all flex flex-col justify-between ${
                      selectedRole === 'passenger'
                        ? 'bg-gradient-to-b from-cyan-900/50 to-slate-900 border-cyan-500/90 text-white shadow-lg shadow-cyan-500/15 ring-1 ring-cyan-500/50'
                        : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:border-slate-700 hover:text-slate-200'
                    }`}
                  >
                    <User className={`w-5 h-5 mb-2 ${selectedRole === 'passenger' ? 'text-cyan-400' : 'text-slate-500'}`} />
                    <div>
                      <div className="text-xs font-bold">{getTranslation(lang, 'roles.passenger')}</div>
                      <div className="text-[10px] text-slate-400 mt-0.5">Citizen Commuter</div>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleRoleSelect('driver')}
                    className={`p-3 rounded-xl border text-left transition-all flex flex-col justify-between ${
                      selectedRole === 'driver'
                        ? 'bg-gradient-to-b from-indigo-900/50 to-slate-900 border-indigo-500/90 text-white shadow-lg shadow-indigo-500/15 ring-1 ring-indigo-500/50'
                        : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:border-slate-700 hover:text-slate-200'
                    }`}
                  >
                    <Truck className={`w-5 h-5 mb-2 ${selectedRole === 'driver' ? 'text-indigo-400' : 'text-slate-500'}`} />
                    <div>
                      <div className="text-xs font-bold">{getTranslation(lang, 'roles.driver')}</div>
                      <div className="text-[10px] text-slate-400 mt-0.5">Bus Crew / Driver</div>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleRoleSelect('admin')}
                    className={`p-3 rounded-xl border text-left transition-all flex flex-col justify-between ${
                      selectedRole === 'admin'
                        ? 'bg-gradient-to-b from-purple-900/50 to-slate-900 border-purple-500/90 text-white shadow-lg shadow-purple-500/15 ring-1 ring-purple-500/50'
                        : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:border-slate-700 hover:text-slate-200'
                    }`}
                  >
                    <Building2 className={`w-5 h-5 mb-2 ${selectedRole === 'admin' ? 'text-purple-400' : 'text-slate-500'}`} />
                    <div>
                      <div className="text-xs font-bold">{getTranslation(lang, 'roles.admin')}</div>
                      <div className="text-[10px] text-slate-400 mt-0.5">Fleet Admin</div>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleRoleSelect('city_admin')}
                    className={`p-3 rounded-xl border text-left transition-all flex flex-col justify-between ${
                      selectedRole === 'city_admin'
                        ? 'bg-gradient-to-b from-amber-900/50 to-slate-900 border-amber-500/90 text-white shadow-lg shadow-amber-500/15 ring-1 ring-amber-500/50'
                        : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:border-slate-700 hover:text-slate-200'
                    }`}
                  >
                    <Crown className={`w-5 h-5 mb-2 ${selectedRole === 'city_admin' ? 'text-amber-400' : 'text-slate-500'}`} />
                    <div>
                      <div className="text-xs font-bold">{getTranslation(lang, 'roles.city_admin')}</div>
                      <div className="text-[10px] text-slate-400 mt-0.5">City Commissioner</div>
                    </div>
                  </button>
                </div>
              </div>

              {/* 2. Editable Demo Account Information Box */}
              <div className="p-4 rounded-xl bg-slate-950/80 border border-slate-800 space-y-3">
                <div className="flex items-center justify-between pb-2 border-b border-slate-800/80">
                  <div className="flex items-center space-x-2">
                    <Edit3 className="w-4 h-4 text-cyan-400" />
                    <span className="text-xs font-bold text-slate-200">
                      Editable Demo Account Details ({getTranslation(lang, `roles.${selectedRole}`)})
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={handleResetToDefaults}
                    className="text-[11px] text-slate-400 hover:text-cyan-400 flex items-center space-x-1 transition-colors"
                    title="Reset to default preset values"
                  >
                    <RotateCcw className="w-3 h-3" />
                    <span>Reset Defaults</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {/* Name Input */}
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                      Account User Name
                    </label>
                    <div className="relative">
                      <User className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-2.5" />
                      <input
                        type="text"
                        required
                        value={currentProfile.name}
                        onChange={(e) => handleProfileFieldChange('name', e.target.value)}
                        placeholder="e.g. Mariyammal G."
                        className="w-full bg-slate-900 border border-slate-800 rounded-xl pl-8 pr-3 py-1.5 text-xs text-slate-100 focus:outline-none focus:border-cyan-500"
                      />
                    </div>
                  </div>

                  {/* Badge / Role Title Input */}
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                      Badge Title / Designation
                    </label>
                    <div className="relative">
                      <ShieldCheck className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-2.5" />
                      <input
                        type="text"
                        value={currentProfile.badgeTitle || ''}
                        onChange={(e) => handleProfileFieldChange('badgeTitle', e.target.value)}
                        placeholder="e.g. Senior Operations Officer"
                        className="w-full bg-slate-900 border border-slate-800 rounded-xl pl-8 pr-3 py-1.5 text-xs text-slate-100 focus:outline-none focus:border-cyan-500"
                      />
                    </div>
                  </div>

                  {/* Email Input */}
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                      Email Address / Login ID
                    </label>
                    <div className="relative">
                      <Mail className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-2.5" />
                      <input
                        type="email"
                        required
                        value={currentProfile.email}
                        onChange={(e) => handleProfileFieldChange('email', e.target.value)}
                        placeholder="user@transit.gov.in"
                        className="w-full bg-slate-900 border border-slate-800 rounded-xl pl-8 pr-3 py-1.5 text-xs text-slate-100 focus:outline-none focus:border-cyan-500"
                      />
                    </div>
                  </div>

                  {/* Phone Input */}
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                      Phone Number
                    </label>
                    <div className="relative">
                      <Phone className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-2.5" />
                      <input
                        type="text"
                        value={currentProfile.phone || ''}
                        onChange={(e) => handleProfileFieldChange('phone', e.target.value)}
                        placeholder="+91 98765 43210"
                        className="w-full bg-slate-900 border border-slate-800 rounded-xl pl-8 pr-3 py-1.5 text-xs text-slate-100 focus:outline-none focus:border-cyan-500"
                      />
                    </div>
                  </div>
                </div>

                {/* Password Input */}
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="block text-[11px] font-semibold text-slate-300">
                      Account Password
                    </label>
                    <button
                      type="button"
                      onClick={() => setIsForgotPassword(true)}
                      className="text-[11px] text-cyan-400 hover:underline"
                    >
                      Forgot Password?
                    </button>
                  </div>
                  <div className="relative">
                    <Lock className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-2.5" />
                    <input
                      type="password"
                      required
                      value={currentProfile.password || 'password123'}
                      onChange={(e) => handleProfileFieldChange('password', e.target.value)}
                      placeholder="••••••••••••"
                      className="w-full bg-slate-900 border border-slate-800 rounded-xl pl-8 pr-3 py-1.5 text-xs text-slate-100 focus:outline-none focus:border-cyan-500"
                    />
                  </div>
                </div>
              </div>

              {/* Mode Toggle & Submit Action Bar */}
              <div className="pt-1 flex flex-col sm:flex-row items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => setIsRegisterMode(!isRegisterMode)}
                  className="text-xs text-slate-400 hover:text-white underline transition-colors"
                >
                  {isRegisterMode ? 'Switch to Standard Login' : 'Need a custom registration form?'}
                </button>

                <div className="flex items-center space-x-2 w-full sm:w-auto">
                  <button
                    type="button"
                    onClick={onClose}
                    className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-400 hover:bg-slate-800 hover:text-white transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isLoading}
                    className="flex-1 sm:flex-initial px-6 py-2.5 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-cyan-600 via-indigo-600 to-purple-600 hover:from-cyan-500 hover:to-purple-500 shadow-lg shadow-indigo-500/25 flex items-center justify-center space-x-2 transition-all active:scale-95 disabled:opacity-50"
                  >
                    {isLoading ? (
                      <span>Authenticating...</span>
                    ) : (
                      <>
                        <span>Login as {getTranslation(lang, `roles.${selectedRole}`)}</span>
                        <ArrowRight className="w-4 h-4" />
                      </>
                    )}
                  </button>
                </div>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
