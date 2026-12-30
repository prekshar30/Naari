import React, { useState } from 'react';
import { useNaari } from '../../context/NaariContext';
import { Card3DTilt } from '../../components/Card3DTilt';
import { FloatingGem3D } from '../../assets/illustrations/decorative/Decorative3DObjects';
import {
  Target,
  Sparkles,
  Droplets,
  Flame,
  Wind,
  Apple,
  Moon,
  CheckCircle2,
  Calendar,
  Gift,
  ArrowRight,
  Bell,
  Heart,
  Smile,
  ShieldCheck,
  Check,
  Award,
  Zap
} from 'lucide-react';
import confetti from 'canvas-confetti';

export const DailyMissionsPage: React.FC = () => {
  const { missions, completeMission, user, setActiveWomensPage, addToast } = useNaari();
  const [activeTab, setActiveTab] = useState<'today' | 'weekly_summary' | 'reminders'>('today');
  const [reminderHydration, setReminderHydration] = useState(true);
  const [reminderSeedCycling, setReminderSeedCycling] = useState(true);
  const [reminderBreathwork, setReminderBreathwork] = useState(true);
  const [reminderScreenFree, setReminderScreenFree] = useState(false);

  const completedCount = missions.filter(m => m.completed).length;
  const progressPercent = Math.round((completedCount / missions.length) * 100);

  const getIcon = (name: string) => {
    switch (name) {
      case 'Droplets':
        return Droplets;
      case 'Flame':
        return Flame;
      case 'Wind':
        return Wind;
      case 'Apple':
        return Apple;
      case 'Moon':
        return Moon;
      default:
        return Sparkles;
    }
  };

  const handleMissionClick = (id: string, currentlyCompleted: boolean) => {
    completeMission(id);
    if (!currentlyCompleted) {
      confetti({
        particleCount: 40,
        spread: 60,
        origin: { y: 0.7 },
        colors: ['#c084fc', '#f472b6', '#fbbf24', '#34d399']
      });
    }
  };

  const handleSaveReminders = () => {
    addToast('success', 'Compassionate Reminders Updated', 'Gentle notifications configured for your biological rhythm.');
  };

  return (
    <div className="relative min-h-screen space-y-8 pb-16">
      {/* Hero Banner with 3D Gem */}
      <div className="relative overflow-hidden rounded-3xl p-8 glass-lavender border border-white/80 shadow-[0_16px_40px_rgba(168,85,247,0.1)] bg-white/75 backdrop-blur-2xl">
        <div className="absolute -top-16 -right-16 w-64 h-64 bg-gradient-to-br from-purple-400/20 to-pink-400/20 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-pink-100/70 border border-pink-300 text-pink-900 text-[11px] font-bold uppercase tracking-wider">
              <Target className="w-3.5 h-3.5 text-pink-600" />
              <span>Bio-Rhythmic Daily Harmony</span>
            </div>
            <h1 className="font-serif font-black text-3xl md:text-4xl text-slate-900 tracking-tight">
              Daily Health Missions & Compassionate Rhythm
            </h1>
            <p className="text-sm text-slate-600 max-w-2xl leading-relaxed">
              Habits synchronized with your internal ovarian clock. Earn <strong className="text-purple-900">CycleCare Gems</strong> to redeem organic care products, supplements, and diagnostic vouchers.
            </p>
          </div>

          <div className="flex items-center gap-4 shrink-0">
            <FloatingGem3D size={95} />
            {/* Navigation Pill Tabs */}
            <div className="flex p-1.5 bg-white/85 backdrop-blur-md rounded-2xl border border-purple-200/60 shadow-soft self-start md:self-auto overflow-x-auto no-scrollbar">
            <button
              onClick={() => setActiveTab('today')}
              className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all shrink-0 ${
                activeTab === 'today'
                  ? 'bg-gradient-to-r from-purple-600 to-pink-500 text-white shadow-md'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-purple-50/50'
              }`}
            >
              Today’s Missions
            </button>
            <button
              onClick={() => setActiveTab('weekly_summary')}
              className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all shrink-0 ${
                activeTab === 'weekly_summary'
                  ? 'bg-gradient-to-r from-purple-600 to-pink-500 text-white shadow-md'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-purple-50/50'
              }`}
            >
              Weekly Harmony
            </button>
            <button
              onClick={() => setActiveTab('reminders')}
              className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all shrink-0 flex items-center gap-1.5 ${
                activeTab === 'reminders'
                  ? 'bg-gradient-to-r from-purple-600 to-pink-500 text-white shadow-md'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-purple-50/50'
              }`}
            >
              <Bell className="w-3.5 h-3.5" />
              <span>Reminders</span>
            </button>
          </div>
        </div>
      </div>
    </div>

      {/* Compassionate Support Banner (Zero-Shaming Guarantee) */}
      <div className="p-4 rounded-2xl bg-gradient-to-r from-purple-50 via-pink-50 to-amber-50 border border-purple-200/70 flex items-center justify-between gap-4 text-xs shadow-sm">
        <div className="flex items-center gap-2.5 text-slate-800">
          <Heart className="w-4 h-4 text-pink-500 shrink-0 animate-pulse" />
          <span>
            <strong className="text-purple-900">Zero-Shaming Health Philosophy:</strong> Listening to your body is always more important than rigid adherence. If your energy was low today, rest was your true healing mission.
          </span>
        </div>
        <span className="text-[10px] font-black text-purple-700 bg-white px-3 py-1 rounded-full shadow-sm shrink-0 border border-purple-100">
          Gentle Guidance
        </span>
      </div>

      {activeTab === 'today' && (
        <div className="space-y-6">
          {/* Progress Bar & Streak Card */}
          <Card3DTilt>
            <div className="p-7 rounded-3xl glass-card border border-white/80 shadow-[0_16px_40px_rgba(168,85,247,0.08)] bg-white/75 backdrop-blur-2xl space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h3 className="font-serif font-black text-xl text-slate-900">
                    Today’s Rhythm Fulfillment ({completedCount} / {missions.length} Missions Completed)
                  </h3>
                  <p className="text-xs text-slate-500">
                    {progressPercent === 100
                      ? '✨ 100% complete! Your hormonal wellness rhythm is beautifully nurtured today.'
                      : 'Every small action gently supports your cellular energy and endocrine health.'}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-serif font-black text-2xl text-purple-900 font-mono">
                    {progressPercent}%
                  </span>
                </div>
              </div>

              <div className="w-full bg-slate-100 h-3.5 rounded-full overflow-hidden p-0.5">
                <div
                  className="bg-gradient-to-r from-purple-600 via-pink-500 to-emerald-500 h-full rounded-full transition-all duration-700 shadow-sm"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
            </div>
          </Card3DTilt>

          {/* Missions Grid */}
          <div className="space-y-3">
            <h3 className="font-serif font-black text-lg text-slate-900 px-1">
              Active Missions for Current Phase
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {missions.map(mission => {
                const Icon = getIcon(mission.iconName);
                return (
                  <Card3DTilt key={mission.id}>
                    <div
                      onClick={() => handleMissionClick(mission.id, mission.completed)}
                      className={`p-6 rounded-3xl border transition-all duration-300 cursor-pointer flex items-center justify-between gap-4 ${
                        mission.completed
                          ? 'border-emerald-300 bg-emerald-50/70 shadow-md ring-2 ring-emerald-100 backdrop-blur-xl'
                          : 'border-white/80 bg-white/75 backdrop-blur-xl hover:border-purple-300 shadow-[0_8px_24px_rgba(168,85,247,0.06)] hover:shadow-soft-lg'
                      }`}
                    >
                      <div className="flex items-center gap-4 min-w-0">
                        <div
                          className={`w-14 h-14 rounded-2xl flex items-center justify-center shrink-0 transition-transform duration-300 ${
                            mission.completed
                              ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-200 scale-105'
                              : 'bg-purple-50 text-purple-600 border border-purple-100'
                          }`}
                        >
                          {mission.completed ? <Check className="w-7 h-7 stroke-[3]" /> : <Icon className="w-7 h-7 stroke-[1.75]" />}
                        </div>

                        <div className="min-w-0">
                          <span className="text-[10px] font-black text-slate-400 uppercase tracking-wider block">
                            {mission.category}
                          </span>
                          <h4
                            className={`text-sm font-bold truncate ${
                              mission.completed ? 'line-through text-slate-500' : 'text-slate-900'
                            }`}
                          >
                            {mission.title}
                          </h4>
                          <p className="text-xs text-slate-500 mt-1">
                            Target: {mission.target} {mission.unit} • Progress: {mission.current} {mission.unit}
                          </p>
                        </div>
                      </div>

                      <div className="text-right shrink-0">
                        <span
                          className={`text-xs font-black px-3.5 py-1.5 rounded-full block shadow-sm ${
                            mission.completed
                              ? 'bg-emerald-100 text-emerald-900 border border-emerald-200'
                              : 'bg-gradient-to-r from-purple-100 to-pink-100 text-purple-900 border border-purple-200'
                          }`}
                        >
                          +{mission.gemsReward} Gems
                        </span>
                        <span className="text-[10px] font-bold text-slate-400 mt-1.5 block">
                          {mission.completed ? 'Completed ✓' : 'Tap to Complete'}
                        </span>
                      </div>
                    </div>
                  </Card3DTilt>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'weekly_summary' && (
        <Card3DTilt>
          <div className="rounded-3xl glass-card p-8 border border-purple-200/50 shadow-soft-xl bg-white space-y-6">
            <div>
              <h3 className="font-serif font-black text-xl text-slate-900">
                Weekly Harmony & Habit Summary (Nov 22 – Nov 28)
              </h3>
              <p className="text-xs text-slate-500">
                A holistic review of your biological rhythm compliance and rest days.
              </p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-center">
              <div className="p-5 rounded-2xl bg-emerald-50/80 border border-emerald-200">
                <span className="text-[10px] uppercase font-black text-emerald-800 tracking-wider">Missions Completed</span>
                <span className="font-serif font-black text-3xl text-emerald-950 block my-1">34 / 42</span>
                <span className="text-xs text-emerald-700 font-bold">81% Consistency</span>
              </div>
              <div className="p-5 rounded-2xl bg-purple-50/80 border border-purple-200">
                <span className="text-[10px] uppercase font-black text-purple-800 tracking-wider">Rest & Recovery Days</span>
                <span className="font-serif font-black text-3xl text-purple-950 block my-1">2 Days</span>
                <span className="text-xs text-purple-700 font-bold">Honored Menstrual Winter</span>
              </div>
              <div className="p-5 rounded-2xl bg-pink-50/80 border border-pink-200">
                <span className="text-[10px] uppercase font-black text-pink-800 tracking-wider">CycleCare Gems Earned</span>
                <span className="font-serif font-black text-3xl text-pink-950 block my-1">+340</span>
                <span className="text-xs text-pink-700 font-bold">Loyalty Sanctuary</span>
              </div>
              <div className="p-5 rounded-2xl bg-cyan-50/80 border border-cyan-200">
                <span className="text-[10px] uppercase font-black text-cyan-800 tracking-wider">Total Hydration</span>
                <span className="font-serif font-black text-3xl text-cyan-950 block my-1">16.4 L</span>
                <span className="text-xs text-cyan-700 font-bold">Metabolic Shield</span>
              </div>
            </div>
          </div>
        </Card3DTilt>
      )}

      {activeTab === 'reminders' && (
        <Card3DTilt>
          <div className="rounded-3xl glass-card p-8 border border-purple-200/50 shadow-soft-xl bg-white space-y-6 max-w-xl mx-auto">
            <div>
              <h3 className="font-serif font-black text-xl text-slate-900">
                Compassionate Timing & Reminders
              </h3>
              <p className="text-xs text-slate-500">
                Choose gentle reminders that align with your daily schedule:
              </p>
            </div>

            <div className="space-y-3">
              {[
                {
                  title: 'Mid-Morning Hydration & Amla Tonic',
                  time: '11:00 AM',
                  checked: reminderHydration,
                  setFn: setReminderHydration,
                },
                {
                  title: 'Follicular Seed Cycling Reminder (Flax + Pumpkin)',
                  time: '01:30 PM (With Lunch)',
                  checked: reminderSeedCycling,
                  setFn: setReminderSeedCycling,
                },
                {
                  title: 'Evening Vagus Nerve Breathwork Pacing',
                  time: '07:30 PM',
                  checked: reminderBreathwork,
                  setFn: setReminderBreathwork,
                },
                {
                  title: '30-Minute Screen-Free Bedroom Wind Down',
                  time: '10:15 PM',
                  checked: reminderScreenFree,
                  setFn: setReminderScreenFree,
                },
              ].map((item, idx) => (
                <label
                  key={idx}
                  className="p-4 rounded-2xl border border-slate-200 bg-slate-50/60 flex items-center justify-between cursor-pointer hover:bg-purple-50/40 hover:border-purple-200 transition-all"
                >
                  <div>
                    <span className="text-xs font-black text-slate-900 block">{item.title}</span>
                    <span className="text-[11px] text-slate-500 font-medium">{item.time}</span>
                  </div>
                  <input
                    type="checkbox"
                    checked={item.checked}
                    onChange={e => item.setFn(e.target.checked)}
                    className="w-5 h-5 accent-purple-600 cursor-pointer rounded-lg"
                  />
                </label>
              ))}
            </div>

            <button
              onClick={handleSaveReminders}
              className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-purple-600 to-pink-500 hover:from-purple-700 hover:to-pink-600 text-white font-black text-xs uppercase tracking-widest shadow-soft hover:shadow-soft-lg transition-all"
            >
              Save Notification Preferences
            </button>
          </div>
        </Card3DTilt>
      )}
    </div>
  );
};
