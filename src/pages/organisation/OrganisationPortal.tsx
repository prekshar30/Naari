import React, { useState } from 'react';
import { useNaari } from '../../context/NaariContext';
import { Card3DTilt } from '../../components/Card3DTilt';
import {
  Building2,
  ShieldCheck,
  TrendingUp,
  HeartHandshake,
  CalendarCheck,
  Package,
  Sparkles,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Users,
  Video,
  ArrowRight,
  RefreshCw,
  GraduationCap,
  Heart,
  Briefcase,
  Check,
  FileCheck2,
  Lock,
  BatteryCharging
} from 'lucide-react';

type OrganisationSegment = 'corporate' | 'college' | 'ngo';

export const OrganisationPortal: React.FC = () => {
  const { orgData, updateOrgLeaveRequest, refillDispenser, addToast } = useNaari();
  const [activeSegment, setActiveSegment] = useState<OrganisationSegment>('corporate');
  const [activeTab, setActiveTab] = useState<'overview' | 'leave-management' | 'dispensers' | 'workshops'>('overview');

  const segmentConfig = {
    corporate: {
      name: 'Infosys Bengaluru Development Center',
      type: 'Enterprise Technology Partner',
      admin: 'Maya Raman (VP People & Culture)',
      enrolled: 4850,
      wellnessScore: 89,
      campaignName: 'PCOS & Desk-Bound Ergonomics Wellness Month',
    },
    college: {
      name: 'Mount Carmel Women’s University (Bangalore)',
      type: 'Higher Education & Student Body',
      admin: 'Prof. Radhika Menon (Dean of Student Welfare)',
      enrolled: 6200,
      wellnessScore: 92,
      campaignName: 'Campus Menstrual Dignity & Exam Stress Relief Drive',
    },
    ngo: {
      name: 'Seva Bharat Rural Health & Sanitation Foundation',
      type: 'Grassroots NGO Alliance',
      admin: 'Sunita Devi (Field Health Director)',
      enrolled: 8400,
      wellnessScore: 86,
      campaignName: 'Jan Aushadhi Suvidha & Rural Anemia Eradication Drive',
    },
  };

  const currentSegment = segmentConfig[activeSegment];

  return (
    <div className="relative min-h-screen space-y-8 pb-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 bg-transparent">
      {/* Organisation Header Banner */}
      <div className="relative overflow-hidden rounded-3xl p-8 glass-lavender border border-emerald-200/60 shadow-soft-xl bg-gradient-to-r from-emerald-50/90 via-white/80 to-purple-50/80 backdrop-blur-xl">
        <div className="absolute -top-16 -right-16 w-64 h-64 bg-gradient-to-br from-emerald-400/20 to-teal-400/20 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-center gap-5">
            <div className="w-20 h-20 rounded-3xl bg-gradient-to-br from-emerald-600 via-teal-600 to-slate-900 text-white flex items-center justify-center font-bold text-2xl shadow-xl shadow-emerald-200 shrink-0">
              {activeSegment === 'corporate' && <Briefcase className="w-9 h-9" />}
              {activeSegment === 'college' && <GraduationCap className="w-9 h-9" />}
              {activeSegment === 'ngo' && <HeartHandshake className="w-9 h-9" />}
            </div>
            <div>
              <div className="flex items-center gap-2 mb-1">
                <h1 className="font-serif font-black text-3xl text-slate-900 tracking-tight">
                  {currentSegment.name}
                </h1>
                <span className="text-[10px] font-black text-emerald-900 bg-emerald-100 px-3 py-1 rounded-full border border-emerald-200 uppercase tracking-wider">
                  {currentSegment.type}
                </span>
              </div>
              <p className="text-xs text-slate-600">
                Lead: {currentSegment.admin} • {currentSegment.enrolled.toLocaleString()} Enrolled Women
              </p>
            </div>
          </div>

          {/* Privacy Shield Badge */}
          <div className="p-4 rounded-2xl bg-white/95 border border-emerald-200 shadow-soft flex items-center gap-3.5">
            <ShieldCheck className="w-7 h-7 text-emerald-600 shrink-0" />
            <div className="text-xs">
              <span className="font-black text-slate-900 block flex items-center gap-1.5">
                <Lock className="w-3.5 h-3.5 text-emerald-600" /> Differential Privacy (k=50)
              </span>
              <span className="text-slate-500 text-[11px]">Individual employee records strictly isolated</span>
            </div>
          </div>
        </div>
      </div>

      {/* Segment Switcher Strip */}
      <div className="p-2 rounded-2xl bg-white/90 border border-slate-200 shadow-soft flex items-center gap-2 overflow-x-auto text-xs font-bold no-scrollbar">
        <span className="text-slate-400 px-3 uppercase tracking-wider text-[10px]">Dashboard Perspective:</span>
        <button
          onClick={() => setActiveSegment('corporate')}
          className={`px-4 py-2.5 rounded-xl transition-all flex items-center gap-2 shrink-0 ${
            activeSegment === 'corporate'
              ? 'bg-gradient-to-r from-emerald-600 to-teal-700 text-white shadow-soft font-black'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Briefcase className="w-4 h-4" />
          <span>Enterprise Companies</span>
        </button>
        <button
          onClick={() => setActiveSegment('college')}
          className={`px-4 py-2.5 rounded-xl transition-all flex items-center gap-2 shrink-0 ${
            activeSegment === 'college'
              ? 'bg-gradient-to-r from-emerald-600 to-teal-700 text-white shadow-soft font-black'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <GraduationCap className="w-4 h-4" />
          <span>Colleges & Universities</span>
        </button>
        <button
          onClick={() => setActiveSegment('ngo')}
          className={`px-4 py-2.5 rounded-xl transition-all flex items-center gap-2 shrink-0 ${
            activeSegment === 'ngo'
              ? 'bg-gradient-to-r from-emerald-600 to-teal-700 text-white shadow-soft font-black'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <HeartHandshake className="w-4 h-4" />
          <span>Grassroots NGOs</span>
        </button>
      </div>

      {/* Navigation Tabs */}
      <div className="flex p-1.5 bg-white/85 backdrop-blur-md border border-purple-200/60 rounded-2xl shadow-soft overflow-x-auto no-scrollbar gap-1.5 text-xs font-bold">
        <button
          onClick={() => setActiveTab('overview')}
          className={`px-4 py-2.5 rounded-xl transition-all shrink-0 ${
            activeTab === 'overview'
              ? 'bg-gradient-to-r from-purple-600 to-pink-500 text-white shadow-soft font-black'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          Aggregate Wellness Index
        </button>
        <button
          onClick={() => setActiveTab('leave-management')}
          className={`px-4 py-2.5 rounded-xl transition-all shrink-0 flex items-center gap-2 ${
            activeTab === 'leave-management'
              ? 'bg-gradient-to-r from-purple-600 to-pink-500 text-white shadow-soft font-black'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <span>Cycle Rest & Leave Policy</span>
          <span className="text-[10px] bg-white/20 text-white px-2 py-0.5 rounded-full font-bold">
            {orgData.leaveRequests.filter(r => r.status === 'Pending Review').length} Pending
          </span>
        </button>
        <button
          onClick={() => setActiveTab('dispensers')}
          className={`px-4 py-2.5 rounded-xl transition-all shrink-0 flex items-center gap-2 ${
            activeTab === 'dispensers'
              ? 'bg-gradient-to-r from-purple-600 to-pink-500 text-white shadow-soft font-black'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <span>IoT Restroom Dispensers</span>
          {orgData.dispensers.some(d => d.lowStockAlert) && (
            <span className="w-2 h-2 rounded-full bg-rose-500 animate-ping" />
          )}
        </button>
        <button
          onClick={() => setActiveTab('workshops')}
          className={`px-4 py-2.5 rounded-xl transition-all shrink-0 ${
            activeTab === 'workshops'
              ? 'bg-gradient-to-r from-purple-600 to-pink-500 text-white shadow-soft font-black'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          Awareness Campaigns & Webinars
        </button>
      </div>

      {/* TAB 1: OVERVIEW & AGGREGATE WELLNESS INDEX */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          {/* Active Campaign Banner */}
          <div className="p-6 rounded-3xl bg-gradient-to-r from-indigo-950 via-slate-900 to-purple-950 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xl border border-indigo-900/50">
            <div className="space-y-1.5">
              <span className="text-[10px] uppercase font-black tracking-widest text-indigo-300">
                Active Organization Campaign (Q4 2026)
              </span>
              <h3 className="font-serif font-black text-xl">
                {currentSegment.campaignName}
              </h3>
              <p className="text-xs text-indigo-200">
                {currentSegment.enrolled} participants enrolled. 82% anonymous completion rate.
              </p>
            </div>
            <button
              onClick={() => addToast('info', 'Webinar Material Sent', 'Campaign toolkits emailed to HR coordinators.')}
              className="px-5 py-2.5 rounded-xl bg-white text-indigo-950 text-xs font-black shadow-soft hover:bg-indigo-50 transition shrink-0"
            >
              Download Campaign Toolkit
            </button>
          </div>

          {/* Key Metric Cards Strip with Card3DTilt */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            <Card3DTilt>
              <div className="p-6 rounded-3xl glass-card border border-emerald-200/80 bg-white shadow-soft space-y-1.5 h-full">
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-wider block">
                  Aggregate Wellness Index
                </span>
                <div className="flex items-baseline gap-2">
                  <span className="font-serif font-black text-3xl text-emerald-900 font-mono">
                    {currentSegment.wellnessScore}
                  </span>
                  <span className="text-xs font-bold text-emerald-600">/ 100</span>
                </div>
                <p className="text-xs text-slate-500 flex items-center gap-1 font-medium">
                  <TrendingUp className="w-3.5 h-3.5 text-emerald-600" />
                  +14% higher than benchmark
                </p>
              </div>
            </Card3DTilt>

            <Card3DTilt>
              <div className="p-6 rounded-3xl glass-card border border-purple-100 bg-white shadow-soft space-y-1.5 h-full">
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-wider block">
                  Campus Dispenser Readiness
                </span>
                <div className="flex items-baseline gap-2">
                  <span className="font-serif font-black text-3xl text-slate-900 font-mono">
                    {orgData.cyclePreparednessRating}%
                  </span>
                </div>
                <p className="text-xs text-slate-500 font-medium">
                  100% emergency pad availability
                </p>
              </div>
            </Card3DTilt>

            <Card3DTilt>
              <div className="p-6 rounded-3xl glass-card border border-purple-100 bg-white shadow-soft space-y-1.5 h-full">
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-wider block">
                  Menstrual Leave Uptake
                </span>
                <div className="flex items-baseline gap-2">
                  <span className="font-serif font-black text-3xl text-slate-900 font-mono">
                    {orgData.monthlyMenstrualLeaveUtilization || 8.4}%
                  </span>
                </div>
                <p className="text-xs text-emerald-700 font-bold">
                  Zero stigma • 100% approval rate
                </p>
              </div>
            </Card3DTilt>

            <Card3DTilt>
              <div className="p-6 rounded-3xl glass-card border border-purple-100 bg-white shadow-soft space-y-1.5 h-full">
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-wider block">
                  Workplace Ergonomic Score
                </span>
                <div className="flex items-baseline gap-2">
                  <span className="font-serif font-black text-3xl text-slate-900 font-mono">
                    {orgData.ergonomicScore || 91}
                  </span>
                  <span className="text-xs font-bold text-slate-400">/ 100</span>
                </div>
                <p className="text-xs text-slate-500 font-medium">
                  Lumbar & pelvic support index
                </p>
              </div>
            </Card3DTilt>
          </div>

          {/* Aggregate Wellness Heatmap & Differential Privacy Declaration */}
          <Card3DTilt>
            <div className="p-7 rounded-3xl glass-card bg-white border border-purple-100 shadow-soft-lg space-y-5">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-serif font-black text-base text-slate-900">
                    Organization Anonymous Wellness Sentiment & Stress Levels
                  </h3>
                  <p className="text-xs text-slate-500">
                    Calculated using Laplace differential privacy noise. No individual records can be isolated or reconstructed.
                  </p>
                </div>
                <span className="px-3.5 py-1 rounded-xl bg-emerald-50 text-emerald-900 text-xs font-black border border-emerald-200">
                  k-Anonymity Verified
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-center text-xs">
                <div className="p-5 rounded-2xl bg-emerald-50/70 border border-emerald-200 space-y-1">
                  <span className="text-slate-500 font-bold block">Low Stress & Thriving</span>
                  <span className="font-serif font-black text-3xl text-emerald-950 font-mono">62%</span>
                  <p className="text-[11px] text-slate-400">Regular movement & sleep</p>
                </div>
                <div className="p-5 rounded-2xl bg-amber-50/70 border border-amber-200 space-y-1">
                  <span className="text-slate-500 font-bold block">Mild Exam / Sprint Strain</span>
                  <span className="font-serif font-black text-3xl text-amber-950 font-mono">26%</span>
                  <p className="text-[11px] text-slate-400">Elevated screen latency</p>
                </div>
                <div className="p-5 rounded-2xl bg-rose-50/70 border border-rose-200 space-y-1">
                  <span className="text-slate-500 font-bold block">Dysmenorrhea Rest Taken</span>
                  <span className="font-serif font-black text-3xl text-rose-950 font-mono">9%</span>
                  <p className="text-[11px] text-slate-400">1 to 2 days menstrual leave</p>
                </div>
                <div className="p-5 rounded-2xl bg-purple-50/70 border border-purple-200 space-y-1">
                  <span className="text-slate-500 font-bold block">PCOS Support Enrolled</span>
                  <span className="font-serif font-black text-3xl text-purple-950 font-mono">18%</span>
                  <p className="text-[11px] text-slate-400">Active lifestyle coaching</p>
                </div>
              </div>
            </div>
          </Card3DTilt>
        </div>
      )}

      {/* TAB 2: CYCLE REST & LEAVE POLICY */}
      {activeTab === 'leave-management' && (
        <Card3DTilt>
          <div className="p-7 rounded-3xl glass-card bg-white border border-purple-100 shadow-soft-lg space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-purple-100">
              <div>
                <h3 className="font-serif font-black text-lg text-slate-900">
                  Dignified Menstrual Rest & Period Leave Workflow
                </h3>
                <p className="text-xs text-slate-500">
                  Compliant with ethical HR standards: No invasive medical certificates required. One-click approval.
                </p>
              </div>
              <span className="text-xs font-black text-emerald-800 bg-emerald-50 px-3.5 py-1.5 rounded-xl border border-emerald-200 self-start sm:self-auto">
                1 Day / Month Entitlement Active
              </span>
            </div>

            <div className="space-y-3">
              {orgData.leaveRequests.map(req => (
                <div
                  key={req.id}
                  className="p-4 rounded-2xl border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-50/60"
                >
                  <div className="flex items-center gap-3.5">
                    <div className="w-11 h-11 rounded-2xl bg-purple-100 text-purple-700 flex items-center justify-center font-bold shadow-sm">
                      <CalendarCheck className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h4 className="text-xs font-black text-slate-900">{req.aliasId}</h4>
                        <span className="text-[10px] text-slate-500 bg-white px-2.5 py-0.5 rounded-full border border-slate-200 font-bold">
                          {req.department}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Requested Date: <strong>{req.dateApplied}</strong> • Type: {req.type}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    {req.status === 'Approved' ? (
                      <span className="px-4 py-2 rounded-xl bg-emerald-100 text-emerald-900 text-xs font-black flex items-center gap-1.5 shadow-sm">
                        <Check className="w-4 h-4 text-emerald-700 stroke-[3]" /> Approved
                      </span>
                    ) : (
                      <button
                        onClick={() => {
                          updateOrgLeaveRequest(req.id, 'Approved');
                          addToast('success', 'Leave Approved', `Approved menstrual rest for ${req.aliasId}.`);
                        }}
                        className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-700 hover:from-emerald-700 hover:to-teal-800 text-white text-xs font-black shadow-soft transition-all"
                      >
                        1-Click Approve
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </Card3DTilt>
      )}

      {/* TAB 3: RESTROOM SMART DISPENSERS */}
      {activeTab === 'dispensers' && (
        <Card3DTilt>
          <div className="p-7 rounded-3xl glass-card bg-white border border-purple-100 shadow-soft-lg space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-purple-100">
              <div>
                <h3 className="font-serif font-black text-lg text-slate-900">
                  Campus Restroom IoT Smart Dispensers
                </h3>
                <p className="text-xs text-slate-500">
                  Real-time telemetry of sanitary napkin dispensers across office towers, hostel wings, and campus blocks.
                </p>
              </div>
              <span className="text-xs font-bold text-emerald-800 bg-emerald-50 px-3.5 py-1.5 rounded-xl border border-emerald-200 self-start sm:self-auto">
                4 Units Connected via LoRaWAN
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {orgData.dispensers.map(disp => (
                <div
                  key={disp.id}
                  className={`p-5 rounded-2xl border transition-all ${
                    disp.lowStockAlert
                      ? 'border-rose-300 bg-rose-50/40 shadow-sm'
                      : 'border-slate-200 bg-slate-50/60'
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-black text-xs text-slate-900">{disp.location}</span>
                    <span
                      className={`text-[10px] font-black px-2.5 py-0.5 rounded-full ${
                        disp.lowStockAlert
                          ? 'bg-rose-100 text-rose-800 animate-pulse'
                          : 'bg-emerald-100 text-emerald-800'
                      }`}
                    >
                      {disp.lowStockAlert ? 'LOW STOCK ALERT' : 'OPTIMAL'}
                    </span>
                  </div>

                  <div className="space-y-2 text-xs">
                    <div className="flex justify-between text-slate-600">
                      <span>Pads Remaining:</span>
                      <span className="font-black font-mono text-slate-900">
                        {disp.stockLevel} / 50
                      </span>
                    </div>

                    <div className="w-full bg-slate-200 h-2.5 rounded-full overflow-hidden">
                      <div
                        className={`h-full ${
                          disp.lowStockAlert ? 'bg-rose-500' : 'bg-emerald-500'
                        }`}
                        style={{ width: `${(disp.stockLevel / 50) * 100}%` }}
                      />
                    </div>

                    <div className="flex items-center justify-between pt-2 border-t border-slate-200 text-[11px] text-slate-500">
                      <span className="flex items-center gap-1 font-bold">
                        <BatteryCharging className="w-3.5 h-3.5 text-emerald-600" /> Battery 94%
                      </span>
                      <span>Last Refill: {disp.lastRefilled}</span>
                    </div>

                    {disp.lowStockAlert && (
                      <button
                        onClick={() => {
                          refillDispenser(disp.id);
                          addToast('success', 'Restroom Dispenser Refilled', `${disp.location} replenished to 100%.`);
                        }}
                        className="w-full mt-2.5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-700 text-white text-xs font-black shadow-soft hover:shadow-soft-lg transition-all"
                      >
                        Log Facilities Refill Completed
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </Card3DTilt>
      )}

      {/* TAB 4: AWARENESS WORKSHOPS & WEBINARS */}
      {activeTab === 'workshops' && (
        <Card3DTilt>
          <div className="p-7 rounded-3xl glass-card bg-white border border-purple-100 shadow-soft-lg space-y-5">
            <div className="pb-4 border-b border-purple-100">
              <h3 className="font-serif font-black text-lg text-slate-900">
                Doctor-Led Corporate & Campus Health Webinars
              </h3>
              <p className="text-xs text-slate-500">
                Interactive sessions with senior OB-GYNs and endocrinologists. Free access for all enrolled members.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {orgData.wellnessPrograms.map(ws => (
                <div
                  key={ws.id}
                  className="p-6 rounded-2xl border border-slate-200 bg-white space-y-4 shadow-soft-sm"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-black text-purple-700 bg-purple-50 px-3 py-1 rounded-full border border-purple-100">
                      {ws.date}
                    </span>
                    <span className="text-xs text-slate-500 font-bold">
                      {ws.attendeesRegistered} Registered
                    </span>
                  </div>

                  <h4 className="font-serif font-black text-base text-slate-900">{ws.title}</h4>
                  <p className="text-xs text-slate-600">Conducted by: <strong>{ws.expertSpeaker}</strong></p>

                  <button
                    onClick={() =>
                      addToast('success', 'Webinar Pass Added', `Your calendar invitation for "${ws.title}" is confirmed.`)
                    }
                    className="w-full py-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-pink-500 hover:from-purple-700 hover:to-pink-600 text-white text-xs font-black shadow-soft transition-all flex items-center justify-center gap-2"
                  >
                    <Video className="w-4 h-4" />
                    <span>RSVP for Live Stream</span>
                  </button>
                </div>
              ))}
            </div>
          </div>
        </Card3DTilt>
      )}
    </div>
  );
};
