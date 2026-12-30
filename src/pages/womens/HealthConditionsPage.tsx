import React, { useState } from 'react';
import { useNaari } from '../../context/NaariContext';
import { breastSelfExamSteps } from '../../data/mockData';
import { Card3DTilt } from '../../components/Card3DTilt';
import { Stethoscope3D } from '../../assets/illustrations/doctor/Doctor3DAssets';
import {
  HeartPulse,
  Sparkles,
  AlertTriangle,
  Stethoscope,
  ChevronRight,
  ShieldCheck,
  CheckCircle2,
  Eye,
  FileSpreadsheet,
  User,
  HelpCircle,
  Activity,
  Layers,
  ArrowRight
} from 'lucide-react';

export const HealthConditionsPage: React.FC = () => {
  const { conditionTracks, updateConditionTrack, setActiveWomensPage } = useNaari();
  const [selectedConditionId, setSelectedConditionId] = useState<string>(conditionTracks[0].id);
  const [activeTab, setActiveTab] = useState<'clinical_tracking' | 'breast_exam'>('clinical_tracking');
  const [activeExamStep, setActiveExamStep] = useState<number>(1);

  const selectedTrack =
    conditionTracks.find(c => c.id === selectedConditionId) || conditionTracks[0];

  const toggleSymptom = (index: number) => {
    const updatedSymptoms = [...selectedTrack.userReportedSymptoms];
    updatedSymptoms[index] = {
      ...updatedSymptoms[index],
      present: !updatedSymptoms[index].present,
      severity: !updatedSymptoms[index].present ? 'Mild' : 'None',
      lastLogged: 'Today',
    };
    updateConditionTrack(selectedTrack.id, { userReportedSymptoms: updatedSymptoms });
  };

  return (
    <div className="space-y-6 pb-12 relative animate-in fade-in">
      {/* Title & Tabs with 3D Tilt */}
      <Card3DTilt className="p-6 sm:p-8 rounded-3xl glass-card bg-white/75 backdrop-blur-2xl border border-white/80 shadow-[0_16px_40px_rgba(168,85,247,0.1)] flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <div className="flex items-center gap-2.5 mb-2">
            <div className="w-9 h-9 rounded-2xl bg-gradient-to-tr from-rose-500 to-naari-lavender-600 text-white flex items-center justify-center shadow-soft-sm">
              <HeartPulse className="w-5 h-5" />
            </div>
            <h1 className="font-serif font-black text-2xl sm:text-3xl text-slate-900 tracking-tight">
              Women’s Health Conditions Hub
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-slate-600 max-w-xl leading-relaxed">
            Awareness and structured tracking across 8 key female conditions. Rigorously separates <strong>User-Reported Symptoms</strong>, <strong>Laboratory Findings</strong>, and <strong>Doctor-Confirmed Diagnoses</strong>.
          </p>
        </div>

        <div className="flex items-center gap-4 shrink-0">
          <Stethoscope3D size={110} />
          {/* Tab Toggle */}
          <div className="flex p-1.5 bg-white/85 backdrop-blur-md border border-purple-200/60 rounded-2xl shadow-soft-sm shrink-0">
          <button
            onClick={() => setActiveTab('clinical_tracking')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition ${
              activeTab === 'clinical_tracking'
                ? 'bg-gradient-to-r from-naari-lavender-600 to-rose-500 text-white shadow-soft-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Clinical Tri-Tier Tracking
          </button>
          <button
            onClick={() => setActiveTab('breast_exam')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 ${
              activeTab === 'breast_exam'
                ? 'bg-gradient-to-r from-naari-lavender-600 to-rose-500 text-white shadow-soft-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Eye className="w-3.5 h-3.5" />
            <span>Breast Self-Exam Guide</span>
          </button>
        </div>
      </div>
      </Card3DTilt>

      {activeTab === 'clinical_tracking' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Conditions Selector List (4 Columns) */}
          <div className="lg:col-span-4 space-y-2.5">
            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider px-2">
              Select Gynecological & Endocrine Track
            </p>
            {conditionTracks.map(track => {
              const isSelected = track.id === selectedConditionId;
              const isDiagnosed = track.doctorConfirmedDiagnosis.diagnosed;
              return (
                <Card3DTilt
                  key={track.id}
                  onClick={() => setSelectedConditionId(track.id)}
                  className={`p-4 rounded-3xl border cursor-pointer transition-all ${
                    isSelected
                      ? 'border-naari-lavender-500 bg-white shadow-soft-lg ring-2 ring-naari-lavender-200'
                      : 'border-slate-200/80 bg-white/80 hover:border-slate-300 hover:bg-white'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-[10px] font-bold text-naari-lavender-700 bg-naari-lavender-50 px-2.5 py-0.5 rounded-full border border-naari-lavender-200">
                      {track.category}
                    </span>
                    {isDiagnosed ? (
                      <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
                        Doctor Confirmed
                      </span>
                    ) : (
                      <span className="text-[10px] text-slate-400 font-medium">
                        Awareness Track
                      </span>
                    )}
                  </div>
                  <h4 className="text-xs font-bold text-slate-900 line-clamp-1">
                    {track.conditionName}
                  </h4>
                  <p className="text-[11px] text-slate-500 line-clamp-1 mt-0.5">
                    {track.userReportedSymptoms.filter(s => s.present).length} logged symptoms • {track.laboratoryFindings.length} lab tests
                  </p>
                </Card3DTilt>
              );
            })}
          </div>

          {/* Tri-Tier Detailed Split View (8 Columns) */}
          <Card3DTilt className="lg:col-span-8 rounded-3xl glass-card p-6 sm:p-8 border border-naari-lavender-200 shadow-soft space-y-6 bg-white">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
              <div>
                <span className="text-[10px] font-bold text-naari-lavender-700 uppercase tracking-widest block">
                  {selectedTrack.category} ARCHITECTURE
                </span>
                <h3 className="font-serif font-black text-2xl text-slate-900 mt-0.5">
                  {selectedTrack.conditionName}
                </h3>
              </div>

              <button
                onClick={() => setActiveWomensPage('doctor-connect')}
                className="px-4 py-2.5 rounded-2xl bg-gradient-to-r from-naari-lavender-600 to-rose-500 text-white text-xs font-bold shadow-soft hover:shadow-soft-lg flex items-center gap-1.5 transition shrink-0 btn-shimmer"
              >
                <Stethoscope className="w-3.5 h-3.5" />
                <span>Discuss with OB-GYN</span>
              </button>
            </div>

            {selectedTrack.id === 'cond_pcos' && (
              <div
                onClick={() => setActiveWomensPage('pcos')}
                className="p-4 rounded-2xl bg-gradient-to-r from-purple-50 via-pink-50 to-emerald-50 border border-purple-200 cursor-pointer hover:border-purple-400 transition flex items-center justify-between shadow-soft-sm"
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-xl bg-purple-600 text-white flex items-center justify-center font-bold">
                    <Sparkles className="w-4 h-4" />
                  </div>
                  <div>
                    <h5 className="font-serif font-bold text-xs text-slate-900">
                      PCOS / PCOD AI Prediction Risk Scale & Score
                    </h5>
                    <p className="text-[11px] text-slate-500">
                      Inspect multi-tier risk scale, Rotterdam criteria contributions, and metabolic lifestyle shielding.
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-mono font-black text-emerald-800 bg-emerald-100 px-3 py-1 rounded-xl border border-emerald-300">
                    AI Risk Rate: 21% (Low)
                  </span>
                  <ArrowRight className="w-4 h-4 text-purple-700" />
                </div>
              </div>
            )}

            {/* THREE CLEARLY SEPARATED TIERS */}
            <div className="space-y-5">
              {/* TIER 1: USER-REPORTED SYMPTOMS */}
              <div className="p-5 rounded-3xl bg-purple-50/60 border border-purple-200/80 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <User className="w-4 h-4 text-purple-700" />
                    <h4 className="font-serif font-bold text-sm text-purple-950">
                      Tier 1: User-Reported Symptoms (Self-Logged)
                    </h4>
                  </div>
                  <span className="text-[10px] font-bold text-purple-700 bg-white px-2.5 py-0.5 rounded-full border border-purple-200">
                    Patient Observation
                  </span>
                </div>
                <p className="text-[11px] text-slate-500 leading-relaxed">
                  Tap to record current presence of symptoms. Subjective indicators calibrated by the Pattern Intelligence Engine:
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                  {selectedTrack.userReportedSymptoms.map((sym, i) => (
                    <div
                      key={i}
                      onClick={() => toggleSymptom(i)}
                      className={`p-3 rounded-2xl border cursor-pointer transition text-xs flex items-center justify-between ${
                        sym.present
                          ? 'bg-white border-purple-400 text-purple-950 font-semibold shadow-soft-sm'
                          : 'bg-white/60 border-slate-200 text-slate-600 hover:border-purple-200'
                      }`}
                    >
                      <div>
                        <span>{sym.symptom}</span>
                        {sym.present && (
                          <span className="text-[10px] text-purple-600 block font-normal">
                            Severity: {sym.severity} • Logged: {sym.lastLogged}
                          </span>
                        )}
                      </div>
                      <div
                        className={`w-4 h-4 rounded-md flex items-center justify-center shrink-0 ${
                          sym.present ? 'bg-purple-600 text-white' : 'border border-slate-300'
                        }`}
                      >
                        {sym.present && <CheckCircle2 className="w-3 h-3" />}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* TIER 2: LABORATORY FINDINGS */}
              <div className="p-5 rounded-3xl bg-blue-50/60 border border-blue-200/80 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <FileSpreadsheet className="w-4 h-4 text-blue-700" />
                    <h4 className="font-serif font-bold text-sm text-blue-950">
                      Tier 2: Objective Laboratory Findings & Imaging
                    </h4>
                  </div>
                  <span className="text-[10px] font-bold text-blue-700 bg-white px-2.5 py-0.5 rounded-full border border-blue-200">
                    Verified Pathology
                  </span>
                </div>

                <div className="space-y-2">
                  {selectedTrack.laboratoryFindings.map((lab, i) => (
                    <div
                      key={i}
                      className="p-3.5 rounded-2xl bg-white border border-blue-100 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs shadow-soft-sm"
                    >
                      <div>
                        <span className="font-bold text-slate-900 block">{lab.test}</span>
                        <span className="text-[10px] text-slate-400">
                          Verified by {lab.verifiedLab} • Ref: {lab.clinicalThreshold}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-bold text-slate-900">
                          {lab.result} {lab.unit !== 'measurement' && lab.unit !== 'morphology' && lab.unit !== 'ratio' && lab.unit !== 'imaging' ? lab.unit : ''}
                        </span>
                        <span
                          className={`text-[9px] font-bold px-2 py-0.5 rounded-full ${
                            lab.status === 'normal' || lab.status === 'optimal'
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-amber-100 text-amber-800'
                          }`}
                        >
                          {lab.status.toUpperCase()}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* TIER 3: DOCTOR-CONFIRMED DIAGNOSES */}
              <div className="p-5 rounded-3xl bg-emerald-50/60 border border-emerald-200/80 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Stethoscope className="w-4 h-4 text-emerald-700" />
                    <h4 className="font-serif font-bold text-sm text-emerald-950">
                      Tier 3: Doctor-Confirmed Diagnoses (Clinical Authority)
                    </h4>
                  </div>
                  <span className="text-[10px] font-bold text-emerald-700 bg-white px-2.5 py-0.5 rounded-full border border-emerald-200">
                    Physician Sign-Off
                  </span>
                </div>

                {selectedTrack.doctorConfirmedDiagnosis.diagnosed ? (
                  <div className="p-4 rounded-2xl bg-white border border-emerald-200 space-y-2 text-xs shadow-soft-sm">
                    <div className="flex justify-between items-center">
                      <span className="font-bold text-slate-900">
                        {selectedTrack.doctorConfirmedDiagnosis.clinicalICD10}
                      </span>
                      <span className="text-[10px] text-slate-400">
                        Confirmed: {selectedTrack.doctorConfirmedDiagnosis.dateConfirmed}
                      </span>
                    </div>
                    <p className="text-slate-600 italic">
                      "{selectedTrack.doctorConfirmedDiagnosis.clinicalNote}"
                    </p>
                    <p className="text-[11px] text-slate-500 font-medium">
                      Physician: {selectedTrack.doctorConfirmedDiagnosis.doctorName}
                    </p>
                  </div>
                ) : (
                  <div className="p-4 rounded-2xl bg-white border border-slate-200 text-xs text-slate-600 flex items-center justify-between">
                    <div>
                      <span className="font-bold text-slate-800 block">No Physician Diagnosis on File</span>
                      <span className="text-[11px] text-slate-400">
                        Symptoms tracked here are observational and have not been confirmed as a disease by your doctor.
                      </span>
                    </div>
                    <button
                      onClick={() => setActiveWomensPage('doctor-connect')}
                      className="text-xs font-bold text-naari-lavender-700 hover:underline shrink-0"
                    >
                      Book Consult
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Questions To Ask Your Doctor */}
            <div className="p-4.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-2 text-xs">
              <h5 className="font-bold text-slate-900 flex items-center gap-1.5">
                <HelpCircle className="w-4 h-4 text-naari-lavender-600" />
                Evidence-Based Questions to Ask Your OB-GYN:
              </h5>
              <ul className="list-disc pl-5 space-y-1 text-slate-700">
                {selectedTrack.questionsForOBGYN.map((q, idx) => (
                  <li key={idx}>{q}</li>
                ))}
              </ul>
            </div>
          </Card3DTilt>
        </div>
      ) : (
        /* 5-Step Breast Exam Guide with 3D Tilt */
        <Card3DTilt className="rounded-3xl glass-card p-6 sm:p-8 border border-naari-lavender-200 shadow-soft bg-white space-y-6">
          <div className="max-w-2xl">
            <span className="text-[10px] font-bold text-naari-lavender-700 bg-naari-lavender-50 px-3 py-1 rounded-full uppercase tracking-wider border border-naari-lavender-200">
              Early Detection Saves Lives • Routine Monthly Protocol
            </span>
            <h2 className="font-serif font-black text-2xl text-slate-900 mt-2">
              5-Step Clinical Breast Self-Examination (BSE)
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 mt-1 leading-relaxed">
              Best performed 3 to 5 days after your period ends, when breast tissue is least tender and swollen. Take 5 mindful minutes to inspect and palpate.
            </p>
          </div>

          <div className="grid grid-cols-5 gap-2 border-b border-slate-100 pb-4">
            {breastSelfExamSteps.map(st => (
              <button
                key={st.step}
                onClick={() => setActiveExamStep(st.step)}
                className={`p-3 rounded-2xl text-center transition ${
                  activeExamStep === st.step
                    ? 'bg-gradient-to-r from-naari-lavender-600 to-rose-500 text-white shadow-soft font-bold'
                    : 'bg-slate-50 text-slate-600 hover:bg-slate-100'
                }`}
              >
                <span className="text-[10px] uppercase block tracking-wider opacity-80">
                  Step {st.step}
                </span>
                <span className="text-xs font-bold truncate block">
                  {st.step === 1 ? 'Mirror View' : st.step === 2 ? 'Postures' : st.step === 3 ? 'Nipples' : st.step === 4 ? 'Palpation' : 'Lymph Nodes'}
                </span>
              </button>
            ))}
          </div>

          {(() => {
            const stepData =
              breastSelfExamSteps.find(s => s.step === activeExamStep) || breastSelfExamSteps[0];
            return (
              <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
                <div className="md:col-span-4 p-6 rounded-3xl bg-gradient-to-br from-naari-lavender-50 to-naari-pink-100/70 border border-naari-lavender-200 flex flex-col items-center justify-center text-center min-h-[220px]">
                  <div className="w-16 h-16 rounded-full bg-white shadow-soft text-naari-lavender-700 flex items-center justify-center font-serif font-black text-2xl mb-3">
                    {stepData.step}
                  </div>
                  <h4 className="font-serif font-bold text-base text-slate-900">
                    {stepData.title}
                  </h4>
                  <p className="text-[11px] text-slate-500 mt-1">{stepData.visualNote}</p>
                </div>

                <div className="md:col-span-8 space-y-4">
                  <div>
                    <h5 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">
                      Instructional Procedure
                    </h5>
                    <p className="text-sm text-slate-800 leading-relaxed font-medium">
                      {stepData.instruction}
                    </p>
                  </div>

                  <div className="p-4 rounded-2xl bg-amber-50/80 border border-amber-200 text-xs text-amber-900">
                    <span className="font-bold block mb-1">Warning Signs To Check During This Step:</span>
                    <ul className="list-disc pl-5 space-y-1 text-amber-800">
                      {stepData.warningSignsToCheck.map((sign, i) => (
                        <li key={i}>{sign}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="flex justify-between items-center pt-2">
                    {activeExamStep > 1 ? (
                      <button
                        onClick={() => setActiveExamStep(activeExamStep - 1)}
                        className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50 transition"
                      >
                        Previous Step
                      </button>
                    ) : <div />}

                    {activeExamStep < 5 ? (
                      <button
                        onClick={() => setActiveExamStep(activeExamStep + 1)}
                        className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-naari-lavender-600 to-rose-500 text-white text-xs font-bold shadow-soft hover:shadow-soft-lg transition"
                      >
                        Next Step {activeExamStep + 1}
                      </button>
                    ) : (
                      <button
                        onClick={() => setActiveWomensPage('doctor-connect')}
                        className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-naari-lavender-600 to-indigo-700 text-white text-xs font-bold shadow-soft hover:shadow-soft-lg transition"
                      >
                        Schedule Clinical Breast Exam
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })()}
        </Card3DTilt>
      )}
    </div>
  );
};
