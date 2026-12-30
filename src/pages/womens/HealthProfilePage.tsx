import React, { useState } from 'react';
import { useNaari } from '../../context/NaariContext';
import { Card3DTilt } from '../../components/Card3DTilt';
import {
  User,
  HeartPulse,
  Activity,
  CalendarHeart,
  ShieldCheck,
  FileText,
  Pencil,
  Check,
  Phone,
  Mail,
  Droplet,
  Sparkles,
  Award
} from 'lucide-react';

export const HealthProfilePage: React.FC = () => {
  const { user, updateUser, setIsOnboardingOpen } = useNaari();
  const [isEditing, setIsEditing] = useState(false);
  const [name, setName] = useState(user.name);
  const [age, setAge] = useState(user.age);
  const [bloodGroup, setBloodGroup] = useState(user.bloodGroup);
  const [heightCm, setHeightCm] = useState(user.heightCm);
  const [weightKg, setWeightKg] = useState(user.weightKg);
  const [occupation, setOccupation] = useState(user.occupation);

  const handleSave = () => {
    const calculatedBmi = Number((weightKg / Math.pow(heightCm / 100, 2)).toFixed(1));
    updateUser({
      name,
      age: Number(age),
      bloodGroup,
      heightCm: Number(heightCm),
      weightKg: Number(weightKg),
      bmi: calculatedBmi,
      occupation,
    });
    setIsEditing(false);
  };

  return (
    <div className="relative min-h-screen space-y-8 pb-16">
      {/* Header Banner */}
      <div className="relative overflow-hidden rounded-3xl p-8 glass-lavender border border-white/80 shadow-[0_16px_40px_rgba(168,85,247,0.1)] bg-white/75 backdrop-blur-2xl">
        <div className="absolute -top-16 -right-16 w-64 h-64 bg-gradient-to-br from-purple-400/20 to-pink-400/20 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-center gap-5">
            <div className="relative w-20 h-20 rounded-3xl bg-gradient-to-tr from-purple-600 via-pink-500 to-amber-400 text-white flex items-center justify-center font-serif font-black text-3xl shadow-xl shadow-purple-200">
              {user.name.charAt(0)}
              <div className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-emerald-500 border-2 border-white flex items-center justify-center">
                <Check className="w-3.5 h-3.5 text-white stroke-[3]" />
              </div>
            </div>
            <div>
              <div className="flex items-center gap-2 mb-1">
                <h1 className="font-serif font-black text-3xl text-slate-900 tracking-tight">
                  {user.name}
                </h1>
                <span className="text-[10px] font-black text-emerald-800 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200 uppercase tracking-wider">
                  Verified Patient Record
                </span>
              </div>
              <p className="text-xs text-slate-500">
                {user.occupation} • Age {user.age} • Patient Identifier #{user.id}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {isEditing ? (
              <button
                onClick={handleSave}
                className="px-5 py-2.5 rounded-2xl bg-gradient-to-r from-purple-600 to-pink-500 text-white font-black text-xs shadow-soft flex items-center gap-2 transition transform hover:scale-105"
              >
                <Check className="w-4 h-4" /> Save Changes
              </button>
            ) : (
              <button
                onClick={() => setIsEditing(true)}
                className="px-5 py-2.5 rounded-2xl bg-white border border-purple-200 text-purple-900 font-bold text-xs shadow-soft hover:bg-purple-50 flex items-center gap-2 transition"
              >
                <Pencil className="w-3.5 h-3.5 text-purple-600" /> Edit Vitals
              </button>
            )}
            <button
              onClick={() => setIsOnboardingOpen(true)}
              className="px-5 py-2.5 rounded-2xl bg-purple-50 border border-purple-200 text-purple-800 font-bold text-xs hover:bg-purple-100 transition"
            >
              Launch Setup Wizard
            </button>
          </div>
        </div>
      </div>

      {/* Grid: Demographics, Biometrics, Conditions, and Consents */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {/* Core Biometrics Card */}
        <Card3DTilt>
          <div className="rounded-3xl glass-card p-6 border border-white/80 shadow-[0_16px_40px_rgba(168,85,247,0.08)] bg-white/75 backdrop-blur-2xl space-y-4 h-full">
            <div className="flex items-center gap-2.5 mb-2">
              <div className="w-9 h-9 rounded-2xl bg-purple-100 text-purple-700 flex items-center justify-center shadow-sm">
                <Activity className="w-5 h-5" />
              </div>
              <h3 className="font-serif font-black text-lg text-slate-900">
                Core Physical Biometrics
              </h3>
            </div>

            <div className="space-y-3">
              <div className="flex justify-between items-center p-3 rounded-2xl bg-slate-50 border border-slate-200">
                <span className="text-xs text-slate-500 font-bold">Chronological Age</span>
                {isEditing ? (
                  <input
                    type="number"
                    value={age}
                    onChange={e => setAge(Number(e.target.value))}
                    className="w-20 px-2 py-1 text-xs border rounded-lg bg-white font-bold"
                  />
                ) : (
                  <span className="text-xs font-black text-slate-900">{user.age} Years</span>
                )}
              </div>

              <div className="flex justify-between items-center p-3 rounded-2xl bg-slate-50 border border-slate-200">
                <span className="text-xs text-slate-500 font-bold">Blood Group</span>
                <span className="text-xs font-black text-purple-800 bg-purple-50 px-2.5 py-0.5 rounded-md border border-purple-100">
                  {user.bloodGroup}
                </span>
              </div>

              <div className="flex justify-between items-center p-3 rounded-2xl bg-slate-50 border border-slate-200">
                <span className="text-xs text-slate-500 font-bold">Height</span>
                {isEditing ? (
                  <input
                    type="number"
                    value={heightCm}
                    onChange={e => setHeightCm(Number(e.target.value))}
                    className="w-20 px-2 py-1 text-xs border rounded-lg bg-white font-bold"
                  />
                ) : (
                  <span className="text-xs font-black text-slate-900">{user.heightCm} cm</span>
                )}
              </div>

              <div className="flex justify-between items-center p-3 rounded-2xl bg-slate-50 border border-slate-200">
                <span className="text-xs text-slate-500 font-bold">Weight</span>
                {isEditing ? (
                  <input
                    type="number"
                    step="0.5"
                    value={weightKg}
                    onChange={e => setWeightKg(Number(e.target.value))}
                    className="w-20 px-2 py-1 text-xs border rounded-lg bg-white font-bold"
                  />
                ) : (
                  <span className="text-xs font-black text-slate-900">{user.weightKg} kg</span>
                )}
              </div>

              <div className="flex justify-between items-center p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200">
                <span className="text-xs text-emerald-900 font-black">Body Mass Index (BMI)</span>
                <div className="text-right">
                  <span className="text-base font-black text-emerald-950 font-mono block">{user.bmi}</span>
                  <span className="text-[10px] text-emerald-700 font-bold">Optimal Range</span>
                </div>
              </div>
            </div>
          </div>
        </Card3DTilt>

        {/* Menstrual Baseline Profile */}
        <Card3DTilt>
          <div className="rounded-3xl glass-card p-6 border border-white/80 shadow-[0_16px_40px_rgba(168,85,247,0.08)] bg-white/75 backdrop-blur-2xl space-y-4 h-full">
            <div className="flex items-center gap-2.5 mb-2">
              <div className="w-9 h-9 rounded-2xl bg-pink-100 text-pink-700 flex items-center justify-center shadow-sm">
                <CalendarHeart className="w-5 h-5" />
              </div>
              <h3 className="font-serif font-black text-lg text-slate-900">
                Menstrual Cycle Baseline
              </h3>
            </div>

            <div className="space-y-3">
              <div className="flex justify-between items-center p-3 rounded-2xl bg-slate-50 border border-slate-200">
                <span className="text-xs text-slate-500 font-bold">Average Cycle Length</span>
                <span className="text-xs font-black text-slate-900">
                  {user.cycleDetails.averageCycleLength} Days
                </span>
              </div>

              <div className="flex justify-between items-center p-3 rounded-2xl bg-slate-50 border border-slate-200">
                <span className="text-xs text-slate-500 font-bold">Menstrual Flow Duration</span>
                <span className="text-xs font-black text-slate-900">
                  {user.cycleDetails.periodLength} Days
                </span>
              </div>

              <div className="flex justify-between items-center p-3 rounded-2xl bg-slate-50 border border-slate-200">
                <span className="text-xs text-slate-500 font-bold">Last Period Start</span>
                <span className="text-xs font-black text-slate-900 font-mono">
                  {user.cycleDetails.lastPeriodStartDate}
                </span>
              </div>

              <div className="flex justify-between items-center p-3 rounded-2xl bg-slate-50 border border-slate-200">
                <span className="text-xs text-slate-500 font-bold">Pattern Classification</span>
                <span className="text-xs font-black text-purple-800 bg-purple-100 px-2.5 py-0.5 rounded-full">
                  PCOS Managed Regular
                </span>
              </div>

              <div className="flex justify-between items-center p-3 rounded-2xl bg-slate-50 border border-slate-200">
                <span className="text-xs text-slate-500 font-bold">Contraceptive Approach</span>
                <span className="text-xs font-bold text-slate-800">
                  {user.cycleDetails.contraceptiveMethod}
                </span>
              </div>
            </div>
          </div>
        </Card3DTilt>

        {/* Medical History & Current Supplements */}
        <Card3DTilt>
          <div className="rounded-3xl glass-card p-6 border border-white/80 shadow-[0_16px_40px_rgba(168,85,247,0.08)] bg-white/75 backdrop-blur-2xl space-y-4 h-full">
            <div className="flex items-center gap-2.5 mb-2">
              <div className="w-9 h-9 rounded-2xl bg-rose-100 text-rose-700 flex items-center justify-center shadow-sm">
                <HeartPulse className="w-5 h-5" />
              </div>
              <h3 className="font-serif font-black text-lg text-slate-900">
                Clinical Medical History
              </h3>
            </div>

            <div className="space-y-3.5">
              <div>
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-wider block mb-2">
                  Diagnosed Conditions
                </span>
                <div className="flex flex-wrap gap-2">
                  {user.medicalHistory.diagnosedConditions.map((cond, i) => (
                    <span
                      key={i}
                      className="text-xs font-bold bg-pink-50 text-pink-900 border border-pink-200 px-3 py-1 rounded-xl"
                    >
                      {cond}
                    </span>
                  ))}
                </div>
              </div>

              <div>
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-wider block mb-2">
                  Active Targeted Nutraceuticals
                </span>
                <div className="space-y-2">
                  {user.medicalHistory.currentMedications.map((med, i) => (
                    <div
                      key={i}
                      className="p-2.5 rounded-xl bg-slate-50 text-xs font-bold text-slate-800 border border-slate-200 flex items-center gap-2"
                    >
                      <Sparkles className="w-3.5 h-3.5 text-purple-600 shrink-0" />
                      <span className="truncate">{med}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-wider block mb-1.5">
                  Known Drug Allergies
                </span>
                <p className="text-xs font-bold text-rose-700 bg-rose-50 px-3 py-1 rounded-xl border border-rose-200 inline-block">
                  {user.medicalHistory.allergies.join(', ')}
                </p>
              </div>
            </div>
          </div>
        </Card3DTilt>
      </div>
    </div>
  );
};
