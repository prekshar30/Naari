import React from 'react';
import { useNaari, WomensPageId } from '../context/NaariContext';
import { NaariLogo } from './NaariLogo';
import {
  LayoutDashboard,
  User,
  CalendarHeart,
  Activity,
  HeartPulse,
  BrainCircuit,
  Dumbbell,
  UtensilsCrossed,
  MoonStar,
  FileSpreadsheet,
  Target,
  FileText,
  Stethoscope,
  Gift,
  ShoppingBag,
  ShieldCheck,
  X,
  Sparkles,
  Home,
  HeartHandshake
} from 'lucide-react';

interface SidebarProps {
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

interface NavGroup {
  groupTitle: string;
  items: {
    id: WomensPageId;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    badge?: string;
  }[];
}

export const Sidebar: React.FC<SidebarProps> = ({ mobileOpen, onCloseMobile }) => {
  const { activeWomensPage, setActiveWomensPage, missions, user } = useNaari();

  const incompleteMissionsCount = missions.filter(m => !m.completed).length;

  const navGroups: NavGroup[] = [
    {
      groupTitle: 'Core Rhythm',
      items: [
        { id: 'dashboard', label: 'Home / Dashboard', icon: LayoutDashboard },
        { id: 'profile', label: 'My Health Profile', icon: User },
        { id: 'cycle', label: 'Period & Cycle Tracker', icon: CalendarHeart, badge: 'Day 9' },
        { id: 'pcos', label: 'PCOS/PCOD Tracker', icon: Activity, badge: 'Ultrasound' },
      ],
    },
    {
      groupTitle: 'Clinical & Holistic',
      items: [
        { id: 'conditions', label: 'Women’s Conditions', icon: HeartPulse, badge: 'Guides' },
        { id: 'ai-insights', label: 'Personal AI Insights', icon: BrainCircuit, badge: '96% Sync' },
        { id: 'fitness', label: 'Fitness & Movement Coach', icon: Dumbbell },
        { id: 'nutrition', label: 'Nutrition & Food Intel', icon: UtensilsCrossed, badge: 'Seed Protocol' },
        { id: 'sleep-stress', label: 'Sleep, Stress & Vagus', icon: MoonStar },
      ],
    },
    {
      groupTitle: 'Diagnostics & Habits',
      items: [
        { id: 'lab-reports', label: 'Lab Reports', icon: FileSpreadsheet, badge: '4 Panels' },
        {
          id: 'missions',
          label: 'Daily Health Missions',
          icon: Target,
          badge: incompleteMissionsCount > 0 ? `${incompleteMissionsCount} Pending` : 'All Done',
        },
        { id: 'health-reports', label: 'Clinical Health Reports', icon: FileText, badge: 'PDF' },
      ],
    },
    {
      groupTitle: 'Care & Community',
      items: [
        { id: 'care-fund', label: 'Naari Care Fund', icon: HeartHandshake, badge: 'Social Impact' },
        { id: 'doctor-connect', label: 'Doctor Connect', icon: Stethoscope, badge: 'Verified' },
        { id: 'rewards', label: 'CycleCare Rewards', icon: Gift, badge: `${user.gemsBalance} Gems` },
        { id: 'marketplace', label: 'Essentials Marketplace', icon: ShoppingBag, badge: 'Toxin-Free' },
        { id: 'settings', label: 'Settings & Privacy', icon: ShieldCheck, badge: 'Consent' },
      ],
    },
  ];

  const handleSelect = (pageId: WomensPageId) => {
    setActiveWomensPage(pageId);
    onCloseMobile();
  };

  return (
    <>
      {/* Mobile Backdrop */}
      {mobileOpen && (
        <div
          onClick={onCloseMobile}
          className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-40 lg:hidden transition-opacity"
        />
      )}

      {/* Sidebar Container */}
      <aside
        className={`fixed lg:sticky top-0 lg:top-18 left-0 z-50 lg:z-30 h-full lg:h-[calc(100vh-4.5rem)] w-72 shrink-0 glass-card backdrop-blur-xl bg-white/80 border-r border-purple-200/50 p-4 overflow-y-auto transition-transform duration-300 ease-in-out shadow-soft ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        {/* Mobile Header */}
        <div className="flex items-center justify-between pb-3 mb-2 border-b border-purple-100 lg:hidden">
          <NaariLogo size="sm" showText={true} />
          <button
            onClick={onCloseMobile}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* User Mini Health Card */}
        <div className="mb-5 p-4 rounded-3xl bg-gradient-to-br from-purple-50 via-white to-pink-50 border border-purple-200/70 shadow-soft">
          <div className="flex items-center gap-3">
            <div className="relative">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-purple-600 via-pink-500 to-amber-400 text-white flex items-center justify-center font-black text-sm shadow-md">
                {user.name.charAt(0)}
              </div>
              <span className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 rounded-full bg-emerald-500 ring-2 ring-white" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-black text-slate-900 truncate">{user.name}</p>
              <p className="text-[11px] text-purple-700 font-bold flex items-center gap-1 mt-0.5">
                <Sparkles className="w-3 h-3 text-purple-600 animate-pulse" /> Follicular (Day 9)
              </p>
              <div className="flex items-center gap-1.5 mt-1.5">
                <span className="text-[10px] font-bold text-slate-600 bg-white/90 px-2 py-0.5 rounded-md border border-slate-200">
                  BMI {user.bmi}
                </span>
                <span className="text-[10px] font-black text-purple-800 bg-purple-100 px-2 py-0.5 rounded-md">
                  PCOS Managed
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Nav Groups */}
        <div className="space-y-5">
          {navGroups.map((group, gIdx) => (
            <div key={gIdx}>
              <h5 className="px-3 text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">
                {group.groupTitle}
              </h5>
              <div className="space-y-1">
                {group.items.map(item => {
                  const isActive = activeWomensPage === item.id;
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.id}
                      onClick={() => handleSelect(item.id)}
                      className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-2xl text-xs transition-all duration-200 group text-left ${
                        isActive
                          ? 'bg-gradient-to-r from-purple-600 via-purple-500 to-pink-500 text-white shadow-md font-bold translate-x-1 ring-1 ring-purple-300/40'
                          : 'text-slate-600 hover:text-slate-900 hover:bg-purple-50/50 font-medium'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <Icon
                          className={`w-4 h-4 shrink-0 transition-transform duration-200 ${
                            isActive
                              ? 'text-white scale-110'
                              : 'text-slate-400 group-hover:text-purple-600 group-hover:scale-105'
                          }`}
                        />
                        <span className="truncate">{item.label}</span>
                      </div>
                      {item.badge && (
                        <span
                          className={`text-[9px] px-2 py-0.5 rounded-full font-black uppercase tracking-wider shrink-0 transition-colors ${
                            isActive
                              ? 'bg-white/20 text-white'
                              : 'bg-purple-50 text-purple-700 border border-purple-200 group-hover:bg-purple-100'
                          }`}
                        >
                          {item.badge}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        {/* Clinical Privacy Note at Sidebar Footer */}
        <div className="mt-8 pt-4 border-t border-naari-blush-100 text-[11px] text-slate-500">
          <div className="flex items-center gap-1.5 text-naari-plum-900 font-semibold mb-1">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
            <span>Encrypted Health Vault</span>
          </div>
          <p className="text-[10px] leading-relaxed text-slate-400">
            Zero-knowledge health record storage. Consent can be revoked from settings at any time.
          </p>
        </div>
      </aside>
    </>
  );
};
