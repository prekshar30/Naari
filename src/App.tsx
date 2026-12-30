import React, { useState } from 'react';
import { ShieldCheck, PhoneCall } from 'lucide-react';
import { useNaari } from './context/NaariContext';
import { Navbar } from './components/Navbar';
import { Sidebar } from './components/Sidebar';
import { ToastContainer } from './components/ToastContainer';
import { CartDrawer } from './components/CartDrawer';
import { AuthModal } from './components/AuthModal';
import { OnboardingModal } from './components/OnboardingModal';
import { TaraChatbot } from './components/TaraChatbot';
import { VoiceAgent } from './components/VoiceAgent';
import { GlobalAudioPlayer } from './components/GlobalAudioPlayer';
import { AnimatedBackground, BackgroundTheme } from './components/AnimatedBackground';
import { PageTransition } from './components/motion/MotionComponents';

// Landing Page
import { LandingPage } from './pages/landing/LandingPage';
import { NaariLogo } from './components/NaariLogo';
import { DashboardPage } from './pages/womens/DashboardPage';
import { HealthProfilePage } from './pages/womens/HealthProfilePage';
import { CycleTrackerPage } from './pages/womens/CycleTrackerPage';
import { PCOSTrackerPage } from './pages/womens/PCOSTrackerPage';
import { HealthConditionsPage } from './pages/womens/HealthConditionsPage';
import { AIInsightsPage } from './pages/womens/AIInsightsPage';
import { FitnessCoachPage } from './pages/womens/FitnessCoachPage';
import { NutritionIntelPage } from './pages/womens/NutritionIntelPage';
import { SleepStressPage } from './pages/womens/SleepStressPage';
import { LabReportsPage } from './pages/womens/LabReportsPage';
import { DailyMissionsPage } from './pages/womens/DailyMissionsPage';
import { HealthReportsPage } from './pages/womens/HealthReportsPage';
import { DoctorConnectPage } from './pages/womens/DoctorConnectPage';
import { RewardsPage } from './pages/womens/RewardsPage';
import { MarketplacePage } from './pages/womens/MarketplacePage';
import { SettingsPage } from './pages/womens/SettingsPage';
import { CareFundPage } from './pages/womens/CareFundPage';

// Doctor & Organisation Portals
import { DoctorPortal } from './pages/doctor/DoctorPortal';
import { OrganisationPortal } from './pages/organisation/OrganisationPortal';

export const AppContent: React.FC = () => {
  const { activePortal, setActivePortal, activeWomensPage } = useNaari();
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [isCartOpen, setIsCartOpen] = useState(false);

  const renderWomensPage = () => {
    switch (activeWomensPage) {
      case 'dashboard':
        return <DashboardPage />;
      case 'profile':
        return <HealthProfilePage />;
      case 'cycle':
        return <CycleTrackerPage />;
      case 'pcos':
        return <PCOSTrackerPage />;
      case 'conditions':
        return <HealthConditionsPage />;
      case 'ai-insights':
        return <AIInsightsPage />;
      case 'fitness':
        return <FitnessCoachPage />;
      case 'nutrition':
        return <NutritionIntelPage />;
      case 'sleep-stress':
        return <SleepStressPage />;
      case 'lab-reports':
        return <LabReportsPage />;
      case 'missions':
        return <DailyMissionsPage />;
      case 'health-reports':
        return <HealthReportsPage />;
      case 'doctor-connect':
        return <DoctorConnectPage />;
      case 'rewards':
        return <RewardsPage />;
      case 'marketplace':
        return <MarketplacePage />;
      case 'settings':
        return <SettingsPage />;
      case 'care-fund':
        return <CareFundPage />;
      default:
        return <DashboardPage />;
    }
  };

  // Dynamic background theme based on active portal and women's health page
  const getCurrentTheme = (): BackgroundTheme => {
    if (activePortal === 'landing') return 'landing';
    if (activePortal === 'doctor') return 'doctor';
    if (activePortal === 'organisation') return 'organisation';
    if (activeWomensPage === 'dashboard') return 'dashboard';
    if (activeWomensPage === 'sleep-stress') return 'sleep';
    if (activeWomensPage === 'pcos' || activeWomensPage === 'conditions') return 'pcos';
    if (activeWomensPage === 'cycle') return 'cycle';
    if (activeWomensPage === 'fitness') return 'fitness';
    if (activeWomensPage === 'nutrition') return 'nutrition';
    if (activeWomensPage === 'lab-reports' || activeWomensPage === 'health-reports') return 'reports';
    if (activeWomensPage === 'doctor-connect') return 'doctor';
    return 'dashboard';
  };

  return (
    <div className="min-h-screen bg-transparent relative text-slate-800 font-sans selection:bg-rose-200 selection:text-rose-900 flex flex-col">
      {/* Real Animated Background Artwork System */}
      <AnimatedBackground theme={getCurrentTheme()} />

      {/* Global Navigation Bar */}
      <Navbar
        onToggleMobileSidebar={() => setMobileSidebarOpen(!mobileSidebarOpen)}
        onOpenCart={() => setIsCartOpen(true)}
      />

      {/* Portal Container */}
      {activePortal === 'landing' ? (
        <main className="flex-1 min-w-0">
          <PageTransition key="landing">
            <LandingPage />
          </PageTransition>
        </main>
      ) : activePortal === 'womens' ? (
        <div className="flex-1 max-w-7xl w-full mx-auto flex flex-col lg:flex-row">
          {/* Responsive Sidebar for Women's Portal */}
          <Sidebar
            mobileOpen={mobileSidebarOpen}
            onCloseMobile={() => setMobileSidebarOpen(false)}
          />

          {/* Main Content Area with PageTransition */}
          <main className="flex-1 p-4 sm:p-6 lg:p-8 min-w-0 overflow-y-auto">
            <PageTransition key={activeWomensPage}>
              {renderWomensPage()}
            </PageTransition>
          </main>
        </div>
      ) : activePortal === 'doctor' ? (
        <main className="flex-1 min-w-0">
          <PageTransition key="doctor">
            <DoctorPortal />
          </PageTransition>
        </main>
      ) : (
        <main className="flex-1 min-w-0">
          <PageTransition key="organisation">
            <OrganisationPortal />
          </PageTransition>
        </main>
      )}

      {/* Global Modals & Drawers */}
      <CartDrawer isOpen={isCartOpen} onClose={() => setIsCartOpen(false)} />
      <OnboardingModal />
      <AuthModal />
      <ToastContainer />

      {/* Multilingual Emotionally Attuned AI Companion & Voice Action Agent */}
      <TaraChatbot />
      <VoiceAgent />
      <GlobalAudioPlayer />

      {/* Rich Comprehensive Footer */}
      <footer className="border-t border-naari-lavender-200/80 bg-white/80 backdrop-blur-md pt-12 pb-8 text-xs text-slate-600 font-sans mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8">
            {/* Col 1: Brand & Tagline */}
            <div className="lg:col-span-2 space-y-3">
              <NaariLogo size="md" showText={true} showTagline={true} />
              <p className="text-xs text-slate-500 max-w-sm leading-relaxed mt-2">
                "Where feminine vitality meets clinical insight." A clinical women's healthcare sanctuary integrating personal baselines, multi-cycle pattern intelligence, and compassionate AI support in English, Kannada, and Hindi.
              </p>
              <div className="flex items-center gap-2 pt-1 text-[11px] text-emerald-700 font-bold">
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                <span>ISO 27001, HIPAA & NDHM Patient Consent Compliant</span>
              </div>
            </div>

            {/* Col 2: Portals & Navigation */}
            <div className="space-y-2">
              <h5 className="font-bold text-slate-900 uppercase tracking-wider text-[11px]">
                Clinical Ecosystem
              </h5>
              <ul className="space-y-1.5 text-slate-500">
                <li><button onClick={() => setActivePortal('womens')} className="hover:text-naari-lavender-700 transition">Women's Personal Portal</button></li>
                <li><button onClick={() => setActivePortal('doctor')} className="hover:text-naari-lavender-700 transition">Doctor Clinical Portal</button></li>
                <li><button onClick={() => setActivePortal('organisation')} className="hover:text-naari-lavender-700 transition">Organisation Portal (k-Anon)</button></li>
                <li><button onClick={() => setActivePortal('landing')} className="hover:text-naari-lavender-700 transition">Public Sanctuary Home</button></li>
              </ul>
            </div>

            {/* Col 3: Key Health Tracks */}
            <div className="space-y-2">
              <h5 className="font-bold text-slate-900 uppercase tracking-wider text-[11px]">
                Health Modules
              </h5>
              <ul className="space-y-1.5 text-slate-500">
                <li><span>PCOS Rotterdam Phenotyping</span></li>
                <li><span>4-Month Biomarker Matrix</span></li>
                <li><span>0-10 Pain Anatomical Map</span></li>
                <li><span>Authentic Indian Food Database</span></li>
                <li><span>Adaptive Pelvic Floor Coaching</span></li>
              </ul>
            </div>

            {/* Col 4: 24/7 Crisis & Emergency Helplines */}
            <div className="space-y-2">
              <h5 className="font-bold text-rose-800 uppercase tracking-wider text-[11px]">
                24/7 National Helplines
              </h5>
              <ul className="space-y-1.5 text-slate-600 text-[11px]">
                <li className="flex items-center gap-1.5 font-bold text-slate-800">
                  <PhoneCall className="w-3.5 h-3.5 text-rose-600" /> 112 / 108 (Emergency)
                </li>
                <li className="flex items-center gap-1.5 font-bold text-slate-800">
                  <PhoneCall className="w-3.5 h-3.5 text-indigo-600" /> 14416 (Tele-MANAS)
                </li>
                <li className="flex items-center gap-1.5 text-slate-500">
                  1091 / 181 (Women Helpline)
                </li>
                <li className="text-[10px] text-slate-400 pt-1">
                  Immediate emergency response nationwide. Free 24/7.
                </li>
              </ul>
            </div>
          </div>

          {/* Bottom Copyright & Regulatory Statement */}
          <div className="pt-6 border-t border-slate-200/80 flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] text-slate-400">
            <p>© 2026 NAARI Healthcare Technologies. All rights reserved.</p>
            <div className="flex items-center gap-4">
              <span className="hover:text-slate-600 cursor-pointer">Privacy & Consent Protocol</span>
              <span>•</span>
              <span className="hover:text-slate-600 cursor-pointer">Terms of Clinical Use</span>
              <span>•</span>
              <span className="hover:text-slate-600 cursor-pointer">Security Whitepaper</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default function App() {
  return <AppContent />;
}
