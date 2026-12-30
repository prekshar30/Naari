import { PCOSScreening } from '../types';

export interface PCOSRiskEvaluation {
  score: number; // 0 - 100 percentage
  grossScore: number;
  protectiveDeduction: number;
  riskLevel: 'Low Risk (Regulated Remission)' | 'Moderate Risk (Mild Manifestation)' | 'Elevated Risk (Active Phenotype)' | 'High Clinical Risk (Rotterdam Consensus)';
  riskRateLabel: 'Low Risk' | 'Moderate Risk' | 'Elevated Risk' | 'High Clinical Risk';
  riskColor: string;
  bgGradient: string;
  statusBadge: string;
  clinicalAdvice: string;
  breakdown: {
    rotterdamCount: number;
    rotterdamPoints: number;
    lhFshPoints: number;
    metabolicPoints: number;
    androgenPoints: number;
    activePillarsCount: number;
    protectiveDeduction: number;
  };
  scaleBands: {
    label: string;
    range: string;
    min: number;
    max: number;
    color: string;
    bgClass: string;
    borderClass: string;
    textClass: string;
  }[];
}

export const SCALE_BANDS = [
  {
    label: 'Low / Remission',
    range: '0% – 29%',
    min: 0,
    max: 29,
    color: '#10B981',
    bgClass: 'bg-emerald-500',
    borderClass: 'border-emerald-500',
    textClass: 'text-emerald-700',
  },
  {
    label: 'Moderate Risk',
    range: '30% – 59%',
    min: 30,
    max: 59,
    color: '#F59E0B',
    bgClass: 'bg-amber-500',
    borderClass: 'border-amber-500',
    textClass: 'text-amber-700',
  },
  {
    label: 'Elevated Risk',
    range: '60% – 79%',
    min: 60,
    max: 79,
    color: '#F97316',
    bgClass: 'bg-orange-500',
    borderClass: 'border-orange-500',
    textClass: 'text-orange-700',
  },
  {
    label: 'High Clinical Risk',
    range: '80% – 100%',
    min: 80,
    max: 100,
    color: '#E11D48',
    bgClass: 'bg-rose-600',
    borderClass: 'border-rose-600',
    textClass: 'text-rose-700',
  },
];

export const calculatePCOSRiskScore = (data: PCOSScreening): PCOSRiskEvaluation => {
  // 1. Rotterdam Criteria (Diagnostic anchor: up to 50%)
  const rotterdamCount = Object.values(data.rotterdamCriteria || {}).filter(Boolean).length;
  let rotterdamPoints = 0;
  if (rotterdamCount === 3) rotterdamPoints = 48;
  else if (rotterdamCount === 2) rotterdamPoints = 36;
  else if (rotterdamCount === 1) rotterdamPoints = 16;
  else rotterdamPoints = 4;

  // 2. LH:FSH Pituitary Signaling Ratio (up to 20%)
  const lhFsh = data.lhFshRatio || 1.4;
  let lhFshPoints = 4;
  if (lhFsh >= 2.5) lhFshPoints = 20;
  else if (lhFsh >= 2.0) lhFshPoints = 15;
  else if (lhFsh >= 1.6) lhFshPoints = 9;
  else lhFshPoints = 4;

  // 3. Metabolic & Insulin Resistance Markers (up to 18%)
  const insulin = data.fastingInsulinUiuMl || 7.8;
  const hba1c = data.hba1cPercent || 5.2;
  let metabolicPoints = 3;
  if (data.insulinResistanceRisk === 'Elevated' || insulin > 14 || hba1c > 5.7) {
    metabolicPoints = 18;
  } else if (data.insulinResistanceRisk === 'Moderate' || insulin > 10 || hba1c > 5.4) {
    metabolicPoints = 10;
  } else {
    metabolicPoints = 3;
  }

  // 4. Androgenic Phenotype & Hirsutism (up to 14%)
  const hirsutism = data.hirsutismScoreFerrimanGallwey || 7;
  let androgenPoints = 2;
  if (hirsutism >= 16) androgenPoints = 14;
  else if (hirsutism >= 8) androgenPoints = 8;
  else if (data.acneGrade === 'Moderate' || data.acneGrade === 'Severe') androgenPoints = 6;
  else androgenPoints = 2;

  // 5. Active Protective Lifestyle Pillars (Deduction: -6% per active pillar up to -24%)
  const activePillarsCount = Object.values(data.lifestylePillars || {}).filter(Boolean).length;
  const protectiveDeduction = activePillarsCount * 6;

  // Gross and Net Score Calculation
  const grossScore = rotterdamPoints + lhFshPoints + metabolicPoints + androgenPoints;
  const netScore = Math.max(5, Math.min(98, grossScore - protectiveDeduction));
  const roundedScore = Math.round(netScore);

  let riskLevel: PCOSRiskEvaluation['riskLevel'];
  let riskRateLabel: PCOSRiskEvaluation['riskRateLabel'];
  let riskColor: string;
  let bgGradient: string;
  let statusBadge: string;
  let clinicalAdvice: string;

  if (roundedScore < 30) {
    riskLevel = 'Low Risk (Regulated Remission)';
    riskRateLabel = 'Low Risk';
    riskColor = '#10B981';
    bgGradient = 'from-emerald-500 via-teal-500 to-emerald-600';
    statusBadge = 'bg-emerald-50 text-emerald-800 border-emerald-300';
    clinicalAdvice = 'Your hormonal signaling and glucose metabolism are tightly regulated. Active inositol therapy, GLUT4 resistance movement, and cycle-synced nutrition are successfully suppressing phenotype recurrence.';
  } else if (roundedScore < 60) {
    riskLevel = 'Moderate Risk (Mild Manifestation)';
    riskRateLabel = 'Moderate Risk';
    riskColor = '#F59E0B';
    bgGradient = 'from-amber-500 via-amber-600 to-orange-500';
    statusBadge = 'bg-amber-50 text-amber-800 border-amber-300';
    clinicalAdvice = 'Subclinical androgenic or follicular variations detected. Reinforce your 4 lifestyle pillars (especially low glycemic intake and progressive resistance) to prevent endocrine escalation.';
  } else if (roundedScore < 80) {
    riskLevel = 'Elevated Risk (Active Phenotype)';
    riskRateLabel = 'Elevated Risk';
    riskColor = '#F97316';
    bgGradient = 'from-orange-500 via-rose-500 to-rose-600';
    statusBadge = 'bg-orange-50 text-orange-800 border-orange-300';
    clinicalAdvice = 'Multiple diagnostic markers indicate active ovulatory and metabolic imbalance. A targeted endocrinology review, LH:FSH monitoring, and follow-up pelvic ultrasound are recommended.';
  } else {
    riskLevel = 'High Clinical Risk (Rotterdam Consensus)';
    riskRateLabel = 'High Clinical Risk';
    riskColor = '#E11D48';
    bgGradient = 'from-rose-600 via-purple-600 to-rose-700';
    statusBadge = 'bg-rose-50 text-rose-800 border-rose-300';
    clinicalAdvice = 'High clinical probability meeting full Rotterdam consensus with metabolic co-factors. Consult your gynaecologist / endocrinologist for clinical staging and custom metabolic therapy.';
  }

  return {
    score: roundedScore,
    grossScore,
    protectiveDeduction,
    riskLevel,
    riskRateLabel,
    riskColor,
    bgGradient,
    statusBadge,
    clinicalAdvice,
    breakdown: {
      rotterdamCount,
      rotterdamPoints,
      lhFshPoints,
      metabolicPoints,
      androgenPoints,
      activePillarsCount,
      protectiveDeduction,
    },
    scaleBands: SCALE_BANDS,
  };
};
