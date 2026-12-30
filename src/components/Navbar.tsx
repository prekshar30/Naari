import React, { useState } from 'react';
import { useNaari } from '../context/NaariContext';
import { NaariLogo } from './NaariLogo';
import {
  Sparkles,
  ShoppingBag,
  UserCheck,
  Stethoscope,
  Building2,
  ChevronDown,
  Menu,
  ShieldCheck,
  HeartHandshake,
  LogOut,
  User,
  Settings,
  HelpCircle,
  ExternalLink,
  PhoneCall,
  Home
} from 'lucide-react';

interface NavbarProps {
  onToggleMobileSidebar: () => void;
  onOpenCart: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ onToggleMobileSidebar, onOpenCart }) => {
  const {
    activePortal,
    setActivePortal,
    setActiveWomensPage,
    user,
    cart,
    activePersona,
    switchPersona,
    setIsOnboardingOpen,
    setIsAuthModalOpen,
    isAuthenticated,
    signOut,
    addToast
  } = useNaari();

  const [isPersonaMenuOpen, setIsPersonaMenuOpen] = useState(false);
  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);
  const totalCartCount = (cart || []).reduce((sum, item) => sum + item.quantity, 0);

  const handleSignOut = () => {
    setIsProfileMenuOpen(false);
    signOut();
  };

  return (
    <header className="sticky top-0 z-40 w-full glass-card backdrop-blur-xl bg-white/80 border-b border-purple-200/50 shadow-soft-sm transition-all font-sans">
      {/* Top micro-announcement banner */}
      <div className="bg-gradient-to-r from-purple-100/60 via-pink-50/50 to-amber-50/50 py-1.5 px-4 text-center text-xs text-purple-950 border-b border-purple-100/60 hidden sm:flex items-center justify-center gap-2">
        <span className="inline-flex items-center gap-1 font-bold text-purple-800 bg-white/90 px-2.5 py-0.5 rounded-full text-[10px] uppercase tracking-wider shadow-sm border border-purple-200">
          <Sparkles className="w-3 h-3 text-purple-600 animate-spin-very-slow" /> Clinical Synchrony
        </span>
        <span className="font-medium text-slate-700">
          Where feminine vitality meets clinical insight. Data encrypted with HIPAA & NDHM clinical consent.
        </span>
        <button
          onClick={() => setIsOnboardingOpen(true)}
          className="ml-2 underline font-bold text-purple-700 hover:text-purple-900 transition"
        >
          Health Setup Wizard
        </button>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-18 flex items-center justify-between gap-4">
        {/* Left: Mobile hamburger + 3D Naari Brand Logo */}
        <div className="flex items-center gap-3">
          {activePortal !== 'landing' && (
            <button
              onClick={onToggleMobileSidebar}
              className="lg:hidden p-2 rounded-xl text-slate-600 hover:text-naari-lavender-900 hover:bg-naari-lavender-50 transition"
              aria-label="Toggle Navigation"
            >
              <Menu className="w-5 h-5" />
            </button>
          )}

          <div
            onClick={() => setActivePortal('landing')}
            className="cursor-pointer"
            title="Return to NAARI Home"
          >
            <NaariLogo size="md" showText={true} showTagline={true} animated={true} />
          </div>
        </div>

        {/* Center: DUAL NAVIGATION (Public Landing Navigation vs Authenticated Portals Switcher) */}
        {activePortal === 'landing' ? (
          <nav className="hidden lg:flex items-center gap-6 text-xs font-semibold text-slate-600">
            <button
              onClick={() => {
                const el = document.querySelector('section');
                el?.scrollIntoView({ behavior: 'smooth' });
              }}
              className="hover:text-naari-lavender-700 transition"
            >
              Home
            </button>
            <button
              onClick={() => setActivePortal('womens')}
              className="hover:text-naari-lavender-700 transition"
            >
              Women's Features
            </button>
            <button
              onClick={() => setActivePortal('doctor')}
              className="hover:text-naari-lavender-700 transition"
            >
              Doctor Portal
            </button>
            <button
              onClick={() => setActivePortal('organisation')}
              className="hover:text-naari-lavender-700 transition"
            >
              Organisation Portal
            </button>
            <button
              onClick={() => {
                setActivePortal('womens');
                setActiveWomensPage('care-fund');
              }}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-gradient-to-r from-pink-500/10 to-purple-500/10 text-purple-900 border border-purple-200/80 hover:border-purple-300 font-bold transition shadow-xs"
            >
              <HeartHandshake className="w-3.5 h-3.5 text-pink-600" />
              <span>Care Fund</span>
              <span className="text-[9px] bg-pink-100 text-pink-700 px-1 rounded-full font-bold">80G</span>
            </button>
          </nav>
        ) : (
          <nav className="hidden md:flex items-center p-1.5 bg-purple-50/80 border border-purple-200/60 rounded-full shadow-inner">
            <button
              onClick={() => setActivePortal('womens')}
              className={`flex items-center gap-2 px-4 py-2 rounded-full text-xs font-bold transition-all duration-300 ${
                activePortal === 'womens'
                  ? 'bg-gradient-to-r from-purple-600 to-pink-500 text-white shadow-md scale-[1.02]'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <HeartHandshake className="w-4 h-4" />
              <span>Women’s Portal</span>
            </button>

            <button
              onClick={() => setActivePortal('doctor')}
              className={`flex items-center gap-2 px-4 py-2 rounded-full text-xs font-bold transition-all duration-300 ${
                activePortal === 'doctor'
                  ? 'bg-gradient-to-r from-purple-600 to-pink-500 text-white shadow-md scale-[1.02]'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Stethoscope className="w-4 h-4" />
              <span>Doctor Portal</span>
              <span className={`text-[9px] px-1.5 py-0.2 rounded-full font-bold ${activePortal === 'doctor' ? 'bg-white/20 text-white' : 'bg-purple-100 text-purple-800'}`}>
                Clinical
              </span>
            </button>

            <button
              onClick={() => setActivePortal('organisation')}
              className={`flex items-center gap-2 px-4 py-2 rounded-full text-xs font-bold transition-all duration-300 ${
                activePortal === 'organisation'
                  ? 'bg-gradient-to-r from-emerald-600 to-teal-700 text-white shadow-md scale-[1.02]'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Building2 className="w-4 h-4" />
              <span>Organisation</span>
              <span className={`text-[9px] px-1.5 py-0.2 rounded-full font-bold ${activePortal === 'organisation' ? 'bg-white/20 text-white' : 'bg-emerald-100 text-emerald-800'}`}>
                k-Anon
              </span>
            </button>
          </nav>
        )}

        {/* Right Side: Quick Actions, Cart, Profile Dropdown & Sign In */}
        <div className="flex items-center gap-3">
          {/* Landing / Dashboard Mode Toggle */}
          {activePortal !== 'landing' ? (
            <button
              onClick={() => setActivePortal('landing')}
              className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 text-slate-600 hover:bg-white text-xs font-medium transition"
              title="Return to Public Landing Page"
            >
              <Home className="w-3.5 h-3.5 text-naari-lavender-600" />
              <span>Landing Page</span>
            </button>
          ) : (
            <button
              onClick={() => {
                setActivePortal('womens');
                addToast('success', 'Entering Women’s Portal', 'Viewing personalized dashboard.');
              }}
              className="hidden sm:flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-naari-lavender-600 to-naari-pink-500 text-white text-xs font-bold shadow-soft hover:shadow-soft-lg transition btn-shimmer"
            >
              <span>Launch Dashboard</span>
            </button>
          )}

          {/* Quick Care Fund Action */}
          <button
            onClick={() => {
              setActivePortal('womens');
              setActiveWomensPage('care-fund');
            }}
            className="hidden sm:flex items-center gap-1.5 px-3 py-2 rounded-xl bg-pink-50 hover:bg-pink-100 text-pink-900 border border-pink-200 text-xs font-bold transition shadow-xs"
            title="Naari Care Fund (Direct Hospital Aid)"
          >
            <HeartHandshake className="w-4 h-4 text-pink-600" />
            <span>Care Fund</span>
          </button>

          {/* Cart Icon */}
          <button
            onClick={onOpenCart}
            className="relative p-2.5 rounded-2xl bg-white border border-slate-200 text-slate-700 hover:border-naari-lavender-400 hover:shadow-soft-sm transition"
            title="Your Menstrual Essentials Cart"
          >
            <ShoppingBag className="w-4 h-4 text-slate-700" />
            {totalCartCount > 0 && (
              <span className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-naari-pink-500 text-white font-bold text-[10px] flex items-center justify-center shadow-md animate-pulse">
                {totalCartCount}
              </span>
            )}
          </button>

          {/* Authenticated User Profile Menu with SIGN OUT */}
          {isAuthenticated ? (
            <div className="relative">
              <button
                onClick={() => setIsProfileMenuOpen(!isProfileMenuOpen)}
                className="flex items-center gap-2 p-1.5 pr-3 rounded-2xl bg-white border border-naari-lavender-200 hover:border-naari-lavender-400 shadow-soft-sm transition text-xs"
              >
                <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-naari-lavender-600 to-naari-pink-500 text-white font-bold flex items-center justify-center text-xs shadow-sm">
                  {user.name.slice(0, 2).toUpperCase()}
                </div>
                <div className="text-left hidden sm:block">
                  <p className="font-bold text-slate-900 leading-tight truncate max-w-[100px]">{user.name}</p>
                  <p className="text-[10px] text-naari-lavender-600 font-medium">Day {user.cycleDetails.averageCycleLength ? '9' : '1'} Follicular</p>
                </div>
                <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
              </button>

              {/* Profile Dropdown Menu */}
              {isProfileMenuOpen && (
                <div className="absolute right-0 mt-2 w-64 rounded-3xl bg-white border border-naari-lavender-200 shadow-2xl p-3 z-50 animate-in zoom-in-95 font-sans text-xs space-y-1">
                  <div className="p-3 rounded-2xl bg-gradient-to-br from-naari-lavender-50 to-naari-pink-50/50 border border-naari-lavender-200/80 mb-2">
                    <p className="font-bold text-slate-900 text-sm">{user.name}</p>
                    <p className="text-[11px] text-slate-500">{user.email}</p>
                    <div className="mt-2 flex items-center justify-between text-[10px]">
                      <span className="font-semibold text-naari-lavender-800 bg-white px-2 py-0.5 rounded-full border border-naari-lavender-200">
                        Age {user.age} • {user.bloodGroup}
                      </span>
                      <span className="font-bold text-emerald-700">{user.gemsBalance} Gems</span>
                    </div>
                  </div>

                  <button
                    onClick={() => {
                      setIsProfileMenuOpen(false);
                      setActivePortal('womens');
                      setActiveWomensPage('profile');
                    }}
                    className="w-full p-2.5 rounded-xl hover:bg-slate-50 text-slate-700 text-left flex items-center gap-2.5 transition"
                  >
                    <User className="w-4 h-4 text-naari-lavender-600" />
                    <span>My Health Profile</span>
                  </button>

                  <button
                    onClick={() => {
                      setIsProfileMenuOpen(false);
                      setActivePortal('womens');
                      setActiveWomensPage('care-fund');
                    }}
                    className="w-full p-2.5 rounded-xl hover:bg-slate-50 text-slate-700 text-left flex items-center gap-2.5 transition"
                  >
                    <HeartHandshake className="w-4 h-4 text-pink-600" />
                    <span>Naari Care Fund (Give & Support)</span>
                  </button>

                  <button
                    onClick={() => {
                      setIsProfileMenuOpen(false);
                      setActivePortal('womens');
                      setActiveWomensPage('settings');
                    }}
                    className="w-full p-2.5 rounded-xl hover:bg-slate-50 text-slate-700 text-left flex items-center gap-2.5 transition"
                  >
                    <Settings className="w-4 h-4 text-slate-500" />
                    <span>Health Settings</span>
                  </button>

                  <button
                    onClick={() => {
                      setIsProfileMenuOpen(false);
                      setActivePortal('womens');
                      setActiveWomensPage('settings');
                    }}
                    className="w-full p-2.5 rounded-xl hover:bg-slate-50 text-slate-700 text-left flex items-center gap-2.5 transition"
                  >
                    <ShieldCheck className="w-4 h-4 text-emerald-600" />
                    <span>Privacy & Consent Protocol</span>
                  </button>

                  <div className="pt-1 border-t border-slate-100 mt-1">
                    <button
                      onClick={handleSignOut}
                      className="w-full p-2.5 rounded-xl hover:bg-rose-50 text-rose-700 font-bold text-left flex items-center gap-2.5 transition"
                    >
                      <LogOut className="w-4 h-4 text-rose-600" />
                      <span>Sign Out (Clear Session)</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <button
              onClick={() => setIsAuthModalOpen(true)}
              className="px-4 py-2 rounded-2xl bg-gradient-to-r from-naari-lavender-600 to-naari-pink-500 text-white font-bold text-xs shadow-soft hover:shadow-soft-lg transition"
            >
              Sign In
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
