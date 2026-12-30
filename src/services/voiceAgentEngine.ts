// Structured Function Calling and Natural Multilingual Intent Understanding Engine
// Supports natural phrasing, varied accents, colloquialisms, and transliteration in English, Kannada, and Hindi.

import { SupportedLanguage } from './speechService';
import { PortalType } from '../types';
import { WomensPageId } from '../context/NaariContext';

export type VoiceIntentType =
  | 'navigate_cycle'
  | 'show_cycle_history'
  | 'navigate_pcos'
  | 'navigate_fitness'
  | 'navigate_meditation'
  | 'navigate_nutrition'
  | 'navigate_labs'
  | 'navigate_doctors'
  | 'navigate_rewards'
  | 'navigate_dashboard'
  | 'navigate_marketplace'
  | 'switch_portal'
  | 'log_cramps'
  | 'log_fatigue'
  | 'sensitive_share_records'
  | 'sensitive_book_doctor'
  | 'sensitive_redeem_voucher'
  | 'clarification_needed'
  | 'unknown';

export interface StructuredVoiceAction {
  intent: VoiceIntentType;
  confidence: number;
  parameters: Record<string, any>;
  spokenResponse: Record<SupportedLanguage, string>;
  feedbackText: string;
  targetPortal?: PortalType;
  targetWomensPage?: WomensPageId;
  requiresConfirmation?: boolean;
  confirmationDetails?: {
    title: string;
    description: string;
  };
  clarificationPrompt?: Record<SupportedLanguage, string>;
}

export class VoiceAgentEngine {
  private pendingIntent: VoiceIntentType | null = null;
  private pendingContext: Record<string, any> = {};

  public clearPending() {
    this.pendingIntent = null;
    this.pendingContext = {};
  }

  public hasPendingClarification(): boolean {
    return this.pendingIntent !== null;
  }

  /**
   * Normalizes raw transcript strings: removes punctuation, trims spaces, handles common phonetic transliterations.
   */
  public normalizeTranscript(raw: string): string {
    return raw
      .toLowerCase()
      .replace(/[.,/#!$%^&*;:{}=\-_`~()?]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  /**
   * Parses natural speech and extracts structured tool/function actions.
   */
  public parseCommand(rawSpeech: string, lang: SupportedLanguage): StructuredVoiceAction {
    const text = this.normalizeTranscript(rawSpeech);

    // 1. Handle pending clarification response (e.g. User previously asked "Log cramps", now answering "moderate")
    if (this.pendingIntent === 'log_cramps') {
      let severity: 'mild' | 'moderate' | 'severe' = 'moderate';
      let score = 3;

      if (text.includes('mild') || text.includes('light') || text.includes('ಸ್ವಲ್ಪ') || text.includes('हल्का') || text.includes('कम')) {
        severity = 'mild';
        score = 2;
      } else if (text.includes('severe') || text.includes('bad') || text.includes('heavy') || text.includes('ತೀವ್ರ') || text.includes('ಬಹಳ') || text.includes('तेज') || text.includes('ज्यादा')) {
        severity = 'severe';
        score = 5;
      } else {
        severity = 'moderate';
        score = 3;
      }

      this.clearPending();

      return {
        intent: 'log_cramps',
        confidence: 0.95,
        parameters: { severity, score },
        feedbackText: `Recorded today's cramps as ${severity.toUpperCase()} (Level ${score}/5)`,
        spokenResponse: {
          en: `Recorded today's cramps as ${severity} in your health profile.`,
          hi: `आज के क्रैम्प्स को ${severity === 'mild' ? 'हल्का' : severity === 'severe' ? 'तेज' : 'मध्यम'} दर्ज कर दिया गया है।`,
          kn: `ಇಂದಿನ ಸೆಳೆತವನ್ನು ${severity === 'mild' ? 'ಸೌಮ್ಯ' : severity === 'severe' ? 'ತೀವ್ರ' : 'ಸಾಧಾರಣ'} ಮಟ್ಟದಲ್ಲಿ ದಾಖಲಿಸಲಾಗಿದೆ.`,
        },
      };
    }

    // 2. Cycle / Period Tracker
    // Handles: "Take me to my period tracker", "Open the calendar", "Can I see my cycle?", "Nanage nanna period tracker torisu", "ನನಗೆ ನನ್ನ ಪಿರಿಯಡ್ ಟ್ರ್ಯಾಕರ್ ತೋರಿಸು", "मुझे मेरा पीरियड ट्रैकर दिखाओ"
    if (
      text.includes('period tracker') ||
      text.includes('open the calendar') ||
      text.includes('see my cycle') ||
      text.includes('my cycle') ||
      text.includes('period calendar') ||
      text.includes('track cycle') ||
      text.includes('period tracker torisu') ||
      text.includes('period torisu') ||
      text.includes('cycle torisu') ||
      text.includes('ಪಿರಿಯಡ್ ಟ್ರ್ಯಾಕರ್') ||
      text.includes('ಋತುಚಕ್ರ ಟ್ರ್ಯಾಕರ್') ||
      text.includes('ಕ್ಯಾಲೆಂಡರ್ ತೋರಿಸು') ||
      text.includes('ಚಕ್ರ ತೋರಿಸು') ||
      text.includes('ಚಕ್ರ ತೆರೆಯಿರಿ') ||
      text.includes('ನನ್ನ ಋತುಚಕ್ರ') ||
      text.includes('पीरियड ट्रैकर दिखाओ') ||
      text.includes('पीरियड ट्रैकर खोलो') ||
      text.includes('मासिक धर्म कैलेंडर') ||
      text.includes('साइकिल दिखाओ') ||
      text.includes('पीरियड कब आएगा')
    ) {
      // Check if specifically asking for last 3 cycles / cycle history
      if (
        text.includes('last three') ||
        text.includes('last 3') ||
        text.includes('history') ||
        text.includes('past cycles') ||
        text.includes('ಕಳೆದ ಮೂರು') ||
        text.includes('ಹಿಂದಿನ ಚಕ್ರ') ||
        text.includes('ಇತಿಹಾಸ') ||
        text.includes('पिछले तीन') ||
        text.includes('पुराने साइकिल') ||
        text.includes('इतिहास')
      ) {
        return {
          intent: 'show_cycle_history',
          confidence: 0.98,
          parameters: { tab: 'history', count: 3 },
          targetPortal: 'womens',
          targetWomensPage: 'cycle',
          feedbackText: 'Opened Cycle History: Showing past 3 completed cycles',
          spokenResponse: {
            en: 'Displaying your last three menstrual cycles and follicular duration.',
            hi: 'आपके पिछले तीन मासिक धर्म चक्रों का इतिहास दिखाया जा रहा है।',
            kn: 'ನಿಮ್ಮ ಕಳೆದ ಮೂರು ಋತುಚಕ್ರಗಳ ಸಂಪೂರ್ಣ ಇತಿಹಾಸವನ್ನು ತೋರಿಸಲಾಗುತ್ತಿದೆ.',
          },
        };
      }

      return {
        intent: 'navigate_cycle',
        confidence: 0.98,
        parameters: { page: 'cycle' },
        targetPortal: 'womens',
        targetWomensPage: 'cycle',
        feedbackText: 'Navigated to Period & Cycle Tracker',
        spokenResponse: {
          en: 'Opening your period and cycle tracker calendar.',
          hi: 'आपका पीरियड और मासिक चक्र ट्रैकर खोल दिया गया है।',
          kn: 'ನಿಮ್ಮ ಋತುಚಕ್ರ ಮತ್ತು ಪಿರಿಯಡ್ ಟ್ರ್ಯಾಕರ್ ತೆರೆಯಲಾಗಿದೆ.',
        },
      };
    }

    // 3. Show Cycle History standalone
    if (
      text.includes('cycle history') ||
      text.includes('three cycles') ||
      text.includes('past periods') ||
      text.includes('ಕಳೆದ ಮೂರು ಚಕ್ರಗಳನ್ನು ತೋರಿಸು') ||
      text.includes('ಹಿಂದಿನ ಸೈಕಲ್') ||
      text.includes('पिछले तीन चक्र दिखाओ') ||
      text.includes('पीरियड का इतिहास')
    ) {
      return {
        intent: 'show_cycle_history',
        confidence: 0.97,
        parameters: { tab: 'history', count: 3 },
        targetPortal: 'womens',
        targetWomensPage: 'cycle',
        feedbackText: 'Opened Cycle History: Showing past 3 completed cycles',
        spokenResponse: {
          en: 'Here is your 3-cycle historical trend and regularity chart.',
          hi: 'यहाँ आपके पिछले तीन चक्रों का इतिहास और नियमितता चार्ट है।',
          kn: 'ನಿಮ್ಮ ಕಳೆದ ಮೂರು ಚಕ್ರಗಳ ಇತಿಹಾಸ ಮತ್ತು ನಿಯಮಿತತೆಯ ಚಾರ್ಟ್ ಇಲ್ಲಿದೆ.',
        },
      };
    }

    // 4. Log Cramps (with automatic severity extraction or clarification)
    // Handles: "Log moderate cramps for today", "I have bad cramps", "ಇಂದು ಸಾಧಾರಣ ಸೆಳೆತವಿದೆ ದಾಖಲಿಸಿ", "आज मध्यम ऐंठन दर्ज करो", "Log cramps"
    if (
      text.includes('cramp') ||
      text.includes('cramps') ||
      text.includes('ಸೆಳೆತ') ||
      text.includes('ನೋವು ದಾಖಲಿಸಿ') ||
      text.includes('क्रैम्प्स') ||
      text.includes('ऐंठन') ||
      text.includes('पेट दर्द')
    ) {
      let severity: 'mild' | 'moderate' | 'severe' | null = null;
      let score = 3;

      if (
        text.includes('moderate') ||
        text.includes('medium') ||
        text.includes('ಸಾಧಾರಣ') ||
        text.includes('ಮಧ್ಯಮ') ||
        text.includes('मध्यम')
      ) {
        severity = 'moderate';
        score = 3;
      } else if (
        text.includes('severe') ||
        text.includes('bad') ||
        text.includes('terrible') ||
        text.includes('heavy') ||
        text.includes('ತೀವ್ರ') ||
        text.includes('ಬಹಳ') ||
        text.includes('तेज') ||
        text.includes('गंभीर')
      ) {
        severity = 'severe';
        score = 5;
      } else if (
        text.includes('mild') ||
        text.includes('slight') ||
        text.includes('little') ||
        text.includes('ಸೌಮ್ಯ') ||
        text.includes('ಸ್ವಲ್ಪ') ||
        text.includes('हल्का') ||
        text.includes('कम')
      ) {
        severity = 'mild';
        score = 2;
      }

      // If user did not specify severity, ask clarifying question
      if (!severity) {
        this.pendingIntent = 'log_cramps';
        return {
          intent: 'clarification_needed',
          confidence: 0.9,
          parameters: { target: 'log_cramps' },
          feedbackText: 'Clarification: What severity are your cramps?',
          clarificationPrompt: {
            en: 'How severe are the cramps — mild, moderate, or severe?',
            hi: 'क्रैम्प्स कितने तेज हैं — हल्के, मध्यम या बहुत तेज?',
            kn: 'ಸೆಳೆತವು ಎಷ್ಟು ತೀವ್ರವಾಗಿದೆ — ಸೌಮ್ಯ, ಸಾಧಾರಣ ಅಥವಾ ತೀವ್ರ?',
          },
          spokenResponse: {
            en: 'How severe are your cramps today — mild, moderate, or severe?',
            hi: 'आज आपके क्रैम्प्स कितने हैं — हल्के, मध्यम या तेज?',
            kn: 'ಇಂದು ನಿಮ್ಮ ಸೆಳೆತ ಎಷ್ಟು ತೀವ್ರವಾಗಿದೆ — ಸೌಮ್ಯ, ಸಾಧಾರಣ ಅಥವಾ ತೀವ್ರ?',
          },
        };
      }

      return {
        intent: 'log_cramps',
        confidence: 0.98,
        parameters: { severity, score },
        feedbackText: `Recorded today's cramps as ${severity.toUpperCase()} (Level ${score}/5)`,
        spokenResponse: {
          en: `Recorded today's cramps as ${severity} (level ${score} out of 5) in your health log.`,
          hi: `आज के क्रैम्प्स को ${severity === 'mild' ? 'हल्का' : severity === 'severe' ? 'तेज' : 'मध्यम'} दर्ज कर दिया गया है।`,
          kn: `ಇಂದಿನ ಸೆಳೆತವನ್ನು ${severity === 'mild' ? 'ಸೌಮ್ಯ' : severity === 'severe' ? 'ತೀವ್ರ' : 'ಸಾಧಾರಣ'} ಮಟ್ಟದಲ್ಲಿ ಯಶಸ್ವಿಯಾಗಿ ದಾಖಲಿಸಲಾಗಿದೆ.`,
        },
      };
    }

    // 5. Log Fatigue / Tiredness
    // Handles: "I am feeling tired today, record it", "Log fatigue", "ಇಂದು ನನಗೆ ಆಯಾಸವಾಗುತ್ತಿದೆ", "आज मुझे थकान महसूस हो रही है"
    if (
      text.includes('tired') ||
      text.includes('fatigue') ||
      text.includes('exhausted') ||
      text.includes('low energy') ||
      text.includes('record fatigue') ||
      text.includes('log fatigue') ||
      text.includes('ಆಯಾಸವಾಗುತ್ತಿದೆ') ||
      text.includes('ಆಯಾಸ ದಾಖಲಿಸಿ') ||
      text.includes('ಸುಸ್ತಾಗಿದೆ') ||
      text.includes('ಥಕಾನ್') ||
      text.includes('थकान महसूस') ||
      text.includes('थकान दर्ज') ||
      text.includes('सुस्ती दर्ज')
    ) {
      return {
        intent: 'log_fatigue',
        confidence: 0.98,
        parameters: { symptom: 'fatigue', level: 3 },
        feedbackText: 'Logged today’s symptom: Fatigue & Low Energy recorded',
        spokenResponse: {
          en: 'Logged fatigue for today. Take it easy and prioritize restorative rest.',
          hi: 'आज के लिए थकान दर्ज कर दी गई है। कृपया विश्राम को प्राथमिकता दें।',
          kn: 'ಇಂದಿನ ಆಯಾಸವನ್ನು ದಾಖಲಿಸಲಾಗಿದೆ. ದಯವಿಟ್ಟು ಇಂದು ವಿಶ್ರಾಂತಿಗೆ ಆದ್ಯತೆ ನೀಡಿ.',
        },
      };
    }

    // 6. Fitness & Exercise Coach
    // Handles: "Open my fitness plan", "Show workouts", "Fitness coach", "ನನ್ನ ವ್ಯಾಯಾಮ ಯೋಜನೆ ತೆರೆಯಿರಿ", "मेरी फिटनेस योजना खोलो"
    if (
      text.includes('fitness plan') ||
      text.includes('workout') ||
      text.includes('exercise') ||
      text.includes('fitness coach') ||
      text.includes('show workouts') ||
      text.includes('work out') ||
      text.includes('ವ್ಯಾಯಾಮ ಯೋಜನೆ ತೆರೆಯಿರಿ') ||
      text.includes('ಫಿಟ್ನೆಸ್ ಪ್ಲಾನ್') ||
      text.includes('ವರ್ಕೌಟ್ ತೋರಿಸಿ') ||
      text.includes('ಫಿಟ್ನೆಸ್ ಕೋಚ್') ||
      text.includes('फिटनेस योजना खोलो') ||
      text.includes('वर्कआउट्स दिखाओ') ||
      text.includes('व्यायाम योजना') ||
      text.includes('कसरत योजना')
    ) {
      return {
        intent: 'navigate_fitness',
        confidence: 0.98,
        parameters: { page: 'fitness' },
        targetPortal: 'womens',
        targetWomensPage: 'fitness',
        feedbackText: 'Navigated to Fitness & Exercise Coach',
        spokenResponse: {
          en: 'Opening your adaptive 30-60-90 day fitness and strength plan.',
          hi: 'आपकी अनुकूलित फिटनेस और व्यायाम योजना खोल दी गई है।',
          kn: 'ನಿಮ್ಮ ಹೊಂದಾಣಿಕೆಯ ಫಿಟ್ನೆಸ್ ಮತ್ತು ವ್ಯಾಯಾಮ ಯೋಜನೆಯನ್ನು ತೆರೆಯಲಾಗಿದೆ.',
        },
      };
    }

    // 7. Meditation & Sleep / Stress
    // Handles: "Start a meditation session", "I need to meditate", "ಧ್ಯಾನ ಪ್ರಾರಂಭಿಸಿ", "ध्यान शुरू करो", "Sleep tracker"
    if (
      text.includes('meditation') ||
      text.includes('meditate') ||
      text.includes('mindfulness') ||
      text.includes('sleep tracker') ||
      text.includes('stress relief') ||
      text.includes('breathe') ||
      text.includes('ಧ್ಯಾನ ಪ್ರಾರಂಭಿಸಿ') ||
      text.includes('ಧ್ಯಾನ ಮಾಡಬೇಕು') ||
      text.includes('ನಿದ್ರೆ ಮತ್ತು ಒತ್ತಡ') ||
      text.includes('ಮನಸ್ಸಿಗೆ ಶಾಂತಿ') ||
      text.includes('ध्यान शुरू करो') ||
      text.includes('मेडिटेशन शुरू करो') ||
      text.includes('तनाव कम करो') ||
      text.includes('नींद ट्रैकर')
    ) {
      return {
        intent: 'navigate_meditation',
        confidence: 0.98,
        parameters: { page: 'sleep-stress', autoStart: true },
        targetPortal: 'womens',
        targetWomensPage: 'sleep-stress',
        feedbackText: 'Started Meditation & Nervous System Calming Session',
        spokenResponse: {
          en: 'Starting your somatic meditation and guided breathing session.',
          hi: 'आपका ध्यान और तनाव निवारण सत्र शुरू किया जा रहा है।',
          kn: 'ನಿಮ್ಮ ಧ್ಯಾನ ಮತ್ತು ಉಸಿರಾಟದ ವಿಶ್ರಾಂತಿ ಅವಧಿಯನ್ನು ಪ್ರಾರಂಭಿಸಲಾಗಿದೆ.',
        },
      };
    }

    // 8. Diagnostic Lab Reports
    // Handles: "Show my latest lab report", "Check my blood tests", "Ferritin report", "ನನ್ನ ಲ್ಯಾಬ್ ವರದಿ ತೋರಿಸಿ", "मेरी लैब रिपोर्ट दिखाओ"
    if (
      text.includes('lab report') ||
      text.includes('blood test') ||
      text.includes('blood tests') ||
      text.includes('ferritin') ||
      text.includes('biomarker') ||
      text.includes('test results') ||
      text.includes('ಲ್ಯಾಬ್ ವರದಿ') ||
      text.includes('ರಕ್ತ ಪರೀಕ್ಷೆ') ||
      text.includes('ವರದಿಗಳು') ||
      text.includes('ಫೆರಿಟಿನ್ ವರದಿ') ||
      text.includes('लैब रिपोर्ट दिखाओ') ||
      text.includes('खून की जांच') ||
      text.includes('ब्लड टेस्ट') ||
      text.includes('फेरिटिन रिपोर्ट')
    ) {
      return {
        intent: 'navigate_labs',
        confidence: 0.98,
        parameters: { page: 'lab-reports' },
        targetPortal: 'womens',
        targetWomensPage: 'lab-reports',
        feedbackText: 'Navigated to Diagnostic Lab Reports',
        spokenResponse: {
          en: 'Displaying your Apollo lab reports, ferritin trends, and hormone markers.',
          hi: 'आपकी अपोलो लैब रिपोर्ट्स और फेरिटिन सुधार चार्ट दिखाए जा रहे हैं।',
          kn: 'ನಿಮ್ಮ ಅಪೊಲೊ ಲ್ಯಾಬ್ ವರದಿಗಳು ಮತ್ತು ಹಾರ್ಮೋನ್ ಮಟ್ಟವನ್ನು ಪ್ರದರ್ಶಿಸಲಾಗುತ್ತಿದೆ.',
        },
      };
    }

    // 9. Doctor Connect / Find Gynaecologists
    // Handles: "Find nearby gynaecologists", "Doctor appointment", "Doctor connect", "ಹತ್ತಿರದ ಸ್ತ್ರೀರೋಗ ತಜ್ಞರನ್ನು ಹುಡುಕಿ", "नजदीकी डॉक्टर ढूंढो"
    if (
      text.includes('gynaecologist') ||
      text.includes('doctor') ||
      text.includes('physician') ||
      text.includes('appointment') ||
      text.includes('specialist') ||
      text.includes('ಗೈನೆಕಾಲಜಿಸ್ಟ್') ||
      text.includes('ಸ್ತ್ರೀರೋಗ ತಜ್ಞ') ||
      text.includes('ವೈದ್ಯರ ಭೇಟಿ') ||
      text.includes('ಡಾಕ್ಟರ್ ಕನೆಕ್ಟ್') ||
      text.includes('गायनेकोलॉजिस्ट') ||
      text.includes('डॉक्टर ढूंढो') ||
      text.includes('डॉक्टर कनेक्ट') ||
      text.includes('अपॉइंटमेंट')
    ) {
      return {
        intent: 'navigate_doctors',
        confidence: 0.98,
        parameters: { page: 'doctor-connect' },
        targetPortal: 'womens',
        targetWomensPage: 'doctor-connect',
        feedbackText: 'Navigated to Doctor Connect',
        spokenResponse: {
          en: 'Opening Doctor Connect to browse verified clinical gynaecologists.',
          hi: 'सत्यापित गायनेकोलॉजिस्ट और डॉक्टरों की सूची खोल दी गई है।',
          kn: 'ಪರಿಶೀಲಿಸಿದ ಸ್ತ್ರೀರೋಗ ತಜ್ಞರ ಪಟ್ಟಿಯನ್ನು ತೆರೆಯಲಾಗಿದೆ.',
        },
      };
    }

    // 10. Dashboard / Home
    // Handles: "Go back to my dashboard", "Home page", "Take me home", "ಡ್ಯಾಶ್‌ಬೋರ್ಡ್‌ಗೆ ಹಿಂತಿರುಗಿ", "डैशबोर्ड पर वापस जाओ"
    if (
      text.includes('dashboard') ||
      text.includes('home page') ||
      text.includes('main screen') ||
      text.includes('take me home') ||
      text.includes('go back to my dashboard') ||
      text.includes('ಡ್ಯಾಶ್ ಬೋರ್ಡ್') ||
      text.includes('ಡ್ಯಾಶ್‌ಬೋರ್ಡ್‌ಗೆ ಹಿಂತಿರುಗಿ') ||
      text.includes('ಮುಖಪುಟ') ||
      text.includes('ಮನೆಗೆ ಹೋಗಿ') ||
      text.includes('डैशबोर्ड पर वापस जाओ') ||
      text.includes('होम पेज') ||
      text.includes('डैशबोर्ड दिखाओ')
    ) {
      return {
        intent: 'navigate_dashboard',
        confidence: 0.99,
        parameters: { page: 'dashboard' },
        targetPortal: 'womens',
        targetWomensPage: 'dashboard',
        feedbackText: 'Navigated to Personal Health Dashboard',
        spokenResponse: {
          en: 'Returning to your personal Naari health dashboard.',
          hi: 'आपके व्यक्तिगत नारी डैशबोर्ड पर वापस आ गए हैं।',
          kn: 'ನಿಮ್ಮ ವೈಯಕ್ತಿಕ ನಾರಿ ಡ್ಯಾಶ್‌ಬೋರ್ಡ್‌ಗೆ ಹಿಂತಿರುಗಲಾಗಿದೆ.',
        },
      };
    }

    // 11. PCOS / PCOD Tracker
    if (
      text.includes('pcos') ||
      text.includes('pcod') ||
      text.includes('rotterdam') ||
      text.includes('ಪಿಸಿಒಎಸ್') ||
      text.includes('ಪಿಸಿಒಡಿ') ||
      text.includes('पीसीओएस') ||
      text.includes('पीसीओडी')
    ) {
      return {
        intent: 'navigate_pcos',
        confidence: 0.98,
        parameters: { page: 'pcos' },
        targetPortal: 'womens',
        targetWomensPage: 'pcos',
        feedbackText: 'Navigated to PCOS/PCOD Intelligence Panel',
        spokenResponse: {
          en: 'Opening your PCOS metabolic screening and management panel.',
          hi: 'आपकी पीसीओएस प्रबंधन और स्क्रीनिंग रिपोर्ट खोल दी गई है।',
          kn: 'ನಿಮ್ಮ ಪಿಸಿಒಎಸ್ ಮೆಟಾಬಾಲಿಕ್ ಸ್ಕ್ರೀನಿಂಗ್ ಮತ್ತು ವರದಿ ತೆರೆಯಲಾಗಿದೆ.',
        },
      };
    }

    // 12. Nutrition & Food Logger
    if (
      text.includes('nutrition') ||
      text.includes('food log') ||
      text.includes('diet') ||
      text.includes('meal') ||
      text.includes('calories') ||
      text.includes('ಪೌಷ್ಟಿಕಾಂಶ') ||
      text.includes('ಆಹಾರ') ||
      text.includes('ಊಟ') ||
      text.includes('पोषण') ||
      text.includes('आहार') ||
      text.includes('भोजन')
    ) {
      return {
        intent: 'navigate_nutrition',
        confidence: 0.98,
        parameters: { page: 'nutrition' },
        targetPortal: 'womens',
        targetWomensPage: 'nutrition',
        feedbackText: 'Navigated to Nutrition & Food Intelligence',
        spokenResponse: {
          en: 'Opening Indian Nutrition Intelligence and meal logger.',
          hi: 'भारतीय पोषण और आहार ट्रैकर खोल दिया गया है।',
          kn: 'ಭಾರತೀಯ ಪೌಷ್ಟಿಕಾಂಶ ಮತ್ತು ಆಹಾರ ಲಾಗರ್ ತೆರೆಯಲಾಗಿದೆ.',
        },
      };
    }

    // 13. Rewards & CycleCare Gems
    if (
      text.includes('reward') ||
      text.includes('gem') ||
      text.includes('voucher') ||
      text.includes('coupons') ||
      text.includes('ಬಹುಮಾನ') ||
      text.includes('ರಿವಾರ್ಡ್ಸ್') ||
      text.includes('ಜೆಮ್ಸ್') ||
      text.includes('रिवॉर्ड्स') ||
      text.includes('इनाम') ||
      text.includes('कूपन')
    ) {
      return {
        intent: 'navigate_rewards',
        confidence: 0.98,
        parameters: { page: 'rewards' },
        targetPortal: 'womens',
        targetWomensPage: 'rewards',
        feedbackText: 'Navigated to CycleCare Rewards',
        spokenResponse: {
          en: 'Displaying your CycleCare rewards and earned wellness gems.',
          hi: 'आपके साइकिलकेयर रिवॉर्ड्स और अर्जित जेम्स दिखाए जा रहे हैं।',
          kn: 'ನಿಮ್ಮ ಸೈಕಲ್ ಕೇರ್ ಬಹುಮಾನಗಳು ಮತ್ತು ಗಳಿಸಿದ ಜೆಮ್ಸ್‌ಗಳನ್ನು ತೋರಿಸಲಾಗುತ್ತಿದೆ.',
        },
      };
    }

    // 14. Menstrual Essentials Marketplace
    if (
      text.includes('marketplace') ||
      text.includes('store') ||
      text.includes('pads') ||
      text.includes('cups') ||
      text.includes('shop') ||
      text.includes('ಮಾರುಕಟ್ಟೆ') ||
      text.includes('ಅಂಗಡಿ') ||
      text.includes('ಪ್ಯಾಡ್‌ಗಳು') ||
      text.includes('मार्केट') ||
      text.includes('दुकान') ||
      text.includes('पैड्स')
    ) {
      return {
        intent: 'navigate_marketplace',
        confidence: 0.97,
        parameters: { page: 'marketplace' },
        targetPortal: 'womens',
        targetWomensPage: 'marketplace',
        feedbackText: 'Navigated to Menstrual Essentials Marketplace',
        spokenResponse: {
          en: 'Opening Menstrual Essentials Marketplace.',
          hi: 'मासिक धर्म आवश्यक सामग्री का स्टोर खोल दिया गया है।',
          kn: 'ಮುಟ್ಟಿನ ಅಗತ್ಯ ವಸ್ತುಗಳ ಮಾರುಕಟ್ಟೆ ತೆರೆಯಲಾಗಿದೆ.',
        },
      };
    }

    // 15. Switch to Organisation Portal
    if (
      text.includes('organisation portal') ||
      text.includes('organization portal') ||
      text.includes('company view') ||
      text.includes('college view') ||
      text.includes('ಸಂಸ್ಥೆಯ ಪೋರ್ಟಲ್') ||
      text.includes('ಆರ್ಗನೈಸೇಶನ್') ||
      text.includes('ऑर्गनाइजेशन पोर्टल') ||
      text.includes('संस्था पोर्टल')
    ) {
      return {
        intent: 'switch_portal',
        confidence: 0.98,
        parameters: { portal: 'organisation' },
        targetPortal: 'organisation',
        feedbackText: 'Switched to Organisation Portal',
        spokenResponse: {
          en: 'Switched to Organisation Wellness Portal with privacy-preserved metrics.',
          hi: 'गोपनीयता-संरक्षित ऑर्गनाइजेशन पोर्टल पर स्विच कर दिया गया है।',
          kn: 'ಗೌಪ್ಯತೆ ಸಂರಕ್ಷಿತ ಸಂಸ್ಥೆಯ ಪೋರ್ಟಲ್‌ಗೆ ಬದಲಾಯಿಸಲಾಗಿದೆ.',
        },
      };
    }

    // 16. Sensitive Action: Share Health Records (Requires explicit confirmation)
    if (
      text.includes('share') ||
      text.includes('send to doctor') ||
      text.includes('send report') ||
      text.includes('transmit records') ||
      text.includes('ದಾಖಲೆ ಹಂಚಿಕೊಳ್ಳಿ') ||
      text.includes('ಡಾಕ್ಟರ್‌ಗೆ ಕಳುಹಿಸಿ') ||
      text.includes('शेयर करो') ||
      text.includes('डॉक्टर को भेजो') ||
      text.includes('रिकॉर्ड साझा करो')
    ) {
      return {
        intent: 'sensitive_share_records',
        confidence: 0.96,
        parameters: { recipient: 'Dr. Priya Sengupta' },
        requiresConfirmation: true,
        confirmationDetails: {
          title: 'Confirm Clinical Data Sharing',
          description: 'Voice Agent requested: Encrypt and share your 90-day clinical dossier with Dr. Priya Sengupta (Senior Consultant OB-GYN).',
        },
        feedbackText: 'Safety Confirmation Required to dispatch health records',
        spokenResponse: {
          en: 'Clinical data protection: Please confirm on your screen before I transmit your health records.',
          hi: 'डेटा सुरक्षा: रिकॉर्ड भेजने से पहले कृपया अपनी स्क्रीन पर पुष्टि करें।',
          kn: 'ದತ್ತಾಂಶ ರಕ್ಷಣೆ: ನಿಮ್ಮ ದಾಖಲೆಗಳನ್ನು ಕಳುಹಿಸುವ ಮೊದಲು ದಯವಿಟ್ಟು ಪರದೆಯ ಮೇಲೆ ದೃಢೀಕರಿಸಿ.',
        },
      };
    }

    // 17. Sensitive Action: Book Consultation (Requires explicit confirmation)
    if (
      text.includes('book appointment') ||
      text.includes('book consultation') ||
      text.includes('schedule doctor') ||
      text.includes('ಬುಕ್ ಮಾಡಿ') ||
      text.includes('अपॉइंटमेंट बुक करो')
    ) {
      return {
        intent: 'sensitive_book_doctor',
        confidence: 0.95,
        parameters: { doctor: 'Dr. Priya Sengupta', time: 'Tomorrow 10:30 AM' },
        requiresConfirmation: true,
        confirmationDetails: {
          title: 'Confirm Consultation Booking',
          description: 'Voice Agent requested: Schedule an in-clinic video consultation with Dr. Priya Sengupta for Tomorrow at 10:30 AM.',
        },
        feedbackText: 'Confirmation required to schedule clinical consultation',
        spokenResponse: {
          en: 'Please confirm on screen to schedule your consultation with Dr. Priya Sengupta.',
          hi: 'डॉ. प्रिया सेनगुप्ता के साथ परामर्श बुक करने के लिए कृपया स्क्रीन पर पुष्टि करें।',
          kn: 'ಡಾ. ಪ್ರಿಯಾ ಸೇನ್‌ಗುಪ್ತರೊಂದಿಗೆ ಸಮಾಲೋಚನೆ ನಿಗದಿಪಡಿಸಲು ದಯವಿಟ್ಟು ಪರದೆಯ ಮೇಲೆ ದೃಢೀಕರಿಸಿ.',
        },
      };
    }

    // Unknown command fallback
    return {
      intent: 'unknown',
      confidence: 0.2,
      parameters: { rawSpeech },
      feedbackText: 'Command not recognized. Check suggested voice commands.',
      spokenResponse: {
        en: 'I did not catch that command. You can say "Open period tracker", "Log cramps", or "Show my fitness plan".',
        hi: 'क्षमा करें, मुझे यह कमांड समझ नहीं आया। आप "पीरियड ट्रैकर खोलो", "क्रैम्प्स दर्ज करो", या "फिटनेस योजना दिखाओ" कह सकती हैं।',
        kn: 'ಕ್ಷಮಿಸಿ, ಆ ಆಜ್ಞೆ ಅರ್ಥವಾಗಲಿಲ್ಲ. "ಋತುಚಕ್ರ ಟ್ರ್ಯಾಕರ್ ತೆರೆಯಿರಿ", "ಸೆಳೆತ ದಾಖಲಿಸಿ", ಅಥವಾ "ಫಿಟ್ನೆಸ್ ಪ್ಲಾನ್ ತೋರಿಸಿ" ಎಂದು ಹೇಳಿ ನೋಡಿ.',
      },
    };
  }
}

export const voiceAgentEngine = new VoiceAgentEngine();
