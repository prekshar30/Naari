// TARA Conversational Intelligence Engine
// Best Friend Persona: Caring, mature, supportive, intelligent female friend who deeply understands women's health.
// Multi-turn context memory, follow-up reasoning ("why?", "what should I do now?", "tell me more", "is this normal?"), and genuine trilingual clinical guidance.

import { SupportedLanguage } from './speechService';
import { UserProfile, CyclePhase, PCOSScreening, LabReport } from '../types';

export type EmotionState = 'anxious' | 'frustrated' | 'sad' | 'fatigued' | 'joyful' | 'curious' | 'neutral';

export type ConversationalTopic =
  | 'cramps'
  | 'fatigue'
  | 'pcos'
  | 'ferritin_labs'
  | 'sleep_stress'
  | 'nutrition'
  | 'ovulation'
  | 'mood_swings'
  | 'headache_migraine'
  | 'thyroid'
  | 'doctor_consult'
  | 'missed_period'
  | 'fertility'
  | 'language_switch'
  | 'general';

export interface ConversationalTurn {
  id: string;
  sender: 'user' | 'tara';
  text: string;
  timestamp: string;
  topic?: ConversationalTopic;
  emotion?: EmotionState;
}

export type TaraCardType =
  | 'health_summary'
  | 'reminder_card'
  | 'confirmation_prompt'
  | 'task_confirmation'
  | 'action_card'
  | 'clarification_card';

export type TaraActionStage =
  | 'navigated'
  | 'retrieved'
  | 'prepared'
  | 'completed'
  | 'clarification_needed'
  | 'rejected'
  | 'failed';

export interface TaraActionButton {
  label: string;
  variant: 'yes' | 'no' | 'primary' | 'secondary';
  actionType: 'confirm_tool' | 'cancel' | 'navigate' | 'execute_tool' | 'send_prompt';
  toolName?: string;
  toolArgs?: Record<string, any>;
  targetPage?: string;
  promptText?: string;
}

export interface TaraInteractiveCard {
  id: string;
  cardType: TaraCardType;
  actionStage?: TaraActionStage;
  title: string;
  subtitle?: string;
  metrics?: { label: string; value: string }[];
  statusBadge?: string;
  statusTone?: 'lavender' | 'pink' | 'emerald' | 'amber' | 'rose';
  buttons?: TaraActionButton[];
  resolvedStatus?: 'confirmed' | 'cancelled';
  resolvedText?: string;
}

export interface TaraContextMemory {
  lastTopic: ConversationalTopic;
  lastUserQuery: string;
  lastTaraAdvice: string;
  turnCount: number;
  emotionalArc: EmotionState[];
  mentionedTopics: ConversationalTopic[];
  lastOpenerIndex: number;
}

export interface TaraResponseResult {
  responseText: string;
  toneTag: string;
  emotion: EmotionState;
  detectedTopic: ConversationalTopic;
  isEmergencyAlert: boolean;
  suggestedFollowUps: string[];
  cards?: TaraInteractiveCard[];
  autoExecuteTool?: {
    toolName: string;
    toolArgs: Record<string, any>;
  };
}

export class TaraIntelligenceEngine {
  private memory: TaraContextMemory = {
    lastTopic: 'general',
    lastUserQuery: '',
    lastTaraAdvice: '',
    turnCount: 0,
    emotionalArc: [],
    mentionedTopics: [],
    lastOpenerIndex: -1,
  };

  public resetMemory() {
    this.memory = {
      lastTopic: 'general',
      lastUserQuery: '',
      lastTaraAdvice: '',
      turnCount: 0,
      emotionalArc: [],
      mentionedTopics: [],
      lastOpenerIndex: -1,
    };
  }

  public getMemory(): TaraContextMemory {
    return { ...this.memory };
  }

  /**
   * Detects structured, allowlisted backend application function calls from natural user intent.
   * Returns null for open-ended emotional/educational conversation so natural chat flow handles it.
   */
  public detectActionIntent(
    rawInput: string,
    lang: SupportedLanguage
  ): { toolName: string; toolArgs: Record<string, any> } | null {
    const text = rawInput.toLowerCase().trim();

    // 1. Essential Market Categories & Orders (never purchase without explicit confirmation)
    if (
      text.includes('donate') ||
      text.includes('donation') ||
      text.includes('care fund') ||
      text.includes('ದಾನ') ||
      text.includes('दान')
    ) {
      const amountMatch = text.match(/(\d{2,6})/);
      if (amountMatch || text.includes('donate ') || text.includes('contribution')) {
        return {
          toolName: 'prepare_care_fund_donation',
          toolArgs: {
            amount: amountMatch ? Number(amountMatch[1]) : 0,
            cause: text.includes('hygiene') || text.includes('pad') ? 'menstrual_dignity' : 'healthcare_assistance',
          },
        };
      }
      return { toolName: 'navigate_to_section', toolArgs: { page: 'care-fund' } };
    }

    if (
      text.includes('sanitary pad') ||
      text.includes('panty liner') ||
      text.includes('menstrual cup') ||
      text.includes('tampon') ||
      text.includes('period underwear') ||
      text.includes('intimate wash') ||
      text.includes('hygiene wipe') ||
      text.includes('hot water bag') ||
      text.includes('heating patch') ||
      text.includes('marketplace') ||
      text.includes('essential market') ||
      text.includes('shop')
    ) {
      let category = 'All';
      if (text.includes('pad') || text.includes('liner')) category = 'Sanitary Pads & Liners';
      else if (text.includes('cup')) category = 'Menstrual Cups';
      else if (text.includes('tampon')) category = 'Tampons';
      else if (text.includes('underwear') || text.includes('cloth')) category = 'Reusable & Period Underwear';
      else if (text.includes('wash') || text.includes('wipe')) category = 'Intimate Hygiene & Wipes';
      else if (text.includes('hot water') || text.includes('patch') || text.includes('roll-on')) category = 'Cramp & Pain Relief';
      else if (text.includes('tea')) category = 'Herbal Teas & Tonics';
      else if (text.includes('inositol') || text.includes('supplement')) category = 'Hormone Balance Supplements';
      else if (text.includes('kit') || text.includes('suvidha')) category = 'Hygiene Kits & Subsidized';

      return { toolName: 'open_marketplace_category', toolArgs: { category } };
    }

    // 2. Doctor Connectivity (find real doctors, open portal, or prepare booking)
    if (
      text.includes('book doctor') ||
      text.includes('book appointment') ||
      text.includes('book consultation') ||
      text.includes('schedule doctor')
    ) {
      return {
        toolName: 'request_consultation_booking',
        toolArgs: { doctor_id: 'doc_priya_01', preferred_date: '2026-12-02', time_slot: '04:30 PM' },
      };
    }

    if (
      text.includes('find doctor') ||
      text.includes('find gynaec') ||
      text.includes('find gyne') ||
      text.includes('available doctor') ||
      text.includes('list doctor') ||
      text.includes('ವೈದ್ಯರನ್ನು ಹುಡುಕಿ') ||
      text.includes('डॉक्टर ढूंढो')
    ) {
      const q = text.includes('pcos')
        ? 'pcos'
        : text.includes('endo')
        ? 'endometriosis'
        : text.includes('pelvic')
        ? 'pelvic'
        : text.includes('thyroid')
        ? 'thyroid'
        : '';
      return { toolName: 'find_doctors', toolArgs: { query: q } };
    }

    if (
      text.includes('open doctor') ||
      text.includes('doctor portal') ||
      text.includes('doctor connect') ||
      text.includes('ಡಾಕ್ಟರ್ ಕನೆಕ್ಟ್') ||
      text.includes('डॉक्टर कनेक्ट')
    ) {
      return { toolName: 'navigate_to_section', toolArgs: { page: 'doctor-connect' } };
    }

    // 3. Period Tracker Actions: previous cycle, add/update period dates, log cramps/flow/mood/symptoms, open calendar
    if (
      text.includes('previous cycle') ||
      text.includes('last cycle') ||
      text.includes('past cycle') ||
      text.includes('cycle history') ||
      text.includes('previous period') ||
      text.includes('ಹಿಂದಿನ ಚಕ್ರ') ||
      text.includes('पिछला चक्र') ||
      text.includes('पिछले तीन चक्र')
    ) {
      return { toolName: 'get_cycle_history', toolArgs: {} };
    }

    if (
      (text.includes('add period') ||
        text.includes('log period') ||
        text.includes('update period') ||
        text.includes('period dates')) &&
      !text.includes('why')
    ) {
      const dates = text.match(/\d{4}-\d{2}-\d{2}/g) || [];
      const flowIntensity = text.includes('heavy')
        ? 'heavy'
        : text.includes('light')
        ? 'light'
        : 'medium';
      return {
        toolName: 'add_or_update_period_record',
        toolArgs: {
          start_date: dates[0] || '',
          end_date: dates[1] || dates[0] || '',
          flow_intensity: flowIntensity,
        },
      };
    }

    if (
      text.includes('open period') ||
      text.includes('period calendar') ||
      text.includes('open cycle') ||
      text.includes('cycle tracker') ||
      text.includes('ಪಿರಿಯಡ್ ಟ್ರ್ಯಾಕರ್') ||
      text.includes('ಕ್ಯಾಲೆಂಡರ್ ತೆರೆಯಿರಿ') ||
      text.includes('पीरियड कैलेंडर') ||
      text.includes('पीरियड ट्रैकर')
    ) {
      return { toolName: 'navigate_to_section', toolArgs: { page: 'cycle' } };
    }

    // Explicit symptom / cramp / flow / mood logging (not "Why do I have cramps?")
    const isLoggingVerb =
      text.includes('log ') ||
      text.includes('record ') ||
      text.includes('track ') ||
      text.includes('save ') ||
      text.includes('ದಾಖಲಿಸಿ') ||
      text.includes('लॉग') ||
      text.includes('दर्ज');

    if (isLoggingVerb && (text.includes('cramp') || text.includes('ಸೆಳೆತ') || text.includes('ऐंठन') || text.includes('क्रैम्प'))) {
      let score: number | null = null;
      let label = 'Menstrual Cramps';
      if (text.includes('mild') || text.includes('light') || text.includes('ಸೌಮ್ಯ') || text.includes('हल्का')) {
        score = 2;
        label = 'Mild Cramps';
      } else if (text.includes('moderate') || text.includes('medium') || text.includes('ಸಾಧಾರಣ') || text.includes('मध्यम')) {
        score = 3;
        label = 'Moderate Cramps';
      } else if (text.includes('severe') || text.includes('bad') || text.includes('heavy') || text.includes('ತೀವ್ರ') || text.includes('तेज')) {
        score = 5;
        label = 'Severe Cramps';
      }
      return {
        toolName: 'log_daily_symptom',
        toolArgs: {
          symptom: label,
          ...(score !== null ? { cramp_score: score } : { ask_severity_if_missing: true }),
        },
      };
    }

    if (isLoggingVerb && (text.includes('flow') || text.includes('spotting') || text.includes('bleed'))) {
      const flow = text.includes('heavy')
        ? 'heavy'
        : text.includes('light')
        ? 'light'
        : text.includes('spotting')
        ? 'spotting'
        : 'medium';
      return {
        toolName: 'log_daily_symptom',
        toolArgs: { symptom: `${flow} menstrual flow`, flow },
      };
    }

    if (isLoggingVerb && (text.includes('mood') || text.includes('anxious') || text.includes('tired') || text.includes('fatigued') || text.includes('happy') || text.includes('serene'))) {
      const mood = text.includes('anxious')
        ? 'anxious'
        : text.includes('tired') || text.includes('fatigued')
        ? 'fatigued'
        : text.includes('serene') || text.includes('calm')
        ? 'serene'
        : text.includes('irritat')
        ? 'irritated'
        : 'focused';
      return {
        toolName: 'log_daily_symptom',
        toolArgs: { symptom: `Mood: ${mood}`, mood },
      };
    }

    // 4. Health Records: latest health report, health trends, open lab reports
    if (
      text.includes('latest health report') ||
      text.includes('latest report') ||
      text.includes('open my lab') ||
      text.includes('show my lab') ||
      text.includes('my lab report') ||
      text.includes('health report') ||
      text.includes('ಲ್ಯಾಬ್ ವರದಿ') ||
      text.includes('लैब रिपोर्ट')
    ) {
      // Distinguish simple explanation request ("explain my ferritin report") vs opening/retrieving reports
      if (!text.includes('explain')) {
        return {
          toolName: 'get_health_reports',
          toolArgs: { open_page: text.includes('open') || text.includes('ತೆರೆಯಿರಿ') || text.includes('खोलो') },
        };
      }
    }

    if (text.includes('health trend') || text.includes('my trends') || text.includes('biomarker trend')) {
      return { toolName: 'get_health_trends', toolArgs: {} };
    }

    // 5. Wellness: fitness, nutrition, completed activities, reminders
    if (
      text.includes('fitness plan') ||
      text.includes('open fitness') ||
      text.includes('show my workout') ||
      text.includes('fitness activit') ||
      text.includes('ವ್ಯಾಯಾಮ ಯೋಜನೆ') ||
      text.includes('फिटनेस')
    ) {
      return { toolName: 'navigate_to_section', toolArgs: { page: 'fitness' } };
    }

    if (
      text.includes('nutrition plan') ||
      text.includes('open nutrition') ||
      text.includes('personalised nutrition') ||
      text.includes('personalized nutrition') ||
      text.includes('indian nutrition') ||
      text.includes('ಪೌಷ್ಟಿಕಾಂಶ') ||
      text.includes('पोषण')
    ) {
      return { toolName: 'navigate_to_section', toolArgs: { page: 'nutrition' } };
    }

    if (
      text.includes('complete mission') ||
      text.includes('completed wellness') ||
      text.includes('finished workout') ||
      text.includes('finished exercise') ||
      text.includes('complete activity') ||
      text.includes('record completed')
    ) {
      const mId = text.includes('hydration') || text.includes('water')
        ? 'mis_01'
        : text.includes('wind') || text.includes('sleep')
        ? 'mis_06'
        : text.includes('exercise') || text.includes('workout') || text.includes('movement')
        ? 'mis_03'
        : '';
      return {
        toolName: 'complete_daily_mission',
        toolArgs: mId ? { mission_id: mId } : {},
      };
    }

    if (
      text.includes('remind me') ||
      text.includes('set a reminder') ||
      text.includes('set reminder') ||
      text.includes('ಜ್ಞಾಪನೆ') ||
      text.includes('ರಿಮೈಂಡರ್') ||
      text.includes('रिमाइंडर') ||
      text.includes('याद दिला')
    ) {
      let title = 'Daily Health Check-In';
      let category = 'hydration';
      let timeLabel = text.includes('tomorrow') || text.includes('ನಾಳೆ') || text.includes('कल')
        ? 'Tomorrow, 07:30 AM'
        : 'Today, 08:00 PM';

      if (text.includes('exercise') || text.includes('workout') || text.includes('walk') || text.includes('yoga') || text.includes('ವ್ಯಾಯಾಮ') || text.includes('व्यायाम')) {
        title = lang === 'kn' ? 'ದಿನದ ವ್ಯಾಯಾಮ' : lang === 'hi' ? 'कल व्यायाम सत्र' : 'Exercise & Cycle-Synced Movement';
        category = 'fitness';
      } else if (text.includes('water') || text.includes('hydrat') || text.includes('ನೀರು') || text.includes('पानी')) {
        title = lang === 'kn' ? 'ನೀರು ಕುಡಿಯಿರಿ' : lang === 'hi' ? 'पानी पिएं' : 'Drink 500ml Electrolyte Water';
        category = 'hydration';
      } else if (text.includes('sleep') || text.includes('wind') || text.includes('ನಿದ್ರೆ') || text.includes('नींद')) {
        title = 'Screen-Free Lavender Wind-Down';
        category = 'sleep';
        timeLabel = '09:30 PM Daily';
      } else if (text.includes('inositol') || text.includes('pill') || text.includes('iron') || text.includes('medicine')) {
        title = 'Myo-Inositol & Supplement Intake';
        category = 'medication';
      }

      return {
        toolName: 'create_reminder',
        toolArgs: { title, time_label: timeLabel, category },
      };
    }

    return null;
  }

  /**
   * Generates dynamic, varied greetings in English, Hindi, and Kannada.
   */
  public getVariedGreeting(user: UserProfile, cycleDay: number, phase: CyclePhase, lang: SupportedLanguage): string {
    const greetingsEn = [
      `Hey ${user.name}! I'm so glad you're here. You're on Day ${cycleDay} of your cycle (${phase} phase). How has your day felt so far? I'm listening with my whole heart.`,
      `Hi ${user.name}, welcome back! Your body is currently in its ${phase} phase (Day ${cycleDay}). How are your energy levels and how are you feeling inside?`,
      `Warm hello, my friend! It's Day ${cycleDay} (${phase} phase) for you. Take a comfortable breath — whether you have questions about your cycle, labs, or just want to vent, I'm right here with you.`,
    ];

    const greetingsHi = [
      `नमस्ते ${user.name}! आपसे बात करके हमेशा बहुत अच्छा लगता है। आज आपके चक्र का दिन ${cycleDay} (${phase} फेज़) है। आप अंदर से कैसा महसूस कर रही हैं? बेझिझक मुझसे अपनी बात साझा करें।`,
      `हेलो प्यारी ${user.name}! आज आपका शरीर ${phase} फेज़ में है। आपकी ऊर्जा और मनोदशा कैसी है? अपने स्वास्थ्य, पीरियड्स, पोषण या रिपोर्ट्स के बारे में मुझसे कुछ भी पूछ सकती हैं।`,
      `नमस्ते सहेली ${user.name}! दिन ${cycleDay} पर आपका स्वागत है। एक सुकून भरी गहरी साँस लें — आज आपका दिन कैसा बीत रहा है? मैं आपको सुनने के लिए पूरी तरह तैयार हूँ।`,
    ];

    const greetingsKn = [
      `ನಮಸ್ಕಾರ ${user.name}! ನಿಮ್ಮೊಂದಿಗೆ ಮಾತನಾಡಲು ನನಗೆ ತುಂಬಾ ಸಂತೋಷ. ಇಂದು ನಿಮ್ಮ ಋತುಚಕ್ರದ ದಿನ ${cycleDay} (${phase} ಹಂತ). ನೀವು ಇಂದು ಹೇಗೆ ಅನುಭವಿಸುತ್ತಿದ್ದೀರಿ? ನಾನು ಸದಾ ಪ್ರೀತಿಯಿಂದ ಕೇಳಲು ಸಿದ್ಧಳಿದ್ದೇನೆ.`,
      `ಹಲೋ ${user.name}! ನಿಮ್ಮ ದೇಹವು ಈಗ ${phase} ಹಂತದಲ್ಲಿದೆ. ನಿಮ್ಮ ಶಕ್ತಿ ಮತ್ತು ಮನಸ್ಥಿತಿ ಹೇಗಿದೆ? ನಿಮ್ಮ ಋತುಚಕ್ರ, ಲ್ಯಾಬ್ ವರದಿಗಳು ಅಥವಾ ಯಾವುದೇ ಆರೋಗ್ಯ ವಿಷಯದ ಬಗ್ಗೆ ಮುಕ್ತವಾಗಿ ಮಾತನಾಡಿ.`,
      `ಆತ್ಮೀಯ ನಮಸ್ಕಾರ ಗೆಳತಿ ${user.name}! ದಿನ ${cycleDay} ಕ್ಕೆ ಸುಸ್ವಾಗತ. ಆರಾಮವಾಗಿ ಉಸಿರಾಡಿ — ಇಂದು ನಿಮ್ಮ ಮನಸ್ಸು ಮತ್ತು ಶರೀರ ಹೇಗಿದೆ? ನಿಮ್ಮ ಸಂಗಾತಿಯಾಗಿ ನಾನು ಇಲ್ಲಿದ್ದೇನೆ.`,
    ];

    const pool = lang === 'kn' ? greetingsKn : lang === 'hi' ? greetingsHi : greetingsEn;
    const randomIndex = Math.floor(Math.random() * pool.length);
    return pool[randomIndex];
  }

  /**
   * Detects emotional nuances from user input across English, Kannada, Hindi and transliterated vernaculars.
   */
  public detectEmotion(input: string): EmotionState {
    const text = input.toLowerCase();

    // Anxiety & Worry
    if (
      text.includes('anxious') ||
      text.includes('scared') ||
      text.includes('worried') ||
      text.includes('panic') ||
      text.includes('afraid') ||
      text.includes('what if') ||
      text.includes('nervous') ||
      text.includes('ಹೆದರಿಕೆ') ||
      text.includes('ಆತಂಕ') ||
      text.includes('ಗಾಬರಿ') ||
      text.includes('ಭಯ') ||
      text.includes('hedarike') ||
      text.includes('aatanka') ||
      text.includes('डर') ||
      text.includes('चिंता') ||
      text.includes('घबराहट') ||
      text.includes('chinta') ||
      text.includes('darr') ||
      text.includes('tension')
    ) {
      return 'anxious';
    }

    // Frustration & Pain
    if (
      text.includes('frustrated') ||
      text.includes('annoyed') ||
      text.includes('angry') ||
      text.includes('hate this') ||
      text.includes('cramp') ||
      text.includes('kramp') ||
      text.includes('pain') ||
      text.includes('hurts') ||
      text.includes('irritated') ||
      text.includes('ಸೆಳೆತ') ||
      text.includes('ನೋವು') ||
      text.includes('ಕೋಪ') ||
      text.includes('ಸಿಟ್ಟು') ||
      text.includes('ಕಿರಿಕಿರಿ') ||
      text.includes('novu') ||
      text.includes('seleta') ||
      text.includes('dard') ||
      text.includes('दर्द') ||
      text.includes('ऐंठन') ||
      text.includes('गुस्सा') ||
      text.includes('परेशान') ||
      text.includes('तकलीफ')
    ) {
      return 'frustrated';
    }

    // Sadness & Overwhelm
    if (
      text.includes('sad') ||
      text.includes('crying') ||
      text.includes('depressed') ||
      text.includes('lonely') ||
      text.includes('hopeless') ||
      text.includes('cried') ||
      text.includes('heavy heart') ||
      text.includes('ದುಃಖ') ||
      text.includes('ಅಳು') ||
      text.includes('ಏಕಾಂಗಿ') ||
      text.includes('ಬೇಜಾರು') ||
      text.includes('sankata') ||
      text.includes('bejaru') ||
      text.includes('ಉದಾಸ') ||
      text.includes('उदास') ||
      text.includes('रो रही') ||
      text.includes('रोना') ||
      text.includes('अकेलापन') ||
      text.includes('اداس')
    ) {
      return 'sad';
    }

    // Fatigue & Exhaustion
    if (
      text.includes('tired') ||
      text.includes('exhausted') ||
      text.includes('low energy') ||
      text.includes('burnout') ||
      text.includes('no energy') ||
      text.includes('drained') ||
      text.includes('sleepy') ||
      text.includes('weak') ||
      text.includes('ಆಯಾಸ') ||
      text.includes('ಸುಸ್ತು') ||
      text.includes('ಬಳಲಿಕೆ') ||
      text.includes('aayasa') ||
      text.includes('susthu') ||
      text.includes('thakan') ||
      text.includes('kamzori') ||
      text.includes('थकान') ||
      text.includes('सुस्ती') ||
      text.includes('कमजोरी') ||
      text.includes('सुस्त')
    ) {
      return 'fatigued';
    }

    // Joy & Relief
    if (
      text.includes('happy') ||
      text.includes('great') ||
      text.includes('better') ||
      text.includes('good') ||
      text.includes('yay') ||
      text.includes('energized') ||
      text.includes('relieved') ||
      text.includes('thanks') ||
      text.includes('thank you') ||
      text.includes('ಖುಷಿ') ||
      text.includes('ಉತ್ತಮ') ||
      text.includes('ನೆಮ್ಮದಿ') ||
      text.includes('ಧನ್ಯವಾದ') ||
      text.includes('khushi') ||
      text.includes('dhanyavada') ||
      text.includes('खुश') ||
      text.includes('बेहतर') ||
      text.includes('राहत') ||
      text.includes('धन्यवाद') ||
      text.includes('शुक्रिया')
    ) {
      return 'joyful';
    }

    // Curiosity & Questions
    if (
      text.includes('why') ||
      text.includes('how') ||
      text.includes('what should') ||
      text.includes('tell me') ||
      text.includes('explain') ||
      text.includes('ಏಕೆ') ||
      text.includes('ಯಾಕೆ') ||
      text.includes('ಹೇಗೆ') ||
      text.includes('ತಿಳಿಸಿ') ||
      text.includes('hege') ||
      text.includes('yaake') ||
      text.includes('kyun') ||
      text.includes('kaise') ||
      text.includes('क्यों') ||
      text.includes('कैसे') ||
      text.includes('बताओ') ||
      text.includes('समझाओ')
    ) {
      return 'curious';
    }

    return 'neutral';
  }

  /**
   * Detects whether user message is a follow-up query to the ongoing conversation.
   */
  public detectFollowUpType(input: string): 'why' | 'what_next' | 'tell_more' | 'is_normal' | 'doctor_visit' | null {
    const text = input.toLowerCase().trim();

    // "Why?" follow-up
    if (
      text === 'why' ||
      text === 'why?' ||
      text.startsWith('why ') ||
      text.includes('why does this happen') ||
      text.includes('why is that') ||
      text.includes('reason') ||
      text === 'ಏಕೆ?' ||
      text === 'ಯಾಕೆ?' ||
      text.includes('ಏಕೆ') ||
      text.includes('ಯಾಕೆ') ||
      text.includes('ಯಾಕೆ ಹೀಗಾಗುತ್ತೆ') ||
      text.includes('ಕಾರಣವೇನು') ||
      text === 'yaake' ||
      text === 'yaake?' ||
      text === 'क्यों?' ||
      text.includes('क्यों') ||
      text.includes('ऐसा क्यों होता है') ||
      text.includes('कारण क्या है') ||
      text === 'kyun' ||
      text === 'kyun?'
    ) {
      return 'why';
    }

    // "What should I do now?" follow-up
    if (
      text.includes('what should i do') ||
      text.includes('what next') ||
      text.includes('what now') ||
      text.includes('what to do') ||
      text.includes('how to fix') ||
      text.includes('suggestions') ||
      text.includes('ಈಗ ಏನು ಮಾಡಬೇಕು') ||
      text.includes('ಮುಂದೇನು') ||
      text.includes('ಪರಿಹಾರವೇನು') ||
      text.includes('en madli') ||
      text.includes('en madodu') ||
      text.includes('eega en madbeku') ||
      text.includes('अब क्या करें') ||
      text.includes('अब क्या करना चाहिए') ||
      text.includes('अब मुझे क्या करना चाहिए') ||
      text.includes('क्या उपाय है') ||
      text.includes('ab kya karein') ||
      text.includes('ab kya karu')
    ) {
      return 'what_next';
    }

    // "Tell me more" follow-up
    if (
      text.includes('tell me more') ||
      text.includes('explain more') ||
      text.includes('more details') ||
      text.includes('elaborate') ||
      text.includes('expand') ||
      text.includes('ಇನ್ನಷ್ಟು ತಿಳಿಸಿ') ||
      text.includes('ವಿವರವಾಗಿ ಹೇಳಿ') ||
      text.includes('ಹೆಚ್ಚಿನ ವಿವರ') ||
      text.includes('inneshtu thilisi') ||
      text.includes('और बताओ') ||
      text.includes('विस्तार से बताओ') ||
      text.includes('डिटेल में समझाओ') ||
      text.includes('aur batao')
    ) {
      return 'tell_more';
    }

    // "Is this normal?" follow-up
    if (
      text.includes('is this normal') ||
      text.includes('is it normal') ||
      text.includes('should i worry') ||
      text.includes('is it okay') ||
      text.includes('safe') ||
      text.includes('ಇದು ಸಾಮಾನ್ಯವೇ') ||
      text.includes('ಸಹಜವೇ') ||
      text.includes('ಹೆದರಬೇಕೆ') ||
      text.includes('samanyave') ||
      text.includes('sahajave') ||
      text.includes('क्या यह सामान्य है') ||
      text.includes('क्या यह नॉर्मल है') ||
      text.includes('क्या चिंता की बात है') ||
      text.includes('kya yeh normal hai')
    ) {
      return 'is_normal';
    }

    // "Should I see a doctor?" follow-up
    if (
      text.includes('doctor') ||
      text.includes('gynaecologist') ||
      text.includes('hospital') ||
      text.includes('appointment') ||
      text.includes('ವೈದ್ಯರು') ||
      text.includes('ಡಾಕ್ಟರ್') ||
      text.includes('ಭೇಟಿ') ||
      text.includes('daktar') ||
      text.includes('डॉक्टर') ||
      text.includes('अस्पताल') ||
      text.includes('दिखाना पड़ेगा')
    ) {
      return 'doctor_visit';
    }

    return null;
  }

  /**
   * Check for clinical emergency triggers.
   */
  public checkEmergency(input: string): boolean {
    const text = input.toLowerCase();
    return (
      text.includes('bleed through') ||
      text.includes('soaking a pad every hour') ||
      text.includes('unbearable pain') ||
      text.includes('severe chest pain') ||
      text.includes('fainted') ||
      text.includes('passed out') ||
      text.includes('cannot breathe') ||
      text.includes('suicide') ||
      text.includes('want to die') ||
      text.includes('kill myself') ||
      text.includes('end my life') ||
      text.includes('cannot bear this life') ||
      text.includes('ಅತಿಯಾದ ರಕ್ತಸ್ರಾವ') ||
      text.includes('ತಾಳಲಾರದ ನೋವು') ||
      text.includes('ಪ್ರಜ್ಞೆ ತಪ್ಪಿತು') ||
      text.includes('ಸಾಯಬೇಕು') ||
      text.includes('ಅತಿಯಾದ ನೋವು') ||
      text.includes('अत्यधिक रक्तस्राव') ||
      text.includes('असहनीय दर्द') ||
      text.includes('बेहोश') ||
      text.includes('जान देना') ||
      text.includes('आत्महत्या') ||
      text.includes('जीने का मन नहीं')
    );
  }

  /**
   * Main conversational intelligence generator.
   * Strictly honors the selected language (en, kn, hi).
   */
  public generateResponse(
    userPrompt: string,
    user: UserProfile,
    cycleDay: number,
    phase: CyclePhase,
    pcosData: PCOSScreening,
    labReports: LabReport[],
    lang: SupportedLanguage
  ): TaraResponseResult {
    const isEmergency = this.checkEmergency(userPrompt);

    // 1. Emergency safety interception
    if (isEmergency) {
      if (lang === 'kn') {
        return {
          responseText: `ದಯವಿಟ್ಟು ಗಮನಿಸಿ ${user.name}: ನಿಮ್ಮ ಮಾತುಗಳು ತೀವ್ರ ನೋವು, ಅತಿಯಾದ ರಕ್ತಸ್ರಾವ ಅಥವಾ ತೀವ್ರ ಮಾನಸಿಕ ಸಂಕಟವನ್ನು ಸೂಚಿಸುತ್ತವೆ. ನಾನು ನಿಮ್ಮ AI ಒಡನಾಡಿ, ಆದರೆ ಈ ಕ್ಷಣದಲ್ಲಿ ನಿಮಗೆ ತಕ್ಷಣದ ವೈದ್ಯಕೀಯ ನೆರವು ಬೇಕು.\n\nದಯವಿಟ್ಟು ತಕ್ಷಣ 112 (ರಾಷ್ಟ್ರೀಯ ತುರ್ತು ಸೇವೆ) ಅಥವಾ 14416 (ಟೆಲಿ-ಮಾನಸ್ 24/7 ಮಾನಸಿಕ ಆರೋಗ್ಯ ಸಹಾಯವಾಣಿ) ಗೆ ಕರೆ ಮಾಡಿ, ಅಥವಾ ನಿಮ್ಮ ಹತ್ತಿರದ ಆಸ್ಪತ್ರೆಗೆ ಭೇಟಿ ನೀಡಿ. ನಿಮ್ಮ ಸುರಕ್ಷತೆ ಮತ್ತು ಪ್ರಾಣ ನಮಗೆ ಅತ್ಯಂತ ಅಮೂಲ್ಯ.`,
          toneTag: '🚨 ತಕ್ಷಣದ ತುರ್ತು ವೈದ್ಯಕೀಯ ಮಾರ್ಗದರ್ಶನ',
          emotion: 'anxious',
          detectedTopic: 'general',
          isEmergencyAlert: true,
          suggestedFollowUps: ['112 ತುರ್ತು ಸಂಖ್ಯೆಗೆ ಕರೆ ಮಾಡಿ', '14416 ಟೆಲಿ-ಮಾನಸ್ ಸಂಪರ್ಕಿಸಿ'],
        };
      } else if (lang === 'hi') {
        return {
          responseText: `कृपया ध्यान दें ${user.name}: आपके लक्षण अत्यधिक रक्तस्राव, असहनीय दर्द या गंभीर संकट का संकेत दे रहे हैं। मैं आपकी AI सहेली हूँ, लेकिन इस आपात स्थिति में आपको तत्काल अस्पताल या चिकित्सक की आवश्यकता है।\n\nकृपया तुरंत 112 (राष्ट्रीय आपातकालीन सेवा) या 14416 (टेली-मानस 24/7 मानसिक स्वास्थ्य हेल्पलाइन) पर कॉल करें या नजदीकी अस्पताल जाएं। आपकी सुरक्षा और जीवन सबसे अनमोल है।`,
          toneTag: '🚨 आपातकालीन सुरक्षा निर्देश',
          emotion: 'anxious',
          detectedTopic: 'general',
          isEmergencyAlert: true,
          suggestedFollowUps: ['112 आपातकालीन कॉल', '14416 टेली-मानस हेल्पलाइन'],
        };
      }
      return {
        responseText: `Please pause with me for a moment, ${user.name}: what you are describing involves acute physical distress or severe crisis. While I am your caring companion, you need immediate hands-on clinical care right now.\n\nPlease reach out directly to National Emergency Services (112 or 108) or the 24/7 Tele-MANAS mental health helpline at 14416. You deserve immediate, tender care, and your safety is the highest priority.`,
        toneTag: '🚨 Immediate Emergency Guidance',
        emotion: 'anxious',
        detectedTopic: 'general',
        isEmergencyAlert: true,
        suggestedFollowUps: ['Call 112 Emergency', 'Call 14416 Tele-MANAS'],
      };
    }

    const emotion = this.detectEmotion(userPrompt);
    const followUpType = this.detectFollowUpType(userPrompt);
    const promptLower = userPrompt.toLowerCase().trim();

    // 2. Language Switch Request Handling (e.g. "Kannada dalli heli", "Hindi me bolo", "Speak in English")
    if (
      promptLower.includes('kannada') ||
      promptLower.includes('ಕನ್ನಡ') ||
      promptLower.includes('kannadadalli')
    ) {
      if (lang === 'kn') {
        return {
          responseText: `ಖಂಡಿತ ${user.name}! ನಾನು ಈಗಾಗಲೇ ನಿಮ್ಮೊಂದಿಗೆ ಶುದ್ಧ ಹಾಗೂ ಸಹಜವಾದ ಕನ್ನಡದಲ್ಲೇ ಮಾತನಾಡುತ್ತಿದ್ದೇನೆ. ನಿಮ್ಮ ಆರೋಗ್ಯ, ಋತುಚಕ್ರದ ದಿನ ${cycleDay} (${phase} ಹಂತ), ಅಥವಾ ಯಾವುದೇ ಲಕ್ಷಣಗಳ ಬಗ್ಗೆ ಮುಕ್ತವಾಗಿ ಕೇಳಿ.`,
          toneTag: '🌸 ಕನ್ನಡ ಭಾಷಾ ಸಂವಾದ',
          emotion: 'joyful',
          detectedTopic: 'language_switch',
          isEmergencyAlert: false,
          suggestedFollowUps: ['ನನ್ನ ಲ್ಯಾಬ್ ವರದಿ ತೋರಿಸಿ', 'ಈಗ ನಾನು ಏನು ಮಾಡಬೇಕು?', 'ಸೆಳೆತದ ನೋವಿಗೆ ಪರಿಹಾರ'],
        };
      }
    }

    if (
      promptLower.includes('hindi') ||
      promptLower.includes('हिंदी') ||
      promptLower.includes('हिन्दी')
    ) {
      if (lang === 'hi') {
        return {
          responseText: `जरूर ${user.name}! मैं आपसे पूरी तरह सहज और आत्मीय हिंदी में बात कर रही हूँ। आपके मासिक चक्र के दिन ${cycleDay} (${phase} फेज़), खानपान, या सेहत से जुड़े किसी भी सवाल पर मैं आपके साथ हूँ।`,
          toneTag: '🌸 हिंदी संवाद सक्रिय',
          emotion: 'joyful',
          detectedTopic: 'language_switch',
          isEmergencyAlert: false,
          suggestedFollowUps: ['मेरी लैब रिपोर्ट दिखाओ', 'अब मुझे क्या करना चाहिए?', 'क्रैम्प्स का घरेलू उपाय'],
        };
      }
    }

    // 3. Identify Topic across all languages & regional informalities
    let topic: ConversationalTopic = this.memory.lastTopic || 'general';

    if (
      promptLower.includes('cramp') ||
      promptLower.includes('kramp') ||
      promptLower.includes('pain') ||
      promptLower.includes('hurts') ||
      promptLower.includes('pelvic') ||
      promptLower.includes('ಸೆಳೆತ') ||
      promptLower.includes('ನೋವು') ||
      promptLower.includes('ಹೊಟ್ಟೆ ನೋವು') ||
      promptLower.includes('hotte novu') ||
      promptLower.includes('novina') ||
      promptLower.includes('dard') ||
      promptLower.includes('दर्द') ||
      promptLower.includes('ऐंठन') ||
      promptLower.includes('पेट दर्द') ||
      promptLower.includes('कमर दर्द') ||
      promptLower.includes('pet dard')
    ) {
      topic = 'cramps';
    } else if (
      promptLower.includes('tired') ||
      promptLower.includes('fatigue') ||
      promptLower.includes('exhaust') ||
      promptLower.includes('low energy') ||
      promptLower.includes('weak') ||
      promptLower.includes('ಆಯಾಸ') ||
      promptLower.includes('ಸುಸ್ತು') ||
      promptLower.includes('ಬಳಲಿಕೆ') ||
      promptLower.includes('aayasa') ||
      promptLower.includes('susthu') ||
      promptLower.includes('thakan') ||
      promptLower.includes('kamzori') ||
      promptLower.includes('थकान') ||
      promptLower.includes('कमजोरी') ||
      promptLower.includes('सुस्ती')
    ) {
      topic = 'fatigue';
    } else if (
      promptLower.includes('pcos') ||
      promptLower.includes('pcod') ||
      promptLower.includes('lh') ||
      promptLower.includes('fsh') ||
      promptLower.includes('cysts') ||
      promptLower.includes('ಪಿಸಿಒಎಸ್') ||
      promptLower.includes('ಪಿಸಿಒಡಿ') ||
      promptLower.includes('ನೀರುಗುಳ್ಳೆ') ||
      promptLower.includes('पीसीओएस') ||
      promptLower.includes('पीसीओडी') ||
      promptLower.includes('सिस्ट')
    ) {
      topic = 'pcos';
    } else if (
      promptLower.includes('ferritin') ||
      promptLower.includes('iron') ||
      promptLower.includes('anaemia') ||
      promptLower.includes('anemia') ||
      promptLower.includes('hemoglobin') ||
      promptLower.includes('hb') ||
      promptLower.includes('lab') ||
      promptLower.includes('report') ||
      promptLower.includes('blood test') ||
      promptLower.includes('ರಕ್ತ') ||
      promptLower.includes('ಕಬ್ಬಿಣ') ||
      promptLower.includes('ರಕ್ತಹೀನತೆ') ||
      promptLower.includes('ವರದಿ') ||
      promptLower.includes('ಲ್ಯಾಬ್') ||
      promptLower.includes('raktha') ||
      promptLower.includes('रक्त') ||
      promptLower.includes('आयरन') ||
      promptLower.includes('हीमोग्लोबिन') ||
      promptLower.includes('खून') ||
      promptLower.includes('रिपोर्ट')
    ) {
      topic = 'ferritin_labs';
    } else if (
      promptLower.includes('sleep') ||
      promptLower.includes('stress') ||
      promptLower.includes('insomnia') ||
      promptLower.includes('meditat') ||
      promptLower.includes('anxiety') ||
      promptLower.includes('vagus') ||
      promptLower.includes('calm') ||
      promptLower.includes('ನಿದ್ರೆ') ||
      promptLower.includes('ನಿದ್ದೆ') ||
      promptLower.includes('ಒತ್ತಡ') ||
      promptLower.includes('ಆತಂಕ') ||
      promptLower.includes('ಧ್ಯಾನ') ||
      promptLower.includes('nidde') ||
      promptLower.includes('ottada') ||
      promptLower.includes('नींद') ||
      promptLower.includes('तनाव') ||
      promptLower.includes('चिंता') ||
      promptLower.includes('अनिद्रा') ||
      promptLower.includes('ध्यान')
    ) {
      topic = 'sleep_stress';
    } else if (
      promptLower.includes('food') ||
      promptLower.includes('diet') ||
      promptLower.includes('eat') ||
      promptLower.includes('nutrition') ||
      promptLower.includes('seed cycling') ||
      promptLower.includes('snack') ||
      promptLower.includes('meal') ||
      promptLower.includes('ಆಹಾರ') ||
      promptLower.includes('ಊಟ') ||
      promptLower.includes('ಪೌಷ್ಟಿಕಾಂಶ') ||
      promptLower.includes('ಸೀಡ್ ಸೈಕ್ಲಿಂಗ್') ||
      promptLower.includes('aahara') ||
      promptLower.includes('oota') ||
      promptLower.includes('भोजन') ||
      promptLower.includes('खाना') ||
      promptLower.includes('डाइट') ||
      promptLower.includes('पोषण') ||
      promptLower.includes('सीड साइकलिंग') ||
      promptLower.includes('khana')
    ) {
      topic = 'nutrition';
    } else if (
      promptLower.includes('headache') ||
      promptLower.includes('migraine') ||
      promptLower.includes('head hurt') ||
      promptLower.includes('ತಲೆನೋವು') ||
      promptLower.includes('ತಲೆ ನೋವು') ||
      promptLower.includes('ಮೈಗ್ರೇನ್') ||
      promptLower.includes('thale novu') ||
      promptLower.includes('सिरदर्द') ||
      promptLower.includes('माइग्रेन') ||
      promptLower.includes('सर दर्द') ||
      promptLower.includes('sirdard')
    ) {
      topic = 'headache_migraine';
    } else if (
      promptLower.includes('thyroid') ||
      promptLower.includes('tsh') ||
      promptLower.includes('hypothyroid') ||
      promptLower.includes('ಥೈರಾಯ್ಡ್') ||
      promptLower.includes('थायराइड')
    ) {
      topic = 'thyroid';
    } else if (
      promptLower.includes('mood') ||
      promptLower.includes('crying') ||
      promptLower.includes('irritat') ||
      promptLower.includes('pms') ||
      promptLower.includes('pmdd') ||
      promptLower.includes('depression') ||
      promptLower.includes('ಮನಸ್ಥಿತಿ') ||
      promptLower.includes('ಕೋಪ') ||
      promptLower.includes('ಸಿಟ್ಟು') ||
      promptLower.includes('ಮೂಡ್') ||
      promptLower.includes('चिड़चिड़ापन') ||
      promptLower.includes('मूड स्विंग') ||
      promptLower.includes('रोना')
    ) {
      topic = 'mood_swings';
    } else if (
      promptLower.includes('missed') ||
      promptLower.includes('late period') ||
      promptLower.includes('delayed') ||
      promptLower.includes('ತಡವಾಗಿ') ||
      promptLower.includes('ಪಿರಿಯಡ್ಸ್ ಬಂದಿಲ್ಲ') ||
      promptLower.includes('periods barthilla') ||
      promptLower.includes('पीरियड लेट') ||
      promptLower.includes('माहवारी देरी')
    ) {
      topic = 'missed_period';
    } else if (
      promptLower.includes('ovulat') ||
      promptLower.includes('cycle') ||
      promptLower.includes('period') ||
      promptLower.includes('bleed') ||
      promptLower.includes('spotting') ||
      promptLower.includes('ಋತುಚಕ್ರ') ||
      promptLower.includes('ಪಿರಿಯಡ್ಸ್') ||
      promptLower.includes('ಅಂಡೋತ್ಪತ್ತಿ') ||
      promptLower.includes('मासिक धर्म') ||
      promptLower.includes('ओव्यूलेशन') ||
      promptLower.includes('माहवारी')
    ) {
      topic = 'ovulation';
    } else if (
      promptLower.includes('doctor') ||
      promptLower.includes('gynaecologist') ||
      promptLower.includes('appointment') ||
      promptLower.includes('hospital') ||
      promptLower.includes('clinic') ||
      promptLower.includes('ವೈದ್ಯರು') ||
      promptLower.includes('ಡಾಕ್ಟರ್') ||
      promptLower.includes('ಆಸ್ಪತ್ರೆ') ||
      promptLower.includes('daktar') ||
      promptLower.includes('डॉक्टर') ||
      promptLower.includes('अस्पताल')
    ) {
      topic = 'doctor_consult';
    }

    // 3.5 Actionable Agent Intents (Health Summary, Reminders, Symptom Logging, Hydration, Consultation Confirmation)
    const actionResult = this.tryBuildInteractiveAgentResponse(
      promptLower,
      userPrompt,
      user,
      cycleDay,
      phase,
      pcosData,
      labReports,
      emotion,
      lang
    );
    if (actionResult) {
      this.updateMemory(topic, userPrompt, actionResult.responseText, emotion);
      return actionResult;
    }

    // 4. Handle Follow-up Queries ("why?", "what should I do now?", "tell me more", "is this normal?", "should I see a doctor?")
    if (followUpType) {
      const followUpResponse = this.generateFollowUpResponse(followUpType, topic, user, cycleDay, phase, lang);
      this.updateMemory(topic, userPrompt, followUpResponse.responseText, emotion);
      return followUpResponse;
    }

    // 5. Handle Direct Topic Queries with Deep Context
    let result: TaraResponseResult;
    switch (topic) {
      case 'cramps':
        result = this.generateCrampsResponse(user, cycleDay, phase, emotion, lang);
        break;
      case 'fatigue':
        result = this.generateFatigueResponse(user, cycleDay, phase, emotion, lang);
        break;
      case 'pcos':
        result = this.generatePcosResponse(user, pcosData, emotion, lang);
        break;
      case 'ferritin_labs':
        result = this.generateLabsResponse(user, labReports, emotion, lang);
        break;
      case 'sleep_stress':
        result = this.generateSleepResponse(user, cycleDay, emotion, lang);
        break;
      case 'nutrition':
        result = this.generateNutritionResponse(user, phase, emotion, lang);
        break;
      case 'ovulation':
        result = this.generateCycleResponse(user, cycleDay, phase, emotion, lang);
        break;
      case 'mood_swings':
        result = this.generateMoodResponse(user, phase, emotion, lang);
        break;
      case 'headache_migraine':
        result = this.generateHeadacheResponse(user, phase, emotion, lang);
        break;
      case 'thyroid':
        result = this.generateThyroidResponse(user, emotion, lang);
        break;
      case 'doctor_consult':
        result = this.generateDoctorConsultResponse(user, emotion, lang);
        break;
      case 'missed_period':
        result = this.generateMissedPeriodResponse(user, cycleDay, emotion, lang);
        break;
      default:
        result = this.generateAttunedGeneralResponse(userPrompt, user, cycleDay, phase, emotion, lang);
        break;
    }

    result = this.enrichWithNonRepetitiveContext(result, topic, user, lang);
    this.updateMemory(topic, userPrompt, result.responseText, emotion);
    return result;
  }

  private enrichWithNonRepetitiveContext(
    result: TaraResponseResult,
    topic: ConversationalTopic,
    user: UserProfile,
    lang: SupportedLanguage
  ): TaraResponseResult {
    // Attach helpful actionable cards automatically to clinical topic answers
    const extraCards: TaraInteractiveCard[] = [...(result.cards || [])];
    if (topic === 'cramps' && extraCards.length === 0) {
      extraCards.push({
        id: `card_cramp_act_${Date.now()}`,
        cardType: 'confirmation_prompt',
        title:
          lang === 'kn'
            ? 'ಇಂದಿನ ಸೆಳೆತವನ್ನು ದಾಖಲಿಸಬೇಕೇ?'
            : lang === 'hi'
            ? 'क्या आज के क्रैम्प्स लॉग करें?'
            : 'Log Today’s Cramps to Your Health Log?',
        subtitle:
          lang === 'kn'
            ? 'ಸಾಧಾರಣ ಸೆಳೆತ (3/5) ದಾಖಲಿಸಲು ಖಚಿತಪಡಿಸಿ'
            : lang === 'hi'
            ? 'मध्यम ऐंठन (3/5) सेव करने की पुष्टि करें'
            : 'Save moderate cramps (3/5) to calibrate Cycle Pattern Intelligence',
        statusBadge: 'Quick Action',
        statusTone: 'pink',
        buttons: [
          {
            label: lang === 'kn' ? 'ಹೌದು, ದಾಖಲಿಸಿ' : lang === 'hi' ? 'हाँ, लॉग करें' : 'Yes, Log Cramps',
            variant: 'yes',
            actionType: 'confirm_tool',
            toolName: 'log_daily_symptom',
            toolArgs: { symptom: 'Menstrual Cramps', cramp_score: 3 },
          },
          {
            label: lang === 'kn' ? 'ಬೇಡ' : lang === 'hi' ? 'नहीं, अभी नहीं' : 'No, Thanks',
            variant: 'no',
            actionType: 'cancel',
          },
        ],
      });
    } else if (topic === 'sleep_stress' && extraCards.length === 0) {
      extraCards.push({
        id: `card_sleep_act_${Date.now()}`,
        cardType: 'action_card',
        title:
          lang === 'kn'
            ? 'ವಿಶ್ರಾಂತಿ ಮತ್ತು ನಿದ್ರೆ ಸಹಾಯ'
            : lang === 'hi'
            ? 'नींद और शांति के लिए त्वरित कदम'
            : 'Soothing Nervous System Actions',
        subtitle:
          lang === 'kn'
            ? 'ನಿದ್ರೆ ಜ್ಞಾಪನೆ ಅಥವಾ ಸ್ಲೀಪ್ ಸೌಂಡ್‌ಸ್ಕೇಪ್ ತೆರೆಯಿರಿ'
            : lang === 'hi'
            ? 'नींद का रिमाइंडर सेट करें या रिलैक्सेशन खोलें'
            : 'Set an evening wind-down reminder or jump to Sleep Music',
        statusBadge: 'Care Tool',
        statusTone: 'lavender',
        buttons: [
          {
            label: lang === 'kn' ? '9:30 PM ಜ್ಞಾಪನೆ' : lang === 'hi' ? '9:30 PM रिमाइंडर' : 'Set 9:30 PM Sleep Reminder',
            variant: 'primary',
            actionType: 'execute_tool',
            toolName: 'create_reminder',
            toolArgs: {
              title: 'Screen-Free Lavender Wind-Down',
              time_label: '09:30 PM Today',
              category: 'sleep',
            },
          },
          {
            label: lang === 'kn' ? 'ನಿದ್ರೆ ಸಂಗೀತ ತೆರೆಯಿರಿ' : lang === 'hi' ? 'स्लीप स्टूडियो खोलें' : 'Open Sleep & Stress',
            variant: 'secondary',
            actionType: 'navigate',
            targetPage: 'sleep-stress',
          },
        ],
      });
    } else if (topic === 'doctor_consult' && extraCards.length === 0) {
      extraCards.push({
        id: `card_doc_confirm_${Date.now()}`,
        cardType: 'confirmation_prompt',
        title:
          lang === 'kn'
            ? 'ಡಾ. ಪ್ರಿಯಾ ಅವರೊಂದಿಗೆ ಸಮಾಲೋಚನೆ ಬುಕ್ ಮಾಡಬೇಕೇ?'
            : lang === 'hi'
            ? 'डॉ. प्रिया के साथ अपॉइंटमेंट बुक करें?'
            : 'Book Consultation with Dr. Priya Sengupta?',
        subtitle: 'Senior Consultant OB-GYN • Tomorrow, 04:30 PM',
        statusBadge: 'Yes / No Required',
        statusTone: 'amber',
        buttons: [
          {
            label: lang === 'kn' ? 'ಹೌದು, ಬುಕ್ ಮಾಡಿ' : lang === 'hi' ? 'हाँ, बुक करें' : 'Yes, Book Slot',
            variant: 'yes',
            actionType: 'confirm_tool',
            toolName: 'request_consultation_booking',
            toolArgs: {
              doctor_id: 'doc_priya_01',
              preferred_date: '2026-12-02',
              time_slot: '04:30 PM',
              symptoms: ['Cycle & hormonal guidance'],
            },
          },
          {
            label: lang === 'kn' ? 'ಬೇಡ' : lang === 'hi' ? 'नहीं' : 'No, Cancel',
            variant: 'no',
            actionType: 'cancel',
          },
        ],
      });
    }

    // Add gentle non-repetitive contextual bridge after turn 1
    let responseText = result.responseText;
    if (this.memory.turnCount > 0 && topic !== this.memory.lastTopic && this.memory.lastTopic !== 'general') {
      const bridgesEn = [
        `Keeping what we just discussed about ${this.memory.lastTopic.replace('_', ' ')} in mind, `,
        `Building gently on our conversation, `,
        `Since you're taking such mindful care of yourself today, `,
      ];
      const bridgesHi = [
        `हमारी पिछली बात को ध्यान में रखते हुए, `,
        `इसी बातचीत को आगे बढ़ाते हुए ${user.name}, `,
        `आप आज अपने स्वास्थ्य का इतने प्यार से ध्यान रख रही हैं — `,
      ];
      const bridgesKn = [
        `ನಾವು ಈಗಷ್ಟೇ ಮಾತನಾಡಿದ ವಿಷಯವನ್ನು ಗಮನದಲ್ಲಿಟ್ಟುಕೊಂಡು, `,
        `ನಿಮ್ಮ ಆರೋಗ್ಯ ಕಾಳಜಿಯನ್ನು ಮುಂದುವರಿಸುತ್ತಾ ${user.name}, `,
        `ನಮ್ಮ ಸಂಭಾಷಣೆಯ ಮುಂದುವರಿಕೆಯಾಗಿ, `,
      ];
      const pool = lang === 'kn' ? bridgesKn : lang === 'hi' ? bridgesHi : bridgesEn;
      const idx = (this.memory.lastOpenerIndex + 1) % pool.length;
      this.memory.lastOpenerIndex = idx;
      if (!responseText.startsWith(pool[idx])) {
        responseText = pool[idx] + responseText.charAt(0).toLowerCase() + responseText.slice(1);
        if (lang !== 'en') {
          responseText = pool[idx] + result.responseText;
        }
      }
    }

    // Ensure response isn't identical to previous reply
    if (responseText === this.memory.lastTaraAdvice) {
      const freshSuffix =
        lang === 'kn'
          ? '\n\nನಿಮಗೆ ಬೇರೆ ಯಾವುದಾದರೂ ನಿರ್ದಿಷ್ಟ ಪ್ರಶ್ನೆ ಇದ್ದರೆ ಅಥವಾ ಜ್ಞಾಪನೆ ಬೇಕಾದರೆ ನನಗೆ ತಿಳಿಸಿ.'
          : lang === 'hi'
          ? '\n\nअगर आप चाहें तो मैं इसके लिए रिमाइंडर सेट कर सकती हूँ या आपकी हेल्थ समरी दिखा सकती हूँ।'
          : '\n\nWould you like me to log this in your daily record, set a reminder, or pull up your health summary?';
      responseText += freshSuffix;
    }

    return {
      ...result,
      responseText,
      cards: extraCards,
    };
  }

  private tryBuildInteractiveAgentResponse(
    promptLower: string,
    rawPrompt: string,
    user: UserProfile,
    cycleDay: number,
    phase: CyclePhase,
    pcosData: PCOSScreening,
    labReports: LabReport[],
    emotion: EmotionState,
    lang: SupportedLanguage
  ): TaraResponseResult | null {
    // 1. Health Summary Card Trigger
    if (
      promptLower.includes('health summary') ||
      promptLower.includes('my summary') ||
      promptLower.includes('how am i doing') ||
      promptLower.includes('my stats') ||
      promptLower.includes('ಆರೋಗ್ಯ ಸಾರಾಂಶ') ||
      promptLower.includes('हेल्थ समरी') ||
      promptLower.includes('सारांश')
    ) {
      const ferritinBiomarker = labReports
        ?.flatMap(r => r.biomarkers || [])
        .find(b => b.marker.toLowerCase().includes('ferritin'));
      const ferritin = ferritinBiomarker
        ? `${ferritinBiomarker.value} ${ferritinBiomarker.unit}`
        : '38.5 ng/mL';
      const title =
        lang === 'kn'
          ? `${user.name.split(' ')[0]} ಅವರ ಇಂದಿನ ಆರೋಗ್ಯ ಸಾರಾಂಶ`
          : lang === 'hi'
          ? `${user.name.split(' ')[0]} का लाइव हेल्थ सारांश`
          : `${user.name.split(' ')[0]}'s Live Health Summary`;

      const text =
        lang === 'kn'
          ? `ಖಂಡಿತ ${user.name}! ನಿಮ್ಮ ಇಂದಿನ ಸಂಪೂರ್ಣ ಆರೋಗ್ಯ ಸಾರಾಂಶ ಇಲ್ಲಿದೆ. ನೀವು ಪ್ರಸ್ತುತ ದಿನ ${cycleDay} (${phase} ಹಂತ) ನಲ್ಲಿದ್ದೀರಿ ಮತ್ತು ನಿಮ್ಮ ಹಾರ್ಮೋನ್ ಸೂಚಕಗಳು ಸ್ಥಿರವಾಗಿ ಸುಧಾರಿಸುತ್ತಿವೆ.`
          : lang === 'hi'
          ? `बिल्कुल ${user.name}! यहाँ आपका आज का पूरा हेल्थ सारांश है। आप अभी अपने चक्र के दिन ${cycleDay} (${phase} फेज़) में हैं और आपके प्रमुख बायोमार्कर्स संतुलित दिख रहे हैं।`
          : `Here is your live wellness snapshot, ${user.name}! You're on Day ${cycleDay} (${phase} phase) and making steady, encouraging progress across your hormonal and iron markers.`;

      return {
        responseText: text,
        toneTag:
          lang === 'kn'
            ? '📊 ವೈಯಕ್ತಿಕ ಆರೋಗ್ಯ ಸಾರಾಂಶ'
            : lang === 'hi'
            ? '📊 व्यक्तिगत हेल्थ सारांश'
            : '📊 Live Health Summary',
        emotion,
        detectedTopic: 'general',
        isEmergencyAlert: false,
        cards: [
          {
            id: `card_summary_${Date.now()}`,
            cardType: 'health_summary',
            title,
            subtitle: `Day ${cycleDay} • ${phase} Phase`,
            statusBadge: 'Active Context',
            statusTone: 'lavender',
            metrics: [
              { label: 'Cycle Phase', value: `${phase} (Day ${cycleDay})` },
              { label: 'LH:FSH Ratio', value: `${pcosData.lhFshRatio}:1` },
              { label: 'Ferritin Reserve', value: ferritin },
              { label: 'Water Target', value: `${user.lifestyle.waterGoalLiters} L/day` },
            ],
            buttons: [
              {
                label: lang === 'kn' ? 'ಋತುಚಕ್ರ ಕ್ಯಾಲೆಂಡರ್' : lang === 'hi' ? 'पीरियड कैलेंडर' : 'Cycle Calendar',
                variant: 'secondary',
                actionType: 'navigate',
                targetPage: 'cycle',
              },
              {
                label: lang === 'kn' ? 'PCOS ಅಪಾಯ ಸ್ಕೇಲ್' : lang === 'hi' ? 'PCOS रिस्क स्केल' : 'PCOS Risk Scale',
                variant: 'primary',
                actionType: 'navigate',
                targetPage: 'pcos',
              },
            ],
          },
        ],
        suggestedFollowUps:
          lang === 'kn'
            ? ['ನೀರಿನ ಜ್ಞಾಪನೆ ಸೆಟ್ ಮಾಡಿ', 'ನನ್ನ ಫೆರಿಟಿನ್ ವರದಿ ತಿಳಿಸಿ']
            : lang === 'hi'
            ? ['पानी पीने का रिमाइंडर लगाओ', 'फेरिटिन रिपोर्ट समझाएं']
            : ['Set a hydration reminder', 'Open my PCOS Risk Scale'],
      };
    }

    // 2. Create Reminder Trigger (Yes/No interactive confirmation)
    if (
      promptLower.includes('remind') ||
      promptLower.includes('reminder') ||
      promptLower.includes('ಜ್ಞಾಪನೆ') ||
      promptLower.includes('ರಿಮೈಂಡರ್') ||
      promptLower.includes('रिमाइंडर') ||
      promptLower.includes('याद दिला')
    ) {
      let category: 'hydration' | 'medication' | 'sleep' | 'cycle' = 'hydration';
      let title = 'Drink 500ml Electrolyte Water';
      let timeLabel = '06:00 PM Today';

      if (promptLower.includes('sleep') || promptLower.includes('ನಿದ್ರೆ') || promptLower.includes('नींद')) {
        category = 'sleep';
        title = 'Screen-Free Lavender Wind-Down & Magnesium';
        timeLabel = '09:30 PM Daily';
      } else if (promptLower.includes('inositol') || promptLower.includes('pill') || promptLower.includes('medicine') || promptLower.includes('iron')) {
        category = 'medication';
        title = 'Myo-Inositol (40:1) Before Dinner';
        timeLabel = '07:45 PM Daily';
      } else if (promptLower.includes('period') || promptLower.includes('cycle')) {
        category = 'cycle';
        title = 'Prepare Period Sanctuary Essentials';
        timeLabel = 'Morning Check-in';
      }

      return {
        responseText:
          lang === 'kn'
            ? `ಖಂಡಿತ ${user.name}! ಈ ಆರೋಗ್ಯ ಜ್ಞಾಪನೆಯನ್ನು ನಿಮ್ಮ ಖಾತೆಗೆ ಸೇರಿಸಲು ಕೆಳಗಿನ 'ಹೌದು' ಬಟನ್ ಒತ್ತಿರಿ:`
            : lang === 'hi'
            ? `बिल्कुल ${user.name}! क्या मैं यह रिमाइंडर आपकी सूची में जोड़ दूँ? कृपया नीचे पुष्टि करें:`
            : `I'd love to keep you gently on track, ${user.name}. Please confirm if you'd like me to save this reminder for you:`,
        toneTag:
          lang === 'kn'
            ? '⏰ ಸ್ಮಾರ್ಟ್ ಜ್ಞಾಪನೆ'
            : lang === 'hi'
            ? '⏰ स्मार्ट रिमाइंडर'
            : '⏰ Smart Wellness Reminder',
        emotion,
        detectedTopic: 'general',
        isEmergencyAlert: false,
        cards: [
          {
            id: `card_rem_confirm_${Date.now()}`,
            cardType: 'confirmation_prompt',
            title,
            subtitle: `Scheduled: ${timeLabel}`,
            statusBadge: 'Confirm Reminder',
            statusTone: 'lavender',
            metrics: [
              { label: 'Category', value: category.toUpperCase() },
              { label: 'Schedule', value: timeLabel },
            ],
            buttons: [
              {
                label: lang === 'kn' ? 'ಹೌದು, ಸೇರಿಸಿ' : lang === 'hi' ? 'हाँ, रिमाइंडर सेट करें' : 'Yes, Set Reminder',
                variant: 'yes',
                actionType: 'confirm_tool',
                toolName: 'create_reminder',
                toolArgs: { title, time_label: timeLabel, category },
              },
              {
                label: lang === 'kn' ? 'ಬೇಡ, ರದ್ದುಮಾಡಿ' : lang === 'hi' ? 'नहीं, रहने दें' : 'No, Cancel',
                variant: 'no',
                actionType: 'cancel',
              },
            ],
          },
        ],
        suggestedFollowUps:
          lang === 'kn'
            ? ['ನನ್ನ ಆರೋಗ್ಯ ಸಾರಾಂಶ ತೋರಿಸಿ', 'ದಿನದ ಮಿಷನ್ ಪೂರ್ಣಗೊಳಿಸಿ']
            : lang === 'hi'
            ? ['मेरा हेल्थ सारांश दिखाओ', 'पानी लॉग करो']
            : ['Show my health summary', 'Log 0.5L water intake'],
      };
    }

    // 3. Log Water Intake Trigger
    if (
      promptLower.includes('log water') ||
      promptLower.includes('drank water') ||
      promptLower.includes('log 0.5') ||
      promptLower.includes('add water') ||
      promptLower.includes('ನೀರು ದಾಖಲಿಸಿ') ||
      promptLower.includes('पानी लॉग')
    ) {
      return {
        responseText:
          lang === 'kn'
            ? `ಅದ್ಭುತ ${user.name}! ಜಲಸಂಚಯನವು ಹಾರ್ಮೋನ್ ಸಮತೋಲನಕ್ಕೆ ಬಹಳ ಮುಖ್ಯ. ಇಂದಿನ ಲಾಗ್‌ಗೆ 0.5 ಲೀಟರ್ ನೀರನ್ನು ಸೇರಿಸೋಣವೇ?`
            : lang === 'hi'
            ? `बहुत बढ़िया ${user.name}! हाइड्रेशन हार्मोन संतुलन के लिए बेहद जरूरी है। क्या मैं आपके आज के लॉग में 0.5 लीटर पानी जोड़ दूँ?`
            : `Wonderful habit, ${user.name}! Staying hydrated supports lymphatic hormone clearance. Should I add +0.5 L to your hydration log right now?`,
        toneTag: '💧 Hydration Care Action',
        emotion: 'joyful',
        detectedTopic: 'nutrition',
        isEmergencyAlert: false,
        cards: [
          {
            id: `card_water_confirm_${Date.now()}`,
            cardType: 'confirmation_prompt',
            title: 'Add +0.5 L Water to Today’s Log?',
            subtitle: 'Updates daily hydration & helps complete Cellular Hydration mission',
            statusBadge: 'Confirm Action',
            statusTone: 'lavender',
            buttons: [
              {
                label: lang === 'kn' ? 'ಹೌದು, +0.5L ಸೇರಿಸಿ' : lang === 'hi' ? 'हाँ, +0.5L जोड़ें' : 'Yes, Log +0.5L Water',
                variant: 'yes',
                actionType: 'confirm_tool',
                toolName: 'log_water_intake',
                toolArgs: { liters_to_add: 0.5 },
              },
              {
                label: lang === 'kn' ? 'ಬೇಡ' : lang === 'hi' ? 'नहीं' : 'No, Cancel',
                variant: 'no',
                actionType: 'cancel',
              },
            ],
          },
        ],
        suggestedFollowUps:
          lang === 'kn'
            ? ['ನನ್ನ ಆರೋಗ್ಯ ಸಾರಾಂಶ ತೋರಿಸಿ']
            : lang === 'hi'
            ? ['मेरा हेल्थ सारांश दिखाओ']
            : ['Show my health summary', 'Set a hydration reminder'],
      };
    }

    return null;
  }

  private updateMemory(topic: ConversationalTopic, userQuery: string, taraAdvice: string, emotion: EmotionState) {
    this.memory.lastTopic = topic;
    this.memory.lastUserQuery = userQuery;
    this.memory.lastTaraAdvice = taraAdvice;
    this.memory.turnCount += 1;
    this.memory.emotionalArc.push(emotion);
    if (!this.memory.mentionedTopics.includes(topic)) {
      this.memory.mentionedTopics.push(topic);
    }
  }

  // Follow-up generator (supports all 3 languages completely)
  private generateFollowUpResponse(
    type: 'why' | 'what_next' | 'tell_more' | 'is_normal' | 'doctor_visit',
    topic: ConversationalTopic,
    user: UserProfile,
    cycleDay: number,
    phase: CyclePhase,
    lang: SupportedLanguage
  ): TaraResponseResult {
    // KANNADA FOLLOW-UPS
    if (lang === 'kn') {
      if (type === 'why') {
        if (topic === 'cramps') {
          return {
            responseText: `ಇದು ಏಕೆ ಸಂಭವಿಸುತ್ತದೆ ಎಂದು ಅರ್ಥಮಾಡಿಕೊಳ್ಳೋಣ ${user.name}: ಗರ್ಭಾಶಯದ ಒಳಪದರವು ಕಳಚಿಕೊಳ್ಳುವಾಗ ಪ್ರೊಸ್ಟಾಗ್ಲಾಂಡಿನ್ (Prostaglandins) ಎಂಬ ರಾಸಾಯನಿಕ ಬಿಡುಗಡೆಯಾಗುತ್ತದೆ. ಈ ರಾಸಾಯನಿಕವು ಗರ್ಭಾಶಯದ ನಯವಾದ ಸ್ನಾಯುಗಳನ್ನು ಸಂಕುಚಿತಗೊಳಿಸುತ್ತದೆ. ಪ್ರೊಸ್ಟಾಗ್ಲಾಂಡಿನ್ ಪ್ರಮಾಣ ಹೆಚ್ಚಾದಾಗ ಅಥವಾ ಶ್ರೋಣಿಯ ರಕ್ತಪರಿಚಲನೆ ಕಡಿಮೆಯಾದಾಗ ನೋವು ತೀವ್ರವೆನಿಸುತ್ತದೆ. ಇದು ನಿಮ್ಮ ದೇಹದ ಜೈವಿಕ ಪ್ರಕ್ರಿಯೆಯೇ ಹೊರತು ನೀವು ಅತಿರೇಕವಾಗಿ ಯೋಚಿಸುತ್ತಿಲ್ಲ.`,
            toneTag: '💡 ಶಾರೀರಿಕ ಕಾರಣ ವಿವರಣೆ',
            emotion: 'curious',
            detectedTopic: topic,
            isEmergencyAlert: false,
            suggestedFollowUps: ['ಈಗ ನಾನು ಏನು ಮಾಡಬೇಕು?', 'ಇದು ಸಾಮಾನ್ಯವೇ?', 'ವೈದ್ಯರನ್ನು ಭೇಟಿ ಮಾಡಬೇಕಾ?'],
          };
        } else if (topic === 'fatigue') {
          return {
            responseText: `ಆಯಾಸ ಏಕೆ ಉಂಟಾಗುತ್ತದೆ: ನಿಮ್ಮ ಫೆರಿಟಿನ್ ಮಟ್ಟವು 18 ರಿಂದ 38.5 ng/mL ಗೆ ಏರುತ್ತಿದ್ದರೂ, ಮೂಳೆ ಮಜ್ಜೆಯ ಕಬ್ಬಿಣದ ನಿಕ್ಷೇಪಗಳು ಸಂಪೂರ್ಣ ಚೇತರಿಸಿಕೊಳ್ಳಲು ಸಮಯ ಬೇಕು. ಜೊತೆಗೆ ನಿಮ್ಮ ${phase} ಹಂತದಲ್ಲಿ ಈಸ್ಟ್ರೋಜೆನ್ ಮತ್ತು ಪ್ರೊಜೆಸ್ಟರಾನ್ ಬದಲಾವಣೆಗಳಿಂದ ಜೀವಕೋಶಗಳಿಗೆ ಹೆಚ್ಚಿನ ಶಕ್ತಿ ಬೇಕಾಗುತ್ತದೆ. ದೇಹವು ಆಂತರಿಕ ದುರಸ್ತಿಯಲ್ಲಿ ತೊಡಗಿದೆ.`,
            toneTag: '💡 ಜೀವಕೋಶ ಮಟ್ಟದ ಆಯಾಸದ ಕಾರಣ',
            emotion: 'curious',
            detectedTopic: topic,
            isEmergencyAlert: false,
            suggestedFollowUps: ['ಈಗ ಏನು ಮಾಡಬೇಕು?', 'ಕಬ್ಬಿಣ ಭರಿತ ಆಹಾರ ಯಾವುದು?', 'ನನ್ನ ಲ್ಯಾಬ್ ವರದಿ ತೋರಿಸಿ'],
          };
        } else if (topic === 'pcos') {
          return {
            responseText: `ಪಿಸಿಒಎಸ್ ಲಕ್ಷಣಗಳು ಏಕೆ ಏರಿಳಿತಗೊಳ್ಳುತ್ತವೆ: ಪಿಸಿಒಎಸ್‌ನಲ್ಲಿ ಪಿಟ್ಯುಟರಿ ಗ್ರಂಥಿಯಿಂದ ಅಂಡಾಶಯಕ್ಕೆ ತಲುಪುವ LH ಮತ್ತು FSH ಸಂಕೇತಗಳು ಅಸಮತೋಲನಗೊಳ್ಳುತ್ತವೆ. ಆದರೆ ನಿಮ್ಮ ಇತ್ತೀಚಿನ ವರದಿಯಲ್ಲಿ LH:FSH ಅನುಪಾತವು 1.4:1 ಕ್ಕೆ ಇಳಿದಿದೆ ಮತ್ತು ಇನ್ಸುಲಿನ್ ಸೂಕ್ಷ್ಮತೆ ಹೆಚ್ಚಿದೆ! ನೀವು ಮಾಡುತ್ತಿರುವ ಸೀಡ್ ಸೈಕ್ಲಿಂಗ್ ಮತ್ತು ಪೌಷ್ಟಿಕ ಆಹಾರವು ಅಂಡಾಶಯವನ್ನು ಗುಣಮುಖವಾಗಿಸುತ್ತಿದೆ.`,
            toneTag: '💡 ಹಾರ್ಮೋನ್ ಸತ್ಯಾಸತ್ಯತೆ',
            emotion: 'curious',
            detectedTopic: topic,
            isEmergencyAlert: false,
            suggestedFollowUps: ['ಈಗ ನಾನು ಏನು ಮಾಡಬೇಕು?', 'ಇನೋಸಿಟಾಲ್ ಬಗ್ಗೆ ತಿಳಿಸಿ', 'ಪೌಷ್ಟಿಕಾಂಶ ಯೋಜನೆ ತೆರೆಯಿರಿ'],
          };
        }
        return {
          responseText: `ಇದು ಏಕೆ ಸಂಭವಿಸುತ್ತದೆ: ನಿಮ್ಮ ದೇಹವು ಋತುಚಕ್ರದ ಹಾರ್ಮೋನ್‌ಗಳ ತಾಳಕ್ಕೆ ತಕ್ಕಂತೆ ಕಾರ್ಯನಿರ್ವಹಿಸುತ್ತದೆ. ದಿನ ${cycleDay} (${phase} ಹಂತ) ನಲ್ಲಿ ಈಸ್ಟ್ರೋಜೆನ್ ಮತ್ತು ಕಾರ್ಟಿಸೋಲ್ ಮಟ್ಟಗಳು ನಿದ್ರೆ, ಜಲಸಂಚಯನ ಮತ್ತು ಮಾನಸಿಕ ಭಾವನೆಗಳನ್ನು ಸೂಕ್ಷ್ಮವಾಗಿ ನಿಯಂತ್ರಿಸುತ್ತವೆ.`,
          toneTag: '💡 ಜೈವಿಕ ರಿದಮ್ ವಿವರಣೆ',
          emotion: 'curious',
          detectedTopic: topic,
          isEmergencyAlert: false,
          suggestedFollowUps: ['ಈಗ ನಾನು ಏನು ಮಾಡಬೇಕು?', 'ಇನ್ನಷ್ಟು ತಿಳಿಸಿ', 'ಇಂದಿನ ಲಕ್ಷಣ ದಾಖಲಿಸಿ'],
        };
      }

      if (type === 'what_next') {
        if (topic === 'cramps') {
          return {
            responseText: `ಈಗಲೇ ವಿಶ್ರಾಂತಿ ಪಡೆಯಲು 3 ನೈಸರ್ಗಿಕ ಸುಲಭ ಕ್ರಮಗಳು ${user.name}:\n1. ಬೆಚ್ಚಗಿನ ಶಾಖ: ಹೊಟ್ಟೆಯ ಕೆಳಭಾಗದಲ್ಲಿ 20 ನಿಮಿಷ ಬಿಸಿ ನೀರಿನ ಚೀಲ ಅಥವಾ ಹೀಟಿಂಗ್ ಪ್ಯಾಡ್ ಇರಿಸಿ.\n2. ಶುಂಠಿ-ಜೀರಿಗೆ ಕಷಾಯ: ಒಂದು ಲೋಟ ಬೆಚ್ಚಗಿನ ಶುಂಠಿ ಮತ್ತು ಜೀರಿಗೆ ಕಷಾಯ ಕುಡಿಯಿರಿ (ಇದು ಪ್ರೊಸ್ಟಾಗ್ಲಾಂಡಿನ್ ಶಮನಗೊಳಿಸುತ್ತದೆ).\n3. ಸುಪ್ತ ಬದ್ಧ ಕೋನಾಸನ: ದಿಂಬನ್ನು ಬೆನ್ನಿನ ಕೆಳಗೆ ಇಟ್ಟುಕೊಂಡು ಮಲಗಿ, ನಿಧಾನವಾಗಿ ದೀರ್ಘ ಉಸಿರಾಟ ನಡೆಸಿ.`,
            toneTag: '🌸 ಪ್ರೀತಿಯ ಆಚರಣೆ ಕ್ರಮಗಳು',
            emotion: 'neutral',
            detectedTopic: topic,
            isEmergencyAlert: false,
            suggestedFollowUps: ['ಸೆಳೆತವನ್ನು ಮಧ್ಯಮ ಎಂದು ದಾಖಲಿಸಿ', 'ಧ್ಯಾನ ಪ್ರಾರಂಭಿಸಿ', 'ಇದು ಸಾಮಾನ್ಯವೇ?'],
          };
        } else if (topic === 'fatigue') {
          return {
            responseText: `ಆಯಾಸ ಕಡಿಮೆ ಮಾಡಲು ತಕ್ಷಣದ 3 ಹೆಜ್ಜೆಗಳು:\n1. 20 ನಿಮಿಷ ಕಾಲುಗಳನ್ನು ಗೋಡೆಯ ಮೇಲೆ ಇಟ್ಟು ವಿಶ್ರಾಂತಿ ಪಡೆಯಿರಿ (ವಿಪರೀತ ಕರಣಿ ಆಸನ).\n2. ನಿಂಬೆ ಮತ್ತು ಸೈಂಧವ ಲವಣ ಬೆರೆಸಿದ ಉಗುರುಬೆಚ್ಚಗಿನ ನೀರನ್ನು ಕುಡಿಯಿರಿ.\n3. ಇಂದಿನ ಕಠಿಣ ವ್ಯಾಯಾಮವನ್ನು ಬಿಟ್ಟು, ಬೇಗ ನಿದ್ರಿಸಲು ತಯಾರಿ ನಡೆಸಿ. ವಿಶ್ರಾಂತಿಯೇ ಅತ್ಯುತ್ತಮ ಔಷಧ.`,
            toneTag: '🌸 ಪೋಷಣೆಯ ಆರೈಕೆ',
            emotion: 'neutral',
            detectedTopic: topic,
            isEmergencyAlert: false,
            suggestedFollowUps: ['ಆಯಾಸ ದಾಖಲಿಸಿ', 'ನಿದ್ರೆಯ ಸೌಂಡ್‌ಸ್ಕೇಪ್ ಪ್ಲೇ ಮಾಡಿ', 'ಕಬ್ಬಿಣದ ಪ್ರಮಾಣ ತಪಾಸಣೆ'],
          };
        }
        return {
          responseText: `ಈಗ ನೀವು ಮಾಡಬೇಕಾದ ಸಲಹೆಗಳು:\n1. ಸಾಕಷ್ಟು ನೀರು ಕುಡಿದು ಎಲೆಕ್ಟ್ರೋಲೈಟ್ ಸಮತೋಲನ ಕಾಪಾಡಿ.\n2. ಮೂರು ಬಾರಿ ಆಳವಾದ ಡಯಾಫ್ರಾಮ್ಯಾಟಿಕ್ ಉಸಿರಾಟ ನಡೆಸಿ (4 ಸೆಕೆಂಡ್ ಒಳಗೆ, 6 ಸೆಕೆಂಡ್ ಹೊರಗೆ).\n3. ನಿಮ್ಮ ಇಂದಿನ ದೈನಂದಿನ ಆರೋಗ್ಯ ಧ್ಯೇಯಗಳನ್ನು (Daily Missions) ಪರಿಶೀಲಿಸಿ.`,
          toneTag: '🌸 ಪ್ರಾಯೋಗಿಕ ಹೆಜ್ಜೆಗಳು',
          emotion: 'neutral',
          detectedTopic: topic,
          isEmergencyAlert: false,
          suggestedFollowUps: ['ದೈನಂದಿನ ಮಿಷನ್ಸ್ ತೆರೆಯಿರಿ', 'ಧ್ಯಾನ ಆರಂಭಿಸಿ', 'ಇನ್ನಷ್ಟು ತಿಳಿಸಿ'],
        };
      }

      if (type === 'is_normal') {
        return {
          responseText: `ಹೌದು ${user.name}, ಋತುಚಕ್ರದ ದಿನಗಳಲ್ಲಿ ಸೌಮ್ಯ ಸೆಳೆತ, ಸ್ವಲ್ಪ ಆಯಾಸ ಮತ್ತು ಮನಸ್ಥಿತಿಯ ಏರುಪೇರುಗಳು ನೈಸರ್ಗಿಕ. ಆದರೆ: ಒಂದು ಗಂಟೆಯಲ್ಲಿ ಒಂದಕ್ಕಿಂತ ಹೆಚ್ಚು ಪ್ಯಾಡ್ ನೆನೆಯುವಷ್ಟು ರಕ್ತಸ್ರಾವವಾದರೆ, 7 ಕ್ಕಿಂತ ಹೆಚ್ಚು ತೀವ್ರ ಅಸಹನೀಯ ನೋವಿದ್ದರೆ, ಅಥವಾ ನಾಣ್ಯಕ್ಕಿಂತ ದೊಡ್ಡ ರಕ್ತದ ಹೆಪ್ಪುಗಟ್ಟುವಿಕೆ ಕಂಡುಬಂದರೆ ಅದು ಸಾಮಾನ್ಯವಲ್ಲ. ಅಂತಹ ಸಂದರ್ಭದಲ್ಲಿ ವೈದ್ಯರನ್ನು ಕಾಣಬೇಕು.`,
          toneTag: '🛡️ ಸುರಕ್ಷತಾ ಕ್ಲಿನಿಕಲ್ ಪರಿಶೀಲನೆ',
          emotion: 'neutral',
          detectedTopic: topic,
          isEmergencyAlert: false,
          suggestedFollowUps: ['ವೈದ್ಯರ ಭೇಟಿ ನಿಗದಿಪಡಿಸಿ', 'ಈಗ ನಾನು ಏನು ಮಾಡಬೇಕು?', 'ಇನ್ನಷ್ಟು ತಿಳಿಸಿ'],
        };
      }

      if (type === 'doctor_visit') {
        return {
          responseText: `ವೈದ್ಯರನ್ನು ಯಾವಾಗ ಸಂಪರ್ಕಿಸಬೇಕು: ಸೌಮ್ಯ ನೋವು ಅಥವಾ ಆಯಾಸಕ್ಕೆ ಮನೆಮದ್ದು ಸಾಕು. ಆದರೆ ನೋವು 3 ದಿನಗಳಿಗಿಂತ ಹೆಚ್ಚು ಮುಂದುವರಿದರೆ, ಪಿರಿಯಡ್ಸ್ 45 ದಿನಗಳಿಗಿಂತ ಹೆಚ್ಚು ತಡವಾದರೆ, ಅಥವಾ ಅತಿಯಾದ ರಕ್ತಸ್ರಾವವಿದ್ದರೆ ನಮ್ಮ Naari ಪೋರ್ಟಲ್‌ನಲ್ಲಿರುವ ಡಾ. ಪ್ರಿಯಾ ಸೆನ್‌ಗುಪ್ತಾ (ಹಿರಿಯ ಸ್ತ್ರೀರೋಗ ತಜ್ಞರು) ರೊಂದಿಗೆ ಟೆಲಿಮೆಡಿಸಿನ್ ಸಮಾಲೋಚನೆ ಪಡೆಯುವುದು ಉತ್ತಮ.`,
          toneTag: '🩺 ತಜ್ಞ ವೈದ್ಯರ ಸಮಾಲೋಚನೆ ಮಾರ್ಗದರ್ಶನ',
          emotion: 'neutral',
          detectedTopic: topic,
          isEmergencyAlert: false,
          suggestedFollowUps: ['ಡಾ. ಪ್ರಿಯಾ ಅವರೊಂದಿಗೆ ಅಪಾಯಿಂಟ್‌ಮೆಂಟ್', 'ನನ್ನ ವರದಿ ಡಾಕ್ಟರ್‌ಗೆ ಕಳುಹಿಸಿ', 'ಈಗ ಏನು ಮಾಡಬೇಕು?'],
        };
      }

      return {
        responseText: `ಇನ್ನಷ್ಟು ವಿವರ: ನಿಮ್ಮ ಋತುಚಕ್ರದ ದಿನ ${cycleDay} ನಲ್ಲಿ ಹಾರ್ಮೋನ್‌ಗಳು ಪುನಶ್ಚೇತನಗೊಳ್ಳುತ್ತಿವೆ. ನಿಮ್ಮ ಇತ್ತೀಚಿನ ಲ್ಯಾಬ್ ವರದಿಗಳು (ಫೆರಿಟಿನ್ 38.5 ng/mL) ನಿಮ್ಮ ಸುಧಾರಣೆಯನ್ನು ದೃಢಪಡಿಸಿವೆ. ಪೌಷ್ಟಿಕ ನಾರಿನಂಶವಿರುವ ಆಹಾರ ಮತ್ತು ಕನಿಷ್ಠ 8 ಗಂಟೆಗಳ ನಿದ್ರೆ ನಿಮ್ಮ ದೀರ್ಘಕಾಲೀನ ಸ್ವಾಸ್ಥ್ಯಕ್ಕೆ ಬುನಾದಿ.`,
        toneTag: '✨ ಸಮಗ್ರ ಆರೋಗ್ಯ ಮಾರ್ಗದರ್ಶನ',
        emotion: 'curious',
        detectedTopic: topic,
        isEmergencyAlert: false,
        suggestedFollowUps: ['ಈಗ ಏನು ಮಾಡಬೇಕು?', 'ಲ್ಯಾಬ್ ವರದಿ ತೋರಿಸಿ', 'ಡ್ಯಾಶ್‌ಬೋರ್ಡ್‌ಗೆ ಹೋಗಿ'],
      };
    }

    // HINDI FOLLOW-UPS
    if (lang === 'hi') {
      if (type === 'why') {
        if (topic === 'cramps') {
          return {
            responseText: `ऐसा क्यों होता है ${user.name}: जब गर्भाशय अपनी अंदरूनी परत को साफ करता है, तो प्रोस्टाग्लैंडीन (Prostaglandins) नामक रसायन स्रावित होते हैं। ये रसायन गर्भाशय की मांसपेशियों में संकुचन लाते हैं ताकि परत बाहर आ सके। जब प्रोस्टाग्लैंडीन की मात्रा अधिक होती है, तो यह ऐंठन और दर्द के रूप में महसूस होता है। यह एक स्वाभाविक प्रक्रिया है, पर सही देखभाल से इसे आसानी से शांत किया जा सकता है।`,
            toneTag: '💡 स्पष्ट शारीरिक कारण',
            emotion: 'curious',
            detectedTopic: topic,
            isEmergencyAlert: false,
            suggestedFollowUps: ['अब मुझे क्या करना चाहिए?', 'क्या यह नॉर्मल है?', 'डॉक्टर को दिखाना चाहिए?'],
          };
        } else if (topic === 'fatigue') {
          return {
            responseText: `थकान की असली वजह: भले ही आपका फेरिटिन 18 से बढ़कर 38.5 ng/mL हो चुका है, लेकिन शरीर के बोन मैरो को अपनी आयरन रिजर्व पूरी तरह भरने में समय लगता है। साथ ही आपके ${phase} फेज़ में एस्ट्रोजन के स्तर में बदलाव से माइटोकॉन्ड्रिया को ऊर्जा बनाने में अतिरिक्त प्रयास करना पड़ता है। आपका शरीर सुस्त नहीं है, वह भीतर से खुद को हील कर रहा है।`,
            toneTag: '💡 सेल्युलर स्तर पर समझ',
            emotion: 'curious',
            detectedTopic: topic,
            isEmergencyAlert: false,
            suggestedFollowUps: ['अब क्या करें?', 'आयरन बढ़ाने वाले खाद्य पदार्थ', 'मेरी लैब रिपोर्ट दिखाओ'],
          };
        } else if (topic === 'pcos') {
          return {
            responseText: `पीसीओएस के लक्षण क्यों बदलते हैं: पीसीओएस में पिट्यूटरी ग्रंथि से एलएच (LH) और एफएसएच (FSH) के संकेतों में हल्का असंतुलन आ जाता है। लेकिन आपकी हालिया रिपोर्ट में LH:FSH अनुपात 1.4:1 पर आ गया है और इंसुलिन संवेदनशीलता काफी मजबूत हुई है! आपकी अनुशासित जीवनशैली और पोषण आपकी ओवरीज को स्वस्थ बना रहे हैं।`,
            toneTag: '💡 हार्मोनल संतुलन की समझ',
            emotion: 'curious',
            detectedTopic: topic,
            isEmergencyAlert: false,
            suggestedFollowUps: ['अब मुझे क्या करना चाहिए?', 'मायो-इनोसिटोल के बारे में बताओ', 'पोषण योजना खोलो'],
          };
        }
        return {
          responseText: `ऐसा क्यों होता है: आपका शरीर एक मासिक चक्र में काम करता है। दिन ${cycleDay} (${phase} फेज़) पर एस्ट्रोजन और कोर्टिसोल के स्तर आपकी नींद, जल संतुलन और मूड को प्रभावित करते हैं। जब हम अपने शरीर के इस चक्र को समझ लेते हैं, तो इसके साथ तालमेल बिठाना बहुत आसान हो जाता है।`,
          toneTag: '💡 हार्मोनल रिदम की समझ',
          emotion: 'curious',
          detectedTopic: topic,
          isEmergencyAlert: false,
          suggestedFollowUps: ['अब क्या करें?', 'और विस्तार से बताओ', 'आज के लक्षण दर्ज करो'],
        };
      }

      if (type === 'what_next') {
        if (topic === 'cramps') {
          return {
            responseText: `अभी तुरंत राहत के लिए 3 कोमल उपाय ${user.name}:\n1. गर्म सिकाई: नाभि के नीचे गर्म पानी की थैली या हीटिंग पैड 20 मिनट के लिए रखें।\n2. अजवाइन और अदरक का काढ़ा: एक कप गर्म पानी में अजवाइन और थोड़ा गुड़ उबालकर पिएं, यह मांसपेशियों की ऐंठन को रोकता है।\n3. सुप्त बद्ध कोणासन: तकिए का सहारा लेकर लेटें और 6 सेकंड की लंबी साँस छोड़ें।`,
            toneTag: '🌸 व्यावहारिक सहेली की सलाह',
            emotion: 'neutral',
            detectedTopic: topic,
            isEmergencyAlert: false,
            suggestedFollowUps: ['क्रैम्प्स मध्यम दर्ज करो', 'ध्यान शुरू करो', 'क्या यह नॉर्मल है?'],
          };
        } else if (topic === 'fatigue') {
          return {
            responseText: `ऊर्जा वापस पाने के 3 आसान कदम:\n1. 15 मिनट के लिए दीवार के सहारे पैर ऊपर करके आराम करें (विपरीत करणी आसन)।\n2. एक गिलास गुनगुना नींबू-पानी थोड़ा सेंधा नमक मिलाकर पिएं।\n3. आज कोई भारी काम या कठोर वर्कआउट न करें और समय पर सोएं। आराम ही सबसे बड़ी दवा है।`,
            toneTag: '🌸 पोषण और विश्राम',
            emotion: 'neutral',
            detectedTopic: topic,
            isEmergencyAlert: false,
            suggestedFollowUps: ['थकान दर्ज करो', 'स्लीप साउंड्स चलाओ', 'आयरन लेवल चेक करो'],
          };
        }
        return {
          responseText: `मेरी सलाह है कि आप अभी:\n1. एक गिलास पानी पिएं और शरीर को हाइड्रेटेड रखें।\n2. तीन गहरी शांतिदायक साँसें लें (4 सेकंड अंदर, 6 सेकंड बाहर)।\n3. अपने डैशबोर्ड पर आज के छोटे हेल्थ मिशन्स पूरा करके खुद को सराहें।`,
          toneTag: '🌸 कोमल कदम',
          emotion: 'neutral',
          detectedTopic: topic,
          isEmergencyAlert: false,
          suggestedFollowUps: ['हेल्थ मिशन्स खोलो', 'ध्यान सत्र शुरू करो', 'और बताओ'],
        };
      }

      if (type === 'is_normal') {
        return {
          responseText: `माहवारी के दिनों में हल्का दर्द, थोड़ा मूड स्विंग और हल्की सुस्ती बिल्कुल सामान्य (नॉर्मल) है। लेकिन: अगर दर्द इतना तेज हो कि बिस्तर से उठना मुश्किल हो जाए (7/10 से ज्यादा), हर 1-2 घंटे में पैड बदलना पड़े, या बड़े थक्के (क्लॉट्स) आ रहे हों, तो यह नॉर्मल नहीं है। ऐसी स्थिति में तुरंत डॉक्टर से संपर्क करना चाहिए।`,
          toneTag: '🛡️ स्वास्थ्य सुरक्षा व सीमा',
          emotion: 'neutral',
          detectedTopic: topic,
          isEmergencyAlert: false,
          suggestedFollowUps: ['डॉक्टर परामर्श शेड्यूल करो', 'अब क्या करें?', 'और विस्तार से बताओ'],
        };
      }

      if (type === 'doctor_visit') {
        return {
          responseText: `डॉक्टर के पास कब जाना चाहिए: अगर आपकी माहवारी 45 दिनों से अधिक लेट हो रही है, क्रैम्प्स घरेलू उपायों से शांत नहीं हो रहे, या अनियमित ब्लीडिंग हो रही है, तो हमारी नारी कंसल्टेशन पर डॉ. प्रिया सेनगुप्ता (सीनियर स्त्री रोग विशेषज्ञ) से टेलीमेडिसिन पर सलाह लेना सबसे सुरक्षित रहेगा।`,
          toneTag: '🩺 चिकित्सकीय मार्गदर्शन',
          emotion: 'neutral',
          detectedTopic: topic,
          isEmergencyAlert: false,
          suggestedFollowUps: ['डॉ. प्रिया से अपॉइंटमेंट लें', 'मेरी रिपोर्ट डॉक्टर को भेजें', 'अब क्या करें?'],
        };
      }

      return {
        responseText: `और विस्तार से: आपके चक्र के दिन ${cycleDay} पर हार्मोन संतुलित हो रहे हैं। आपकी अपोलो लैब रिपोर्ट के अनुसार फेरिटिन 38.5 ng/mL तक सुधर चुका है। समय पर पौष्टिक भोजन और 8 घंटे की नींद आपके शरीर को प्राकृतिक ऊर्जा प्रदान करेगी।`,
        toneTag: '✨ संपूर्ण स्वास्थ्य समझ',
        emotion: 'curious',
        detectedTopic: topic,
        isEmergencyAlert: false,
        suggestedFollowUps: ['अब क्या करें?', 'मेरी लैब रिपोर्ट दिखाओ', 'डैशबोर्ड पर जाओ'],
      };
    }

    // ENGLISH FOLLOW-UPS
    if (type === 'why') {
      if (topic === 'cramps') {
        return {
          responseText: `Here is what is happening physiologically, ${user.name}: when the uterine lining prepares to shed, cells release local chemical messengers called prostaglandins. Prostaglandins cause the smooth muscles of your uterus to gently contract to clear the lining. When prostaglandins spike, or when pelvic blood flow feels restricted, those contractions feel intense and spasmic. You are not "overreacting" — it's real biochemistry.`,
          toneTag: '💡 Clear Physiological Mechanism',
          emotion: 'curious',
          detectedTopic: topic,
          isEmergencyAlert: false,
          suggestedFollowUps: ['What should I do now?', 'Is this pain normal?', 'Should I see a doctor?'],
        };
      } else if (topic === 'fatigue') {
        return {
          responseText: `Why fatigue strikes: Even though your ferritin has made great progress (rising from 18 to 38.5 ng/mL), your iron stores are still replenishing their bone marrow reserves. Combine that with natural estrogen and progesterone shifts across your ${phase} phase, and your mitochondria require extra glycogen and cellular rest to adapt. Your body isn't being lazy — it's doing heavy internal metabolic work.`,
          toneTag: '💡 Biology Made Kind',
          emotion: 'curious',
          detectedTopic: topic,
          isEmergencyAlert: false,
          suggestedFollowUps: ['What should I do now?', 'Best iron-rich snacks', 'How long till full recovery?'],
        };
      } else if (topic === 'pcos') {
        return {
          responseText: `Why PCOS symptoms fluctuate: In PCOS, the ovaries receive slightly asynchronous pulsatile signals of LH and FSH from the pituitary. When insulin levels rise after refined carbs, the theca cells in ovaries produce more androgens. But looking at your recent panel, your LH:FSH ratio dropped to 1.4:1 and your insulin sensitivity has strengthened! That proves your steady lifestyle changes are literally re-educating your ovaries.`,
          toneTag: '💡 Endocrine Insights',
          emotion: 'curious',
          detectedTopic: topic,
          isEmergencyAlert: false,
          suggestedFollowUps: ['What should I do now?', 'Tell me more about inositol', 'Check my lab report'],
        };
      }
      return {
        responseText: `Why this happens: Your body operates on rhythmic neuroendocrine cycles rather than linear days. During your ${phase} phase (Day ${cycleDay}), shifting estrogen and cortisol levels subtly alter sleep architecture, hydration needs, and neurotransmitters like serotonin. Tuning in to these natural rhythms lets you work with your biology rather than fighting it.`,
        toneTag: '💡 Rhythmic Biology Insight',
        emotion: 'curious',
        detectedTopic: topic,
        isEmergencyAlert: false,
        suggestedFollowUps: ['What should I do now?', 'Tell me more', 'Log today’s symptoms'],
      };
    }

    if (type === 'what_next') {
      if (topic === 'cramps') {
        return {
          responseText: `Here is a tender, 3-step action plan for right now, ${user.name}:\n1. Heat & Pelvic Flow: Apply a warm heating pad across your lower belly for 20 minutes.\n2. Magnesium & Herb: Sip a warm ginger-ajwain tea or take 300mg Magnesium Glycinate to calm smooth muscle spasms.\n3. Somatic Release: Lie in Reclined Butterfly pose (Supta Baddha Konasana) with pillows under your knees, taking 6-second exhales.`,
          toneTag: '🌸 Compassionate Action Steps',
          emotion: 'neutral',
          detectedTopic: topic,
          isEmergencyAlert: false,
          suggestedFollowUps: ['Log cramps as moderate', 'Open meditation session', 'Is this pain normal?'],
        };
      } else if (topic === 'fatigue') {
        return {
          responseText: `Here are 3 nurturing steps you can do right now:\n1. 20-Minute Deep Rest: Put your legs up the wall (Viparita Karani) to restore venous return and calm your adrenals.\n2. Cellular Hydration: Sip warm water with a pinch of pink salt and lemon, alongside a small handful of soaked almonds and pumpkin seeds.\n3. Cancel Unnecessary Strain: Swap any heavy workout for a gentle 15-minute stroll or early bedtime tonight. Rest is medicine.`,
          toneTag: '🌸 Compassionate Action Steps',
          emotion: 'neutral',
          detectedTopic: topic,
          isEmergencyAlert: false,
          suggestedFollowUps: ['Log fatigue for today', 'Start sleep soundscape', 'Check iron levels'],
        };
      }
      return {
        responseText: `Here is what I recommend for you next:\n1. Check your hydration and have a glass of electrolyte water.\n2. Take three grounding diaphragmatic breaths (4s in, 6s out).\n3. Review your Daily Missions on your dashboard to tick off small, winsome wellness moments for today.`,
        toneTag: '🌸 Compassionate Action Steps',
        emotion: 'neutral',
        detectedTopic: topic,
        isEmergencyAlert: false,
        suggestedFollowUps: ['Open daily missions', 'Show my rewards', 'Tell me more'],
      };
    }

    if (type === 'tell_more') {
      return {
        responseText: `Let's dive deeper! On Day ${cycleDay} in your ${phase} phase, your hormonal baseline is entering a responsive window. Your latest Apollo lab report showed steady hemoglobin (12.4 g/dL) and your Rotterdam PCOS score is in mild recovery (3/10). Maintaining balanced meals with complex fiber (like jowar and lentils), pairing with healthy fats (ghee, walnuts), and keeping regular sleep hours creates the cellular foundation for hormonal calm.`,
        toneTag: '✨ In-Depth Holistic Clarity',
        emotion: 'curious',
        detectedTopic: topic,
        isEmergencyAlert: false,
        suggestedFollowUps: ['What should I do now?', 'Check my lab report', 'Go to nutrition plan'],
      };
    }

    if (type === 'is_normal') {
      return {
        responseText: `Mild to moderate pelvic twinges, transient energy dips, and slight mood shifts around cycle milestones are very normal physiological responses. What is NOT normal: pain that renders you bedridden (over 7/10), soaking through more than one pad an hour, or passing clots larger than a coin. If you ever experience those, we will immediately connect you with Dr. Priya Sengupta.`,
        toneTag: '🛡️ Clinical Demarcation & Reassurance',
        emotion: 'neutral',
        detectedTopic: topic,
        isEmergencyAlert: false,
        suggestedFollowUps: ['Find nearby gynaecologist', 'What should I do now?', 'Tell me more'],
      };
    }

    // doctor_visit
    return {
      responseText: `When to schedule a clinical visit: For routine PMS, diet adjustments, or mild cycle shifts, home lifestyle pacing works beautifully. However, if your cycle is delayed past 45 days, if pelvic cramps don't yield to warmth and rest, or if you notice intermenstrual spotting, having a consultation with Dr. Priya Sengupta gives you peace of mind and personalized clinical care.`,
      toneTag: '🩺 Clinical Consultation Guidance',
      emotion: 'neutral',
      detectedTopic: topic,
      isEmergencyAlert: false,
      suggestedFollowUps: ['Book Telemedicine with Dr. Priya', 'Share my clinical report', 'What should I do now?'],
    };
  }

  // Topic: Cramps
  private generateCrampsResponse(
    user: UserProfile,
    cycleDay: number,
    phase: CyclePhase,
    emotion: EmotionState,
    lang: SupportedLanguage
  ): TaraResponseResult {
    if (lang === 'kn') {
      return {
        responseText: `ಅಯ್ಯೋ ${user.name}, ಸೆಳೆತದ ನೋವು ನಿಜವಾಗಿಯೂ ಕಿರಿಕಿರಿಯುಂಟುಮಾಡುತ್ತದೆ ಎಂದು ನನಗೆ ತಿಳಿದಿದೆ. ನಿಮ್ಮ ದಿನ ${cycleDay} (${phase} ಹಂತ) ನಲ್ಲಿ ಶ್ರೋಣಿಯ ಸ್ನಾಯುಗಳು ಉದ್ವಿಗ್ನಗೊಳ್ಳುವುದು ಸಹಜ. ಬಿಸಿ ನೀರಿನ ಚೀಲ ಅಥವಾ ಮ್ಯಾಗ್ನೀಸಿಯಮ್ ಕಷಾಯ ಶ್ರೋಣಿಯ ಒತ್ತಡವನ್ನು ತಗ್ಗಿಸುತ್ತದೆ. ನೋವು ತೀವ್ರವಾಗಿದ್ದರೆ ಅಥವಾ ನಿಲ್ಲದಿದ್ದರೆ ಡಾ. ಪ್ರಿಯಾರನ್ನು ಸಂಪರ್ಕಿಸೋಣ.`,
        toneTag: '🌸 ಸಹಾನುಭೂತಿಯ ಉಪಶಮನ',
        emotion,
        detectedTopic: 'cramps',
        isEmergencyAlert: false,
        suggestedFollowUps: ['ಈಗ ನಾನು ಏನು ಮಾಡಬೇಕು?', 'ಏಕೆ ಹೀಗಾಗುತ್ತೆ?', 'ಇದು ಸಾಮಾನ್ಯವೇ?'],
      };
    }
    if (lang === 'hi') {
      return {
        responseText: `सुनो प्यारी ${user.name}, क्रैम्प्स का दर्द कितना थका देने वाला होता है, मैं अच्छी तरह समझती हूँ। चक्र के दिन ${cycleDay} पर गर्भाशय की मांसपेशियां प्रोस्टाग्लैंडीन के कारण संकुचित होती हैं। नाभि के नीचे गर्म सिकाई और अजवाइन का गर्म पानी तुरंत राहत दे सकता है। दर्द को चुपचाप सहने की जरूरत नहीं है, अपने शरीर को आराम दें।`,
        toneTag: '🌸 स्नेही और समझदार सहेली',
        emotion,
        detectedTopic: 'cramps',
        isEmergencyAlert: false,
        suggestedFollowUps: ['अब मुझे क्या करना चाहिए?', 'ऐसा क्यों होता है?', 'क्या यह नॉर्मल है?'],
      };
    }
    return {
      responseText: `I hear you, ${user.name}. Menstrual and pelvic cramps can feel so exhausting, and your pain is 100% valid. On Day ${cycleDay} (${phase} phase), localized prostaglandin spikes cause these spasms. Let's get you relief right now: a warm heating pad across your lower abdomen, 300mg of magnesium glycinate, and slow diaphragmatic breathing can help unclench those muscles.`,
      toneTag: '🌸 Deeply Validating & Soothing',
      emotion,
      detectedTopic: 'cramps',
      isEmergencyAlert: false,
      suggestedFollowUps: ['What should I do now?', 'Why do cramps happen?', 'Is this pain normal?'],
    };
  }

  // Topic: Fatigue
  private generateFatigueResponse(
    user: UserProfile,
    cycleDay: number,
    phase: CyclePhase,
    emotion: EmotionState,
    lang: SupportedLanguage
  ): TaraResponseResult {
    if (lang === 'kn') {
      return {
        responseText: `ನಿಮ್ಮ ದೇಹವು ಇಂದು ಆಯಾಸದ ಮೂಲಕ ವಿಶ್ರಾಂತಿಯನ್ನು ಕೇಳುತ್ತಿದೆ ${user.name}. ನಿಮ್ಮ ಫೆರಿಟಿನ್ ಮಟ್ಟವು 38.5 ng/mL ಗೆ ಏರುತ್ತಿದೆ, ಆದರೂ ದೇಹಕ್ಕೆ ತನ್ನ ಶಕ್ತಿ ಸಂಚಯಿಸಲು ಸಮಯ ಬೇಕು. ಇಂದಿನ ಕಠಿಣ ಕೆಲಸಗಳನ್ನು ಮುಂದೂಡಿ, ಒಂದು ಕಪ್ ಬೆಚ್ಚಗಿನ ಹಾಲು ಅಥವಾ ನೀರು ಕುಡಿದು ವಿಶ್ರಾಂತಿ ಪಡೆಯಿರಿ.`,
        toneTag: '🌸 ಪುನಶ್ಚೇತನ ಮತ್ತು ವಿಶ್ರಾಂತಿ',
        emotion,
        detectedTopic: 'fatigue',
        isEmergencyAlert: false,
        suggestedFollowUps: ['ಈಗ ನಾನು ಏನು ಮಾಡಬೇಕು?', 'ಏಕೆ ಹೀಗಾಗುತ್ತೆ?', 'ಕಬ್ಬಿಣ ಭರಿತ ಆಹಾರ ಯಾವುದು?'],
      };
    }
    if (lang === 'hi') {
      return {
        responseText: `प्यारी ${user.name}, थकान आपके शरीर का एक ईमानदार संदेश है कि उसे थोड़ा ठहराव चाहिए। अच्छी बात यह है कि आपका फेरिटिन 18 से बढ़कर 38.5 ng/mL हो चुका है, लेकिन आज के हार्मोनल बदलाव के साथ ऊर्जा कम महसूस होना बिल्कुल स्वाभाविक है। आज खुद पर दबाव न डालें और जल्दी सोएं।`,
        toneTag: '🌸 विश्राम और समझ',
        emotion,
        detectedTopic: 'fatigue',
        isEmergencyAlert: false,
        suggestedFollowUps: ['अब मुझे क्या करना चाहिए?', 'थकान का कारण क्या है?', 'मेरी लैब रिपोर्ट दिखाओ'],
      };
    }
    return {
      responseText: `I feel that in your words, ${user.name}. Fatigue isn't a lack of discipline; it's biological communication. Looking at your chart, your ferritin has made a wonderful climb to 38.5 ng/mL, but deep tissue replenishment takes time. Give yourself permission to power down this evening. Swap any intense exercise for gentle legs-up-the-wall and prioritize deep restorative sleep.`,
      toneTag: '🌸 Restorative & Rest-Prioritizing',
      emotion,
      detectedTopic: 'fatigue',
      isEmergencyAlert: false,
      suggestedFollowUps: ['What should I do now?', 'Why am I tired?', 'Log fatigue for today'],
    };
  }

  // Topic: PCOS
  private generatePcosResponse(
    user: UserProfile,
    pcosData: PCOSScreening,
    emotion: EmotionState,
    lang: SupportedLanguage
  ): TaraResponseResult {
    if (lang === 'kn') {
      return {
        responseText: `ಪಿಸಿಒಎಸ್ ನಿರ್ವಹಣೆಯಲ್ಲಿ ನೀವು ಅದ್ಭುತ ಪ್ರಗತಿ ಸಾಧಿಸುತ್ತಿದ್ದೀರಿ ${user.name}! ನಿಮ್ಮ LH:FSH ಅನುಪಾತವು 1.4:1 ಕ್ಕೆ ಸಮತೋಲನಗೊಂಡಿದೆ ಮತ್ತು ರೋಟೆರ್‌ಡ್ಯಾಮ್ ಸ್ಕೋರ್ 3/10 ಕ್ಕೆ ಸುಧಾರಿಸಿದೆ. ಇನೋಸಿಟಾಲ್, ಫೈಬರ್ ಭರಿತ ಆಹಾರ ಮತ್ತು ಕಡಿಮೆ ಗ್ಲೈಸೆಮಿಕ್ ಊಟವು ನಿಮ್ಮ ಅಂಡಾಶಯದ ಆರೋಗ್ಯವನ್ನು ರಕ್ಷಿಸುತ್ತಿದೆ. ಯಾವುದೇ ಆತಂಕ ಬೇಡ, ನಾನು ನಿಮ್ಮ ಜೊತೆಗಿದ್ದೇನೆ.`,
        toneTag: '🌸 ಪಿಸಿಒಎಸ್ ಪ್ರೋತ್ಸಾಹ ಮತ್ತು ಮಾರ್ಗದರ್ಶನ',
        emotion,
        detectedTopic: 'pcos',
        isEmergencyAlert: false,
        suggestedFollowUps: ['ಪಿಸಿಒಎಸ್ ವರದಿ ತೋರಿಸಿ', 'ಈಗ ನಾನು ಏನು ಮಾಡಬೇಕು?', 'ಪೌಷ್ಟಿಕಾಂಶ ಯೋಜನೆ ತೆರೆಯಿರಿ'],
      };
    }
    if (lang === 'hi') {
      return {
        responseText: `पीसीओएस को लेकर परेशान मत होइए ${user.name}, आपके प्रयास सचमुच रंग ला रहे हैं! आपकी हालिया रिपोर्ट्स में LH:FSH अनुपात 1.4:1 पर सामान्य हुआ है और स्कोर 3/10 पर आ गया है। मायो-इनोसिटोल और संतुलित भोजन आपके इंसुलिन और हार्मोन को स्थिर रख रहे हैं। आपका शरीर सही दिशा में आगे बढ़ रहा है।`,
        toneTag: '🌸 पीसीओएस समझ और प्रोत्साहन',
        emotion,
        detectedTopic: 'pcos',
        isEmergencyAlert: false,
        suggestedFollowUps: ['मेरी पीसीओएस रिपोर्ट दिखाओ', 'अब मुझे क्या करना चाहिए?', 'मेरी फिटनेस योजना खोलो'],
      };
    }
    return {
      responseText: `You are making genuine, measurable progress with your PCOS, ${user.name}! Looking directly at your clinical markers: your LH:FSH ratio is resting at a normalized 1.4:1, and your Rotterdam symptom severity index is down to 3/10 (mild remission). Your current protocol of Myo-Inositol, low-glycemic complex carbs, and strength training is actively stabilizing your metabolic signaling.`,
      toneTag: '🌸 Clinical Clarity & Encouragement',
      emotion,
      detectedTopic: 'pcos',
      isEmergencyAlert: false,
      suggestedFollowUps: ['Show my PCOS health report', 'Why does PCOS fluctuate?', 'Open my fitness plan'],
    };
  }

  // Topic: Diagnostic Labs
  private generateLabsResponse(
    user: UserProfile,
    labReports: LabReport[],
    emotion: EmotionState,
    lang: SupportedLanguage
  ): TaraResponseResult {
    if (lang === 'kn') {
      return {
        responseText: `ನಿಮ್ಮ ಇತ್ತೀಚಿನ ಅಪೊಲೊ ಡಯಾಗ್ನೋಸ್ಟಿಕ್ಸ್ ಲ್ಯಾಬ್ ವರದಿಗಳು ತುಂಬಾ ಭರವಸೆ ಮೂಡಿಸುತ್ತವೆ ${user.name}. ನಿಮ್ಮ ಸೀರಮ್ ಫೆರಿಟಿನ್ 38.5 ng/mL (ಹಿಂದಿನ 18 ng/mL ನಿಂದ ಹೆಚ್ಚಳ) ಮತ್ತು ಹಿಮೋಗ್ಲೋಬಿನ್ 12.4 g/dL ತಲುಪಿದೆ. ನಿಮ್ಮ ಕಬ್ಬಿಣದ ಕೊರತೆ ನಿವಾರಣೆಯಾಗಿದೆ. ಸಂಪೂರ್ಣ ವಿವರಗಳನ್ನು ನೋಡಲು ಲ್ಯಾಬ್ ವರದಿ ಪುಟವನ್ನು ತೆರೆಯಬಹುದು.`,
        toneTag: '🔬 ಲ್ಯಾಬ್ ಬಯೋಮಾರ್ಕರ್ ವಿಶ್ಲೇಷಣೆ',
        emotion,
        detectedTopic: 'ferritin_labs',
        isEmergencyAlert: false,
        suggestedFollowUps: ['ನನ್ನ ಲ್ಯಾಬ್ ವರದಿ ತೋರಿಸಿ', 'ಏಕೆ ಫೆರಿಟಿನ್ ಮುಖ್ಯ?', 'ಡ್ಯಾಶ್‌ಬೋರ್ಡ್‌ಗೆ ಹೋಗಿ'],
      };
    }
    if (lang === 'hi') {
      return {
        responseText: `आपकी अपोलो डायग्नोस्टिक्स लैब रिपोर्ट बहुत सकारात्मक परिणाम दिखा रही है ${user.name}! आपका सीरम फेरिटिन 18 से बढ़कर 38.5 ng/mL हो चुका है और हीमोग्लोबिन 12.4 g/dL पर मजबूत है। आपका आयरन और विटामिन सी प्रोटोकॉल सफल रहा है। विस्तृत रिपोर्ट देखने के लिए लैब रिपोर्ट्स खोलें।`,
        toneTag: '🔬 लैब रिपोर्ट विश्लेषण',
        emotion,
        detectedTopic: 'ferritin_labs',
        isEmergencyAlert: false,
        suggestedFollowUps: ['मेरी लैब रिपोर्ट दिखाओ', 'फेरिटिन क्यों महत्वपूर्ण है?', 'डैशबोर्ड पर जाओ'],
      };
    }
    return {
      responseText: `I just reviewed your verified Apollo Diagnostics panel, ${user.name}, and the results are truly encouraging! Your Serum Ferritin is currently at 38.5 ng/mL (up from a depleted 18.0 ng/mL), and Hemoglobin is solid at 12.4 g/dL. This resolves your microcytic iron deficiency anemia baseline. Your adherence to iron bisglycinate alongside Vitamin C has made an objective clinical difference.`,
      toneTag: '🔬 Biomarker Insight & Validation',
      emotion,
      detectedTopic: 'ferritin_labs',
      isEmergencyAlert: false,
      suggestedFollowUps: ['Show my latest lab report', 'Why was ferritin low?', 'Open my nutrition plan'],
    };
  }

  // Topic: Sleep & Stress
  private generateSleepResponse(
    user: UserProfile,
    cycleDay: number,
    emotion: EmotionState,
    lang: SupportedLanguage
  ): TaraResponseResult {
    if (lang === 'kn') {
      return {
        responseText: `ಒತ್ತಡ ಮತ್ತು ನಿದ್ರಾಹೀನತೆಯು ನಿಮ್ಮ ಹಾರ್ಮೋನ್‌ಗಳ ಮೇಲೆ ತಕ್ಷಣ ಪರಿಣಾಮ ಬೀರುತ್ತದೆ ${user.name}. ದಿನ ${cycleDay} ನಲ್ಲಿ ಕಾರ್ಟಿಸೋಲ್ ಮಟ್ಟವನ್ನು ಶಾಂತಗೊಳಿಸಲು 10 ನಿಮಿಷಗಳ ಧ್ಯಾನ, 4-7-8 ಉಸಿರಾಟ ಅಥವಾ ನಮ್ಮ ಮೃದುವಾದ ನಿದ್ರೆಯ ಮ್ಯೂಸಿಕ್ ಅತ್ಯುತ್ತಮ. ನಿದ್ರೆ ಮತ್ತು ಧ್ಯಾನ ಪುಟವನ್ನು ತೆರೆಯಲೇ?`,
        toneTag: '🌙 ನರಮಂಡಲದ ಶಾಂತತೆ',
        emotion,
        detectedTopic: 'sleep_stress',
        isEmergencyAlert: false,
        suggestedFollowUps: ['ಧ್ಯಾನ ಪ್ರಾರಂಭಿಸಿ', 'ಈಗ ನಾನು ಏನು ಮಾಡಬೇಕು?', 'ನಿದ್ರೆಯ ಸೌಂಡ್‌ಸ್ಕೇಪ್ ಪ್ಲೇ ಮಾಡಿ'],
      };
    }
    if (lang === 'hi') {
      return {
        responseText: `तनाव और अधूरी नींद सीधे आपके प्रोजेस्टेरोन और कोर्टिसोल पर असर डालते हैं ${user.name}। आज रात सोने से पहले 10 मिनट का ध्यान या बॉक्स-ब्रीदिंग (4 सेकंड अंदर, 4 सेकंड रोकें, 4 सेकंड बाहर) करें। क्या मैं आपके लिए शांत नींद का संगीत या ध्यान सत्र शुरू करूँ?`,
        toneTag: '🌙 मानसिक शांति व विश्राम',
        emotion,
        detectedTopic: 'sleep_stress',
        isEmergencyAlert: false,
        suggestedFollowUps: ['ध्यान शुरू करो', 'अब क्या करें?', 'नींद का संगीत चलाओ'],
      };
    }
    return {
      responseText: `When sleep feels fragile or stress runs high, your autonomic nervous system gets stuck in sympathetic "fight-or-flight", which directly disrupts progesterone and thyroid conversion. Let's down-regulate together right now: 4-7-8 breathing or our guided 10-minute somatic body scan can help bring your nervous system back into parasympathetic calm.`,
      toneTag: '🌙 Somatic Calm & Nervous System Reset',
      emotion,
      detectedTopic: 'sleep_stress',
      isEmergencyAlert: false,
      suggestedFollowUps: ['Start a meditation session', 'Play relaxing sleep music', 'What should I do now?'],
    };
  }

  // Topic: Nutrition
  private generateNutritionResponse(
    user: UserProfile,
    phase: CyclePhase,
    emotion: EmotionState,
    lang: SupportedLanguage
  ): TaraResponseResult {
    if (lang === 'kn') {
      return {
        responseText: `ನಿಮ್ಮ ${phase} ಹಂತದಲ್ಲಿ ಪೌಷ್ಟಿಕಾಂಶ ಅತ್ಯಂತ ಮುಖ್ಯ ${user.name}. ಕಬ್ಬಿಣದಂಶವಿರುವ ಮೆಂತ್ಯ, ಪಾಲಕ್, ದಾಳಿಂಬೆ ಮತ್ತು ಆರೋಗ್ಯಕರ ಕೊಬ್ಬುಗಳಾದ ವಾಲ್‌ನಟ್ಸ್, ಚಿಯಾ ಬೀಜಗಳು ಮತ್ತು ದೇಸಿ ತುಪ್ಪ ನಿಮ್ಮ ಹಾರ್ಮೋನ್ ಸಮತೋಲನಕ್ಕೆ ಸಹಕಾರಿ. ಭಾರತೀಯ ಪೌಷ್ಟಿಕಾಂಶ ಲಾಗರ್ ತೆರೆಯಲೇ?`,
        toneTag: '🥗 ಪೌಷ್ಟಿಕ ಆಹಾರ ಮಾರ್ಗದರ್ಶನ',
        emotion,
        detectedTopic: 'nutrition',
        isEmergencyAlert: false,
        suggestedFollowUps: ['ಪೌಷ್ಟಿಕಾಂಶ ಯೋಜನೆ ತೆರೆಯಿರಿ', 'ಈಗ ಏನು ಮಾಡಬೇಕು?', 'ಸೀಡ್ ಸೈಕ್ಲಿಂಗ್ ಬಗ್ಗೆ ತಿಳಿಸಿ'],
      };
    }
    if (lang === 'hi') {
      return {
        responseText: `आपके ${phase} फेज़ में शरीर को भरपूर पोषण की जरूरत है ${user.name}। मेथी, पालक, अनार, भुने चने, कद्दू के बीज और अखरोट आपके आयरन और इंसुलिन दोनों को संतुलित रखते हैं। अपनी थाली में 50% फाइबर और दालों को शामिल करें।`,
        toneTag: '🥗 पोषण और आहार संतुलन',
        emotion,
        detectedTopic: 'nutrition',
        isEmergencyAlert: false,
        suggestedFollowUps: ['पोषण योजना खोलो', 'सीड साइकलिंग क्या है?', 'और विस्तार से बताओ'],
      };
    }
    return {
      responseText: `In your ${phase} phase, nourishing your mitochondria with insulin-stabilizing meals is essential. Pair slow-digesting complex carbs (like sprouted moong, jowar roti, or steel-cut oats) with quality protein and anti-inflammatory healthy fats like walnuts and flaxseeds. This keeps glucose spikes low and supports steady follicular development.`,
      toneTag: '🥗 Metabolic & Nutrient Nourishment',
      emotion,
      detectedTopic: 'nutrition',
      isEmergencyAlert: false,
      suggestedFollowUps: ['Open nutrition plan', 'Why are complex carbs good?', 'Check my lab report'],
    };
  }

  // Topic: Cycle & Ovulation
  private generateCycleResponse(
    user: UserProfile,
    cycleDay: number,
    phase: CyclePhase,
    emotion: EmotionState,
    lang: SupportedLanguage
  ): TaraResponseResult {
    if (lang === 'kn') {
      return {
        responseText: `ನೀವು ನಿಮ್ಮ 28 ದಿನಗಳ ಋತುಚಕ್ರದ ದಿನ ${cycleDay} (${phase} ಹಂತ) ನಲ್ಲಿದ್ದೀರಿ ${user.name}. ಈ ಹಂತದಲ್ಲಿ ಈಸ್ಟ್ರೋಜೆನ್ ಮಟ್ಟವು ನಿಧಾನವಾಗಿ ಏರುತ್ತಿದೆ, ಇದು ನೈಸರ್ಗಿಕ ಶಕ್ತಿ ಮತ್ತು ಮಾನಸಿಕ ಸ್ಪಷ್ಟತೆಯನ್ನು ಹೆಚ್ಚಿಸುತ್ತದೆ. ನಿಮ್ಮ ಸೈಕಲ್ ವಿವರಗಳನ್ನು ನೋಡಲು ಪಿರಿಯಡ್ ಟ್ರ್ಯಾಕರ್ ತೆರೆಯಿರಿ.`,
        toneTag: '🌸 ಋತುಚಕ್ರ ಸೌಹಾರ್ದತೆ',
        emotion,
        detectedTopic: 'ovulation',
        isEmergencyAlert: false,
        suggestedFollowUps: ['ಋತುಚಕ್ರ ಟ್ರ್ಯಾಕರ್ ತೆರೆಯಿರಿ', 'ಕಳೆದ ಮೂರು ಚಕ್ರಗಳನ್ನು ತೋರಿಸು', 'ಇನ್ನಷ್ಟು ತಿಳಿಸಿ'],
      };
    }
    if (lang === 'hi') {
      return {
        responseText: `आप अपने 28-दिवसीय चक्र के दिन ${cycleDay} (${phase} फेज़) पर हैं ${user.name}। इस चरण में एस्ट्रोजन का स्तर धीरे-धीरे बढ़ता है, जिससे फोकस और ऊर्जा में सुधार होता है। अपने चक्र का पूरा कैलेंडर देखने के लिए पीरियड ट्रैकर खोलें।`,
        toneTag: '🌸 चक्र समरसता',
        emotion,
        detectedTopic: 'ovulation',
        isEmergencyAlert: false,
        suggestedFollowUps: ['मेरा पीरियड ट्रैकर खोलो', 'पिछले तीन चक्र दिखाओ', 'और विस्तार से बताओ'],
      };
    }
    return {
      responseText: `You are currently on Day ${cycleDay} of your 28-day cycle, resting in your ${phase} phase. In this window, your rising estradiol gives you a natural lift in physical stamina and neuro-cognitive sharpness. It's a great time for strength training, creative projects, and active social engagements.`,
      toneTag: '🌸 Cycle Synchrony & Vitality',
      emotion,
      detectedTopic: 'ovulation',
      isEmergencyAlert: false,
      suggestedFollowUps: ['Open my period tracker', 'Show my last three cycles', 'Take me to fitness plan'],
    };
  }

  // Topic: Mood Swings & PMS
  private generateMoodResponse(
    user: UserProfile,
    phase: CyclePhase,
    emotion: EmotionState,
    lang: SupportedLanguage
  ): TaraResponseResult {
    if (lang === 'kn') {
      return {
        responseText: `ನಿಮ್ಮ ಮನಸ್ಸಿನ ನೋವು ಮತ್ತು ಮೂಡ್ ಸ್ವಿಂಗ್ಸ್ ಅರ್ಥವಾಗುತ್ತದೆ ${user.name}. ಋತುಚಕ್ರದ ಹಾರ್ಮೋನ್‌ಗಳಲ್ಲಿ ಪ್ರೊಜೆಸ್ಟರಾನ್ ಮತ್ತು ಸೆರೊಟೋನಿನ್ ಬದಲಾಗುವಾಗ ಕೋಪ, ಅಳು ಅಥವಾ ನಿರಾಸೆ ಬರುವುದು ನೈಸರ್ಗಿಕ. ನಿಮ್ಮ ಭಾವನೆಗಳನ್ನು ದೂಷಿಸಬೇಡಿ. ಒಂದು ಬೆಚ್ಚಗಿನ ಸ್ನಾನ ಅಥವಾ 10 ನಿಮಿಷಗಳ ನಡಿಗೆ ನಿಮ್ಮ ಮನಸ್ಸಿಗೆ ನೆಮ್ಮದಿ ನೀಡುತ್ತದೆ.`,
        toneTag: '🌸 ಭಾವನಾತ್ಮಕ ಬೆಂಬಲ',
        emotion,
        detectedTopic: 'mood_swings',
        isEmergencyAlert: false,
        suggestedFollowUps: ['ಈಗ ನಾನು ಏನು ಮಾಡಬೇಕು?', 'ಧ್ಯಾನ ಪ್ರಾರಂಭಿಸಿ', 'ಇದು ಸಾಮಾನ್ಯವೇ?'],
      };
    }
    if (lang === 'hi') {
      return {
        responseText: `मूड स्विंग्स और चिड़चिड़ापन होना बहुत स्वाभाविक है प्यारी ${user.name}। माहवारी से पहले जब प्रोजेस्टेरोन और सेरोटोनिन में उतार-चढ़ाव होता है, तो मन उदास या भावुक हो सकता है। यह आपकी कोई गलती नहीं है, यह केवल हार्मोन्स का प्रभाव है। गहरी साँस लें और खुद को थोड़ा समय दें।`,
        toneTag: '🌸 आत्मीय भावनात्मक सहारा',
        emotion,
        detectedTopic: 'mood_swings',
        isEmergencyAlert: false,
        suggestedFollowUps: ['अब मुझे क्या करना चाहिए?', 'ध्यान शुरू करो', 'क्या यह नॉर्मल है?'],
      };
    }
    return {
      responseText: `Mood fluctuations and feeling emotionally raw are real neurochemical events, ${user.name}. In the luteal phase, rapid shifts in progesterone and allopregnanolone alter GABA receptors in the brain, which can trigger anxiety, irritability, or crying. Please don't judge yourself for feeling sensitive; your nervous system just needs softer surroundings today.`,
      toneTag: '🌸 Neurochemical Empathy & Warmth',
      emotion,
      detectedTopic: 'mood_swings',
      isEmergencyAlert: false,
      suggestedFollowUps: ['What should I do now?', 'Start a calming meditation', 'Is this normal?'],
    };
  }

  // Topic: Headache / Migraine
  private generateHeadacheResponse(
    user: UserProfile,
    phase: CyclePhase,
    emotion: EmotionState,
    lang: SupportedLanguage
  ): TaraResponseResult {
    if (lang === 'kn') {
      return {
        responseText: `ತಲೆನೋವು ತುಂಬಾ ಕಿರಿಕಿರಿಯುಂಟುಮಾಡುತ್ತದೆ ${user.name}. ಹಾರ್ಮೋನ್ ಏರಿಳಿತಗಳು (ವಿಶೇಷವಾಗಿ ಈಸ್ಟ್ರೋಜೆನ್ ಕುಸಿತ) ಮೆದುಳಿನ ರಕ್ತನಾಳಗಳ ಮೇಲೆ ಪ್ರಭಾವ ಬೀರಿ ಹಾರ್ಮೋನಲ್ ತಲೆನೋವನ್ನುಂಟುಮಾಡುತ್ತವೆ. ಕತ್ತಲೆಯ ಕೋಣೆಯಲ್ಲಿ 15 ನಿಮಿಷ ವಿಶ್ರಾಂತಿ ಪಡೆಯಿರಿ, ತಣ್ಣನೆಯ ಒದ್ದೆ ಬಟ್ಟೆಯನ್ನು ಹಣೆಗಿಡಿ, ಮತ್ತು ಸಾಕಷ್ಟು ನೀರು ಕುಡಿಯಿರಿ. ನೋವು ವಿಪರೀತವಾಗಿದ್ದರೆ ವೈದ್ಯರನ್ನು ಕಾಣುವುದು ಸೂಕ್ತ.`,
        toneTag: '🌸 ತಲೆನೋವು ಉಪಶಮನ ಮಾರ್ಗದರ್ಶನ',
        emotion,
        detectedTopic: 'headache_migraine',
        isEmergencyAlert: false,
        suggestedFollowUps: ['ಈಗ ನಾನು ಏನು ಮಾಡಬೇಕು?', 'ಏಕೆ ತಲೆನೋವು ಬರುತ್ತದೆ?', 'ವೈದ್ಯರನ್ನು ಸಂಪರ್ಕಿಸಬೇಕಾ?'],
      };
    }
    if (lang === 'hi') {
      return {
        responseText: `सिरदर्द सचमुच बहुत परेशान कर देता है ${user.name}। पीरियड्स के आसपास एस्ट्रोजन के घटने से अक्सर हार्मोनल सिरदर्द या माइग्रेन ट्रिगर होता है। थोड़े अंधेरे कमरे में लेटें, माथे पर ठंडा सेक लगाएं, और भरपूर पानी पिएं। मैग्नीशियम और अदरक की चाय भी नसों को राहत देती है।`,
        toneTag: '🌸 सिरदर्द राहत निर्देश',
        emotion,
        detectedTopic: 'headache_migraine',
        isEmergencyAlert: false,
        suggestedFollowUps: ['अब मुझे क्या करना चाहिए?', 'सिरदर्द क्यों होता है?', 'डॉक्टर को दिखाना चाहिए?'],
      };
    }
    return {
      responseText: `Hormonal headaches and menstrual migraines are deeply exhausting, ${user.name}. As estrogen dips right before or during menstruation, cranial blood vessels can spasm and trigger throbbing pain. Try resting in a dim room with a cool compress on your forehead, sipping electrolyte water, and taking gentle magnesium glycinate. If nausea or visual auras accompany the pain, note it down for Dr. Priya.`,
      toneTag: '🌸 Migraine Protocol & Soothing',
      emotion,
      detectedTopic: 'headache_migraine',
      isEmergencyAlert: false,
      suggestedFollowUps: ['What should I do now?', 'Why do hormonal headaches occur?', 'Log headache symptom'],
    };
  }

  // Topic: Thyroid
  private generateThyroidResponse(
    user: UserProfile,
    emotion: EmotionState,
    lang: SupportedLanguage
  ): TaraResponseResult {
    if (lang === 'kn') {
      return {
        responseText: `ಥೈರಾಯ್ಡ್ ಗ್ರಂಥಿಯು ನಿಮ್ಮ ದೇಹದ ಶಕ್ತಿ, ತೂಕ ಮತ್ತು ಋತುಚಕ್ರದ ಕ್ರಮಬದ್ಧತೆಯನ್ನು ನಿಯಂತ್ರಿಸುತ್ತದೆ ${user.name}. ಹೈಪೋಥೈರಾಯ್ಡಿಸಂ ಇದ್ದರೆ ಆಯಾಸ, ತೂಕ ಹೆಚ್ಚಳ ಮತ್ತು ಪಿರಿಯಡ್ಸ್ ವಿಳಂಬವಾಗುವುದು ಸಹಜ. ಸೆಲೆನಿಯಮ್ ಮತ್ತು ಸತು (ಸನ್‌ಫ್ಲವರ್ ಸೀಡ್ಸ್, ಬ್ರೆಜಿಲ್ ನಟ್ಸ್) ಥೈರಾಯ್ಡ್ ಆರೋಗ್ಯಕ್ಕೆ ಪೂರಕ. ಲ್ಯಾಬ್ ವರದಿಯಲ್ಲಿ TSH ಮಟ್ಟವನ್ನು ಪರೀಕ್ಷಿಸೋಣ.`,
        toneTag: '🦋 ಥೈರಾಯ್ಡ್ ಆರೋಗ್ಯ ತಿಳುವಳಿಕೆ',
        emotion,
        detectedTopic: 'thyroid',
        isEmergencyAlert: false,
        suggestedFollowUps: ['ನನ್ನ ಲ್ಯಾಬ್ ವರದಿ ತೋರಿಸಿ', 'ಪೌಷ್ಟಿಕಾಂಶ ಯೋಜನೆ ತೆರೆಯಿರಿ', 'ವೈದ್ಯರನ್ನು ಸಂಪರ್ಕಿಸಿ'],
      };
    }
    if (lang === 'hi') {
      return {
        responseText: `थायराइड ग्लैंड शरीर के मेटाबॉलिज्म, ऊर्जा और पीरियड्स की नियमितता की कुंजी है ${user.name}। अगर टीएसएच (TSH) स्तर ऊंचा हो, तो थकान, ठंड लगना और वजन बढ़ना सामान्य है। कद्दू के बीज, अखरोट और पर्याप्त आयोडीन थायराइड को सहारा देते हैं। अपनी लैब रिपोर्ट में TSH स्तर की जाँच करना हमेशा उपयोगी रहता है।`,
        toneTag: '🦋 थायराइड स्वास्थ्य मार्गदर्शन',
        emotion,
        detectedTopic: 'thyroid',
        isEmergencyAlert: false,
        suggestedFollowUps: ['मेरी लैब रिपोर्ट दिखाओ', 'थायराइड में क्या खाना चाहिए?', 'डॉक्टर से बात करें'],
      };
    }
    return {
      responseText: `Your thyroid gland acts as the metabolic pacemaker for your entire endocrine system, ${user.name}. Even mild subclinical hypothyroidism (elevated TSH) can lengthen cycles, cause sluggish digestion, and amplify fatigue. Nourishing your thyroid requires bioavailable selenium, zinc, and adrenal rest. Checking your TSH and Free T4 in your regular lab panel helps keep your endocrine team aligned.`,
      toneTag: '🦋 Thyroid & Metabolic Balance',
      emotion,
      detectedTopic: 'thyroid',
      isEmergencyAlert: false,
      suggestedFollowUps: ['Check my lab reports', 'Best foods for thyroid health', 'Book doctor consultation'],
    };
  }

  // Topic: Doctor Consultation
  private generateDoctorConsultResponse(
    user: UserProfile,
    emotion: EmotionState,
    lang: SupportedLanguage
  ): TaraResponseResult {
    if (lang === 'kn') {
      return {
        responseText: `ವೈದ್ಯರನ್ನು ಸಂಪರ್ಕಿಸುವುದು ಯಾವಾಗಲೂ ಅತ್ಯಂತ ಜವಾಬ್ದಾರಿಯುತ ಹೆಜ್ಜೆ ${user.name}. ನಮ್ಮ Naari ಪೋರ್ಟಲ್‌ನಲ್ಲಿರುವ ಹಿರಿಯ ಸ್ತ್ರೀರೋಗ ತಜ್ಞರಾದ ಡಾ. ಪ್ರಿಯಾ ಸೆನ್‌ಗುಪ್ತಾ ಅವರೊಂದಿಗೆ ನೀವು ಸುಲಭವಾಗಿ ಟೆಲಿಮೆಡಿಸಿನ್ ಅಪಾಯಿಂಟ್‌ಮೆಂಟ್ ಬುಕ್ ಮಾಡಬಹುದು. ನಿಮ್ಮ ಋತುಚಕ್ರದ ಇತಿಹಾಸ ಮತ್ತು ಲ್ಯಾಬ್ ವರದಿಗಳನ್ನು ಅವರೊಂದಿಗೆ ಹಂಚಿಕೊಳ್ಳಲು ನೀವು ಸಿದ್ಧರಿದ್ದೀರಾ?`,
        toneTag: '🩺 ವೈದ್ಯಕೀಯ ಸಮಾಲೋಚನೆ ನೆರವು',
        emotion,
        detectedTopic: 'doctor_consult',
        isEmergencyAlert: false,
        suggestedFollowUps: ['ಡಾಕ್ಟರ್ ಕನೆಕ್ಟ್ ಪೇಜ್ ತೆರೆಯಿರಿ', 'ನನ್ನ ವರದಿ ಡಾಕ್ಟರ್‌ಗೆ ಶೇರ್ ಮಾಡಿ', 'ಈಗ ನಾನು ಏನು ಮಾಡಬೇಕು?'],
      };
    }
    if (lang === 'hi') {
      return {
        responseText: `डॉक्टर से परामर्श लेना एक बहुत ही समझदारी भरा निर्णय है ${user.name}। हमारी नारी ऐप में वरिष्ठ स्त्री रोग विशेषज्ञ डॉ. प्रिया सेनगुप्ता उपलब्ध हैं। आप सीधे टेलीमेडिसिन के जरिए उनसे घर बैठे बात कर सकती हैं और अपनी रिपोर्ट साझा कर सकती हैं। क्या मैं डॉक्टर कनेक्ट पेज खोलूँ?`,
        toneTag: '🩺 चिकित्सकीय परामर्श सहायता',
        emotion,
        detectedTopic: 'doctor_consult',
        isEmergencyAlert: false,
        suggestedFollowUps: ['डॉक्टर कनेक्ट खोलो', 'मेरी रिपोर्ट डॉक्टर को भेजें', 'अब मुझे क्या करना चाहिए?'],
      };
    }
    return {
      responseText: `Connecting directly with a board-certified gynecologist is a compassionate and proactive choice, ${user.name}. Through Naari Doctor Connect, you can book a secure, private video consultation with Dr. Priya Sengupta (Senior Consultant OB-GYN). We can pre-package your consented cycle trends and Apollo lab biomarkers so she has full context before you even say hello.`,
      toneTag: '🩺 Clinical Connection & Telemedicine',
      emotion,
      detectedTopic: 'doctor_consult',
      isEmergencyAlert: false,
      suggestedFollowUps: ['Open Doctor Connect', 'Share my clinical report', 'What questions should I ask?'],
    };
  }

  // Topic: Missed / Late Period
  private generateMissedPeriodResponse(
    user: UserProfile,
    cycleDay: number,
    emotion: EmotionState,
    lang: SupportedLanguage
  ): TaraResponseResult {
    if (lang === 'kn') {
      return {
        responseText: `ಪಿರಿಯಡ್ಸ್ ತಡವಾದಾಗ ಆತಂಕವಾಗುವುದು ಸಹಜ ${user.name}. ನೀವು ಪ್ರಸ್ತುತ ದಿನ ${cycleDay} ನಲ್ಲಿದ್ದೀರಿ. ಒತ್ತಡ, ನಿದ್ರಾಹೀನತೆ, ಪ್ರಯಾಣ, ಅತಿಯಾದ ತೂಕ ಬದಲಾವಣೆ ಅಥವಾ ಪಿಸಿಒಎಸ್ ಹಾರ್ಮೋನ್ ಅಸಮತೋಲನವು ಅಂಡೋತ್ಪತ್ತಿಯನ್ನು ವಿಳಂಬಗೊಳಿಸಬಹುದು. ಶಾಂತರಾಗಿರಿ, ಬಿಸಿ ನೀರು ಕುಡಿಯಿರಿ ಮತ್ತು ನಿಮ್ಮ ಒತ್ತಡವನ್ನು ಕಡಿಮೆ ಮಾಡಿ. ಗರ್ಭಧಾರಣೆಯ ಸಾಧ್ಯತೆಯಿದ್ದರೆ ಮನೆ ಪರೀಕ್ಷೆ (UPT) ಮಾಡಿಕೊಳ್ಳಬಹುದು.`,
        toneTag: '🌸 ಸೌಮ್ಯ ಭರವಸೆ ಮತ್ತು ಮಾರ್ಗದರ್ಶನ',
        emotion,
        detectedTopic: 'missed_period',
        isEmergencyAlert: false,
        suggestedFollowUps: ['ಈಗ ನಾನು ಏನು ಮಾಡಬೇಕು?', 'ಪಿರಿಯಡ್ಸ್ ಟ್ರ್ಯಾಕರ್ ತೆರೆಯಿರಿ', 'ವೈದ್ಯರನ್ನು ಸಂಪರ್ಕಿಸಿ'],
      };
    }
    if (lang === 'hi') {
      return {
        responseText: `पीरियड्स लेट होने पर घबराहट होना स्वाभाविक है ${user.name}। आज आपके चक्र का दिन ${cycleDay} है। मानसिक तनाव, कम नींद, यात्रा, या पीसीओएस के कारण ओव्यूलेशन में देरी हो सकती है, जिससे माहवारी लेट हो जाती है। तनाव लेने से यह और लेट हो सकता है, इसलिए गहरी साँस लें। यदि प्रेगनेंसी की संभावना हो, तो एक घरेलू यूरिन टेस्ट किट से जाँच कर लें।`,
        toneTag: '🌸 धैर्य और समझ',
        emotion,
        detectedTopic: 'missed_period',
        isEmergencyAlert: false,
        suggestedFollowUps: ['अब मुझे क्या करना चाहिए?', 'पीरियड ट्रैकर खोलो', 'डॉक्टर से परामर्श लें'],
      };
    }
    return {
      responseText: `Having a delayed or missed period naturally triggers worry, ${user.name}. You are on Day ${cycleDay}. The most common culprits for delayed ovulation are acute stress, sleep disruptions, sudden travel, illness, or PCOS hormonal shifts. When cortisol rises, the hypothalamus temporarily pauses LH surges. Take gentle breaths, nourish yourself with warm meals, and if pregnancy is a possibility, taking a simple home test will give you immediate clarity.`,
      toneTag: '🌸 Reassuring Neuroendocrine Logic',
      emotion,
      detectedTopic: 'missed_period',
      isEmergencyAlert: false,
      suggestedFollowUps: ['What should I do now?', 'Open period tracker', 'Book doctor consultation'],
    };
  }

  // Attuned General Response
  private generateAttunedGeneralResponse(
    userPrompt: string,
    user: UserProfile,
    cycleDay: number,
    phase: CyclePhase,
    emotion: EmotionState,
    lang: SupportedLanguage
  ): TaraResponseResult {
    if (lang === 'kn') {
      return {
        responseText: `ನಾನು ನಿಮ್ಮ ಮಾತನ್ನು ಪ್ರೀತಿ ಮತ್ತು ಗೌರವದಿಂದ ಆಲಿಸಿದ್ದೇನೆ ${user.name}. ನಿಮ್ಮ ಋತುಚಕ್ರದ ದಿನ ${cycleDay} (${phase} ಹಂತ) ಮತ್ತು ಆರೋಗ್ಯ ಇತಿಹಾಸವನ್ನು ಗಮನದಲ್ಲಿಟ್ಟುಕೊಂಡು, ನಿಮ್ಮ ಲಕ್ಷಣಗಳು, ಪೌಷ್ಟಿಕಾಂಶ, ನಿದ್ರೆ, ಪಿಸಿಒಎಸ್ ಅಥವಾ ವೈದ್ಯರ ಭೇಟಿಯ ಬಗ್ಗೆ ನಾನು ಯಾವುದೇ ಪ್ರಶ್ನೆಗೆ ವಿವರವಾಗಿ ಉತ್ತರಿಸಬಲ್ಲೆ. ನಿಮ್ಮ ದೇಹವನ್ನು ಪ್ರೀತಿಸಿ, ನೀವು ಸುಧಾರಿಸುತ್ತಿದ್ದೀರಿ.`,
        toneTag: '🌸 ಪ್ರೀತಿಯ ಆಪ್ತ ಒಡನಾಡಿ',
        emotion,
        detectedTopic: 'general',
        isEmergencyAlert: false,
        suggestedFollowUps: ['ನನ್ನ ಲ್ಯಾಬ್ ವರದಿ ತೋರಿಸಿ', 'ಈಗ ನಾನು ಏನು ಮಾಡಬೇಕು?', 'ಧ್ಯಾನ ಪ್ರಾರಂಭಿಸಿ'],
      };
    }
    if (lang === 'hi') {
      return {
        responseText: `मैं आपकी बात को पूरे स्नेह और ध्यान से समझ रही हूँ ${user.name}। आपके चक्र के दिन ${cycleDay} (${phase} फेज़) और मेडिकल हिस्ट्री के आधार पर, आप अपने लक्षण, पोषण, नींद, पीसीओएस या रिपोर्ट्स के बारे में मुझसे कुछ भी पूछ सकती हैं। मैं हमेशा आपकी सच्ची सहेली बनकर मदद के लिए उपस्थित हूँ।`,
        toneTag: '🌸 सच्ची सहेली और संबल',
        emotion,
        detectedTopic: 'general',
        isEmergencyAlert: false,
        suggestedFollowUps: ['मेरी लैब रिपोर्ट दिखाओ', 'अब मुझे क्या करना चाहिए?', 'ध्यान शुरू करो'],
      };
    }
    return {
      responseText: `I'm completely tuned in to what you're sharing, ${user.name}. Holding your authorized health context in mind — you are on Day ${cycleDay} (${phase} phase) with steady ferritin recovery — I'm here to unpack symptoms, connect biological patterns, or simply listen without judgement. What would feel most nourishing to focus on right now?`,
      toneTag: '🌸 Empathetic & Attuned',
      emotion,
      detectedTopic: 'general',
      isEmergencyAlert: false,
      suggestedFollowUps: ['Why do I have cramps today?', 'Explain my Ferritin report', 'Help me calm down right now'],
    };
  }
}

export const taraIntelligence = new TaraIntelligenceEngine();
