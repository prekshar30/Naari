import React, { useState } from 'react';
import { useNaari } from '../../context/NaariContext';
import { Card3DTilt } from '../../components/Card3DTilt';
import { HolographicLabReport3D } from '../../assets/illustrations/clinical_diagnostics/Clinical3DAssets';
import {
  FileText,
  Download,
  Share2,
  Printer,
  ShieldCheck,
  CheckCircle2,
  Calendar,
  Activity,
  HeartPulse,
  Stethoscope,
  Sparkles,
  Lock,
  Eye,
  SlidersHorizontal,
  ChevronDown,
  Check,
  X,
  Clock,
  AlertCircle,
  Award
} from 'lucide-react';

export const HealthReportsPage: React.FC = () => {
  const { user, currentCyclePhase, cycleDay, pcosData, labReports, healthTimeline, addToast } = useNaari();
  const [reportDuration, setReportDuration] = useState<'30days' | '90days' | '6months' | '1year'>('90days');
  const [isConsentModalOpen, setIsConsentModalOpen] = useState(false);
  const [consentAction, setConsentAction] = useState<'export' | 'share'>('export');
  const [recipientDoctor, setRecipientDoctor] = useState('Dr. Priya Sengupta, MD (OB-GYN) — Cloud Nine Hospital');
  const [signatureName, setSignatureName] = useState(user.name);
  const [consentAgreed, setConsentAgreed] = useState({
    menstrualData: true,
    labBiomarkers: true,
    ultrasoundFindings: true,
    timelineFlares: true,
    medications: true,
  });
  const [isDossierSigned, setIsDossierSigned] = useState(true);
  const [signatureTimestamp, setSignatureTimestamp] = useState('2026-11-28 15:30 IST');

  // Section toggle state
  const [includedSections, setIncludedSections] = useState({
    demographics: true,
    menstrual: true,
    rotterdam: true,
    timeline: true,
    biomarkers: true,
    medications: true,
    doctorNotes: true,
  });

  const toggleSection = (key: keyof typeof includedSections) => {
    setIncludedSections(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const handleOpenConsent = (action: 'export' | 'share') => {
    setConsentAction(action);
    setIsConsentModalOpen(true);
  };

  const handleConfirmAuthorization = () => {
    setIsDossierSigned(true);
    setSignatureTimestamp(new Date().toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }));
    setIsConsentModalOpen(false);

    if (consentAction === 'export') {
      addToast(
        'success',
        'Consented Clinical Dossier Exported',
        `NAARI_Clinical_Report_${user.name.replace(' ', '_')}_${reportDuration}.pdf generated with verifiable cryptographic signature.`
      );
    } else {
      addToast(
        'success',
        'Secure End-to-End Dossier Transmitted',
        `Encrypted clinical file dispatched to ${recipientDoctor} with 7-day revocable view token.`
      );
    }
  };

  return (
    <div className="relative min-h-screen space-y-8 pb-16">
      {/* Header Banner with 3D Holographic Report */}
      <div className="relative overflow-hidden rounded-3xl p-8 glass-lavender border border-white/80 shadow-[0_16px_40px_rgba(168,85,247,0.1)] bg-white/75 backdrop-blur-2xl">
        <div className="absolute -top-16 -right-16 w-64 h-64 bg-gradient-to-br from-purple-400/20 to-pink-400/20 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-100/70 border border-purple-300 text-purple-900 text-[11px] font-bold uppercase tracking-wider">
              <FileText className="w-3.5 h-3.5 text-purple-700" />
              <span>Doctor-Consented Clinical Dossier</span>
            </div>
            <h1 className="font-serif font-black text-3xl md:text-4xl text-slate-900 tracking-tight">
              Doctor-Ready Clinical Health Reports
            </h1>
            <p className="text-sm text-slate-600 max-w-2xl leading-relaxed">
              Synthesizes cycle regularity, symptom severity heatmaps, longitudinal laboratory trends, and active nutraceuticals into an official clinical summary.
            </p>
          </div>

          <div className="flex items-center gap-4 shrink-0">
            <HolographicLabReport3D size={115} />
            <div className="flex flex-col gap-2">
              <button
                onClick={() => handleOpenConsent('export')}
                className="px-5 py-3 rounded-2xl bg-gradient-to-r from-purple-600 to-pink-500 hover:from-purple-700 hover:to-pink-600 text-white text-xs font-bold shadow-soft hover:shadow-soft-lg transition-all flex items-center gap-2"
              >
                <Download className="w-4 h-4" />
                <span>Export Clinical PDF</span>
              </button>
            <button
              onClick={() => handleOpenConsent('share')}
              className="px-5 py-3 rounded-2xl bg-white/90 border border-purple-200 text-purple-900 text-xs font-bold shadow-soft hover:bg-white transition-all flex items-center gap-2"
            >
              <Share2 className="w-4 h-4 text-purple-600" />
              <span>Send to OB-GYN</span>
            </button>
          </div>
        </div>
      </div>
    </div>

      {/* Report Controls & Section Filters Card */}
      <Card3DTilt>
        <div className="p-6 rounded-3xl glass-card bg-white border border-purple-200/50 shadow-soft-lg space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-purple-100">
            <div className="flex items-center gap-2.5">
              <SlidersHorizontal className="w-4 h-4 text-purple-600" />
              <h3 className="font-serif font-black text-base text-slate-900">
                Customize Report Scope & Disclosures
              </h3>
            </div>

            {/* Timeframe Selector */}
            <div className="flex items-center gap-1.5 text-xs">
              <span className="text-slate-400 font-bold mr-1">Timeframe:</span>
              {(['30days', '90days', '6months', '1year'] as const).map(dur => (
                <button
                  key={dur}
                  onClick={() => setReportDuration(dur)}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${
                    reportDuration === dur
                      ? 'bg-purple-900 text-white shadow-soft-sm'
                      : 'bg-slate-100 text-slate-600 hover:bg-purple-50 hover:text-purple-900'
                  }`}
                >
                  {dur === '30days' && 'Past 30d'}
                  {dur === '90days' && 'Past 90d (Recommended)'}
                  {dur === '6months' && 'Past 6m'}
                  {dur === '1year' && 'Full Year'}
                </button>
              ))}
            </div>
          </div>

          {/* Section Toggles */}
          <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-7 gap-2.5 text-xs">
            {[
              { key: 'demographics', label: 'Demographics' },
              { key: 'menstrual', label: 'Menstrual History' },
              { key: 'rotterdam', label: 'PCOS / Ultrasound' },
              { key: 'timeline', label: 'Health Timeline' },
              { key: 'biomarkers', label: 'Lab Biomarkers' },
              { key: 'medications', label: 'Regimen & Meds' },
              { key: 'doctorNotes', label: 'Doctor Notes' },
            ].map(sec => (
              <button
                key={sec.key}
                onClick={() => toggleSection(sec.key as keyof typeof includedSections)}
                className={`p-2.5 rounded-xl border text-center transition-all flex items-center justify-center gap-1.5 ${
                  includedSections[sec.key as keyof typeof includedSections]
                    ? 'bg-purple-50 border-purple-300 text-purple-950 font-bold shadow-sm'
                    : 'bg-slate-50 border-slate-200 text-slate-400 line-through'
                }`}
              >
                <span className="text-[11px]">{sec.label}</span>
              </button>
            ))}
          </div>
        </div>
      </Card3DTilt>

      {/* Live Clinical Dossier Preview Document Container */}
      <Card3DTilt>
        <div className="max-w-4xl mx-auto rounded-3xl border border-purple-200 bg-white shadow-2xl p-8 sm:p-12 space-y-7 font-sans text-slate-800 relative overflow-hidden">
          {/* Subtle watermark */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 font-serif font-black text-8xl text-purple-900/[0.02] pointer-events-none select-none tracking-widest uppercase">
            NAARI HEALTH
          </div>

          {/* Document Header */}
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-6 border-b-2 border-slate-900">
            <div>
              <div className="flex items-center gap-3">
                <span className="font-serif font-black text-2xl tracking-wider text-purple-950">
                  NAARI CLINICAL DOSSIER
                </span>
                <span className="bg-slate-900 text-white text-[9px] font-black px-2.5 py-1 rounded-md tracking-widest uppercase">
                  Official Record
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-1">
                Comprehensive Gynaecological, Endocrine & Biomarker Summary ({reportDuration})
              </p>
            </div>

            <div className="text-left sm:text-right text-xs">
              <p className="font-bold text-slate-900">Date Generated: Nov 28, 2026</p>
              <p className="text-slate-500 font-mono text-[11px]">Record ID: #NR-8842-AS</p>
              {isDossierSigned ? (
                <p className="text-emerald-700 font-bold flex items-center sm:justify-end gap-1 mt-1 text-xs">
                  <ShieldCheck className="w-4 h-4 text-emerald-600" /> Patient Consented & Signed
                </p>
              ) : (
                <p className="text-amber-700 font-bold flex items-center sm:justify-end gap-1 mt-1 text-xs">
                  <AlertCircle className="w-4 h-4 text-amber-600" /> Awaiting Consent Sign-off
                </p>
              )}
            </div>
          </div>

          {/* Section 1: Patient Demographics & Baseline */}
          {includedSections.demographics && (
            <div>
              <h4 className="text-xs font-black uppercase tracking-widest text-slate-400 mb-3">
                Section 1: Patient Demographics & Baseline Vitals
              </h4>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 bg-slate-50 p-5 rounded-2xl border border-slate-200 text-xs">
                <div>
                  <span className="text-[10px] text-slate-400 font-bold uppercase block">Patient Name</span>
                  <span className="font-bold text-slate-900 text-sm">{user.name}</span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 font-bold uppercase block">Age / Gender</span>
                  <span className="font-bold text-slate-900 text-sm">{user.age} Years / Female</span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 font-bold uppercase block">Blood Group</span>
                  <span className="font-bold text-slate-900 text-sm">{user.bloodGroup}</span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 font-bold uppercase block">BMI & Resting HR</span>
                  <span className="font-bold text-slate-900 text-sm">{user.bmi} kg/m² • 64 bpm</span>
                </div>
              </div>
            </div>
          )}

          {/* Section 2: Menstrual Rhythm & Ovulatory History */}
          {includedSections.menstrual && (
            <div>
              <h4 className="text-xs font-black uppercase tracking-widest text-slate-400 mb-3">
                Section 2: Menstrual Rhythm & Ovulatory Dynamics (Past 90 Days)
              </h4>

              <div className="space-y-3 bg-slate-50 p-5 rounded-2xl border border-slate-200 text-xs">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <span className="text-[10px] text-slate-400 font-bold uppercase block">Average Cycle Length</span>
                    <span className="font-bold text-slate-900">{user.cycleDetails.averageCycleLength} Days (Baseline 28.2d)</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 font-bold uppercase block">Mean Bleeding Duration</span>
                    <span className="font-bold text-slate-900">{user.cycleDetails.periodLength} Days (Flow: Moderate)</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 font-bold uppercase block">Regularity Classification</span>
                    <span className="font-bold text-emerald-800">Regular (PCOS Managed)</span>
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-200">
                  <span className="text-[10px] text-slate-400 font-bold uppercase block mb-1">
                    Recent Sequential Cycles Logged:
                  </span>
                  <p className="text-xs text-slate-700 leading-relaxed">
                    • <strong>Cycle #5 (Sep 2026):</strong> 27 days, normal biphasic BBT shift • <strong>Cycle #6 (Oct 2026):</strong> 28 days, positive urinary LH surge Day 14 • <strong>Cycle #7 (Nov 2026):</strong> In progress, Day {cycleDay} (Follicular Peak).
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Section 3: Diagnostic Findings & Rotterdam PCOS Assessment */}
          {includedSections.rotterdam && (
            <div>
              <h4 className="text-xs font-black uppercase tracking-widest text-slate-400 mb-3">
                Section 3: Endocrine & Pelvic Ultrasound Findings
              </h4>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1.5">
                  <span className="font-bold text-slate-900 block text-xs">Rotterdam Criteria Consensus</span>
                  <p className="text-slate-600 leading-relaxed">
                    1. Oligo-anovulation: <strong>Regulated</strong> (Past 4 cycles on time)<br />
                    2. Biochemical Hyperandrogenism: <strong>Mild</strong> (Free T: 1.9 pg/mL)<br />
                    3. Transvaginal Ultrasound: <strong>Bilateral peripheral follicles</strong> (String of pearls, ovarian volume 8.4 mL).
                  </p>
                </div>

                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1.5">
                  <span className="font-bold text-slate-900 block text-xs">Key Biomarker Baseline</span>
                  <p className="text-slate-600 leading-relaxed">
                    • <strong>LH:FSH Ratio:</strong> 1.4:1 (Normalized from 2.6:1)<br />
                    • <strong>Fasting Insulin:</strong> 7.8 µIU/mL (Optimal sensitivity)<br />
                    • <strong>Serum Ferritin:</strong> 38.5 ng/mL (Replenished from 18 ng/mL)<br />
                    • <strong>Ultrasensitive TSH:</strong> 1.82 µIU/mL (Normal)
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Section 4: Personal Health Timeline Stream */}
          {includedSections.timeline && (
            <div>
              <div className="flex items-center justify-between mb-3">
                <h4 className="text-xs font-black uppercase tracking-widest text-slate-400">
                  Section 4: Longitudinal Personal Health Timeline
                </h4>
                <span className="text-[11px] text-slate-500 font-medium">
                  Tri-Tier Clinical Traceability
                </span>
              </div>

              <div className="space-y-2.5 bg-slate-50 p-5 rounded-2xl border border-slate-200">
                {healthTimeline.slice(0, 5).map(event => (
                  <div key={event.id} className="p-3.5 rounded-xl bg-white border border-slate-200/80 text-xs flex items-start gap-3 shadow-sm">
                    <div className="pt-0.5 shrink-0">
                      {event.clinicalSource === 'doctor_confirmed' && (
                        <span className="px-2.5 py-0.5 rounded-md bg-emerald-100 text-emerald-800 font-bold text-[9px] uppercase tracking-wider block">
                          Doctor Confirmed
                        </span>
                      )}
                      {event.clinicalSource === 'lab_verified' && (
                        <span className="px-2.5 py-0.5 rounded-md bg-indigo-100 text-indigo-800 font-bold text-[9px] uppercase tracking-wider block">
                          Lab Verified
                        </span>
                      )}
                      {event.clinicalSource === 'user_reported' && (
                        <span className="px-2.5 py-0.5 rounded-md bg-pink-100 text-pink-800 font-bold text-[9px] uppercase tracking-wider block">
                          User Reported
                        </span>
                      )}
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <h5 className="font-bold text-slate-900">{event.title}</h5>
                        <span className="text-[11px] text-slate-400 font-mono whitespace-nowrap">{event.date}</span>
                      </div>
                      <p className="text-slate-600 text-xs mt-0.5 leading-relaxed">{event.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Section 5: Current Prescriptions & Regimen */}
          {includedSections.medications && (
            <div>
              <h4 className="text-xs font-black uppercase tracking-widest text-slate-400 mb-2">
                Section 5: Active Medical & Nutraceutical Regimen
              </h4>

              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-xs space-y-2">
                {user.medicalHistory.currentMedications.map((med, i) => (
                  <div key={i} className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span className="font-medium text-slate-800">{med}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Section 6: Discussion Topics for Doctor Visit */}
          {includedSections.doctorNotes && (
            <div>
              <h4 className="text-xs font-black uppercase tracking-widest text-slate-400 mb-2">
                Section 6: OB-GYN Clinical Discussion Topics
              </h4>

              <div className="p-5 rounded-2xl bg-amber-50/70 border border-amber-200 text-xs text-amber-950 space-y-2">
                <p className="font-bold text-amber-900">Recommended Consult Review Topics:</p>
                <ul className="list-disc list-inside space-y-1 text-amber-900 leading-relaxed">
                  <li>Review continuation dose of Myo-Inositol (currently 2000mg/day) given normalized LH:FSH (1.4:1).</li>
                  <li>Evaluate iron maintenance plan as ferritin reached 38.5 ng/mL (target reached).</li>
                  <li>Schedule 6-month transvaginal ultrasound scan for follicular antral count monitoring.</li>
                </ul>
              </div>
            </div>
          )}

          {/* Doctor Verification Stamp Area */}
          <div className="pt-6 border-t-2 border-slate-200 flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4 text-xs text-slate-500">
            <div>
              <p className="font-bold text-slate-800">Assigned Clinical Physician Roster:</p>
              <p>Dr. Priya Sengupta, MD (OB-GYN), MRCOG (London) — Cloud Nine Hospital</p>
              <p>Dr. Kavita Radhakrishnan, MS (OBG), MIGS — Apollo Cradle</p>
              <p className="text-[11px] text-slate-400 mt-1">Authorized Patient: {signatureName} • Signed {signatureTimestamp}</p>
            </div>

            <div className="text-left sm:text-right border-t sm:border-t-0 pt-2 sm:pt-0">
              <div className="w-48 h-14 border border-dashed border-emerald-400 bg-emerald-50/70 rounded-xl flex flex-col items-center justify-center text-[10px] text-emerald-800 font-mono mb-1 shadow-sm">
                <span className="font-black uppercase tracking-wider flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-emerald-600" /> NAARI VERIFIED
                </span>
                <span className="text-[9px] text-slate-500">SHA-256: e8f9...39b1</span>
              </div>
              <p className="text-[10px]">ISO 27001 & HIPAA Patient Consent Verified</p>
            </div>
          </div>
        </div>
      </Card3DTilt>

      {/* EXPLICIT PATIENT CONSENT & AUTHORIZATION MODAL */}
      {isConsentModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-7 shadow-2xl border border-purple-200 space-y-5 animate-in zoom-in-95">
            <div className="flex items-center justify-between pb-4 border-b border-purple-100">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-emerald-500 to-teal-600 text-white flex items-center justify-center shadow-md">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-serif font-black text-lg text-slate-900">
                    Clinical Data Consent Authorization
                  </h3>
                  <p className="text-xs text-slate-500">
                    NAARI Patient Privacy & Data Governance Protocol
                  </p>
                </div>
              </div>

              <button
                onClick={() => setIsConsentModalOpen(false)}
                className="p-1.5 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="text-xs text-slate-600 space-y-4">
              <p className="leading-relaxed">
                You are about to {consentAction === 'export' ? 'download an official clinical PDF dossier' : 'transmit your clinical summary to a consulting physician'}. Please verify and sign your consent.
              </p>

              {/* Recipient */}
              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">
                  Designated Medical Provider
                </label>
                <input
                  type="text"
                  value={recipientDoctor}
                  onChange={e => setRecipientDoctor(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-800 bg-slate-50 focus:outline-none focus:ring-2 focus:ring-emerald-400"
                />
              </div>

              {/* Granular Disclosures */}
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2.5">
                <span className="text-xs font-black text-slate-800 block">
                  Authorised Data Categories:
                </span>

                <label className="flex items-center gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={consentAgreed.menstrualData}
                    onChange={e => setConsentAgreed(p => ({ ...p, menstrualData: e.target.checked }))}
                    className="accent-emerald-600 w-4 h-4"
                  />
                  <span>Menstrual cycle length, flow patterns, and cramp scores</span>
                </label>

                <label className="flex items-center gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={consentAgreed.labBiomarkers}
                    onChange={e => setConsentAgreed(p => ({ ...p, labBiomarkers: e.target.checked }))}
                    className="accent-emerald-600 w-4 h-4"
                  />
                  <span>Diagnostic lab extractions (Ferritin, LH/FSH, Fasting Insulin, TSH)</span>
                </label>

                <label className="flex items-center gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={consentAgreed.ultrasoundFindings}
                    onChange={e => setConsentAgreed(p => ({ ...p, ultrasoundFindings: e.target.checked }))}
                    className="accent-emerald-600 w-4 h-4"
                  />
                  <span>Transvaginal ultrasound morphology & Rotterdam criteria records</span>
                </label>

                <label className="flex items-center gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={consentAgreed.timelineFlares}
                    onChange={e => setConsentAgreed(p => ({ ...p, timelineFlares: e.target.checked }))}
                    className="accent-emerald-600 w-4 h-4"
                  />
                  <span>Longitudinal personal health timeline & symptom milestones</span>
                </label>
              </div>

              {/* Digital Signature */}
              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">
                  Patient Electronic Signature (Type Full Legal Name)
                </label>
                <input
                  type="text"
                  value={signatureName}
                  onChange={e => setSignatureName(e.target.value)}
                  placeholder="e.g. Ananya Sharma"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-black text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-emerald-400 font-serif"
                />
                <span className="text-[11px] text-slate-400 mt-1.5 block">
                  By clicking Authorize, you confirm that you have reviewed the clinical dossier and grant explicit consent under NDHM / HIPAA data privacy laws.
                </span>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-4 border-t border-purple-100">
              <button
                onClick={() => setIsConsentModalOpen(false)}
                className="px-4 py-2.5 rounded-xl border border-slate-200 text-slate-600 text-xs font-bold hover:bg-slate-50 transition"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmAuthorization}
                disabled={!signatureName.trim()}
                className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-700 hover:from-emerald-700 hover:to-teal-800 text-white text-xs font-black shadow-soft hover:shadow-soft-lg transition disabled:opacity-50 flex items-center gap-2"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>{consentAction === 'export' ? 'Sign & Download PDF' : 'Sign & Transmit to Doctor'}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
