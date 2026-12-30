import React from 'react';
import { useNaari } from '../../context/NaariContext';
import { Card3DTilt } from '../../components/Card3DTilt';
import { SupportedLanguage, LANGUAGE_METADATA } from '../../services/speechService';
import {
  ShieldCheck,
  Lock,
  UserCheck,
  Building2,
  BrainCircuit,
  Download,
  Trash2,
  Check,
  AlertTriangle,
  Stethoscope,
  Globe,
  Languages,
  Sparkles
} from 'lucide-react';

export const SettingsPage: React.FC = () => {
  const { user, updateUser, addToast, voiceLanguage, setVoiceLanguage } = useNaari();

  const handleLanguageChange = (lang: SupportedLanguage) => {
    setVoiceLanguage(lang);
    addToast(
      'success',
      `Language Updated: ${LANGUAGE_METADATA[lang].label}`,
      `TARA and your Voice Assistant will now converse and respond primarily in ${LANGUAGE_METADATA[lang].nativeLabel}.`
    );
  };

  const handleToggleDoctorShare = () => {
    const current = user.privacyConsent.shareWithDoctor;
    updateUser({
      privacyConsent: {
        ...user.privacyConsent,
        shareWithDoctor: !current,
      },
    });
  };

  const handleToggleOrgAnonymize = () => {
    const current = user.privacyConsent.anonymizeForOrganisation;
    updateUser({
      privacyConsent: {
        ...user.privacyConsent,
        anonymizeForOrganisation: !current,
      },
    });
  };

  const handleToggleAI = () => {
    const current = user.privacyConsent.allowAIPredictions;
    updateUser({
      privacyConsent: {
        ...user.privacyConsent,
        allowAIPredictions: !current,
      },
    });
  };

  const handleToggleBiometric = () => {
    const current = user.privacyConsent.biometricLock;
    updateUser({
      privacyConsent: {
        ...user.privacyConsent,
        biometricLock: !current,
      },
    });
  };

  const handleExportData = () => {
    addToast(
      'success',
      'Health Vault Exported',
      'Encrypted JSON package created with all cycle histories, lab results, and symptom logs.'
    );
  };

  const handleDeleteRequest = () => {
    addToast(
      'warning',
      'Purge Request Logged',
      'In compliance with GDPR "Right to Be Forgotten", your records will be irreversibly erased in 24 hours unless cancelled.'
    );
  };

  return (
    <div className="relative min-h-screen space-y-8 pb-16">
      {/* Hero Banner */}
      <div className="relative overflow-hidden rounded-3xl p-8 glass-lavender border border-white/80 shadow-[0_16px_40px_rgba(168,85,247,0.1)] bg-white/75 backdrop-blur-2xl">
        <div className="absolute -top-16 -right-16 w-64 h-64 bg-gradient-to-br from-purple-400/20 to-indigo-400/20 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-100/70 border border-emerald-300 text-emerald-900 text-[11px] font-bold uppercase tracking-wider">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
              <span>Zero-Knowledge Encryption & Governance</span>
            </div>
            <h1 className="font-serif font-black text-3xl md:text-4xl text-slate-900 tracking-tight">
              Privacy Architecture, Consent & Health Governance
            </h1>
            <p className="text-sm text-slate-600 max-w-2xl leading-relaxed">
              At NAARI, your biological records belong strictly to you. Configure granular permissions for clinical consultation sharing, anonymous corporate wellness benchmarking, and biometric security.
            </p>
          </div>
        </div>
      </div>

      {/* Primary Multilingual Preference Card (TARA & Voice Agent) */}
      <Card3DTilt>
        <div className="p-7 rounded-3xl glass-card border border-white/80 shadow-[0_16px_40px_rgba(168,85,247,0.1)] bg-white/75 backdrop-blur-2xl space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-purple-600 to-pink-500 text-white flex items-center justify-center shadow-md">
                <Languages className="w-6 h-6" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-serif font-black text-xl text-slate-900">
                    Primary Language & AI Companion Accent
                  </h3>
                  <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-purple-100 text-purple-800 border border-purple-200 uppercase tracking-wider">
                    Synced with TARA
                  </span>
                </div>
                <p className="text-xs text-slate-500 mt-0.5">
                  The primary language selected here directs all responses from TARA, speech recognition, and spoken female audio.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 text-xs font-bold text-slate-500 bg-white/80 px-3.5 py-1.5 rounded-xl border border-purple-100 shadow-sm shrink-0">
              <Globe className="w-4 h-4 text-purple-600" />
              <span>Active: <strong className="text-purple-900">{LANGUAGE_METADATA[voiceLanguage].nativeLabel}</strong></span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {(['en', 'kn', 'hi'] as SupportedLanguage[]).map(lang => {
              const meta = LANGUAGE_METADATA[lang];
              const isSelected = voiceLanguage === lang;
              return (
                <div
                  key={lang}
                  onClick={() => handleLanguageChange(lang)}
                  className={`p-5 rounded-2xl border-2 cursor-pointer transition-all duration-300 flex flex-col justify-between space-y-3 ${
                    isSelected
                      ? 'border-purple-600 bg-purple-50/80 shadow-md ring-2 ring-purple-200'
                      : 'border-slate-200/80 bg-white hover:border-purple-300 hover:shadow-soft-sm'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-black text-purple-800 uppercase tracking-wider">
                      {meta.label}
                    </span>
                    {isSelected ? (
                      <div className="w-5 h-5 rounded-full bg-purple-600 text-white flex items-center justify-center shadow-sm">
                        <Check className="w-3.5 h-3.5 stroke-[3]" />
                      </div>
                    ) : (
                      <div className="w-5 h-5 rounded-full border border-slate-300" />
                    )}
                  </div>

                  <div>
                    <span className="font-serif font-black text-2xl text-slate-900 block my-1">
                      {meta.nativeLabel}
                    </span>
                    <p className="text-[11px] text-slate-500 leading-snug">
                      {lang === 'kn'
                        ? 'ಕನ್ನಡದಲ್ಲಿ ನೈಸರ್ಗಿಕ ಸಂಭಾಷಣೆ ಮತ್ತು ಆಡಿಯೋ ಮಾರ್ಗದರ್ಶನ'
                        : lang === 'hi'
                        ? 'हिंदी में आत्मीय व स्पष्ट स्वास्थ्य मार्गदर्शन'
                        : 'Clinical precision with empathetic global female voice'}
                    </p>
                  </div>

                  <div className="pt-2 border-t border-purple-100/60 flex items-center justify-between text-[10px] text-purple-900 font-bold">
                    <span>Female Voice Engine</span>
                    <span>{isSelected ? 'Currently Selected ✓' : 'Tap to Switch'}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </Card3DTilt>

      {/* Consent Toggles Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Doctor Sharing Consent */}
        <Card3DTilt>
          <div className="p-7 rounded-3xl glass-card border border-white/80 shadow-[0_16px_40px_rgba(168,85,247,0.08)] bg-white/75 backdrop-blur-2xl space-y-4 h-full">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-purple-100 text-purple-700 flex items-center justify-center shadow-sm">
                  <Stethoscope className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-serif font-black text-base text-slate-900">
                    Doctor Clinical Consent
                  </h4>
                  <p className="text-xs text-slate-500">OB-GYN Telemedicine Access</p>
                </div>
              </div>

              <button
                onClick={handleToggleDoctorShare}
                className={`w-14 h-7 rounded-full transition-colors relative p-0.5 shadow-inner ${
                  user.privacyConsent.shareWithDoctor ? 'bg-purple-600' : 'bg-slate-300'
                }`}
              >
                <div
                  className={`w-6 h-6 rounded-full bg-white transition-transform shadow-md ${
                    user.privacyConsent.shareWithDoctor ? 'translate-x-7' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed">
              Permits verified physicians (e.g. Dr. Priya Sengupta) to review your 28-day cycle wheel, symptom logs, and lab panels during telemedicine visits.
            </p>

            <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 text-xs text-slate-600 space-y-1">
              <span className="font-bold text-slate-900 block">Authorized Physicians:</span>
              <p>• Dr. Priya Sengupta (Senior Consultant OB-GYN)</p>
              <p>• Dr. Kavita Radhakrishnan (MIGS Surgeon)</p>
            </div>
          </div>
        </Card3DTilt>

        {/* Corporate / College Wellness Index */}
        <Card3DTilt>
          <div className="p-7 rounded-3xl glass-card border border-white/80 shadow-[0_16px_40px_rgba(168,85,247,0.08)] bg-white/75 backdrop-blur-2xl space-y-4 h-full">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center shadow-sm">
                  <Building2 className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-serif font-black text-base text-slate-900">
                    Organisation Wellness Index
                  </h4>
                  <p className="text-xs text-slate-500">Differential Privacy Guaranteed</p>
                </div>
              </div>

              <button
                onClick={handleToggleOrgAnonymize}
                className={`w-14 h-7 rounded-full transition-colors relative p-0.5 shadow-inner ${
                  user.privacyConsent.anonymizeForOrganisation ? 'bg-emerald-600' : 'bg-slate-300'
                }`}
              >
                <div
                  className={`w-6 h-6 rounded-full bg-white transition-transform shadow-md ${
                    user.privacyConsent.anonymizeForOrganisation ? 'translate-x-7' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed">
              Contributes your cycle readiness sentiment to NovaTech Global’s aggregate employee wellness dashboard. Your name, email, and personal cycle dates remain 100% hidden.
            </p>

            <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 leading-relaxed">
              <strong>Impact:</strong> Powers flexible menstrual leave approval workflows and automated restroom essentials dispenser stocking on Campus Floor 3.
            </div>
          </div>
        </Card3DTilt>

        {/* AI Predictive Modeling */}
        <Card3DTilt>
          <div className="p-7 rounded-3xl glass-card border border-white/80 shadow-[0_16px_40px_rgba(168,85,247,0.08)] bg-white/75 backdrop-blur-2xl space-y-4 h-full">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-pink-100 text-pink-700 flex items-center justify-center shadow-sm">
                  <BrainCircuit className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-serif font-black text-base text-slate-900">
                    Naari Clinical AI Modeling
                  </h4>
                  <p className="text-xs text-slate-500">Predictive Hormone Trajectories</p>
                </div>
              </div>

              <button
                onClick={handleToggleAI}
                className={`w-14 h-7 rounded-full transition-colors relative p-0.5 shadow-inner ${
                  user.privacyConsent.allowAIPredictions ? 'bg-pink-600' : 'bg-slate-300'
                }`}
              >
                <div
                  className={`w-6 h-6 rounded-full bg-white transition-transform shadow-md ${
                    user.privacyConsent.allowAIPredictions ? 'translate-x-7' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed">
              Permits local on-device machine learning models to forecast estrogen dips, PMS latency, and strength workout windows.
            </p>
          </div>
        </Card3DTilt>

        {/* Biometric Security */}
        <Card3DTilt>
          <div className="p-7 rounded-3xl glass-card border border-white/80 shadow-[0_16px_40px_rgba(168,85,247,0.08)] bg-white/75 backdrop-blur-2xl space-y-4 h-full">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-slate-100 text-slate-700 flex items-center justify-center shadow-sm">
                  <Lock className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-serif font-black text-base text-slate-900">
                    Biometric App Lock
                  </h4>
                  <p className="text-xs text-slate-500">FaceID / TouchID Requirement</p>
                </div>
              </div>

              <button
                onClick={handleToggleBiometric}
                className={`w-14 h-7 rounded-full transition-colors relative p-0.5 shadow-inner ${
                  user.privacyConsent.biometricLock ? 'bg-purple-900' : 'bg-slate-300'
                }`}
              >
                <div
                  className={`w-6 h-6 rounded-full bg-white transition-transform shadow-md ${
                    user.privacyConsent.biometricLock ? 'translate-x-7' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed">
              Require biometric authentication whenever the NAARI sanctuary portal is brought into the foreground.
            </p>
          </div>
        </Card3DTilt>
      </div>

      {/* Data Sovereignty & Portability Actions */}
      <Card3DTilt>
        <div className="p-7 rounded-3xl glass-card border border-purple-100 shadow-soft-lg bg-white space-y-5">
          <h3 className="font-serif font-black text-lg text-slate-900">
            Data Sovereignty & Portability
          </h3>

          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-5 rounded-2xl bg-slate-50 border border-slate-200">
            <div>
              <h5 className="text-xs font-black text-slate-900">Download Complete Health Archive</h5>
              <p className="text-xs text-slate-500 mt-0.5">
                Export all logged cycles, lab biomarker matrices, and symptoms in FHIR / JSON standard.
              </p>
            </div>
            <button
              onClick={handleExportData}
              className="px-5 py-2.5 rounded-xl bg-white border border-purple-200 text-purple-900 text-xs font-bold hover:bg-purple-50 transition shadow-sm flex items-center gap-2 shrink-0"
            >
              <Download className="w-4 h-4" /> Export My Archive
            </button>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-5 rounded-2xl bg-rose-50/50 border border-rose-200">
            <div>
              <h5 className="text-xs font-black text-rose-900">Request Permanent Data Erasure</h5>
              <p className="text-xs text-rose-700 mt-0.5">
                Irreversibly delete your account, patient profile, and all diagnostic logs from cloud databases.
              </p>
            </div>
            <button
              onClick={handleDeleteRequest}
              className="px-5 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold transition shadow-sm flex items-center gap-2 shrink-0"
            >
              <Trash2 className="w-4 h-4" /> Purge Account
            </button>
          </div>
        </div>
      </Card3DTilt>
    </div>
  );
};
