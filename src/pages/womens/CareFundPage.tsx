import React, { useState } from 'react';
import { useNaari } from '../../context/NaariContext';
import { Card3DTilt } from '../../components/Card3DTilt';
import { BeneficiaryApplication, RuralDistributionBatch } from '../../types';
import {
  HeartHandshake,
  Heart,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  Building,
  Clock,
  Sparkles,
  Download,
  Upload,
  ArrowUpRight,
  FileText,
  Lock,
  Printer,
  QrCode,
  RotateCcw,
  Send,
  Eye,
  X,
  ChevronRight,
  Plus,
  Search,
  Filter,
  Calendar,
  DollarSign,
  Users,
  Truck,
  FileCheck,
  CreditCard,
  Smartphone,
  ExternalLink,
  Coins
} from 'lucide-react';

export const CareFundPage: React.FC = () => {
  const {
    careFundDonations,
    makeDonation,
    beneficiaryApplications,
    submitBeneficiaryApplication,
    appealBeneficiaryApplication,
    reviewBeneficiaryApplication,
    disburseHospitalPayment,
    ruralDistributions,
    addRuralDistributionBatch,
    updateRuralDistributionStatus,
    careFundAuditLogs,
    careFundStats,
    realtimePulse,
    isRealtimeConnected,
    simulateExternalDonationWebhook,
    addToast
  } = useNaari();

  const fundingGoal = 250000;
  const progressPercentage = Math.min(100, Math.round((careFundStats.totalDonationsRaised / fundingGoal) * 100));

  const [activeTab, setActiveTab] = useState<'donate' | 'apply' | 'rural' | 'transparency' | 'admin'>('donate');

  // Donation State
  const [donationFrequency, setDonationFrequency] = useState<'one_time' | 'monthly'>('one_time');
  const [selectedAmount, setSelectedAmount] = useState<number>(1500);
  const [customAmount, setCustomAmount] = useState<string>('');
  const [selectedCause, setSelectedCause] = useState<'healthcare_assistance' | 'menstrual_dignity' | 'general_pool'>('healthcare_assistance');
  const [donorName, setDonorName] = useState<string>('Priya Sharma');
  const [donorEmail, setDonorEmail] = useState<string>('priya.sharma@example.com');
  const [panNumber, setPanNumber] = useState<string>('ABCDE1234F');
  const [isAnonymous, setIsAnonymous] = useState<boolean>(false);
  const [paymentMethod, setPaymentMethod] = useState<'UPI' | 'Card' | 'NetBanking'>('UPI');
  const [isReceiptModalOpen, setIsReceiptModalOpen] = useState<boolean>(false);
  const [latestReceipt, setLatestReceipt] = useState<any>(null);

  // Beneficiary Application State
  const [appFullName, setAppFullName] = useState<string>('');
  const [appAge, setAppAge] = useState<number>(30);
  const [appLocation, setAppLocation] = useState<string>('Mysuru, Karnataka');
  const [appCategory, setAppCategory] = useState<BeneficiaryApplication['conditionCategory']>('gynaecological_surgery');
  const [appSummary, setAppSummary] = useState<string>('');
  const [appRequestedAmount, setAppRequestedAmount] = useState<number>(25000);
  const [hospitalName, setHospitalName] = useState<string>('Apollo Cradle Specialty Hospital');
  const [hospitalDept, setHospitalDept] = useState<string>('Department of Gynaecology & Minimally Invasive Surgery');
  const [treatingDoctor, setTreatingDoctor] = useState<string>('Dr. Preethi R, MD');
  const [accountNumber, setAccountNumber] = useState<string>('91802003849102');
  const [ifscCode, setIfscCode] = useState<string>('HDFC0001824');
  const [consentSigned, setConsentSigned] = useState<boolean>(false);
  const [uploadedDocs, setUploadedDocs] = useState<BeneficiaryApplication['documents']>([
    {
      id: 'doc_init_1',
      documentType: 'hospital_cost_estimate',
      documentName: 'Hospital_Proforma_Estimate_Signed.pdf',
      uploadedAt: '2026-11-28',
      verified: true
    }
  ]);
  const [viewAppModal, setViewAppModal] = useState<BeneficiaryApplication | null>(null);

  // Appeal Modal State
  const [appealAppId, setAppealAppId] = useState<string | null>(null);
  const [appealReasonText, setAppealReasonText] = useState<string>('');

  // Admin Review State
  const [reviewAppModal, setReviewAppModal] = useState<BeneficiaryApplication | null>(null);
  const [reviewDecision, setReviewDecision] = useState<'approved' | 'rejected' | 'under_review'>('approved');
  const [reviewApprovedAmt, setReviewApprovedAmt] = useState<number>(20000);
  const [reviewNotes, setReviewNotes] = useState<string>('Clinical indication and cost estimate verified against CGHS tariff norms.');

  // Hospital Disbursement Modal State
  const [disburseModalApp, setDisburseModalApp] = useState<BeneficiaryApplication | null>(null);
  const [disbursementTxRef, setDisbursementTxRef] = useState<string>('');

  // Rural Camp Request Modal State
  const [isRuralCampModalOpen, setIsRuralCampModalOpen] = useState<boolean>(false);
  const [ruralPartnerOrg, setRuralPartnerOrg] = useState<string>('Janani Rural Health Trust');
  const [ruralPoc, setRuralPoc] = useState<string>('Anandi Bai (Community Coordinator)');
  const [ruralDistrict, setRuralDistrict] = useState<string>('Mandya');
  const [ruralState, setRuralState] = useState<string>('Karnataka');
  const [ruralKitsCount, setRuralKitsCount] = useState<number>(500);
  const [ruralKitType, setRuralKitType] = useState<RuralDistributionBatch['kitType']>('Jan Aushadhi Suvidha Biodegradable Multipack');

  // Handle Donation Submission
  const handleDonate = (e: React.FormEvent) => {
    e.preventDefault();
    const finalAmount = customAmount ? parseFloat(customAmount) : selectedAmount;
    if (isNaN(finalAmount) || finalAmount < 100) {
      addToast('warning', 'Invalid Amount', 'Minimum contribution amount is ₹100.');
      return;
    }

    const donation = makeDonation({
      donorName,
      isAnonymous,
      email: donorEmail,
      amount: finalAmount,
      frequency: donationFrequency,
      cause: selectedCause,
      paymentMethod,
      panNumber: panNumber ? panNumber.toUpperCase() : undefined
    });

    setLatestReceipt(donation);
    setIsReceiptModalOpen(true);
  };

  // Handle Beneficiary Application Submit
  const handleApplicationSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!consentSigned) {
      addToast('warning', 'Consent Required', 'Please acknowledge the clinical consent declaration.');
      return;
    }
    if (!appFullName.trim() || !appSummary.trim()) {
      addToast('warning', 'Missing Details', 'Please complete patient name and medical requirement details.');
      return;
    }

    const initials = appFullName
      .split(' ')
      .map(part => part[0]?.toUpperCase() + '.')
      .join(' ');

    const newApp = submitBeneficiaryApplication({
      applicantFullName: appFullName,
      applicantInitials: initials,
      age: appAge,
      location: appLocation,
      conditionCategory: appCategory,
      medicalRequirementSummary: appSummary,
      requestedAmount: appRequestedAmount,
      hospitalDetails: {
        hospitalName,
        department: hospitalDept,
        treatingDoctor,
        accountNumber,
        ifscCode,
        verifiedDirectAccount: true
      },
      documents: uploadedDocs,
      consentSigned: true
    });

    // Reset Form
    setAppFullName('');
    setAppSummary('');
    setConsentSigned(false);
    setViewAppModal(newApp);
  };

  // Handle Appeal Submit
  const handleAppealSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!appealAppId || !appealReasonText.trim()) return;
    appealBeneficiaryApplication(appealAppId, appealReasonText);
    setAppealAppId(null);
    setAppealReasonText('');
  };

  // Handle Admin Review Submit
  const handleReviewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewAppModal) return;
    reviewBeneficiaryApplication(
      reviewAppModal.id,
      reviewDecision,
      reviewNotes,
      reviewDecision === 'approved' ? reviewApprovedAmt : undefined
    );
    setReviewAppModal(null);
  };

  // Handle Hospital Direct Disbursement Submit
  const handleDisbursementSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!disburseModalApp) return;
    const tx = disbursementTxRef.trim() || `RTGS-HDFC-${Date.now().toString().slice(-8)}`;
    const success = disburseHospitalPayment(disburseModalApp.id, tx);
    if (success) {
      setDisburseModalApp(null);
      setDisbursementTxRef('');
    }
  };

  // Handle Rural Camp Scheduling Submit
  const handleRuralCampSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const unitCost = ruralKitType.includes('Suvidha') ? 35 : ruralKitType.includes('Goonj') ? 120 : 75;
    addRuralDistributionBatch({
      partnerOrg: ruralPartnerOrg,
      partnerPoc: ruralPoc,
      locationDistrict: ruralDistrict,
      state: ruralState,
      kitsCount: ruralKitsCount,
      kitType: ruralKitType,
      unitCost,
      totalCost: ruralKitsCount * unitCost,
      scheduledDate: new Date().toISOString().split('T')[0],
      communitiesReached: Math.ceil(ruralKitsCount / 75),
      verificationNotes: `Direct batch allocation to ${ruralPartnerOrg} for distribution across community healthcare sub-centres.`
    });
    setIsRuralCampModalOpen(false);
  };

  return (
    <div className="space-y-8 pb-16">
      {/* Hero Banner Header */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-purple-900/90 via-purple-950 to-pink-950 p-8 sm:p-10 text-white shadow-xl border border-purple-400/20">
        <div className="absolute top-0 right-0 -mt-10 -mr-10 w-96 h-96 bg-pink-500/15 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-1/4 -mb-10 w-80 h-80 bg-purple-500/20 rounded-full blur-2xl pointer-events-none" />

        <div className="relative z-10 max-w-3xl space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-xs font-semibold tracking-wide text-pink-200">
            <Sparkles className="w-4 h-4 text-pink-300 animate-spin-very-slow" />
            <span>Naari Foundation • Direct-to-Hospital Healthcare Assistance</span>
          </div>

          <h1 className="text-3xl sm:text-4xl md:text-5xl font-serif font-bold tracking-tight text-white">
            Naari Care Fund
          </h1>

          <p className="text-lg sm:text-xl text-purple-200 font-serif italic">
            "Your contribution can make someone's healthcare accessible."
          </p>

          <p className="text-sm sm:text-base text-purple-100/90 leading-relaxed max-w-2xl">
            A transparent clinical assistance and menstrual dignity fund. 100% of medical grant funds are transferred directly to verified hospital accounts to sponsor inpatient surgeries, critical diagnostic workups, and anaemia infusions for women who cannot afford care.
          </p>

          <div className="flex flex-wrap items-center gap-4 pt-2 text-xs font-medium text-pink-200">
            <span className="flex items-center gap-1.5 bg-white/10 px-3 py-1 rounded-full border border-white/10">
              <ShieldCheck className="w-4 h-4 text-emerald-400" /> 100% Direct Hospital Settlements
            </span>
            <span className="flex items-center gap-1.5 bg-white/10 px-3 py-1 rounded-full border border-white/10">
              <CheckCircle2 className="w-4 h-4 text-amber-300" /> Section 80G Tax Deductible (50%)
            </span>
            <span className="flex items-center gap-1.5 bg-white/10 px-3 py-1 rounded-full border border-white/10">
              <Lock className="w-4 h-4 text-purple-300" /> Cryptographic Ledger Audit
            </span>
          </div>
        </div>
      </div>

      {/* Live Real-Time Activity & Monthly Funding Goal Bar */}
      <Card3DTilt>
        <div className="glass-card rounded-3xl bg-white/90 border border-purple-200/80 p-6 shadow-sm space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <span className="relative flex h-3 w-3">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500"></span>
              </span>
              <div>
                <span className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                  <span>Live Real-Time Gateway Sync</span>
                  <span className="text-[10px] text-emerald-800 bg-emerald-100 font-mono px-2 py-0.2 rounded-full font-bold">
                    Zero-Latency WebSocket / EventBus
                  </span>
                </span>
                <p className="text-[11px] text-slate-500">
                  Last verified database heartbeat: <strong className="text-purple-900 font-mono">{realtimePulse}</strong>
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  simulateExternalDonationWebhook(2500, 'Kavita Menon (Razorpay Live)', 'healthcare_assistance');
                }}
                className="text-[11px] px-3.5 py-1.5 rounded-xl bg-purple-50 hover:bg-purple-100 text-purple-800 font-bold border border-purple-200 transition flex items-center gap-1.5"
                title="Simulate live verified gateway webhook callback to test real-time update"
              >
                <Sparkles className="w-3.5 h-3.5 text-pink-600" />
                <span>Simulate Gateway Event (+₹2,500)</span>
              </button>

              <span className="text-[10px] bg-slate-100 text-slate-600 px-2.5 py-1 rounded-xl font-medium hidden md:inline-block">
                🛡️ Idempotent: 0 Duplicates
              </span>
            </div>
          </div>

          {/* Goal Progress Bar */}
          <div className="space-y-2 pt-1">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between text-xs gap-1">
              <div>
                <span className="text-slate-500 font-medium">Monthly Surgical & Dignity Target: </span>
                <strong className="text-slate-900 font-serif font-black text-sm">₹{fundingGoal.toLocaleString('en-IN')}</strong>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-purple-800 font-bold">
                  ₹{careFundStats.totalDonationsRaised.toLocaleString('en-IN')} raised
                </span>
                <span className="text-[11px] font-black text-pink-700 bg-pink-100 px-2 py-0.5 rounded-full">
                  {progressPercentage}% Funded
                </span>
              </div>
            </div>

            {/* Glowing Animated Bar */}
            <div className="w-full h-3.5 bg-purple-100 rounded-full overflow-hidden p-0.5 border border-purple-200 shadow-inner">
              <div
                className="h-full rounded-full bg-gradient-to-r from-purple-600 via-pink-500 to-rose-500 transition-all duration-700 ease-out relative shadow-sm"
                style={{ width: `${progressPercentage}%` }}
              >
                <div className="absolute inset-0 bg-white/20 animate-pulse rounded-full" />
              </div>
            </div>

            {/* Live Utilization Breakdown */}
            <div className="flex flex-wrap items-center justify-between text-[11px] text-slate-600 pt-1">
              <span className="flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-pink-500"></span>
                <span>Hospital Surgery Grants: <strong>₹{careFundStats.healthcareAssistanceDisbursed.toLocaleString('en-IN')}</strong></span>
              </span>
              <span className="flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-amber-500"></span>
                <span>Rural Hygiene Supplies: <strong>₹{careFundStats.menstrualDignityDisbursed.toLocaleString('en-IN')}</strong></span>
              </span>
              <span className="flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                <span>Remaining Fund Balance: <strong className="text-emerald-800">₹{careFundStats.availableBalance.toLocaleString('en-IN')}</strong></span>
              </span>
            </div>
          </div>
        </div>
      </Card3DTilt>

      {/* Live Impact Dynamic Metric Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 sm:gap-4">
        <Card3DTilt className="col-span-1 rounded-2xl glass-card bg-white/80 border border-purple-200/60 p-4 shadow-sm hover:shadow-md transition">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-purple-100 text-purple-700">
              <Coins className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs text-slate-500 font-medium">Total Raised</p>
              <p className="text-lg sm:text-xl font-bold text-slate-800">
                ₹{careFundStats.totalDonationsRaised.toLocaleString('en-IN')}
              </p>
            </div>
          </div>
        </Card3DTilt>

        <Card3DTilt className="col-span-1 rounded-2xl glass-card bg-white/80 border border-pink-200/60 p-4 shadow-sm hover:shadow-md transition">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-pink-100 text-pink-700">
              <Building className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs text-slate-500 font-medium">Hospital Disbursed</p>
              <p className="text-lg sm:text-xl font-bold text-pink-700">
                ₹{careFundStats.healthcareAssistanceDisbursed.toLocaleString('en-IN')}
              </p>
            </div>
          </div>
        </Card3DTilt>

        <Card3DTilt className="col-span-1 rounded-2xl glass-card bg-white/80 border border-amber-200/60 p-4 shadow-sm hover:shadow-md transition">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-amber-100 text-amber-800">
              <Truck className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs text-slate-500 font-medium">Hygiene Kits Distributed</p>
              <p className="text-lg sm:text-xl font-bold text-amber-800">
                {careFundStats.hygieneKitsDistributedCount.toLocaleString('en-IN')}
              </p>
            </div>
          </div>
        </Card3DTilt>

        <Card3DTilt className="col-span-1 rounded-2xl glass-card bg-white/80 border border-rose-200/60 p-4 shadow-sm hover:shadow-md transition">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-rose-100 text-rose-700">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs text-slate-500 font-medium">Patients Supported</p>
              <p className="text-lg sm:text-xl font-bold text-slate-800">
                {careFundStats.beneficiariesSupportedCount} Women
              </p>
            </div>
          </div>
        </Card3DTilt>

        <Card3DTilt className="col-span-2 lg:col-span-1 rounded-2xl glass-card bg-gradient-to-br from-emerald-500/10 to-teal-500/10 border border-emerald-200 p-4 shadow-sm hover:shadow-md transition">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-emerald-100 text-emerald-800">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs text-emerald-700 font-medium">Available Balance</p>
              <p className="text-lg sm:text-xl font-bold text-emerald-900">
                ₹{careFundStats.availableBalance.toLocaleString('en-IN')}
              </p>
            </div>
          </div>
        </Card3DTilt>
      </div>

      {/* Tabs Navigation Bar */}
      <div className="flex flex-wrap items-center gap-2 p-1.5 rounded-2xl bg-white/70 backdrop-blur-xl border border-purple-200/50 shadow-sm">
        <button
          onClick={() => setActiveTab('donate')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
            activeTab === 'donate'
              ? 'bg-gradient-to-r from-purple-600 to-pink-500 text-white shadow-md'
              : 'text-slate-600 hover:text-slate-900 hover:bg-purple-50/50'
          }`}
        >
          <Heart className="w-4 h-4" />
          <span>Donate & Support</span>
        </button>

        <button
          onClick={() => setActiveTab('apply')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
            activeTab === 'apply'
              ? 'bg-gradient-to-r from-purple-600 to-pink-500 text-white shadow-md'
              : 'text-slate-600 hover:text-slate-900 hover:bg-purple-50/50'
          }`}
        >
          <FileText className="w-4 h-4" />
          <span>Patient Assistance Portal</span>
          <span className="text-[10px] bg-purple-100 text-purple-800 px-1.5 py-0.5 rounded-full font-bold">
            {beneficiaryApplications.length}
          </span>
        </button>

        <button
          onClick={() => setActiveTab('rural')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
            activeTab === 'rural'
              ? 'bg-gradient-to-r from-purple-600 to-pink-500 text-white shadow-md'
              : 'text-slate-600 hover:text-slate-900 hover:bg-purple-50/50'
          }`}
        >
          <Truck className="w-4 h-4" />
          <span>Rural Menstrual Hub</span>
          <span className="text-[10px] bg-pink-100 text-pink-800 px-1.5 py-0.5 rounded-full font-bold">
            {ruralDistributions.length} Batches
          </span>
        </button>

        <button
          onClick={() => setActiveTab('transparency')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
            activeTab === 'transparency'
              ? 'bg-gradient-to-r from-purple-600 to-pink-500 text-white shadow-md'
              : 'text-slate-600 hover:text-slate-900 hover:bg-purple-50/50'
          }`}
        >
          <ShieldCheck className="w-4 h-4" />
          <span>Transparency & Ledger</span>
        </button>

        <button
          onClick={() => setActiveTab('admin')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-all ml-auto ${
            activeTab === 'admin'
              ? 'bg-slate-900 text-white shadow-md'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
          }`}
        >
          <Lock className="w-3.5 h-3.5 text-pink-400" />
          <span>Admin Panel</span>
        </button>
      </div>

      {/* TAB 1: DONATE & SUPPORT */}
      {activeTab === 'donate' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Donation Form Card */}
          <div className="lg:col-span-7 glass-card rounded-3xl bg-white/85 border border-purple-200/60 p-6 sm:p-8 shadow-sm space-y-6">
            <div>
              <h2 className="text-2xl font-serif font-bold text-slate-800">
                Support Healthcare for a Woman in Need
              </h2>
              <p className="text-sm text-slate-500 mt-1">
                Choose a contribution tier or enter a custom amount. 100% of healthcare donations are paid directly to verified hospitals.
              </p>
            </div>

            {/* One-time vs Monthly Toggle */}
            <div className="flex p-1 bg-purple-50/70 rounded-2xl border border-purple-200/40 w-fit">
              <button
                type="button"
                onClick={() => setDonationFrequency('one_time')}
                className={`px-5 py-2 rounded-xl text-xs font-bold transition ${
                  donationFrequency === 'one_time'
                    ? 'bg-white text-purple-900 shadow-sm'
                    : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                One-Time Contribution
              </button>
              <button
                type="button"
                onClick={() => setDonationFrequency('monthly')}
                className={`px-5 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 ${
                  donationFrequency === 'monthly'
                    ? 'bg-white text-purple-900 shadow-sm'
                    : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                <span>Monthly Patron</span>
                <span className="text-[10px] px-1.5 py-0.2 bg-pink-100 text-pink-700 rounded-full font-bold">
                  2x Impact
                </span>
              </button>
            </div>

            {/* Suggested Impact Tiers */}
            <div className="space-y-3">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Select Impact Tier
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div
                  onClick={() => {
                    setSelectedAmount(500);
                    setCustomAmount('');
                  }}
                  className={`cursor-pointer p-4 rounded-2xl border transition-all ${
                    selectedAmount === 500 && !customAmount
                      ? 'border-purple-500 bg-purple-50/60 shadow-sm ring-2 ring-purple-200'
                      : 'border-slate-200/80 bg-white/60 hover:border-purple-300'
                  }`}
                >
                  <div className="flex justify-between items-center mb-1">
                    <span className="text-xl font-bold text-slate-900">₹500</span>
                    <span className="text-[11px] font-bold text-purple-700 bg-purple-100 px-2 py-0.5 rounded-full">
                      School Kit
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 leading-snug">
                    Sponsors 1 adolescent girl with a 1-year biodegradable sanitary pad kit + hygiene education guide.
                  </p>
                </div>

                <div
                  onClick={() => {
                    setSelectedAmount(1500);
                    setCustomAmount('');
                  }}
                  className={`cursor-pointer p-4 rounded-2xl border transition-all ${
                    selectedAmount === 1500 && !customAmount
                      ? 'border-purple-500 bg-purple-50/60 shadow-sm ring-2 ring-purple-200'
                      : 'border-slate-200/80 bg-white/60 hover:border-purple-300'
                  }`}
                >
                  <div className="flex justify-between items-center mb-1">
                    <span className="text-xl font-bold text-slate-900">₹1,500</span>
                    <span className="text-[11px] font-bold text-pink-700 bg-pink-100 px-2 py-0.5 rounded-full">
                      Diagnostic Panel
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 leading-snug">
                    Covers 1 comprehensive PCOS & Anaemia lab investigation (Hb, Ferritin, Thyroid, Ultrasound) for an underprivileged woman.
                  </p>
                </div>

                <div
                  onClick={() => {
                    setSelectedAmount(5000);
                    setCustomAmount('');
                  }}
                  className={`cursor-pointer p-4 rounded-2xl border transition-all ${
                    selectedAmount === 5000 && !customAmount
                      ? 'border-purple-500 bg-purple-50/60 shadow-sm ring-2 ring-purple-200'
                      : 'border-slate-200/80 bg-white/60 hover:border-purple-300'
                  }`}
                >
                  <div className="flex justify-between items-center mb-1">
                    <span className="text-xl font-bold text-slate-900">₹5,000</span>
                    <span className="text-[11px] font-bold text-amber-800 bg-amber-100 px-2 py-0.5 rounded-full">
                      IV Infusion & Care
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 leading-snug">
                    Subsidises emergency IV Ferric Carboxymaltose infusions for acute menorrhagic anaemia.
                  </p>
                </div>

                <div
                  onClick={() => {
                    setSelectedAmount(10000);
                    setCustomAmount('');
                  }}
                  className={`cursor-pointer p-4 rounded-2xl border transition-all ${
                    selectedAmount === 10000 && !customAmount
                      ? 'border-purple-500 bg-purple-50/60 shadow-sm ring-2 ring-purple-200'
                      : 'border-slate-200/80 bg-white/60 hover:border-purple-300'
                  }`}
                >
                  <div className="flex justify-between items-center mb-1">
                    <span className="text-xl font-bold text-slate-900">₹10,000</span>
                    <span className="text-[11px] font-bold text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded-full">
                      Surgical Co-Grant
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 leading-snug">
                    Direct co-grant for life-saving laparoscopic gynaecological surgery (fibroid/cyst/endometriosis).
                  </p>
                </div>
              </div>
            </div>

            {/* Custom Amount */}
            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Or Enter Custom Amount (₹)
              </label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 font-bold">
                  ₹
                </span>
                <input
                  type="number"
                  placeholder="e.g. 2500"
                  value={customAmount}
                  onChange={e => setCustomAmount(e.target.value)}
                  className="w-full pl-9 pr-4 py-3 rounded-2xl border border-purple-200/70 bg-white focus:outline-none focus:ring-2 focus:ring-purple-400 font-medium text-slate-800 text-sm"
                />
              </div>
            </div>

            {/* Cause Allocation */}
            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Direct My Contribution Towards
              </label>
              <select
                value={selectedCause}
                onChange={e => setSelectedCause(e.target.value as any)}
                className="w-full px-4 py-3 rounded-2xl border border-purple-200/70 bg-white focus:outline-none focus:ring-2 focus:ring-purple-400 font-medium text-slate-800 text-sm"
              >
                <option value="healthcare_assistance">
                  Healthcare Assistance (Surgeries, Infusions & Clinical Workups)
                </option>
                <option value="menstrual_dignity">
                  Menstrual Dignity (Rural School Kits & Reusable Pads)
                </option>
                <option value="general_pool">
                  General Emergency Pool (Disbursed where the clinical need is highest)
                </option>
              </select>
            </div>

            {/* Donor Information */}
            <form onSubmit={handleDonate} className="space-y-4 pt-2">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-medium text-slate-600 block mb-1">
                    Your Name
                  </label>
                  <input
                    type="text"
                    required={!isAnonymous}
                    disabled={isAnonymous}
                    value={isAnonymous ? 'Anonymous Donor' : donorName}
                    onChange={e => setDonorName(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-purple-300 disabled:bg-slate-100 disabled:text-slate-500"
                  />
                </div>

                <div>
                  <label className="text-xs font-medium text-slate-600 block mb-1">
                    Email (for 80G tax receipt)
                  </label>
                  <input
                    type="email"
                    required
                    value={donorEmail}
                    onChange={e => setDonorEmail(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-purple-300"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
                <div>
                  <label className="text-xs font-medium text-slate-600 block mb-1">
                    PAN Card (Optional, for 80G Tax Exemption)
                  </label>
                  <input
                    type="text"
                    placeholder="ABCDE1234F"
                    maxLength={10}
                    value={panNumber}
                    onChange={e => setPanNumber(e.target.value.toUpperCase())}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm uppercase tracking-wider focus:outline-none focus:ring-2 focus:ring-purple-300"
                  />
                </div>

                <div className="pt-4">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={isAnonymous}
                      onChange={e => setIsAnonymous(e.target.checked)}
                      className="rounded text-purple-600 focus:ring-purple-400 w-4 h-4"
                    />
                    <span className="text-xs font-medium text-slate-700">
                      Keep my name anonymous on the public audit ledger
                    </span>
                  </label>
                </div>
              </div>

              {/* Payment Method Selector */}
              <div className="space-y-2 pt-2">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Payment Method (Sandbox Mode Active)
                </label>
                <div className="grid grid-cols-3 gap-3">
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('UPI')}
                    className={`flex items-center justify-center gap-2 py-3 rounded-xl border text-xs font-bold transition ${
                      paymentMethod === 'UPI'
                        ? 'border-purple-600 bg-purple-50 text-purple-900'
                        : 'border-slate-200 hover:bg-slate-50 text-slate-700'
                    }`}
                  >
                    <Smartphone className="w-4 h-4 text-purple-600" />
                    <span>UPI (GPay/PhonePe)</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setPaymentMethod('Card')}
                    className={`flex items-center justify-center gap-2 py-3 rounded-xl border text-xs font-bold transition ${
                      paymentMethod === 'Card'
                        ? 'border-purple-600 bg-purple-50 text-purple-900'
                        : 'border-slate-200 hover:bg-slate-50 text-slate-700'
                    }`}
                  >
                    <CreditCard className="w-4 h-4 text-pink-600" />
                    <span>Credit / Debit Card</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setPaymentMethod('NetBanking')}
                    className={`flex items-center justify-center gap-2 py-3 rounded-xl border text-xs font-bold transition ${
                      paymentMethod === 'NetBanking'
                        ? 'border-purple-600 bg-purple-50 text-purple-900'
                        : 'border-slate-200 hover:bg-slate-50 text-slate-700'
                    }`}
                  >
                    <Building className="w-4 h-4 text-blue-600" />
                    <span>Net Banking</span>
                  </button>
                </div>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                className="w-full py-4 rounded-2xl bg-gradient-to-r from-purple-600 via-pink-600 to-rose-600 text-white font-bold text-base shadow-lg shadow-purple-500/25 hover:shadow-purple-500/40 hover:scale-[1.01] active:scale-[0.99] transition flex items-center justify-center gap-2 mt-4"
              >
                <Heart className="w-5 h-5 fill-white" />
                <span>
                  Confirm & Contribute ₹{customAmount ? parseFloat(customAmount).toLocaleString('en-IN') : selectedAmount.toLocaleString('en-IN')}
                </span>
              </button>

              <p className="text-[11px] text-center text-slate-500 flex items-center justify-center gap-1">
                <Lock className="w-3.5 h-3.5 text-emerald-600" />
                <span>Simulated Secure 256-bit Sandbox Gateway • Instant 80G Tax Exemption Receipt</span>
              </p>
            </form>
          </div>

          {/* Right Column: Live Contributions Feed & Trust Pillars */}
          <div className="lg:col-span-5 space-y-6">
            {/* Direct Hospital Trust Callout */}
            <div className="rounded-3xl bg-gradient-to-br from-pink-500/10 via-purple-500/10 to-amber-500/10 border border-purple-200/70 p-6 space-y-3">
              <div className="flex items-center gap-2 text-purple-950 font-bold text-sm">
                <ShieldCheck className="w-5 h-5 text-purple-600" />
                <span>Why Naari Care Fund is Different</span>
              </div>
              <ul className="text-xs text-slate-700 space-y-2.5">
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span><strong>Zero Cash Handouts:</strong> Funds are paid directly to verified hospital bank accounts following clinical case review.</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span><strong>Full Forensic Traceability:</strong> Every donation and disbursement has an immutable cryptographic hash on our public ledger.</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span><strong>100% Impact:</strong> 0% deduction on medical aid; operational costs are sponsored by philanthropic corporate partners.</span>
                </li>
              </ul>
            </div>

            {/* Recent Verified Contributions Stream */}
            <div className="glass-card rounded-3xl bg-white/80 border border-purple-200/50 p-6 shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-serif font-bold text-slate-800 text-base flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-pink-500" />
                  <span>Recent Verified Contributions</span>
                </h3>
                <span className="text-[11px] font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full">
                  Live Stream
                </span>
              </div>

              <div className="space-y-3 max-h-[380px] overflow-y-auto pr-1">
                {careFundDonations.slice(0, 6).map(don => (
                  <div
                    key={don.id}
                    className="p-3.5 rounded-2xl bg-white border border-slate-100 shadow-xs flex items-center justify-between gap-3 hover:border-purple-200 transition"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-purple-200 to-pink-200 flex items-center justify-center font-bold text-xs text-purple-900">
                        {don.isAnonymous ? 'A' : don.donorName[0]}
                      </div>
                      <div>
                        <p className="text-xs font-bold text-slate-800 line-clamp-1">
                          {don.isAnonymous ? 'Anonymous Donor' : don.donorName}
                        </p>
                        <p className="text-[10px] text-slate-500">
                          {don.cause.replace(/_/g, ' ')} • {don.date}
                        </p>
                      </div>
                    </div>

                    <div className="text-right">
                      <p className="text-sm font-bold text-purple-900">
                        ₹{don.amount.toLocaleString('en-IN')}
                      </p>
                      <span className="text-[9px] font-semibold text-emerald-600 bg-emerald-50 px-1.5 py-0.2 rounded border border-emerald-200/60 inline-flex items-center gap-0.5">
                        <CheckCircle2 className="w-2.5 h-2.5" /> Verified
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: PATIENT ASSISTANCE APPLICATION PORTAL */}
      {activeTab === 'apply' && (
        <div className="space-y-8">
          {/* Policy Guidance Alert */}
          <div className="rounded-3xl bg-purple-50/80 border border-purple-200 p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <h3 className="font-bold text-purple-900 text-base flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-purple-700" />
                <span>Patient Assistance Policy — Direct Hospital Payments</span>
              </h3>
              <p className="text-xs text-slate-600 max-w-3xl leading-relaxed">
                If you or a female relative require life-saving gynaecological surgery, anaemia infusions, or hormonal investigations that you cannot afford, Naari Care Fund can assist. All grants are transferred directly to your treating hospital's verified institutional bank account.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Application Submission Form */}
            <div className="lg:col-span-7 glass-card rounded-3xl bg-white/85 border border-purple-200/60 p-6 sm:p-8 shadow-sm space-y-6">
              <div>
                <h3 className="text-xl font-serif font-bold text-slate-800">
                  New Medical Grant Application
                </h3>
                <p className="text-xs text-slate-500 mt-1">
                  Complete the patient details, clinical requirement, and hospital institutional account coordinates.
                </p>
              </div>

              <form onSubmit={handleApplicationSubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="sm:col-span-2">
                    <label className="text-xs font-semibold text-slate-700 block mb-1">
                      Patient Full Name (Confidential)
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Rekha Devi"
                      value={appFullName}
                      onChange={e => setAppFullName(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-purple-300"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-slate-700 block mb-1">
                      Age
                    </label>
                    <input
                      type="number"
                      required
                      min={12}
                      max={90}
                      value={appAge}
                      onChange={e => setAppAge(parseInt(e.target.value) || 25)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-purple-300"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-semibold text-slate-700 block mb-1">
                      District & State
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Hassan, Karnataka"
                      value={appLocation}
                      onChange={e => setAppLocation(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-purple-300"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-slate-700 block mb-1">
                      Condition Category
                    </label>
                    <select
                      value={appCategory}
                      onChange={e => setAppCategory(e.target.value as any)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-purple-300"
                    >
                      <option value="gynaecological_surgery">Gynaecological Surgery (Fibroids/Cysts/Prolapse)</option>
                      <option value="severe_anaemia_infusion">Severe Anaemia / IV Iron Infusions</option>
                      <option value="pcos_diagnostic_panel">PCOS Diagnostic Investigation Panel</option>
                      <option value="endometriosis_migs">Endometriosis Minimally Invasive Surgery</option>
                      <option value="maternal_care">High-Risk Maternal / Postpartum Care</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">
                    Medical Diagnosis & Clinical Need Summary
                  </label>
                  <textarea
                    required
                    rows={3}
                    placeholder="Describe the medical diagnosis, symptoms, treating doctor's recommendation, and why assistance is needed..."
                    value={appSummary}
                    onChange={e => setAppSummary(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-purple-300"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">
                    Requested Grant Amount (₹)
                  </label>
                  <input
                    type="number"
                    required
                    min={1000}
                    max={150000}
                    value={appRequestedAmount}
                    onChange={e => setAppRequestedAmount(parseFloat(e.target.value) || 5000)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-purple-300"
                  />
                </div>

                {/* Hospital Institutional Banking Info */}
                <div className="p-4 rounded-2xl bg-purple-50/60 border border-purple-200/70 space-y-3">
                  <p className="text-xs font-bold text-purple-900 uppercase tracking-wider flex items-center gap-1.5">
                    <Building className="w-3.5 h-3.5" />
                    <span>Treating Hospital Coordinates (Where Grant Will Be Paid)</span>
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="text-[11px] font-medium text-slate-600 block mb-0.5">
                        Hospital Name
                      </label>
                      <input
                        type="text"
                        required
                        value={hospitalName}
                        onChange={e => setHospitalName(e.target.value)}
                        className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs bg-white"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] font-medium text-slate-600 block mb-0.5">
                        Department & Unit
                      </label>
                      <input
                        type="text"
                        required
                        value={hospitalDept}
                        onChange={e => setHospitalDept(e.target.value)}
                        className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs bg-white"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="text-[11px] font-medium text-slate-600 block mb-0.5">
                        Treating Consultant Doctor
                      </label>
                      <input
                        type="text"
                        required
                        value={treatingDoctor}
                        onChange={e => setTreatingDoctor(e.target.value)}
                        className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs bg-white"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] font-medium text-slate-600 block mb-0.5">
                        Hospital Bank Account Number
                      </label>
                      <input
                        type="text"
                        required
                        value={accountNumber}
                        onChange={e => setAccountNumber(e.target.value)}
                        className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs bg-white"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] font-medium text-slate-600 block mb-0.5">
                        Bank IFSC Code
                      </label>
                      <input
                        type="text"
                        required
                        value={ifscCode}
                        onChange={e => setIfscCode(e.target.value.toUpperCase())}
                        className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs bg-white uppercase"
                      />
                    </div>
                  </div>
                </div>

                {/* Upload Verification Documents */}
                <div className="space-y-2">
                  <label className="text-xs font-semibold text-slate-700 block">
                    Upload Documents (Simulated Verification)
                  </label>
                  <div className="p-3.5 rounded-xl border border-dashed border-purple-300 bg-purple-50/30 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <FileCheck className="w-5 h-5 text-purple-600" />
                      <div>
                        <p className="text-xs font-bold text-slate-800">Hospital_Proforma_Estimate_Signed.pdf</p>
                        <p className="text-[10px] text-slate-500">Verified clinical estimate sheet from hospital billing</p>
                      </div>
                    </div>
                    <span className="text-[10px] font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full">
                      Attached
                    </span>
                  </div>
                </div>

                {/* Consent Checkbox */}
                <div className="pt-2">
                  <label className="flex items-start gap-2.5 cursor-pointer">
                    <input
                      type="checkbox"
                      required
                      checked={consentSigned}
                      onChange={e => setConsentSigned(e.target.checked)}
                      className="rounded text-purple-600 focus:ring-purple-400 w-4 h-4 mt-0.5"
                    />
                    <span className="text-xs text-slate-600 leading-snug">
                      I certify that the clinical and hospital coordinates submitted are authentic. I authorise Naari Foundation to verify these records with the treating hospital and make direct settlement payments to their account.
                    </span>
                  </label>
                </div>

                <button
                  type="submit"
                  className="w-full py-3.5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-sm shadow-md transition flex items-center justify-center gap-2"
                >
                  <Send className="w-4 h-4" />
                  <span>Submit Patient Assistance Application</span>
                </button>
              </form>
            </div>

            {/* Right Column: Live Tracker & Application Statuses */}
            <div className="lg:col-span-5 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-serif font-bold text-slate-800 text-lg flex items-center gap-2">
                  <FileText className="w-4 h-4 text-purple-600" />
                  <span>Submitted Applications Tracker</span>
                </h3>
                <span className="text-xs text-slate-500">
                  {beneficiaryApplications.length} Cases Logged
                </span>
              </div>

              <div className="space-y-3">
                {beneficiaryApplications.map(app => (
                  <div
                    key={app.id}
                    className="glass-card rounded-2xl bg-white/90 border border-purple-200/70 p-4 shadow-xs space-y-3 hover:border-purple-300 transition"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-slate-900 text-sm">
                            {app.applicantInitials} ({app.age}y)
                          </span>
                          <span className="text-[10px] text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full">
                            #{app.id}
                          </span>
                        </div>
                        <p className="text-xs text-slate-500 line-clamp-1">{app.location}</p>
                      </div>

                      {/* Status Badges */}
                      <div>
                        {app.status === 'disbursed' && (
                          <span className="text-[11px] font-bold text-emerald-800 bg-emerald-100 px-2.5 py-1 rounded-full flex items-center gap-1">
                            <CheckCircle2 className="w-3 h-3" /> Hospital Disbursed
                          </span>
                        )}
                        {app.status === 'approved' && (
                          <span className="text-[11px] font-bold text-purple-800 bg-purple-100 px-2.5 py-1 rounded-full flex items-center gap-1">
                            <CheckCircle2 className="w-3 h-3" /> Approved for Payment
                          </span>
                        )}
                        {app.status === 'under_review' && (
                          <span className="text-[11px] font-bold text-blue-800 bg-blue-100 px-2.5 py-1 rounded-full flex items-center gap-1">
                            <Clock className="w-3 h-3" /> Under Review
                          </span>
                        )}
                        {app.status === 'submitted' && (
                          <span className="text-[11px] font-bold text-amber-800 bg-amber-100 px-2.5 py-1 rounded-full flex items-center gap-1">
                            <Clock className="w-3 h-3" /> Submitted
                          </span>
                        )}
                        {app.status === 'rejected' && (
                          <span className="text-[11px] font-bold text-rose-800 bg-rose-100 px-2.5 py-1 rounded-full flex items-center gap-1">
                            <AlertCircle className="w-3 h-3" /> Reconsideration Needed
                          </span>
                        )}
                      </div>
                    </div>

                    <p className="text-xs text-slate-700 bg-purple-50/40 p-2.5 rounded-xl border border-purple-100/60 line-clamp-2">
                      {app.medicalRequirementSummary}
                    </p>

                    <div className="flex items-center justify-between text-xs pt-1 border-t border-slate-100">
                      <div>
                        <span className="text-slate-500">Requested: </span>
                        <strong className="text-slate-800">₹{app.requestedAmount.toLocaleString('en-IN')}</strong>
                        {app.approvedAmount && (
                          <span className="ml-2 text-emerald-700 font-bold">
                            (Approved: ₹{app.approvedAmount.toLocaleString('en-IN')})
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setViewAppModal(app)}
                          className="text-xs text-purple-700 hover:text-purple-900 font-bold flex items-center gap-1"
                        >
                          <Eye className="w-3.5 h-3.5" /> Details
                        </button>

                        {/* Interactive Appeal Button for Rejected Applications */}
                        {app.status === 'rejected' && (
                          <button
                            type="button"
                            onClick={() => {
                              setAppealAppId(app.id);
                              setAppealReasonText('');
                            }}
                            className="text-xs bg-rose-600 hover:bg-rose-700 text-white font-bold px-2.5 py-1 rounded-lg flex items-center gap-1 shadow-xs"
                          >
                            <RotateCcw className="w-3 h-3" /> Appeal / Reconsider
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: RURAL MENSTRUAL HYGIENE HUB */}
      {activeTab === 'rural' && (
        <div className="space-y-8">
          <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-pink-900 via-rose-900 to-purple-950 p-8 text-white shadow-lg">
            <div className="max-w-2xl space-y-3">
              <span className="text-xs font-bold uppercase tracking-wider text-pink-300">
                Eradicating Period Poverty in Rural Classrooms
              </span>
              <h2 className="text-2xl sm:text-3xl font-serif font-bold text-white">
                Rural Menstrual Dignity Network
              </h2>
              <p className="text-sm text-pink-100 leading-relaxed">
                In rural and underserved schools, up to 23% of adolescent girls miss school during menstruation due to lack of clean pads and private toilets. We procure biodegradable and artisan-reusable menstrual kits at manufacturing cost and distribute them through verified grassroots partner NGOs.
              </p>
              <button
                type="button"
                onClick={() => setIsRuralCampModalOpen(true)}
                className="mt-2 px-5 py-2.5 rounded-xl bg-white text-pink-950 font-bold text-xs shadow-md hover:bg-pink-50 transition flex items-center gap-2"
              >
                <Plus className="w-4 h-4" />
                <span>Schedule New Rural Distribution Batch</span>
              </button>
            </div>
          </div>

          {/* Grassroots Partners Showcase */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="glass-card rounded-2xl bg-white/80 border border-purple-200/60 p-5 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-purple-700 bg-purple-100 px-2 py-0.5 rounded-full">
                  Partner NGO
                </span>
                <span className="text-xs text-slate-500">Karnataka & Tamil Nadu</span>
              </div>
              <h4 className="font-bold text-slate-800 text-sm">Goonj NJPC (Not Just a Piece of Cloth)</h4>
              <p className="text-xs text-slate-600 leading-relaxed">
                Produces triple-layer artisanal cotton reusable pads crafted by rural women, eliminating menstrual waste and providing local employment.
              </p>
            </div>

            <div className="glass-card rounded-2xl bg-white/80 border border-purple-200/60 p-5 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-pink-700 bg-pink-100 px-2 py-0.5 rounded-full">
                  Govt Scheme Supply
                </span>
                <span className="text-xs text-slate-500">Pan-India Network</span>
              </div>
              <h4 className="font-bold text-slate-800 text-sm">Jan Aushadhi Suvidha Napkins</h4>
              <p className="text-xs text-slate-600 leading-relaxed">
                100% oxo-biodegradable sanitary pads supplied at subsidized institutional cost of ₹1/pad for adolescent high school distributions.
              </p>
            </div>

            <div className="glass-card rounded-2xl bg-white/80 border border-purple-200/60 p-5 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-amber-800 bg-amber-100 px-2 py-0.5 rounded-full">
                  Community Health
                </span>
                <span className="text-xs text-slate-500">Mandya & Dharmapuri</span>
              </div>
              <h4 className="font-bold text-slate-800 text-sm">Gramin Mahila Swasthya Trust</h4>
              <p className="text-xs text-slate-600 leading-relaxed">
                Conducts menstrual hygiene awareness camps, destigmatising cycle health and providing hot water bags and pain relief roll-ons.
              </p>
            </div>
          </div>

          {/* Active Distribution Batches */}
          <div className="glass-card rounded-3xl bg-white/85 border border-purple-200/60 p-6 sm:p-8 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-serif font-bold text-slate-800 text-xl">
                  Rural Distribution Batch Ledger
                </h3>
                <p className="text-xs text-slate-500">
                  Track batch dispatch, kit quantities, partner NGOs, and community impact.
                </p>
              </div>
              <span className="text-xs font-bold text-purple-700 bg-purple-100 px-3 py-1 rounded-full">
                {ruralDistributions.length} Active Batches
              </span>
            </div>

            <div className="divide-y divide-slate-100">
              {ruralDistributions.map(batch => (
                <div key={batch.id} className="py-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-slate-900 text-sm">
                        {batch.partnerOrg}
                      </span>
                      <span className="text-[10px] font-semibold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full">
                        #{batch.id}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600">
                      {batch.locationDistrict}, {batch.state} • POC: {batch.partnerPoc}
                    </p>
                    <p className="text-xs text-purple-800 font-medium">
                      {batch.kitsCount.toLocaleString('en-IN')} x {batch.kitType} (Cost: ₹{batch.totalCost.toLocaleString('en-IN')})
                    </p>
                    <p className="text-[11px] text-slate-500 italic">
                      "{batch.verificationNotes}"
                    </p>
                  </div>

                  <div className="flex items-center gap-3 self-end sm:self-center">
                    <span
                      className={`text-xs font-bold px-3 py-1 rounded-full ${
                        batch.status === 'distributed'
                          ? 'bg-emerald-100 text-emerald-800'
                          : batch.status === 'dispatched'
                          ? 'bg-blue-100 text-blue-800'
                          : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {batch.status.toUpperCase()}
                    </span>

                    {/* Status Toggle Button */}
                    {batch.status === 'approved' && (
                      <button
                        type="button"
                        onClick={() => updateRuralDistributionStatus(batch.id, 'dispatched')}
                        className="text-xs bg-purple-600 hover:bg-purple-700 text-white font-bold px-3 py-1 rounded-lg"
                      >
                        Dispatch
                      </button>
                    )}
                    {batch.status === 'dispatched' && (
                      <button
                        type="button"
                        onClick={() => updateRuralDistributionStatus(batch.id, 'distributed')}
                        className="text-xs bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-3 py-1 rounded-lg"
                      >
                        Confirm Distributed
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: LIVE TRANSPARENCY & AUDIT LEDGER */}
      {activeTab === 'transparency' && (
        <div className="space-y-8">
          {/* Fund Flow Diagram Banner */}
          <div className="rounded-3xl bg-gradient-to-br from-slate-900 to-purple-950 p-6 sm:p-8 text-white space-y-4">
            <div>
              <span className="text-xs font-bold text-pink-400 uppercase tracking-wider">
                Forensic Financial Governance
              </span>
              <h3 className="text-xl sm:text-2xl font-serif font-bold text-white mt-1">
                Zero Overhead • Direct Institutional Fund Flow
              </h3>
              <p className="text-xs sm:text-sm text-purple-200 mt-1 max-w-2xl">
                Every rupee is tracked with cryptographic verification. Medical funds are never held in personal accounts or paid as cash grants.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
              <div className="p-3.5 rounded-2xl bg-white/10 border border-white/10 text-center space-y-1">
                <span className="text-[11px] text-pink-300 font-bold">1. Verified Inflow</span>
                <p className="text-sm font-bold text-white">Donor Contributions</p>
                <p className="text-[10px] text-purple-200">Razorpay / UPI Escrow Pool with instant 80G tax receipt</p>
              </div>

              <div className="p-3.5 rounded-2xl bg-white/10 border border-white/10 text-center space-y-1">
                <span className="text-[11px] text-amber-300 font-bold">2. Clinical Evaluation</span>
                <p className="text-sm font-bold text-white">Medical Board Audit</p>
                <p className="text-[10px] text-purple-200">Doctor review of surgery estimates, pathology reports & BPL criteria</p>
              </div>

              <div className="p-3.5 rounded-2xl bg-white/10 border border-white/10 text-center space-y-1">
                <span className="text-[11px] text-emerald-300 font-bold">3. Direct Outflow</span>
                <p className="text-sm font-bold text-white">Hospital Account Settlement</p>
                <p className="text-[10px] text-purple-200">Direct RTGS payment to treating hospital / partner NGO</p>
              </div>
            </div>
          </div>

          {/* Immutable Audit Ledger Table */}
          <div className="glass-card rounded-3xl bg-white/85 border border-purple-200/60 p-6 sm:p-8 space-y-4">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
              <div>
                <h3 className="font-serif font-bold text-slate-800 text-xl flex items-center gap-2">
                  <Lock className="w-5 h-5 text-purple-700" />
                  <span>Immutable Cryptographic Audit Trail</span>
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Real-time blockchain-style ledger of all verified donations, clinical approvals, and hospital disbursements.
                </p>
              </div>

              <button
                type="button"
                onClick={() => {
                  const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(careFundAuditLogs, null, 2));
                  const downloadAnchor = document.createElement('a');
                  downloadAnchor.setAttribute('href', dataStr);
                  downloadAnchor.setAttribute('download', `naari_care_fund_audit_ledger_${Date.now()}.json`);
                  document.body.appendChild(downloadAnchor);
                  downloadAnchor.click();
                  downloadAnchor.remove();
                  addToast('info', 'Audit Report Downloaded', 'Audit ledger exported as JSON.');
                }}
                className="px-4 py-2 rounded-xl bg-purple-100 hover:bg-purple-200 text-purple-800 font-bold text-xs flex items-center gap-2 transition"
              >
                <Download className="w-4 h-4" />
                <span>Export Audit Ledger</span>
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-purple-200/60 text-slate-500 font-bold uppercase tracking-wider text-[10px]">
                    <th className="py-3 px-3">Timestamp</th>
                    <th className="py-3 px-3">Action</th>
                    <th className="py-3 px-3">Actor</th>
                    <th className="py-3 px-3">Amount</th>
                    <th className="py-3 px-3">Reference ID</th>
                    <th className="py-3 px-3">Cryptographic Hash</th>
                    <th className="py-3 px-3">Audit Details</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-700">
                  {careFundAuditLogs.map(log => (
                    <tr key={log.id} className="hover:bg-purple-50/30 transition font-mono text-[11px]">
                      <td className="py-3 px-3 whitespace-nowrap text-slate-500 font-sans">
                        {log.timestamp}
                      </td>
                      <td className="py-3 px-3 whitespace-nowrap font-sans">
                        <span
                          className={`px-2 py-0.5 rounded-full font-bold text-[10px] ${
                            log.action === 'hospital_payment_disbursed'
                              ? 'bg-pink-100 text-pink-800'
                              : log.action === 'donation_received'
                              ? 'bg-purple-100 text-purple-800'
                              : log.action === 'application_approved'
                              ? 'bg-emerald-100 text-emerald-800'
                              : log.action === 'hygiene_kits_dispatched'
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-slate-100 text-slate-800'
                          }`}
                        >
                          {log.action.replace(/_/g, ' ').toUpperCase()}
                        </span>
                      </td>
                      <td className="py-3 px-3 whitespace-nowrap font-sans font-medium text-slate-800">
                        {log.actor}
                      </td>
                      <td className="py-3 px-3 whitespace-nowrap font-bold text-slate-900 font-sans">
                        {log.amount ? `₹${log.amount.toLocaleString('en-IN')}` : '—'}
                      </td>
                      <td className="py-3 px-3 whitespace-nowrap text-purple-700">
                        {log.referenceId}
                      </td>
                      <td className="py-3 px-3 whitespace-nowrap text-slate-500" title={log.immutableHash}>
                        {log.immutableHash.slice(0, 10)}...{log.immutableHash.slice(-8)}
                      </td>
                      <td className="py-3 px-3 font-sans text-xs text-slate-600 max-w-xs">
                        {log.details}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 5: ADMIN FUND MANAGEMENT PANEL */}
      {activeTab === 'admin' && (
        <div className="space-y-8">
          <div className="rounded-3xl bg-slate-900 p-6 sm:p-8 text-white space-y-2 border border-slate-700">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-pink-400 uppercase tracking-wider flex items-center gap-1.5">
                <Lock className="w-3.5 h-3.5" />
                <span>Clinical & Trustee Administration Mode</span>
              </span>
              <span className="text-xs bg-white/10 text-purple-200 px-3 py-1 rounded-full font-medium">
                Dr. Priya Sengupta (Clinical Lead)
              </span>
            </div>
            <h3 className="text-2xl font-serif font-bold text-white">
              Naari Care Fund Governance Console
            </h3>
            <p className="text-xs text-slate-300 max-w-2xl">
              Authorised trustees and clinical advisors can review pending patient assistance cases, verify hospital cost estimates, and disburse grant payments directly to hospital accounts.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Section A: Application Review Queue */}
            <div className="glass-card rounded-3xl bg-white/85 border border-purple-200/60 p-6 shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                <h4 className="font-serif font-bold text-slate-800 text-lg flex items-center gap-2">
                  <FileText className="w-5 h-5 text-purple-700" />
                  <span>Pending Application Review Queue</span>
                </h4>
                <span className="text-xs font-bold text-amber-800 bg-amber-100 px-2.5 py-0.5 rounded-full">
                  {beneficiaryApplications.filter(a => a.status === 'submitted' || a.status === 'under_review').length} Pending
                </span>
              </div>

              <div className="space-y-3">
                {beneficiaryApplications.filter(a => a.status === 'submitted' || a.status === 'under_review').length === 0 ? (
                  <p className="text-xs text-slate-500 py-6 text-center">
                    No pending applications requiring clinical review at this time.
                  </p>
                ) : (
                  beneficiaryApplications
                    .filter(a => a.status === 'submitted' || a.status === 'under_review')
                    .map(app => (
                      <div
                        key={app.id}
                        className="p-4 rounded-2xl bg-white border border-slate-200 space-y-3 shadow-xs"
                      >
                        <div className="flex items-start justify-between">
                          <div>
                            <p className="font-bold text-slate-900 text-sm">
                              {app.applicantFullName} ({app.applicantInitials}, {app.age}y)
                            </p>
                            <p className="text-xs text-slate-500">
                              {app.location} • #{app.id}
                            </p>
                          </div>
                          <span className="text-xs font-bold text-purple-900 bg-purple-100 px-2.5 py-1 rounded-full">
                            ₹{app.requestedAmount.toLocaleString('en-IN')}
                          </span>
                        </div>

                        <p className="text-xs text-slate-700 line-clamp-2">
                          {app.medicalRequirementSummary}
                        </p>

                        <div className="text-[11px] text-slate-500 bg-slate-50 p-2 rounded-lg">
                          <strong>Hospital:</strong> {app.hospitalDetails.hospitalName} ({app.hospitalDetails.treatingDoctor})
                        </div>

                        <div className="flex items-center justify-end gap-2 pt-1">
                          <button
                            type="button"
                            onClick={() => {
                              setReviewAppModal(app);
                              setReviewDecision('approved');
                              setReviewApprovedAmt(app.requestedAmount);
                            }}
                            className="text-xs px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold"
                          >
                            Review & Decide
                          </button>
                        </div>
                      </div>
                    ))
                )}
              </div>
            </div>

            {/* Section B: Direct Hospital Disbursement Processor */}
            <div className="glass-card rounded-3xl bg-white/85 border border-purple-200/60 p-6 shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                <h4 className="font-serif font-bold text-slate-800 text-lg flex items-center gap-2">
                  <Building className="w-5 h-5 text-pink-700" />
                  <span>Direct Hospital Payment Disburser</span>
                </h4>
                <span className="text-xs font-bold text-purple-800 bg-purple-100 px-2.5 py-0.5 rounded-full">
                  {beneficiaryApplications.filter(a => a.status === 'approved').length} Awaiting Transfer
                </span>
              </div>

              <div className="space-y-3">
                {beneficiaryApplications.filter(a => a.status === 'approved').length === 0 ? (
                  <p className="text-xs text-slate-500 py-6 text-center">
                    All approved cases have been disbursed to hospital accounts.
                  </p>
                ) : (
                  beneficiaryApplications
                    .filter(a => a.status === 'approved')
                    .map(app => (
                      <div
                        key={app.id}
                        className="p-4 rounded-2xl bg-white border border-purple-200 space-y-3 shadow-xs"
                      >
                        <div className="flex items-start justify-between">
                          <div>
                            <p className="font-bold text-slate-900 text-sm">
                              {app.applicantInitials} • Approved Grant: ₹{(app.approvedAmount || app.requestedAmount).toLocaleString('en-IN')}
                            </p>
                            <p className="text-xs text-slate-500">
                              App #{app.id} • {app.conditionCategory.replace(/_/g, ' ')}
                            </p>
                          </div>
                          <span className="text-[11px] font-bold text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded-full">
                            Approved
                          </span>
                        </div>

                        <div className="p-3 rounded-xl bg-purple-50/70 text-xs text-slate-700 space-y-1">
                          <p><strong>Hospital:</strong> {app.hospitalDetails.hospitalName}</p>
                          <p><strong>Bank A/C:</strong> {app.hospitalDetails.accountNumber} (IFSC: {app.hospitalDetails.ifscCode})</p>
                          <p><strong>Doctor:</strong> {app.hospitalDetails.treatingDoctor}</p>
                        </div>

                        <button
                          type="button"
                          onClick={() => {
                            setDisburseModalApp(app);
                            setDisbursementTxRef(`RTGS-HDFC-${Date.now().toString().slice(-8)}`);
                          }}
                          className="w-full py-2.5 rounded-xl bg-pink-600 hover:bg-pink-700 text-white font-bold text-xs shadow-sm transition flex items-center justify-center gap-1.5"
                        >
                          <Building className="w-3.5 h-3.5" />
                          <span>Disburse ₹{(app.approvedAmount || app.requestedAmount).toLocaleString('en-IN')} Direct to Hospital</span>
                        </button>
                      </div>
                    ))
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 1: VERIFIED DONATION RECEIPT & QR */}
      {isReceiptModalOpen && latestReceipt && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="glass-card rounded-3xl bg-white max-w-lg w-full p-6 sm:p-8 space-y-6 shadow-2xl border border-purple-200">
            <div className="flex items-center justify-between border-b pb-4">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-purple-100 text-purple-700">
                  <ShieldCheck className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-serif font-bold text-slate-900 text-lg">
                    Official Donation Receipt
                  </h3>
                  <p className="text-xs text-emerald-600 font-medium">
                    Verified Sandbox Settlement • Section 80G Tax-Deductible
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsReceiptModalOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs text-slate-700 bg-purple-50/50 p-4 rounded-2xl border border-purple-100">
              <div className="flex justify-between">
                <span className="text-slate-500">Receipt Number:</span>
                <span className="font-mono font-bold text-purple-950">{latestReceipt.receiptNumber}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Transaction Ref:</span>
                <span className="font-mono font-bold text-purple-950">{latestReceipt.transactionRef}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Donor Name:</span>
                <span className="font-bold text-slate-900">{latestReceipt.donorName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Amount Contributed:</span>
                <span className="font-bold text-purple-900 text-sm">₹{latestReceipt.amount.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Cause Allocation:</span>
                <span className="capitalize">{latestReceipt.cause.replace(/_/g, ' ')}</span>
              </div>
              {latestReceipt.panNumber && (
                <div className="flex justify-between">
                  <span className="text-slate-500">PAN Number:</span>
                  <span className="font-mono font-bold text-slate-900">{latestReceipt.panNumber}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-slate-500">Date:</span>
                <span>{latestReceipt.date}</span>
              </div>
            </div>

            <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-xl border border-slate-100">
              <QrCode className="w-12 h-12 text-slate-800 shrink-0" />
              <div className="text-[11px] text-slate-600 leading-snug">
                <p className="font-bold text-slate-800">Digital Verification Token</p>
                <p>Hash recorded on Naari public transparency ledger. Valid for Indian Income Tax 80G claims.</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => window.print()}
                className="flex-1 py-3 rounded-xl border border-purple-200 text-purple-800 font-bold text-xs hover:bg-purple-50 transition flex items-center justify-center gap-1.5"
              >
                <Printer className="w-4 h-4" />
                <span>Print / Save PDF</span>
              </button>
              <button
                type="button"
                onClick={() => setIsReceiptModalOpen(false)}
                className="flex-1 py-3 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs transition"
              >
                Close Receipt
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 2: APPLICATION DETAILS VIEWER */}
      {viewAppModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="glass-card rounded-3xl bg-white max-w-lg w-full p-6 sm:p-8 space-y-5 shadow-2xl border border-purple-200 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b pb-3">
              <div>
                <h3 className="font-serif font-bold text-slate-900 text-lg">
                  Patient Assistance #{viewAppModal.id}
                </h3>
                <p className="text-xs text-slate-500">
                  {viewAppModal.applicantInitials} • {viewAppModal.location}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setViewAppModal(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs text-slate-700">
              <div>
                <strong className="text-slate-900 block mb-0.5">Clinical Requirement:</strong>
                <p className="p-3 bg-purple-50/50 rounded-xl border border-purple-100/60">
                  {viewAppModal.medicalRequirementSummary}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3 p-3 bg-slate-50 rounded-xl">
                <div>
                  <span className="text-slate-500 block">Requested Amount:</span>
                  <strong className="text-slate-800 text-sm">₹{viewAppModal.requestedAmount.toLocaleString('en-IN')}</strong>
                </div>
                <div>
                  <span className="text-slate-500 block">Current Status:</span>
                  <strong className="capitalize text-purple-800">{viewAppModal.status.replace(/_/g, ' ')}</strong>
                </div>
              </div>

              <div className="p-3 bg-purple-50/50 rounded-xl border border-purple-100/60 space-y-1">
                <strong className="text-slate-900 block mb-1">Direct Hospital Account:</strong>
                <p><strong>Hospital:</strong> {viewAppModal.hospitalDetails.hospitalName}</p>
                <p><strong>Dept:</strong> {viewAppModal.hospitalDetails.department}</p>
                <p><strong>Treating Doctor:</strong> {viewAppModal.hospitalDetails.treatingDoctor}</p>
                <p><strong>A/C:</strong> {viewAppModal.hospitalDetails.accountNumber} (IFSC: {viewAppModal.hospitalDetails.ifscCode})</p>
              </div>

              {viewAppModal.rejectionReason && (
                <div className="p-3 bg-rose-50 rounded-xl border border-rose-200 text-rose-800 space-y-1">
                  <strong>Medical Board Feedback:</strong>
                  <p>{viewAppModal.rejectionReason}</p>
                </div>
              )}

              {viewAppModal.disbursementRef && (
                <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-200 text-emerald-800 space-y-1">
                  <strong>Disbursement Reference:</strong>
                  <p className="font-mono">{viewAppModal.disbursementRef} (Date: {viewAppModal.disbursementDate})</p>
                  <p className="text-[11px] text-slate-600">{viewAppModal.disbursedHospitalAccount}</p>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => setViewAppModal(null)}
              className="w-full py-2.5 rounded-xl bg-slate-800 hover:bg-slate-900 text-white font-bold text-xs"
            >
              Close Details
            </button>
          </div>
        </div>
      )}

      {/* MODAL 3: RECONSIDERATION / APPEAL SUBMISSION */}
      {appealAppId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="glass-card rounded-3xl bg-white max-w-md w-full p-6 space-y-4 shadow-2xl border border-purple-200">
            <div className="flex items-center justify-between border-b pb-3">
              <h3 className="font-serif font-bold text-slate-900 text-base flex items-center gap-2">
                <RotateCcw className="w-4 h-4 text-rose-600" />
                <span>Appeal / Reconsideration Request</span>
              </h3>
              <button
                type="button"
                onClick={() => setAppealAppId(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-xs text-slate-600">
              Provide additional clinical context, revised hospital proforma quotes, or supplementary medical records for Board review:
            </p>

            <form onSubmit={handleAppealSubmit} className="space-y-4">
              <textarea
                required
                rows={4}
                placeholder="Explain the additional medical grounds, updated surgery quote, or why this case warrants reconsideration..."
                value={appealReasonText}
                onChange={e => setAppealReasonText(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-purple-300 focus:outline-none"
              />

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setAppealAppId(null)}
                  className="flex-1 py-2 rounded-xl border border-slate-200 text-slate-600 text-xs font-bold hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold"
                >
                  Submit Appeal
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 4: ADMIN CLINICAL REVIEW MODAL */}
      {reviewAppModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="glass-card rounded-3xl bg-white max-w-md w-full p-6 space-y-4 shadow-2xl border border-purple-200">
            <div className="flex items-center justify-between border-b pb-3">
              <h3 className="font-serif font-bold text-slate-900 text-base">
                Clinical Board Review • App #{reviewAppModal.id}
              </h3>
              <button
                type="button"
                onClick={() => setReviewAppModal(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleReviewSubmit} className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-slate-700 block mb-1">Decision</label>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => setReviewDecision('approved')}
                    className={`py-2 rounded-lg font-bold border text-center ${
                      reviewDecision === 'approved'
                        ? 'border-emerald-600 bg-emerald-50 text-emerald-900'
                        : 'border-slate-200 text-slate-600'
                    }`}
                  >
                    Approve
                  </button>
                  <button
                    type="button"
                    onClick={() => setReviewDecision('under_review')}
                    className={`py-2 rounded-lg font-bold border text-center ${
                      reviewDecision === 'under_review'
                        ? 'border-blue-600 bg-blue-50 text-blue-900'
                        : 'border-slate-200 text-slate-600'
                    }`}
                  >
                    Hold / Info
                  </button>
                  <button
                    type="button"
                    onClick={() => setReviewDecision('rejected')}
                    className={`py-2 rounded-lg font-bold border text-center ${
                      reviewDecision === 'rejected'
                        ? 'border-rose-600 bg-rose-50 text-rose-900'
                        : 'border-slate-200 text-slate-600'
                    }`}
                  >
                    Decline
                  </button>
                </div>
              </div>

              {reviewDecision === 'approved' && (
                <div>
                  <label className="font-bold text-slate-700 block mb-1">
                    Approved Grant Amount (₹)
                  </label>
                  <input
                    type="number"
                    value={reviewApprovedAmt}
                    onChange={e => setReviewApprovedAmt(parseFloat(e.target.value) || 0)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-200"
                  />
                </div>
              )}

              <div>
                <label className="font-bold text-slate-700 block mb-1">
                  Clinical Review Notes
                </label>
                <textarea
                  rows={3}
                  value={reviewNotes}
                  onChange={e => setReviewNotes(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200"
                />
              </div>

              <div className="flex items-center gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setReviewAppModal(null)}
                  className="flex-1 py-2 rounded-lg border border-slate-200 font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2 rounded-lg bg-purple-600 text-white font-bold"
                >
                  Save Decision
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 5: DIRECT HOSPITAL DISBURSEMENT MODAL */}
      {disburseModalApp && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="glass-card rounded-3xl bg-white max-w-md w-full p-6 space-y-4 shadow-2xl border border-purple-200">
            <div className="flex items-center justify-between border-b pb-3">
              <h3 className="font-serif font-bold text-slate-900 text-base flex items-center gap-2">
                <Building className="w-5 h-5 text-pink-600" />
                <span>Execute Direct Hospital Transfer</span>
              </h3>
              <button
                type="button"
                onClick={() => setDisburseModalApp(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="text-xs text-slate-700 space-y-2 p-3 bg-purple-50/60 rounded-xl border border-purple-100">
              <p><strong>Beneficiary:</strong> {disburseModalApp.applicantFullName} ({disburseModalApp.applicantInitials})</p>
              <p><strong>Hospital:</strong> {disburseModalApp.hospitalDetails.hospitalName}</p>
              <p><strong>Account:</strong> {disburseModalApp.hospitalDetails.accountNumber} ({disburseModalApp.hospitalDetails.ifscCode})</p>
              <p className="text-sm font-bold text-pink-700">
                Grant Amount: ₹{(disburseModalApp.approvedAmount || disburseModalApp.requestedAmount).toLocaleString('en-IN')}
              </p>
            </div>

            <form onSubmit={handleDisbursementSubmit} className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-slate-700 block mb-1">
                  Hospital Bank Transfer Reference (RTGS/NEFT/UPI)
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. RTGS-HDFC-991204123"
                  value={disbursementTxRef}
                  onChange={e => setDisbursementTxRef(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 font-mono text-xs"
                />
              </div>

              <div className="flex items-center gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setDisburseModalApp(null)}
                  className="flex-1 py-2 rounded-lg border border-slate-200 font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2 rounded-lg bg-pink-600 hover:bg-pink-700 text-white font-bold"
                >
                  Confirm Disbursement
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 6: SCHEDULE RURAL CAMP MODAL */}
      {isRuralCampModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="glass-card rounded-3xl bg-white max-w-md w-full p-6 space-y-4 shadow-2xl border border-purple-200">
            <div className="flex items-center justify-between border-b pb-3">
              <h3 className="font-serif font-bold text-slate-900 text-base">
                Schedule Rural Hygiene Distribution
              </h3>
              <button
                type="button"
                onClick={() => setIsRuralCampModalOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleRuralCampSubmit} className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-slate-700 block mb-1">Partner NGO</label>
                <input
                  type="text"
                  required
                  value={ruralPartnerOrg}
                  onChange={e => setRuralPartnerOrg(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Field Coordinator / POC</label>
                <input
                  type="text"
                  required
                  value={ruralPoc}
                  onChange={e => setRuralPoc(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">District</label>
                  <input
                    type="text"
                    required
                    value={ruralDistrict}
                    onChange={e => setRuralDistrict(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-200"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">State</label>
                  <input
                    type="text"
                    required
                    value={ruralState}
                    onChange={e => setRuralState(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-200"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Kits Count</label>
                  <input
                    type="number"
                    min={50}
                    max={10000}
                    value={ruralKitsCount}
                    onChange={e => setRuralKitsCount(parseInt(e.target.value) || 100)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-200"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Kit Type</label>
                  <select
                    value={ruralKitType}
                    onChange={e => setRuralKitType(e.target.value as any)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-200"
                  >
                    <option value="Jan Aushadhi Suvidha Biodegradable Multipack">Suvidha Biodegradable</option>
                    <option value="Goonj NJPC Artisan Reusable Cotton Kit">Goonj Reusable Cotton</option>
                    <option value="Adolescent School Hygiene Kit">Adolescent School Kit</option>
                  </select>
                </div>
              </div>

              <div className="flex items-center gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsRuralCampModalOpen(false)}
                  className="flex-1 py-2 rounded-lg border border-slate-200 font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2 rounded-lg bg-pink-600 hover:bg-pink-700 text-white font-bold"
                >
                  Schedule Batch
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
