import React, { useState } from 'react';
import { cycleWorkouts } from '../../data/mockData';
import { useNaari } from '../../context/NaariContext';
import { CyclePhase } from '../../types';
import { Card3DTilt } from '../../components/Card3DTilt';
import { CycleSyncedFitness3D } from '../../assets/illustrations';
import {
  Dumbbell,
  Sparkles,
  Flame,
  Clock,
  Play,
  Pause,
  RotateCcw,
  CheckCircle2,
  ChevronRight,
  TrendingUp,
  Heart,
  Calendar,
  Layers,
  HeartPulse,
  Activity,
  ShieldCheck,
  Stethoscope,
  ArrowRight,
  Zap,
  Check
} from 'lucide-react';
import confetti from 'canvas-confetti';

export const FitnessCoachPage: React.FC = () => {
  const {
    currentCyclePhase,
    user,
    todayLog,
    fitnessPlans,
    activeFitnessPlanHorizon,
    setActiveFitnessPlanHorizon,
    setActiveWomensPage,
    addToast
  } = useNaari();

  const [activeTab, setActiveTab] = useState<'daily_sync' | 'improvement_plan' | 'pelvic_health' | 'outcomes'>('daily_sync');
  const [activePhase, setActivePhase] = useState<CyclePhase>(currentCyclePhase);
  const [activeTimerSeconds, setActiveTimerSeconds] = useState(0);
  const [timerRunning, setTimerRunning] = useState(false);
  const [timerIntervalId, setTimerIntervalId] = useState<any>(null);
  const [completedExercises, setCompletedExercises] = useState<string[]>([]);

  const routine = cycleWorkouts[activePhase];
  const activePlan = fitnessPlans.find(p => p.horizonDays === activeFitnessPlanHorizon) || fitnessPlans[0];

  const toggleTimer = () => {
    if (timerRunning) {
      clearInterval(timerIntervalId);
      setTimerRunning(false);
    } else {
      const id = setInterval(() => {
        setActiveTimerSeconds(prev => prev + 1);
      }, 1000);
      setTimerIntervalId(id);
      setTimerRunning(true);
    }
  };

  const resetTimer = () => {
    clearInterval(timerIntervalId);
    setTimerRunning(false);
    setActiveTimerSeconds(0);
  };

  const formatTimer = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const remaining = secs % 60;
    return `${mins.toString().padStart(2, '0')}:${remaining.toString().padStart(2, '0')}`;
  };

  const toggleExerciseCheck = (name: string) => {
    if (completedExercises.includes(name)) {
      setCompletedExercises(prev => prev.filter(e => e !== name));
    } else {
      setCompletedExercises(prev => [...prev, name]);
      try {
        confetti({
          particleCount: 25,
          spread: 40,
          origin: { y: 0.8 },
          colors: ['#DA4475', '#9E71EB', '#F6D226'],
        });
      } catch (e) {}
    }
  };

  return (
    <div className="space-y-6 pb-12 relative animate-in fade-in bg-transparent">
      {/* Header Banner with 3D Tilt */}
      <Card3DTilt className="p-6 sm:p-8 rounded-3xl glass-card bg-white/70 backdrop-blur-2xl border border-white/80 shadow-[0_16px_40px_rgba(168,85,247,0.1)] flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-5">
          <div className="hidden sm:block shrink-0">
            <CycleSyncedFitness3D size={95} interactive={true} />
          </div>
          <div>
            <div className="flex items-center gap-2.5 mb-2">
              <div className="w-9 h-9 rounded-2xl bg-gradient-to-tr from-naari-lavender-600 via-rose-500 to-indigo-600 text-white flex items-center justify-center shadow-soft-sm">
                <Dumbbell className="w-5 h-5" />
              </div>
              <h1 className="font-serif font-black text-2xl sm:text-3xl text-slate-900 tracking-tight">
                Personal Fitness & Pelvic Wellness Coach
              </h1>
            </div>
            <p className="text-xs sm:text-sm text-slate-600 max-w-xl leading-relaxed">
              Adaptive cycle-synced workouts, 30/60/90-day metabolic plans, non-inflammatory PCOS protocols, and specialized pelvic floor down-training guidance.
            </p>
          </div>
        </div>

        {/* Top Tab Bar */}
        <div className="flex p-1.5 bg-white border border-slate-200 rounded-2xl shadow-soft-sm overflow-x-auto no-scrollbar shrink-0">
          <button
            onClick={() => setActiveTab('daily_sync')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition shrink-0 ${
              activeTab === 'daily_sync'
                ? 'bg-gradient-to-r from-naari-lavender-600 to-rose-500 text-white shadow-soft-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Today’s Phase Workout
          </button>
          <button
            onClick={() => setActiveTab('improvement_plan')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition shrink-0 ${
              activeTab === 'improvement_plan'
                ? 'bg-gradient-to-r from-naari-lavender-600 to-rose-500 text-white shadow-soft-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            30/60/90-Day Plans
          </button>
          <button
            onClick={() => setActiveTab('pelvic_health')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition shrink-0 ${
              activeTab === 'pelvic_health'
                ? 'bg-gradient-to-r from-naari-lavender-600 to-rose-500 text-white shadow-soft-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Pelvic Health Architecture
          </button>
          <button
            onClick={() => setActiveTab('outcomes')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition shrink-0 ${
              activeTab === 'outcomes'
                ? 'bg-gradient-to-r from-naari-lavender-600 to-rose-500 text-white shadow-soft-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Before & After
          </button>
        </div>
      </Card3DTilt>

      {/* TAB 1: DAILY PHASE WORKOUT */}
      {activeTab === 'daily_sync' && (
        <div className="space-y-5">
          {/* Phase Selector Pills */}
          <div className="flex gap-2.5 overflow-x-auto no-scrollbar">
            {(['Menstrual', 'Follicular', 'Ovulatory', 'Luteal'] as CyclePhase[]).map(phase => (
              <button
                key={phase}
                onClick={() => setActivePhase(phase)}
                className={`px-4 py-2.5 rounded-2xl text-xs font-bold transition shrink-0 ${
                  activePhase === phase
                    ? 'bg-slate-900 text-white shadow-soft-lg scale-105'
                    : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
                }`}
              >
                {phase} Phase
                {phase === currentCyclePhase && (
                  <span className="ml-2 text-[10px] bg-rose-500 text-white px-2 py-0.5 rounded-full font-bold">
                    Current Rhythm
                  </span>
                )}
              </button>
            ))}
          </div>

          {/* Routine Detail Card */}
          <Card3DTilt className="rounded-3xl glass-card p-6 sm:p-8 border border-naari-lavender-200 shadow-soft bg-white">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-slate-100">
              <div>
                <span className="text-[10px] font-bold text-naari-lavender-700 uppercase tracking-wider block">
                  {routine.phaseLabel}
                </span>
                <h2 className="font-serif font-black text-2xl text-slate-900 mt-0.5">
                  {routine.tagline}
                </h2>
                <p className="text-xs text-slate-500 mt-1">
                  Recommended: <span className="font-semibold text-slate-800">{routine.recommendedType}</span>
                </p>
              </div>

              {/* Quick Metrics & Interactive Timer */}
              <div className="flex items-center gap-3">
                <div className="p-3 rounded-2xl bg-naari-lavender-50 border border-naari-lavender-200 text-center">
                  <span className="text-[10px] text-slate-400 block font-bold">DURATION</span>
                  <span className="text-sm font-bold text-naari-lavender-800">{routine.durationMinutes} mins</span>
                </div>
                <div className="p-3 rounded-2xl bg-rose-50 border border-rose-200 text-center">
                  <span className="text-[10px] text-slate-400 block font-bold">EST. BURN</span>
                  <span className="text-sm font-bold text-rose-700">~{routine.burnCaloriesEst} kcal</span>
                </div>

                {/* Live Timer Widget */}
                <div className="flex items-center gap-2 p-2 rounded-2xl bg-slate-900 text-white shadow-soft-sm">
                  <Clock className="w-4 h-4 text-naari-lavender-300 ml-1.5" />
                  <span className="font-mono text-sm font-bold px-1">{formatTimer(activeTimerSeconds)}</span>
                  <button
                    onClick={toggleTimer}
                    className="p-1.5 rounded-xl bg-gradient-to-r from-naari-lavender-600 to-rose-500 hover:scale-105 transition text-white"
                  >
                    {timerRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                  </button>
                  <button
                    onClick={resetTimer}
                    className="p-1.5 rounded-xl hover:bg-slate-800 transition text-slate-400 hover:text-white"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>

            {/* Hormone Context Note */}
            <div className="my-4 p-4 rounded-2xl bg-slate-50 border border-slate-200/80 text-xs text-slate-600 flex items-start gap-3">
              <Sparkles className="w-4 h-4 text-naari-lavender-600 shrink-0 mt-0.5" />
              <div>
                <strong className="text-slate-900 font-semibold">Endocrine Advantage: </strong>
                {routine.hormoneContext}
              </div>
            </div>

            {/* Exercises List */}
            <div className="space-y-3 mt-6">
              <h4 className="font-serif font-bold text-base text-slate-900">
                Phase Movements & Form Directives
              </h4>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                {routine.exercises.map((ex, i) => {
                  const isDone = completedExercises.includes(ex.name);
                  return (
                    <div
                      key={i}
                      onClick={() => toggleExerciseCheck(ex.name)}
                      className={`p-4 rounded-2xl border transition-all cursor-pointer ${
                        isDone
                          ? 'border-emerald-300 bg-emerald-50/50 shadow-soft-sm'
                          : 'border-slate-200 bg-white hover:border-naari-lavender-300 hover:shadow-soft-sm'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-1.5">
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-md ${
                            ex.energyLevelMatch === 'High'
                              ? 'bg-rose-100 text-rose-700'
                              : ex.energyLevelMatch === 'Medium'
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-teal-100 text-teal-800'
                          }`}
                        >
                          {ex.energyLevelMatch} Energy Match
                        </span>
                        <div
                          className={`w-5 h-5 rounded-lg flex items-center justify-center ${
                            isDone ? 'bg-emerald-500 text-white' : 'border border-slate-300'
                          }`}
                        >
                          {isDone && <CheckCircle2 className="w-3.5 h-3.5" />}
                        </div>
                      </div>

                      <h5 className={`text-xs font-bold ${isDone ? 'line-through text-slate-500' : 'text-slate-900'}`}>
                        {ex.name}
                      </h5>

                      <div className="flex items-center gap-3 text-[11px] text-slate-500 my-1">
                        <span><strong>Sets:</strong> {ex.sets}</span>
                        <span>•</span>
                        <span><strong>Reps:</strong> {ex.repsOrDuration}</span>
                      </div>

                      <p className="text-[11px] text-slate-600 bg-slate-50 p-2.5 rounded-xl mt-1.5 border border-slate-100">
                        <strong className="text-slate-800">Form Tip:</strong> {ex.formTip}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          </Card3DTilt>
        </div>
      )}

      {/* TAB 2: PERSONALISED 30, 60 & 90-DAY IMPROVEMENT PLANS */}
      {activeTab === 'improvement_plan' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="font-serif font-bold text-base text-slate-900">
              Personalized Multi-Cycle Improvement Plans
            </h3>
            <div className="flex p-1 bg-white border border-slate-200 rounded-2xl shadow-soft-sm">
              {[30, 60, 90].map(h => (
                <button
                  key={h}
                  onClick={() => setActiveFitnessPlanHorizon(h as any)}
                  className={`px-4 py-2 rounded-xl text-xs font-bold transition ${
                    activeFitnessPlanHorizon === h
                      ? 'bg-slate-900 text-white shadow-soft-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {h}-Day Roadmap
                </button>
              ))}
            </div>
          </div>

          <Card3DTilt className="p-6 sm:p-8 rounded-3xl glass-card border border-naari-lavender-200 shadow-soft bg-white space-y-5">
            <div className="pb-4 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <span className="text-[10px] font-bold text-naari-lavender-700 uppercase tracking-widest block">
                  {activePlan.horizonDays}-DAY METABOLIC ROADMAP
                </span>
                <h3 className="font-serif font-black text-xl text-slate-900 mt-0.5">
                  {activePlan.title}
                </h3>
                <p className="text-xs text-slate-600 mt-1">
                  Focus: <strong>{activePlan.focusTheme}</strong>
                </p>
              </div>

              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 text-xs shadow-soft-sm">
                <span className="text-[10px] font-bold text-slate-400 block uppercase">Goal Target</span>
                <span className="font-bold text-slate-800">{activePlan.milestoneGoal}</span>
              </div>
            </div>

            <div className="space-y-3">
              <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                Progressive Weekly Phase Breakdown
              </h4>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {activePlan.weeklyPhases.map((phase, idx) => (
                  <div
                    key={idx}
                    className={`p-4 rounded-2xl border transition-all ${
                      phase.completed
                        ? 'border-emerald-300 bg-emerald-50/50 shadow-soft-sm'
                        : 'border-slate-200 bg-white'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-xs font-bold text-slate-900">{phase.week}</span>
                      <span
                        className={`text-[9px] font-bold px-2 py-0.5 rounded-full ${
                          phase.completed ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {phase.completed ? 'Completed' : 'Upcoming'}
                      </span>
                    </div>

                    <p className="text-xs text-slate-700 font-medium my-1">{phase.focus}</p>

                    <div className="mt-2 pt-2 border-t border-slate-100 text-[11px] text-slate-500 space-y-1">
                      <p><strong>Cycle-Aware Guideline:</strong> {phase.cycleSyncGuidance}</p>
                      <p><strong>Metabolic Support:</strong> {phase.metabolicProtocol}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </Card3DTilt>
        </div>
      )}

      {/* TAB 3: PELVIC HEALTH ARCHITECTURE */}
      {activeTab === 'pelvic_health' && (
        <Card3DTilt className="rounded-3xl glass-card p-6 sm:p-8 border border-slate-200 shadow-soft bg-white space-y-6">
          <div>
            <span className="text-[10px] font-bold text-naari-lavender-700 bg-naari-lavender-50 px-3 py-1 rounded-full uppercase tracking-wider border border-naari-lavender-200">
              PELVIC FLOOR NEUROMUSCULAR EDUCATION
            </span>
            <h3 className="font-serif font-black text-xl text-slate-900 mt-2">
              Pelvic Floor Tone & Somatic Release Architecture
            </h3>
            <p className="text-xs text-slate-600 mt-1 max-w-2xl leading-relaxed">
              The pelvic floor is not merely a muscle to squeeze with generic Kegels. Over 65% of women experiencing dysmenorrhea or pain suffer from a <strong>hypertonic (chronically tight/spasmodic)</strong> pelvic floor where aggressive Kegels worsen pelvic cramping.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Hypertonic Floor Education */}
            <div className="p-5 rounded-3xl border border-rose-200 bg-rose-50/50 space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="font-serif font-bold text-base text-rose-950">
                  Hypertonic Pelvic Floor (Too Tight)
                </h4>
                <span className="text-[10px] font-bold bg-rose-200 text-rose-800 px-2.5 py-0.5 rounded-full">
                  High Cramp Correlation
                </span>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                Muscles are in a chronic contracted state due to stress, posture, or recurring menstrual pain. Requires <strong>down-training</strong> (learning to fully release and lengthen) rather than Kegels.
              </p>
              <div className="p-3.5 rounded-2xl bg-white border border-rose-100 text-[11px] text-slate-700 space-y-1 shadow-soft-sm">
                <p><strong>Recommended Somatic Release:</strong> Happy Baby Pose, Deep Squats against a wall, and Diaphragmatic 360° ribcage breathing.</p>
                <p><strong>Avoid:</strong> Constant repetitive squeezing, holding stomach in (hourglass syndrome).</p>
              </div>
            </div>

            {/* Hypotonic Floor Education */}
            <div className="p-5 rounded-3xl border border-indigo-200 bg-indigo-50/50 space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="font-serif font-bold text-base text-indigo-950">
                  Hypotonic Pelvic Floor (Lax / Weak)
                </h4>
                <span className="text-[10px] font-bold bg-indigo-200 text-indigo-800 px-2.5 py-0.5 rounded-full">
                  Laxity / Postnatal Focus
                </span>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                Muscles lack sufficient resting tone, causing stress urinary leakage when sneezing or running, or feelings of vaginal heaviness.
              </p>
              <div className="p-3.5 rounded-2xl bg-white border border-indigo-100 text-[11px] text-slate-700 space-y-1 shadow-soft-sm">
                <p><strong>Recommended Protocol:</strong> Graduated transverse abdominis co-contractions, bridge holds with a block between knees, and slow elevator Kegels.</p>
              </div>
            </div>
          </div>

          {/* PT Referral Banner */}
          <div className="p-5 rounded-3xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <Stethoscope className="w-6 h-6 text-naari-lavender-600 shrink-0" />
              <div>
                <h5 className="text-xs font-bold text-slate-900">
                  Need a Specialized Pelvic Health Tele-Physio Consultation?
                </h5>
                <p className="text-[11px] text-slate-500">
                  Consult with Dr. Shreya Joshi, PT (Pelvic Floor & Urogynecological Rehabilitation Specialist).
                </p>
              </div>
            </div>
            <button
              onClick={() => setActiveWomensPage('doctor-connect')}
              className="px-5 py-2.5 rounded-2xl bg-gradient-to-r from-naari-lavender-600 to-rose-500 text-white text-xs font-bold hover:shadow-soft transition shrink-0 btn-shimmer"
            >
              Book Pelvic Physio
            </button>
          </div>
        </Card3DTilt>
      )}

      {/* TAB 4: BEFORE & AFTER OUTCOME METRICS */}
      {activeTab === 'outcomes' && (
        <Card3DTilt className="rounded-3xl glass-card p-6 sm:p-8 border border-slate-200 shadow-soft bg-white space-y-5">
          <div>
            <h3 className="font-serif font-bold text-base text-slate-900">
              Before & After Health Trajectory Tracking
            </h3>
            <p className="text-xs text-slate-500">
              Objectively measuring biological recovery across energy, sleep, cramps, and endurance.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {activePlan.beforeAndAfterMetrics.map((item, idx) => (
              <div
                key={idx}
                className="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-center space-y-1 shadow-soft-sm"
              >
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                  {item.metric}
                </span>

                <div className="flex items-center justify-center gap-2 my-2">
                  <div className="text-left">
                    <span className="text-[9px] text-slate-400 block">BASELINE</span>
                    <span className="text-xs font-semibold text-slate-500">{item.beforeValue}</span>
                  </div>
                  <ArrowRight className="w-3.5 h-3.5 text-slate-300" />
                  <div className="text-right">
                    <span className="text-[9px] text-emerald-600 font-bold block">CURRENT</span>
                    <span className="text-sm font-bold text-emerald-800">{item.currentValue}</span>
                  </div>
                </div>

                <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full inline-block border border-emerald-200">
                  Target: {item.targetValue}
                </span>
              </div>
            ))}
          </div>
        </Card3DTilt>
      )}
    </div>
  );
};
