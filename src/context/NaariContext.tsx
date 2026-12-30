import React, { createContext, useContext, useState, useEffect } from 'react';
import confetti from 'canvas-confetti';
import { SupportedLanguage } from '../services/speechService';
import { soundscapeAudioEngine, SoundscapeTrack } from '../services/audioService';
import {
  PortalType,
  AuthRole,
  UserProfile,
  DailyLog,
  PeriodRecord,
  DynamicCycleStats,
  PCOSScreening,
  LabReport,
  DailyMission,
  ConsultationRecord,
  MarketplaceProduct,
  CartItem,
  OrganisationAnalytics,
  CyclePhase,
  PersonalHealthBaseline,
  PatternIntelligenceDetection,
  ConditionAwarenessTrack,
  FitnessImprovementPlan,
  IndianFoodItem,
  FoodLogEntry,
  HealthTimelineEvent,
  CareFundDonation,
  BeneficiaryApplication,
  RuralDistributionBatch,
  CareFundAuditLogEntry,
  CareFundStats,
  HealthReminder
} from '../types';
import {
  initialUserProfile,
  initialPeriodRecords,
  sampleDailyLogs,
  samplePCOSScreening,
  sampleLabReports,
  initialDailyMissions,
  sampleConsultations,
  sampleOrganisationAnalytics
} from '../data/mockData';
import {
  samplePersonalBaseline,
  samplePatternDetections,
  sampleConditionAwarenessTracks,
  sampleHealthTimeline
} from '../data/patternIntelligenceData';
import {
  sampleIndianFoods,
  sampleFoodLogs
} from '../data/indianNutritionData';
import {
  sampleFitnessPlans
} from '../data/fitnessPlansData';
import {
  initialCareFundDonations,
  initialBeneficiaryApplications,
  initialRuralDistributions,
  initialCareFundAuditLogs
} from '../data/careFundData';
import { careFundRealtimeService } from '../services/careFundRealtime';

export type WomensPageId =
  | 'dashboard'
  | 'profile'
  | 'cycle'
  | 'pcos'
  | 'conditions'
  | 'ai-insights'
  | 'fitness'
  | 'nutrition'
  | 'sleep-stress'
  | 'lab-reports'
  | 'missions'
  | 'health-reports'
  | 'doctor-connect'
  | 'rewards'
  | 'marketplace'
  | 'settings'
  | 'care-fund';

export interface ToastMessage {
  id: string;
  type: 'success' | 'info' | 'warning';
  title: string;
  message?: string;
}

interface NaariContextType {
  activePortal: PortalType;
  setActivePortal: (portal: PortalType) => void;
  activeWomensPage: WomensPageId;
  setActiveWomensPage: (page: WomensPageId) => void;
  user: UserProfile;
  updateUser: (updates: Partial<UserProfile>) => void;
  dailyLogs: DailyLog[];
  logToday: (log: Partial<DailyLog>) => void;
  todayLog: DailyLog;
  currentCyclePhase: CyclePhase;
  cycleDay: number;
  daysUntilNextPeriod: number;
  periodRecords: PeriodRecord[];
  addPeriodRecord: (record: Omit<PeriodRecord, 'id' | 'createdAt'>) => { success: boolean; error?: string };
  updatePeriodRecord: (id: string, updates: Partial<PeriodRecord>) => { success: boolean; error?: string };
  deletePeriodRecord: (id: string) => { success: boolean };
  dynamicCycleStats: DynamicCycleStats;
  pcosData: PCOSScreening;
  updatePCOS: (updates: Partial<PCOSScreening>) => void;
  labReports: LabReport[];
  addLabReport: (report: LabReport) => void;
  missions: DailyMission[];
  completeMission: (missionId: string) => void;
  consultations: ConsultationRecord[];
  bookConsultation: (doctorId: string, date: string, timeSlot: string, symptoms: string[]) => void;
  updateConsultation: (id: string, updates: Partial<ConsultationRecord>) => void;
  cart: CartItem[];
  addToCart: (product: MarketplaceProduct) => void;
  removeFromCart: (productId: string) => void;
  updateCartQuantity: (productId: string, delta: number) => void;
  clearCart: () => void;
  redeemReward: (gemsRequired: number, title: string) => boolean;
  orgData: OrganisationAnalytics;
  updateOrgLeaveRequest: (id: string, newStatus: 'Approved' | 'Pending Review') => void;
  refillDispenser: (dispenserId: string) => void;
  toasts: ToastMessage[];
  addToast: (type: 'success' | 'info' | 'warning', title: string, message?: string) => void;
  removeToast: (id: string) => void;
  // Auth & Onboarding
  isOnboardingOpen: boolean;
  setIsOnboardingOpen: (open: boolean) => void;
  isAuthModalOpen: boolean;
  setIsAuthModalOpen: (open: boolean) => void;
  isAuthenticated: boolean;
  setIsAuthenticated: (auth: boolean) => void;
  login: (emailOrPhone: string, passwordOrOtp?: string, role?: AuthRole) => void;
  register: (name: string, email: string, phone: string, role?: AuthRole, extraDetails?: Record<string, any>) => void;
  signOut: () => void;
  activeLandingSection: string;
  setActiveLandingSection: (section: string) => void;
  activePersona: 'Ananya (Woman)' | 'Dr. Priya (Doctor)' | 'Maya Raman (Org VP)';
  switchPersona: (persona: 'Ananya (Woman)' | 'Dr. Priya (Doctor)' | 'Maya Raman (Org VP)') => void;

  // Signature Pattern Intelligence
  personalBaseline: PersonalHealthBaseline;
  patternDetections: PatternIntelligenceDetection[];
  conditionTracks: ConditionAwarenessTrack[];
  updateConditionTrack: (trackId: string, updates: Partial<ConditionAwarenessTrack>) => void;

  // Fitness 30-60-90 Day Plans
  fitnessPlans: FitnessImprovementPlan[];
  activeFitnessPlanHorizon: 30 | 60 | 90;
  setActiveFitnessPlanHorizon: (h: 30 | 60 | 90) => void;

  // Indian Nutrition & Food Logs
  indianFoodCatalog: IndianFoodItem[];
  loggedFoods: FoodLogEntry[];
  logIndianFood: (foodItem: IndianFoodItem, mealType: FoodLogEntry['mealType'], quantity: number, notes?: string) => void;
  deleteLoggedFood: (id: string) => void;

  // Personal Health Timeline
  healthTimeline: HealthTimelineEvent[];
  addHealthTimelineEvent: (event: HealthTimelineEvent) => void;

  // Shared Multilingual Voice Preference
  voiceLanguage: SupportedLanguage;
  setVoiceLanguage: (lang: SupportedLanguage) => void;

  // Real Playable Soundscapes & Sleep Music
  currentSoundscape: SoundscapeTrack | null;
  isSoundscapePlaying: boolean;
  playSoundscape: (track: SoundscapeTrack) => void;
  toggleSoundscape: (track?: SoundscapeTrack) => void;
  stopSoundscape: () => void;

  // Naari Care Fund
  careFundDonations: CareFundDonation[];
  makeDonation: (donationData: {
    donorName: string;
    isAnonymous: boolean;
    email?: string;
    amount: number;
    frequency: 'one_time' | 'monthly';
    cause: 'healthcare_assistance' | 'menstrual_dignity' | 'general_pool';
    paymentMethod: 'UPI' | 'Card' | 'NetBanking';
    panNumber?: string;
  }) => CareFundDonation;
  beneficiaryApplications: BeneficiaryApplication[];
  submitBeneficiaryApplication: (appData: {
    applicantInitials: string;
    applicantFullName: string;
    age: number;
    location: string;
    conditionCategory: BeneficiaryApplication['conditionCategory'];
    medicalRequirementSummary: string;
    requestedAmount: number;
    hospitalDetails: BeneficiaryApplication['hospitalDetails'];
    documents: BeneficiaryApplication['documents'];
    consentSigned: boolean;
  }) => BeneficiaryApplication;
  appealBeneficiaryApplication: (appId: string, appealNotes: string) => void;
  reviewBeneficiaryApplication: (appId: string, decision: 'approved' | 'rejected' | 'under_review', notes?: string, approvedAmount?: number) => void;
  disburseHospitalPayment: (appId: string, transactionRef: string) => boolean;
  ruralDistributions: RuralDistributionBatch[];
  addRuralDistributionBatch: (batchData: Omit<RuralDistributionBatch, 'id' | 'status'>) => void;
  updateRuralDistributionStatus: (batchId: string, status: RuralDistributionBatch['status']) => void;
  careFundAuditLogs: CareFundAuditLogEntry[];
  careFundStats: CareFundStats;
  realtimePulse: string;
  isRealtimeConnected: boolean;
  simulateExternalDonationWebhook: (amount: number, donorName: string, cause: CareFundDonation['cause']) => void;

  // Health Reminders (TARA Agent & Daily Wellness)
  reminders: HealthReminder[];
  addReminder: (reminder: Omit<HealthReminder, 'id' | 'createdAt' | 'completed'>) => HealthReminder;
  toggleReminder: (id: string) => void;
  deleteReminder: (id: string) => void;

  // Marketplace Category Filter (shared so TARA can open exact categories)
  marketplaceCategory: string;
  setMarketplaceCategory: (category: string) => void;
}

const NaariContext = createContext<NaariContextType | undefined>(undefined);

export const NaariProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [activePortal, setActivePortal] = useState<PortalType>('landing');
  const [activeWomensPage, setActiveWomensPage] = useState<WomensPageId>('dashboard');
  const [marketplaceCategory, setMarketplaceCategory] = useState<string>('All');
  const [voiceLanguage, setVoiceLanguageState] = useState<SupportedLanguage>(() => {
    try {
      const saved = localStorage.getItem('naari_voice_language') || localStorage.getItem('naari_preferred_language');
      if (saved === 'kn' || saved === 'hi' || saved === 'en') {
        return saved as SupportedLanguage;
      }
    } catch (e) {}
    return 'en';
  });

  const setVoiceLanguage = (lang: SupportedLanguage) => {
    setVoiceLanguageState(lang);
    try {
      localStorage.setItem('naari_voice_language', lang);
      localStorage.setItem('naari_preferred_language', lang);
    } catch (e) {}
  };
  const [user, setUser] = useState<UserProfile>(initialUserProfile);
  const [currentSoundscape, setCurrentSoundscape] = useState<SoundscapeTrack | null>(null);
  const [isSoundscapePlaying, setIsSoundscapePlaying] = useState<boolean>(false);

  useEffect(() => {
    soundscapeAudioEngine.onPlay(() => {
      setIsSoundscapePlaying(true);
      const state = soundscapeAudioEngine.getState();
      if (state.currentTrack) setCurrentSoundscape(state.currentTrack);
    });

    soundscapeAudioEngine.onPause(() => {
      setIsSoundscapePlaying(false);
    });

    soundscapeAudioEngine.onStop(() => {
      setIsSoundscapePlaying(false);
      setCurrentSoundscape(null);
    });
  }, []);

  const playSoundscape = (track: SoundscapeTrack) => {
    setCurrentSoundscape(track);
    soundscapeAudioEngine.play(track);
  };

  const toggleSoundscape = (track?: SoundscapeTrack) => {
    if (track && (!currentSoundscape || currentSoundscape.id !== track.id)) {
      playSoundscape(track);
      return;
    }
    soundscapeAudioEngine.toggle(track);
  };

  const stopSoundscape = () => {
    soundscapeAudioEngine.stop();
    setCurrentSoundscape(null);
    setIsSoundscapePlaying(false);
  };
  const [dailyLogs, setDailyLogs] = useState<DailyLog[]>(sampleDailyLogs);
  const [pcosData, setPcosData] = useState<PCOSScreening>(samplePCOSScreening);
  const [labReports, setLabReports] = useState<LabReport[]>(sampleLabReports);
  const [missions, setMissions] = useState<DailyMission[]>(initialDailyMissions);
  const [consultations, setConsultations] = useState<ConsultationRecord[]>(sampleConsultations);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [orgData, setOrgData] = useState<OrganisationAnalytics>(sampleOrganisationAnalytics);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [isOnboardingOpen, setIsOnboardingOpen] = useState<boolean>(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState<boolean>(false);
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(true);
  const [activeLandingSection, setActiveLandingSection] = useState<string>('hero');
  const [activePersona, setActivePersona] = useState<'Ananya (Woman)' | 'Dr. Priya (Doctor)' | 'Maya Raman (Org VP)'>('Ananya (Woman)');

  // Signature Pattern Intelligence State
  const [personalBaseline] = useState<PersonalHealthBaseline>(samplePersonalBaseline);
  const [patternDetections] = useState<PatternIntelligenceDetection[]>(samplePatternDetections);
  const [conditionTracks, setConditionTracks] = useState<ConditionAwarenessTrack[]>(sampleConditionAwarenessTracks);

  // Fitness Plans State
  const [fitnessPlans] = useState<FitnessImprovementPlan[]>(sampleFitnessPlans);
  const [activeFitnessPlanHorizon, setActiveFitnessPlanHorizon] = useState<30 | 60 | 90>(30);

  // Indian Food State
  const [indianFoodCatalog] = useState<IndianFoodItem[]>(sampleIndianFoods);
  const [loggedFoods, setLoggedFoods] = useState<FoodLogEntry[]>(sampleFoodLogs);

  // Health Timeline State
  const [healthTimeline, setHealthTimeline] = useState<HealthTimelineEvent[]>(sampleHealthTimeline);

  // Health Reminders State (Persisted)
  const [reminders, setReminders] = useState<HealthReminder[]>(() => {
    try {
      const saved = localStorage.getItem('naari_health_reminders');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch (e) {}
    return [
      {
        id: 'rem_default_01',
        title: 'Evening Magnesium & Chamomile Wind-Down',
        timeLabel: '09:30 PM Daily',
        category: 'sleep',
        completed: false,
        createdAt: '2026-11-28T08:00:00Z',
        source: 'user',
      },
      {
        id: 'rem_default_02',
        title: 'Myo-Inositol (40:1) Before Dinner',
        timeLabel: '07:45 PM Daily',
        category: 'medication',
        completed: false,
        createdAt: '2026-11-28T08:00:00Z',
        source: 'user',
      },
    ];
  });

  useEffect(() => {
    try {
      localStorage.setItem('naari_health_reminders', JSON.stringify(reminders));
    } catch (e) {}
  }, [reminders]);

  const addReminder = (
    reminderData: Omit<HealthReminder, 'id' | 'createdAt' | 'completed'>
  ): HealthReminder => {
    const newReminder: HealthReminder = {
      ...reminderData,
      id: `rem_${Date.now()}`,
      completed: false,
      createdAt: new Date().toISOString(),
    };
    setReminders(prev => [newReminder, ...prev]);
    addToast('success', 'Reminder Saved', `${newReminder.title} (${newReminder.timeLabel})`);
    return newReminder;
  };

  const toggleReminder = (id: string) => {
    setReminders(prev =>
      prev.map(r => (r.id === id ? { ...r, completed: !r.completed } : r))
    );
  };

  const deleteReminder = (id: string) => {
    setReminders(prev => prev.filter(r => r.id !== id));
    addToast('info', 'Reminder Removed', 'Updated your wellness reminders.');
  };

  // Naari Care Fund State
  const [careFundDonations, setCareFundDonations] = useState<CareFundDonation[]>(initialCareFundDonations);
  const [beneficiaryApplications, setBeneficiaryApplications] = useState<BeneficiaryApplication[]>(initialBeneficiaryApplications);
  const [ruralDistributions, setRuralDistributions] = useState<RuralDistributionBatch[]>(initialRuralDistributions);
  const [careFundAuditLogs, setCareFundAuditLogs] = useState<CareFundAuditLogEntry[]>(initialCareFundAuditLogs);
  const [realtimePulse, setRealtimePulse] = useState<string>(() => careFundRealtimeService.getLiveStatus().lastUpdateTimestamp);
  const [isRealtimeConnected, setIsRealtimeConnected] = useState<boolean>(true);

  useEffect(() => {
    // Register initial transactions in idempotency registry
    initialCareFundDonations.forEach(d => {
      careFundRealtimeService.registerTransactionIdempotently(d.transactionRef);
    });

    // Real-time synchronization subscription (cross-tab & live updates)
    const unsubscribe = careFundRealtimeService.subscribe((event) => {
      setRealtimePulse(event.timestamp);
      setIsRealtimeConnected(true);

      if (event.type === 'DONATION_VERIFIED' && event.payload) {
        setCareFundDonations(prev => {
          if (prev.some(d => d.transactionRef === event.transactionRef)) return prev;
          return [event.payload, ...prev];
        });
      } else if (event.type === 'HOSPITAL_DISBURSEMENT_COMPLETED' && event.payload) {
        setBeneficiaryApplications(prev =>
          prev.map(a => a.id === event.payload.app.id ? { ...a, status: 'disbursed', disbursementRef: event.payload.transactionRef } : a)
        );
      } else if (event.type === 'RURAL_KITS_DISPATCHED' && event.payload) {
        setRuralDistributions(prev => {
          if (prev.some(b => b.id === event.payload.id)) return prev;
          return [event.payload, ...prev];
        });
      }
    });

    return () => unsubscribe();
  }, []);

  // Persistent Period Records State
  const [periodRecords, setPeriodRecords] = useState<PeriodRecord[]>(() => {
    try {
      const saved = localStorage.getItem('naari_period_records');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch (e) {
      console.error('Failed to load period records:', e);
    }
    return initialPeriodRecords;
  });

  useEffect(() => {
    try {
      localStorage.setItem('naari_period_records', JSON.stringify(periodRecords));
    } catch (e) {
      console.error('Failed to persist period records:', e);
    }
  }, [periodRecords]);

  // Helper date utilities using local timezone
  const parseLocalDate = (dateStr: string): Date => {
    const parts = dateStr.split('-').map(Number);
    return new Date(parts[0], parts[1] - 1, parts[2]);
  };

  const formatDateLocal = (d: Date): string => {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  };

  const addDaysToDate = (dateStr: string, days: number): string => {
    const d = parseLocalDate(dateStr);
    d.setDate(d.getDate() + days);
    return formatDateLocal(d);
  };

  const getDaysDiff = (startStr: string, endStr: string): number => {
    const d1 = parseLocalDate(startStr);
    const d2 = parseLocalDate(endStr);
    return Math.round((d2.getTime() - d1.getTime()) / (1000 * 60 * 60 * 24));
  };

  // Dynamic Cycle Statistics calculated from actual recorded history
  const calculateDynamicCycleStats = (): DynamicCycleStats => {
    const sorted = [...periodRecords].sort((a, b) => a.startDate.localeCompare(b.startDate));

    // Calculate intervals between consecutive start dates
    const intervals: number[] = [];
    for (let i = 1; i < sorted.length; i++) {
      const diff = getDaysDiff(sorted[i - 1].startDate, sorted[i].startDate);
      if (diff >= 18 && diff <= 65) {
        intervals.push(diff);
      }
    }

    const averageCycleLength = intervals.length > 0
      ? Math.round(intervals.reduce((sum, v) => sum + v, 0) / intervals.length)
      : (user.cycleDetails.averageCycleLength || 28);

    const bleedDurations = sorted
      .map(r => getDaysDiff(r.startDate, r.endDate) + 1)
      .filter(d => d >= 1 && d <= 12);

    const averagePeriodLength = bleedDurations.length > 0
      ? Math.round(bleedDurations.reduce((sum, v) => sum + v, 0) / bleedDurations.length)
      : (user.cycleDetails.periodLength || 5);

    const latestRecord = sorted[sorted.length - 1];
    const lastPeriodStartDate = latestRecord ? latestRecord.startDate : user.cycleDetails.lastPeriodStartDate;

    const nextPredictedPeriodStartDate = addDaysToDate(lastPeriodStartDate, averageCycleLength);
    const nextPredictedPeriodEndDate = addDaysToDate(nextPredictedPeriodStartDate, averagePeriodLength - 1);

    // Ovulation is approximately 14 days before next predicted period
    const predictedOvulationDate = addDaysToDate(nextPredictedPeriodStartDate, -14);

    // Fertile window: 5 days prior to ovulation to 1 day post-ovulation
    const fertileWindowStart = addDaysToDate(predictedOvulationDate, -5);
    const fertileWindowEnd = addDaysToDate(predictedOvulationDate, 1);

    let cycleRegularity: DynamicCycleStats['cycleRegularity'] = 'Regular (Predictable)';
    if (intervals.length >= 2) {
      const mean = intervals.reduce((a, b) => a + b, 0) / intervals.length;
      const variance = intervals.reduce((sum, v) => sum + Math.pow(v - mean, 2), 0) / intervals.length;
      const stdDev = Math.sqrt(variance);
      if (stdDev > 4) {
        cycleRegularity = 'Irregular (Dynamic Tracking)';
      } else if (stdDev > 2) {
        cycleRegularity = 'Mild Variation (±2-3 Days)';
      }
    }

    return {
      averageCycleLength,
      averagePeriodLength,
      lastPeriodStartDate,
      nextPredictedPeriodStartDate,
      nextPredictedPeriodEndDate,
      predictedOvulationDate,
      fertileWindowStart,
      fertileWindowEnd,
      cycleRegularity,
      recordedCyclesCount: sorted.length,
    };
  };

  const dynamicCycleStats = calculateDynamicCycleStats();

  // Dynamic Cycle Calculations across Naari for Today
  const calculateCycleInfo = () => {
    const today = parseLocalDate('2026-11-28');
    const lastPeriod = parseLocalDate(dynamicCycleStats.lastPeriodStartDate);
    const diffTime = today.getTime() - lastPeriod.getTime();
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24)) + 1;
    const cycleDay = diffDays > 0 ? ((diffDays - 1) % dynamicCycleStats.averageCycleLength) + 1 : 1;

    let currentCyclePhase: CyclePhase = 'Follicular';
    if (cycleDay <= dynamicCycleStats.averagePeriodLength) {
      currentCyclePhase = 'Menstrual';
    } else if (cycleDay <= Math.floor(dynamicCycleStats.averageCycleLength * 0.46)) {
      currentCyclePhase = 'Follicular';
    } else if (cycleDay <= Math.floor(dynamicCycleStats.averageCycleLength * 0.58)) {
      currentCyclePhase = 'Ovulatory';
    } else {
      currentCyclePhase = 'Luteal';
    }

    const daysUntilNext = Math.max(0, dynamicCycleStats.averageCycleLength - cycleDay);

    return { cycleDay, currentCyclePhase, daysUntilNextPeriod: daysUntilNext };
  };

  const { cycleDay, currentCyclePhase, daysUntilNextPeriod } = calculateCycleInfo();

  // CRUD for Period Records
  const addPeriodRecord = (recordData: Omit<PeriodRecord, 'id' | 'createdAt'>) => {
    if (!recordData.startDate || !recordData.endDate) {
      return { success: false, error: 'Both start and end dates are required.' };
    }
    if (recordData.startDate > recordData.endDate) {
      return { success: false, error: 'Period end date cannot be earlier than start date.' };
    }
    const isOverlapping = periodRecords.some(r =>
      recordData.startDate <= r.endDate && r.startDate <= recordData.endDate
    );
    if (isOverlapping) {
      return { success: false, error: 'This date range overlaps with an existing recorded period.' };
    }

    const newRecord: PeriodRecord = {
      ...recordData,
      id: `prd_rec_${Date.now()}`,
      createdAt: new Date().toISOString(),
    };

    setPeriodRecords(prev => [...prev, newRecord].sort((a, b) => a.startDate.localeCompare(b.startDate)));
    addToast('success', 'Period Logged', `Period recorded from ${recordData.startDate} to ${recordData.endDate}`);
    return { success: true };
  };

  const updatePeriodRecord = (id: string, updates: Partial<PeriodRecord>) => {
    const existing = periodRecords.find(r => r.id === id);
    if (!existing) return { success: false, error: 'Record not found.' };

    const targetStart = updates.startDate || existing.startDate;
    const targetEnd = updates.endDate || existing.endDate;

    if (targetStart > targetEnd) {
      return { success: false, error: 'Period end date cannot be earlier than start date.' };
    }

    const isOverlapping = periodRecords.some(r =>
      r.id !== id && targetStart <= r.endDate && r.startDate <= targetEnd
    );
    if (isOverlapping) {
      return { success: false, error: 'The updated date range overlaps with another recorded period.' };
    }

    setPeriodRecords(prev =>
      prev.map(r => r.id === id ? { ...r, ...updates } : r)
          .sort((a, b) => a.startDate.localeCompare(b.startDate))
    );
    addToast('success', 'Period Record Updated', `Saved changes for period starting ${targetStart}`);
    return { success: true };
  };

  const deletePeriodRecord = (id: string) => {
    const record = periodRecords.find(r => r.id === id);
    setPeriodRecords(prev => prev.filter(r => r.id !== id));
    addToast('info', 'Period Record Removed', record ? `Deleted record starting ${record.startDate}` : undefined);
    return { success: true };
  };

  const todayLog: DailyLog = dailyLogs.find(l => l.date === '2026-11-28') || {
    date: '2026-11-28',
    flow: 'none',
    cramps: 0,
    painLevel: 1,
    painLocations: [],
    spottingIntermenstrual: false,
    mood: 'energetic',
    energyLevel: 'High',
    sleepQuality: 'Restful',
    stressScore: 3,
    temperature: 36.4,
    cervicalMucus: 'creamy',
    fertilityMarkers: {
      cervicalPosition: 'medium',
      bbtBiphasicConfirmed: false,
      lhTestStrip: 'negative',
    },
    symptoms: ['High Energy', 'Mental Clarity', 'Skin Glowing'],
    waterIntakeLiters: 2.2,
    notes: 'Follicular phase strength workout & seed cycling active.',
  };

  const addToast = (type: 'success' | 'info' | 'warning', title: string, message?: string) => {
    const id = Math.random().toString(36).substring(2, 9);
    setToasts(prev => [...prev, { id, type, title, message }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 4500);
  };

  const removeToast = (id: string) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  };

  const updateUser = (updates: Partial<UserProfile>) => {
    setUser(prev => ({ ...prev, ...updates }));
    addToast('success', 'Profile Updated', 'Your health parameters and preferences have been updated.');
  };

  const logToday = (logUpdates: Partial<DailyLog>) => {
    setDailyLogs(prev => {
      const exists = prev.find(l => l.date === '2026-11-28');
      if (exists) {
        return prev.map(l => (l.date === '2026-11-28' ? { ...l, ...logUpdates } : l));
      }
      return [{ ...todayLog, ...logUpdates }, ...prev];
    });
    addToast('success', 'Daily Symptom Logged', 'Pattern Intelligence Engine cross-referenced your baseline.');
  };

  const updatePCOS = (updates: Partial<PCOSScreening>) => {
    setPcosData(prev => ({ ...prev, ...updates }));
    addToast('success', 'PCOS Screening Logged', 'Rotterdam markers updated.');
  };

  const addLabReport = (report: LabReport) => {
    setLabReports(prev => [report, ...prev]);
    addToast('success', 'Lab Report Processed', `${report.testName} parsed with plain-language explanations.`);
  };

  const completeMission = (missionId: string) => {
    const mission = missions.find(m => m.id === missionId);
    if (!mission || mission.completed) return;

    setMissions(prev =>
      prev.map(m =>
        m.id === missionId ? { ...m, completed: true, current: m.target } : m
      )
    );
    setUser(prev => ({ ...prev, gemsBalance: prev.gemsBalance + mission.gemsReward }));

    try {
      confetti({
        particleCount: 50,
        spread: 60,
        origin: { y: 0.8 },
        colors: ['#EE4274', '#9466D5', '#F5D6CE', '#FED7E2'],
      });
    } catch (e) {}

    addToast('success', `Mission Complete! +${mission.gemsReward} Gems`, mission.title);
  };

  const bookConsultation = (doctorId: string, date: string, timeSlot: string, symptoms: string[]) => {
    const newConsultation: ConsultationRecord = {
      id: `cons_${Date.now()}`,
      doctorId,
      doctorName: doctorId === 'doc_priya_01' ? 'Dr. Priya Sengupta' : 'Dr. Kavita Radhakrishnan',
      patientId: user.id,
      patientName: user.name,
      patientAge: user.age,
      date,
      timeSlot,
      status: 'upcoming',
      chiefComplaints: symptoms,
      clinicalObservations: 'Initial telemedicine consultation scheduled. Health records shared under explicit patient consent.',
      diagnosis: 'Awaiting clinical evaluation',
      prescriptions: [],
      lifestyleDirectives: ['Hydrate well before consultation', 'Have recent lab PDFs on standby'],
      followUpDate: 'To be determined',
      consentGranted: true,
    };

    setConsultations(prev => [newConsultation, ...prev]);
    addToast('success', 'Appointment Confirmed', `Scheduled with ${newConsultation.doctorName} for ${date} at ${timeSlot}.`);
  };

  const updateConsultation = (id: string, updates: Partial<ConsultationRecord>) => {
    setConsultations(prev =>
      prev.map(c => (c.id === id ? { ...c, ...updates } : c))
    );
    addToast('success', 'Clinical Note Updated', 'Consultation summary and prescriptions saved.');
  };

  const addToCart = (product: MarketplaceProduct) => {
    setCart(prev => {
      const existing = prev.find(item => item.product.id === product.id);
      if (existing) {
        return prev.map(item =>
          item.product.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [...prev, { product, quantity: 1 }];
    });
    addToast('success', 'Added to Sanctuary Cart', product.name);
  };

  const removeFromCart = (productId: string) => {
    setCart(prev => prev.filter(item => item.product.id !== productId));
  };

  const updateCartQuantity = (productId: string, delta: number) => {
    setCart(prev =>
      prev
        .map(item => {
          if (item.product.id === productId) {
            const newQty = item.quantity + delta;
            return newQty > 0 ? { ...item, quantity: newQty } : null;
          }
          return item;
        })
        .filter(Boolean) as CartItem[]
    );
  };

  const clearCart = () => setCart([]);

  const redeemReward = (gemsRequired: number, title: string): boolean => {
    if (user.gemsBalance < gemsRequired) {
      addToast('warning', 'Insufficient Naari Gems', `You need ${gemsRequired - user.gemsBalance} more gems to redeem this reward.`);
      return false;
    }

    setUser(prev => ({ ...prev, gemsBalance: prev.gemsBalance - gemsRequired }));
    try {
      confetti({
        particleCount: 80,
        spread: 90,
        origin: { y: 0.6 },
        colors: ['#EE4274', '#9466D5', '#D68975', '#FFF6F8'],
      });
    } catch (e) {}

    addToast('success', 'Reward Claimed!', `Voucher generated for "${title}". Check your registered email.`);
    return true;
  };

  const updateOrgLeaveRequest = (id: string, newStatus: 'Approved' | 'Pending Review') => {
    setOrgData(prev => ({
      ...prev,
      leaveRequests: prev.leaveRequests.map(r => (r.id === id ? { ...r, status: newStatus } : r)),
    }));
    addToast('info', 'Leave Status Updated', `Request marked as ${newStatus}.`);
  };

  const refillDispenser = (dispenserId: string) => {
    setOrgData(prev => ({
      ...prev,
      dispensers: prev.dispensers.map(d =>
        d.id === dispenserId ? { ...d, stockLevel: 100, lastRefilled: 'Today (Just Now)', lowStockAlert: false } : d
      ),
    }));
    addToast('success', 'Restroom Dispenser Refilled', 'Stock level restored to 100% capacity.');
  };

  const switchPersona = (persona: 'Ananya (Woman)' | 'Dr. Priya (Doctor)' | 'Maya Raman (Org VP)') => {
    setActivePersona(persona);
    setIsAuthenticated(true);
    if (persona === 'Ananya (Woman)') {
      setActivePortal('womens');
      addToast('info', 'Switched Persona', 'Viewing as Ananya Sharma (Personal Women’s Health Portal).');
    } else if (persona === 'Dr. Priya (Doctor)') {
      setActivePortal('doctor');
      addToast('info', 'Switched Persona', 'Viewing as Dr. Priya Sengupta (Clinical OB-GYN Portal).');
    } else {
      setActivePortal('organisation');
      addToast('info', 'Switched Persona', 'Viewing as Maya Raman (NovaTech Enterprise Wellness Portal).');
    }
  };

  const login = (emailOrPhone: string, passwordOrOtp?: string, role: AuthRole = 'woman') => {
    setIsAuthenticated(true);
    if (role === 'doctor') {
      setActivePortal('doctor');
      setActivePersona('Dr. Priya (Doctor)');
      addToast('success', 'Doctor Portal Access Granted', 'Welcome back, Dr. Priya Sengupta (Senior Consultant OB-GYN).');
    } else if (role === 'organisation') {
      setActivePortal('organisation');
      setActivePersona('Maya Raman (Org VP)');
      addToast('success', 'Corporate Portal Access Granted', 'Welcome back, Maya Raman (VP People & Campus Wellness).');
    } else {
      setActivePortal('womens');
      setActivePersona('Ananya (Woman)');
      addToast('success', 'Authenticated Successfully', `Welcome back, ${user.name}!`);
    }
  };

  const register = (
    name: string,
    email: string,
    phone: string,
    role: AuthRole = 'woman',
    extraDetails?: Record<string, any>
  ) => {
    setIsAuthenticated(true);
    if (role === 'doctor') {
      setActivePortal('doctor');
      setActivePersona('Dr. Priya (Doctor)');
      addToast('success', 'Clinical Practice Registered', `Welcome Dr. ${name}! Clinical dashboard, patient reviews & consultations activated.`);
    } else if (role === 'organisation') {
      if (name) {
        setOrgData(prev => ({
          ...prev,
          orgName: name,
          orgType: extraDetails?.orgType || prev.orgType,
          totalFemaleWorkforce: extraDetails?.workforce ? Number(extraDetails.workforce) : prev.totalFemaleWorkforce,
        }));
      }
      setActivePortal('organisation');
      setActivePersona('Maya Raman (Org VP)');
      addToast('success', 'Enterprise Account Created', `Welcome ${name}! Corporate workforce wellness suite, dispensers & leave analytics ready.`);
    } else {
      setUser(prev => ({ ...prev, name, email, phone }));
      setActivePortal('womens');
      setActivePersona('Ananya (Woman)');
      addToast('success', 'Account Created', `Welcome to NAARI, ${name}! Your personal health sanctuary is initialized.`);
    }
  };

  const signOut = () => {
    setIsAuthenticated(false);
    setActivePortal('landing');
    addToast('info', 'Signed Out Successfully', 'Your clinical data is securely encrypted.');
  };

  const updateConditionTrack = (trackId: string, updates: Partial<ConditionAwarenessTrack>) => {
    setConditionTracks(prev =>
      prev.map(t => (t.id === trackId ? { ...t, ...updates } : t))
    );
    addToast('success', 'Condition Tracker Updated', 'Clinical symptom logs updated.');
  };

  const logIndianFood = (foodItem: IndianFoodItem, mealType: FoodLogEntry['mealType'], quantity: number, notes?: string) => {
    const newEntry: FoodLogEntry = {
      id: `fl_${Date.now()}`,
      date: '2026-11-28',
      mealType,
      foodItem,
      quantity,
      notes,
    };
    setLoggedFoods(prev => [newEntry, ...prev]);
    addToast('success', 'Food Logged', `${quantity}x ${foodItem.name} logged under ${mealType}.`);
  };

  const deleteLoggedFood = (id: string) => {
    setLoggedFoods(prev => prev.filter(f => f.id !== id));
  };

  const addHealthTimelineEvent = (event: HealthTimelineEvent) => {
    setHealthTimeline(prev => [event, ...prev]);
    addToast('success', 'Timeline Milestone Added', event.title);
  };

  // Derived live Care Fund statistics (no hardcoded or fake numbers)
  const careFundStats: CareFundStats = {
    totalDonationsRaised: careFundDonations
      .filter(d => d.paymentStatus === 'verified')
      .reduce((sum, d) => sum + d.amount, 0),
    healthcareAssistanceDisbursed: beneficiaryApplications
      .filter(a => a.status === 'disbursed')
      .reduce((sum, a) => sum + (a.approvedAmount || a.requestedAmount), 0),
    menstrualDignityDisbursed: ruralDistributions
      .filter(r => r.status === 'dispatched' || r.status === 'distributed')
      .reduce((sum, r) => sum + r.totalCost, 0),
    get totalDisbursed() {
      return this.healthcareAssistanceDisbursed + this.menstrualDignityDisbursed;
    },
    get availableBalance() {
      return Math.max(0, this.totalDonationsRaised - this.totalDisbursed);
    },
    beneficiariesSupportedCount: beneficiaryApplications.filter(a => a.status === 'disbursed' || a.status === 'approved').length,
    hygieneKitsDistributedCount: ruralDistributions
      .filter(r => r.status === 'dispatched' || r.status === 'distributed')
      .reduce((sum, r) => sum + r.kitsCount, 0),
  };

  const makeDonation = (donationData: {
    donorName: string;
    isAnonymous: boolean;
    email?: string;
    amount: number;
    frequency: 'one_time' | 'monthly';
    cause: 'healthcare_assistance' | 'menstrual_dignity' | 'general_pool';
    paymentMethod: 'UPI' | 'Card' | 'NetBanking';
    panNumber?: string;
  }): CareFundDonation => {
    const receiptNum = `NCF-REC-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
    const txRef = `${donationData.paymentMethod}-RZP-${Date.now().toString().slice(-8)}`;

    // Real-Time Idempotency Check: Prevent duplicate counting
    const isNewTx = careFundRealtimeService.registerTransactionIdempotently(txRef);
    if (!isNewTx) {
      addToast('warning', 'Duplicate Payment Ignored', `Transaction ${txRef} was already registered and counted.`);
      return careFundDonations[0];
    }

    const newDonation: CareFundDonation = {
      id: `don_${Date.now()}`,
      donorName: donationData.isAnonymous ? 'Anonymous Donor' : donationData.donorName,
      isAnonymous: donationData.isAnonymous,
      email: donationData.email,
      amount: donationData.amount,
      frequency: donationData.frequency,
      cause: donationData.cause,
      paymentMethod: donationData.paymentMethod,
      transactionRef: txRef,
      receiptNumber: receiptNum,
      date: new Date().toISOString().split('T')[0],
      panNumber: donationData.panNumber,
      isTaxExemptEligible: !!donationData.panNumber,
      paymentStatus: 'verified',
    };

    setCareFundDonations(prev => [newDonation, ...prev]);

    const hash = '0x' + Array.from({ length: 64 }, () => Math.floor(Math.random() * 16).toString(16)).join('');
    const newAuditLog: CareFundAuditLogEntry = {
      id: `aud_${Date.now()}`,
      timestamp: new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' }) + ' IST',
      action: 'donation_received',
      actor: `${newDonation.donorName} (${donationData.paymentMethod} Sandbox)`,
      amount: newDonation.amount,
      referenceId: txRef,
      immutableHash: hash,
      details: `Verified donation of ₹${newDonation.amount.toLocaleString('en-IN')} for ${donationData.cause.replace(/_/g, ' ')}. Receipt #${receiptNum}.`,
    };
    setCareFundAuditLogs(prev => [newAuditLog, ...prev]);

    // Broadcast live event across all active tabs/views
    careFundRealtimeService.broadcastDonationVerified(newDonation);

    try {
      confetti({
        particleCount: 50,
        spread: 60,
        origin: { y: 0.7 },
        colors: ['#a78bfa', '#f472b6', '#fef08a'],
      });
    } catch (e) {}

    addToast('success', 'Donation Confirmed!', `Thank you for contributing ₹${donationData.amount.toLocaleString('en-IN')}. Receipt ${receiptNum} issued.`);
    return newDonation;
  };

  const submitBeneficiaryApplication = (appData: {
    applicantInitials: string;
    applicantFullName: string;
    age: number;
    location: string;
    conditionCategory: BeneficiaryApplication['conditionCategory'];
    medicalRequirementSummary: string;
    requestedAmount: number;
    hospitalDetails: BeneficiaryApplication['hospitalDetails'];
    documents: BeneficiaryApplication['documents'];
    consentSigned: boolean;
  }): BeneficiaryApplication => {
    const newApp: BeneficiaryApplication = {
      ...appData,
      id: `app_ben_${Date.now().toString().slice(-4)}`,
      status: 'submitted',
      submissionDate: new Date().toISOString().split('T')[0],
      appealSubmitted: false,
    };
    setBeneficiaryApplications(prev => [newApp, ...prev]);

    const hash = '0x' + Array.from({ length: 64 }, () => Math.floor(Math.random() * 16).toString(16)).join('');
    const newAuditLog: CareFundAuditLogEntry = {
      id: `aud_${Date.now()}`,
      timestamp: new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' }) + ' IST',
      action: 'appeal_reviewed',
      actor: `Beneficiary Self-Application (${newApp.applicantInitials})`,
      amount: newApp.requestedAmount,
      referenceId: newApp.id,
      immutableHash: hash,
      details: `New medical assistance application submitted for ${newApp.conditionCategory.replace(/_/g, ' ')} (${newApp.hospitalDetails.hospitalName}).`,
    };
    setCareFundAuditLogs(prev => [newAuditLog, ...prev]);

    addToast('success', 'Application Submitted', `Application #${newApp.id} submitted for review.`);
    return newApp;
  };

  const appealBeneficiaryApplication = (appId: string, appealNotes: string) => {
    setBeneficiaryApplications(prev =>
      prev.map(app => {
        if (app.id === appId) {
          return {
            ...app,
            status: 'under_review',
            appealSubmitted: true,
            appealNotes,
            reviewNotes: (app.reviewNotes || '') + `\n[Reconsideration Requested]: ${appealNotes}`,
          };
        }
        return app;
      })
    );

    const hash = '0x' + Array.from({ length: 64 }, () => Math.floor(Math.random() * 16).toString(16)).join('');
    setCareFundAuditLogs(prev => [
      {
        id: `aud_${Date.now()}`,
        timestamp: new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' }) + ' IST',
        action: 'appeal_reviewed',
        actor: 'Applicant / Beneficiary Advocate',
        referenceId: appId,
        immutableHash: hash,
        details: `Appeal lodged for Application #${appId}. Note: "${appealNotes.slice(0, 80)}..."`,
      },
      ...prev,
    ]);

    addToast('info', 'Appeal Submitted', `Reconsideration request for Application #${appId} lodged.`);
  };

  const reviewBeneficiaryApplication = (
    appId: string,
    decision: 'approved' | 'rejected' | 'under_review',
    notes?: string,
    approvedAmount?: number
  ) => {
    setBeneficiaryApplications(prev =>
      prev.map(app => {
        if (app.id === appId) {
          return {
            ...app,
            status: decision,
            reviewNotes: notes || app.reviewNotes,
            approvedAmount: decision === 'approved' ? (approvedAmount || app.requestedAmount) : app.approvedAmount,
            rejectionReason: decision === 'rejected' ? notes : undefined,
          };
        }
        return app;
      })
    );

    const hash = '0x' + Array.from({ length: 64 }, () => Math.floor(Math.random() * 16).toString(16)).join('');
    setCareFundAuditLogs(prev => [
      {
        id: `aud_${Date.now()}`,
        timestamp: new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' }) + ' IST',
        action: decision === 'approved' ? 'application_approved' : 'application_rejected',
        actor: 'Dr. Priya Sengupta (Naari Medical Board)',
        amount: approvedAmount,
        referenceId: appId,
        immutableHash: hash,
        details: `Application #${appId} marked as ${decision}. ${notes ? `Notes: ${notes}` : ''}`,
      },
      ...prev,
    ]);

    addToast(
      decision === 'approved' ? 'success' : decision === 'rejected' ? 'warning' : 'info',
      `Application ${decision.toUpperCase()}`,
      `Application #${appId} status updated to ${decision}.`
    );
  };

  const disburseHospitalPayment = (appId: string, transactionRef: string): boolean => {
    const target = beneficiaryApplications.find(a => a.id === appId);
    if (!target) return false;

    const amount = target.approvedAmount || target.requestedAmount;
    if (careFundStats.availableBalance < amount) {
      addToast('warning', 'Insufficient Balance', `Available balance (₹${careFundStats.availableBalance.toLocaleString('en-IN')}) is less than grant amount (₹${amount.toLocaleString('en-IN')}).`);
      return false;
    }

    const todayStr = new Date().toISOString().split('T')[0];
    setBeneficiaryApplications(prev =>
      prev.map(app => {
        if (app.id === appId) {
          return {
            ...app,
            status: 'disbursed',
            disbursementRef: transactionRef,
            disbursementDate: todayStr,
            disbursedHospitalAccount: `${target.hospitalDetails.hospitalName} - A/C ${target.hospitalDetails.accountNumber.slice(-4)} (${target.hospitalDetails.ifscCode})`,
          };
        }
        return app;
      })
    );

    const hash = '0x' + Array.from({ length: 64 }, () => Math.floor(Math.random() * 16).toString(16)).join('');
    setCareFundAuditLogs(prev => [
      {
        id: `aud_${Date.now()}`,
        timestamp: new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' }) + ' IST',
        action: 'hospital_payment_disbursed',
        actor: 'Dr. Priya Sengupta (Clinical Admin)',
        amount,
        referenceId: transactionRef,
        immutableHash: hash,
        details: `Direct bank disbursement of ₹${amount.toLocaleString('en-IN')} to ${target.hospitalDetails.hospitalName} for Beneficiary ${target.applicantInitials} (App #${appId}).`,
      },
      ...prev,
    ]);

    addToast('success', 'Hospital Payment Disbursed', `₹${amount.toLocaleString('en-IN')} transferred directly to ${target.hospitalDetails.hospitalName}. Ref: ${transactionRef}`);
    careFundRealtimeService.broadcastHospitalDisbursement(target, transactionRef, amount);
    return true;
  };

  const addRuralDistributionBatch = (batchData: Omit<RuralDistributionBatch, 'id' | 'status'>) => {
    const newBatch: RuralDistributionBatch = {
      ...batchData,
      id: `DIST-BATCH-${Date.now().toString().slice(-4)}`,
      status: 'approved',
    };
    setRuralDistributions(prev => [newBatch, ...prev]);

    const hash = '0x' + Array.from({ length: 64 }, () => Math.floor(Math.random() * 16).toString(16)).join('');
    setCareFundAuditLogs(prev => [
      {
        id: `aud_${Date.now()}`,
        timestamp: new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' }) + ' IST',
        action: 'hygiene_kits_dispatched',
        actor: 'Logistics Lead (Naari Foundation)',
        amount: newBatch.totalCost,
        referenceId: newBatch.id,
        immutableHash: hash,
        details: `Approved distribution of ${newBatch.kitsCount} ${newBatch.kitType} to ${newBatch.partnerOrg} (${newBatch.locationDistrict}, ${newBatch.state}).`,
      },
      ...prev,
    ]);

    careFundRealtimeService.broadcastRuralKitsDispatched(newBatch);
    addToast('success', 'Rural Batch Scheduled', `Batch #${newBatch.id} scheduled for ${newBatch.partnerOrg}.`);
  };

  const updateRuralDistributionStatus = (batchId: string, status: RuralDistributionBatch['status']) => {
    setRuralDistributions(prev =>
      prev.map(b => {
        if (b.id === batchId) {
          const updated = { ...b, status };
          if (status === 'dispatched' || status === 'distributed') {
            careFundRealtimeService.broadcastRuralKitsDispatched(updated);
          }
          return updated;
        }
        return b;
      })
    );
    addToast('info', 'Distribution Status Updated', `Batch #${batchId} updated to ${status}.`);
  };

  const simulateExternalDonationWebhook = (amount: number, donorName: string, cause: CareFundDonation['cause']) => {
    const txRef = `UPI-EXT-WH-${Date.now().toString().slice(-8)}`;
    const receiptNum = `NCF-REC-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
    const simulatedDonation: CareFundDonation = {
      id: `don_ext_${Date.now()}`,
      donorName,
      isAnonymous: false,
      amount,
      frequency: 'one_time',
      cause,
      paymentMethod: 'UPI',
      transactionRef: txRef,
      receiptNumber: receiptNum,
      date: new Date().toISOString().split('T')[0],
      isTaxExemptEligible: true,
      paymentStatus: 'verified',
    };

    careFundRealtimeService.registerTransactionIdempotently(txRef);
    setCareFundDonations(prev => [simulatedDonation, ...prev]);

    const hash = '0x' + Array.from({ length: 64 }, () => Math.floor(Math.random() * 16).toString(16)).join('');
    const newAuditLog: CareFundAuditLogEntry = {
      id: `aud_${Date.now()}`,
      timestamp: new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' }) + ' IST',
      action: 'donation_received',
      actor: `${donorName} (Gateway Webhook / Razorpay Realtime)`,
      amount,
      referenceId: txRef,
      immutableHash: hash,
      details: `Live verified donation webhook received: ₹${amount.toLocaleString('en-IN')} for ${cause.replace(/_/g, ' ')}.`,
    };
    setCareFundAuditLogs(prev => [newAuditLog, ...prev]);

    careFundRealtimeService.broadcastDonationVerified(simulatedDonation);
    addToast('success', 'Live Gateway Webhook Verified', `₹${amount.toLocaleString('en-IN')} credited in real-time from ${donorName}!`);
  };

  return (
    <NaariContext.Provider
      value={{
        activePortal,
        setActivePortal,
        activeWomensPage,
        setActiveWomensPage,
        user,
        updateUser,
        dailyLogs,
        logToday,
        todayLog,
        currentCyclePhase,
        cycleDay,
        daysUntilNextPeriod,
        periodRecords,
        addPeriodRecord,
        updatePeriodRecord,
        deletePeriodRecord,
        dynamicCycleStats,
        pcosData,
        updatePCOS,
        labReports,
        addLabReport,
        missions,
        completeMission,
        consultations,
        bookConsultation,
        updateConsultation,
        cart,
        addToCart,
        removeFromCart,
        updateCartQuantity,
        clearCart,
        redeemReward,
        orgData,
        updateOrgLeaveRequest,
        refillDispenser,
        toasts,
        addToast,
        removeToast,
        isOnboardingOpen,
        setIsOnboardingOpen,
        isAuthModalOpen,
        setIsAuthModalOpen,
        isAuthenticated,
        setIsAuthenticated,
        login,
        register,
        signOut,
        activeLandingSection,
        setActiveLandingSection,
        activePersona,
        switchPersona,
        personalBaseline,
        patternDetections,
        conditionTracks,
        updateConditionTrack,
        fitnessPlans,
        activeFitnessPlanHorizon,
        setActiveFitnessPlanHorizon,
        indianFoodCatalog,
        loggedFoods,
        logIndianFood,
        deleteLoggedFood,
        healthTimeline,
        addHealthTimelineEvent,
        voiceLanguage,
        setVoiceLanguage,
        currentSoundscape,
        isSoundscapePlaying,
        playSoundscape,
        toggleSoundscape,
        stopSoundscape,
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
        reminders,
        addReminder,
        toggleReminder,
        deleteReminder,
        marketplaceCategory,
        setMarketplaceCategory,
      }}
    >
      {children}
    </NaariContext.Provider>
  );
};

export const useNaari = () => {
  const context = useContext(NaariContext);
  if (!context) {
    throw new Error('useNaari must be used within a NaariProvider');
  }
  return context;
};
