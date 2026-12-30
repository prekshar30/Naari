import React, { useState } from 'react';
import { useNaari } from '../../context/NaariContext';
import { Card3DTilt } from '../../components/Card3DTilt';
import { HormonalBalance3D } from '../../assets/illustrations/wellness/Wellness3DAssets';
import {
  BrainCircuit,
  Sparkles,
  Send,
  Bot,
  User,
  ShieldCheck,
  TrendingUp,
  AlertTriangle,
  Lightbulb,
  CheckCircle2,
  Activity,
  History,
  Info,
  ChevronRight,
  Stethoscope,
  Filter,
  Flame,
  Moon,
  Droplets,
  HeartPulse,
  Brain
} from 'lucide-react';

interface ChatMessage {
  id: string;
  sender: 'ai' | 'user';
  text: string;
  time: string;
}

export const AIInsightsPage: React.FC = () => {
  const { user, currentCyclePhase, cycleDay, personalBaseline, patternDetections, setActiveWomensPage } = useNaari();
  const [activeTab, setActiveTab] = useState<'all' | 'wellness' | 'clinical_risks' | 'baseline'>('all');
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: '1',
      sender: 'ai',
      text: `Hello ${user.name.split(' ')[0]}! I am the Naari Pattern Intelligence Engine. Rather than using generic population averages, I evaluate your biological patterns against your personal 6-cycle baseline (28.2 ± 1.1 days, 64 bpm resting HR). How can I assist your endocrine tracking today?`,
      time: '10:00 AM',
    },
  ]);
  const [inputPrompt, setInputPrompt] = useState('');
  const [isTyping, setIsTyping] = useState(false);

  const predefinedQuestions = [
    'How is my current cycle comparing against my 6-month baseline?',
    'Why did the system flag Day 11 spotting as a clinical risk indicator?',
    'What lifestyle pattern helped lower my evening cortisol?',
    'Does correlation between cramps and dairy prove dairy causes pain?',
  ];

  const filteredDetections = patternDetections.filter(item => {
    if (activeTab === 'wellness') return item.category === 'wellness_pattern';
    if (activeTab === 'clinical_risks') return item.category === 'clinical_risk_indicator';
    return true;
  });

  const handleSend = (textToSend?: string) => {
    const query = textToSend || inputPrompt;
    if (!query.trim()) return;

    const userMsg: ChatMessage = {
      id: Math.random().toString(),
      sender: 'user',
      text: query,
      time: 'Just now',
    };

    setMessages(prev => [...prev, userMsg]);
    setInputPrompt('');
    setIsTyping(true);

    setTimeout(() => {
      let reply = '';

      if (query.toLowerCase().includes('baseline') || query.toLowerCase().includes('comparing')) {
        reply = `Your personal baseline was synthesized across 6 completed cycles (168 tracked days). Your average cycle length is 28.2 days with a tight standard deviation of ±1.1 days. Currently on Day ${cycleDay} (${currentCyclePhase} phase), your resting HR (64 bpm) and basal body temp (36.4°C) match your baseline within 0.1°C tolerance.`;
      } else if (query.toLowerCase().includes('spotting') || query.toLowerCase().includes('risk')) {
        reply = `Day 11 spotting was flagged as a Clinical Risk Indicator because your personal baseline shows 0 instances of intermenstrual bleeding across the past 6 cycles. While a transient pre-ovulatory estradiol dip can cause light spotting, clinical guidelines recommend tracking for 48 hours and discussing persistent spotting with Dr. Priya Sengupta to rule out structural causes (cervical polyp or progesterone withdrawal).`;
      } else if (query.toLowerCase().includes('causation') || query.toLowerCase().includes('dairy') || query.toLowerCase().includes('prove')) {
        reply = `Crucial clinical principle: Correlation does not prove causation! In our engine, when we observe higher cramp ratings after specific foods or stressful days, we present it strictly as a statistical pattern within your own historical dataset. We never claim a food causes an illness or issue a definitive diagnosis from symptoms alone.`;
      } else if (query.toLowerCase().includes('cortisol') || query.toLowerCase().includes('lifestyle')) {
        reply = `Your data demonstrates that on evenings with a 15-minute post-dinner walk and 10 minutes of 4-7-8 vagus breathwork, nocturnal HRV stayed 14% higher than your baseline, and deep sleep increased from 16% to 22%.`;
      } else {
        reply = `Regarding "${query}": Your self-logged data and Apollo lab panel show steady progress. In accordance with clinical safety guidelines, our Pattern Intelligence Engine provides non-prescriptive supportive insights and separates wellness correlations from red-flag medical evaluations. Let me know if you would like to prepare a summary for Dr. Priya Sengupta!`;
      }

      setMessages(prev => [
        ...prev,
        {
          id: Math.random().toString(),
          sender: 'ai',
          text: reply,
          time: 'Just now',
        },
      ]);
      setIsTyping(false);
    }, 800);
  };

  return (
    <div className="space-y-6 pb-12 relative animate-in fade-in">
      {/* Signature Banner with 3D Tilt */}
      <Card3DTilt className="p-6 sm:p-8 rounded-3xl glass-card bg-white/75 backdrop-blur-2xl border border-white/80 shadow-[0_16px_40px_rgba(168,85,247,0.1)] flex flex-col md:flex-row md:items-center justify-between gap-6 relative overflow-hidden">
        <div className="relative z-10">
          <div className="flex items-center gap-2.5 mb-2">
            <div className="w-9 h-9 rounded-2xl bg-gradient-to-tr from-naari-lavender-600 via-rose-500 to-indigo-600 text-white flex items-center justify-center shadow-soft-sm">
              <BrainCircuit className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[10px] font-bold text-naari-lavender-700 bg-naari-lavender-100/80 px-2.5 py-0.5 rounded-full uppercase tracking-wider">
                SIGNATURE PATTERN INTELLIGENCE ENGINE
              </span>
              <h1 className="font-serif font-black text-2xl sm:text-3xl text-slate-900 mt-1 tracking-tight">
                Personal Baseline & Multi-Cycle Intelligence
              </h1>
            </div>
          </div>
          <p className="text-xs sm:text-sm text-slate-600 max-w-xl leading-relaxed">
            Evaluates your personal biological rhythms against your <strong>own established baseline</strong>, not one-size-fits-all population averages. Clearly separates self-logged wellness patterns from clinically significant risk indicators.
          </p>
        </div>

        <div className="flex items-center gap-4 shrink-0 relative z-10">
          <HormonalBalance3D size={120} />
          <div className="p-3.5 rounded-2xl bg-white/80 backdrop-blur-md border border-purple-200/80 text-xs shadow-soft-sm">
            <span className="text-[10px] text-slate-400 font-bold block uppercase">Established Baseline</span>
            <span className="font-bold text-slate-900 flex items-center gap-1.5 mt-0.5">
              <History className="w-4 h-4 text-rose-500" />
              6 Cycles • 168 Days Active
            </span>
          </div>
        </div>
      </Card3DTilt>

      {/* Clinical Ethics & Safety Guidelines Card */}
      <Card3DTilt className="p-4.5 rounded-2xl bg-white/75 backdrop-blur-2xl border border-white/80 shadow-[0_8px_24px_rgba(168,85,247,0.06)] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-slate-600">
        <div className="flex items-start gap-3">
          <ShieldCheck className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
          <div className="leading-relaxed">
            <strong className="text-slate-900">Clinical Safety Standard: </strong>
            User-reported symptoms, laboratory findings, and doctor diagnoses are strictly separated. The engine provides non-prescriptive statistical pattern insights; correlation does not imply causation, and no disease is ever diagnosed from symptoms alone.
          </div>
        </div>
        <button
          onClick={() => setActiveWomensPage('health-reports')}
          className="text-xs font-bold text-naari-lavender-700 hover:underline shrink-0"
        >
          View Clinical Dossier →
        </button>
      </Card3DTilt>

      {/* Individual Baseline Metrics Card */}
      <Card3DTilt className="rounded-3xl glass-card p-6 border border-white/80 shadow-[0_16px_40px_rgba(168,85,247,0.08)] bg-white/75 backdrop-blur-2xl space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-100">
          <div>
            <h3 className="font-serif font-bold text-base text-slate-900">
              Ananya’s Established Personal Baseline Metrics
            </h3>
            <p className="text-xs text-slate-500">
              Derived mathematically from your historical logs (June 2026 – November 2026)
            </p>
          </div>
          <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
            Baseline Confidence: High (±1.1d Variance)
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 text-center">
          <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80">
            <span className="text-[10px] font-bold text-slate-400 uppercase block">Cycle Length Mean</span>
            <span className="font-serif font-black text-lg text-slate-900 block my-0.5">
              {personalBaseline.cycleLengthMean} d
            </span>
            <span className="text-[10px] text-slate-500">±{personalBaseline.cycleLengthStdDev} days std dev</span>
          </div>

          <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80">
            <span className="text-[10px] font-bold text-slate-400 uppercase block">Menses Bleed Days</span>
            <span className="font-serif font-black text-lg text-slate-900 block my-0.5">
              {personalBaseline.periodBleedDaysMean} Days
            </span>
            <span className="text-[10px] text-slate-500">Consistent 5-day flow</span>
          </div>

          <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80">
            <span className="text-[10px] font-bold text-slate-400 uppercase block">Resting Heart Rate</span>
            <span className="font-serif font-black text-lg text-slate-900 block my-0.5">
              {personalBaseline.restingHeartRateMean} bpm
            </span>
            <span className="text-[10px] text-emerald-600 font-bold">Healthy Vagal Tone</span>
          </div>

          <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80">
            <span className="text-[10px] font-bold text-slate-400 uppercase block">Follicular BBT</span>
            <span className="font-serif font-black text-lg text-slate-900 block my-0.5">
              {personalBaseline.follicularBbtMean} °C
            </span>
            <span className="text-[10px] text-slate-500">Low baseline before LH</span>
          </div>

          <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80">
            <span className="text-[10px] font-bold text-slate-400 uppercase block">Luteal BBT</span>
            <span className="font-serif font-black text-lg text-slate-900 block my-0.5">
              {personalBaseline.lutealBbtMean} °C
            </span>
            <span className="text-[10px] text-purple-700 font-bold">+0.39°C Progesterone jump</span>
          </div>

          <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80">
            <span className="text-[10px] font-bold text-slate-400 uppercase block">Typical Cramps</span>
            <span className="font-serif font-black text-lg text-slate-900 block my-0.5">
              {personalBaseline.typicalCrampBaseline} / 5
            </span>
            <span className="text-[10px] text-slate-500">Mild Day 1-2 baseline</span>
          </div>
        </div>
      </Card3DTilt>

      {/* Tabs & Pattern Analyzer Section */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Pattern Detections Cards (7 Cols) */}
        <div className="lg:col-span-7 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <h3 className="font-serif font-bold text-base text-slate-900">
              Multi-Cycle Pattern Detections ({filteredDetections.length})
            </h3>

            {/* Filter Toggle */}
            <div className="flex p-1 bg-white border border-slate-200 rounded-2xl text-xs shadow-soft-sm">
              <button
                onClick={() => setActiveTab('all')}
                className={`px-3 py-1 rounded-xl font-bold transition ${
                  activeTab === 'all'
                    ? 'bg-slate-900 text-white'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                All Patterns
              </button>
              <button
                onClick={() => setActiveTab('wellness')}
                className={`px-3 py-1 rounded-xl font-bold transition ${
                  activeTab === 'wellness'
                    ? 'bg-emerald-600 text-white'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Wellness Indicators
              </button>
              <button
                onClick={() => setActiveTab('clinical_risks')}
                className={`px-3 py-1 rounded-xl font-bold transition ${
                  activeTab === 'clinical_risks'
                    ? 'bg-rose-600 text-white'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Clinical Risks
              </button>
            </div>
          </div>

          <div className="space-y-3.5">
            {filteredDetections.map(det => {
              const isRisk = det.category === 'clinical_risk_indicator';
              return (
                <Card3DTilt
                  key={det.id}
                  className={`p-5 rounded-3xl border transition-all ${
                    isRisk
                      ? 'border-rose-200 bg-rose-50/50 shadow-soft-sm'
                      : 'border-emerald-200 bg-emerald-50/50 shadow-soft-sm'
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span
                      className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full ${
                        isRisk ? 'bg-rose-100 text-rose-800' : 'bg-emerald-100 text-emerald-800'
                      }`}
                    >
                      {isRisk ? 'Clinical Risk Indicator' : 'Wellness Pattern'}
                    </span>
                    <span className="text-[10px] font-bold text-slate-400">
                      Confidence: {det.confidenceScore}%
                    </span>
                  </div>

                  <h4 className="font-serif font-bold text-sm text-slate-900 leading-snug">
                    {det.title}
                  </h4>
                  <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                    {det.clinicalExplanation}
                  </p>

                  <div className="mt-3 pt-3 border-t border-slate-200/60 flex items-center justify-between text-[11px]">
                    <span className="text-slate-500">{det.cyclesObserved} cycles correlated</span>
                    {isRisk && (
                      <button
                        onClick={() => setActiveWomensPage('doctor-connect')}
                        className="text-xs font-bold text-rose-600 hover:underline flex items-center gap-1"
                      >
                        Schedule OB-GYN Evaluation →
                      </button>
                    )}
                  </div>
                </Card3DTilt>
              );
            })}
          </div>
        </div>

        {/* Right Column: Interactive Pattern Intelligence Chat Engine (5 Cols) */}
        <div className="lg:col-span-5">
          <Card3DTilt className="rounded-3xl glass-card p-6 border border-white/80 shadow-[0_16px_40px_rgba(168,85,247,0.08)] bg-white/75 backdrop-blur-2xl flex flex-col h-[600px] justify-between">
            <div>
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-xl bg-naari-lavender-100 text-naari-lavender-700 flex items-center justify-center">
                    <Brain className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="font-serif font-bold text-sm text-slate-900">
                      Pattern Correlation Engine
                    </h4>
                    <p className="text-[10px] text-slate-400">Individual Baseline Grounded</p>
                  </div>
                </div>
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
              </div>

              {/* Quick Questions */}
              <div className="pt-3 space-y-1.5">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                  Suggested Inquiries:
                </span>
                <div className="space-y-1">
                  {predefinedQuestions.map((q, idx) => (
                    <button
                      key={idx}
                      onClick={() => handleSend(q)}
                      className="w-full text-left p-2 rounded-xl bg-slate-50 hover:bg-naari-lavender-50 hover:text-naari-lavender-900 border border-slate-200/80 text-[11px] text-slate-700 font-medium transition truncate block"
                    >
                      {q}
                    </button>
                  ))}
                </div>
              </div>

              {/* Chat Stream */}
              <div className="mt-4 space-y-3 overflow-y-auto max-h-[260px] pr-1">
                {messages.map(m => (
                  <div
                    key={m.id}
                    className={`flex flex-col ${m.sender === 'user' ? 'items-end' : 'items-start'}`}
                  >
                    <div
                      className={`p-3 rounded-2xl text-xs max-w-[90%] leading-relaxed ${
                        m.sender === 'user'
                          ? 'bg-gradient-to-r from-naari-lavender-600 to-rose-500 text-white rounded-br-none'
                          : 'bg-slate-50 border border-slate-200 text-slate-800 rounded-bl-none shadow-soft-sm'
                      }`}
                    >
                      <p className="whitespace-pre-wrap">{m.text}</p>
                    </div>
                    <span className="text-[9px] text-slate-400 mt-0.5 px-1">{m.time}</span>
                  </div>
                ))}
                {isTyping && (
                  <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-500 text-xs italic flex items-center gap-1.5 w-36">
                    <Sparkles className="w-3.5 h-3.5 text-naari-lavender-600 animate-spin" />
                    <span>Correlating data...</span>
                  </div>
                )}
              </div>
            </div>

            {/* Input Bar */}
            <form
              onSubmit={e => {
                e.preventDefault();
                handleSend();
              }}
              className="mt-3 pt-3 border-t border-slate-100 flex items-center gap-2"
            >
              <input
                type="text"
                value={inputPrompt}
                onChange={e => setInputPrompt(e.target.value)}
                placeholder="Ask about your baseline or patterns..."
                className="flex-1 px-3.5 py-2.5 rounded-2xl border border-slate-200 text-xs focus:outline-none focus:border-naari-lavender-500"
              />
              <button
                type="submit"
                disabled={!inputPrompt.trim() || isTyping}
                className="p-2.5 rounded-2xl bg-gradient-to-r from-naari-lavender-600 to-rose-500 text-white hover:shadow-soft transition disabled:opacity-40"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </Card3DTilt>
        </div>
      </div>
    </div>
  );
};
