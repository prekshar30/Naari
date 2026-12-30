import React, { useState, useEffect, useRef } from 'react';
import { useNaari } from '../context/NaariContext';
import { speechService, LANGUAGE_METADATA } from '../services/speechService';
import { voiceAgentEngine, StructuredVoiceAction } from '../services/voiceAgentEngine';
import {
  Mic,
  MicOff,
  Radio,
  CheckCircle2,
  AlertCircle,
  X,
  Volume2,
  VolumeX,
  Sparkles,
  ShieldAlert,
  ArrowRight,
  HelpCircle,
  Repeat,
  Compass,
  Check,
  ChevronRight,
  Flame,
  Activity
} from 'lucide-react';

interface SensitiveActionPending {
  actionType: 'share_records' | 'book_doctor' | 'redeem_voucher';
  title: string;
  description: string;
  execute: () => void;
}

export const VoiceAgent: React.FC = () => {
  const {
    activePortal,
    setActivePortal,
    activeWomensPage,
    setActiveWomensPage,
    logToday,
    completeMission,
    addToast,
    user,
    voiceLanguage,
    setVoiceLanguage
  } = useNaari();

  const [isOpen, setIsOpen] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [continuousMode, setContinuousMode] = useState(false);
  const [lastTranscript, setLastTranscript] = useState('');
  const [interimTranscript, setInterimTranscript] = useState('');
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [voiceMuted, setVoiceMuted] = useState(false);
  const [actionFeedback, setActionFeedback] = useState<{
    status: 'success' | 'warning' | 'info';
    message: string;
  } | null>(null);
  const [pendingSensitiveAction, setPendingSensitiveAction] = useState<SensitiveActionPending | null>(null);
  const [clarificationQuestion, setClarificationQuestion] = useState<string | null>(null);

  // Command examples grouped by category in 3 languages
  const sampleCommands: Record<typeof voiceLanguage, { label: string; text: string }[]> = {
    en: [
      { label: 'Cycle Tracker', text: 'Take me to my period tracker' },
      { label: 'Past Cycles', text: 'Show my last three cycles' },
      { label: 'Log Cramps', text: 'Log moderate cramps for today' },
      { label: 'Log Fatigue', text: 'I am feeling tired today, record it' },
      { label: 'Workouts', text: 'Open my fitness plan' },
      { label: 'Meditation', text: 'Start a meditation session' },
      { label: 'Lab Reports', text: 'Show my latest lab report' },
      { label: 'Doctors', text: 'Find nearby gynaecologists' },
      { label: 'PCOS Report', text: 'Show my PCOS health report' },
      { label: 'Rewards', text: 'Show my rewards' },
      { label: 'Dashboard', text: 'Go back to my dashboard' },
    ],
    hi: [
      { label: 'पीरियड ट्रैकर', text: 'मुझे मेरा पीरियड ट्रैकर दिखाओ' },
      { label: 'पुराने चक्र', text: 'पिछले तीन चक्र दिखाओ' },
      { label: 'क्रैम्प्स दर्ज', text: 'आज मध्यम ऐंठन दर्ज करो' },
      { label: 'थकान दर्ज', text: 'आज मुझे थकान महसूस हो रही है, इसे दर्ज करो' },
      { label: 'फिटनेस', text: 'मेरी फिटनेस योजना खोलो' },
      { label: 'ध्यान', text: 'ध्यान शुरू करो' },
      { label: 'लैब रिपोर्ट', text: 'मेरी लैब रिपोर्ट दिखाओ' },
      { label: 'डॉक्टर', text: 'नजदीकी डॉक्टर ढूंढो' },
      { label: 'पीसीओएस', text: 'मेरी पीसीओएस रिपोर्ट दिखाओ' },
      { label: 'रिवॉर्ड्स', text: 'मेरे रिवॉर्ड्स दिखाओ' },
      { label: 'डैशबोर्ड', text: 'डैशबोर्ड पर वापस जाओ' },
    ],
    kn: [
      { label: 'ಋತುಚಕ್ರ', text: 'ನನಗೆ ನನ್ನ ಪಿರಿಯಡ್ ಟ್ರ್ಯಾಕರ್ ತೋರಿಸು' },
      { label: 'ಹಿಂದಿನ ಚಕ್ರಗಳು', text: 'ಕಳೆದ ಮೂರು ಚಕ್ರಗಳನ್ನು ತೋರಿಸು' },
      { label: 'ಸೆಳೆತ ದಾಖಲಿಸಿ', text: 'ಇಂದು ಸಾಧಾರಣ ಸೆಳೆತವಿದೆ ದಾಖಲಿಸಿ' },
      { label: 'ಆಯಾಸ ದಾಖಲಿಸಿ', text: 'ಇಂದು ನನಗೆ ಆಯಾಸವಾಗುತ್ತಿದೆ, ದಾಖಲಿಸಿ' },
      { label: 'ವ್ಯಾಯಾಮ', text: 'ನನ್ನ ವ್ಯಾಯಾಮ ಯೋಜನೆ ತೆರೆಯಿರಿ' },
      { label: 'ಧ್ಯಾನ', text: 'ಧ್ಯಾನ ಪ್ರಾರಂಭಿಸಿ' },
      { label: 'ಲ್ಯಾಬ್ ವರದಿ', text: 'ನನ್ನ ಲ್ಯಾಬ್ ವರದಿ ತೋರಿಸಿ' },
      { label: 'ವೈದ್ಯರು', text: 'ಹತ್ತಿರದ ಸ್ತ್ರೀರೋಗ ತಜ್ಞರನ್ನು ಹುಡುಕಿ' },
      { label: 'ಪಿಸಿಒಎಸ್', text: 'ಪಿಸಿಒಎಸ್ ವರದಿ ತೋರಿಸಿ' },
      { label: 'ಬಹುಮಾನಗಳು', text: 'ನನ್ನ ಬಹುಮಾನಗಳನ್ನು ತೋರಿಸಿ' },
      { label: 'ಡ್ಯಾಶ್‌ಬೋರ್ಡ್', text: 'ಡ್ಯಾಶ್‌ಬೋರ್ಡ್‌ಗೆ ಹಿಂತಿರುಗಿ' },
    ],
  };

  // Structured Execution Handler
  const executeParsedAction = (action: StructuredVoiceAction) => {
    setClarificationQuestion(null);

    // If clarification needed (e.g. cramps severity missing)
    if (action.intent === 'clarification_needed') {
      const question = action.clarificationPrompt
        ? action.clarificationPrompt[voiceLanguage]
        : 'Could you please clarify?';
      setClarificationQuestion(question);
      setActionFeedback({ status: 'info', message: question });

      if (!voiceMuted) {
        setIsSpeaking(true);
        speechService.speak(question, voiceLanguage, () => {
          setIsSpeaking(false);
          // Auto listen again for answer
          if (continuousMode || isOpen) {
            handleStartListening();
          }
        });
      }
      return;
    }

    // Sensitive actions requiring explicit screen confirmation
    if (action.requiresConfirmation && action.confirmationDetails) {
      setPendingSensitiveAction({
        actionType: action.intent === 'sensitive_book_doctor' ? 'book_doctor' : 'share_records',
        title: action.confirmationDetails.title,
        description: action.confirmationDetails.description,
        execute: () => {
          if (action.intent === 'sensitive_book_doctor') {
            addToast('success', 'Consultation Booked', 'Confirmed slot with Dr. Priya Sengupta.');
            speechService.speak('Your consultation has been confirmed.', voiceLanguage);
          } else {
            addToast('success', 'Health Dossier Dispatched', 'Encrypted clinical records shared with Dr. Priya Sengupta.');
            speechService.speak('Your clinical records have been securely transmitted.', voiceLanguage);
          }
          setPendingSensitiveAction(null);
        },
      });

      setActionFeedback({ status: 'warning', message: 'Explicit confirmation required on screen' });
      if (!voiceMuted) {
        setIsSpeaking(true);
        speechService.speak(action.spokenResponse[voiceLanguage], voiceLanguage, () => {
          setIsSpeaking(false);
        });
      }
      return;
    }

    // Execute state updates
    if (action.targetPortal) {
      setActivePortal(action.targetPortal);
    }
    if (action.targetWomensPage) {
      setActiveWomensPage(action.targetWomensPage);
    }

    // Specific record updates
    if (action.intent === 'log_cramps' && action.parameters.score) {
      logToday({ cramps: action.parameters.score });
      completeMission('m1'); // Complete daily log mission
      addToast('success', 'Health Record Updated', `Cramps recorded: ${action.parameters.severity?.toUpperCase()} (${action.parameters.score}/5)`);
    } else if (action.intent === 'log_fatigue') {
      logToday({ mood: 'fatigued', energyLevel: 'Sluggish' });
      completeMission('m1');
      addToast('success', 'Health Record Updated', 'Fatigue and resting state recorded');
    }

    // Success feedback
    setActionFeedback({ status: 'success', message: action.feedbackText });
    addToast('info', 'Voice Action Executed', action.feedbackText);

    // Female voice confirmation
    if (!voiceMuted) {
      setIsSpeaking(true);
      speechService.speak(action.spokenResponse[voiceLanguage], voiceLanguage, () => {
        setIsSpeaking(false);
        if (continuousMode) {
          setTimeout(() => {
            handleStartListening();
          }, 600);
        }
      });
    }
  };

  const handleStartListening = () => {
    setActionFeedback(null);
    setInterimTranscript('');

    const started = speechService.startListening({
      lang: voiceLanguage,
      continuous: continuousMode,
      onStart: () => {
        setIsListening(true);
      },
      onResult: (transcript, isFinal) => {
        if (isFinal) {
          setLastTranscript(transcript);
          setInterimTranscript('');
          if (!continuousMode) {
            setIsListening(false);
            speechService.stopListening();
          }
          const parsedAction = voiceAgentEngine.parseCommand(transcript, voiceLanguage);
          executeParsedAction(parsedAction);
        } else {
          setInterimTranscript(transcript);
        }
      },
      onError: err => {
        setIsListening(false);
        setActionFeedback({ status: 'warning', message: err });
        addToast('warning', 'Voice Agent Error', err);
      },
      onEnd: () => {
        if (!continuousMode) {
          setIsListening(false);
        }
      },
    });

    if (!started) {
      setIsListening(false);
    }
  };

  const handleStopListening = () => {
    speechService.stopListening();
    setIsListening(false);
  };

  return (
    <>
      {/* Floating Action Trigger (Bottom Left) */}
      <div className="fixed bottom-6 left-6 z-40 flex items-center gap-3">
        <button
          onClick={() => setIsOpen(!isOpen)}
          className={`px-4 py-3 rounded-full flex items-center gap-2.5 shadow-2xl transition-all transform hover:scale-105 border ${
            isOpen
              ? 'bg-slate-900 text-white border-slate-800'
              : 'bg-white text-slate-800 border-indigo-200 shadow-soft-lg hover:border-indigo-400'
          }`}
          title="Automated Multilingual Voice Agent"
        >
          <div className="relative">
            <Radio className={`w-4 h-4 ${isListening ? 'text-rose-500 animate-pulse' : 'text-indigo-600'}`} />
            {isListening && (
              <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-rose-500 rounded-full animate-ping"></span>
            )}
          </div>
          <span className="text-xs font-bold text-slate-900 hidden sm:inline">
            Voice Agent <span className="text-[10px] text-indigo-600 font-mono">({LANGUAGE_METADATA[voiceLanguage].nativeLabel})</span>
          </span>
          <span className="text-[10px] px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 font-bold uppercase tracking-wider">
            Actions
          </span>
        </button>
      </div>

      {/* Voice Action Console Modal / Overlay */}
      {isOpen && (
        <div className="fixed bottom-24 left-4 sm:left-6 z-50 w-[94vw] sm:w-[440px] max-h-[85vh] bg-white rounded-3xl shadow-2xl border border-indigo-100 flex flex-col overflow-hidden animate-in slide-in-from-bottom-4 font-sans">
          {/* Header */}
          <div className="p-4 bg-gradient-to-r from-indigo-50 via-white to-purple-50 border-b border-indigo-100 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-2xl bg-gradient-to-tr from-indigo-600 to-purple-600 text-white flex items-center justify-center shadow-soft">
                <Radio className="w-5 h-5" />
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <h3 className="font-serif font-black text-sm text-slate-900">
                    Voice Action Agent
                  </h3>
                  <span className="px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800 font-bold text-[9px]">
                    Female Voice
                  </span>
                </div>
                <p className="text-[11px] text-slate-500">
                  Executes website actions in English, ಕನ್ನಡ & हिन्दी
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1.5">
              {/* Language Selector */}
              <div className="flex items-center bg-white rounded-xl border border-slate-200 p-0.5 text-[11px] font-bold">
                {(['en', 'hi', 'kn'] as const).map(l => (
                  <button
                    key={l}
                    onClick={() => setVoiceLanguage(l)}
                    className={`px-2 py-0.5 rounded-lg transition ${
                      voiceLanguage === l
                        ? 'bg-indigo-600 text-white shadow-soft-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {l === 'en' ? 'EN' : l === 'hi' ? 'हिं' : 'ಕನ್ನ'}
                  </button>
                ))}
              </div>

              {/* Sound Mute Toggle */}
              <button
                onClick={() => {
                  if (isSpeaking) speechService.stopSpeaking();
                  setVoiceMuted(!voiceMuted);
                }}
                className={`p-1.5 rounded-xl border transition ${
                  voiceMuted
                    ? 'border-slate-200 text-slate-400 bg-slate-50'
                    : 'border-indigo-200 text-indigo-600 bg-white'
                }`}
                title={voiceMuted ? 'Voice output muted' : 'Voice output active'}
              >
                {voiceMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
              </button>

              <button
                onClick={() => setIsOpen(false)}
                className="p-1 rounded-xl text-slate-400 hover:text-slate-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Voice Interaction Surface */}
          <div className="p-5 text-center space-y-4 overflow-y-auto max-h-[70vh]">
            {/* Mic Activation Button & Waveform Ring */}
            <div className="relative inline-block my-2">
              <button
                onClick={isListening ? handleStopListening : handleStartListening}
                className={`w-20 h-20 rounded-full flex items-center justify-center text-white transition-all shadow-xl transform ${
                  isListening
                    ? 'bg-rose-500 scale-110 ring-8 ring-rose-100 animate-pulse'
                    : 'bg-gradient-to-tr from-indigo-600 to-purple-600 hover:scale-105 ring-4 ring-indigo-50'
                }`}
              >
                {isListening ? <Mic className="w-8 h-8 animate-bounce" /> : <Mic className="w-8 h-8" />}
              </button>

              {isListening && (
                <div className="absolute -bottom-6 left-1/2 -translate-x-1/2 whitespace-nowrap text-[10px] font-bold text-rose-600 uppercase tracking-wider flex items-center gap-1">
                  <span>Listening ({LANGUAGE_METADATA[voiceLanguage].nativeLabel})</span>
                  <div className="flex items-center gap-0.5">
                    <span className="w-1 h-2 bg-rose-500 animate-pulse"></span>
                    <span className="w-1 h-3 bg-rose-600 animate-pulse delay-75"></span>
                    <span className="w-1 h-1 bg-rose-400 animate-pulse delay-150"></span>
                  </div>
                </div>
              )}
            </div>

            <p className="text-xs text-slate-600 pt-2 font-medium">
              {isListening
                ? 'Speak naturally — try "Take me to my period tracker" or "Log moderate cramps"'
                : `Tap microphone and speak in ${LANGUAGE_METADATA[voiceLanguage].nativeLabel}`}
            </p>

            {/* Continuous Mode Toggle */}
            <div className="flex items-center justify-center gap-2 pt-1">
              <button
                onClick={() => setContinuousMode(!continuousMode)}
                className={`px-3 py-1 rounded-full text-[11px] font-bold flex items-center gap-1.5 transition ${
                  continuousMode
                    ? 'bg-indigo-600 text-white shadow-soft-sm'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                <Repeat className="w-3 h-3" />
                <span>Continuous Listening: {continuousMode ? 'ON' : 'OFF'}</span>
              </button>
            </div>

            {/* Real-time Intermediate Speech Display */}
            {interimTranscript && (
              <div className="p-3 rounded-2xl bg-indigo-50/70 border border-indigo-200 text-left text-xs space-y-1 animate-pulse">
                <span className="text-[10px] font-bold text-indigo-500 uppercase tracking-wider block">
                  Hearing...
                </span>
                <p className="font-medium text-indigo-900 italic">"{interimTranscript}"</p>
              </div>
            )}

            {/* Final Live Transcript Box */}
            {lastTranscript && !interimTranscript && (
              <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200 text-left text-xs space-y-1">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                  Understood Speech:
                </span>
                <p className="font-semibold text-slate-900">"{lastTranscript}"</p>
              </div>
            )}

            {/* Clarification Follow-up Prompt Box */}
            {clarificationQuestion && (
              <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-300 text-left text-xs space-y-2 animate-in zoom-in-95">
                <div className="flex items-center gap-1.5 text-amber-800 font-bold">
                  <HelpCircle className="w-4 h-4 text-amber-600" />
                  <span>Agent Needs Clarification</span>
                </div>
                <p className="text-amber-950 font-semibold">{clarificationQuestion}</p>
                <div className="flex items-center gap-2 pt-1">
                  {(['Mild', 'Moderate', 'Severe'] as const).map(sev => (
                    <button
                      key={sev}
                      onClick={() => {
                        const parsed = voiceAgentEngine.parseCommand(sev, voiceLanguage);
                        executeParsedAction(parsed);
                      }}
                      className="px-2.5 py-1 rounded-lg bg-white border border-amber-300 text-amber-900 font-bold text-[10px] hover:bg-amber-100"
                    >
                      {sev}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Action Feedback Badge */}
            {actionFeedback && !clarificationQuestion && (
              <div
                className={`p-3 rounded-2xl border text-xs flex items-center gap-2 text-left ${
                  actionFeedback.status === 'success'
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-900 font-bold'
                    : 'bg-amber-50 border-amber-200 text-amber-900'
                }`}
              >
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>{actionFeedback.message}</span>
              </div>
            )}

            {/* Spoken Audio Banner */}
            {isSpeaking && (
              <div className="p-2.5 rounded-xl bg-purple-50 border border-purple-200 text-[11px] text-purple-900 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Volume2 className="w-3.5 h-3.5 text-purple-600 animate-pulse" />
                  <span>Speaking confirmation in female voice...</span>
                </div>
                <button
                  onClick={() => {
                    speechService.stopSpeaking();
                    setIsSpeaking(false);
                  }}
                  className="px-2 py-0.5 rounded bg-white text-purple-800 font-bold border border-purple-300 hover:bg-purple-100"
                >
                  Stop
                </button>
              </div>
            )}

            {/* Suggested Commands Cheat-Sheet */}
            <div className="pt-2 text-left">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-2">
                Sample Natural Voice Commands (Tap to Execute):
              </span>
              <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
                {sampleCommands[voiceLanguage].map((item, idx) => (
                  <button
                    key={idx}
                    onClick={() => {
                      setLastTranscript(item.text);
                      const parsed = voiceAgentEngine.parseCommand(item.text, voiceLanguage);
                      executeParsedAction(parsed);
                    }}
                    className="w-full p-2.5 rounded-xl border border-slate-200/80 hover:border-indigo-300 hover:bg-indigo-50/40 text-slate-700 text-left text-xs font-medium flex items-center justify-between transition group"
                  >
                    <div>
                      <span className="text-[9px] font-bold text-indigo-600 block uppercase tracking-wider">
                        {item.label}
                      </span>
                      <span className="text-slate-800 font-semibold">"{item.text}"</span>
                    </div>
                    <ArrowRight className="w-3.5 h-3.5 text-slate-300 group-hover:text-indigo-600 transition shrink-0" />
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Footer Distinction Notice */}
          <div className="p-3 bg-slate-50 border-t border-slate-100 flex items-center justify-between text-[10px] text-slate-500">
            <span className="font-semibold text-indigo-700">Voice Agent: Executes Actions</span>
            <span>TARA: Health Companion</span>
          </div>
        </div>
      )}

      {/* SENSITIVE ACTION CONFIRMATION MODAL */}
      {pendingSensitiveAction && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4 animate-in zoom-in-95 font-sans">
            <div className="flex items-center gap-3 text-amber-600">
              <div className="w-10 h-10 rounded-2xl bg-amber-100 flex items-center justify-center">
                <ShieldAlert className="w-5 h-5 text-amber-600" />
              </div>
              <div>
                <h4 className="font-serif font-black text-base text-slate-900">
                  {pendingSensitiveAction.title}
                </h4>
                <p className="text-[11px] text-slate-500">Voice Safety Confirmation Required</p>
              </div>
            </div>

            <p className="text-xs text-slate-700 leading-relaxed font-medium">
              {pendingSensitiveAction.description}
            </p>

            <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200 text-[11px] text-slate-600">
              In accordance with NAARI patient data safety standards, voice commands cannot transmit medical records or finalize bookings without explicit tap verification.
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                onClick={() => {
                  setPendingSensitiveAction(null);
                  speechService.speak('Action cancelled.', voiceLanguage);
                }}
                className="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 text-xs font-semibold hover:bg-slate-50"
              >
                Cancel Action
              </button>
              <button
                onClick={() => pendingSensitiveAction.execute()}
                className="px-5 py-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-700 text-white text-xs font-bold shadow-soft flex items-center gap-1.5"
              >
                <Check className="w-4 h-4" />
                <span>Confirm & Execute</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
