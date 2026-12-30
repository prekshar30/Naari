import React, { useState, useEffect, useRef } from 'react';
import { useNaari, WomensPageId } from '../context/NaariContext';
import { speechService, LANGUAGE_METADATA, FemaleVoiceProfile } from '../services/speechService';
import {
  taraIntelligence,
  EmotionState,
  TaraResponseResult,
  TaraInteractiveCard,
  TaraActionButton,
} from '../services/taraIntelligence';
import {
  taraAgentService,
  AgentClientMutation,
  BackendHealthStatus,
} from '../services/taraAgentService';
import { calculatePCOSRiskScore } from '../services/pcosRiskService';
import { sampleDoctors, sampleProducts } from '../data/mockData';
import { TaraAvatar, TaraVisualState } from './TaraAvatar';
import {
  Sparkles,
  X,
  Send,
  Mic,
  MicOff,
  Volume2,
  VolumeX,
  ShieldCheck,
  AlertTriangle,
  Heart,
  Brain,
  RotateCcw,
  PhoneCall,
  CornerDownRight,
  ChevronRight,
  Settings2,
  Maximize2,
  Minimize2,
  Square,
  Bell,
  CheckCircle2,
  XCircle,
  Check,
  Trash2,
  Cpu,
} from 'lucide-react';

interface TaraMessage {
  id: string;
  sender: 'tara' | 'user';
  text: string;
  timestamp: string;
  detectedEmotion?: EmotionState;
  toneTag?: string;
  isEmergencyAlert?: boolean;
  suggestedFollowUps?: string[];
  cards?: TaraInteractiveCard[];
  engineSource?: 'python_agent' | 'local_clinical';
}

export const TaraChatbot: React.FC = () => {
  const {
    activePortal,
    activeWomensPage,
    setActivePortal,
    setActiveWomensPage,
    isAuthenticated,
    user,
    currentCyclePhase,
    cycleDay,
    daysUntilNextPeriod,
    periodRecords,
    addPeriodRecord,
    updatePeriodRecord,
    dynamicCycleStats,
    todayLog,
    logToday,
    pcosData,
    labReports,
    missions,
    completeMission,
    bookConsultation,
    addToCart,
    setMarketplaceCategory,
    makeDonation,
    reminders,
    addReminder,
    toggleReminder,
    deleteReminder,
    addToast,
    voiceLanguage,
    setVoiceLanguage,
  } = useNaari();

  const [isOpen, setIsOpen] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [inputText, setInputText] = useState('');
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [voiceMuted, setVoiceMuted] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [taskCompletedPulse, setTaskCompletedPulse] = useState(false);
  const [micState, setMicState] = useState<'idle' | 'listening' | 'error'>('idle');
  const [contextConsent, setContextConsent] = useState(true);
  const [detectedUserEmotion, setDetectedUserEmotion] = useState<EmotionState>('neutral');
  const [showConsentDrawer, setShowConsentDrawer] = useState(false);
  const [showVoiceSettings, setShowVoiceSettings] = useState(false);
  const [showRemindersDrawer, setShowRemindersDrawer] = useState(false);
  const [voiceProfile, setVoiceProfile] = useState<FemaleVoiceProfile>(() =>
    speechService.getFemaleVoice(voiceLanguage)
  );
  const [voiceNotice, setVoiceNotice] = useState<string | null>(null);
  const [backendStatus, setBackendStatus] = useState<BackendHealthStatus>({
    reachable: false,
    llmProvider: 'none',
    hasLlmKey: false,
    hasSupabase: false,
    approvedToolsCount: 0,
  });

  const chatBottomRef = useRef<HTMLDivElement>(null);
  const taskPulseTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Derive visual animation state for the 3D TARA character
  const taraVisualState: TaraVisualState = taskCompletedPulse
    ? 'task_completed'
    : isSpeaking
    ? 'speaking'
    : isProcessing
    ? 'thinking'
    : micState === 'listening'
    ? 'listening'
    : 'idle';

  const triggerTaskCompletedAnimation = () => {
    setTaskCompletedPulse(true);
    if (taskPulseTimerRef.current) clearTimeout(taskPulseTimerRef.current);
    taskPulseTimerRef.current = setTimeout(() => {
      setTaskCompletedPulse(false);
    }, 2600);
  };

  // Detect strictly same-language female voice and listen for voice catalog loading
  useEffect(() => {
    const updateVoiceInfo = () => {
      const profile = speechService.getFemaleVoice(voiceLanguage);
      setVoiceProfile(profile);
      if (profile.available) {
        setVoiceNotice(null);
      }
    };

    updateVoiceInfo();
    speechService.onVoicesLoaded(updateVoiceInfo);
  }, [voiceLanguage]);

  // Probe optional Python agent backend cleanly on mount / open
  useEffect(() => {
    let active = true;
    taraAgentService.getHealthStatus().then(status => {
      if (active) setBackendStatus(status);
    });
    return () => {
      active = false;
    };
  }, [isOpen]);

  // Speak response strictly with same-language female voice, or report honestly if unsupported
  const speakResponse = async (text: string, lang: typeof voiceLanguage) => {
    if (voiceMuted) return;

    setIsSpeaking(true);
    const result = await speechService.speak(text, lang, () => {
      setIsSpeaking(false);
    });

    if (!result.spoken) {
      setIsSpeaking(false);
      if (result.unavailableReason) {
        setVoiceNotice(result.unavailableReason);
      }
    } else {
      setVoiceNotice(null);
    }
  };

  const handleStopSpeaking = () => {
    speechService.stopSpeaking();
    setIsSpeaking(false);
  };

  // Build authorized context payload for Python backend & tools
  const buildAuthorizedContext = () => {
    const pcosRisk = calculatePCOSRiskScore(pcosData);
    const ferritinMarker = labReports
      .flatMap(r => r.biomarkers || [])
      .find(b => b.marker.toLowerCase().includes('ferritin'));

    return {
      is_authenticated: isAuthenticated,
      user_id: user.id,
      user_name: user.name,
      active_role: 'woman',
      cycle_day: cycleDay,
      cycle_phase: currentCyclePhase,
      days_until_next_period: daysUntilNextPeriod,
      next_predicted_period: dynamicCycleStats.nextPredictedPeriodStartDate,
      average_cycle_length: dynamicCycleStats.averageCycleLength,
      average_period_length: dynamicCycleStats.averagePeriodLength,
      pcos_risk_score: pcosRisk.score,
      pcos_risk_label: pcosRisk.riskRateLabel,
      lh_fsh_ratio: pcosData.lhFshRatio,
      ferritin_value: ferritinMarker ? `${ferritinMarker.value} ${ferritinMarker.unit}` : '38.5 ng/mL',
      water_intake_liters: todayLog.waterIntakeLiters || 0,
      water_goal_liters: user.lifestyle.waterGoalLiters || 2.7,
      recent_symptoms: todayLog.symptoms || [],
      active_reminders_count: reminders.filter(r => !r.completed).length,
      consent_active: contextConsent,
      period_records: periodRecords.map(r => ({
        id: r.id,
        start_date: r.startDate,
        end_date: r.endDate,
        flow_intensity: r.flowIntensity,
        symptoms: r.symptoms || [],
        notes: r.notes || '',
      })),
      lab_reports: labReports.map(rep => ({
        id: rep.id,
        date: rep.date,
        test_name: rep.testName,
        diagnostic_lab: rep.diagnosticLab,
        category: rep.category,
        overall_status: rep.overallStatus,
        key_markers: (rep.biomarkers || []).slice(0, 4).map(b => ({
          marker: b.marker,
          value: `${b.value} ${b.unit}`,
        })),
      })),
      available_doctors: sampleDoctors.map(d => ({
        id: d.id,
        name: d.name,
        specialization: d.specialization,
        hospital: d.hospital,
        next_available_slot: d.nextAvailableSlot,
        consultation_fee: d.consultationFee,
      })),
      missions: missions.map(m => ({
        id: m.id,
        title: m.title,
        category: m.category,
        completed: m.completed,
        gems_reward: m.gemsReward,
      })),
    };
  };

  // Apply real client state mutations verified from approved tools
  const applyClientMutation = (mutation: AgentClientMutation): { ok: boolean; error?: string } => {
    const p = mutation.payload || {};
    switch (mutation.type) {
      case 'log_today': {
        const existingSymptoms = todayLog.symptoms || [];
        const newSymptoms =
          p.symptom && !existingSymptoms.includes(p.symptom)
            ? [...existingSymptoms, p.symptom]
            : existingSymptoms;
        logToday({
          ...(p.cramps !== undefined && p.cramps !== null ? { cramps: Number(p.cramps) } : {}),
          ...(p.flow ? { flow: p.flow } : {}),
          ...(p.mood ? { mood: p.mood } : {}),
          symptoms: newSymptoms,
        });
        return { ok: true };
      }
      case 'upsert_period_record': {
        if (p.recordId) {
          const res = updatePeriodRecord(String(p.recordId), {
            startDate: p.startDate,
            endDate: p.endDate,
            flowIntensity: p.flowIntensity || 'medium',
            symptoms: Array.isArray(p.symptoms) ? p.symptoms : [],
            notes: p.notes,
          });
          return { ok: res.success, error: res.error };
        }
        const res = addPeriodRecord({
          startDate: p.startDate,
          endDate: p.endDate,
          flowIntensity: p.flowIntensity || 'medium',
          symptoms: Array.isArray(p.symptoms) ? p.symptoms : [],
          notes: p.notes,
        });
        return { ok: res.success, error: res.error };
      }
      case 'add_water': {
        const addAmt = Number(p.liters_to_add || 0.5);
        const updated = Number(((todayLog.waterIntakeLiters || 0) + addAmt).toFixed(2));
        logToday({ waterIntakeLiters: updated });
        if (updated >= (user.lifestyle.waterGoalLiters || 2.5)) {
          completeMission('mis_01');
        }
        return { ok: true };
      }
      case 'add_reminder': {
        addReminder({
          title: p.title || 'Wellness Reminder',
          timeLabel: p.timeLabel || 'Today, 08:00 PM',
          category: p.category || 'hydration',
          source: 'tara_agent',
        });
        return { ok: true };
      }
      case 'complete_mission': {
        if (p.mission_id) {
          completeMission(String(p.mission_id));
        }
        return { ok: true };
      }
      case 'navigate': {
        if (p.page) {
          if (activePortal !== 'womens') setActivePortal('womens');
          setActiveWomensPage(p.page as WomensPageId);
        }
        return { ok: true };
      }
      case 'open_marketplace_category': {
        if (activePortal !== 'womens') setActivePortal('womens');
        setMarketplaceCategory(p.category || 'All');
        setActiveWomensPage('marketplace');
        return { ok: true };
      }
      case 'add_to_cart': {
        const prod = sampleProducts.find(item => item.id === p.productId);
        if (!prod) return { ok: false, error: 'Product not found in Essential Market catalog.' };
        addToCart(prod);
        return { ok: true };
      }
      case 'make_donation': {
        makeDonation({
          donorName: p.donorName || user.name,
          isAnonymous: Boolean(p.isAnonymous),
          amount: Number(p.amount),
          frequency: p.frequency || 'one_time',
          cause: p.cause || 'healthcare_assistance',
          paymentMethod: p.paymentMethod || 'UPI',
        });
        return { ok: true };
      }
      case 'book_consultation': {
        bookConsultation(
          p.doctorId || 'doc_priya_01',
          p.date || '2026-12-02',
          p.timeSlot || '04:30 PM',
          Array.isArray(p.symptoms) ? p.symptoms : ['Cycle & hormonal follow-up']
        );
        return { ok: true };
      }
      default:
        return { ok: false, error: 'Unrecognized mutation type.' };
    }
  };

  // Fallback real client execution when Python backend isn't reachable
  const executeLocalApprovedTool = (
    toolName: string,
    toolArgs: Record<string, any>,
    confirmed: boolean = false
  ): {
    status: 'executed' | 'awaiting_confirmation' | 'clarification_needed' | 'rejected' | 'failed';
    actionStage: TaraInteractiveCard['actionStage'];
    cards: TaraInteractiveCard[];
    replyText: string;
  } => {
    if (!isAuthenticated) {
      return {
        status: 'rejected',
        actionStage: 'rejected',
        cards: [],
        replyText: 'Please sign in first to access or update your personal health records.',
      };
    }

    switch (toolName) {
      case 'navigate_to_section': {
        const page = String(toolArgs.page || 'dashboard');
        if (activePortal !== 'womens') setActivePortal('womens');
        setActiveWomensPage(page as WomensPageId);
        const readable = page.replace(/-/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
        return {
          status: 'executed',
          actionStage: 'navigated',
          replyText: `Opened the ${readable} section on your screen.`,
          cards: [
            {
              id: `card_nav_${Date.now()}`,
              cardType: 'action_card',
              actionStage: 'navigated',
              title: `Opened: ${readable}`,
              subtitle: 'You can inspect and interact with this page now.',
              statusBadge: 'Page Opened',
              statusTone: 'lavender',
            },
          ],
        };
      }
      case 'open_marketplace_category': {
        const category = String(toolArgs.category || 'All');
        if (activePortal !== 'womens') setActivePortal('womens');
        setMarketplaceCategory(category);
        setActiveWomensPage('marketplace');
        return {
          status: 'executed',
          actionStage: 'navigated',
          replyText: `Opened Essential Market filtered to "${category}". No items have been added or purchased.`,
          cards: [
            {
              id: `card_mkt_${Date.now()}`,
              cardType: 'action_card',
              actionStage: 'navigated',
              title: `Essential Market: ${category}`,
              subtitle: 'Category view opened cleanly.',
              statusBadge: 'Page Opened',
              statusTone: 'pink',
            },
          ],
        };
      }
      case 'get_cycle_history': {
        const sorted = [...periodRecords].sort((a, b) => b.startDate.localeCompare(a.startDate));
        if (sorted.length === 0) {
          return {
            status: 'executed',
            actionStage: 'retrieved',
            replyText: 'No recorded periods were found in your profile yet. You can add them in the Period Calendar.',
            cards: [
              {
                id: `card_hist_empty_${Date.now()}`,
                cardType: 'action_card',
                actionStage: 'retrieved',
                title: 'No Period Records On File',
                subtitle: 'Open the Period Calendar to record your dates.',
                statusBadge: 'Empty History',
                statusTone: 'amber',
                buttons: [
                  {
                    label: 'Open Period Calendar',
                    variant: 'primary',
                    actionType: 'navigate',
                    targetPage: 'cycle',
                  },
                ],
              },
            ],
          };
        }
        const latest = sorted[0];
        const prev = sorted[1];
        return {
          status: 'executed',
          actionStage: 'retrieved',
          replyText: `Here is your recorded cycle history: most recent period was ${latest.startDate} to ${latest.endDate} (${latest.flowIntensity} flow)${
            prev ? `, and your previous cycle was ${prev.startDate} to ${prev.endDate} (${prev.flowIntensity} flow)` : ''
          }.`,
          cards: [
            {
              id: `card_hist_${Date.now()}`,
              cardType: 'health_summary',
              actionStage: 'retrieved',
              title: 'Your Recorded Cycle History',
              subtitle: `${sorted.length} logged cycles on file`,
              statusBadge: 'Retrieved',
              statusTone: 'pink',
              metrics: [
                { label: 'Latest Period', value: `${latest.startDate} – ${latest.endDate}` },
                ...(prev ? [{ label: 'Previous Cycle', value: `${prev.startDate} – ${prev.endDate}` }] : []),
                { label: 'Avg Cycle / Bleed', value: `${dynamicCycleStats.averageCycleLength}d / ${dynamicCycleStats.averagePeriodLength}d` },
              ],
              buttons: [
                { label: 'Open Period Calendar', variant: 'primary', actionType: 'navigate', targetPage: 'cycle' },
              ],
            },
          ],
        };
      }
      case 'get_health_reports': {
        const openPage = Boolean(toolArgs.open_page);
        if (openPage) {
          if (activePortal !== 'womens') setActivePortal('womens');
          setActiveWomensPage('lab-reports');
        }
        const sorted = [...labReports].sort((a, b) => b.date.localeCompare(a.date));
        if (sorted.length === 0) {
          return {
            status: 'executed',
            actionStage: openPage ? 'navigated' : 'retrieved',
            replyText: 'No uploaded lab reports are currently stored in your account.',
            cards: [],
          };
        }
        const latest = sorted[0];
        return {
          status: 'executed',
          actionStage: openPage ? 'navigated' : 'retrieved',
          replyText: `${openPage ? 'Opened Lab Reports and retrieved' : 'Retrieved'} your latest report: ${latest.testName} (${latest.date}, ${latest.diagnosticLab}). Status: ${latest.overallStatus}.`,
          cards: [
            {
              id: `card_lab_${Date.now()}`,
              cardType: 'health_summary',
              actionStage: openPage ? 'navigated' : 'retrieved',
              title: latest.testName,
              subtitle: `${latest.diagnosticLab} • ${latest.date}`,
              statusBadge: openPage ? 'Opened & Retrieved' : 'Retrieved',
              statusTone: 'emerald',
              metrics: [
                { label: 'Category', value: latest.category },
                ...(latest.biomarkers || []).slice(0, 3).map(b => ({
                  label: b.marker,
                  value: `${b.value} ${b.unit}`,
                })),
              ],
              buttons: [
                { label: 'Full Health Report PDF', variant: 'secondary', actionType: 'navigate', targetPage: 'health-reports' },
              ],
            },
          ],
        };
      }
      case 'create_reminder': {
        const saved = addReminder({
          title: toolArgs.title || 'Exercise & Movement',
          timeLabel: toolArgs.time_label || 'Tomorrow, 07:30 AM',
          category: toolArgs.category || 'fitness',
          source: 'tara_agent',
        });
        return {
          status: 'executed',
          actionStage: 'completed',
          replyText:
            voiceLanguage === 'kn'
              ? `ದೃಢಪಡಿಸಲಾಗಿದೆ! "${saved.title}" ಜ್ಞಾಪನೆಯನ್ನು (${saved.timeLabel}) ಉಳಿಸಲಾಗಿದೆ.`
              : voiceLanguage === 'hi'
              ? `पुष्टि हो गई! मैंने आपका रिमाइंडर "${saved.title}" (${saved.timeLabel}) सेव कर दिया है।`
              : `Done! I've saved your reminder "${saved.title}" for ${saved.timeLabel}.`,
          cards: [
            {
              id: `card_rem_saved_${Date.now()}`,
              cardType: 'reminder_card',
              actionStage: 'completed',
              title: saved.title,
              subtitle: `Saved to Your Reminders • ${saved.timeLabel}`,
              statusBadge: 'Completed',
              statusTone: 'emerald',
            },
          ],
        };
      }
      case 'log_daily_symptom': {
        const symptomName = String(toolArgs.symptom || '').trim();
        if (
          (symptomName.toLowerCase().includes('cramp') || toolArgs.ask_severity_if_missing) &&
          toolArgs.cramp_score === undefined
        ) {
          return {
            status: 'clarification_needed',
            actionStage: 'clarification_needed',
            replyText: 'How intense are your cramps today? Please select a severity level so I record an accurate score:',
            cards: [
              {
                id: `card_cramp_pick_${Date.now()}`,
                cardType: 'clarification_card',
                actionStage: 'clarification_needed',
                title: 'Select Today’s Cramp Severity',
                subtitle: 'Choose severity (0–5) to log into your health profile:',
                statusBadge: 'Input Needed',
                statusTone: 'pink',
                buttons: [
                  {
                    label: 'Mild (2/5)',
                    variant: 'secondary',
                    actionType: 'confirm_tool',
                    toolName: 'log_daily_symptom',
                    toolArgs: { symptom: 'Mild Cramps', cramp_score: 2 },
                  },
                  {
                    label: 'Moderate (3/5)',
                    variant: 'primary',
                    actionType: 'confirm_tool',
                    toolName: 'log_daily_symptom',
                    toolArgs: { symptom: 'Moderate Cramps', cramp_score: 3 },
                  },
                  {
                    label: 'Severe (5/5)',
                    variant: 'yes',
                    actionType: 'confirm_tool',
                    toolName: 'log_daily_symptom',
                    toolArgs: { symptom: 'Severe Cramps', cramp_score: 5 },
                  },
                  {
                    label: 'Cancel',
                    variant: 'no',
                    actionType: 'cancel',
                  },
                ],
              },
            ],
          };
        }

        const crampScore = toolArgs.cramp_score;
        const existingSymptoms = todayLog.symptoms || [];
        const updatedSymptoms =
          symptomName && !existingSymptoms.includes(symptomName)
            ? [...existingSymptoms, symptomName]
            : existingSymptoms;

        logToday({
          ...(crampScore !== undefined ? { cramps: Number(crampScore) } : {}),
          ...(toolArgs.flow ? { flow: toolArgs.flow } : {}),
          ...(toolArgs.mood ? { mood: toolArgs.mood } : {}),
          symptoms: updatedSymptoms,
        });

        return {
          status: 'executed',
          actionStage: 'completed',
          replyText: `Saved ${symptomName || 'daily entry'}${crampScore !== undefined ? ` (${crampScore}/5)` : ''} to your health log.`,
          cards: [
            {
              id: `card_sym_saved_${Date.now()}`,
              cardType: 'task_confirmation',
              actionStage: 'completed',
              title: 'Daily Health Log Updated',
              subtitle: `${symptomName || 'Logged'}${crampScore !== undefined ? ` • Cramps ${crampScore}/5` : ''}`,
              statusBadge: 'Completed',
              statusTone: 'emerald',
              buttons: [
                {
                  label: 'Open Period Calendar',
                  variant: 'secondary',
                  actionType: 'navigate',
                  targetPage: 'cycle',
                },
              ],
            },
          ],
        };
      }
      case 'log_water_intake': {
        const litersToAdd = Number(toolArgs.liters_to_add || 0.5);
        const newTotal = Number(((todayLog.waterIntakeLiters || 0) + litersToAdd).toFixed(2));
        logToday({ waterIntakeLiters: newTotal });
        return {
          status: 'executed',
          actionStage: 'completed',
          replyText: `Added +${litersToAdd} L water to today's log! Today's total is ${newTotal} L.`,
          cards: [
            {
              id: `card_water_done_${Date.now()}`,
              cardType: 'task_confirmation',
              actionStage: 'completed',
              title: 'Hydration Updated',
              subtitle: `Added +${litersToAdd} L • Today's Total: ${newTotal} L`,
              statusBadge: 'Completed',
              statusTone: 'emerald',
            },
          ],
        };
      }
      case 'request_consultation_booking': {
        const docId = String(toolArgs.doctor_id || 'doc_priya_01');
        const doc = sampleDoctors.find(d => d.id === docId) || sampleDoctors[0];
        const date = toolArgs.preferred_date || '2026-12-02';
        const slot = toolArgs.time_slot || doc.nextAvailableSlot;
        if (!confirmed) {
          return {
            status: 'awaiting_confirmation',
            actionStage: 'prepared',
            replyText: `I've prepared a booking with ${doc.name} (${date}, ${slot}). Please confirm Yes or No before finalizing:`,
            cards: [
              {
                id: `card_doc_confirm_${Date.now()}`,
                cardType: 'confirmation_prompt',
                actionStage: 'prepared',
                title: `Confirm Booking with ${doc.name}?`,
                subtitle: `${doc.specialization} • ₹${doc.consultationFee}`,
                statusBadge: 'Prepared • Confirm',
                statusTone: 'amber',
                buttons: [
                  {
                    label: 'Yes, Book Appointment',
                    variant: 'yes',
                    actionType: 'confirm_tool',
                    toolName: 'request_consultation_booking',
                    toolArgs: { doctor_id: doc.id, preferred_date: date, time_slot: slot },
                  },
                  { label: 'No, Cancel', variant: 'no', actionType: 'cancel' },
                ],
              },
            ],
          };
        }
        bookConsultation(doc.id, date, slot, Array.isArray(toolArgs.symptoms) ? toolArgs.symptoms : ['Cycle & hormonal follow-up']);
        return {
          status: 'executed',
          actionStage: 'completed',
          replyText: `Confirmed! Your consultation with ${doc.name} is booked for ${date} at ${slot}.`,
          cards: [
            {
              id: `card_booked_done_${Date.now()}`,
              cardType: 'task_confirmation',
              actionStage: 'completed',
              title: 'Consultation Booked',
              subtitle: `${doc.name} • ${date} at ${slot}`,
              statusBadge: 'Completed',
              statusTone: 'emerald',
              buttons: [
                { label: 'Open Doctor Connect', variant: 'primary', actionType: 'navigate', targetPage: 'doctor-connect' },
              ],
            },
          ],
        };
      }
      default:
        return {
          status: 'rejected',
          actionStage: 'rejected',
          cards: [],
          replyText: `Action "${toolName}" is unavailable offline without the Python backend.`,
        };
    }
  };

  // Initial welcome message with a live Health Summary button prompt
  const initialGreeting = taraIntelligence.getVariedGreeting(
    user,
    cycleDay,
    currentCyclePhase,
    voiceLanguage
  );

  const getInitialFollowUps = (lang: typeof voiceLanguage) => {
    if (lang === 'kn') {
      return [
        'ನನ್ನ ಆರೋಗ್ಯ ಸಾರಾಂಶ ತೋರಿಸಿ',
        'ಇಂದು ನನಗೆ ಏಕೆ ಸೆಳೆತ ಉಂಟಾಗುತ್ತಿದೆ?',
        'ನೀರಿನ ಜ್ಞಾಪನೆ ಸೆಟ್ ಮಾಡಿ',
        'ನನ್ನ ಫೆರಿಟಿನ್ ಲ್ಯಾಬ್ ವರದಿ ತಿಳಿಸಿ',
      ];
    }
    if (lang === 'hi') {
      return [
        'मेरा हेल्थ सारांश दिखाओ',
        'मुझे आज क्रैम्प्स क्यों हो रहे हैं?',
        'पानी पीने का रिमाइंडर सेट करो',
        'मेरी फेरिटिन लैब रिपोर्ट समझाएं',
      ];
    }
    return [
      'Show my health summary',
      'Why do I have cramps today?',
      'Set a hydration reminder',
      'Explain my Ferritin report',
    ];
  };

  const [messages, setMessages] = useState<TaraMessage[]>([
    {
      id: 'msg_welcome',
      sender: 'tara',
      text: initialGreeting,
      timestamp: 'Just now',
      detectedEmotion: 'neutral',
      toneTag: 'Empathetic AI Companion',
      suggestedFollowUps: getInitialFollowUps(voiceLanguage),
    },
  ]);

  useEffect(() => {
    chatBottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isProcessing, isOpen]);

  const handleLanguageChange = (newLang: typeof voiceLanguage) => {
    if (isSpeaking) handleStopSpeaking();
    setVoiceLanguage(newLang);
    setVoiceNotice(null);

    const greetingText = taraIntelligence.getVariedGreeting(
      user,
      cycleDay,
      currentCyclePhase,
      newLang
    );
    const greetingMsg: TaraMessage = {
      id: `lang_switch_${Date.now()}`,
      sender: 'tara',
      text: greetingText,
      timestamp: 'Just now',
      toneTag: 'Multilingual Mode Updated',
      suggestedFollowUps: getInitialFollowUps(newLang),
    };
    setMessages(prev => [...prev, greetingMsg]);
    speakResponse(greetingText, newLang);
  };

  // Handle interactive card buttons (Yes / No confirmations, Navigate, Execute)
  const handleCardButtonClick = async (
    messageId: string,
    cardId: string,
    button: TaraActionButton
  ) => {
    // 1. Navigation shortcut
    if (button.actionType === 'navigate' && button.targetPage) {
      if (activePortal !== 'womens') setActivePortal('womens');
      setActiveWomensPage(button.targetPage as WomensPageId);
      triggerTaskCompletedAnimation();
      addToast('info', 'Opened Section', `Navigated to ${button.targetPage.replace('-', ' ')}`);
      return;
    }

    // 2. Prompt shortcut
    if (button.actionType === 'send_prompt' && button.promptText) {
      handleSendMessage(button.promptText);
      return;
    }

    // 3. Cancel / "No" button — NEVER execute or pretend action succeeded
    if (button.actionType === 'cancel') {
      setMessages(prev =>
        prev.map(m => {
          if (m.id !== messageId || !m.cards) return m;
          return {
            ...m,
            cards: m.cards.map(c =>
              c.id === cardId
                ? {
                    ...c,
                    resolvedStatus: 'cancelled',
                    resolvedText:
                      voiceLanguage === 'kn'
                        ? 'ರದ್ದುಗೊಳಿಸಲಾಗಿದೆ — ಯಾವುದೇ ಬದಲಾವಣೆ ಉಳಿಸಲಾಗಿಲ್ಲ.'
                        : voiceLanguage === 'hi'
                        ? 'रद्द कर दिया गया — कोई बदलाव सेव नहीं हुआ।'
                        : 'Cancelled — no changes were saved.',
                  }
                : c
            ),
          };
        })
      );
      return;
    }

    // 4. Confirm / Execute approved tool
    if (
      (button.actionType === 'confirm_tool' || button.actionType === 'execute_tool') &&
      button.toolName
    ) {
      setIsProcessing(true);
      const isConfirmed = button.actionType === 'confirm_tool';
      const backendExec = await taraAgentService.executeApprovedTool({
        toolName: button.toolName,
        arguments: button.toolArgs || {},
        confirmed: isConfirmed,
        context: buildAuthorizedContext(),
      });

      let executionCards: TaraInteractiveCard[] = [];
      let feedbackReply = '';
      let succeeded = false;
      let outcomeStage: TaraInteractiveCard['actionStage'] = 'failed';

      if (backendExec.reachable && backendExec.toolResult) {
        outcomeStage = backendExec.toolResult.action_stage;
        if (backendExec.toolResult.status === 'executed') {
          if (backendExec.toolResult.client_mutation) {
            const mutRes = applyClientMutation(backendExec.toolResult.client_mutation);
            if (!mutRes.ok) {
              feedbackReply = mutRes.error || 'Could not apply change in application state.';
              addToast('warning', 'Action Not Saved', feedbackReply);
            } else {
              executionCards = backendExec.cards;
              feedbackReply = backendExec.toolResult.message;
              succeeded = true;
            }
          } else {
            executionCards = backendExec.cards;
            feedbackReply = backendExec.toolResult.message;
            succeeded = true;
          }
        } else if (
          backendExec.toolResult.status === 'awaiting_confirmation' ||
          backendExec.toolResult.status === 'clarification_needed'
        ) {
          executionCards = backendExec.cards;
          feedbackReply = backendExec.toolResult.message;
        } else {
          feedbackReply = backendExec.toolResult.message;
          addToast('warning', 'Action Blocked', backendExec.toolResult.message);
        }
      } else {
        // Real client-side execution when backend server is offline
        const localExec = executeLocalApprovedTool(
          button.toolName,
          button.toolArgs || {},
          isConfirmed
        );
        outcomeStage = localExec.actionStage;
        succeeded = localExec.status === 'executed';
        feedbackReply = localExec.replyText;
        executionCards = localExec.cards;
      }

      setIsProcessing(false);

      const nextResolvedStatus: 'confirmed' | 'cancelled' = succeeded ? 'confirmed' : 'cancelled';
      const toneLabel =
        outcomeStage === 'navigated'
          ? '🧭 Page Opened'
          : outcomeStage === 'prepared'
          ? '🛡️ Prepared • Confirmation Required'
          : outcomeStage === 'clarification_needed'
          ? '💬 Clarification Needed'
          : succeeded
          ? '✓ Task Completed'
          : '⚠ Action Blocked';

      setMessages(prev => [
        ...prev.map(m => {
          if (m.id !== messageId || !m.cards) return m;
          return {
            ...m,
            cards: m.cards.map(c =>
              c.id === cardId
                ? {
                    ...c,
                    resolvedStatus:
                      outcomeStage === 'prepared' || outcomeStage === 'clarification_needed'
                        ? undefined
                        : nextResolvedStatus,
                    resolvedText: succeeded ? 'Confirmed & Completed' : feedbackReply,
                  }
                : c
            ),
          };
        }),
        {
          id: `confirm_msg_${Date.now()}`,
          sender: 'tara' as const,
          text: feedbackReply,
          timestamp: 'Just now',
          toneTag: toneLabel,
          cards: executionCards,
        },
      ]);

      if (succeeded) {
        triggerTaskCompletedAnimation();
      }
      speakResponse(feedbackReply, voiceLanguage);
    }
  };

  // Dispatch user message to Python AI Agent, Approved Action Tools, or Clinical Companion
  const handleSendMessage = async (textToSend?: string) => {
    const text = (textToSend || inputText).trim();
    if (!text) return;

    if (isSpeaking) handleStopSpeaking();

    const detectedEmotion = taraIntelligence.detectEmotion(text);
    setDetectedUserEmotion(detectedEmotion);

    const userMessage: TaraMessage = {
      id: `user_${Date.now()}`,
      sender: 'user',
      text,
      timestamp: 'Just now',
      detectedEmotion,
    };

    setMessages(prev => [...prev, userMessage]);
    setInputText('');
    setIsProcessing(true);

    // 1. Attempt Python Backend LLM Agent if reachable & LLM key configured
    const historySnapshot = messages.slice(-8).map(m => ({
      sender: m.sender,
      text: m.text,
      timestamp: m.timestamp,
    }));

    const ctxPayload = buildAuthorizedContext();
    const backendRes = await taraAgentService.sendChatToBackend({
      message: text,
      language: voiceLanguage,
      history: historySnapshot,
      context: ctxPayload,
    });

    if (backendRes.handledByBackend && backendRes.replyText) {
      let anyToolExecuted = false;
      for (const tc of backendRes.toolCalls) {
        if (tc.status === 'executed' && tc.client_mutation) {
          const mutRes = applyClientMutation(tc.client_mutation);
          if (mutRes.ok) anyToolExecuted = true;
        }
      }

      const taraMsg: TaraMessage = {
        id: `tara_${Date.now()}`,
        sender: 'tara',
        text: backendRes.replyText,
        timestamp: 'Just now',
        detectedEmotion: backendRes.detectedEmotion || detectedEmotion,
        toneTag: backendRes.toneTag || '✨ TARA Python Agent',
        isEmergencyAlert: backendRes.isEmergency,
        cards: backendRes.cards,
        suggestedFollowUps:
          backendRes.suggestedFollowUps.length > 0
            ? backendRes.suggestedFollowUps
            : undefined,
        engineSource: 'python_agent',
      };

      setMessages(prev => [...prev, taraMsg]);
      setIsProcessing(false);
      if (anyToolExecuted) {
        triggerTaskCompletedAnimation();
      }
      speakResponse(backendRes.replyText, voiceLanguage);
      return;
    }

    // 2. Check for explicit application Action Intent and route through Allowlisted Backend Tools
    const actionIntent = taraIntelligence.detectActionIntent(text, voiceLanguage);
    if (actionIntent) {
      const execRes = await taraAgentService.executeApprovedTool({
        toolName: actionIntent.toolName,
        arguments: actionIntent.toolArgs,
        confirmed: false,
        context: ctxPayload,
      });

      let replyText = '';
      let cards: TaraInteractiveCard[] = [];
      let status: 'executed' | 'awaiting_confirmation' | 'clarification_needed' | 'rejected' | 'failed' = 'failed';
      let stage: TaraInteractiveCard['actionStage'] = 'failed';
      let engineSource: 'python_agent' | 'local_clinical' = 'local_clinical';

      if (execRes.reachable && execRes.toolResult) {
        engineSource = 'python_agent';
        status = execRes.toolResult.status;
        stage = execRes.toolResult.action_stage;
        cards = execRes.cards;
        replyText = execRes.toolResult.message;

        if (status === 'executed' && execRes.toolResult.client_mutation) {
          const mutRes = applyClientMutation(execRes.toolResult.client_mutation);
          if (!mutRes.ok) {
            status = 'failed';
            stage = 'failed';
            replyText = mutRes.error || 'Operation could not be applied to local state.';
          }
        }
      } else {
        const localRes = executeLocalApprovedTool(
          actionIntent.toolName,
          actionIntent.toolArgs,
          false
        );
        status = localRes.status;
        stage = localRes.actionStage;
        cards = localRes.cards;
        replyText = localRes.replyText;
      }

      const stageBadge =
        stage === 'navigated'
          ? '🧭 Opened Page'
          : stage === 'retrieved'
          ? '📋 Retrieved Real Data'
          : stage === 'prepared'
          ? '🛡️ Action Prepared (Awaiting Yes/No)'
          : stage === 'clarification_needed'
          ? '💬 Clarification Needed'
          : status === 'executed'
          ? '✓ Action Completed'
          : '⚠ Action Blocked';

      const taraMsg: TaraMessage = {
        id: `tara_act_${Date.now()}`,
        sender: 'tara',
        text: replyText,
        timestamp: 'Just now',
        detectedEmotion,
        toneTag: stageBadge,
        cards,
        engineSource,
      };

      setMessages(prev => [...prev, taraMsg]);
      setIsProcessing(false);

      if (status === 'executed' && (stage === 'completed' || stage === 'navigated' || stage === 'retrieved')) {
        triggerTaskCompletedAnimation();
      } else if (status === 'rejected' || status === 'failed') {
        addToast('warning', 'Action Not Executed', replyText);
      }

      speakResponse(replyText, voiceLanguage);
      return;
    }

    // 3. Fallback cleanly to empathetic conversational Clinical Companion (no fake tool claims)
    setTimeout(() => {
      const response: TaraResponseResult = taraIntelligence.generateResponse(
        text,
        user,
        cycleDay,
        currentCyclePhase,
        pcosData,
        labReports,
        voiceLanguage
      );

      const taraMessage: TaraMessage = {
        id: `tara_${Date.now()}`,
        sender: 'tara',
        text: response.responseText,
        timestamp: 'Just now',
        detectedEmotion: response.emotion,
        toneTag: response.toneTag,
        isEmergencyAlert: response.isEmergencyAlert,
        suggestedFollowUps: response.suggestedFollowUps,
        cards: response.cards,
        engineSource: 'local_clinical',
      };

      setMessages(prev => [...prev, taraMessage]);
      setIsProcessing(false);
      speakResponse(response.responseText, voiceLanguage);
    }, 450);
  };

  // Toggle voice recognition microphone
  const handleToggleVoice = () => {
    if (micState === 'listening') {
      speechService.stopListening();
      setMicState('idle');
      return;
    }

    if (isSpeaking) handleStopSpeaking();

    const started = speechService.startListening({
      lang: voiceLanguage,
      onStart: () => {
        setMicState('listening');
      },
      onResult: (transcript, isFinal) => {
        setInputText(transcript);
        if (isFinal) {
          speechService.stopListening();
          setMicState('idle');
          handleSendMessage(transcript);
        }
      },
      onError: err => {
        setMicState('error');
        addToast('warning', 'Microphone / Speech Issue', err);
      },
      onEnd: () => {
        setMicState('idle');
      },
    });

    if (!started) {
      setMicState('error');
    }
  };

  const stateBadgeText: Record<TaraVisualState, string> = {
    idle: 'Ready & Attuned',
    listening: `Listening (${LANGUAGE_METADATA[voiceLanguage].nativeLabel})...`,
    thinking: 'Thinking gently...',
    speaking: 'Speaking in female voice...',
    task_completed: 'Task Completed!',
  };

  const isWomensDashboard =
    activePortal === 'womens' && activeWomensPage === 'dashboard';

  return (
    <>
      {/* Floating 3D Female AI Character Trigger (Bottom Right) */}
      <div className="fixed bottom-6 right-6 z-40 flex items-center gap-3">
        {!isOpen && (
          <button
            type="button"
            onClick={() => setIsOpen(true)}
            className="hidden sm:flex items-center gap-2.5 px-4 py-2.5 rounded-full glass-card bg-white/95 border border-naari-lavender-200 shadow-soft-lg cursor-pointer hover:scale-105 hover:border-naari-pink-300 transition-all text-xs font-semibold text-naari-plum-900 group"
          >
            <span className="w-2.5 h-2.5 rounded-full bg-gradient-to-tr from-naari-lavender-500 to-naari-pink-500 animate-pulse" />
            <span>
              {isWomensDashboard ? (
                <>
                  Ask <strong>TARA</strong> • Day {cycleDay} Companion
                </>
              ) : (
                <>
                  Talk to <strong>TARA</strong>
                </>
              )}
            </span>
            <span className="text-[10px] text-slate-400 font-normal">
              | {LANGUAGE_METADATA[voiceLanguage].nativeLabel}
            </span>
          </button>
        )}

        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          aria-label={isOpen ? 'Close TARA assistant' : 'Open TARA 3D AI Health Companion'}
          className={`w-16 h-16 rounded-full flex items-center justify-center shadow-2xl transition-all transform hover:scale-110 relative ${
            isOpen
              ? 'bg-gradient-to-tr from-naari-lavender-800 to-naari-pink-600 text-white ring-4 ring-purple-200/70'
              : 'bg-gradient-to-tr from-naari-lavender-100 via-white to-naari-pink-100 p-1 ring-4 ring-purple-200/70 shadow-glow-lavender'
          }`}
          title="TARA — Interactive 3D AI Health Companion"
        >
          {isOpen ? (
            <X className="w-7 h-7" />
          ) : (
            <TaraAvatar
              size="md"
              state={taraVisualState}
              emotion={detectedUserEmotion}
            />
          )}
        </button>
      </div>

      {/* Expandable TARA Companion Chat Studio */}
      {isOpen && (
        <div
          className={`fixed bottom-24 right-4 sm:right-6 z-50 bg-white/95 backdrop-blur-2xl rounded-3xl shadow-2xl border border-naari-lavender-200 flex flex-col overflow-hidden transition-all duration-300 font-sans ${
            isExpanded
              ? 'w-[96vw] sm:w-[700px] lg:w-[780px] h-[85vh] max-h-[820px]'
              : 'w-[94vw] sm:w-[440px] h-[650px] max-h-[85vh]'
          }`}
        >
          {/* Header with Live 3D TARA Character Stage */}
          <div className="p-4 bg-gradient-to-r from-[#F4EEFD] via-[#FDF4F7] to-[#FAF8FE] border-b border-naari-lavender-200/80 flex items-center justify-between gap-2">
            <div className="flex items-center gap-3 min-w-0">
              <div className="shrink-0">
                <TaraAvatar
                  size={isExpanded ? 'lg' : 'md'}
                  state={taraVisualState}
                  emotion={detectedUserEmotion}
                />
              </div>

              <div className="min-w-0">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <h3 className="font-serif font-black text-base text-slate-900">
                    TARA
                  </h3>
                  <span className="text-[10px] font-bold text-naari-lavender-700 bg-white/90 px-2 py-0.5 rounded-full border border-naari-lavender-200">
                    ತಾರಾ / तारा
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded-full font-bold text-[9px] uppercase tracking-wider border ${
                      taraVisualState === 'task_completed'
                        ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
                        : taraVisualState === 'listening'
                        ? 'bg-rose-100 text-rose-800 border-rose-300'
                        : taraVisualState === 'thinking'
                        ? 'bg-amber-100 text-amber-800 border-amber-300'
                        : taraVisualState === 'speaking'
                        ? 'bg-purple-100 text-purple-800 border-purple-300'
                        : 'bg-white/90 text-naari-lavender-700 border-naari-lavender-200'
                    }`}
                  >
                    {stateBadgeText[taraVisualState]}
                  </span>
                </div>
                <p className="text-[11px] text-slate-600 leading-tight truncate mt-0.5">
                  AI Health Companion •{' '}
                  {backendStatus.reachable && backendStatus.hasLlmKey
                    ? `Python Agent (${backendStatus.llmProvider})`
                    : 'Local Clinical Companion'}
                </p>
              </div>
            </div>

            {/* Top Controls: Language, Reminders, Mute/Stop, Voice Info, Expand, Close */}
            <div className="flex items-center gap-1 shrink-0">
              <div className="flex items-center bg-white rounded-xl border border-naari-lavender-200 p-0.5 text-[10px] font-bold">
                {(['en', 'hi', 'kn'] as const).map(l => (
                  <button
                    key={l}
                    type="button"
                    onClick={() => handleLanguageChange(l)}
                    className={`px-1.5 py-0.5 rounded-lg transition ${
                      voiceLanguage === l
                        ? 'bg-gradient-to-r from-naari-lavender-600 to-naari-pink-500 text-white shadow-soft-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                    title={`Switch to ${LANGUAGE_METADATA[l].label}`}
                  >
                    {l === 'en' ? 'EN' : l === 'hi' ? 'हिं' : 'ಕನ್ನ'}
                  </button>
                ))}
              </div>

              {/* Reminders Drawer Toggle */}
              <button
                type="button"
                onClick={() => setShowRemindersDrawer(!showRemindersDrawer)}
                className={`p-1.5 rounded-xl border transition relative ${
                  showRemindersDrawer
                    ? 'bg-naari-lavender-100 border-naari-lavender-300 text-naari-lavender-800'
                    : 'border-slate-200 text-slate-500 bg-white hover:bg-slate-50'
                }`}
                title="View Wellness Reminders"
              >
                <Bell className="w-3.5 h-3.5" />
                {reminders.filter(r => !r.completed).length > 0 && (
                  <span className="absolute -top-1 -right-1 w-3.5 h-3.5 rounded-full bg-naari-pink-500 text-white text-[8px] font-black flex items-center justify-center">
                    {reminders.filter(r => !r.completed).length}
                  </span>
                )}
              </button>

              {/* Voice Mute / Stop Audio */}
              {isSpeaking ? (
                <button
                  type="button"
                  onClick={handleStopSpeaking}
                  className="p-1.5 rounded-xl border border-rose-300 bg-rose-500 text-white hover:bg-rose-600 transition animate-pulse"
                  title="Stop Speaking"
                  aria-label="Stop speaking"
                >
                  <Square className="w-3.5 h-3.5 fill-current" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setVoiceMuted(!voiceMuted)}
                  className={`p-1.5 rounded-xl border transition ${
                    voiceMuted
                      ? 'border-slate-200 text-slate-400 bg-slate-50'
                      : 'border-naari-lavender-200 text-naari-lavender-700 bg-white'
                  }`}
                  title={voiceMuted ? 'Unmute TARA Voice' : 'Mute TARA Voice'}
                >
                  {voiceMuted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                </button>
              )}

              {/* Voice Settings */}
              <button
                type="button"
                onClick={() => setShowVoiceSettings(!showVoiceSettings)}
                className="p-1.5 rounded-xl border border-slate-200 text-slate-500 bg-white hover:bg-slate-50 transition"
                title="Female Voice & Agent Diagnostics"
              >
                <Settings2 className="w-3.5 h-3.5" />
              </button>

              {/* Expand / Compact Toggle */}
              <button
                type="button"
                onClick={() => setIsExpanded(!isExpanded)}
                className="hidden sm:flex p-1.5 rounded-xl border border-slate-200 text-slate-600 bg-white hover:bg-naari-lavender-50 transition"
                title={isExpanded ? 'Compact Chat View' : 'Expand Chat Studio'}
                aria-label={isExpanded ? 'Compact chat view' : 'Expand chat view'}
              >
                {isExpanded ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
              </button>

              {/* Close Chat */}
              <button
                type="button"
                onClick={() => {
                  handleStopSpeaking();
                  setIsOpen(false);
                }}
                className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-white transition"
                title="Close TARA"
                aria-label="Close chat"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Voice Diagnostics & Python Agent Drawer */}
          {showVoiceSettings && (
            <div className="p-3 bg-naari-lavender-50/80 border-b border-naari-lavender-200 text-[11px] space-y-1.5 animate-in slide-in-from-top-2">
              <div className="flex items-center justify-between font-bold text-slate-800">
                <span>Female Voice & Backend Agent Diagnostics</span>
                <button onClick={() => setShowVoiceSettings(false)} className="text-slate-400">
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500">Selected Female Voice ({LANGUAGE_METADATA[voiceLanguage].label}):</span>
                <span
                  className={`font-mono font-semibold truncate max-w-[230px] ${
                    voiceProfile.available ? 'text-emerald-700' : 'text-amber-700'
                  }`}
                >
                  {voiceProfile.name}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500">Python Tool-Calling Agent:</span>
                <span className="font-mono font-semibold text-naari-lavender-800 flex items-center gap-1">
                  <Cpu className="w-3 h-3" />
                  {backendStatus.reachable
                    ? backendStatus.hasLlmKey
                      ? `Connected (${backendStatus.llmProvider} + ${backendStatus.approvedToolsCount} tools)`
                      : `Online (No LLM API key in backend/.env; ${backendStatus.approvedToolsCount} tools ready)`
                    : 'Not running (Using verified local clinical companion)'}
                </span>
              </div>
            </div>
          )}

          {/* Active Wellness Reminders Drawer */}
          {showRemindersDrawer && (
            <div className="p-3.5 bg-gradient-to-r from-naari-lavender-50 to-naari-pink-50 border-b border-naari-lavender-200 space-y-2 max-h-48 overflow-y-auto">
              <div className="flex items-center justify-between text-xs font-bold text-slate-900">
                <span className="flex items-center gap-1.5">
                  <Bell className="w-3.5 h-3.5 text-naari-lavender-600" />
                  Your Wellness Reminders ({reminders.length})
                </span>
                <button onClick={() => setShowRemindersDrawer(false)} className="text-slate-400">
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
              {reminders.length === 0 ? (
                <p className="text-[11px] text-slate-500">No reminders yet. Ask TARA to set one!</p>
              ) : (
                <div className="space-y-1.5">
                  {reminders.map(rem => (
                    <div
                      key={rem.id}
                      className="p-2 rounded-xl bg-white border border-naari-lavender-100 flex items-center justify-between gap-2 text-xs"
                    >
                      <button
                        type="button"
                        onClick={() => toggleReminder(rem.id)}
                        className="flex items-center gap-2 text-left min-w-0 flex-1"
                      >
                        <span
                          className={`w-4 h-4 rounded-md border flex items-center justify-center shrink-0 ${
                            rem.completed
                              ? 'bg-emerald-500 border-emerald-500 text-white'
                              : 'border-slate-300 bg-white'
                          }`}
                        >
                          {rem.completed && <Check className="w-3 h-3" />}
                        </span>
                        <div className="min-w-0">
                          <p className={`font-semibold truncate ${rem.completed ? 'line-through text-slate-400' : 'text-slate-800'}`}>
                            {rem.title}
                          </p>
                          <span className="text-[10px] text-slate-500">{rem.timeLabel}</span>
                        </div>
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteReminder(rem.id)}
                        className="p-1 text-slate-400 hover:text-rose-600"
                        title="Delete reminder"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Context Bar */}
          <div className="px-4 py-2 bg-white/80 border-b border-naari-lavender-100 flex items-center justify-between text-[11px] text-slate-600">
            <div className="flex items-center gap-1.5 truncate">
              <Brain className="w-3.5 h-3.5 text-naari-lavender-600 shrink-0" />
              <span className="truncate">
                Day {cycleDay} • {currentCyclePhase} • Water {todayLog.waterIntakeLiters || 0}L
              </span>
            </div>

            <button
              type="button"
              onClick={() => setShowConsentDrawer(!showConsentDrawer)}
              className="text-[10px] font-bold text-naari-lavender-700 hover:underline flex items-center gap-1 shrink-0"
            >
              <ShieldCheck className="w-3 h-3 text-emerald-600" />
              <span>{contextConsent ? 'Consent Active' : 'Private'}</span>
            </button>
          </div>

          {/* Honest Female Voice Notice (never silently switches to unrelated/male voice) */}
          {voiceNotice && !voiceMuted && (
            <div className="px-4 py-2 bg-amber-50 border-b border-amber-200 flex items-center justify-between gap-2 text-[11px] text-amber-900">
              <span>{voiceNotice}</span>
              <button
                type="button"
                onClick={() => setVoiceNotice(null)}
                className="text-amber-700 font-bold shrink-0"
              >
                Dismiss
              </button>
            </div>
          )}

          {/* Consent Drawer */}
          {showConsentDrawer && (
            <div className="p-3.5 bg-naari-lavender-50/90 border-b border-naari-lavender-200 text-xs text-slate-700 space-y-2">
              <div className="flex items-center justify-between font-bold text-naari-plum-900">
                <span>Authorized Health Context & Session Memory</span>
                <button onClick={() => setShowConsentDrawer(false)} className="text-slate-400">
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
              <p className="text-[11px] text-slate-600">
                TARA uses session memory to stay non-repetitive and only reads/logs records when consent is enabled.
              </p>
              <div className="flex items-center justify-between pt-1">
                <label className="flex items-center gap-2 cursor-pointer font-semibold text-[11px]">
                  <input
                    type="checkbox"
                    checked={contextConsent}
                    onChange={e => setContextConsent(e.target.checked)}
                    className="accent-naari-lavender-600"
                  />
                  <span>Allow health context & tool actions</span>
                </label>
                <button
                  type="button"
                  onClick={() => {
                    taraIntelligence.resetMemory();
                    setMessages([messages[0]]);
                    addToast('info', 'Memory Reset', 'TARA conversational memory cleared.');
                    setShowConsentDrawer(false);
                  }}
                  className="text-[10px] font-bold text-slate-500 hover:text-rose-600 flex items-center gap-1"
                >
                  <RotateCcw className="w-3 h-3" /> Clear Chat
                </button>
              </div>
            </div>
          )}

          {/* Conversation Stream */}
          <div className="flex-1 p-4 overflow-y-auto space-y-4 bg-gradient-to-b from-[#FAF8FE] via-white to-[#FDF4F7]">
            {messages.map(msg => (
              <div
                key={msg.id}
                className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}
              >
                {msg.sender === 'tara' && msg.toneTag && (
                  <span className="text-[9px] font-bold text-naari-lavender-700 bg-naari-lavender-50 px-2.5 py-0.5 rounded-full mb-1 border border-naari-lavender-200/70 flex items-center gap-1">
                    <Heart className="w-2.5 h-2.5 text-naari-pink-500" />
                    {msg.toneTag}
                  </span>
                )}

                <div
                  className={`p-3.5 rounded-2xl text-xs leading-relaxed ${
                    isExpanded ? 'max-w-[78%]' : 'max-w-[88%]'
                  } ${
                    msg.sender === 'user'
                      ? 'bg-gradient-to-r from-naari-lavender-600 to-naari-pink-500 text-white rounded-br-none shadow-soft-sm'
                      : 'bg-white border border-naari-lavender-200/80 text-slate-800 rounded-bl-none shadow-soft'
                  }`}
                >
                  <p className="whitespace-pre-wrap">{msg.text}</p>

                  {/* Interactive Rich Cards (Health Summaries, Reminders, Yes/No Confirmations, Task Receipts) */}
                  {msg.sender === 'tara' && msg.cards && msg.cards.length > 0 && (
                    <div className="mt-3 space-y-2.5">
                      {msg.cards.map(card => {
                        const toneClasses =
                          card.statusTone === 'emerald'
                            ? 'bg-emerald-50/70 border-emerald-200'
                            : card.statusTone === 'amber'
                            ? 'bg-amber-50/75 border-amber-200'
                            : card.statusTone === 'pink' || card.statusTone === 'rose'
                            ? 'bg-rose-50/70 border-rose-200'
                            : 'bg-naari-lavender-50/75 border-naari-lavender-200';

                        return (
                          <div
                            key={card.id}
                            className={`p-3 rounded-2xl border ${toneClasses} space-y-2.5`}
                          >
                            <div className="flex items-start justify-between gap-2">
                              <div>
                                <h4 className="font-serif font-bold text-xs text-slate-900">
                                  {card.title}
                                </h4>
                                {card.subtitle && (
                                  <p className="text-[11px] text-slate-600 mt-0.5">
                                    {card.subtitle}
                                  </p>
                                )}
                              </div>
                              {card.statusBadge && (
                                <span className="px-2 py-0.5 rounded-full bg-white text-[9px] font-extrabold text-slate-700 border border-slate-200 shrink-0">
                                  {card.statusBadge}
                                </span>
                              )}
                            </div>

                            {card.metrics && card.metrics.length > 0 && (
                              <div className="grid grid-cols-2 gap-1.5">
                                {card.metrics.map((metric, idx) => (
                                  <div
                                    key={idx}
                                    className="p-2 rounded-xl bg-white/90 border border-white shadow-soft-sm"
                                  >
                                    <span className="text-[9px] uppercase font-bold text-slate-400 block">
                                      {metric.label}
                                    </span>
                                    <span className="text-[11px] font-bold text-slate-900">
                                      {metric.value}
                                    </span>
                                  </div>
                                ))}
                              </div>
                            )}

                            {/* Resolved Confirmation Status or Interactive Buttons */}
                            {card.resolvedStatus ? (
                              <div
                                className={`p-2 rounded-xl text-[11px] font-bold flex items-center gap-1.5 ${
                                  card.resolvedStatus === 'confirmed'
                                    ? 'bg-emerald-100 text-emerald-900'
                                    : 'bg-slate-100 text-slate-600'
                                }`}
                              >
                                {card.resolvedStatus === 'confirmed' ? (
                                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                                ) : (
                                  <XCircle className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                                )}
                                <span>{card.resolvedText}</span>
                              </div>
                            ) : (
                              card.buttons &&
                              card.buttons.length > 0 && (
                                <div className="flex flex-wrap gap-2 pt-0.5">
                                  {card.buttons.map((btn, bIdx) => (
                                    <button
                                      key={bIdx}
                                      type="button"
                                      onClick={() => handleCardButtonClick(msg.id, card.id, btn)}
                                      className={`px-3 py-1.5 rounded-xl text-[11px] font-bold transition shadow-soft-sm ${
                                        btn.variant === 'yes'
                                          ? 'bg-gradient-to-r from-emerald-600 to-teal-600 text-white hover:opacity-95'
                                          : btn.variant === 'no'
                                          ? 'bg-white border border-slate-300 text-slate-700 hover:bg-slate-100'
                                          : btn.variant === 'primary'
                                          ? 'bg-gradient-to-r from-naari-lavender-600 to-naari-pink-500 text-white hover:opacity-95'
                                          : 'bg-white border border-naari-lavender-200 text-naari-lavender-800 hover:bg-naari-lavender-50'
                                      }`}
                                    >
                                      {btn.label}
                                    </button>
                                  ))}
                                </div>
                              )
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {/* Emergency Support Box */}
                  {msg.isEmergencyAlert && (
                    <div className="mt-3 p-3 rounded-xl bg-rose-50 border border-rose-300 text-rose-950 space-y-2">
                      <div className="flex items-center gap-1.5 font-bold text-rose-800">
                        <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
                        <span>Immediate Clinical & Crisis Support</span>
                      </div>
                      <div className="grid grid-cols-2 gap-2 text-[11px]">
                        <a
                          href="tel:112"
                          className="p-2 rounded-lg bg-rose-600 text-white font-bold flex items-center justify-center gap-1 shadow-sm"
                        >
                          <PhoneCall className="w-3 h-3" /> Call 112
                        </a>
                        <a
                          href="tel:14416"
                          className="p-2 rounded-lg bg-white border border-rose-300 text-rose-800 font-bold flex items-center justify-center gap-1"
                        >
                          <PhoneCall className="w-3 h-3" /> Call 14416
                        </a>
                      </div>
                    </div>
                  )}

                  {/* Follow-up Suggestion Chips */}
                  {msg.sender === 'tara' && msg.suggestedFollowUps && msg.suggestedFollowUps.length > 0 && (
                    <div className="mt-3 pt-2.5 border-t border-slate-100 space-y-1.5">
                      <span className="text-[10px] font-bold text-slate-400 flex items-center gap-1">
                        <CornerDownRight className="w-3 h-3 text-naari-lavender-500" /> Explore with TARA:
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {msg.suggestedFollowUps.map((chip, idx) => (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => handleSendMessage(chip)}
                            className="px-2.5 py-1 rounded-lg bg-naari-lavender-50 hover:bg-naari-lavender-100 text-naari-lavender-900 border border-naari-lavender-200/70 text-[10px] font-semibold transition flex items-center gap-1 text-left"
                          >
                            <span>{chip}</span>
                            <ChevronRight className="w-2.5 h-2.5 text-naari-lavender-500" />
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                <span className="text-[9px] text-slate-400 mt-0.5 px-1">{msg.timestamp}</span>
              </div>
            ))}

            {/* Thinking State Indicator */}
            {isProcessing && (
              <div className="flex items-center gap-2 text-naari-lavender-800 text-xs font-medium p-2.5 bg-naari-lavender-50/90 rounded-2xl w-48 border border-naari-lavender-200">
                <Sparkles className="w-3.5 h-3.5 text-naari-lavender-600 animate-spin" />
                <span>TARA is thinking...</span>
              </div>
            )}

            <div ref={chatBottomRef} />
          </div>

          {/* Speaking State Banner with Dedicated Stop Speaking Control */}
          {isSpeaking && (
            <div className="px-4 py-2 bg-gradient-to-r from-naari-lavender-50 to-naari-pink-50 border-t border-naari-lavender-200 flex items-center justify-between text-xs text-naari-plum-900">
              <div className="flex items-center gap-2">
                <Volume2 className="w-4 h-4 text-naari-lavender-600 animate-pulse" />
                <span className="font-semibold text-[11px]">
                  Speaking in {LANGUAGE_METADATA[voiceLanguage].nativeLabel} female voice...
                </span>
              </div>
              <button
                type="button"
                onClick={handleStopSpeaking}
                className="flex items-center gap-1 text-[10px] font-bold text-white bg-rose-600 px-2.5 py-1 rounded-lg hover:bg-rose-700 transition shadow-sm"
              >
                <Square className="w-2.5 h-2.5 fill-current" />
                <span>Stop Speaking</span>
              </button>
            </div>
          )}

          {/* Listening Banner */}
          {micState === 'listening' && (
            <div className="px-4 py-2 bg-rose-50 border-t border-rose-200 flex items-center justify-between text-xs text-rose-900">
              <div className="flex items-center gap-2">
                <Mic className="w-4 h-4 text-rose-600 animate-pulse" />
                <span className="font-bold text-[11px]">
                  Listening in {LANGUAGE_METADATA[voiceLanguage].nativeLabel}... speak naturally
                </span>
              </div>
              <button
                type="button"
                onClick={handleToggleVoice}
                className="text-[10px] font-bold text-white bg-rose-600 px-2.5 py-0.5 rounded-lg hover:bg-rose-700"
              >
                Stop Mic
              </button>
            </div>
          )}

          {/* Quick Interactive Action Prompts */}
          <div className="px-3 py-1.5 bg-slate-50 border-t border-slate-100 flex items-center gap-1.5 overflow-x-auto no-scrollbar text-[10px]">
            <span className="text-slate-400 shrink-0 font-medium">Quick actions:</span>
            {[
              { label: 'Log Cramps', prompt: 'TARA, log cramps for today.' },
              { label: 'Previous Cycle', prompt: 'Show my previous cycle.' },
              { label: 'Latest Report', prompt: 'Open my latest health report.' },
              { label: 'Fitness Plan', prompt: 'Show my fitness plan.' },
              { label: 'Exercise Reminder', prompt: 'Remind me to exercise tomorrow.' },
              { label: 'Find Doctors', prompt: 'Find available doctors' },
              { label: 'Health Summary', prompt: 'Show my health summary' },
            ].map((item, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => handleSendMessage(item.prompt)}
                className="px-2.5 py-1 rounded-full bg-white border border-naari-lavender-200 text-slate-700 hover:border-naari-lavender-500 hover:text-naari-lavender-800 shrink-0 font-semibold transition"
              >
                {item.label}
              </button>
            ))}
          </div>

          {/* Input Bar: Microphone + Text Input + Stop-Speaking (if muted/active) + Send */}
          <div className="p-3 bg-white border-t border-naari-lavender-100">
            <form
              onSubmit={e => {
                e.preventDefault();
                handleSendMessage();
              }}
              className="flex items-center gap-2"
            >
              <button
                type="button"
                onClick={handleToggleVoice}
                aria-label={micState === 'listening' ? 'Stop microphone' : 'Start microphone'}
                className={`p-2.5 rounded-2xl border transition-all ${
                  micState === 'listening'
                    ? 'bg-rose-500 text-white border-rose-600 animate-pulse ring-4 ring-rose-200'
                    : 'bg-naari-lavender-50 text-naari-lavender-700 border-naari-lavender-200 hover:bg-naari-lavender-100'
                }`}
                title={micState === 'listening' ? 'Listening... click to stop' : 'Speak to TARA'}
              >
                {micState === 'listening' ? <Mic className="w-4 h-4" /> : <MicOff className="w-4 h-4" />}
              </button>

              <input
                type="text"
                value={inputText}
                onChange={e => setInputText(e.target.value)}
                placeholder={
                  micState === 'listening'
                    ? `Listening in ${LANGUAGE_METADATA[voiceLanguage].nativeLabel}...`
                    : `Message TARA in ${LANGUAGE_METADATA[voiceLanguage].nativeLabel}...`
                }
                aria-label="Message TARA"
                className="flex-1 px-3.5 py-2.5 rounded-2xl border border-slate-200 text-xs focus:outline-none focus:border-naari-lavender-500 focus:ring-2 focus:ring-naari-lavender-100"
              />

              <button
                type="submit"
                disabled={!inputText.trim() || isProcessing}
                aria-label="Send message"
                className="p-2.5 rounded-2xl bg-gradient-to-r from-naari-lavender-600 to-naari-pink-500 text-white hover:shadow-soft transition disabled:opacity-40"
                title="Send message"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>

            <div className="flex items-center justify-between mt-2 px-1 text-[10px] text-slate-400">
              <span>
                Voice: {voiceProfile.available ? voiceProfile.name : `${LANGUAGE_METADATA[voiceLanguage].label} Female TTS Needed`}
              </span>
              <span>Supportive companion • Not a medical diagnosis</span>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
