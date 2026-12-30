import React, { useState } from 'react';
import { useNaari } from '../context/NaariContext';
import {
  X,
  CheckCircle2,
  CalendarHeart,
  User,
  HeartPulse,
  ShieldCheck,
  ArrowRight,
  ArrowLeft,
  Sparkles
} from 'lucide-react';
import confetti from 'canvas-confetti';

export const OnboardingModal: React.FC = () => {
  const { isOnboardingOpen, setIsOnboardingOpen, user, updateUser, addToast } = useNaari();
  const [step, setStep] = useState(1);

  // Form State initialized from current user
  const [name, setName] = useState(user.name);
  const [age, setAge] = useState(user.age);
  const [bloodGroup, setBloodGroup] = useState(user.bloodGroup);
  const [heightCm, setHeightCm] = useState(user.heightCm);
  const [weightKg, setWeightKg] = useState(user.weightKg);

  const [cycleLength, setCycleLength] = useState(user.cycleDetails.averageCycleLength);
  const [periodLength, setPeriodLength] = useState(user.cycleDetails.periodLength);
  const [lastPeriodDate, setLastPeriodDate] = useState(user.cycleDetails.lastPeriodStartDate);
  const [regularity, setRegularity] = useState(user.cycleDetails.regularity);
  const [contraceptiveMethod, setContraceptiveMethod] = useState(user.cycleDetails.contraceptiveMethod);

  const [selectedConditions, setSelectedConditions] = useState<string[]>(
    user.medicalHistory.diagnosedConditions
  );
  const [allergies, setAllergies] = useState(user.medicalHistory.allergies.join(', '));

  const [sleepTarget, setSleepTarget] = useState(user.lifestyle.sleepHoursTarget);
  const [waterGoal, setWaterGoal] = useState(user.lifestyle.waterGoalLiters);
  const [dietType, setDietType] = useState(user.lifestyle.dietType);
  const [shareWithDoctor, setShareWithDoctor] = useState(user.privacyConsent.shareWithDoctor);
  const [anonymizeForOrg, setAnonymizeForOrg] = useState(user.privacyConsent.anonymizeForOrganisation);

  if (!isOnboardingOpen) return null;

  const toggleCondition = (cond: string) => {
    setSelectedConditions(prev =>
      prev.includes(cond) ? prev.filter(c => c !== cond) : [...prev, cond]
    );
  };

  const handleFinish = () => {
    const calculatedBmi = Number((weightKg / Math.pow(heightCm / 100, 2)).toFixed(1));

    updateUser({
      name,
      age: Number(age),
      bloodGroup,
      heightCm: Number(heightCm),
      weightKg: Number(weightKg),
      bmi: calculatedBmi,
      cycleDetails: {
        ...user.cycleDetails,
        averageCycleLength: Number(cycleLength),
        periodLength: Number(periodLength),
        lastPeriodStartDate: lastPeriodDate,
        regularity,
        contraceptiveMethod,
      },
      medicalHistory: {
        ...user.medicalHistory,
        diagnosedConditions: selectedConditions,
        allergies: allergies.split(',').map(s => s.trim()).filter(Boolean),
      },
      lifestyle: {
        ...user.lifestyle,
        sleepHoursTarget: Number(sleepTarget),
        waterGoalLiters: Number(waterGoal),
        dietType,
      },
      privacyConsent: {
        ...user.privacyConsent,
        shareWithDoctor,
        anonymizeForOrganisation: anonymizeForOrg,
      },
    });

    try {
      confetti({
        particleCount: 90,
        spread: 100,
        origin: { y: 0.6 },
        colors: ['#EE4274', '#9466D5', '#F5D6CE', '#FED7E2'],
      });
    } catch (e) {}

    addToast('success', 'Health Profile Configured!', 'Your personalized cycle rhythm and metabolic biomarkers are active.');
    setIsOnboardingOpen(false);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4">
      <div
        onClick={() => setIsOnboardingOpen(false)}
        className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm transition-opacity"
      />

      <div className="relative w-full max-w-2xl rounded-3xl glass-card bg-white/95 border border-naari-blush-200 shadow-2xl p-6 sm:p-8 animate-in fade-in zoom-in-95 my-8">
        <button
          onClick={() => setIsOnboardingOpen(false)}
          className="absolute top-5 right-5 p-1.5 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Step Indicator Header */}
        <div className="mb-6">
          <div className="flex items-center justify-between text-xs font-semibold text-naari-blush-600 mb-2">
            <span>HEALTH ONBOARDING WIZARD</span>
            <span>Step {step} of 4</span>
          </div>
          <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
            <div
              className="bg-gradient-to-r from-naari-blush-500 to-naari-lavender-500 h-full rounded-full transition-all duration-300"
              style={{ width: `${(step / 4) * 100}%` }}
            />
          </div>
        </div>

        {/* STEP 1: Biometrics & Demographics */}
        {step === 1 && (
          <div className="space-y-4 animate-in fade-in">
            <div className="flex items-center gap-2 mb-2">
              <div className="w-8 h-8 rounded-xl bg-naari-blush-100 text-naari-blush-600 flex items-center justify-center">
                <User className="w-4 h-4" />
              </div>
              <div>
                <h4 className="font-serif font-bold text-lg text-slate-900">
                  Personal Demographics & Vitals
                </h4>
                <p className="text-xs text-slate-500">
                  Core parameters used for metabolic rate, BMI, and clinical correlation.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Full Name
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={e => setName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-800 bg-slate-50/50 focus:ring-2 focus:ring-naari-blush-400 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Age (Years)
                </label>
                <input
                  type="number"
                  value={age}
                  onChange={e => setAge(Number(e.target.value))}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-800 bg-slate-50/50 focus:ring-2 focus:ring-naari-blush-400 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Blood Group
                </label>
                <select
                  value={bloodGroup}
                  onChange={e => setBloodGroup(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-800 bg-slate-50/50 focus:ring-2 focus:ring-naari-blush-400 focus:outline-none"
                >
                  <option>B Positive (B+)</option>
                  <option>O Positive (O+)</option>
                  <option>A Positive (A+)</option>
                  <option>AB Positive (AB+)</option>
                  <option>B Negative (B-)</option>
                  <option>O Negative (O-)</option>
                  <option>A Negative (A-)</option>
                  <option>AB Negative (AB-)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Height (cm)
                </label>
                <input
                  type="number"
                  value={heightCm}
                  onChange={e => setHeightCm(Number(e.target.value))}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-800 bg-slate-50/50 focus:ring-2 focus:ring-naari-blush-400 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Weight (kg)
                </label>
                <input
                  type="number"
                  step="0.5"
                  value={weightKg}
                  onChange={e => setWeightKg(Number(e.target.value))}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-800 bg-slate-50/50 focus:ring-2 focus:ring-naari-blush-400 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Calculated BMI
                </label>
                <div className="w-full px-3.5 py-2.5 rounded-xl bg-slate-100 border border-slate-200 text-xs font-bold text-naari-plum-900 flex items-center justify-between">
                  <span>{(weightKg / Math.pow(heightCm / 100, 2)).toFixed(1)}</span>
                  <span className="text-[10px] font-medium text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-md">
                    Normal Range (18.5 - 24.9)
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* STEP 2: Menstrual & Cycle Details */}
        {step === 2 && (
          <div className="space-y-4 animate-in fade-in">
            <div className="flex items-center gap-2 mb-2">
              <div className="w-8 h-8 rounded-xl bg-naari-lavender-100 text-naari-lavender-600 flex items-center justify-center">
                <CalendarHeart className="w-4 h-4" />
              </div>
              <div>
                <h4 className="font-serif font-bold text-lg text-slate-900">
                  Menstrual & Cycle Baseline
                </h4>
                <p className="text-xs text-slate-500">
                  Calibrates the 28-day cycle wheel, fertile window, and hormone forecast.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Average Cycle Duration (Days)
                </label>
                <input
                  type="number"
                  min="21"
                  max="45"
                  value={cycleLength}
                  onChange={e => setCycleLength(Number(e.target.value))}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-800 bg-slate-50/50 focus:ring-2 focus:ring-naari-blush-400 focus:outline-none"
                />
                <span className="text-[10px] text-slate-400">Typical range: 24 to 35 days</span>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Period Bleeding Length (Days)
                </label>
                <input
                  type="number"
                  min="2"
                  max="10"
                  value={periodLength}
                  onChange={e => setPeriodLength(Number(e.target.value))}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-800 bg-slate-50/50 focus:ring-2 focus:ring-naari-blush-400 focus:outline-none"
                />
                <span className="text-[10px] text-slate-400">Standard range: 4 to 7 days</span>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  First Day of Last Period
                </label>
                <input
                  type="date"
                  value={lastPeriodDate}
                  onChange={e => setLastPeriodDate(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-800 bg-slate-50/50 focus:ring-2 focus:ring-naari-blush-400 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Cycle Regularity
                </label>
                <select
                  value={regularity}
                  onChange={e => setRegularity(e.target.value as any)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-800 bg-slate-50/50 focus:ring-2 focus:ring-naari-blush-400 focus:outline-none"
                >
                  <option value="regular">Regular (predictable within ±2 days)</option>
                  <option value="pcos_managed">PCOS / Hormonally Managed</option>
                  <option value="irregular">Irregular (varies by more than 7 days)</option>
                </select>
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Contraceptive or Tracking Method
                </label>
                <input
                  type="text"
                  value={contraceptiveMethod}
                  onChange={e => setContraceptiveMethod(e.target.value)}
                  placeholder="e.g. Non-hormonal symptom tracking, copper IUD, etc."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-800 bg-slate-50/50 focus:ring-2 focus:ring-naari-blush-400 focus:outline-none"
                />
              </div>
            </div>
          </div>
        )}

        {/* STEP 3: Diagnosed Conditions & Symptoms */}
        {step === 3 && (
          <div className="space-y-4 animate-in fade-in">
            <div className="flex items-center gap-2 mb-2">
              <div className="w-8 h-8 rounded-xl bg-rose-100 text-rose-600 flex items-center justify-center">
                <HeartPulse className="w-4 h-4" />
              </div>
              <div>
                <h4 className="font-serif font-bold text-lg text-slate-900">
                  Medical History & Symptoms
                </h4>
                <p className="text-xs text-slate-500">
                  Select existing diagnoses and health focuses to activate tailored clinical modules.
                </p>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-2">
                Select Diagnosed Conditions or Areas of Clinical Focus:
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {[
                  'Mild Polycystic Ovarian Morphology (PCOS)',
                  'Endometriosis / Adenomyosis',
                  'Hypothyroidism / Hashimoto’s',
                  'Borderline Ferritin Deficiency (Anemia)',
                  'Severe Dysmenorrhea (Menstrual Cramping)',
                  'Premenstrual Dysphoric Disorder (PMDD)',
                  'Pelvic Floor Hypertonicity',
                  'Perimenopausal Transition',
                ].map(cond => {
                  const isChecked = selectedConditions.includes(cond);
                  return (
                    <div
                      key={cond}
                      onClick={() => toggleCondition(cond)}
                      className={`p-3 rounded-xl border cursor-pointer transition text-xs font-medium flex items-center justify-between ${
                        isChecked
                          ? 'border-naari-blush-500 bg-naari-blush-50/70 text-naari-plum-900 font-semibold'
                          : 'border-slate-200 hover:border-slate-300 text-slate-700 bg-white'
                      }`}
                    >
                      <span>{cond}</span>
                      {isChecked && <CheckCircle2 className="w-4 h-4 text-naari-blush-500 shrink-0" />}
                    </div>
                  );
                })}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Known Drug Allergies or Food Sensitivities
              </label>
              <input
                type="text"
                value={allergies}
                onChange={e => setAllergies(e.target.value)}
                placeholder="e.g. Penicillin, Peanuts, Sulfa drugs"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-800 bg-slate-50/50 focus:ring-2 focus:ring-naari-blush-400 focus:outline-none"
              />
            </div>
          </div>
        )}

        {/* STEP 4: Lifestyle & Privacy Consent */}
        {step === 4 && (
          <div className="space-y-4 animate-in fade-in">
            <div className="flex items-center gap-2 mb-2">
              <div className="w-8 h-8 rounded-xl bg-emerald-100 text-emerald-600 flex items-center justify-center">
                <ShieldCheck className="w-4 h-4" />
              </div>
              <div>
                <h4 className="font-serif font-bold text-lg text-slate-900">
                  Lifestyle Targets & Privacy Consent
                </h4>
                <p className="text-xs text-slate-500">
                  You hold 100% granular control over clinical sharing and data privacy.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Sleep Target (Hours)
                </label>
                <input
                  type="number"
                  step="0.5"
                  value={sleepTarget}
                  onChange={e => setSleepTarget(Number(e.target.value))}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-800 bg-slate-50/50 focus:ring-2 focus:ring-naari-blush-400 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Daily Hydration Goal (Liters)
                </label>
                <input
                  type="number"
                  step="0.1"
                  value={waterGoal}
                  onChange={e => setWaterGoal(Number(e.target.value))}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-800 bg-slate-50/50 focus:ring-2 focus:ring-naari-blush-400 focus:outline-none"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Nutritional Dietary Preference
                </label>
                <select
                  value={dietType}
                  onChange={e => setDietType(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-800 bg-slate-50/50 focus:ring-2 focus:ring-naari-blush-400 focus:outline-none"
                >
                  <option>Mediterranean Anti-Inflammatory</option>
                  <option>Vegetarian Hormone-Supportive</option>
                  <option>PCOS Low-Glycemic Whole Food</option>
                  <option>Vegan High-Iron Plant Matrix</option>
                </select>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100 space-y-2.5">
              <label className="flex items-start gap-3 p-3 rounded-xl border border-slate-200 hover:bg-slate-50 cursor-pointer">
                <input
                  type="checkbox"
                  checked={shareWithDoctor}
                  onChange={e => setShareWithDoctor(e.target.checked)}
                  className="mt-0.5 accent-naari-blush-500 w-4 h-4 rounded"
                />
                <div className="text-xs">
                  <p className="font-semibold text-slate-800">
                    Consent to share health chart with verified OB-GYN doctors
                  </p>
                  <p className="text-slate-500 text-[11px] mt-0.5">
                    Permits Dr. Priya Sengupta and consulting specialists to review your cycle history and lab reports during consultations.
                  </p>
                </div>
              </label>

              <label className="flex items-start gap-3 p-3 rounded-xl border border-slate-200 hover:bg-slate-50 cursor-pointer">
                <input
                  type="checkbox"
                  checked={anonymizeForOrg}
                  onChange={e => setAnonymizeForOrg(e.target.checked)}
                  className="mt-0.5 accent-naari-blush-500 w-4 h-4 rounded"
                />
                <div className="text-xs">
                  <p className="font-semibold text-slate-800">
                    Contribute to Anonymized Corporate/College Wellness Index
                  </p>
                  <p className="text-slate-500 text-[11px] mt-0.5">
                    Powers anonymous menstrual leave allocation and restroom essentials stocking without exposing your name or identity.
                  </p>
                </div>
              </label>
            </div>
          </div>
        )}

        {/* Navigation Buttons */}
        <div className="mt-8 pt-4 border-t border-slate-100 flex items-center justify-between">
          {step > 1 ? (
            <button
              onClick={() => setStep(step - 1)}
              className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50 flex items-center gap-1.5 transition"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Back
            </button>
          ) : (
            <div />
          )}

          {step < 4 ? (
            <button
              onClick={() => setStep(step + 1)}
              className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-naari-blush-500 to-naari-lavender-500 text-white text-xs font-semibold shadow-soft hover:shadow-soft-lg flex items-center gap-1.5 transition"
            >
              <span>Continue</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          ) : (
            <button
              onClick={handleFinish}
              className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-naari-blush-500 via-naari-lavender-500 to-naari-plum-800 text-white text-xs font-bold uppercase tracking-wider shadow-soft-lg hover:opacity-95 flex items-center gap-2 transition"
            >
              <Sparkles className="w-4 h-4" />
              <span>Save & Launch Sanctuary</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
