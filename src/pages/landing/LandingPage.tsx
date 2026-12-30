import React, { useState } from 'react';
import { useNaari } from '../../context/NaariContext';
import { NaariLogo } from '../../components/NaariLogo';
import { Card3DTilt } from '../../components/Card3DTilt';
import { TaraAvatar } from '../../components/TaraAvatar';
import {
  BloomingLotus3D,
  FloralStem3D,
  PetalCluster3D,
  CycleHarmony3D,
  HormonalBalance3D,
  PCOSRemission3D,
  CycleSyncedFitness3D,
  IndianSuperfoods3D,
  HolographicLabReport3D,
  DoctorTelemedicine3D,
  FloatingGem3D,
  Naari3DLogo,
} from '../../assets/illustrations';
import { MotionCard, StaggerContainer, StaggerItem, FloatingMotion } from '../../components/motion/MotionComponents';
import {
  Sparkles,
  ArrowRight,
  ShieldCheck,
  Calendar,
  Activity,
  HeartPulse,
  Stethoscope,
  Building2,
  Gift,
  ShoppingBag,
  Mic,
  MessageCircle,
  FileSpreadsheet,
  Brain,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Play,
  Heart,
  Leaf,
  Users,
  Lock,
  PhoneCall,
  Clock,
  Star,
  Award,
  Zap,
  Radio,
  BookOpen,
  MapPin,
  ExternalLink,
  Info,
  Check,
  Compass
} from 'lucide-react';

export const LandingPage: React.FC = () => {
  const {
    setActivePortal,
    setIsAuthModalOpen,
    setIsOnboardingOpen,
    switchPersona,
    addToast
  } = useNaari();

  // Interactive TARA preview state
  const [taraPreviewLang, setTaraPreviewLang] = useState<'en' | 'kn' | 'hi'>('en');
  const [taraPreviewEmotion, setTaraPreviewEmotion] = useState<'calm' | 'anxious' | 'frustrated'>('anxious');

  // Interactive Voice Agent preview state
  const [selectedVoiceSnippet, setSelectedVoiceSnippet] = useState(0);

  // FAQ Accordion State
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  // Active Feature Tab
  const [activeFeatureTab, setActiveFeatureTab] = useState<'cycle' | 'pcos' | 'ai' | 'fitness' | 'nutrition' | 'labs' | 'doctor'>('ai');

  const voiceCommandDemos = [
    {
      en: 'Open my period tracker',
      kn: 'ಋತುಚಕ್ರ ಟ್ರ್ಯಾಕರ್ ತೆರೆಯಿರಿ',
      hi: 'मेरा पीरियड ट्रैकर खोलो',
      action: 'Navigates instantly to cycle calendar & 0-10 pain mapping.',
    },
    {
      en: 'Show my PCOS health report',
      kn: 'ಪಿಸಿಒಎಸ್ ವರದಿ ತೋರಿಸಿ',
      hi: 'मेरी पीसीओएस रिपोर्ट दिखाओ',
      action: 'Displays Rotterdam screening status & androgen trends.',
    },
    {
      en: 'Log today’s cramps as moderate',
      kn: 'ಇಂದಿನ ಸೆಳೆತವನ್ನು ಸಾಧಾರಣ ಎಂದು ದಾಖಲಿಸಿ',
      hi: 'आज के क्रैम्प्स को मध्यम दर्ज करो',
      action: 'Updates permitted daily record without touching your screen.',
    },
    {
      en: 'Open nearby gynaecologists',
      kn: 'ವೈದ್ಯರ ಸಂಪರ್ಕ ತೆರೆಯಿರಿ',
      hi: 'डॉक्टर कनेक्ट खोलो',
      action: 'Filters verified clinical OB-GYNs across 6 cities.',
    },
  ];

  const faqs = [
    {
      q: 'How does NAARI establish my personal health baseline?',
      a: 'Unlike generic mobile trackers that assume a textbook 28.0-day cycle, NAARI analyzes your individual biological rhythm across 3-6 cycles (e.g. cycle variance ±1.1 days, resting heart rate, luteal temperature elevation). Any pattern flags or risk alerts compare against your own baseline rather than arbitrary population averages.',
    },
    {
      q: 'Does NAARI diagnose medical conditions or replace a doctor?',
      a: 'Never. NAARI enforces strict Tri-Tier Clinical Demarcation. User-reported symptoms, verified laboratory findings, and doctor-confirmed diagnoses are held in distinct structural tiers. Symptoms never auto-generate disease diagnoses. NAARI prepares objective clinical dossiers to empower your OB-GYN consultation.',
    },
    {
      q: 'How is employee privacy preserved in the Organisation Portal?',
      a: 'We use strict differential privacy (k-anonymity k=50). Organizations, colleges, and employers receive only aggregate wellness indices and supply readiness. Zero individual cycle dates, bleeding days, or private medical notes are ever visible or reconstructible by HR.',
    },
    {
      q: 'How does the Jan Aushadhi Kendra partnership work for rural accessibility?',
      a: 'Through CycleCare Rewards, voluntary health missions and educational quiz completions earn Naari Gems that can be redeemed for 100% subsidized Jan Aushadhi Suvidha oxo-biodegradable pads at 9,000+ government pharmacy stores across India.',
    },
    {
      q: 'Can I speak to TARA in Kannada or Hindi?',
      a: 'Yes. TARA and the Voice Action Agent natively understand and speak English, Kannada (ಕನ್ನಡ), and Hindi (हिन्दी), including emotional cue detection (anxiety, frustration, cramp distress, burnout).',
    },
  ];

  return (
    <div className="min-h-screen bg-transparent text-slate-800 font-sans selection:bg-naari-lavender-200 selection:text-naari-lavender-900 relative overflow-hidden">
      {/* 1. PUBLIC HERO SECTION WITH 3D INTERACTIVE COMPOSITION */}
      <section className="relative pt-8 pb-16 md:pt-14 md:pb-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col items-center text-center max-w-4xl mx-auto space-y-6">
          {/* 3D Ethereal Tagline Pill */}
          <div className="inline-flex items-center gap-2.5 px-5 py-2 rounded-full glass-card bg-white/95 border border-naari-lavender-200/90 text-xs font-semibold text-naari-lavender-900 shadow-soft-sm hover:scale-105 transition-all">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
            <span className="font-serif italic tracking-wide text-xs sm:text-sm">
              Where feminine vitality meets clinical insight.
            </span>
            <span className="text-[10px] uppercase font-bold tracking-wider bg-naari-lavender-100 text-naari-lavender-800 px-2.5 py-0.5 rounded-full">
              Platform 2.0
            </span>
          </div>

          {/* 3D-Inspired Brand Emblem & Floating Blooming Lotus Composition */}
          <div className="relative my-4 flex items-center justify-center">
            <div className="absolute -left-28 -top-8 hidden md:block pointer-events-none opacity-85">
              <FloatingMotion duration={6} distance={6}>
                <PetalCluster3D size={120} />
              </FloatingMotion>
            </div>
            
            <div className="relative transform hover:scale-105 transition-transform duration-700 cursor-pointer flex flex-col items-center">
              <Naari3DLogo size="xl" showWordmark={false} animated={true} />
            </div>

            <div className="absolute -right-28 -bottom-4 hidden md:block pointer-events-none opacity-85">
              <FloatingMotion duration={7} distance={8} rotate={-3}>
                <BloomingLotus3D size={110} interactive={false} />
              </FloatingMotion>
            </div>
          </div>

          {/* Main Title & Headline with Luxury Typography */}
          <h1 className="font-serif font-black text-4xl sm:text-6xl lg:text-7xl tracking-tight text-slate-900 leading-[1.12]">
            The Clinical Women's Health &{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-naari-lavender-700 via-naari-lavender-500 to-naari-pink-500">
              Vitality Sanctuary
            </span>
          </h1>

          <p className="text-base sm:text-lg text-slate-600 max-w-2xl leading-relaxed font-normal">
            A unified, privacy-first healthcare ecosystem bridging hormonal tracking, PCOS remission roadmaps, 4-month diagnostic lab matrices, and empathetic AI companionship in English, Kannada, and Hindi.
          </p>

          {/* CTAs Action Button Strip */}
          <div className="flex flex-wrap items-center justify-center gap-3 pt-3">
            <button
              onClick={() => {
                setActivePortal('womens');
                addToast('success', 'Entering Women’s Portal', 'Viewing personalized health dashboard.');
              }}
              className="px-8 py-4 rounded-2xl bg-gradient-to-r from-naari-lavender-600 via-naari-lavender-500 to-naari-pink-500 text-white font-bold text-sm shadow-soft-lg hover:shadow-glow-lavender hover:scale-105 transition-all flex items-center gap-2 btn-shimmer group"
            >
              <span>Explore Live Platform (1-Click Demo)</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </button>

            <button
              onClick={() => setIsAuthModalOpen(true)}
              className="px-6 py-4 rounded-2xl bg-white border border-naari-lavender-200 text-slate-700 font-bold text-sm shadow-soft-sm hover:border-naari-lavender-400 hover:bg-naari-lavender-50/50 transition flex items-center gap-2"
            >
              <Lock className="w-4 h-4 text-naari-lavender-600" />
              <span>Sign In / Create Account</span>
            </button>
          </div>

          {/* Key Clinical Credentials Strip */}
          <div className="pt-6 flex flex-wrap items-center justify-center gap-6 sm:gap-10 text-xs text-slate-500 border-t border-slate-200/60 w-full max-w-3xl">
            <span className="flex items-center gap-1.5 font-medium">
              <ShieldCheck className="w-4 h-4 text-emerald-600" /> HIPAA & NDHM Certified
            </span>
            <span className="flex items-center gap-1.5 font-medium">
              <Sparkles className="w-4 h-4 text-naari-lavender-600" /> 3 Connected Clinical Portals
            </span>
            <span className="flex items-center gap-1.5 font-medium">
              <Radio className="w-4 h-4 text-indigo-600" /> Trilingual Voice & Text AI
            </span>
            <span className="flex items-center gap-1.5 font-medium">
              <Heart className="w-4 h-4 text-rose-500" /> 16 Deep Health Tracks
            </span>
          </div>
        </div>

        {/* 3D FLOATING HERO SHOWCASE WITH REAL 3D TILT */}
        <Card3DTilt className="mt-10 max-w-5xl mx-auto rounded-3xl glass-card bg-white/80 backdrop-blur-2xl border border-white/90 p-6 sm:p-8 shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 right-0 w-80 h-80 bg-gradient-to-bl from-purple-200/30 via-pink-100/30 to-transparent rounded-full pointer-events-none -z-10" />

          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
            {/* Left Column: Visual Biomarker & Cycle Synchronization with CycleHarmony3D */}
            <div className="md:col-span-7 space-y-4 text-left">
              <div className="flex items-center gap-4">
                <div className="shrink-0 hidden sm:block">
                  <CycleHarmony3D size={130} />
                </div>
                <div>
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-naari-lavender-100/80 border border-naari-lavender-200 text-xs font-bold text-naari-lavender-800 mb-2">
                    <HeartPulse className="w-3.5 h-3.5 text-naari-lavender-600" />
                    <span>Live Baseline: Day 9 Peak Estrogen</span>
                  </div>
                  <h3 className="font-serif font-black text-2xl sm:text-3xl text-slate-900 leading-tight">
                    Individual Biological Rhythm
                  </h3>
                  <p className="text-xs text-slate-600 mt-1">
                    Continuous cross-correlation across sleep, luteal markers, and diagnostic trends.
                  </p>
                </div>
              </div>

              {/* 3 Interactive Highlight Metrics */}
              <div className="grid grid-cols-3 gap-3 pt-2">
                <div className="p-3.5 rounded-2xl bg-white/90 backdrop-blur-md border border-naari-lavender-200 shadow-sm text-center">
                  <span className="text-[10px] text-slate-400 font-bold uppercase block">Cycle Length</span>
                  <span className="font-serif font-black text-lg text-naari-lavender-900">28.2 ± 1.1d</span>
                  <span className="text-[10px] text-emerald-700 font-bold block mt-0.5">● Highly Regular</span>
                </div>

                <div className="p-3.5 rounded-2xl bg-white/90 backdrop-blur-md border border-naari-pink-200 shadow-sm text-center">
                  <span className="text-[10px] text-slate-400 font-bold uppercase block">Ferritin Trend</span>
                  <span className="font-serif font-black text-lg text-naari-pink-600">38.5 ng/mL</span>
                  <span className="text-[10px] text-emerald-700 font-bold block mt-0.5">+134% Recovered</span>
                </div>

                <div className="p-3.5 rounded-2xl bg-white/90 backdrop-blur-md border border-amber-200 shadow-sm text-center">
                  <span className="text-[10px] text-slate-400 font-bold uppercase block">LH:FSH Ratio</span>
                  <span className="font-serif font-black text-lg text-slate-900">1.4 : 1</span>
                  <span className="text-[10px] text-emerald-700 font-bold block mt-0.5">Normalized</span>
                </div>
              </div>
            </div>

            {/* Right Column: Interactive Quick Portal Launchpad */}
            <div className="md:col-span-5 bg-gradient-to-br from-slate-900 via-naari-lavender-950 to-slate-950 p-6 rounded-3xl text-white shadow-2xl space-y-4 text-left border border-white/10">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold text-naari-lavender-300 uppercase tracking-widest flex items-center gap-1.5">
                  <Sparkles className="w-3 h-3 text-naari-lavender-400" />
                  Quick Portal Switcher
                </span>
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
              </div>

              <div className="space-y-2.5">
                <button
                  onClick={() => setActivePortal('womens')}
                  className="w-full p-3.5 rounded-2xl bg-white/10 hover:bg-white/20 border border-white/10 transition text-left flex items-center justify-between group"
                >
                  <div className="flex items-center gap-3">
                    <Heart className="w-4 h-4 text-naari-pink-400" />
                    <div>
                      <p className="text-xs font-bold">Women's Personal Portal</p>
                      <p className="text-[10px] text-slate-400">16 modules, cycle, PCOS, fitness</p>
                    </div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-slate-400 group-hover:translate-x-1 transition-transform" />
                </button>

                <button
                  onClick={() => setActivePortal('doctor')}
                  className="w-full p-3.5 rounded-2xl bg-white/10 hover:bg-white/20 border border-white/10 transition text-left flex items-center justify-between group"
                >
                  <div className="flex items-center gap-3">
                    <Stethoscope className="w-4 h-4 text-naari-lavender-400" />
                    <div>
                      <p className="text-xs font-bold">Doctor Clinical Portal</p>
                      <p className="text-[10px] text-slate-400">Patient rosters, ICD-10 notes, e-scripts</p>
                    </div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-slate-400 group-hover:translate-x-1 transition-transform" />
                </button>

                <button
                  onClick={() => setActivePortal('organisation')}
                  className="w-full p-3.5 rounded-2xl bg-white/10 hover:bg-white/20 border border-white/10 transition text-left flex items-center justify-between group"
                >
                  <div className="flex items-center gap-3">
                    <Building2 className="w-4 h-4 text-emerald-400" />
                    <div>
                      <p className="text-xs font-bold">Organisation Portal</p>
                      <p className="text-[10px] text-slate-400">Companies, colleges, NGOs (k-anonymity)</p>
                    </div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-slate-400 group-hover:translate-x-1 transition-transform" />
                </button>
              </div>

              <div className="pt-2 border-t border-white/10 text-[10px] text-slate-400 text-center">
                Click any portal to test with pre-loaded clinical synthetic records.
              </div>
            </div>
          </div>
        </Card3DTilt>
      </section>

      {/* 2. TARA AI COMPANION SHOWCASE (INTERACTIVE PREVIEW) */}
      <section className="py-20 bg-transparent border-y border-white/60 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            {/* Left 6 Cols: Narrative */}
            <div className="lg:col-span-6 space-y-5 text-left">
              <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-naari-lavender-100 text-naari-lavender-900 text-xs font-bold">
                <Sparkles className="w-3.5 h-3.5 text-naari-lavender-600" />
                <span>Meet TARA (तारा / ತಾರಾ)</span>
              </div>

              <h2 className="font-serif font-black text-3xl sm:text-5xl text-slate-900 tracking-tight leading-tight">
                An Emotionally Attuned AI Health Companion
              </h2>

              <p className="text-sm text-slate-600 leading-relaxed">
                TARA communicates like a supportive female best friend who understands women's health. She perceives emotional nuances — anxiety before a period, frustration with cramps, postpartum vulnerability, or metabolic burnout — and modulates her tone with vagal calming, validation, and clinical clarity.
              </p>

              <div className="space-y-3 pt-2 text-xs">
                <div className="flex items-start gap-3 p-3.5 rounded-2xl bg-white border border-slate-200 shadow-soft-sm hover:border-naari-lavender-300 transition">
                  <div className="w-9 h-9 rounded-xl bg-naari-lavender-100 text-naari-lavender-700 flex items-center justify-center shrink-0">
                    <Heart className="w-4 h-4 text-rose-500" />
                  </div>
                  <div>
                    <h5 className="font-bold text-slate-900">Empathetic Emotional Modulation</h5>
                    <p className="text-slate-500 text-[11px]">Validates discomfort and provides gentle somatic breathing cues without robotic dismissal.</p>
                  </div>
                </div>

                <div className="flex items-start gap-3 p-3.5 rounded-2xl bg-white border border-slate-200 shadow-soft-sm hover:border-indigo-300 transition">
                  <div className="w-9 h-9 rounded-xl bg-indigo-100 text-indigo-700 flex items-center justify-center shrink-0">
                    <Radio className="w-4 h-4 text-indigo-600" />
                  </div>
                  <div>
                    <h5 className="font-bold text-slate-900">Trilingual Female-Only Voice Engine</h5>
                    <p className="text-slate-500 text-[11px]">Natively speaks and listens in English, Kannada (ಕನ್ನಡ), and Hindi (हिन्दी) strictly using warm female voices.</p>
                  </div>
                </div>

                <div className="flex items-start gap-3 p-3.5 rounded-2xl bg-white border border-slate-200 shadow-soft-sm hover:border-rose-300 transition">
                  <div className="w-9 h-9 rounded-xl bg-rose-100 text-rose-700 flex items-center justify-center shrink-0">
                    <ShieldCheck className="w-4 h-4 text-rose-600" />
                  </div>
                  <div>
                    <h5 className="font-bold text-slate-900">Red-Flag Emergency Recognition</h5>
                    <p className="text-slate-500 text-[11px]">Detects severe hemorrhaging or acute crisis and connects immediately to 112 / 108 / Tele-MANAS (14416).</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Right 6 Cols: Interactive TARA Simulation Card with 3D Tilt */}
            <Card3DTilt className="lg:col-span-6 rounded-3xl glass-card bg-white border border-naari-lavender-200 shadow-2xl p-6 space-y-4 text-left">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <div className="flex items-center gap-3">
                  <TaraAvatar size="sm" isListening={false} emotion={taraPreviewEmotion === 'calm' ? 'neutral' : 'anxious'} />
                  <div>
                    <h4 className="font-serif font-bold text-sm text-slate-900">TARA Live Interactive Demo</h4>
                    <p className="text-[10px] text-slate-400">Attuned with Ananya's Day 9 records</p>
                  </div>
                </div>

                {/* Language Switcher */}
                <div className="flex items-center bg-slate-100 rounded-xl p-0.5 text-[11px] font-bold">
                  {(['en', 'hi', 'kn'] as const).map(l => (
                    <button
                      key={l}
                      onClick={() => setTaraPreviewLang(l)}
                      className={`px-2 py-0.5 rounded-lg transition ${
                        taraPreviewLang === l
                          ? 'bg-naari-lavender-600 text-white shadow-soft-sm'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {l === 'en' ? 'EN' : l === 'hi' ? 'हिं' : 'ಕನ್ನ'}
                    </button>
                  ))}
                </div>
              </div>

              {/* Emotion Selector Pill */}
              <div className="flex items-center gap-1.5 text-[11px]">
                <span className="text-slate-400 font-medium">Simulate User Cue:</span>
                {(['anxious', 'frustrated', 'calm'] as const).map(em => (
                  <button
                    key={em}
                    onClick={() => setTaraPreviewEmotion(em)}
                    className={`px-2.5 py-1 rounded-full capitalize font-semibold transition ${
                      taraPreviewEmotion === em
                        ? 'bg-naari-lavender-100 text-naari-lavender-800 border border-naari-lavender-300'
                        : 'bg-slate-50 text-slate-500 hover:bg-slate-100'
                    }`}
                  >
                    {em === 'anxious' && 'Anxious / Medical Fear'}
                    {em === 'frustrated' && 'Frustrated by Cramps'}
                    {em === 'calm' && 'General Check-In'}
                  </button>
                ))}
              </div>

              {/* Simulated Chat Dialogue */}
              <div className="p-4 rounded-2xl bg-gradient-to-b from-slate-50 to-white border border-slate-200/80 space-y-3 text-xs min-h-[220px]">
                {/* User Bubble */}
                <div className="flex flex-col items-end">
                  <div className="bg-gradient-to-r from-naari-lavender-600 to-naari-pink-500 text-white p-3 rounded-2xl rounded-br-none max-w-[85%] leading-relaxed shadow-soft-sm">
                    {taraPreviewEmotion === 'anxious' &&
                      (taraPreviewLang === 'kn'
                        ? 'ನನ್ನ ಪಿಸಿಒಎಸ್ ರಕ್ತ ಪರೀಕ್ಷೆಯ ಫಲಿತಾಂಶಗಳ ಬಗ್ಗೆ ನನಗೆ ತುಂಬಾ ಆತಂಕವಾಗಿದೆ...'
                        : taraPreviewLang === 'hi'
                        ? 'मेरी पीसीओएस टेस्ट रिपोर्ट को लेकर मुझे बहुत घबराहट हो रही है...'
                        : 'I am feeling really anxious about my PCOS hormone test results...')}
                    {taraPreviewEmotion === 'frustrated' &&
                      (taraPreviewLang === 'kn'
                        ? 'ಈ ಮುಟ್ಟಿನ ಸೆಳೆತ ತಡೆದುಕೊಳ್ಳಲು ಸಾಧ್ಯವಾಗುತ್ತಿಲ್ಲ, ತುಂಬಾ ಕೋಪ ಬರುತ್ತಿದೆ!'
                        : taraPreviewLang === 'hi'
                        ? 'ये पीरियड क्रैम्प्स बहुत परेशान कर रहे हैं, सब कुछ अधूरा लग रहा है!'
                        : 'These cramps are unbearable today and I feel so exhausted and annoyed!')}
                    {taraPreviewEmotion === 'calm' &&
                      (taraPreviewLang === 'kn'
                        ? 'ಇಂದು ನನ್ನ ಆರೋಗ್ಯ ಸ್ಥಿತಿ ಹೇಗಿದೆ?'
                        : taraPreviewLang === 'hi'
                        ? 'आज मेरे चक्र और पोषण के बारे में क्या सुझाव है?'
                        : 'How is my overall cycle recovery progressing today?')}
                  </div>
                </div>

                {/* TARA Bubble */}
                <div className="flex flex-col items-start space-y-1">
                  <span className="text-[9px] font-bold text-naari-lavender-700 bg-naari-lavender-100 px-2 py-0.5 rounded-full flex items-center gap-1">
                    <Heart className="w-2.5 h-2.5 text-rose-500" />
                    {taraPreviewEmotion === 'anxious' && 'Calming & Grounding Vagal Tone'}
                    {taraPreviewEmotion === 'frustrated' && 'Deeply Validating & Soothing'}
                    {taraPreviewEmotion === 'calm' && 'Clinical Clarity & Encouragement'}
                  </span>
                  <div className="bg-white border border-slate-200 text-slate-800 p-3.5 rounded-2xl rounded-bl-none max-w-[90%] leading-relaxed shadow-soft">
                    {taraPreviewEmotion === 'anxious' &&
                      (taraPreviewLang === 'kn'
                        ? 'ನಾನು ನಿಮ್ಮ ಆತಂಕವನ್ನು ಅರ್ಥಮಾಡಿಕೊಂಡಿದ್ದೇನೆ. ಒಂದು ದೀರ್ಘ ಉಸಿರು ತೆಗೆದುಕೊಳ್ಳಿ. ನಿಮ್ಮ LH:FSH ಅನುಪಾತವು 1.4:1 ಕ್ಕೆ ಸಹಜ ಸ್ಥಿತಿಗೆ ಮರಳಿದೆ ಮತ್ತು ಫೆರಿಟಿನ್ 38.5 ಕ್ಕೆ ಸುಧಾರಿಸಿದೆ. ನಿಮ್ಮ ದೇಹವು ಸುಧಾರಣೆಯ ಹಾದಿಯಲ್ಲಿದೆ.'
                        : taraPreviewLang === 'hi'
                        ? 'आपकी घबराहट स्वाभाविक है, लेकिन गहरी साँस लें। आपकी अपोलो रिपोर्ट्स दिखाती हैं कि आपका LH:FSH 1.4:1 पर स्थिर है और फेरिटिन 38.5 ng/mL तक ठीक हो चुका है। आप बिल्कुल सही दिशा में हैं।'
                        : 'I hear you, and your anxiety is valid. Let’s take a grounding diaphragmatic breath together. Looking at your verified Apollo labs, your LH:FSH ratio normalized to 1.4:1, and your ferritin is replenished at 38.5 ng/mL. Your body is making measurable progress.')}
                    {taraPreviewEmotion === 'frustrated' &&
                      (taraPreviewLang === 'kn'
                        ? 'ನಿಮ್ಮ ನೋವು ಸಂಪೂರ್ಣವಾಗಿ ಅರ್ಥವಾಗುತ್ತದೆ. ಕೆಳಹೊಟ್ಟೆಗೆ ಬಿಸಿನೀರಿನ ಶಾಖ ನೀಡಿ ಮತ್ತು ಸ್ವಲ್ಪ ಬೆಚ್ಚಗಿನ ಜೀರಿಗೆ ಕಷಾಯ ಕುಡಿಯಿರಿ. ವಿಶ್ರಾಂತಿ ತೆಗೆದುಕೊಳ್ಳುವುದು ನಿಮ್ಮ ಹಕ್ಕು.'
                        : taraPreviewLang === 'hi'
                        ? 'यह दर्द वाकई थका देने वाला होता है। नाभि के नीचे गर्म पानी की सिकाई करें और मैग्नीशियम लें। आज कोई भारी काम न करें; आराम करना भी एक उपचार है।'
                        : 'I hear you, and being frustrated when in pain is completely natural. Try applying gentle heat to your pelvic floor, take 4-7-8 deep belly breaths, and sip warm jeera-ajwain water. Honoring rest today is productive healing.')}
                    {taraPreviewEmotion === 'calm' &&
                      (taraPreviewLang === 'kn'
                        ? 'ಇಂದು ನಿಮ್ಮ ಋತುಚಕ್ರದ 9ನೇ ದಿನ (ಫಾಲಿಕುಲರ್ ಹಂತ). ಈಸ್ಟ್ರೊಜೆನ್ ಏರಿಕೆಯಾಗುತ್ತಿರುವುದರಿಂದ ನಿಮ್ಮ ಶಕ್ತಿ ಹೆಚ್ಚಾಗಿದೆ. ಶಕ್ತಿ ತರಬೇತಿಗೆ ಇಂದು ಅತ್ಯುತ್ತಮ ದಿನ.'
                        : taraPreviewLang === 'hi'
                        ? 'आज आपके चक्र का 9वां दिन है। एस्ट्रोजेन के बढ़ने से आपकी ऊर्जा और इंसुलिन संवेदनशीलता चरम पर है। स्ट्रेंथ ट्रेनिंग के लिए आज बेहतरीन समय है।'
                        : 'You are on Day 9 of your cycle (Follicular Peak). As 17β-estradiol climbs toward ovulation, your insulin sensitivity and neuromuscular recovery are at monthly highs. A prime window for strength training!')}
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between pt-1 text-[11px] text-slate-500">
                <span className="flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" /> Never diagnoses without OB-GYN
                </span>
                <span className="text-naari-lavender-700 font-bold">Try TARA via bottom-right widget anytime</span>
              </div>
            </Card3DTilt>
          </div>
        </div>
      </section>

      {/* 3. MULTILINGUAL VOICE AGENT SHOWCASE */}
      <section className="py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <Card3DTilt className="p-8 sm:p-12 rounded-3xl glass-card bg-gradient-to-br from-indigo-950 via-slate-900 to-naari-lavender-950 text-white shadow-2xl relative overflow-hidden border border-white/10">
          <div className="max-w-3xl space-y-4 text-left">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/10 text-naari-lavender-200 text-xs font-bold border border-white/10">
              <Radio className="w-3.5 h-3.5 text-rose-400 animate-pulse" />
              <span>Zero-Touch Handsfree Healthcare Navigation</span>
            </div>

            <h2 className="font-serif font-black text-3xl sm:text-5xl tracking-tight leading-tight">
              A Voice Agent That Actually Executes Actions
            </h2>

            <p className="text-sm text-slate-300 leading-relaxed">
              Distinct from conversational chatbots, NAARI's Multilingual Voice Agent controls application functions. Speak naturally in English, Kannada, or Hindi to log symptoms, review PCOS metrics, start meditation, or dispatch doctor dossiers.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mt-8">
            {voiceCommandDemos.map((demo, idx) => (
              <div
                key={idx}
                className="p-5 rounded-2xl bg-white/5 border border-white/10 hover:border-naari-lavender-400 hover:bg-white/10 transition-all text-left space-y-3 cursor-pointer group"
                onClick={() => addToast('info', 'Voice Action Preview', `Command: "${demo.en}"`)}
              >
                <div className="w-8 h-8 rounded-xl bg-naari-lavender-500/20 text-naari-lavender-300 flex items-center justify-center font-bold text-xs">
                  <Mic className="w-4 h-4 text-naari-lavender-400" />
                </div>
                <div className="space-y-1">
                  <p className="font-bold text-xs text-white group-hover:text-naari-lavender-300 transition">
                    "{demo.en}"
                  </p>
                  <p className="text-[11px] text-slate-400">"{demo.kn}"</p>
                  <p className="text-[11px] text-slate-400">"{demo.hi}"</p>
                </div>
                <p className="text-[10px] text-emerald-400 font-medium pt-2 border-t border-white/10">
                  ➔ {demo.action}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-8 pt-4 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-400 gap-3">
            <span>Sensitive actions (e.g. sharing health dossiers) require explicit on-screen tap confirmation.</span>
            <span className="text-white font-bold flex items-center gap-1.5">
              <Radio className="w-3.5 h-3.5 text-rose-400" /> Active via bottom-left orb
            </span>
          </div>
        </Card3DTilt>
      </section>

      {/* 4. COMPREHENSIVE 7-FEATURE SHOWCASE TABS */}
      <section className="py-20 bg-transparent border-y border-white/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-8">
          <div className="max-w-2xl mx-auto space-y-3">
            <span className="text-xs font-bold uppercase tracking-wider text-naari-lavender-700 bg-naari-lavender-50 px-3 py-1 rounded-full border border-naari-lavender-200">
              End-to-End Women's Health Platform
            </span>
            <h2 className="font-serif font-black text-3xl sm:text-5xl text-slate-900 tracking-tight">
              Clinically Rigorous. Deeply Feminine.
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              Every feature is built on sound endocrine, gynaecological, and lifestyle physiology.
            </p>
          </div>

          {/* Feature Selector Strip */}
          <div className="flex items-center justify-center gap-2 overflow-x-auto no-scrollbar pb-2 text-xs font-bold">
            {[
              { id: 'cycle', label: 'Cycle & Pain Mapping', icon: Calendar },
              { id: 'pcos', label: 'PCOS Rotterdam Track', icon: Activity },
              { id: 'ai', label: 'Pattern Intelligence AI', icon: Brain },
              { id: 'fitness', label: 'Adaptive Fitness Coach', icon: HeartPulse },
              { id: 'nutrition', label: 'Indian Nutrition Intel', icon: Leaf },
              { id: 'labs', label: '4-Month Lab Matrix', icon: FileSpreadsheet },
              { id: 'doctor', label: 'Doctor Connect & Dossier', icon: Stethoscope },
            ].map(tab => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveFeatureTab(tab.id as any)}
                  className={`px-4 py-2.5 rounded-2xl transition flex items-center gap-2 shrink-0 ${
                    activeFeatureTab === tab.id
                      ? 'bg-naari-lavender-600 text-white shadow-soft-sm scale-105'
                      : 'bg-slate-50 border border-slate-200 text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          {/* Active Feature Display Card with 3D Tilt */}
          <Card3DTilt className="max-w-4xl mx-auto p-6 sm:p-10 rounded-3xl glass-card bg-gradient-to-br from-naari-lavender-50/50 via-white to-naari-pink-50/50 border border-naari-lavender-200 shadow-soft-lg text-left">
            {activeFeatureTab === 'cycle' && (
              <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
                <div className="md:col-span-8 space-y-4">
                  <span className="text-[10px] font-bold text-naari-pink-600 uppercase tracking-widest">
                    Period, Pain & Fertility Mechanics
                  </span>
                  <h3 className="font-serif font-bold text-2xl text-slate-900">
                    Granular 0-10 Pain Scale & Anatomical Localization Map
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                    Log menstrual flow volume, spotting nuances, and pinpoint pain accurately across lower abdomen, lumbar back, pelvic basin, inner thighs, or migraine points. Includes sub-tabs for urinary LH surge strips, basal body temperature shifts, and postpartum lochia tracking.
                  </p>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-2 text-xs">
                    <div className="p-3.5 rounded-2xl bg-white border border-slate-200 shadow-soft-sm">
                      <span className="font-bold block text-slate-900">0-10 Pain Slider</span>
                      <span className="text-[11px] text-slate-400">NRS clinical rating</span>
                    </div>
                    <div className="p-3.5 rounded-2xl bg-white border border-slate-200 shadow-soft-sm">
                      <span className="font-bold block text-slate-900">Anatomical Map</span>
                      <span className="text-[11px] text-slate-400">5 target pelvic zones</span>
                    </div>
                    <div className="p-3.5 rounded-2xl bg-white border border-slate-200 shadow-soft-sm">
                      <span className="font-bold block text-slate-900">LH Surge Strips</span>
                      <span className="text-[11px] text-slate-400">Ovulatory surge detection</span>
                    </div>
                    <div className="p-3.5 rounded-2xl bg-white border border-slate-200 shadow-soft-sm">
                      <span className="font-bold block text-slate-900">Postpartum Care</span>
                      <span className="text-[11px] text-slate-400">Lochia & perineal tone</span>
                    </div>
                  </div>
                </div>
                <div className="md:col-span-4 flex items-center justify-center">
                  <CycleHarmony3D size={180} />
                </div>
              </div>
            )}

            {activeFeatureTab === 'pcos' && (
              <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
                <div className="md:col-span-8 space-y-4">
                  <span className="text-[10px] font-bold text-naari-lavender-700 uppercase tracking-widest">
                    Rotterdam Diagnostic Criteria & Phenotyping
                  </span>
                  <h3 className="font-serif font-bold text-2xl text-slate-900">
                    Comprehensive PCOS Management & Remission Roadmap
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                    Screening and staging based on the international Rotterdam consensus: oligo-anovulation, hyperandrogenism (Ferriman-Gallwey scores), and transvaginal ultrasound antral follicle patterns. Tracks insulin resistance markers with targeted 40:1 inositol synergy.
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 text-xs">
                    <div className="p-3.5 rounded-2xl bg-white border border-emerald-200 text-emerald-900 shadow-soft-sm">
                      <span className="font-bold block">Criterion 1: Ovulation</span>
                      <span className="text-[11px] text-slate-600">Regulated (Cycle #5, #6 on time)</span>
                    </div>
                    <div className="p-3.5 rounded-2xl bg-white border border-emerald-200 text-emerald-900 shadow-soft-sm">
                      <span className="font-bold block">Criterion 2: Androgens</span>
                      <span className="text-[11px] text-slate-600">Free T in optimal range (1.9 pg/mL)</span>
                    </div>
                    <div className="p-3.5 rounded-2xl bg-white border border-slate-200 text-slate-900 shadow-soft-sm">
                      <span className="font-bold block">Criterion 3: Morphology</span>
                      <span className="text-[11px] text-slate-600">Peripheral string-of-pearls monitored</span>
                    </div>
                  </div>
                </div>
                <div className="md:col-span-4 flex items-center justify-center">
                  <PCOSRemission3D size={180} />
                </div>
              </div>
            )}

            {activeFeatureTab === 'ai' && (
              <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
                <div className="md:col-span-8 space-y-4">
                  <span className="text-[10px] font-bold text-naari-lavender-700 uppercase tracking-widest">
                    Signature Feature: Personal Health Pattern Intelligence
                  </span>
                  <h3 className="font-serif font-bold text-2xl text-slate-900">
                    Multi-Cycle Cross-Correlator with Zero Fake Probabilities
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                    Establishes individual baselines across cycles, HRV, sleep latency, dietary iron, and labs. Clearly separates Wellness Indicators (peak estrogen strength windows) from Clinical Risk Indicators (luteal ferritin drop). Emphasizes that correlation does not prove causation.
                  </p>
                  <div className="p-3.5 rounded-2xl bg-white border border-slate-200 flex items-center justify-between text-xs shadow-soft-sm">
                    <span className="font-bold text-slate-800">Confidence Scores: 88% – 94% transparent</span>
                    <span className="text-emerald-700 font-bold bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
                      Clinical Safety Guardrail Active
                    </span>
                  </div>
                </div>
                <div className="md:col-span-4 flex items-center justify-center">
                  <HormonalBalance3D size={180} />
                </div>
              </div>
            )}

            {activeFeatureTab === 'fitness' && (
              <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
                <div className="md:col-span-8 space-y-4">
                  <span className="text-[10px] font-bold text-naari-lavender-700 uppercase tracking-widest">
                    Endocrine-Aligned Movement
                  </span>
                  <h3 className="font-serif font-bold text-2xl text-slate-900">
                    Adaptive Cycle Workouts, 30-60-90 Day Roadmaps & Pelvic Tone
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                    Adapts exercises to current hormone phases and logged symptom severity. Features dedicated pelvic health down-training for hypertonic pelvic tightness and clinical physiotherapy referrals.
                  </p>
                </div>
                <div className="md:col-span-4 flex items-center justify-center">
                  <CycleSyncedFitness3D size={170} />
                </div>
              </div>
            )}

            {activeFeatureTab === 'nutrition' && (
              <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
                <div className="md:col-span-8 space-y-4">
                  <span className="text-[10px] font-bold text-naari-lavender-700 uppercase tracking-widest">
                    Authentic Regional Food Database
                  </span>
                  <h3 className="font-serif font-bold text-2xl text-slate-900">
                    Indian Nutrition Intelligence with Iron & Calcium Tracking
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                    Authentic Indian regional foods across North, South, East, and West India (Ragi, Moong Khichdi, Moringa Sambar, Sattu, Til-Alsi Ladoo). Live micro-nutrient tracking for Iron (mg), Calcium (mg), and Protein (g) with affordable local substitutes.
                  </p>
                </div>
                <div className="md:col-span-4 flex items-center justify-center">
                  <IndianSuperfoods3D size={170} />
                </div>
              </div>
            )}

            {activeFeatureTab === 'labs' && (
              <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
                <div className="md:col-span-8 space-y-4">
                  <span className="text-[10px] font-bold text-naari-lavender-700 uppercase tracking-widest">
                    Objective Pathology Extractions
                  </span>
                  <h3 className="font-serif font-bold text-2xl text-slate-900">
                    4-Month Longitudinal Biomarker Matrix (Aug – Nov 2026)
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                    Compares Ferritin (18 ➔ 42.1 ng/mL), LH:FSH (2.6 ➔ 1.4:1), Fasting Insulin (14.8 ➔ 7.8 µIU/mL), TSH, and Vitamin D3 across 4 sequential cycles with plain-language patient translations. Includes OCR report scanner.
                  </p>
                </div>
                <div className="md:col-span-4 flex items-center justify-center">
                  <HolographicLabReport3D size={170} />
                </div>
              </div>
            )}

            {activeFeatureTab === 'doctor' && (
              <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
                <div className="md:col-span-8 space-y-4">
                  <span className="text-[10px] font-bold text-naari-lavender-700 uppercase tracking-widest">
                    Telemedicine & Pre-Visit Preparation
                  </span>
                  <h3 className="font-serif font-bold text-2xl text-slate-900">
                    Doctor Connect with User-Approved AI Consultation Dossier
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                    Find verified OB-GYNs, Endocrinologists, Dermatologists, and Pelvic Physiotherapists. Pre-compiles an encrypted, user-approved clinical brief before the video visit, saving consultation time.
                  </p>
                </div>
                <div className="md:col-span-4 flex items-center justify-center">
                  <DoctorTelemedicine3D size={170} />
                </div>
              </div>
            )}
          </Card3DTilt>
        </div>
      </section>

      {/* 5. HOW NAARI WORKS IN 3 STEPS */}
      <section className="py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-12">
        <div className="max-w-2xl mx-auto space-y-3">
          <span className="text-xs font-bold uppercase tracking-wider text-naari-lavender-700 bg-naari-lavender-50 px-3 py-1 rounded-full border border-naari-lavender-200">
            Intelligent Health Journey
          </span>
          <h2 className="font-serif font-black text-3xl sm:text-5xl text-slate-900 tracking-tight">
            How Naari Works in 3 Simple Steps
          </h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            From baseline onboarding to seamless daily living and doctor synergy.
          </p>
        </div>

        <StaggerContainer className="grid grid-cols-1 md:grid-cols-3 gap-8 text-left">
          <StaggerItem>
            <Card3DTilt className="p-7 rounded-3xl glass-card bg-white border border-naari-lavender-200 shadow-soft space-y-3.5 relative h-full">
              <span className="w-9 h-9 rounded-2xl bg-gradient-to-tr from-naari-lavender-600 to-indigo-600 text-white font-bold text-xs flex items-center justify-center shadow-soft-sm">
                1
              </span>
              <h4 className="font-serif font-bold text-lg text-slate-900">
                Establish Your Personal Baseline
              </h4>
              <p className="text-xs text-slate-600 leading-relaxed">
                Complete a secure 3-minute intake recording age, cycle regularity, symptoms, and optional lab reports. NAARI calculates your individual biological rhythm without third-party tracking.
              </p>
            </Card3DTilt>
          </StaggerItem>

          <StaggerItem>
            <Card3DTilt className="p-7 rounded-3xl glass-card bg-white border border-naari-lavender-200 shadow-soft space-y-3.5 relative h-full">
              <span className="w-9 h-9 rounded-2xl bg-gradient-to-tr from-naari-lavender-600 to-rose-500 text-white font-bold text-xs flex items-center justify-center shadow-soft-sm">
                2
              </span>
              <h4 className="font-serif font-bold text-lg text-slate-900">
                Daily Living & Attuned Guidance
              </h4>
              <p className="text-xs text-slate-600 leading-relaxed">
                Track symptoms in seconds via touch or hands-free voice commands. Chat with TARA in English, Kannada, or Hindi for empathetic, evidence-backed clarity and supportive daily missions.
              </p>
            </Card3DTilt>
          </StaggerItem>

          <StaggerItem>
            <Card3DTilt className="p-7 rounded-3xl glass-card bg-white border border-naari-lavender-200 shadow-soft space-y-3.5 relative h-full">
              <span className="w-9 h-9 rounded-2xl bg-gradient-to-tr from-emerald-600 to-teal-700 text-white font-bold text-xs flex items-center justify-center shadow-soft-sm">
                3
              </span>
              <h4 className="font-serif font-bold text-lg text-slate-900">
                Consent-Backed Clinical Synergy
              </h4>
              <p className="text-xs text-slate-600 leading-relaxed">
                Export comprehensive clinical dossiers or book tele-consultations with senior OB-GYNs. Share structured lab trendlines and symptom heatmaps with verifiable cryptographic patient consent.
              </p>
            </Card3DTilt>
          </StaggerItem>
        </StaggerContainer>
      </section>

      {/* 6. SAMPLE TESTIMONIALS WITH 3D ELEVATION */}
      <section className="py-20 bg-transparent border-y border-white/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-10">
          <div className="max-w-2xl mx-auto space-y-3">
            <span className="text-[10px] font-bold uppercase tracking-wider text-amber-800 bg-amber-50 px-3 py-1 rounded-full border border-amber-200">
              Demo Testimonial Stories (Illustrative User Journeys)
            </span>
            <h2 className="font-serif font-black text-3xl sm:text-4xl text-slate-900 tracking-tight">
              Trusted by Women & Leading Physicians
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-left">
            <Card3DTilt className="p-6 rounded-3xl glass-card bg-white border border-slate-200 shadow-soft space-y-4">
              <div className="flex items-center gap-1 text-amber-500">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-3.5 h-3.5 fill-current" />
                ))}
              </div>
              <p className="text-xs text-slate-700 leading-relaxed italic">
                "Seeing my LH:FSH drop from 2.6:1 down to 1.4:1 and watching my ferritin recover to 38.5 ng/mL through Naari gave me genuine control over my PCOS without constant medical panic."
              </p>
              <div className="pt-2 border-t border-slate-100 flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-naari-lavender-100 text-naari-lavender-700 font-bold flex items-center justify-center text-xs">
                  AS
                </div>
                <div>
                  <h5 className="font-bold text-xs text-slate-900">Ananya Sharma</h5>
                  <p className="text-[10px] text-slate-500">Product Designer (Age 27) • Demo Patient</p>
                </div>
              </div>
            </Card3DTilt>

            <Card3DTilt className="p-6 rounded-3xl glass-card bg-white border border-naari-lavender-200 shadow-soft space-y-4">
              <div className="flex items-center gap-1 text-amber-500">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-3.5 h-3.5 fill-current" />
                ))}
              </div>
              <p className="text-xs text-slate-700 leading-relaxed italic">
                "The user-approved pre-visit clinical dossier saves 15 minutes of consultation intake. I get objective 4-month lab trends and precise pain localization before I even begin my video examination."
              </p>
              <div className="pt-2 border-t border-slate-100 flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-indigo-100 text-indigo-700 font-bold flex items-center justify-center text-xs">
                  PS
                </div>
                <div>
                  <h5 className="font-bold text-xs text-slate-900">Dr. Priya Sengupta</h5>
                  <p className="text-[10px] text-slate-500">MD, MRCOG (London) • Chief Clinical Advisory</p>
                </div>
              </div>
            </Card3DTilt>

            <Card3DTilt className="p-6 rounded-3xl glass-card bg-white border border-emerald-200 shadow-soft space-y-4">
              <div className="flex items-center gap-1 text-amber-500">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-3.5 h-3.5 fill-current" />
                ))}
              </div>
              <p className="text-xs text-slate-700 leading-relaxed italic">
                "With Naari's differential privacy shield, our 4,800 women employees can request period rest with 100% psychological safety. Zero intrusive medical checks, complete workplace dignity."
              </p>
              <div className="pt-2 border-t border-slate-100 flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-emerald-100 text-emerald-700 font-bold flex items-center justify-center text-xs">
                  MR
                </div>
                <div>
                  <h5 className="font-bold text-xs text-slate-900">Maya Raman</h5>
                  <p className="text-[10px] text-slate-500">VP People & Culture • Enterprise Partner</p>
                </div>
              </div>
            </Card3DTilt>
          </div>
        </div>
      </section>

      {/* 7. FREQUENTLY ASKED QUESTIONS */}
      <section className="py-20 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-8">
        <div className="space-y-3">
          <span className="text-xs font-bold uppercase tracking-wider text-naari-lavender-700 bg-naari-lavender-50 px-3 py-1 rounded-full border border-naari-lavender-200">
            Common Inquiries
          </span>
          <h2 className="font-serif font-black text-3xl sm:text-4xl text-slate-900 tracking-tight">
            Frequently Asked Questions
          </h2>
        </div>

        <div className="space-y-3 text-left">
          {faqs.map((faq, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div
                key={idx}
                className="rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-soft-sm transition-all"
              >
                <button
                  onClick={() => setOpenFaq(isOpen ? null : idx)}
                  className="w-full p-4 sm:p-5 text-left font-bold text-xs sm:text-sm text-slate-900 flex items-center justify-between gap-4 hover:bg-slate-50 transition"
                >
                  <span>{faq.q}</span>
                  <ChevronDown className={`w-4 h-4 text-slate-400 transition-transform ${isOpen ? 'rotate-180 text-naari-lavender-600' : ''}`} />
                </button>
                {isOpen && (
                  <div className="px-5 pb-5 pt-1 text-xs text-slate-600 leading-relaxed border-t border-slate-100">
                    {faq.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* 8. FINAL GET STARTED BANNER */}
      <section className="py-16 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <Card3DTilt className="p-8 sm:p-12 rounded-3xl bg-gradient-to-r from-naari-lavender-600 via-naari-lavender-500 to-naari-pink-500 text-white text-center space-y-6 shadow-2xl relative overflow-hidden">
          <div className="max-w-2xl mx-auto space-y-3">
            <h2 className="font-serif font-black text-3xl sm:text-5xl tracking-tight leading-tight">
              Ready to Experience Intelligent Women's Care?
            </h2>
            <p className="text-xs sm:text-sm text-naari-lavender-100 max-w-xl mx-auto leading-relaxed">
              Step into the sanctuary where feminine vitality meets clinical insight. Try the live platform or initialize your private baseline today.
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              onClick={() => {
                setActivePortal('womens');
                addToast('success', 'Welcome to NAARI', 'Viewing Ananya Sharma’s clinical dashboard.');
              }}
              className="px-8 py-3.5 rounded-2xl bg-white text-naari-lavender-900 font-bold text-xs shadow-soft hover:bg-naari-lavender-50 hover:scale-105 transition-all flex items-center gap-2"
            >
              <span>Launch Live Dashboard</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              onClick={() => setIsAuthModalOpen(true)}
              className="px-6 py-3.5 rounded-2xl bg-naari-lavender-800/60 hover:bg-naari-lavender-800 border border-white/20 text-white font-bold text-xs transition"
            >
              Sign In to Your Account
            </button>
          </div>
        </Card3DTilt>
      </section>
    </div>
  );
};
