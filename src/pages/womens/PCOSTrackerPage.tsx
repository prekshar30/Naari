import React, { useState } from 'react';
import { useNaari } from '../../context/NaariContext';
import { Card3DTilt } from '../../components/Card3DTilt';
import { PCOSRemission3D } from '../../assets/illustrations';
import { calculatePCOSRiskScore } from '../../services/pcosRiskService';
import {
  Activity,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  TrendingDown,
  TrendingUp,
  Layers,
  HeartPulse,
  ShieldCheck,
  FileSpreadsheet,
  Stethoscope,
  ChevronRight,
  Flame,
  Check,
  Sliders,
  Info,
  BarChart3,
  HelpCircle
} from 'lucide-react';

export const PCOSTrackerPage: React.FC = () => {
  const { pcosData, updatePCOS, setActiveWomensPage, addToast } = useNaari();

  // Interactive Calibrator Drawer / Mode
  const [showCalibrator, setShowCalibrator] = useState<boolean>(false);

  // Dynamic AI Prediction Risk Evaluation
  const riskEval = calculatePCOSRiskScore(pcosData);

  const toggleRotterdam = (key: keyof typeof pcosData.rotterdamCriteria) => {
    const nextVal = !pcosData.rotterdamCriteria[key];
    updatePCOS({
      rotterdamCriteria: {
        ...pcosData.rotterdamCriteria,
        [key]: nextVal,
      },
    });
    addToast('info', 'Rotterdam Criteria Updated', `${key}: ${nextVal ? 'Present' : 'Resolved'}`);
  };

  const togglePillar = (pillarKey: keyof typeof pcosData.lifestylePillars) => {
    const nextVal = !pcosData.lifestylePillars[pillarKey];
    updatePCOS({
      lifestylePillars: {
        ...pcosData.lifestylePillars,
        [pillarKey]: nextVal,
      },
    });
    addToast('success', 'PCOS Pillar Updated', `${nextVal ? 'Shield Active' : 'Shield Inactive'}`);
  };

  const handleUpdateBiomarker = (updates: Partial<typeof pcosData>) => {
    updatePCOS(updates);
  };

  const positiveCriteriaCount = Object.values(pcosData.rotterdamCriteria).filter(Boolean).length;
  const isRotterdamPositive = positiveCriteriaCount >= 2;

  return (
    <div className="space-y-6 pb-16 relative animate-in fade-in bg-transparent">
      {/* Title & Status Banner with 3D Tilt */}
      <Card3DTilt className="p-6 sm:p-8 rounded-3xl glass-card bg-white/75 backdrop-blur-2xl border border-white/80 shadow-[0_16px_40px_rgba(168,85,247,0.1)] flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex items-center gap-5">
          <div className="hidden sm:block shrink-0">
            <PCOSRemission3D size={95} interactive={true} />
          </div>
          <div>
            <div className="flex items-center gap-2.5 mb-2">
              <div className="w-9 h-9 rounded-2xl bg-gradient-to-tr from-naari-lavender-600 to-rose-500 text-white flex items-center justify-center shadow-soft-sm">
                <Activity className="w-5 h-5" />
              </div>
              <h1 className="font-serif font-black text-2xl sm:text-3xl text-slate-900 tracking-tight">
                PCOS / PCOD Clinical Sanctuary
              </h1>
            </div>
            <p className="text-xs sm:text-sm text-slate-600 max-w-xl leading-relaxed">
              Rotterdam Diagnostic Criteria stratification, AI Prediction Risk Scale, LH:FSH pituitary ratio tracking, hirsutism assessment, and ovarian follicular ultrasound logs.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="p-3.5 rounded-2xl bg-white/95 border border-naari-lavender-200 text-right shadow-soft-sm">
            <span className="text-[10px] font-bold text-slate-400 block uppercase">
              Current Clinical State
            </span>
            <span className={`text-sm font-bold flex items-center gap-1.5 mt-0.5 ${riskEval.score < 30 ? 'text-emerald-700' : riskEval.score < 60 ? 'text-amber-700' : 'text-rose-700'}`}>
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              {riskEval.riskRateLabel} ({riskEval.score}%)
            </span>
          </div>
          <button
            onClick={() => setActiveWomensPage('doctor-connect')}
            className="px-5 py-3.5 rounded-2xl bg-gradient-to-r from-naari-lavender-600 to-rose-500 text-white text-xs font-bold shadow-soft hover:shadow-soft-lg transition btn-shimmer"
          >
            Review with Endocrinologist
          </button>
        </div>
      </Card3DTilt>

      {/* ======================================================== */}
      {/* SIGNATURE SECTION: PCOS/PCOD AI PREDICTION RISK SCALE & SCORE */}
      {/* ======================================================== */}
      <Card3DTilt className="p-6 sm:p-8 rounded-3xl glass-card bg-white/90 backdrop-blur-2xl border border-white/80 shadow-[0_16px_40px_rgba(168,85,247,0.12)] space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-purple-100">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="px-3 py-1 rounded-full bg-purple-100 text-purple-800 text-[10px] font-black uppercase tracking-wider flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-purple-600" />
                AI Prediction Risk Engine
              </span>
              <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold border ${riskEval.statusBadge}`}>
                {riskEval.riskRateLabel}
              </span>
            </div>
            <h2 className="font-serif font-black text-xl sm:text-2xl text-slate-900 tracking-tight">
              PCOS / PCOD AI Risk Stratification & Predictive Scale
            </h2>
            <p className="text-xs text-slate-500 max-w-2xl leading-relaxed">
              Synthesized multi-factorial AI risk model correlating your Rotterdam diagnostic criteria, pituitary LH:FSH balance, fasting insulin, hirsutism score, and protective lifestyle compliance.
            </p>
          </div>

          <div className="flex items-center gap-2 self-start md:self-auto">
            <button
              onClick={() => setShowCalibrator(!showCalibrator)}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-purple-50 hover:bg-purple-100 border border-purple-200 text-purple-700 text-xs font-bold transition shadow-soft-sm"
            >
              <Sliders className="w-3.5 h-3.5" />
              <span>{showCalibrator ? 'Hide Biomarker Sliders' : 'Calibrate Biomarkers'}</span>
            </button>
          </div>
        </div>

        {/* Top Highlight: Big Score + Dynamic Scale Bar */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          {/* Big Score Display (4 Columns) */}
          <div className="lg:col-span-4 p-6 rounded-3xl bg-gradient-to-br from-purple-50/80 via-white to-pink-50/80 border border-purple-200 shadow-soft-sm flex flex-col justify-between h-full">
            <div>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">
                AI PREDICTION RISK SCORE
              </span>
              <div className="flex items-baseline gap-2 my-2">
                <span className="font-serif font-black text-5xl sm:text-6xl text-slate-900 font-mono tracking-tight">
                  {riskEval.score}%
                </span>
                <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                  Risk Rate
                </span>
              </div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-extrabold border shadow-sm"
                style={{
                  backgroundColor: riskEval.score < 30 ? '#ECFDF5' : riskEval.score < 60 ? '#FFFBEB' : riskEval.score < 80 ? '#FFF7ED' : '#FFF1F2',
                  borderColor: riskEval.riskColor,
                  color: riskEval.riskColor,
                }}
              >
                <span className="w-2 h-2 rounded-full animate-pulse" style={{ backgroundColor: riskEval.riskColor }} />
                <span>{riskEval.riskLevel}</span>
              </div>
            </div>

            <p className="text-[11px] text-slate-600 mt-4 leading-relaxed italic bg-white/70 p-3 rounded-2xl border border-purple-100">
              "{riskEval.clinicalAdvice}"
            </p>
          </div>

          {/* Interactive Multi-Tier Color-Coded Risk Scale (8 Columns) */}
          <div className="lg:col-span-8 p-6 rounded-3xl bg-white border border-purple-100 shadow-soft-sm space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-serif font-bold text-sm text-slate-900">
                  Continuous Clinical Risk Scale
                </h3>
                <p className="text-[11px] text-slate-400">
                  Visual indicator positioned dynamically according to current metabolic & Rotterdam state
                </p>
              </div>
              <span className="text-xs font-bold text-purple-700 font-mono bg-purple-50 px-2.5 py-1 rounded-lg border border-purple-200">
                Score: {riskEval.score} / 100
              </span>
            </div>

            {/* Continuous Color-Coded Scale Bar with Pointer */}
            <div className="relative pt-8 pb-3">
              {/* Dynamic Floating Tooltip Needle */}
              <div
                className="absolute top-0 transition-all duration-500 -translate-x-1/2 flex flex-col items-center pointer-events-none z-10"
                style={{ left: `${Math.max(4, Math.min(96, riskEval.score))}%` }}
              >
                <div
                  className="px-2.5 py-1 rounded-lg text-white font-mono font-black text-[11px] shadow-soft-lg flex items-center gap-1 whitespace-nowrap"
                  style={{ backgroundColor: riskEval.riskColor }}
                >
                  <span>{riskEval.score}%</span>
                  <span className="text-[9px] font-sans font-bold uppercase tracking-tight">Rate</span>
                </div>
                {/* Needle downward triangle */}
                <div
                  className="w-0 h-0 border-l-[5px] border-l-transparent border-r-[5px] border-r-transparent border-t-[5px]"
                  style={{ borderTopColor: riskEval.riskColor }}
                />
              </div>

              {/* Multi-Segment Color Scale Track */}
              <div className="h-4 rounded-full overflow-hidden flex shadow-inner border border-slate-200/80 bg-slate-100">
                {/* Zone 1: Low Risk (0 - 29%) */}
                <div
                  className="h-full bg-gradient-to-r from-emerald-400 to-emerald-500 relative transition-all"
                  style={{ width: '30%' }}
                  title="Low Risk / Remission: 0% - 29%"
                />
                {/* Zone 2: Moderate Risk (30 - 59%) */}
                <div
                  className="h-full bg-gradient-to-r from-amber-400 to-amber-500 relative transition-all"
                  style={{ width: '30%' }}
                  title="Moderate Risk: 30% - 59%"
                />
                {/* Zone 3: Elevated Risk (60 - 79%) */}
                <div
                  className="h-full bg-gradient-to-r from-orange-400 to-orange-500 relative transition-all"
                  style={{ width: '20%' }}
                  title="Elevated Risk: 60% - 79%"
                />
                {/* Zone 4: High Clinical Risk (80 - 100%) */}
                <div
                  className="h-full bg-gradient-to-r from-rose-500 to-rose-600 relative transition-all"
                  style={{ width: '20%' }}
                  title="High Clinical Risk: 80% - 100%"
                />
              </div>

              {/* Indicator Circle Ring in the track */}
              <div
                className="absolute top-8 w-6 h-6 rounded-full bg-white border-4 shadow-soft transition-all duration-500 -translate-x-1/2 -translate-y-1"
                style={{
                  left: `${Math.max(4, Math.min(96, riskEval.score))}%`,
                  borderColor: riskEval.riskColor,
                }}
              />

              {/* Numerical Ticks & Labels */}
              <div className="flex justify-between text-[10px] font-mono font-bold text-slate-400 mt-3 pt-1 border-t border-slate-100">
                <span>0%</span>
                <span className="text-emerald-700">30% (Low)</span>
                <span className="text-amber-700">60% (Moderate)</span>
                <span className="text-orange-700">80% (Elevated)</span>
                <span className="text-rose-700">100% (High)</span>
              </div>
            </div>

            {/* 4 Scale Segment Cards */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2">
              {riskEval.scaleBands.map(band => {
                const isCurrentBand = riskEval.score >= band.min && riskEval.score <= band.max;
                return (
                  <div
                    key={band.label}
                    className={`p-2.5 rounded-2xl border text-center transition-all ${
                      isCurrentBand
                        ? 'bg-purple-50/80 border-purple-300 shadow-soft-sm ring-2 ring-purple-400'
                        : 'bg-slate-50/60 border-slate-200/60 opacity-75'
                    }`}
                  >
                    <div className="flex items-center justify-center gap-1.5 mb-1">
                      <span className="w-2 h-2 rounded-full" style={{ backgroundColor: band.color }} />
                      <span className={`text-[10px] font-extrabold ${band.textClass}`}>
                        {band.label}
                      </span>
                    </div>
                    <span className="text-[10px] font-mono text-slate-500 block">
                      {band.range}
                    </span>
                    {isCurrentBand && (
                      <span className="inline-block mt-1 px-1.5 py-0.5 rounded-md bg-purple-600 text-white font-black text-[8px] uppercase tracking-wider">
                        Current Rate
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* 4 Contributing Diagnostic Breakdown Meters */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 pt-2">
          {/* Factor 1: Rotterdam Findings */}
          <div className="p-3.5 rounded-2xl bg-slate-50/90 border border-slate-200 space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-slate-700 flex items-center gap-1">
                <Layers className="w-3.5 h-3.5 text-purple-600" /> Rotterdam Impact
              </span>
              <span className="font-mono font-bold text-purple-700">
                +{riskEval.breakdown.rotterdamPoints}%
              </span>
            </div>
            <div className="h-1.5 rounded-full bg-slate-200 overflow-hidden">
              <div
                className="h-full bg-purple-600 rounded-full"
                style={{ width: `${(riskEval.breakdown.rotterdamPoints / 48) * 100}%` }}
              />
            </div>
            <span className="text-[10px] text-slate-500 block">
              {riskEval.breakdown.rotterdamCount} of 3 diagnostic features active
            </span>
          </div>

          {/* Factor 2: LH:FSH Pituitary Signal */}
          <div className="p-3.5 rounded-2xl bg-slate-50/90 border border-slate-200 space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-slate-700 flex items-center gap-1">
                <HeartPulse className="w-3.5 h-3.5 text-indigo-600" /> Pituitary Ratio
              </span>
              <span className="font-mono font-bold text-indigo-700">
                +{riskEval.breakdown.lhFshPoints}%
              </span>
            </div>
            <div className="h-1.5 rounded-full bg-slate-200 overflow-hidden">
              <div
                className="h-full bg-indigo-600 rounded-full"
                style={{ width: `${(riskEval.breakdown.lhFshPoints / 20) * 100}%` }}
              />
            </div>
            <span className="text-[10px] text-slate-500 block">
              LH:FSH {pcosData.lhFshRatio}:1 ({pcosData.lhFshRatio <= 1.5 ? 'Normalized' : 'Inverted'})
            </span>
          </div>

          {/* Factor 3: Metabolic & Insulin Resistance */}
          <div className="p-3.5 rounded-2xl bg-slate-50/90 border border-slate-200 space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-slate-700 flex items-center gap-1">
                <Activity className="w-3.5 h-3.5 text-amber-600" /> Insulin & Glycemic
              </span>
              <span className="font-mono font-bold text-amber-700">
                +{riskEval.breakdown.metabolicPoints}%
              </span>
            </div>
            <div className="h-1.5 rounded-full bg-slate-200 overflow-hidden">
              <div
                className="h-full bg-amber-500 rounded-full"
                style={{ width: `${(riskEval.breakdown.metabolicPoints / 18) * 100}%` }}
              />
            </div>
            <span className="text-[10px] text-slate-500 block">
              Fasting Insulin {pcosData.fastingInsulinUiuMl} µIU/mL • HbA1c {pcosData.hba1cPercent}%
            </span>
          </div>

          {/* Factor 4: Active Protective Lifestyle Shielding */}
          <div className="p-3.5 rounded-2xl bg-emerald-50/70 border border-emerald-200 space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-emerald-900 flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" /> Lifestyle Shield
              </span>
              <span className="font-mono font-bold text-emerald-700">
                -{riskEval.breakdown.protectiveDeduction}%
              </span>
            </div>
            <div className="h-1.5 rounded-full bg-emerald-200 overflow-hidden">
              <div
                className="h-full bg-emerald-600 rounded-full"
                style={{ width: `${(riskEval.breakdown.activePillarsCount / 4) * 100}%` }}
              />
            </div>
            <span className="text-[10px] text-emerald-700 font-medium block">
              {riskEval.breakdown.activePillarsCount} of 4 active protective pillars
            </span>
          </div>
        </div>

        {/* Optional Interactive Biomarker Calibrator Drawer */}
        {showCalibrator && (
          <div className="p-5 rounded-2xl bg-purple-50/50 border border-purple-200 space-y-4 animate-in fade-in">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Sliders className="w-4 h-4 text-purple-700" />
                <h4 className="font-serif font-bold text-sm text-slate-900">
                  Interactive Biomarker Risk Simulator
                </h4>
              </div>
              <span className="text-[10px] text-slate-500">
                Adjust sliders to simulate how lab changes alter your AI risk score
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
              {/* Slider 1: LH:FSH Ratio */}
              <div className="p-3 bg-white rounded-xl border border-purple-100 shadow-sm space-y-1.5">
                <div className="flex justify-between font-bold text-slate-700">
                  <span>LH:FSH Ratio</span>
                  <span className="text-purple-700 font-mono">{pcosData.lhFshRatio} : 1</span>
                </div>
                <input
                  type="range"
                  min="0.8"
                  max="3.5"
                  step="0.1"
                  value={pcosData.lhFshRatio}
                  onChange={e => handleUpdateBiomarker({ lhFshRatio: Number(e.target.value) })}
                  className="w-full accent-purple-600 cursor-pointer"
                />
                <div className="flex justify-between text-[9px] text-slate-400">
                  <span>0.8 (Optimal)</span>
                  <span>2.0 (Threshold)</span>
                  <span>3.5 (High)</span>
                </div>
              </div>

              {/* Slider 2: Ferriman-Gallwey Score */}
              <div className="p-3 bg-white rounded-xl border border-purple-100 shadow-sm space-y-1.5">
                <div className="flex justify-between font-bold text-slate-700">
                  <span>Hirsutism Score (0-36)</span>
                  <span className="text-purple-700 font-mono">{pcosData.hirsutismScoreFerrimanGallwey} / 36</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="36"
                  step="1"
                  value={pcosData.hirsutismScoreFerrimanGallwey}
                  onChange={e => handleUpdateBiomarker({ hirsutismScoreFerrimanGallwey: Number(e.target.value) })}
                  className="w-full accent-purple-600 cursor-pointer"
                />
                <div className="flex justify-between text-[9px] text-slate-400">
                  <span>0 (Normal)</span>
                  <span>8 (Mild)</span>
                  <span>16+ (Severe)</span>
                </div>
              </div>

              {/* Slider 3: Fasting Insulin */}
              <div className="p-3 bg-white rounded-xl border border-purple-100 shadow-sm space-y-1.5">
                <div className="flex justify-between font-bold text-slate-700">
                  <span>Fasting Insulin</span>
                  <span className="text-purple-700 font-mono">{pcosData.fastingInsulinUiuMl} µIU/mL</span>
                </div>
                <input
                  type="range"
                  min="2"
                  max="30"
                  step="0.5"
                  value={pcosData.fastingInsulinUiuMl}
                  onChange={e => handleUpdateBiomarker({ fastingInsulinUiuMl: Number(e.target.value) })}
                  className="w-full accent-purple-600 cursor-pointer"
                />
                <div className="flex justify-between text-[9px] text-slate-400">
                  <span>&lt; 5 (Sensitive)</span>
                  <span>10 (Normal)</span>
                  <span>25+ (Resistant)</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </Card3DTilt>

      {/* Grid: Rotterdam Criteria Card & Biomarker Dynamics */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Rotterdam Criteria Evaluation (6 Columns) */}
        <Card3DTilt className="lg:col-span-6 rounded-3xl glass-card p-6 border border-naari-lavender-200 shadow-soft space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-naari-lavender-100 text-naari-lavender-700 flex items-center justify-center">
                <Layers className="w-4 h-4" />
              </div>
              <div>
                <h3 className="font-serif font-bold text-base text-slate-900">
                  Rotterdam Diagnostic Consensus
                </h3>
                <p className="text-[10px] text-slate-400">International Clinical Standard</p>
              </div>
            </div>
            <span
              className={`text-[10px] font-bold px-3 py-1 rounded-full ${
                isRotterdamPositive
                  ? 'bg-amber-100 text-amber-800 border border-amber-300'
                  : 'bg-emerald-100 text-emerald-800 border border-emerald-200'
              }`}
            >
              {positiveCriteriaCount} of 3 Criteria Present
            </span>
          </div>

          <p className="text-xs text-slate-500 leading-relaxed">
            A clinical diagnosis of PCOS requires at least 2 out of 3 features in the Rotterdam criteria. Tap to toggle your latest clinical findings:
          </p>

          <div className="space-y-3">
            {/* Criterion 1 */}
            <div
              onClick={() => toggleRotterdam('oligoAnovulation')}
              className={`p-4 rounded-2xl border cursor-pointer transition-all ${
                pcosData.rotterdamCriteria.oligoAnovulation
                  ? 'border-naari-lavender-400 bg-naari-lavender-50/80 text-slate-900 shadow-soft-sm'
                  : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
              }`}
            >
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-bold text-slate-900">1. Oligo- or Anovulation</h4>
                {pcosData.rotterdamCriteria.oligoAnovulation ? (
                  <CheckCircle2 className="w-4 h-4 text-naari-lavender-600" />
                ) : (
                  <span className="text-[10px] text-slate-400 font-medium">Inactive</span>
                )}
              </div>
              <p className="text-[11px] text-slate-500 mt-1 leading-relaxed">
                Irregular, delayed (&gt;35 days), or absent menstrual bleeding cycles. Currently regulated through lifestyle protocol.
              </p>
            </div>

            {/* Criterion 2 */}
            <div
              onClick={() => toggleRotterdam('hyperandrogenism')}
              className={`p-4 rounded-2xl border cursor-pointer transition-all ${
                pcosData.rotterdamCriteria.hyperandrogenism
                  ? 'border-rose-400 bg-rose-50/80 text-slate-900 shadow-soft-sm'
                  : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
              }`}
            >
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-bold text-slate-900">2. Clinical / Biochemical Hyperandrogenism</h4>
                {pcosData.rotterdamCriteria.hyperandrogenism ? (
                  <CheckCircle2 className="w-4 h-4 text-rose-600" />
                ) : (
                  <span className="text-[10px] text-slate-400 font-medium">Inactive</span>
                )}
              </div>
              <p className="text-[11px] text-slate-500 mt-1 leading-relaxed">
                Elevated free testosterone, DHEA-S, or visible signs (hirsutism, hormonal jawline acne, androgenic hair thinning).
              </p>
            </div>

            {/* Criterion 3 */}
            <div
              onClick={() => toggleRotterdam('polycysticOvaries')}
              className={`p-4 rounded-2xl border cursor-pointer transition-all ${
                pcosData.rotterdamCriteria.polycysticOvaries
                  ? 'border-indigo-400 bg-indigo-50/80 text-slate-900 shadow-soft-sm'
                  : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
              }`}
            >
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-bold text-slate-900">3. Polycystic Ovarian Morphology on Ultrasound</h4>
                {pcosData.rotterdamCriteria.polycysticOvaries ? (
                  <CheckCircle2 className="w-4 h-4 text-indigo-600" />
                ) : (
                  <span className="text-[10px] text-slate-400 font-medium">Inactive</span>
                )}
              </div>
              <p className="text-[11px] text-slate-500 mt-1 leading-relaxed">
                ≥ 12 follicles (2–9 mm diameter) arranged peripherally like a string of pearls, or ovarian volume &gt; 10 mL.
              </p>
            </div>
          </div>
        </Card3DTilt>

        {/* Metabolic Biomarkers & Ultrasound Findings (6 Columns) */}
        <div className="lg:col-span-6 space-y-6">
          {/* Biomarkers Matrix */}
          <Card3DTilt className="rounded-3xl glass-card p-6 border border-naari-lavender-200 shadow-soft">
            <h3 className="font-serif font-bold text-base text-slate-900 mb-3">
              Pituitary & Metabolic Indicators
            </h3>

            <div className="grid grid-cols-2 gap-3.5">
              <div className="p-3.5 rounded-2xl bg-emerald-50/80 border border-emerald-200/80">
                <span className="text-[10px] uppercase font-bold text-emerald-800">
                  LH:FSH Pituitary Ratio
                </span>
                <span className="font-serif font-bold text-xl text-emerald-950 block my-0.5">
                  {pcosData.lhFshRatio} : 1
                </span>
                <span className="text-[10px] text-emerald-700 flex items-center gap-1 font-medium">
                  <TrendingDown className="w-3 h-3" /> Down from 2.6:1 (Normalized)
                </span>
              </div>

              <div className="p-3.5 rounded-2xl bg-white border border-slate-200 shadow-soft-sm">
                <span className="text-[10px] uppercase font-bold text-slate-400">
                  Ferriman-Gallwey Score
                </span>
                <span className="font-serif font-bold text-xl text-slate-900 block my-0.5">
                  {pcosData.hirsutismScoreFerrimanGallwey} / 36
                </span>
                <span className="text-[10px] text-slate-500">
                  {pcosData.hirsutismScoreFerrimanGallwey < 8 ? 'Mild Hirsutism (< 8 threshold)' : 'Moderate Hirsutism'}
                </span>
              </div>

              <div className="p-3.5 rounded-2xl bg-white border border-slate-200 shadow-soft-sm">
                <span className="text-[10px] uppercase font-bold text-slate-400">
                  Fasting Insulin
                </span>
                <span className="font-serif font-bold text-xl text-slate-900 block my-0.5">
                  {pcosData.fastingInsulinUiuMl} µIU/mL
                </span>
                <span className="text-[10px] text-emerald-600 font-semibold">
                  Optimal Insulin Sensitivity
                </span>
              </div>

              <div className="p-3.5 rounded-2xl bg-white border border-slate-200 shadow-soft-sm">
                <span className="text-[10px] uppercase font-bold text-slate-400">
                  HbA1c Glycemic Index
                </span>
                <span className="font-serif font-bold text-xl text-slate-900 block my-0.5">
                  {pcosData.hba1cPercent} %
                </span>
                <span className="text-[10px] text-emerald-600 font-semibold">
                  Optimal Metabolic Shield
                </span>
              </div>
            </div>
          </Card3DTilt>

          {/* Ultrasound Record Card */}
          <Card3DTilt className="rounded-3xl glass-card p-6 border border-naari-lavender-200 shadow-soft bg-white">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold text-slate-900">
                Latest Pelvic Ultrasound (TVS)
              </span>
              <span className="text-[10px] text-slate-400">
                Aug 14, 2026 • Dr. Lal Imaging
              </span>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed bg-slate-50 p-3.5 rounded-2xl border border-slate-200/70">
              "{pcosData.ultrasoundFinding}"
            </p>
          </Card3DTilt>
        </div>
      </div>

      {/* 4 Pillars of Holistic PCOS Management */}
      <Card3DTilt className="rounded-3xl glass-card p-6 border border-naari-lavender-200 shadow-soft">
        <div className="flex items-center justify-between mb-1">
          <h3 className="font-serif font-bold text-base text-slate-900">
            4 Pillars of PCOS Cellular Management
          </h3>
          <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
            Active Protection: -{riskEval.breakdown.protectiveDeduction}% AI Risk Deduction
          </span>
        </div>
        <p className="text-xs text-slate-500 mb-4">
          Tap pillars to check off active compliance. Active pillars directly lower your PCOS risk rate:
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            {
              key: 'inositolSupplement' as const,
              title: '40:1 Inositol Therapy',
              desc: '2000mg Myo + 50mg D-Chiro Inositol restores ovarian glucose transport.',
              active: pcosData.lifestylePillars.inositolSupplement,
            },
            {
              key: 'lowGlycemicIndex' as const,
              title: 'Low Glycemic Index',
              desc: 'Protein & healthy fats paired with complex carbohydrates to blunt insulin spikes.',
              active: pcosData.lifestylePillars.lowGlycemicIndex,
            },
            {
              key: 'resistanceTraining' as const,
              title: 'Progressive Overload',
              desc: 'Weight lifting 3x/week enhances GLUT4 receptor translocation independently of insulin.',
              active: pcosData.lifestylePillars.resistanceTraining,
            },
            {
              key: 'stressReduction' as const,
              title: 'Cortisol Downregulation',
              desc: 'Vagus nerve breathwork to prevent adrenal DHEA-S hypersecretion.',
              active: pcosData.lifestylePillars.stressReduction,
            },
          ].map(item => (
            <div
              key={item.key}
              onClick={() => togglePillar(item.key)}
              className={`p-4 rounded-2xl border cursor-pointer transition-all ${
                item.active
                  ? 'border-naari-lavender-500 bg-naari-lavender-50/80 text-slate-900 shadow-soft-sm'
                  : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <h4 className="text-xs font-bold">{item.title}</h4>
                <div
                  className={`w-6 h-6 rounded-lg flex items-center justify-center transition-colors ${
                    item.active ? 'bg-naari-lavender-600 text-white shadow-soft-sm' : 'border border-slate-300'
                  }`}
                >
                  {item.active && <CheckCircle2 className="w-4 h-4" />}
                </div>
              </div>
              <p className="text-[11px] text-slate-500 leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>
      </Card3DTilt>
    </div>
  );
};
