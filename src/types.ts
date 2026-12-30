export type PortalType = 'landing' | 'womens' | 'doctor' | 'organisation';

export type AuthRole = 'woman' | 'doctor' | 'organisation';

export type CyclePhase = 'Menstrual' | 'Follicular' | 'Ovulatory' | 'Luteal';

export interface UserProfile {
  id: string;
  name: string;
  age: number;
  email: string;
  phone: string;
  bloodGroup: string;
  heightCm: number;
  weightKg: number;
  bmi: number;
  maritalStatus: string;
  occupation: string;
  cycleDetails: {
    averageCycleLength: number;
    periodLength: number;
    lastPeriodStartDate: string;
    regularity: 'regular' | 'irregular' | 'pcos_managed';
    contraceptiveMethod: string;
  };
  medicalHistory: {
    diagnosedConditions: string[];
    familyHistory: string[];
    allergies: string[];
    currentMedications: string[];
  };
  lifestyle: {
    sleepHoursTarget: number;
    waterGoalLiters: number;
    stressLevel: number; // 1-10
    workoutFrequencyDays: number;
    dietType: string;
  };
  privacyConsent: {
    shareWithDoctor: boolean;
    anonymizeForOrganisation: boolean;
    allowAIPredictions: boolean;
    biometricLock: boolean;
    doctorAccessGrantedTo: string[]; // doctor IDs
  };
  gemsBalance: number;
}

export interface PeriodRecord {
  id: string;
  startDate: string; // YYYY-MM-DD
  endDate: string;   // YYYY-MM-DD
  flowIntensity: 'light' | 'medium' | 'heavy';
  symptoms: string[];
  notes?: string;
  createdAt: string;
}

export interface DynamicCycleStats {
  averageCycleLength: number;
  averagePeriodLength: number;
  lastPeriodStartDate: string;
  nextPredictedPeriodStartDate: string;
  nextPredictedPeriodEndDate: string;
  predictedOvulationDate: string;
  fertileWindowStart: string;
  fertileWindowEnd: string;
  cycleRegularity: 'Regular (Predictable)' | 'Mild Variation (±2-3 Days)' | 'Irregular (Dynamic Tracking)';
  recordedCyclesCount: number;
}

export interface DailyLog {
  date: string;
  flow: 'none' | 'spotting' | 'light' | 'medium' | 'heavy';
  cramps: number; // 0 to 5
  painLevel?: number; // 0 to 10
  painLocations?: string[]; // 'Lower Abdomen', 'Lower Back', 'Pelvic Floor', 'Inner Thighs', 'Head/Migraine'
  spottingIntermenstrual?: boolean;
  mood: 'serene' | 'energetic' | 'anxious' | 'fatigued' | 'irritated' | 'focused';
  energyLevel?: 'High' | 'Steady' | 'Sluggish' | 'Exhausted';
  sleepQuality?: 'Restful' | 'Interrupted' | 'Insomnia';
  stressScore?: number; // 1-10
  temperature: number; // BBT in Celsius
  cervicalMucus: 'dry' | 'sticky' | 'creamy' | 'eggwhite';
  fertilityMarkers?: {
    cervicalPosition: 'low_firm' | 'medium' | 'high_soft';
    bbtBiphasicConfirmed: boolean;
    lhTestStrip: 'negative' | 'faint' | 'peak_positive';
  };
  postpartumMarkers?: {
    lochiaFlow: 'none' | 'rubra' | 'serosa' | 'alba';
    perinealComfort: number; // 1-5
    moodSupportNeeded: boolean;
  };
  symptoms: string[];
  waterIntakeLiters: number;
  notes?: string;
}

export interface PCOSScreening {
  rotterdamCriteria: {
    oligoAnovulation: boolean;
    hyperandrogenism: boolean;
    polycysticOvaries: boolean;
  };
  hirsutismScoreFerrimanGallwey: number; // 0-36
  acneGrade: 'Mild' | 'Moderate' | 'Severe' | 'None';
  insulinResistanceRisk: 'Low' | 'Moderate' | 'Elevated';
  lhFshRatio: number; // e.g. 2.4
  fastingInsulinUiuMl: number;
  hba1cPercent: number;
  lastUltrasoundDate: string;
  ultrasoundFinding: string;
  lifestylePillars: {
    inositolSupplement: boolean;
    lowGlycemicIndex: boolean;
    resistanceTraining: boolean;
    stressReduction: boolean;
  };
}

export interface HealthConditionGuide {
  id: string;
  title: string;
  subtitle: string;
  tag: string;
  prevalence: string;
  overview: string;
  keySymptoms: string[];
  clinicalMarkers: string[];
  holisticManagement: string[];
  recommendedDoctorType: string;
  urgentWarningSigns: string[];
}

export interface BreastSelfExamStep {
  step: number;
  title: string;
  instruction: string;
  visualNote: string;
  warningSignsToCheck: string[];
}

export interface AIHealthInsight {
  id: string;
  title: string;
  type: 'warning' | 'positive' | 'clinical_alert' | 'cycle_forecast';
  confidence: number; // 0-100
  message: string;
  clinicalRationale: string;
  actionItem: string;
  timestamp: string;
  relevantPhase?: CyclePhase;
}

export interface WorkoutExercise {
  name: string;
  sets: string;
  repsOrDuration: string;
  targetFocus: string;
  formTip: string;
  energyLevelMatch: 'High' | 'Medium' | 'Low' | 'Restorative';
}

export interface WorkoutRoutine {
  phase: CyclePhase;
  phaseLabel: string;
  tagline: string;
  recommendedType: string;
  durationMinutes: number;
  burnCaloriesEst: number;
  hormoneContext: string;
  exercises: WorkoutExercise[];
}

export interface NutritionMeal {
  meal: 'Breakfast' | 'Lunch' | 'Dinner' | 'Nourishing Snack';
  title: string;
  description: string;
  calories: number;
  proteinG: number;
  ironMg: number;
  hormoneSupportHighlight: string;
  recipeIngredients: string[];
}

export interface SeedCyclingInfo {
  phase: CyclePhase;
  seeds: string[];
  ratio: string;
  nutrients: string;
  endocrineBenefit: string;
}

export interface SleepStressData {
  sleepScore: number;
  hoursSlept: number;
  targetHours: number;
  deepSleepPercent: number;
  remPercent: number;
  hrvMs: number;
  cortisolIndex: 'Normal' | 'Morning Spike' | 'Elevated Luteal';
  stressScore: number; // 0-100
  recentBreathingMinutes: number;
  soundscapes: {
    id: string;
    title: string;
    category: 'Pink Noise' | 'Sound Healing' | 'Guided Breath' | 'Rainfall';
    duration: string;
    description: string;
  }[];
}

export interface BiomarkerResult {
  marker: string;
  value: string;
  unit: string;
  refRange: string;
  status: 'normal' | 'attention' | 'optimal';
  clinicalMeaning: string;
  previousValue?: string;
  historicalTrend?: 'improved' | 'stable' | 'declined';
}

export interface LabReport {
  id: string;
  date: string;
  testName: string;
  diagnosticLab: string;
  category: 'Hormonal Panel' | 'Thyroid' | 'Iron & Anemia' | 'Metabolic & Vit D' | 'Lipid';
  overallStatus: 'normal' | 'attention' | 'optimal';
  biomarkers: BiomarkerResult[];
  physicianRemarks: string;
  filePdfSize: string;
  plainLanguageSummary?: string;
}

export interface DailyMission {
  id: string;
  title: string;
  category: 'Hydration' | 'Movement' | 'Nourishment' | 'Mindfulness' | 'Hormonal';
  target: number;
  current: number;
  unit: string;
  completed: boolean;
  gemsReward: number;
  iconName: string;
  encouragementMessage?: string;
}

export interface Doctor {
  id: string;
  name: string;
  specialization: string;
  qualification: string;
  hospital: string;
  experienceYears: number;
  rating: number;
  reviewCount: number;
  consultationFee: number;
  avatar: string;
  badge: string;
  availableDays: string[];
  nextAvailableSlot: string;
  bio: string;
  city?: string;
  languages?: string[];
  categorySpecialty?: 'Gynaecology' | 'Endocrinology' | 'Dermatology' | 'Dietetics & Nutrition' | 'Mental Health' | 'Pelvic Health';
  isDemo?: boolean;
}

export interface ConsultationRecord {
  id: string;
  doctorId: string;
  doctorName: string;
  patientId: string;
  patientName: string;
  patientAge: number;
  date: string;
  timeSlot: string;
  status: 'upcoming' | 'completed' | 'in_progress';
  chiefComplaints: string[];
  clinicalObservations: string;
  diagnosis: string;
  prescriptions: {
    medicine: string;
    dosage: string;
    duration: string;
    instructions: string;
  }[];
  lifestyleDirectives: string[];
  followUpDate: string;
  consentGranted: boolean;
}

export interface RewardItem {
  id: string;
  title: string;
  brand: string;
  category: 'Menstrual Care' | 'Supplements' | 'Diagnostic Testing' | 'Wellness Vouchers';
  gemsRequired: number;
  originalValue: string;
  image: string;
  description: string;
  inStock: boolean;
}

export type MarketplaceCategory =
  | 'Organic Pads & Tampons'
  | 'Sanitary Pads & Liners'
  | 'Menstrual Cups'
  | 'Tampons'
  | 'Reusable & Period Underwear'
  | 'Intimate Hygiene & Wipes'
  | 'Cramp & Pain Relief'
  | 'Herbal Teas & Tonics'
  | 'Hormone Balance Supplements'
  | 'Rural & Subsidized Kits'
  | 'Hygiene Kits & Subsidized';

export interface MarketplaceProduct {
  id: string;
  name: string;
  brand: string;
  category: MarketplaceCategory;
  price: number;
  originalPrice?: number;
  rating: number;
  reviewsCount: number;
  image: string;
  tags: string[];
  organicCertified?: boolean;
  toxinFree?: boolean;
  description: string;
  inStock: boolean;
  ecoScore?: string;
}

export interface CartItem {
  product: MarketplaceProduct;
  quantity: number;
}

export interface OrganisationAnalytics {
  orgName: string;
  orgType: 'Technology' | 'University Campus' | 'Corporate' | 'NGO';
  totalFemaleWorkforce: number;
  aggregateWellnessIndex: number;
  cyclePreparednessRating: number;
  monthlyMenstrualLeaveUtilization?: number;
  ergonomicScore?: number;
  activePeriodLeaveRequestsThisMonth: number;
  totalLeaveDaysGranted: number;
  sentimentTrend: { month: string; score: number }[];
  phaseDistribution: { phase: CyclePhase; percentage: number }[];
  dispensers: {
    id: string;
    location: string;
    stockLevel: number;
    lastRefilled: string;
    lowStockAlert: boolean;
  }[];
  wellnessPrograms: {
    id: string;
    title: string;
    expertSpeaker: string;
    date: string;
    attendeesRegistered: number;
    category: 'Endocrinology Talk' | 'Desk Ergonomics & Pelvis' | 'Nutrition Masterclass';
  }[];
  leaveRequests: {
    id: string;
    aliasId: string;
    department: string;
    dateApplied: string;
    startDate: string;
    durationDays: number;
    type: 'Menstrual Recharge' | 'Gynaec Appointment' | 'Fertility Protocol';
    status: 'Approved' | 'Pending Review';
  }[];
}

// -------------------------------------------------------------
// PART 2: SIGNATURE PATTERN INTELLIGENCE & EXTENDED MODELS
// -------------------------------------------------------------

export interface PersonalHealthBaseline {
  cycleLengthMean: number;
  cycleLengthStdDev: number;
  periodBleedDaysMean: number;
  restingHeartRateMean: number;
  follicularBbtMean: number;
  lutealBbtMean: number;
  deepSleepPercentageMean: number;
  typicalCrampBaseline: number; // 0-5
  activeCyclesAnalyzed: number;
  lastCalculatedDate: string;
}

export interface PatternIntelligenceDetection {
  id: string;
  category: 'wellness_pattern' | 'clinical_risk_indicator';
  title: string;
  observationSummary: string;
  baselineComparison: string;
  clinicalExplanation: string;
  confidenceScore: number; // 0-100
  cyclesObserved: number;
  suggestedAction: string;
  needsDoctorEvaluation: boolean;
  safetyNotice: string;
}

export interface ConditionAwarenessTrack {
  id: string;
  conditionName: string;
  category: 'Gynecological' | 'Endocrine' | 'Hematology' | 'Neuro-Psychiatric' | 'Life-Stage' | 'Reproductive';
  userReportedSymptoms: {
    symptom: string;
    present: boolean;
    severity: 'Mild' | 'Moderate' | 'Severe' | 'None';
    lastLogged: string;
  }[];
  laboratoryFindings: {
    test: string;
    result: string;
    unit: string;
    clinicalThreshold: string;
    status: 'optimal' | 'normal' | 'abnormal' | 'pending';
    verifiedLab: string;
  }[];
  doctorConfirmedDiagnosis: {
    diagnosed: boolean;
    doctorName?: string;
    dateConfirmed?: string;
    clinicalICD10?: string;
    clinicalNote?: string;
  };
  clinicalSafetyNotice: string;
  questionsForOBGYN: string[];
}

export interface FitnessImprovementPlan {
  horizonDays: 30 | 60 | 90;
  title: string;
  focusTheme: string;
  milestoneGoal: string;
  weeklyPhases: {
    week: string;
    focus: string;
    cycleSyncGuidance: string;
    metabolicProtocol: string;
    completed: boolean;
  }[];
  pelvicHealthGuidance: {
    pelvicTone: 'Hypertonic (Tight)' | 'Hypotonic (Lax)' | 'Balanced';
    directive: string;
    exerciseName: string;
    physioReferralRecommended: boolean;
  };
  beforeAndAfterMetrics: {
    metric: string;
    beforeValue: string;
    currentValue: string;
    targetValue: string;
    trend: 'improving' | 'stable';
  }[];
}

export interface IndianFoodItem {
  id: string;
  name: string;
  hindiName: string;
  region: 'North India' | 'South India' | 'West India' | 'East India' | 'Pan-Indian';
  portion: string;
  calories: number;
  proteinG: number;
  ironMg: number;
  calciumMg: number;
  glycemicIndex: 'Low' | 'Medium' | 'High';
  hormoneBenefit: string;
  affordableLocalAlternative: string;
  category: 'Rotis & Millets' | 'Dals & Lentils' | 'Sabzis & Greens' | 'Herbal Waters & Tonics' | 'Nourishing Snacks';
}

export interface FoodLogEntry {
  id: string;
  date: string;
  mealType: 'Breakfast' | 'Lunch' | 'Dinner' | 'Nourishing Snack' | 'Herbal Water';
  foodItem: IndianFoodItem;
  quantity: number;
  notes?: string;
}

export interface HealthTimelineEvent {
  id: string;
  date: string;
  title: string;
  category: 'symptom_flare' | 'lab_test' | 'doctor_visit' | 'cycle_milestone' | 'treatment_start' | 'wellness_win';
  description: string;
  clinicalSource: 'user_reported' | 'lab_verified' | 'doctor_confirmed';
}

// -------------------------------------------------------------
// NAARI CARE FUND (COMMUNITY HEALTH ASSISTANCE)
// -------------------------------------------------------------

export type CareFundCause = 'healthcare_assistance' | 'menstrual_dignity' | 'general_pool';

export interface CareFundDonation {
  id: string;
  donorName: string;
  isAnonymous: boolean;
  email?: string;
  amount: number;
  frequency: 'one_time' | 'monthly' | 'quarterly';
  cause: CareFundCause;
  paymentMethod: 'UPI' | 'Card' | 'NetBanking';
  transactionRef: string;
  receiptNumber: string;
  date: string;
  panNumber?: string;
  isTaxExemptEligible: boolean;
  paymentStatus: 'verified' | 'pending' | 'failed';
}

export type BeneficiaryApplicationStatus =
  | 'submitted'
  | 'under_review'
  | 'approved'
  | 'rejected'
  | 'disbursed';

export interface BeneficiaryDocument {
  id: string;
  documentType: 'bpl_ration_card' | 'income_certificate' | 'hospital_cost_estimate' | 'clinical_summary';
  documentName: string;
  uploadedAt: string;
  verified: boolean;
}

export interface HospitalAccountInfo {
  hospitalName: string;
  department: string;
  treatingDoctor: string;
  accountNumber: string;
  ifscCode: string;
  upiId?: string;
  verifiedDirectAccount: boolean;
}

export interface BeneficiaryApplication {
  id: string;
  applicantInitials: string; // Anonymous/protected display (e.g. S.D., M.K.)
  applicantFullName: string; // Strictly confidential, visible only to authorised reviewers
  age: number;
  location: string; // e.g. "Kolar, Karnataka"
  conditionCategory: 'gynaecological_surgery' | 'pcos_diagnostic_panel' | 'severe_anaemia_infusion' | 'endometriosis_migs' | 'maternal_care';
  medicalRequirementSummary: string;
  requestedAmount: number;
  approvedAmount?: number;
  hospitalDetails: HospitalAccountInfo;
  documents: BeneficiaryDocument[];
  status: BeneficiaryApplicationStatus;
  submissionDate: string;
  consentSigned: boolean;
  reviewNotes?: string;
  rejectionReason?: string;
  appealSubmitted?: boolean;
  appealNotes?: string;
  disbursementRef?: string;
  disbursementDate?: string;
  disbursedHospitalAccount?: string;
}

export interface RuralDistributionBatch {
  id: string;
  partnerOrg: string;
  partnerPoc: string;
  locationDistrict: string;
  state: string;
  kitsCount: number;
  kitType: 'Jan Aushadhi Suvidha Biodegradable Multipack' | 'Goonj NJPC Artisan Reusable Cotton Kit' | 'Adolescent School Hygiene Kit';
  unitCost: number;
  totalCost: number;
  scheduledDate: string;
  dispatchedDate?: string;
  completionDate?: string;
  status: 'requested' | 'approved' | 'dispatched' | 'distributed';
  communitiesReached: number;
  verificationNotes: string;
}

export interface CareFundAuditLogEntry {
  id: string;
  timestamp: string;
  action: 'donation_received' | 'application_approved' | 'application_rejected' | 'hospital_payment_disbursed' | 'hygiene_kits_dispatched' | 'appeal_reviewed';
  actor: string;
  amount?: number;
  referenceId: string;
  immutableHash: string;
  details: string;
}

export interface CareFundStats {
  totalDonationsRaised: number;
  healthcareAssistanceDisbursed: number;
  menstrualDignityDisbursed: number;
  totalDisbursed: number;
  availableBalance: number;
  beneficiariesSupportedCount: number;
  hygieneKitsDistributedCount: number;
}

export interface HealthReminder {
  id: string;
  title: string;
  timeLabel: string;
  category: 'hydration' | 'medication' | 'cycle' | 'sleep' | 'appointment';
  completed: boolean;
  createdAt: string;
  source: 'user' | 'tara_agent';
}

export type ProactiveNotificationCategory =
  | 'daily_checkin'
  | 'period_symptom'
  | 'fitness'
  | 'nutrition_hydration'
  | 'health_reports'
  | 'weekly_wellness'
  | 'upcoming_cycle';

export interface NotificationPreferences {
  user_id: string;
  opt_in: boolean;
  pause_all: boolean;
  lock_screen_privacy: boolean;
  browser_push_enabled: boolean;
  email_delivery_enabled: boolean;
  email_address?: string;
  quiet_hours_start: string;
  quiet_hours_end: string;
  max_per_day: number;
  enabled_categories: Record<ProactiveNotificationCategory, boolean>;
}

export interface ProactiveNotificationItem {
  id: string;
  user_id: string;
  reminder_id?: string | null;
  category: ProactiveNotificationCategory;
  title: string;
  message: string;
  lock_screen_preview: string;
  status: 'unread' | 'accepted' | 'skipped' | 'snoozed' | 'delivered';
  user_action?: 'YES' | 'NO' | 'SKIP' | 'LATER' | null;
  action_date: string;
  target_page?: string | null;
  action_tool?: string | null;
  action_args?: Record<string, any>;
  delivered_channels: string[];
  unconfirmed_channels?: { channel: string; reason: string }[];
  delivery_confirmed: boolean;
  external_push_confirmed?: boolean;
  created_at: string;
  responded_at?: string | null;
}

export interface ScheduledProactiveReminder {
  id: string;
  user_id: string;
  category: ProactiveNotificationCategory;
  title: string;
  message: string;
  target_page?: string | null;
  action_tool?: string | null;
  action_args?: Record<string, any>;
  due_at: string;
  status: 'scheduled' | 'dispatched' | 'cancelled' | 'failed';
  delivery_channels: string[];
  delivery_confirmed: boolean;
  delivery_detail?: string | null;
  created_at: string;
}


