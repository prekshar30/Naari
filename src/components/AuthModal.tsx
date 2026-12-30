import React, { useState } from 'react';
import { useNaari } from '../context/NaariContext';
import { NaariLogo } from './NaariLogo';
import { AuthRole } from '../types';
import {
  X,
  ShieldCheck,
  Phone,
  Mail,
  ArrowRight,
  Lock,
  User,
  Sparkles,
  Stethoscope,
  Building2,
  Heart,
  Award,
  Users,
  Hospital,
  CheckCircle2,
  KeyRound
} from 'lucide-react';

export const AuthModal: React.FC = () => {
  const {
    isAuthModalOpen,
    setIsAuthModalOpen,
    login,
    register,
    switchPersona,
    addToast
  } = useNaari();

  const [authView, setAuthView] = useState<'login' | 'register' | 'forgot'>('login');
  const [authRole, setAuthRole] = useState<AuthRole>('woman');
  const [loginMethod, setLoginMethod] = useState<'email' | 'phone'>('email');

  // Woman form state
  const [womanEmail, setWomanEmail] = useState('ananya.sharma@naari.care');
  const [womanPhone, setWomanPhone] = useState('+91 98765 43210');
  const [womanName, setWomanName] = useState('Ananya Sharma');
  const [womanAge, setWomanAge] = useState('27');
  const [womanHealthGoal, setWomanHealthGoal] = useState('PCOS Remission & Menstrual Regularity');

  // Doctor form state
  const [doctorEmail, setDoctorEmail] = useState('dr.priya@naariclinic.in');
  const [doctorPhone, setDoctorPhone] = useState('+91 98450 12345');
  const [doctorName, setDoctorName] = useState('Dr. Priya Sengupta');
  const [doctorLicense, setDoctorLicense] = useState('NMC-2010-84729-KA');
  const [doctorSpecialization, setDoctorSpecialization] = useState('Senior Consultant OB-GYN & Reproductive Endocrinology');
  const [doctorHospital, setDoctorHospital] = useState('Fortis Memorial & Naari Clinical Advisory');

  // Organisation form state
  const [orgEmail, setOrgEmail] = useState('maya.raman@novatech.io');
  const [orgPhone, setOrgPhone] = useState('+91 99800 54321');
  const [orgName, setOrgName] = useState('NovaTech Solutions Pvt Ltd');
  const [orgType, setOrgType] = useState('Corporate Enterprise (Technology & IT)');
  const [orgWorkforce, setOrgWorkforce] = useState('1450');
  const [orgFocus, setOrgFocus] = useState('Smart Sanitary Pad Dispensers & Leave Telemetry');

  // Shared credentials & security
  const [password, setPassword] = useState('••••••••••');
  const [otpCode, setOtpCode] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [resetSuccess, setResetSuccess] = useState(false);
  const [agreedToTerms, setAgreedToTerms] = useState(true);

  if (!isAuthModalOpen) return null;

  // Handle Sign In submission
  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    let identifier = '';
    if (authRole === 'woman') {
      identifier = loginMethod === 'email' ? womanEmail : womanPhone;
    } else if (authRole === 'doctor') {
      identifier = loginMethod === 'email' ? doctorEmail : doctorLicense;
    } else {
      identifier = loginMethod === 'email' ? orgEmail : orgName;
    }

    login(identifier, password, authRole);
    setIsAuthModalOpen(false);
  };

  // Handle Registration submission
  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!agreedToTerms) {
      addToast('warning', 'Consent Required', 'Please review and accept the compliance and privacy terms.');
      return;
    }

    if (authRole === 'doctor') {
      register(doctorName, doctorEmail, doctorPhone, 'doctor', {
        license: doctorLicense,
        specialization: doctorSpecialization,
        hospital: doctorHospital,
      });
    } else if (authRole === 'organisation') {
      register(orgName, orgEmail, orgPhone, 'organisation', {
        orgType,
        workforce: orgWorkforce,
        focus: orgFocus,
      });
    } else {
      register(womanName, womanEmail, womanPhone, 'woman', {
        age: womanAge,
        healthGoal: womanHealthGoal,
      });
    }

    setIsAuthModalOpen(false);
  };

  // Handle Forgot Password submission
  const handleForgotSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!otpSent) {
      setOtpSent(true);
      setOtpCode('8842');
      addToast('info', 'Reset Token Generated', 'Demo secure verification token is 8842 (auto-filled).');
    } else {
      setResetSuccess(true);
      setTimeout(() => {
        setAuthView('login');
        setResetSuccess(false);
        setOtpSent(false);
        addToast('success', 'Security Credentials Reset', 'Password updated successfully. You may now sign in.');
      }, 1100);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        onClick={() => setIsAuthModalOpen(false)}
        className="fixed inset-0 bg-slate-900/60 backdrop-blur-md transition-opacity"
      />

      <div className="relative w-full max-w-lg rounded-3xl glass-card bg-white/95 border border-naari-lavender-200 shadow-2xl p-6 sm:p-8 animate-in fade-in zoom-in-95 font-sans my-8 max-h-[90vh] overflow-y-auto">
        <button
          onClick={() => setIsAuthModalOpen(false)}
          className="absolute top-5 right-5 p-1.5 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Brand Logo Header */}
        <div className="text-center mb-5">
          <div className="flex justify-center mb-2">
            <NaariLogo size="lg" showText={false} animated={true} />
          </div>
          <h3 className="font-serif font-black text-2xl text-transparent bg-clip-text bg-gradient-to-r from-naari-lavender-900 via-naari-lavender-700 to-naari-pink-600">
            {authView === 'login' && 'Sign In to NAARI'}
            {authView === 'register' && 'Create Your NAARI Account'}
            {authView === 'forgot' && 'Reset Security Credentials'}
          </h3>
          <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
            Where feminine vitality meets clinical insight across 3 connected portals.
          </p>
        </div>

        {/* 1-Click Demo Persona Shortcut Bar */}
        {authView === 'login' && (
          <div className="mb-5 p-3 rounded-2xl bg-gradient-to-br from-naari-lavender-50 via-white to-naari-pink-50/60 border border-naari-lavender-200/80 shadow-soft-sm">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[10px] font-bold text-naari-lavender-900 uppercase tracking-wider flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-naari-lavender-600" />
                1-Click Quick Demo Access
              </span>
              <span className="text-[10px] text-slate-400 font-medium">Instant Test</span>
            </div>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => {
                  switchPersona('Ananya (Woman)');
                  setIsAuthModalOpen(false);
                }}
                className="p-2 rounded-xl text-left bg-white border border-naari-lavender-200 hover:border-naari-lavender-500 hover:shadow-soft-sm transition"
              >
                <p className="text-[11px] font-bold text-slate-800 leading-tight">Ananya</p>
                <p className="text-[9px] text-rose-600 font-semibold">Woman Portal</p>
              </button>
              <button
                type="button"
                onClick={() => {
                  switchPersona('Dr. Priya (Doctor)');
                  setIsAuthModalOpen(false);
                }}
                className="p-2 rounded-xl text-left bg-white border border-purple-200 hover:border-purple-500 hover:shadow-soft-sm transition"
              >
                <p className="text-[11px] font-bold text-slate-800 leading-tight">Dr. Priya</p>
                <p className="text-[9px] text-indigo-600 font-semibold">Doctor Portal</p>
              </button>
              <button
                type="button"
                onClick={() => {
                  switchPersona('Maya Raman (Org VP)');
                  setIsAuthModalOpen(false);
                }}
                className="p-2 rounded-xl text-left bg-white border border-emerald-200 hover:border-emerald-500 hover:shadow-soft-sm transition"
              >
                <p className="text-[11px] font-bold text-slate-800 leading-tight">Maya Raman</p>
                <p className="text-[9px] text-emerald-600 font-semibold">Org Portal</p>
              </button>
            </div>
          </div>
        )}

        {/* View Switcher Tabs (Sign In vs Create Account) */}
        {authView !== 'forgot' && (
          <div className="flex border-b border-slate-200 mb-5 text-xs font-bold">
            <button
              onClick={() => setAuthView('login')}
              className={`flex-1 py-2 text-center transition border-b-2 -mb-[1px] ${
                authView === 'login'
                  ? 'border-naari-lavender-600 text-naari-lavender-800'
                  : 'border-transparent text-slate-400 hover:text-slate-700'
              }`}
            >
              Sign In
            </button>
            <button
              onClick={() => setAuthView('register')}
              className={`flex-1 py-2 text-center transition border-b-2 -mb-[1px] ${
                authView === 'register'
                  ? 'border-naari-lavender-600 text-naari-lavender-800'
                  : 'border-transparent text-slate-400 hover:text-slate-700'
              }`}
            >
              Create Account
            </button>
          </div>
        )}

        {/* 3-PORTAL ROLE SELECTOR (Woman, Doctor, Organisation) */}
        {authView !== 'forgot' && (
          <div className="mb-5 space-y-1.5">
            <label className="block text-[11px] font-bold text-slate-600 uppercase tracking-wider">
              Select Your Portal Role:
            </label>
            <div className="grid grid-cols-3 gap-2">
              {/* Role 1: Woman */}
              <button
                type="button"
                onClick={() => {
                  setAuthRole('woman');
                  setLoginMethod('email');
                }}
                className={`p-2.5 rounded-2xl border text-center transition-all flex flex-col items-center justify-center gap-1 ${
                  authRole === 'woman'
                    ? 'bg-gradient-to-tr from-rose-50 to-purple-50 border-rose-300 text-rose-900 shadow-soft-sm ring-2 ring-rose-400 font-bold'
                    : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
              >
                <Heart className={`w-4 h-4 ${authRole === 'woman' ? 'text-rose-500 fill-rose-500' : 'text-slate-400'}`} />
                <span className="text-[11px] font-bold block leading-tight">Woman User</span>
                <span className="text-[9px] text-slate-400 block font-normal">Personal Health</span>
              </button>

              {/* Role 2: Doctor */}
              <button
                type="button"
                onClick={() => {
                  setAuthRole('doctor');
                  setLoginMethod('email');
                }}
                className={`p-2.5 rounded-2xl border text-center transition-all flex flex-col items-center justify-center gap-1 ${
                  authRole === 'doctor'
                    ? 'bg-gradient-to-tr from-indigo-50 to-purple-50 border-indigo-300 text-indigo-900 shadow-soft-sm ring-2 ring-indigo-400 font-bold'
                    : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
              >
                <Stethoscope className={`w-4 h-4 ${authRole === 'doctor' ? 'text-indigo-600' : 'text-slate-400'}`} />
                <span className="text-[11px] font-bold block leading-tight">Doctor</span>
                <span className="text-[9px] text-slate-400 block font-normal">Clinical OB-GYN</span>
              </button>

              {/* Role 3: Organisation */}
              <button
                type="button"
                onClick={() => {
                  setAuthRole('organisation');
                  setLoginMethod('email');
                }}
                className={`p-2.5 rounded-2xl border text-center transition-all flex flex-col items-center justify-center gap-1 ${
                  authRole === 'organisation'
                    ? 'bg-gradient-to-tr from-emerald-50 to-teal-50 border-emerald-300 text-emerald-900 shadow-soft-sm ring-2 ring-emerald-400 font-bold'
                    : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
              >
                <Building2 className={`w-4 h-4 ${authRole === 'organisation' ? 'text-emerald-600' : 'text-slate-400'}`} />
                <span className="text-[11px] font-bold block leading-tight">Organisation</span>
                <span className="text-[9px] text-slate-400 block font-normal">Campus & Corp</span>
              </button>
            </div>
          </div>
        )}

        {/* ======================================================== */}
        {/* VIEW 1: SIGN IN FORM */}
        {/* ======================================================== */}
        {authView === 'login' && (
          <form onSubmit={handleLoginSubmit} className="space-y-4 text-xs">
            {/* Login Method Toggle */}
            <div className="flex p-1 bg-slate-100 rounded-xl text-[11px] font-semibold text-slate-600 mb-2">
              <button
                type="button"
                onClick={() => setLoginMethod('email')}
                className={`flex-1 py-1.5 rounded-lg transition ${
                  loginMethod === 'email' ? 'bg-white text-slate-900 shadow-sm font-bold' : ''
                }`}
              >
                {authRole === 'woman' && 'Email Address'}
                {authRole === 'doctor' && 'Clinical Email'}
                {authRole === 'organisation' && 'Work Email'}
              </button>
              <button
                type="button"
                onClick={() => setLoginMethod('phone')}
                className={`flex-1 py-1.5 rounded-lg transition ${
                  loginMethod === 'phone' ? 'bg-white text-slate-900 shadow-sm font-bold' : ''
                }`}
              >
                {authRole === 'woman' && 'Phone (OTP)'}
                {authRole === 'doctor' && 'Medical License #'}
                {authRole === 'organisation' && 'Campus ID'}
              </button>
            </div>

            {/* Input 1: Primary Identifier */}
            {loginMethod === 'email' ? (
              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">
                  {authRole === 'woman' && 'Registered Personal Email'}
                  {authRole === 'doctor' && 'Official Clinical Email (Hospital / Practice)'}
                  {authRole === 'organisation' && 'Enterprise / Campus Domain Email'}
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    value={
                      authRole === 'woman'
                        ? womanEmail
                        : authRole === 'doctor'
                        ? doctorEmail
                        : orgEmail
                    }
                    onChange={e => {
                      if (authRole === 'woman') setWomanEmail(e.target.value);
                      else if (authRole === 'doctor') setDoctorEmail(e.target.value);
                      else setOrgEmail(e.target.value);
                    }}
                    required
                    placeholder="name@domain.com"
                    className="w-full pl-9 pr-3.5 py-2.5 rounded-2xl border border-slate-200 text-xs focus:outline-none focus:border-naari-lavender-500 shadow-soft-sm"
                  />
                </div>
              </div>
            ) : (
              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">
                  {authRole === 'woman' && 'Mobile Number (for SMS OTP)'}
                  {authRole === 'doctor' && 'NMC / Medical Council Registration Number'}
                  {authRole === 'organisation' && 'Corporate Partner Identifier'}
                </label>
                <div className="relative">
                  {authRole === 'woman' ? (
                    <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  ) : authRole === 'doctor' ? (
                    <Award className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  ) : (
                    <Building2 className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  )}
                  <input
                    type="text"
                    value={
                      authRole === 'woman'
                        ? womanPhone
                        : authRole === 'doctor'
                        ? doctorLicense
                        : orgName
                    }
                    onChange={e => {
                      if (authRole === 'woman') setWomanPhone(e.target.value);
                      else if (authRole === 'doctor') setDoctorLicense(e.target.value);
                      else setOrgName(e.target.value);
                    }}
                    required
                    placeholder={
                      authRole === 'woman'
                        ? '+91 98765 43210'
                        : authRole === 'doctor'
                        ? 'NMC-2010-84729-KA'
                        : 'NovaTech Solutions'
                    }
                    className="w-full pl-9 pr-3.5 py-2.5 rounded-2xl border border-slate-200 text-xs focus:outline-none focus:border-naari-lavender-500 shadow-soft-sm"
                  />
                </div>
              </div>
            )}

            {/* Input 2: Password / Security PIN */}
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-[11px] font-bold text-slate-700">
                  {authRole === 'doctor' ? 'Clinical Access PIN / Password' : 'Password / Security PIN'}
                </label>
                <button
                  type="button"
                  onClick={() => setAuthView('forgot')}
                  className="text-[10px] font-bold text-naari-lavender-600 hover:underline"
                >
                  Forgot Password?
                </button>
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  required
                  className="w-full pl-9 pr-3.5 py-2.5 rounded-2xl border border-slate-200 text-xs focus:outline-none focus:border-naari-lavender-500 shadow-soft-sm"
                />
              </div>
            </div>

            {/* Role-Specific Credential Badge */}
            <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-[11px] text-slate-600 flex items-center justify-between">
              <span className="font-medium">
                {authRole === 'woman' && 'Target: Personal Health & Cycle Sanctuary'}
                {authRole === 'doctor' && 'Target: Dr. Priya Sengupta Clinical OB-GYN Portal'}
                {authRole === 'organisation' && 'Target: Maya Raman Corporate Health & Dispenser Telemetry'}
              </span>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-white border border-slate-200">
                Verified
              </span>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              className={`w-full py-3 rounded-2xl text-white font-bold text-xs shadow-soft hover:shadow-soft-lg transition flex items-center justify-center gap-1.5 btn-shimmer ${
                authRole === 'woman'
                  ? 'bg-gradient-to-r from-rose-500 via-naari-lavender-600 to-purple-600'
                  : authRole === 'doctor'
                  ? 'bg-gradient-to-r from-indigo-600 via-purple-600 to-indigo-700'
                  : 'bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-700'
              }`}
            >
              <span>
                {authRole === 'woman' && 'Sign In to Personal Health Sanctuary'}
                {authRole === 'doctor' && 'Sign In to Clinical Doctor Portal'}
                {authRole === 'organisation' && 'Sign In to Organisation Wellness Portal'}
              </span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>
        )}

        {/* ======================================================== */}
        {/* VIEW 2: REGISTRATION FORM */}
        {/* ======================================================== */}
        {authView === 'register' && (
          <form onSubmit={handleRegisterSubmit} className="space-y-3.5 text-xs">
            {/* WOMAN REGISTRATION FIELDS */}
            {authRole === 'woman' && (
              <>
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">
                    Full Name *
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={womanName}
                      onChange={e => setWomanName(e.target.value)}
                      required
                      placeholder="e.g. Ananya Sharma"
                      className="w-full pl-9 pr-3.5 py-2.5 rounded-2xl border border-slate-200 text-xs focus:outline-none focus:border-naari-lavender-500"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">
                      Age *
                    </label>
                    <input
                      type="number"
                      value={womanAge}
                      onChange={e => setWomanAge(e.target.value)}
                      required
                      className="w-full px-3.5 py-2.5 rounded-2xl border border-slate-200 text-xs focus:outline-none focus:border-naari-lavender-500"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">
                      Mobile Number *
                    </label>
                    <input
                      type="tel"
                      value={womanPhone}
                      onChange={e => setWomanPhone(e.target.value)}
                      required
                      className="w-full px-3.5 py-2.5 rounded-2xl border border-slate-200 text-xs focus:outline-none focus:border-naari-lavender-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">
                    Email Address *
                  </label>
                  <input
                    type="email"
                    value={womanEmail}
                    onChange={e => setWomanEmail(e.target.value)}
                    required
                    className="w-full px-3.5 py-2.5 rounded-2xl border border-slate-200 text-xs focus:outline-none focus:border-naari-lavender-500"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">
                    Primary Health Focus
                  </label>
                  <select
                    value={womanHealthGoal}
                    onChange={e => setWomanHealthGoal(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-2xl border border-slate-200 text-xs bg-white focus:outline-none focus:border-naari-lavender-500"
                  >
                    <option value="PCOS Remission & Menstrual Regularity">PCOS Remission & Menstrual Regularity</option>
                    <option value="Severe Cramp & Dysmenorrhea Relief">Severe Cramp & Dysmenorrhea Relief</option>
                    <option value="Endocrine & Thyroid Optimization">Endocrine & Thyroid Optimization</option>
                    <option value="Fertility & Preconception Planning">Fertility & Preconception Planning</option>
                    <option value="Postpartum Recovery & Pelvic Health">Postpartum Recovery & Pelvic Health</option>
                  </select>
                </div>
              </>
            )}

            {/* DOCTOR REGISTRATION FIELDS */}
            {authRole === 'doctor' && (
              <>
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">
                    Doctor's Full Name (with Title) *
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={doctorName}
                      onChange={e => setDoctorName(e.target.value)}
                      required
                      placeholder="e.g. Dr. Priya Sengupta"
                      className="w-full pl-9 pr-3.5 py-2.5 rounded-2xl border border-slate-200 text-xs focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">
                      NMC / MCI License # *
                    </label>
                    <input
                      type="text"
                      value={doctorLicense}
                      onChange={e => setDoctorLicense(e.target.value)}
                      required
                      placeholder="NMC-2010-84729"
                      className="w-full px-3.5 py-2.5 rounded-2xl border border-slate-200 text-xs focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">
                      Clinic Contact Mobile *
                    </label>
                    <input
                      type="tel"
                      value={doctorPhone}
                      onChange={e => setDoctorPhone(e.target.value)}
                      required
                      placeholder="+91 98450 12345"
                      className="w-full px-3.5 py-2.5 rounded-2xl border border-slate-200 text-xs focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">
                    Professional Medical Email *
                  </label>
                  <input
                    type="email"
                    value={doctorEmail}
                    onChange={e => setDoctorEmail(e.target.value)}
                    required
                    placeholder="doctor@hospital.org"
                    className="w-full px-3.5 py-2.5 rounded-2xl border border-slate-200 text-xs focus:outline-none focus:border-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">
                    Clinical Specialization *
                  </label>
                  <select
                    value={doctorSpecialization}
                    onChange={e => setDoctorSpecialization(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-2xl border border-slate-200 text-xs bg-white focus:outline-none focus:border-indigo-500"
                  >
                    <option value="Senior Consultant OB-GYN & Reproductive Endocrinology">Senior Consultant OB-GYN & Reproductive Endocrinology</option>
                    <option value="Holistic Gynaecological Surgeon & Endometriosis Specialist">Holistic Gynaecological Surgeon & Endometriosis Specialist (MIGS)</option>
                    <option value="Women’s Metabolic Health & Functional Endocrinologist">Women’s Metabolic Health & Functional Endocrinologist</option>
                    <option value="Pelvic Health Physiotherapist & Urogynecological Rehab">Pelvic Health Physiotherapist & Urogynecological Rehab</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">
                    Hospital / Clinical Affiliation
                  </label>
                  <input
                    type="text"
                    value={doctorHospital}
                    onChange={e => setDoctorHospital(e.target.value)}
                    placeholder="e.g. Fortis Memorial / Apollo Spectra"
                    className="w-full px-3.5 py-2.5 rounded-2xl border border-slate-200 text-xs focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </>
            )}

            {/* ORGANISATION REGISTRATION FIELDS */}
            {authRole === 'organisation' && (
              <>
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">
                    Organisation / Campus Name *
                  </label>
                  <div className="relative">
                    <Building2 className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={orgName}
                      onChange={e => setOrgName(e.target.value)}
                      required
                      placeholder="e.g. NovaTech Solutions Pvt Ltd / Campus"
                      className="w-full pl-9 pr-3.5 py-2.5 rounded-2xl border border-slate-200 text-xs focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">
                      Organisation Type *
                    </label>
                    <select
                      value={orgType}
                      onChange={e => setOrgType(e.target.value)}
                      className="w-full px-2.5 py-2.5 rounded-2xl border border-slate-200 text-xs bg-white focus:outline-none focus:border-emerald-500"
                    >
                      <option value="Corporate Enterprise (Technology & IT)">Corporate Enterprise (Tech/IT)</option>
                      <option value="University Campus">University Campus</option>
                      <option value="Manufacturing & Operations">Manufacturing / Plant</option>
                      <option value="Healthcare & NGO">Healthcare & NGO</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">
                      Female Workforce / Students *
                    </label>
                    <input
                      type="number"
                      value={orgWorkforce}
                      onChange={e => setOrgWorkforce(e.target.value)}
                      required
                      placeholder="e.g. 1200"
                      className="w-full px-3.5 py-2.5 rounded-2xl border border-slate-200 text-xs focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">
                      Work Email *
                    </label>
                    <input
                      type="email"
                      value={orgEmail}
                      onChange={e => setOrgEmail(e.target.value)}
                      required
                      placeholder="admin@company.com"
                      className="w-full px-3.5 py-2.5 rounded-2xl border border-slate-200 text-xs focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">
                      Official Contact Phone *
                    </label>
                    <input
                      type="tel"
                      value={orgPhone}
                      onChange={e => setOrgPhone(e.target.value)}
                      required
                      placeholder="+91 99800 54321"
                      className="w-full px-3.5 py-2.5 rounded-2xl border border-slate-200 text-xs focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">
                    Primary Deployment Focus
                  </label>
                  <select
                    value={orgFocus}
                    onChange={e => setOrgFocus(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-2xl border border-slate-200 text-xs bg-white focus:outline-none focus:border-emerald-500"
                  >
                    <option value="Smart Sanitary Pad Dispensers & Leave Telemetry">Smart Sanitary Pad Dispensers & Leave Telemetry</option>
                    <option value="Menstrual Health & Ergonomics Masterclasses">Menstrual Health & Ergonomics Masterclasses</option>
                    <option value="Subsidized NGO Rural Hygiene Partnerships">Subsidized NGO Rural Hygiene Partnerships</option>
                    <option value="Comprehensive Enterprise Women's Wellness Suite">Comprehensive Enterprise Women's Wellness Suite</option>
                  </select>
                </div>
              </>
            )}

            {/* Compliance & Consent Checkbox */}
            <label className="flex items-start gap-2 cursor-pointer pt-1">
              <input
                type="checkbox"
                checked={agreedToTerms}
                onChange={e => setAgreedToTerms(e.target.checked)}
                className="mt-0.5 accent-naari-lavender-600"
              />
              <span className="text-[10px] text-slate-600 leading-tight">
                {authRole === 'woman' && "I agree to NAARI's HIPAA & NDHM certified consent protocol. My personal health data is encrypted and never sold."}
                {authRole === 'doctor' && "I confirm my active medical registration and agree to National Telemedicine Practice Guidelines and patient privacy statutes."}
                {authRole === 'organisation' && "I confirm enterprise authorization to manage campus/corporate dispensers and access aggregated, non-individualized wellness telemetry."}
              </span>
            </label>

            {/* Register Submit Button */}
            <button
              type="submit"
              className={`w-full py-3 rounded-2xl text-white font-bold text-xs shadow-soft hover:shadow-soft-lg transition flex items-center justify-center gap-1.5 btn-shimmer ${
                authRole === 'woman'
                  ? 'bg-gradient-to-r from-rose-500 to-purple-600'
                  : authRole === 'doctor'
                  ? 'bg-gradient-to-r from-indigo-600 to-purple-700'
                  : 'bg-gradient-to-r from-emerald-600 to-teal-700'
              }`}
            >
              <span>
                {authRole === 'woman' && 'Initialize Women’s Health Profile'}
                {authRole === 'doctor' && 'Register Clinical Practice & Enter Portal'}
                {authRole === 'organisation' && 'Register Organisation & Launch Health Suite'}
              </span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>
        )}

        {/* ======================================================== */}
        {/* VIEW 3: FORGOT PASSWORD FORM */}
        {/* ======================================================== */}
        {authView === 'forgot' && (
          <form onSubmit={handleForgotSubmit} className="space-y-4 text-xs">
            <p className="text-xs text-slate-600 leading-relaxed">
              Enter your registered clinical email, corporate email, or mobile number. We will transmit an encrypted one-time verification token.
            </p>

            <div>
              <label className="block text-[11px] font-bold text-slate-700 mb-1">
                Email or Registered Mobile Number
              </label>
              <input
                type="text"
                value={
                  authRole === 'woman'
                    ? womanEmail
                    : authRole === 'doctor'
                    ? doctorEmail
                    : orgEmail
                }
                onChange={e => {
                  if (authRole === 'woman') setWomanEmail(e.target.value);
                  else if (authRole === 'doctor') setDoctorEmail(e.target.value);
                  else setOrgEmail(e.target.value);
                }}
                required
                className="w-full px-3.5 py-2.5 rounded-2xl border border-slate-200 text-xs focus:outline-none focus:border-naari-lavender-500"
              />
            </div>

            {otpSent && (
              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">
                  Enter 4-Digit Security Code
                </label>
                <input
                  type="text"
                  value={otpCode}
                  onChange={e => setOtpCode(e.target.value)}
                  maxLength={4}
                  className="w-full px-3.5 py-2.5 rounded-2xl border border-naari-lavender-300 font-mono font-bold text-center tracking-widest text-sm focus:outline-none focus:border-naari-lavender-500"
                />
              </div>
            )}

            <div className="flex items-center gap-2 pt-2">
              <button
                type="button"
                onClick={() => setAuthView('login')}
                className="px-4 py-2.5 rounded-2xl border border-slate-200 text-slate-600 font-semibold hover:bg-slate-50 transition"
              >
                Back to Login
              </button>
              <button
                type="submit"
                className="flex-1 py-2.5 rounded-2xl bg-gradient-to-r from-naari-lavender-600 to-naari-pink-500 text-white font-bold text-xs shadow-soft"
              >
                {otpSent ? 'Confirm & Reset Credentials' : 'Send Verification Code'}
              </button>
            </div>
          </form>
        )}

        {/* Security Trust Footnote */}
        <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between text-[10px] text-slate-400">
          <span className="flex items-center gap-1">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" /> 256-Bit SSL Encrypted
          </span>
          <span>HIPAA & NDHM Certified Architecture</span>
        </div>
      </div>
    </div>
  );
};
