// Advanced Multilingual Female-Only Speech Recognition and Synthesis Service
// Strictly enforces natural-sounding female voices across English (en-IN), Hindi (hi-IN), and Kannada (kn-IN)

export type SupportedLanguage = 'en' | 'hi' | 'kn';

export interface SpeechListenOptions {
  lang: SupportedLanguage;
  continuous?: boolean;
  onResult: (transcript: string, isFinal: boolean) => void;
  onError: (errorMsg: string) => void;
  onEnd: () => void;
  onStart?: () => void;
}

export interface FemaleVoiceProfile {
  name: string;
  lang: string;
  voice: SpeechSynthesisVoice | null;
  available: boolean;
  isNative: boolean;
  provider: 'browser' | 'custom-provider' | 'unavailable';
  unavailableReason?: string;
}

export interface SpeakResult {
  spoken: boolean;
  voiceUsed?: string;
  provider: 'browser' | 'custom-provider' | 'unavailable';
  unavailableReason?: string;
}

export const LANGUAGE_METADATA: Record<
  SupportedLanguage,
  { label: string; nativeLabel: string; speechCode: string; bcp47: string }
> = {
  en: { label: 'English', nativeLabel: 'English', speechCode: 'en-IN', bcp47: 'en-IN' },
  hi: { label: 'Hindi', nativeLabel: 'हिन्दी', speechCode: 'hi-IN', bcp47: 'hi-IN' },
  kn: { label: 'Kannada', nativeLabel: 'ಕನ್ನಡ', speechCode: 'kn-IN', bcp47: 'kn-IN' },
};

// Known female voice indicators across Windows, macOS, Android, and Chromium
const FEMALE_VOICE_KEYWORDS = [
  'female',
  'woman',
  'girl',
  'neerja', // Microsoft Indian English Female
  'swara',  // Microsoft Hindi Female
  'heera',  // Microsoft Hindi Female
  'kalpana',// Microsoft Hindi Female
  'sapna',  // Microsoft Kannada Female
  'gauri',  // Microsoft Indian Female
  'zira',   // Microsoft English Female
  'jenny',  // Microsoft English Female
  'aria',   // Microsoft English Female
  'samantha',// Apple English Female
  'victoria',// Apple English Female
  'karen',  // Apple Australian Female
  'moira',  // Apple Irish Female
  'tessa',  // Apple South African Female
  'fiona',  // Apple Scottish Female
  'veena',  // Apple Indian English Female
  'sunita', // Android/Chrome Hindi Female
  'aditi',  // Indian English Female
  'priya',  // Indian English Female
  'ananya', // Indian English Female
  'lekha',  // Apple Hindi Female
  'shreya',
  'priti',
  'sangeeta',
  'google uk english female',
  'google हिन्दी',
  'google ಕನ್ನಡ',
];

// Strict male exclusion list — MUST NEVER MATCH
const MALE_VOICE_BLACKLIST = [
  'male',
  'man',
  'boy',
  'david',
  'mark',
  'george',
  'ravi',
  'madhav',
  'hemant',
  'guy',
  'stefan',
  'paul',
  'james',
  'richard',
  'daniel',
  'oliver',
  'thomas',
  'alexander',
  'fred',
  'ralph',
  'albert',
  'bruce',
  'junior',
  'martin',
  'mario',
  'juan',
  'diego',
  'nathan',
  'rishi',
  'arun',
  'vikram',
  'anil',
  'suresh',
];

class SpeechService {
  private recognition: any = null;
  private isListeningActive = false;
  private cachedVoices: SpeechSynthesisVoice[] = [];
  private voicesLoaded = false;
  private listeners: (() => void)[] = [];
  private customFemaleTtsProvider: ((text: string, lang: SupportedLanguage) => Promise<boolean>) | null = null;

  constructor() {
    this.initRecognition();
    this.initVoiceCatalog();
  }

  private initRecognition() {
    if (typeof window === 'undefined') return;
    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      try {
        this.recognition = new SpeechRecognition();
      } catch (e) {
        console.warn('SpeechRecognition failed to instantiate:', e);
      }
    }
  }

  private initVoiceCatalog() {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;

    const loadVoices = () => {
      try {
        const voices = window.speechSynthesis.getVoices();
        if (voices && voices.length > 0) {
          this.cachedVoices = voices;
          this.voicesLoaded = true;
          this.notifyVoiceListeners();
        }
      } catch (e) {
        console.warn('Failed to load voices:', e);
      }
    };

    loadVoices();
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.onvoiceschanged = () => {
        loadVoices();
      };
    }
  }

  public onVoicesLoaded(callback: () => void) {
    this.listeners.push(callback);
    if (this.voicesLoaded) {
      callback();
    }
  }

  private notifyVoiceListeners() {
    this.listeners.forEach(cb => {
      try {
        cb();
      } catch (e) {
        console.error('Error in voice listener callback:', e);
      }
    });
  }

  public isRecognitionSupported(): boolean {
    if (typeof window === 'undefined') return false;
    return !!((window as any).SpeechRecognition || (window as any).webkitSpeechRecognition);
  }

  public isSynthesisSupported(): boolean {
    if (typeof window === 'undefined') return false;
    return 'speechSynthesis' in window;
  }

  /**
   * Evaluates whether a voice is strictly female.
   * Eliminates any known male voice signatures.
   */
  public isVoiceFemale(voice: SpeechSynthesisVoice): boolean {
    const nameLower = voice.name.toLowerCase();
    const voiceUri = (voice.voiceURI || '').toLowerCase();

    // 1. Check blacklist — strict rejection
    for (const maleKw of MALE_VOICE_BLACKLIST) {
      if (nameLower.includes(maleKw) || voiceUri.includes(maleKw)) {
        return false;
      }
    }

    // 2. Check whitelist for known female markers
    for (const femaleKw of FEMALE_VOICE_KEYWORDS) {
      if (nameLower.includes(femaleKw) || voiceUri.includes(femaleKw)) {
        return true;
      }
    }

    // Default: If not identified as male, but no female indicators, reject to be safe
    return false;
  }

  /**
   * Retrieves the highest-quality strictly female voice for the exact requested language.
   * Priority:
   * 1. Exact language match (e.g., en-IN, hi-IN, kn-IN) that is verified female.
   * 2. Same-language prefix match (e.g., en-*, hi-*, kn-*) that is verified female.
   * NEVER silently switches to a male voice OR an unrelated language voice.
   */
  public getFemaleVoice(lang: SupportedLanguage): FemaleVoiceProfile {
    const voices = this.cachedVoices.length > 0
      ? this.cachedVoices
      : typeof window !== 'undefined' && 'speechSynthesis' in window
      ? window.speechSynthesis.getVoices()
      : [];

    const targetCode = LANGUAGE_METADATA[lang].speechCode; // e.g. 'en-IN', 'hi-IN', 'kn-IN'
    const targetPrefix = targetCode.split('-')[0].toLowerCase(); // 'en', 'hi', 'kn'

    // Filter all strictly female voices (male blacklist enforced)
    const femaleVoices = voices.filter(v => this.isVoiceFemale(v));

    // Priority 1: Exact language match + verified female
    const exactMatch = femaleVoices.find(
      v => v.lang.toLowerCase() === targetCode.toLowerCase()
    );
    if (exactMatch) {
      return {
        name: exactMatch.name,
        lang: exactMatch.lang,
        voice: exactMatch,
        available: true,
        isNative: true,
        provider: 'browser',
      };
    }

    // Priority 2: Same-language prefix match + verified female (e.g. en-GB / en-US for English)
    const prefixMatch = femaleVoices.find(v => {
      const voiceLang = v.lang.toLowerCase();
      return voiceLang === targetPrefix || voiceLang.startsWith(`${targetPrefix}-`) || voiceLang.startsWith(`${targetPrefix}_`);
    });
    if (prefixMatch) {
      return {
        name: prefixMatch.name,
        lang: prefixMatch.lang,
        voice: prefixMatch,
        available: true,
        isNative: true,
        provider: 'browser',
      };
    }

    // If custom female TTS provider is configured, treat as available via custom provider
    if (this.customFemaleTtsProvider) {
      return {
        name: `Configured Female TTS (${LANGUAGE_METADATA[lang].label})`,
        lang: targetCode,
        voice: null,
        available: true,
        isNative: false,
        provider: 'custom-provider',
      };
    }

    // Do NOT silently switch to an unrelated language or male voice
    const langLabel = LANGUAGE_METADATA[lang].label;
    return {
      name: `No ${langLabel} female voice installed`,
      lang: targetCode,
      voice: null,
      available: false,
      isNative: false,
      provider: 'unavailable',
      unavailableReason: `No verified ${langLabel} female voice was found in your browser speech voices. Text responses remain active, and a male or unrelated-language voice will not be substituted silently.`,
    };
  }

  /**
   * Configurable custom female TTS provider (e.g. Azure Neural Female, ElevenLabs, or edge TTS)
   */
  public setCustomFemaleTtsProvider(provider: (text: string, lang: SupportedLanguage) => Promise<boolean>) {
    this.customFemaleTtsProvider = provider;
  }

  /**
   * Starts speech recognition with multilingual support and continuous mode.
   */
  public startListening(options: SpeechListenOptions): boolean {
    if (!this.recognition) {
      this.initRecognition();
    }

    if (!this.recognition) {
      options.onError('Speech recognition is not supported in this browser. Please use Chrome, Edge, or Safari.');
      return false;
    }

    try {
      this.stopListening();

      const langCode = LANGUAGE_METADATA[options.lang]?.speechCode || 'en-IN';
      this.recognition.lang = langCode;
      this.recognition.continuous = options.continuous ?? false;
      this.recognition.interimResults = true;
      this.recognition.maxAlternatives = 1;

      this.recognition.onstart = () => {
        this.isListeningActive = true;
        options.onStart?.();
      };

      this.recognition.onresult = (event: any) => {
        let interimTranscript = '';
        let finalTranscript = '';

        for (let i = event.resultIndex; i < event.results.length; ++i) {
          const item = event.results[i];
          if (item.isFinal) {
            finalTranscript += item[0].transcript;
          } else {
            interimTranscript += item[0].transcript;
          }
        }

        if (finalTranscript.trim()) {
          options.onResult(finalTranscript.trim(), true);
        } else if (interimTranscript.trim()) {
          options.onResult(interimTranscript.trim(), false);
        }
      };

      this.recognition.onerror = (event: any) => {
        let msg = 'Voice recognition error';
        if (event.error === 'not-allowed') {
          msg = 'Microphone permission denied. Please allow microphone access in your browser.';
        } else if (event.error === 'no-speech') {
          msg = 'No speech detected. Please speak closer to your microphone.';
        } else if (event.error === 'network') {
          msg = 'Network connection issue with speech service.';
        } else if (event.error === 'audio-capture') {
          msg = 'Audio capture failed. Ensure your microphone is properly connected.';
        }
        this.isListeningActive = false;
        options.onError(msg);
      };

      this.recognition.onend = () => {
        this.isListeningActive = false;
        options.onEnd();
      };

      this.recognition.start();
      return true;
    } catch (e: any) {
      console.error('Error starting speech recognition:', e);
      options.onError(e?.message || 'Could not access microphone.');
      return false;
    }
  }

  public stopListening() {
    if (this.recognition && this.isListeningActive) {
      try {
        this.recognition.stop();
      } catch (e) {
        // Ignore already stopped
      }
      this.isListeningActive = false;
    }
  }

  public isListening(): boolean {
    return this.isListeningActive;
  }

  /**
   * Speaks text using strictly female voice parameters in the chosen language.
   * Rate: 0.94 (warm, calm, natural pace)
   * Pitch: 1.12 (warm, natural feminine resonance)
   * Volume: 1.0
   * Never silently substitutes a male or unrelated-language voice.
   */
  public async speak(
    text: string,
    lang: SupportedLanguage = 'en',
    onEnd?: () => void
  ): Promise<SpeakResult> {
    // Clean text: strip markdown symbols, asterisks, brackets, formatting
    const cleanText = text
      .replace(/[*#_~`\[\]()]/g, ' ')
      .replace(/https?:\/\/\S+/g, '')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 420);

    if (!cleanText) {
      onEnd?.();
      return { spoken: false, provider: 'unavailable', unavailableReason: 'Nothing to speak.' };
    }

    // Try custom female TTS provider first if configured
    if (this.customFemaleTtsProvider) {
      try {
        const handled = await this.customFemaleTtsProvider(cleanText, lang);
        if (handled) {
          onEnd?.();
          return {
            spoken: true,
            voiceUsed: `Custom Female TTS (${LANGUAGE_METADATA[lang].label})`,
            provider: 'custom-provider',
          };
        }
      } catch (e) {
        console.warn('Custom female TTS provider failed:', e);
      }
    }

    if (!this.isSynthesisSupported()) {
      onEnd?.();
      return {
        spoken: false,
        provider: 'unavailable',
        unavailableReason: 'Speech synthesis is not supported in this browser.',
      };
    }

    // Retrieve strictly same-language female voice
    const femaleProfile = this.getFemaleVoice(lang);

    if (!femaleProfile.available || !femaleProfile.voice) {
      onEnd?.();
      return {
        spoken: false,
        provider: 'unavailable',
        unavailableReason: femaleProfile.unavailableReason,
      };
    }

    try {
      window.speechSynthesis.cancel(); // Stop prior speech

      const utterance = new SpeechSynthesisUtterance(cleanText);
      const targetLangCode = LANGUAGE_METADATA[lang]?.speechCode || 'en-IN';
      utterance.lang = femaleProfile.voice.lang || targetLangCode;
      utterance.voice = femaleProfile.voice;

      // Natural warm female acoustic settings
      utterance.rate = 0.94;
      utterance.pitch = 1.12;
      utterance.volume = 1.0;

      utterance.onend = () => {
        onEnd?.();
      };

      utterance.onerror = (e) => {
        console.warn('SpeechSynthesis error:', e);
        onEnd?.();
      };

      window.speechSynthesis.speak(utterance);
      return {
        spoken: true,
        voiceUsed: femaleProfile.name,
        provider: 'browser',
      };
    } catch (e) {
      console.warn('Speech synthesis exception:', e);
      onEnd?.();
      return {
        spoken: false,
        provider: 'unavailable',
        unavailableReason: 'Browser speech synthesis could not play audio.',
      };
    }
  }

  public stopSpeaking() {
    if (this.isSynthesisSupported()) {
      try {
        window.speechSynthesis.cancel();
      } catch (e) {
        // Ignore
      }
    }
  }
}

export const speechService = new SpeechService();
