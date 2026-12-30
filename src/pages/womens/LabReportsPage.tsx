import React, { useState } from 'react';
import { useNaari } from '../../context/NaariContext';
import { LabReport } from '../../types';
import { Card3DTilt } from '../../components/Card3DTilt';
import { HolographicLabReport3D } from '../../assets/illustrations';
import {
  FileSpreadsheet,
  UploadCloud,
  CheckCircle2,
  AlertCircle,
  FileText,
  ChevronRight,
  TrendingUp,
  Download,
  ShieldCheck,
  Stethoscope,
  BarChart3,
  Search,
  Scan,
  Info,
  Clock,
  Sparkles,
  ArrowUpRight,
  ArrowDownRight,
  Minus,
  Activity,
  Award
} from 'lucide-react';

interface HistoricalBiomarker {
  marker: string;
  category: string;
  unit: string;
  clinicalRef: string;
  optimalRange: string;
  aug2026: { val: number; status: 'attention' | 'normal' | 'optimal' };
  sep2026: { val: number; status: 'attention' | 'normal' | 'optimal' };
  oct2026: { val: number; status: 'attention' | 'normal' | 'optimal' };
  nov2026: { val: number; status: 'attention' | 'normal' | 'optimal' };
  deltaText: string;
  trend: 'improving' | 'stable';
  plainExplanation: string;
  lifestyleGuidance: string;
}

const HISTORICAL_BIOMARKERS: HistoricalBiomarker[] = [
  {
    marker: 'Serum Ferritin (Iron Reserve)',
    category: 'Hematology',
    unit: 'ng/mL',
    clinicalRef: '20.0 - 150.0',
    optimalRange: '40.0 - 80.0 ng/mL',
    aug2026: { val: 18.0, status: 'attention' },
    sep2026: { val: 26.2, status: 'normal' },
    oct2026: { val: 38.5, status: 'optimal' },
    nov2026: { val: 42.1, status: 'optimal' },
    deltaText: '+134% replenishment',
    trend: 'improving',
    plainExplanation: 'Your cellular iron storage warehouse. Critical for energy production inside ovarian follicles, hair root density, and preventing menstrual fatigue.',
    lifestyleGuidance: 'Oral iron bisglycinate taken alongside Vitamin C (amla or orange juice); maintain 2-hour spacing from coffee, tea, and dairy.',
  },
  {
    marker: 'LH to FSH Ratio',
    category: 'Reproductive Hormones',
    unit: 'Ratio',
    clinicalRef: '1.0 - 2.0 (Follicular)',
    optimalRange: '1.0 - 1.5 : 1',
    aug2026: { val: 2.6, status: 'attention' },
    sep2026: { val: 2.1, status: 'attention' },
    oct2026: { val: 1.7, status: 'normal' },
    nov2026: { val: 1.4, status: 'optimal' },
    deltaText: '-46% ratio normalization',
    trend: 'improving',
    plainExplanation: 'Luteinizing Hormone (LH) vs Follicle Stimulating Hormone (FSH). In classic PCOS, LH can spike 2-3x higher than FSH, arresting egg maturation. A 1.4:1 ratio indicates balanced signaling.',
    lifestyleGuidance: 'Sustained daily Myo-Inositol (40:1 ratio with D-chiro), post-meal brisk walks to prevent insulin spikes that stimulate pituitary LH excess.',
  },
  {
    marker: 'Fasting Serum Insulin',
    category: 'Metabolic & Glycaemic',
    unit: 'µIU/mL',
    clinicalRef: '2.6 - 24.9',
    optimalRange: '< 8.0 µIU/mL (Functional)',
    aug2026: { val: 14.8, status: 'attention' },
    sep2026: { val: 11.2, status: 'normal' },
    oct2026: { val: 8.9, status: 'normal' },
    nov2026: { val: 7.8, status: 'optimal' },
    deltaText: '-47% insulin sensitivity gain',
    trend: 'improving',
    plainExplanation: 'Measures circulating insulin when fasting. High insulin drives ovarian theca cells to overproduce testosterone and impairs ovulation.',
    lifestyleGuidance: 'High-fiber complex carbohydrate meals (ragi, sprouted lentils), protein-forward breakfasts, and minimum 8 hours between dinner and breakfast.',
  },
  {
    marker: 'Ultrasensitive TSH',
    category: 'Thyroid Metabolism',
    unit: 'µIU/mL',
    clinicalRef: '0.45 - 4.50',
    optimalRange: '1.0 - 2.5 µIU/mL (Fertility ideal)',
    aug2026: { val: 2.45, status: 'normal' },
    sep2026: { val: 1.82, status: 'optimal' },
    oct2026: { val: 1.78, status: 'optimal' },
    nov2026: { val: 1.80, status: 'optimal' },
    deltaText: 'Stable metabolic tempo',
    trend: 'stable',
    plainExplanation: 'Thyroid Stimulating Hormone. Controls basal metabolic rate and cellular body temperature. Preconception and cycle regularity thrive when TSH remains below 2.5.',
    lifestyleGuidance: 'Maintain selenium & zinc intake through pumpkin seeds and Brazil nuts; avoid excessive raw cruciferous vegetables if prone to sluggish thyroid.',
  },
  {
    marker: '25-Hydroxy Vitamin D3',
    category: 'Nutritional Endocrinology',
    unit: 'ng/mL',
    clinicalRef: '30.0 - 100.0',
    optimalRange: '45.0 - 70.0 ng/mL',
    aug2026: { val: 19.4, status: 'attention' },
    sep2026: { val: 28.5, status: 'normal' },
    oct2026: { val: 41.0, status: 'optimal' },
    nov2026: { val: 46.2, status: 'optimal' },
    deltaText: '+138% bone & hormone shield',
    trend: 'improving',
    plainExplanation: 'A master secosteroid hormone required for ovarian progesterone receptor sensitivity, anti-inflammatory immune modulation, and mood regulation.',
    lifestyleGuidance: 'Weekly Vitamin D3 60,000 IU supplement with morning dietary fats (ghee/avocado) plus 15 minutes of early morning sun exposure.',
  },
  {
    marker: 'Free Testosterone',
    category: 'Androgens',
    unit: 'pg/mL',
    clinicalRef: '0.2 - 5.0',
    optimalRange: '0.5 - 2.2 pg/mL',
    aug2026: { val: 3.4, status: 'attention' },
    sep2026: { val: 2.8, status: 'normal' },
    oct2026: { val: 2.1, status: 'optimal' },
    nov2026: { val: 1.9, status: 'optimal' },
    deltaText: '-44% androgenic flare reduction',
    trend: 'improving',
    plainExplanation: 'The bioavailable unbound male hormone that contributes to cystic acne, hirsutism, and follicular hair shedding when elevated in PCOS.',
    lifestyleGuidance: 'Spearmint tea twice daily (natural anti-androgen), flaxseed lignans to boost SHBG (Sex Hormone-Binding Globulin) and safely bind free testosterone.',
  },
];

export const LabReportsPage: React.FC = () => {
  const { labReports, addLabReport, addToast, setActiveWomensPage } = useNaari();
  const [activeTab, setActiveTab] = useState<'individual' | 'historical_matrix' | 'ocr_scanner'>('individual');
  const [selectedReportId, setSelectedReportId] = useState<string>(labReports[0]?.id || '');
  const [isUploading, setIsUploading] = useState(false);
  const [expandedBiomarker, setExpandedBiomarker] = useState<string | null>('Serum Ferritin (Iron Reserve)');
  const [scannerStage, setScannerStage] = useState<'idle' | 'scanning' | 'parsed'>('idle');

  const selectedReport = labReports.find(r => r.id === selectedReportId) || labReports[0];

  const handleSimulateUpload = (sampleType: 'hormone' | 'cbc_iron' | 'metabolic' = 'hormone') => {
    setIsUploading(true);
    setScannerStage('scanning');
    
    setTimeout(() => {
      let newMockReport: LabReport;
      if (sampleType === 'hormone') {
        newMockReport = {
          id: `lab_upload_${Date.now()}`,
          date: '2026-11-28',
          testName: 'Follow-Up Hormonal & Lipid Assessment',
          diagnosticLab: 'Apollo Diagnostics Smart Pathology',
          category: 'Hormonal Panel',
          overallStatus: 'optimal',
          physicianRemarks: 'Estradiol (82 pg/mL) demonstrates robust follicle recruitment. Lipid fractions and triglycerides are well within healthy cardio-protective limits.',
          filePdfSize: '1.7 MB',
          biomarkers: [
            {
              marker: '17β-Estradiol (E2)',
              value: '82.0',
              unit: 'pg/mL',
              refRange: '30.0 - 120.0',
              status: 'optimal',
              clinicalMeaning: 'Prime follicular maturation for healthy ovulation.',
            },
            {
              marker: 'Progesterone (Baseline)',
              value: '0.6',
              unit: 'ng/mL',
              refRange: '< 1.5 (Follicular)',
              status: 'normal',
              clinicalMeaning: 'Normal pre-ovulatory baseline before luteal climb.',
            },
            {
              marker: 'HDL Protective Cholesterol',
              value: '64.0',
              unit: 'mg/dL',
              refRange: '> 50.0',
              status: 'optimal',
              clinicalMeaning: 'Cardiovascular lipid shield is robust.',
            },
          ],
        };
      } else if (sampleType === 'cbc_iron') {
        newMockReport = {
          id: `lab_upload_${Date.now()}`,
          date: '2026-11-28',
          testName: 'Complete Hemogram & Bioavailable Iron',
          diagnosticLab: 'Dr. Lal PathLabs Advanced Diagnostics',
          category: 'Iron & Anemia',
          overallStatus: 'optimal',
          physicianRemarks: 'Hemoglobin at 13.6 g/dL with normal MCV/MCH. Iron reserve replenished into functional target zone (>40 ng/mL).',
          filePdfSize: '1.9 MB',
          biomarkers: [
            {
              marker: 'Serum Ferritin',
              value: '42.1',
              unit: 'ng/mL',
              refRange: '20.0 - 150.0 (Target > 40)',
              status: 'optimal',
              clinicalMeaning: 'Iron stores in cellular tissue completely normalized.',
            },
            {
              marker: 'Hemoglobin (Hb)',
              value: '13.6',
              unit: 'g/dL',
              refRange: '12.0 - 15.5',
              status: 'optimal',
              clinicalMeaning: 'High oxygen delivery capacity to pelvic vasculature.',
            },
            {
              marker: 'Transferrin Saturation',
              value: '33.2',
              unit: '%',
              refRange: '20.0 - 50.0',
              status: 'optimal',
              clinicalMeaning: 'Active circulating iron in balance.',
            },
          ],
        };
      } else {
        newMockReport = {
          id: `lab_upload_${Date.now()}`,
          date: '2026-11-28',
          testName: 'Endocrine Fasting Glucose & Insulin Screen',
          diagnosticLab: 'Metropolis Healthcare Metabolic Unit',
          category: 'Metabolic & Vit D',
          overallStatus: 'optimal',
          physicianRemarks: 'HOMA-IR score calculated at 1.4, confirming full remission of cellular insulin resistance.',
          filePdfSize: '1.4 MB',
          biomarkers: [
            {
              marker: 'Fasting Blood Sugar (FBS)',
              value: '84.0',
              unit: 'mg/dL',
              refRange: '70.0 - 99.0',
              status: 'optimal',
              clinicalMeaning: 'Ideal baseline glycemic homeostasis.',
            },
            {
              marker: 'Fasting Serum Insulin',
              value: '7.8',
              unit: 'µIU/mL',
              refRange: '< 25.0 (Optimal < 8.0)',
              status: 'optimal',
              clinicalMeaning: 'Low circulating insulin protects ovarian theca cells from hyper-androgen stimulation.',
            },
          ],
        };
      }

      addLabReport(newMockReport);
      setSelectedReportId(newMockReport.id);
      setIsUploading(false);
      setScannerStage('parsed');
      addToast('success', 'Biomarkers OCR Extracted', `Successfully parsed 100% of data from ${newMockReport.testName}`);
    }, 1200);
  };

  return (
    <div className="relative min-h-screen space-y-8 pb-16 bg-transparent">
      {/* Header Banner */}
      <div className="relative overflow-hidden rounded-3xl p-8 glass-lavender border border-white/80 shadow-[0_16px_40px_rgba(129,140,248,0.12)] bg-white/70 backdrop-blur-2xl">
        <div className="absolute -top-16 -right-16 w-64 h-64 bg-gradient-to-br from-purple-400/20 to-indigo-400/20 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-center gap-6">
            <div className="hidden lg:block shrink-0">
              <HolographicLabReport3D size={110} interactive={true} />
            </div>
            <div className="space-y-2">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-100/70 border border-purple-300 text-purple-900 text-[11px] font-bold uppercase tracking-wider">
                <FileSpreadsheet className="w-3.5 h-3.5 text-purple-700" />
                <span>Certified Pathology & Functional Diagnostics</span>
              </div>
              <h1 className="font-serif font-black text-3xl md:text-4xl text-slate-900 tracking-tight">
                Diagnostic Lab Reports & Parser
              </h1>
              <p className="text-sm text-slate-600 max-w-xl leading-relaxed">
                Automated OCR biomarker extraction, biological reference ranges, multi-month comparative matrix, and plain-language clinical explanations.
              </p>
            </div>
          </div>

          {/* View Mode Switcher */}
          <div className="flex p-1.5 bg-white/85 backdrop-blur-md rounded-2xl border border-purple-200/60 shadow-soft self-start md:self-auto overflow-x-auto no-scrollbar">
            <button
              onClick={() => setActiveTab('individual')}
              className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all shrink-0 ${
                activeTab === 'individual'
                  ? 'bg-gradient-to-r from-purple-600 to-pink-500 text-white shadow-md'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-purple-50/50'
              }`}
            >
              Individual Panels
            </button>
            <button
              onClick={() => setActiveTab('historical_matrix')}
              className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all shrink-0 flex items-center gap-1.5 ${
                activeTab === 'historical_matrix'
                  ? 'bg-gradient-to-r from-purple-600 to-pink-500 text-white shadow-md'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-purple-50/50'
              }`}
            >
              <BarChart3 className="w-3.5 h-3.5" />
              <span>Historical Matrix</span>
            </button>
            <button
              onClick={() => setActiveTab('ocr_scanner')}
              className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all shrink-0 flex items-center gap-1.5 ${
                activeTab === 'ocr_scanner'
                  ? 'bg-gradient-to-r from-purple-600 to-pink-500 text-white shadow-md'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-purple-50/50'
              }`}
            >
              <Scan className="w-3.5 h-3.5" />
              <span>AI OCR Scanner</span>
            </button>
          </div>
        </div>
      </div>

      {/* Tri-Tier Clinical Demarcation Notice */}
      <div className="p-4 rounded-2xl bg-indigo-50/80 border border-indigo-200/90 flex items-start gap-3 shadow-sm">
        <ShieldCheck className="w-5 h-5 text-indigo-700 shrink-0 mt-0.5" />
        <div className="text-xs text-indigo-950">
          <span className="font-black uppercase tracking-wider text-[11px] text-indigo-900 block mb-0.5">
            Tri-Tier Clinical Demarcation: Tier 2 — Objective Laboratory Findings
          </span>
          <p className="text-indigo-900 leading-relaxed">
            Data displayed represents certified pathology extractions (Apollo, Dr. Lal PathLabs, Metropolis). In the NAARI model, <strong>laboratory findings</strong> are strictly kept independent from <em>user-reported symptoms</em> and <em>doctor-confirmed diagnoses</em> to prevent diagnostic bias.
          </p>
        </div>
      </div>

      {/* TAB 1: INDIVIDUAL PANEL INSPECTION */}
      {activeTab === 'individual' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Reports Navigation (4 Cols) */}
          <div className="lg:col-span-4 space-y-3">
            <div className="flex items-center justify-between px-2">
              <p className="text-xs font-black text-slate-400 uppercase tracking-wider">
                Archived Panels ({labReports.length})
              </p>
              <button
                onClick={() => handleSimulateUpload('hormone')}
                disabled={isUploading}
                className="text-xs font-bold text-purple-700 hover:text-purple-800 flex items-center gap-1 transition"
              >
                <UploadCloud className="w-3.5 h-3.5" /> Quick Add
              </button>
            </div>

            {labReports.map(report => {
              const isSelected = report.id === selectedReportId;
              return (
                <div
                  key={report.id}
                  onClick={() => setSelectedReportId(report.id)}
                  className={`p-4 rounded-2xl border cursor-pointer transition-all duration-200 ${
                    isSelected
                      ? 'border-purple-500 bg-white shadow-soft-lg translate-x-1.5 ring-2 ring-purple-100'
                      : 'border-slate-200/80 bg-white/80 hover:border-purple-200 hover:bg-white'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-[10px] font-bold text-purple-700 bg-purple-50 px-2 py-0.5 rounded-full border border-purple-100">
                      {report.category}
                    </span>
                    <span className="text-[11px] text-slate-400 font-medium">{report.date}</span>
                  </div>
                  <h4 className="text-xs font-black text-slate-900 line-clamp-1">{report.testName}</h4>
                  <p className="text-[11px] text-slate-500 truncate mt-0.5">{report.diagnosticLab}</p>
                  <div className="flex items-center justify-between mt-2 pt-2 border-t border-slate-100 text-[10px]">
                    <span
                      className={`font-black uppercase tracking-wider ${
                        report.overallStatus === 'optimal'
                          ? 'text-emerald-700'
                          : report.overallStatus === 'attention'
                          ? 'text-amber-700'
                          : 'text-slate-700'
                      }`}
                    >
                      ● {report.overallStatus}
                    </span>
                    <span className="text-slate-400 font-mono">{report.filePdfSize}</span>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Biomarkers Table & Clinical Commentary (8 Cols) */}
          {selectedReport && (
            <div className="lg:col-span-8">
              <Card3DTilt>
                <div className="rounded-3xl glass-card p-7 border border-purple-200/50 shadow-soft-lg bg-white space-y-5">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-purple-100">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-[10px] font-extrabold text-purple-700 uppercase tracking-wider">
                          {selectedReport.diagnosticLab} • {selectedReport.date}
                        </span>
                        <span className="px-2 py-0.5 rounded-md bg-emerald-100 text-emerald-800 font-bold text-[9px] uppercase tracking-wider">
                          OCR Verified
                        </span>
                      </div>
                      <h3 className="font-serif font-black text-2xl text-slate-900">
                        {selectedReport.testName}
                      </h3>
                    </div>

                    <div className="flex items-center gap-2.5">
                      <button
                        onClick={() => addToast('info', 'Downloading PDF', `${selectedReport.testName}.pdf`)}
                        className="p-2.5 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 hover:text-purple-700 transition"
                        title="Download Raw Lab PDF"
                      >
                        <Download className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => setActiveWomensPage('doctor-connect')}
                        className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-pink-500 text-white text-xs font-bold shadow-soft hover:shadow-soft-lg transition flex items-center gap-2"
                      >
                        <Stethoscope className="w-4 h-4" />
                        <span>Discuss with Doctor</span>
                      </button>
                    </div>
                  </div>

                  {/* Doctor's Interpretation Card */}
                  <div className="p-4 rounded-2xl bg-purple-50/50 border border-purple-200/60 space-y-1">
                    <span className="text-[10px] font-extrabold text-purple-900 uppercase tracking-wider block">
                      Physician Laboratory Commentary & Interpretation
                    </span>
                    <p className="text-xs text-slate-700 leading-relaxed font-medium">
                      "{selectedReport.physicianRemarks}"
                    </p>
                  </div>

                  {/* Biomarker Table */}
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <h4 className="font-serif font-black text-base text-slate-900">
                        Extracted Biomarkers ({selectedReport.biomarkers.length} Markers)
                      </h4>
                      <span className="text-[11px] text-slate-400">
                        Certified quantitative range calibration
                      </span>
                    </div>

                    <div className="overflow-x-auto rounded-2xl border border-slate-200 shadow-sm">
                      <table className="w-full text-left text-xs">
                        <thead className="bg-slate-50 text-slate-500 text-[10px] uppercase font-bold border-b border-slate-200">
                          <tr>
                            <th className="p-3.5">Biomarker</th>
                            <th className="p-3.5">Result</th>
                            <th className="p-3.5">Reference Range</th>
                            <th className="p-3.5">Status</th>
                            <th className="p-3.5">Clinical Meaning</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 text-slate-700 bg-white">
                          {selectedReport.biomarkers.map((bio, idx) => (
                            <tr key={idx} className="hover:bg-purple-50/30 transition-colors">
                              <td className="p-3.5 font-bold text-slate-900 whitespace-nowrap">
                                {bio.marker}
                              </td>
                              <td className="p-3.5 font-mono font-black text-slate-900 whitespace-nowrap">
                                {bio.value} <span className="text-[10px] text-slate-500 font-sans">{bio.unit}</span>
                              </td>
                              <td className="p-3.5 text-[11px] text-slate-500 whitespace-nowrap">
                                {bio.refRange}
                              </td>
                              <td className="p-3.5 whitespace-nowrap">
                                <span
                                  className={`text-[10px] font-extrabold px-2.5 py-0.5 rounded-full ${
                                    bio.status === 'optimal'
                                      ? 'bg-emerald-100 text-emerald-800'
                                      : bio.status === 'attention'
                                      ? 'bg-amber-100 text-amber-800'
                                      : 'bg-slate-100 text-slate-700'
                                  }`}
                                >
                                  {bio.status.toUpperCase()}
                                </span>
                              </td>
                              <td className="p-3.5 text-[11px] text-slate-600 max-w-xs leading-relaxed">
                                {bio.clinicalMeaning}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              </Card3DTilt>
            </div>
          )}
        </div>
      )}

      {/* TAB 2: HISTORICAL MULTI-MONTH BIOMARKER COMPARISON MATRIX */}
      {activeTab === 'historical_matrix' && (
        <Card3DTilt>
          <div className="p-7 rounded-3xl glass-card bg-white border border-purple-200/50 shadow-soft-xl space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h3 className="font-serif font-black text-xl text-slate-900">
                  4-Month Longitudinal Biomarker Matrix (Aug – Nov 2026)
                </h3>
                <p className="text-xs text-slate-500">
                  Comparing identical physiological markers across 4 sequential cycle windows to visualize therapeutic response and baseline stability.
                </p>
              </div>

              <div className="flex items-center gap-3 text-xs bg-slate-50 p-2 rounded-2xl border border-slate-200">
                <span className="flex items-center gap-1.5 text-emerald-700 font-bold">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 inline-block"></span> Optimal Target
                </span>
                <span className="flex items-center gap-1.5 text-slate-600 font-medium">
                  <span className="w-2.5 h-2.5 rounded-full bg-slate-300 inline-block"></span> Normal Range
                </span>
                <span className="flex items-center gap-1.5 text-amber-700 font-bold">
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-500 inline-block"></span> Needs Attention
                </span>
              </div>
            </div>

            {/* Matrix Table */}
            <div className="overflow-x-auto rounded-2xl border border-slate-200 shadow-sm">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-slate-500 text-[10px] uppercase font-bold border-b border-slate-200">
                  <tr>
                    <th className="p-3.5">Biomarker & System</th>
                    <th className="p-3.5 text-center">Aug 2026</th>
                    <th className="p-3.5 text-center">Sep 2026</th>
                    <th className="p-3.5 text-center">Oct 2026</th>
                    <th className="p-3.5 text-center">Nov 2026 (Latest)</th>
                    <th className="p-3.5 text-center">Net Progress</th>
                    <th className="p-3.5 text-center">Details</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-800 bg-white">
                  {HISTORICAL_BIOMARKERS.map((item, idx) => {
                    const isExpanded = expandedBiomarker === item.marker;
                    return (
                      <React.Fragment key={idx}>
                        <tr
                          onClick={() => setExpandedBiomarker(isExpanded ? null : item.marker)}
                          className={`cursor-pointer transition-colors ${
                            isExpanded ? 'bg-purple-50/50' : 'hover:bg-slate-50/70'
                          }`}
                        >
                          <td className="p-3.5">
                            <p className="font-bold text-slate-900">{item.marker}</p>
                            <span className="text-[10px] text-slate-400 font-medium">
                              {item.category} • Ref: {item.clinicalRef}
                            </span>
                          </td>

                          {/* Aug */}
                          <td className="p-3.5 text-center">
                            <span
                              className={`inline-block px-2.5 py-1 rounded-lg font-mono font-bold text-xs ${
                                item.aug2026.status === 'optimal'
                                  ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                                  : item.aug2026.status === 'attention'
                                  ? 'bg-amber-50 text-amber-800 border border-amber-200'
                                  : 'bg-slate-100 text-slate-700'
                              }`}
                            >
                              {item.aug2026.val}
                            </span>
                          </td>

                          {/* Sep */}
                          <td className="p-3.5 text-center">
                            <span
                              className={`inline-block px-2.5 py-1 rounded-lg font-mono font-bold text-xs ${
                                item.sep2026.status === 'optimal'
                                  ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                                  : item.sep2026.status === 'attention'
                                  ? 'bg-amber-50 text-amber-800 border border-amber-200'
                                  : 'bg-slate-100 text-slate-700'
                              }`}
                            >
                              {item.sep2026.val}
                            </span>
                          </td>

                          {/* Oct */}
                          <td className="p-3.5 text-center">
                            <span
                              className={`inline-block px-2.5 py-1 rounded-lg font-mono font-bold text-xs ${
                                item.oct2026.status === 'optimal'
                                  ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                                  : item.oct2026.status === 'attention'
                                  ? 'bg-amber-50 text-amber-800 border border-amber-200'
                                  : 'bg-slate-100 text-slate-700'
                              }`}
                            >
                              {item.oct2026.val}
                            </span>
                          </td>

                          {/* Nov */}
                          <td className="p-3.5 text-center">
                            <span
                              className={`inline-block px-2.5 py-1 rounded-lg font-mono font-black text-xs shadow-sm ${
                                item.nov2026.status === 'optimal'
                                  ? 'bg-emerald-100 text-emerald-950 border border-emerald-300'
                                  : item.nov2026.status === 'attention'
                                  ? 'bg-amber-100 text-amber-950 border border-amber-300'
                                  : 'bg-slate-200 text-slate-800'
                              }`}
                            >
                              {item.nov2026.val} {item.unit !== 'Ratio' && item.unit}
                            </span>
                          </td>

                          {/* Net Progress */}
                          <td className="p-3.5 text-center whitespace-nowrap">
                            <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
                              <ArrowUpRight className="w-3 h-3" />
                              {item.deltaText}
                            </span>
                          </td>

                          {/* Toggle */}
                          <td className="p-3.5 text-center">
                            <span className="text-[11px] font-bold text-purple-700 hover:underline">
                              {isExpanded ? 'Hide' : 'Explain'}
                            </span>
                          </td>
                        </tr>

                        {/* Expanded Explanation Row */}
                        {isExpanded && (
                          <tr className="bg-purple-50/30">
                            <td colSpan={7} className="p-5 border-y border-purple-100">
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                                <div className="space-y-2 p-4 rounded-2xl bg-white border border-slate-200 shadow-sm">
                                  <div className="flex items-center gap-1.5 text-slate-900 font-bold">
                                    <Info className="w-4 h-4 text-purple-600" />
                                    <span>Biological Significance</span>
                                  </div>
                                  <p className="text-slate-600 leading-relaxed">
                                    {item.plainExplanation}
                                  </p>
                                  <div className="pt-2 text-[11px] text-slate-500 font-semibold">
                                    <strong>Optimal Clinical Target:</strong> {item.optimalRange}
                                  </div>
                                </div>

                                <div className="space-y-2 p-4 rounded-2xl bg-emerald-50/80 border border-emerald-200 shadow-sm">
                                  <div className="flex items-center gap-1.5 text-emerald-950 font-bold">
                                    <Sparkles className="w-4 h-4 text-emerald-600" />
                                    <span>Evidence-Based Nutrition & Lifestyle Protocol</span>
                                  </div>
                                  <p className="text-emerald-900 leading-relaxed">
                                    {item.lifestyleGuidance}
                                  </p>
                                  <div className="pt-1 text-[10px] text-emerald-700 font-bold">
                                    Non-prescriptive guidance. Coordinate adjustments with Dr. Priya Sengupta.
                                  </div>
                                </div>
                              </div>
                            </td>
                          </tr>
                        )}
                      </React.Fragment>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </Card3DTilt>
      )}

      {/* TAB 3: AI OCR DIAGNOSTIC REPORT SCANNER */}
      {activeTab === 'ocr_scanner' && (
        <Card3DTilt>
          <div className="p-8 rounded-3xl glass-card bg-white border border-purple-200/50 shadow-soft-xl space-y-6">
            <div className="max-w-2xl mx-auto text-center space-y-3 mb-6">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-purple-600 to-pink-500 text-white flex items-center justify-center mx-auto shadow-lg shadow-purple-200">
                <Scan className="w-7 h-7" />
              </div>
              <h3 className="font-serif font-black text-2xl text-slate-900">
                Optical Character Recognition (OCR) Pathology Parser
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Upload scanned diagnostic PDFs or camera snaps. NAARI's clinical OCR parser securely extracts biomarker names, numerical units, biological reference ranges, and flags abnormal values automatically.
              </p>
            </div>

            {/* Upload / Scanner Dropzone */}
            <div className="max-w-xl mx-auto p-8 rounded-3xl border-2 border-dashed border-purple-300 bg-purple-50/30 text-center space-y-4">
              <UploadCloud className="w-12 h-12 text-purple-400 mx-auto animate-bounce" />
              <div>
                <p className="text-sm font-bold text-slate-800">
                  Drag and drop your pathology PDF here, or select a sample report
                </p>
                <p className="text-xs text-slate-400 mt-1">
                  Supports PDF, JPEG, PNG from Apollo, Dr. Lal PathLabs, Metropolis, SRL, Max
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
                <button
                  onClick={() => handleSimulateUpload('hormone')}
                  disabled={isUploading}
                  className="px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-slate-700 text-xs font-bold hover:border-purple-400 hover:text-purple-700 transition shadow-sm"
                >
                  Load Sample: Hormone Panel (Apollo)
                </button>
                <button
                  onClick={() => handleSimulateUpload('cbc_iron')}
                  disabled={isUploading}
                  className="px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-slate-700 text-xs font-bold hover:border-purple-400 hover:text-purple-700 transition shadow-sm"
                >
                  Load Sample: Iron & Ferritin (Lal PathLabs)
                </button>
                <button
                  onClick={() => handleSimulateUpload('metabolic')}
                  disabled={isUploading}
                  className="px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-slate-700 text-xs font-bold hover:border-purple-400 hover:text-purple-700 transition shadow-sm"
                >
                  Load Sample: Fasting Insulin (Metropolis)
                </button>
              </div>

              {isUploading && (
                <div className="pt-4 space-y-2">
                  <div className="flex items-center justify-center gap-2 text-xs font-bold text-purple-700">
                    <Sparkles className="w-4 h-4 animate-spin text-purple-600" />
                    <span>Executing OCR extraction & biomarker validation (99.4% confidence)...</span>
                  </div>
                  <div className="w-48 h-2 bg-slate-200 rounded-full mx-auto overflow-hidden">
                    <div className="w-full h-full bg-gradient-to-r from-purple-600 to-pink-500 animate-pulse"></div>
                  </div>
                </div>
              )}

              {scannerStage === 'parsed' && !isUploading && (
                <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs flex items-center justify-center gap-2 font-bold shadow-sm">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>Report extracted and stored under Objective Laboratory Findings.</span>
                </div>
              )}
            </div>

            {/* OCR Privacy & Compliance Guarantee */}
            <div className="mt-8 pt-6 border-t border-slate-100 max-w-xl mx-auto flex items-center justify-between text-slate-400 text-xs">
              <span className="flex items-center gap-1.5 font-medium">
                <ShieldCheck className="w-4 h-4 text-slate-500" /> On-Device De-identification Active
              </span>
              <span className="font-medium">ISO 27001 & HIPAA Compliant Protocol</span>
            </div>
          </div>
        </Card3DTilt>
      )}
    </div>
  );
};
