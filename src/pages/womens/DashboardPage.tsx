import React, { useState } from 'react';
import { useNaari } from '../../context/NaariContext';
import { Card3DTilt } from '../../components/Card3DTilt';
import { TaraNotificationCentre } from '../../components/TaraNotificationCentre';
import { calculatePCOSRiskScore } from '../../services/pcosRiskService';
import {
  BloomingLotus3D,
  CycleHarmony3D,
  CellularHydration3D,
  FloatingGem3D,
  HormonalBalance3D,
  VagusNerveReset3D,
} from '../../assets/illustrations';
import { MotionCard } from '../../components/motion/MotionComponents';
import {
  Sparkles,
  CalendarHeart,
  Droplets,
  Heart,
  ArrowRight,
  TrendingUp,
  Activity,
  CheckCircle2,
  Stethoscope,
  ShieldCheck,
  ChevronRight,
  Flame,
  Moon,
  Clock,
  Plus,
  Zap,
  Award,
  Smile,
  Compass,
  Check
} from 'lucide-react';

export const DashboardPage: React.FC = () => {
  const {
    user,
    cycleDay,
    currentCyclePhase,
    daysUntilNextPeriod,
    todayLog,
    logToday,
    missions,
    completeMission,
    consultations,
    pcosData,
    setActiveWomensPage,
    addToast
  } = useNaari();

  const pcosRisk = calculatePCOSRiskScore(pcosData);

  const [waterIntake, setWaterIntake] = useState<number>(1.8);

  const phaseColors: Record<string, { bg: string; text: string; border: string; desc: string; glow: string }> = {
    Menstrual: {
      bg: 'bg-rose-50',
      text: 'text-rose-600',
      border: 'border-rose-200',
      desc: 'Inner Winter • Uterine shedding & deep cellular reset',
      glow: 'rgba(244, 63, 94, 0.25)',
    },
    Follicular: {
      bg: 'bg-naari-lavender-50',
      text: 'text-naari-lavender-700',
      border: 'border-naari-lavender-300',
      desc: 'Inner Spring • Estrogen climbing, high stamina & sharp focus',
      glow: 'rgba(158, 113, 235, 0.25)',
    },
    Ovulatory: {
      bg: 'bg-amber-50',
      text: 'text-amber-700',
      border: 'border-amber-200',
      desc: 'Inner Summer • LH surge, peak vitality & magnetic energy',
      glow: 'rgba(245, 158, 11, 0.25)',
    },
    Luteal: {
      bg: 'bg-purple-50',
      text: 'text-purple-700',
      border: 'border-purple-200',
      desc: 'Inner Autumn • Progesterone grounding, cozy inward focus',
      glow: 'rgba(168, 85, 247, 0.25)',
    },
  };

  const currentPhaseConfig = phaseColors[currentCyclePhase];

  const handleQuickSymptom = (symptom: string) => {
    const currentSymptoms = todayLog.symptoms || [];
    const updated = currentSymptoms.includes(symptom)
      ? currentSymptoms.filter(s => s !== symptom)
      : [...currentSymptoms, symptom];
    logToday({ symptoms: updated });
    addToast('info', 'Symptom Updated', `Recorded: ${symptom}`);
  };

  const handleAddWater = () => {
    const updated = Math.min(3.5, Math.round((waterIntake + 0.25) * 100) / 100);
    setWaterIntake(updated);
    addToast('success', 'Hydration Logged', `+250ml added (${updated}L / 2.5L target)`);
  };

  const nextConsultation = consultations.find(c => c.status === 'upcoming');

  return (
    <div className="space-y-6 pb-12 relative animate-in fade-in">
      {/* Top Banner: Greeting, Phase Context & Quick Actions */}
      <Card3DTilt className="relative overflow-hidden rounded-3xl glass-card p-6 sm:p-8 bg-white/70 backdrop-blur-2xl border border-white/80 shadow-[0_16px_40px_rgba(168,85,247,0.1)]">
        <div className="absolute top-0 right-0 -mt-8 -mr-8 w-64 h-64 rounded-full bg-gradient-to-br from-naari-lavender-200/35 to-naari-pink-200/25 blur-3xl pointer-events-none" />

        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 relative z-10">
          <div className="flex items-center gap-6">
            <div className="hidden sm:block shrink-0">
              <BloomingLotus3D size={120} interactive={true} />
            </div>
            <div>
              <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-white/95 border border-naari-lavender-200 text-[11px] font-bold text-naari-lavender-800 shadow-soft-sm mb-3">
                <Sparkles className="w-3.5 h-3.5 animate-spin-very-slow text-naari-lavender-600" />
                <span>Phase: {currentCyclePhase} • Day {cycleDay} of {user.cycleDetails.averageCycleLength}</span>
              </div>
              <h1 className="font-serif font-black text-2xl sm:text-3xl lg:text-4xl text-slate-900 tracking-tight">
                Good afternoon, {user.name.split(' ')[0]}
              </h1>
              <p className="text-xs sm:text-sm text-slate-600 mt-1 max-w-xl leading-relaxed">
                {currentPhaseConfig.desc}. Your 17β-estradiol is ascending steadily. Today is ideal for strength lifting, creative deep work, and fresh antioxidant meals.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              onClick={() => setActiveWomensPage('cycle')}
              className="px-5 py-3 rounded-2xl bg-gradient-to-r from-naari-lavender-600 via-naari-lavender-500 to-naari-pink-500 text-white font-bold text-xs shadow-soft hover:shadow-soft-lg transition flex items-center gap-2 group btn-shimmer"
            >
              <CalendarHeart className="w-4 h-4" />
              <span>Log Period & Symptoms</span>
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
            </button>
            <button
              onClick={() => setActiveWomensPage('doctor-connect')}
              className="px-4 py-3 rounded-2xl bg-white/90 border border-slate-200 text-slate-700 font-semibold text-xs shadow-soft-sm hover:border-naari-lavender-300 transition flex items-center gap-2"
            >
              <Stethoscope className="w-4 h-4 text-naari-lavender-600" />
              <span>Talk to OB-GYN</span>
            </button>
          </div>
        </div>
      </Card3DTilt>

      {/* 4 DIMENSIONAL ILLUSTRATED HEALTH WIDGETS */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Widget 1: Hydration Gauge */}
        <Card3DTilt className="p-4 rounded-3xl glass-card bg-white/65 backdrop-blur-xl border border-white/80 shadow-[0_8px_30px_rgba(0,0,0,0.03)] flex flex-col justify-between relative overflow-hidden">
          <CellularHydration3D size={64} className="absolute -bottom-3 -right-3 opacity-30 pointer-events-none" />
          <div className="flex items-center justify-between relative z-10">
            <span className="text-[10px] font-bold text-blue-500 uppercase tracking-wider">Hydration</span>
            <div className="w-7 h-7 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
              <Droplets className="w-4 h-4" />
            </div>
          </div>
          <div className="my-2 relative z-10">
            <div className="flex items-baseline gap-1">
              <span className="font-serif font-black text-2xl text-slate-900">{waterIntake}L</span>
              <span className="text-xs text-slate-400">/ 2.5L</span>
            </div>
            <div className="w-full bg-blue-50/70 rounded-full h-2 mt-2 overflow-hidden">
              <div
                className="bg-gradient-to-r from-blue-400 to-indigo-500 h-full rounded-full transition-all duration-500"
                style={{ width: `${Math.min(100, (waterIntake / 2.5) * 100)}%` }}
              />
            </div>
          </div>
          <button
            onClick={handleAddWater}
            className="w-full py-1.5 rounded-xl bg-blue-50/90 hover:bg-blue-100 text-blue-700 text-[11px] font-bold flex items-center justify-center gap-1 transition relative z-10"
          >
            <Plus className="w-3 h-3" /> Add 250ml
          </button>
        </Card3DTilt>

        {/* Widget 2: Sleep Architecture */}
        <Card3DTilt className="p-4 rounded-3xl glass-card bg-white/65 backdrop-blur-xl border border-white/80 shadow-[0_8px_30px_rgba(0,0,0,0.03)] flex flex-col justify-between relative overflow-hidden">
          <VagusNerveReset3D size={64} className="absolute -bottom-3 -right-3 opacity-30 pointer-events-none" />
          <div className="flex items-center justify-between relative z-10">
            <span className="text-[10px] font-bold text-indigo-500 uppercase tracking-wider">Sleep Score</span>
            <div className="w-7 h-7 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <Moon className="w-4 h-4" />
            </div>
          </div>
          <div className="my-2 relative z-10">
            <div className="flex items-baseline gap-1">
              <span className="font-serif font-black text-2xl text-indigo-950">86%</span>
              <span className="text-xs text-emerald-600 font-bold">Optimal</span>
            </div>
            <p className="text-[10px] text-slate-500 mt-1">7h 48m • 1h 42m Deep Sleep</p>
          </div>
          <button
            onClick={() => setActiveWomensPage('sleep-stress')}
            className="w-full py-1.5 rounded-xl bg-indigo-50/90 hover:bg-indigo-100 text-indigo-700 text-[11px] font-bold flex items-center justify-center gap-1 transition relative z-10"
          >
            Somatic Pacer <ChevronRight className="w-3 h-3" />
          </button>
        </Card3DTilt>

        {/* Widget 3: HRV & Stress Resilience */}
        <Card3DTilt className="p-4 rounded-3xl glass-card bg-white/65 backdrop-blur-xl border border-white/80 shadow-[0_8px_30px_rgba(0,0,0,0.03)] flex flex-col justify-between relative overflow-hidden">
          <HormonalBalance3D size={64} className="absolute -bottom-3 -right-3 opacity-30 pointer-events-none" />
          <div className="flex items-center justify-between relative z-10">
            <span className="text-[10px] font-bold text-emerald-600 uppercase tracking-wider">HRV Resilience</span>
            <div className="w-7 h-7 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <Heart className="w-4 h-4" />
            </div>
          </div>
          <div className="my-2 relative z-10">
            <div className="flex items-baseline gap-1">
              <span className="font-serif font-black text-2xl text-slate-900">64 ms</span>
              <span className="text-[10px] text-emerald-600 font-bold">Relaxed</span>
            </div>
            <p className="text-[10px] text-slate-500 mt-1">Vagal tone balanced • RHR 64 bpm</p>
          </div>
          <div className="w-full py-1 rounded-xl bg-emerald-50/90 text-emerald-800 text-[10px] font-semibold text-center relative z-10">
            Parasympathetic State
          </div>
        </Card3DTilt>

        {/* Widget 4: Mission Streak & Gems */}
        <Card3DTilt className="p-4 rounded-3xl glass-card bg-white/65 backdrop-blur-xl border border-white/80 shadow-[0_8px_30px_rgba(0,0,0,0.03)] flex flex-col justify-between relative overflow-hidden">
          <FloatingGem3D size={64} className="absolute -bottom-3 -right-3 opacity-35 pointer-events-none" />
          <div className="flex items-center justify-between relative z-10">
            <span className="text-[10px] font-bold text-amber-600 uppercase tracking-wider">Wellness Streak</span>
            <div className="w-7 h-7 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
              <Flame className="w-4 h-4 text-amber-500 fill-amber-500" />
            </div>
          </div>
          <div className="my-2 relative z-10">
            <div className="flex items-baseline gap-1">
              <span className="font-serif font-black text-2xl text-slate-900">14 Days</span>
              <span className="text-xs text-amber-600 font-bold">🔥 Fire</span>
            </div>
            <p className="text-[10px] text-slate-500 mt-1">{user.gemsBalance} CycleCare Gems</p>
          </div>
          <button
            onClick={() => setActiveWomensPage('rewards')}
            className="w-full py-1.5 rounded-xl bg-amber-50/90 hover:bg-amber-100 text-amber-800 text-[11px] font-bold flex items-center justify-center gap-1 transition relative z-10"
          >
            Redeem Rewards <ChevronRight className="w-3 h-3" />
          </button>
        </Card3DTilt>
      </div>

      {/* TARA Proactive Notification Centre */}
      <TaraNotificationCentre />

      {/* Main Grid: Cycle Wheel & Wellness Score on Left, Vital Biomarkers & Insights on Right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Interactive Cycle Status Ring & Daily Logger */}
        <div className="lg:col-span-7 space-y-6">
          {/* Cycle Dial Card with 3D Tilt */}
          <Card3DTilt className="rounded-3xl glass-card p-6 bg-white/70 backdrop-blur-2xl border border-white/80 shadow-[0_16px_36px_rgba(168,85,247,0.08)]">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-naari-lavender-100 text-naari-lavender-700 flex items-center justify-center">
                  <CalendarHeart className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-serif font-bold text-lg text-slate-900 leading-tight">
                    Cycle Rhythm Matrix
                  </h3>
                  <p className="text-[10px] text-slate-400">Biological Clock Synchronized</p>
                </div>
              </div>
              <button
                onClick={() => setActiveWomensPage('cycle')}
                className="text-xs font-semibold text-naari-lavender-700 hover:text-naari-lavender-800 flex items-center gap-1 transition"
              >
                <span>Full Tracker</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-around gap-6 py-2">
              {/* Circular SVG Cycle Dial */}
              <div className="relative w-52 h-52 flex items-center justify-center shrink-0">
                <svg className="w-full h-full transform -rotate-90 filter drop-shadow-[0_4px_12px_rgba(158,113,235,0.25)]" viewBox="0 0 160 160">
                  {/* Background Track */}
                  <circle
                    cx="80"
                    cy="80"
                    r="68"
                    stroke="#F3EADB"
                    strokeWidth="12"
                    fill="transparent"
                  />
                  {/* Menstrual: Days 1-5 (approx 18%) */}
                  <circle
                    cx="80"
                    cy="80"
                    r="68"
                    stroke="#F8A8B8"
                    strokeWidth="12"
                    strokeDasharray="77 427"
                    strokeDashoffset="0"
                    fill="transparent"
                  />
                  {/* Follicular: Days 6-12 (approx 25%) */}
                  <circle
                    cx="80"
                    cy="80"
                    r="68"
                    stroke="#9E71EB"
                    strokeWidth="13"
                    strokeDasharray="107 427"
                    strokeDashoffset="-77"
                    fill="transparent"
                  />
                  {/* Ovulatory: Days 13-16 (approx 14%) */}
                  <circle
                    cx="80"
                    cy="80"
                    r="68"
                    stroke="#FDE047"
                    strokeWidth="12"
                    strokeDasharray="60 427"
                    strokeDashoffset="-184"
                    fill="transparent"
                  />
                  {/* Luteal: Days 17-28 (approx 43%) */}
                  <circle
                    cx="80"
                    cy="80"
                    r="68"
                    stroke="#6D28D9"
                    strokeWidth="12"
                    strokeDasharray="183 427"
                    strokeDashoffset="-244"
                    fill="transparent"
                  />
                  {/* Current Day Pointer Dot */}
                  <circle
                    cx="80"
                    cy="12"
                    r="8"
                    fill="#DA4475"
                    stroke="#ffffff"
                    strokeWidth="3"
                    className="animate-pulse"
                  />
                </svg>

                {/* Center Dial Content */}
                <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-4">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                    CURRENT DAY
                  </span>
                  <span className="font-serif font-black text-4xl text-slate-900 leading-none my-0.5">
                    {cycleDay}
                  </span>
                  <span className="text-xs font-bold text-naari-lavender-700">
                    {currentCyclePhase}
                  </span>
                  <span className="text-[10px] text-slate-500 mt-0.5">
                    {daysUntilNextPeriod} days to next cycle
                  </span>
                </div>
              </div>

              {/* Cycle Breakdown Information */}
              <div className="space-y-2.5 w-full sm:w-auto">
                <div className="p-3 rounded-2xl bg-naari-lavender-50/80 border border-naari-lavender-200">
                  <p className="text-[10px] uppercase font-bold text-naari-lavender-700">
                    Fertile Ovulation Surge
                  </p>
                  <p className="text-xs font-semibold text-slate-800">
                    Expected in 5 Days (Nov 3 – Nov 6)
                  </p>
                  <p className="text-[10px] text-slate-500 mt-0.5">
                    Basal body temp stable at 36.4°C
                  </p>
                </div>

                <div className="p-3 rounded-2xl bg-naari-pink-50/80 border border-naari-pink-200">
                  <p className="text-[10px] uppercase font-bold text-naari-pink-600">
                    Seed Cycling Routine
                  </p>
                  <p className="text-xs font-semibold text-slate-800">
                    Flaxseeds & Pumpkin Seeds
                  </p>
                  <p className="text-[10px] text-slate-500 mt-0.5">
                    Modulating 17β-estradiol via lignans & zinc
                  </p>
                </div>

                <div
                  onClick={() => setActiveWomensPage('pcos')}
                  className="p-3.5 rounded-2xl bg-emerald-50/80 border border-emerald-200 cursor-pointer hover:border-emerald-400 hover:shadow-soft-sm transition space-y-1.5"
                  title="Click to view full PCOS/PCOD AI Prediction Risk Scale"
                >
                  <div className="flex items-center justify-between">
                    <p className="text-[10px] uppercase font-bold text-emerald-800 flex items-center gap-1">
                      <Sparkles className="w-3 h-3 text-emerald-600" />
                      PCOS / PCOD AI Risk Rate
                    </p>
                    <span className="text-[10px] font-extrabold text-emerald-800 bg-emerald-100/90 px-2 py-0.5 rounded-full border border-emerald-300 font-mono">
                      {pcosRisk.score}% ({pcosRisk.riskRateLabel})
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-800">
                      LH:FSH {pcosData.lhFshRatio}:1 • Regulated Remission
                    </span>
                    <span className="text-[10px] font-bold text-purple-700 hover:underline">
                      View Scale &rarr;
                    </span>
                  </div>
                  {/* Visual Risk Scale Bar Preview */}
                  <div className="h-1.5 w-full bg-slate-200 rounded-full overflow-hidden flex shadow-inner">
                    <div className="h-full bg-emerald-500" style={{ width: '30%' }} title="0-29% Low" />
                    <div className="h-full bg-amber-400" style={{ width: '30%' }} title="30-59% Moderate" />
                    <div className="h-full bg-orange-400" style={{ width: '20%' }} title="60-79% Elevated" />
                    <div className="h-full bg-rose-500" style={{ width: '20%' }} title="80-100% High" />
                  </div>
                </div>
              </div>
            </div>
          </Card3DTilt>

          {/* Quick Symptom Logger Card with Tactile 3D Pills */}
          <Card3DTilt className="rounded-3xl glass-card p-6 bg-white/70 backdrop-blur-2xl border border-white/80 shadow-[0_12px_36px_rgba(168,85,247,0.08)]">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-serif font-bold text-base text-slate-900">
                Today’s Quick Biometric & Mood Logger
              </h3>
              <span className="text-[11px] text-slate-400">Nov 28, 2026</span>
            </div>
            <p className="text-xs text-slate-500 mb-4">
              Tap symptoms to calibrate your daily clinical AI insight algorithm:
            </p>

            <div className="flex flex-wrap gap-2">
              {[
                'High Energy',
                'Mental Clarity',
                'Mild Cramps',
                'Skin Glowing',
                'Bloating',
                'Tender Breasts',
                'Restful Sleep',
                'Craving Cacao',
                'Pelvic Heaviness',
                'Anxious Thoughts',
              ].map(symptom => {
                const isSelected = todayLog.symptoms?.includes(symptom);
                return (
                  <button
                    key={symptom}
                    onClick={() => handleQuickSymptom(symptom)}
                    className={`px-3.5 py-2 rounded-2xl text-xs font-medium transition-all ${
                      isSelected
                        ? 'bg-gradient-to-r from-naari-lavender-600 to-rose-500 text-white font-semibold shadow-soft-sm scale-105'
                        : 'bg-white border border-slate-200 text-slate-700 hover:border-naari-lavender-300 hover:bg-naari-lavender-50/50'
                    }`}
                  >
                    {symptom}
                  </button>
                );
              })}
            </div>

            <div className="mt-5 pt-4 border-t border-slate-100 grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
              <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200/70">
                <span className="text-[10px] text-slate-400 block">Basal Temp</span>
                <span className="text-xs font-bold text-slate-800">36.4 °C</span>
              </div>
              <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200/70">
                <span className="text-[10px] text-slate-400 block">Resting HR</span>
                <span className="text-xs font-bold text-slate-800">64 bpm</span>
              </div>
              <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200/70">
                <span className="text-[10px] text-slate-400 block">Cervical Mucus</span>
                <span className="text-xs font-bold text-slate-800">Creamy</span>
              </div>
              <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200/70">
                <span className="text-[10px] text-slate-400 block">HRV Resilience</span>
                <span className="text-xs font-bold text-emerald-600">64 ms</span>
              </div>
            </div>
          </Card3DTilt>
        </div>

        {/* Right Column: Daily Health Missions, AI Alert & Doctor Appointment */}
        <div className="lg:col-span-5 space-y-6">
          {/* Daily Health Missions Gamified Card */}
          <Card3DTilt className="rounded-3xl glass-card p-6 bg-white/70 backdrop-blur-2xl border border-white/80 shadow-[0_12px_36px_rgba(168,85,247,0.08)]">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-naari-lavender-100 text-naari-lavender-700 flex items-center justify-center">
                  <Activity className="w-4 h-4" />
                </div>
                <h3 className="font-serif font-bold text-base text-slate-900">
                  Daily Health Missions
                </h3>
              </div>
              <button
                onClick={() => setActiveWomensPage('missions')}
                className="text-xs font-semibold text-naari-lavender-700 hover:underline"
              >
                View All
              </button>
            </div>
            <p className="text-xs text-slate-500 mb-3">
              Complete micro-habits to unlock CycleCare Rewards & Naari Gems:
            </p>

            <div className="space-y-2.5">
              {missions.slice(0, 4).map(mission => (
                <div
                  key={mission.id}
                  onClick={() => completeMission(mission.id)}
                  className={`p-3.5 rounded-2xl border transition-all flex items-center justify-between cursor-pointer ${
                    mission.completed
                      ? 'bg-emerald-50/80 border-emerald-200 text-slate-800'
                      : 'bg-white/80 backdrop-blur-md border-white/90 hover:border-naari-lavender-300 hover:shadow-soft-sm'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`w-6 h-6 rounded-lg flex items-center justify-center transition-colors ${
                        mission.completed
                          ? 'bg-emerald-500 text-white shadow-soft-sm'
                          : 'border border-slate-300 text-transparent hover:border-naari-lavender-400'
                      }`}
                    >
                      <CheckCircle2 className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <p
                        className={`text-xs font-semibold truncate ${
                          mission.completed ? 'line-through text-slate-500' : 'text-slate-800'
                        }`}
                      >
                        {mission.title}
                      </p>
                      <p className="text-[10px] text-slate-400">
                        Target: {mission.target} {mission.unit}
                      </p>
                    </div>
                  </div>

                  <span
                    className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full shrink-0 ${
                      mission.completed
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-naari-lavender-50 text-naari-lavender-700 border border-naari-lavender-200'
                    }`}
                  >
                    +{mission.gemsReward} Gems
                  </span>
                </div>
              ))}
            </div>
          </Card3DTilt>

          {/* AI Clinical Insight Banner with Neural Glow */}
          <Card3DTilt className="rounded-3xl glass-card p-6 border border-white/80 bg-white/70 backdrop-blur-2xl shadow-[0_12px_36px_rgba(168,85,247,0.08)]">
            <div className="flex items-center gap-2 mb-2">
              <span className="w-2.5 h-2.5 rounded-full bg-naari-lavender-500 animate-ping" />
              <span className="text-[10px] font-bold text-naari-lavender-700 uppercase tracking-widest">
                Naari Clinical AI • 96% Confidence
              </span>
            </div>
            <h4 className="font-serif font-bold text-sm text-slate-900 leading-snug">
              Peak Estrogen Strength Window Active
            </h4>
            <p className="text-xs text-slate-600 mt-1 leading-relaxed">
              Neuromuscular recruitment is heightened. Progressive resistance training today will trigger 22% faster muscular adaptations than in your luteal phase.
            </p>
            <button
              onClick={() => setActiveWomensPage('fitness')}
              className="mt-3.5 text-xs font-bold text-naari-lavender-700 hover:text-naari-lavender-800 flex items-center gap-1 transition"
            >
              <span>View Follicular Workout Routine</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </Card3DTilt>

          {/* Upcoming Doctor Consultation Widget */}
          {nextConsultation && (
            <Card3DTilt className="rounded-3xl glass-card p-5 border border-white/80 bg-white/70 backdrop-blur-2xl shadow-[0_12px_36px_rgba(168,85,247,0.08)]">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                  Upcoming OB-GYN Consultation
                </span>
                <span className="text-[10px] font-bold text-naari-lavender-700 bg-naari-lavender-50 px-2 py-0.5 rounded-full border border-naari-lavender-200">
                  Confirmed
                </span>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-naari-lavender-600 to-indigo-600 text-white flex items-center justify-center font-bold text-xs shrink-0 shadow-soft-sm">
                  <Stethoscope className="w-5 h-5" />
                </div>
                <div className="min-w-0 flex-1">
                  <h4 className="text-xs font-bold text-slate-900 truncate">
                    {nextConsultation.doctorName}
                  </h4>
                  <p className="text-[11px] text-slate-500">
                    {nextConsultation.date} at {nextConsultation.timeSlot}
                  </p>
                </div>
              </div>
              <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between">
                <span className="text-[10px] text-slate-400 flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" /> Records Shared with Consent
                </span>
                <button
                  onClick={() => setActiveWomensPage('doctor-connect')}
                  className="text-xs font-semibold text-naari-lavender-700 hover:underline"
                >
                  View Details
                </button>
              </div>
            </Card3DTilt>
          )}
        </div>
      </div>
    </div>
  );
};
