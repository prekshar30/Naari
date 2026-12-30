import React, { useState, useEffect } from 'react';
import { sampleSleepStress } from '../../data/mockData';
import { useNaari } from '../../context/NaariContext';
import { Card3DTilt } from '../../components/Card3DTilt';
import { VagusNerveReset3D } from '../../assets/illustrations';
import { SOUNDSCAPE_CATALOGUE, SoundscapeTrack } from '../../services/audioService';
import {
  MoonStar,
  Wind,
  Volume2,
  VolumeX,
  Play,
  Pause,
  Sparkles,
  Heart,
  Activity,
  ShieldCheck,
  CheckCircle2,
  Clock,
  Compass,
  Zap,
  BedDouble,
  BarChart2
} from 'lucide-react';

export const SleepStressPage: React.FC = () => {
  const { addToast, currentSoundscape, isSoundscapePlaying, toggleSoundscape, stopSoundscape } = useNaari();
  const [breathActive, setBreathActive] = useState(false);
  const [breathPhase, setBreathPhase] = useState<'Inhale' | 'Hold' | 'Exhale'>('Inhale');
  const [breathSeconds, setBreathSeconds] = useState(4);

  // 4-7-8 breathing loop
  useEffect(() => {
    let timer: any = null;
    if (breathActive) {
      timer = setInterval(() => {
        setBreathSeconds(prev => {
          if (prev <= 1) {
            if (breathPhase === 'Inhale') {
              setBreathPhase('Hold');
              return 7;
            } else if (breathPhase === 'Hold') {
              setBreathPhase('Exhale');
              return 8;
            } else {
              setBreathPhase('Inhale');
              return 4;
            }
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      setBreathSeconds(4);
      setBreathPhase('Inhale');
    }

    return () => clearInterval(timer);
  }, [breathActive, breathPhase]);

  const handleToggleSoundscape = (track: SoundscapeTrack) => {
    const willPlay = !isSoundscapePlaying || currentSoundscape?.id !== track.id;
    toggleSoundscape(track);
    if (willPlay) {
      addToast('success', 'Now Playing Ambient Soundscape', `${track.title} (${track.category})`);
    } else {
      addToast('info', 'Soundscape Paused', track.title);
    }
  };

  return (
    <div className="relative min-h-screen space-y-8 pb-16 bg-transparent">
      {/* Hero Banner */}
      <div className="relative overflow-hidden rounded-3xl p-8 glass-lavender border border-white/80 shadow-[0_16px_40px_rgba(99,102,241,0.12)] bg-white/70 backdrop-blur-2xl">
        <div className="absolute -top-16 -right-16 w-64 h-64 bg-gradient-to-br from-indigo-400/20 to-purple-400/20 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-center gap-6">
            <div className="hidden lg:block shrink-0">
              <VagusNerveReset3D size={110} interactive={true} />
            </div>
            <div className="space-y-2">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-100/70 border border-indigo-300 text-indigo-800 text-[11px] font-bold uppercase tracking-wider">
                <MoonStar className="w-3.5 h-3.5 text-indigo-600" />
                <span>Autonomic Nervous System & Circadian Health</span>
              </div>
              <h1 className="font-serif font-black text-3xl md:text-4xl text-slate-900 tracking-tight">
                Sleep Architecture, Stress & Vagal Resilience
              </h1>
              <p className="text-sm text-slate-600 max-w-xl leading-relaxed">
                Downregulate evening salivary cortisol, track parasympathetic Heart Rate Variability (HRV), and balance pelvic autonomic tone with guided somatic paced breathing.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4 bg-white/85 backdrop-blur-md p-3.5 rounded-2xl border border-indigo-200/60 shadow-soft">
            <div className="px-4 text-center">
              <span className="text-[10px] text-slate-400 font-extrabold block uppercase tracking-wider">Sleep Score</span>
              <span className="font-serif font-black text-2xl text-emerald-600">{sampleSleepStress.sleepScore}<span className="text-xs text-slate-400 font-normal"> / 100</span></span>
            </div>
            <div className="h-10 w-px bg-slate-200" />
            <div className="px-4 text-center">
              <span className="text-[10px] text-slate-400 font-extrabold block uppercase tracking-wider">Vagal HRV</span>
              <span className="font-serif font-black text-2xl text-indigo-600">{sampleSleepStress.hrvMs} <span className="text-xs text-slate-400 font-normal">ms</span></span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Grid: Vagus Breathing Orb & Sleep Architecture */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Interactive Vagus Breathwork Orb (6 Columns) */}
        <div className="lg:col-span-6">
          <Card3DTilt>
            <div className="rounded-3xl glass-card p-8 border border-indigo-200/60 shadow-soft-xl bg-gradient-to-b from-white via-indigo-50/20 to-purple-50/30 flex flex-col items-center justify-center text-center relative overflow-hidden min-h-[500px]">
              <div className="w-full flex items-center justify-between mb-4">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-xl bg-indigo-100 text-indigo-700 flex items-center justify-center shadow-sm">
                    <Wind className="w-4 h-4" />
                  </div>
                  <h3 className="font-serif font-black text-lg text-slate-900">
                    4-7-8 Somatic Vagus Nerve Breathing
                  </h3>
                </div>
                <span className="text-[10px] font-extrabold text-indigo-700 bg-indigo-100/80 px-3 py-1 rounded-full uppercase tracking-wider">
                  Parasympathetic Reset
                </span>
              </div>

              <p className="text-xs text-slate-500 mb-6 max-w-sm">
                Clinically evidenced to drop evening salivary cortisol by 28% and release pelvic floor tension within 3 minutes of paced respiration.
              </p>

              {/* Animated Pulsing Somatic Bloom Orb */}
              <div className="relative w-64 h-64 flex items-center justify-center my-6">
                {/* Outermost expanding halo */}
                <div
                  className={`absolute inset-0 rounded-full transition-all duration-1000 ${
                    breathActive
                      ? breathPhase === 'Inhale'
                        ? 'scale-125 bg-gradient-to-tr from-purple-300/40 via-indigo-300/40 to-pink-300/30 blur-xl animate-pulse'
                        : breathPhase === 'Hold'
                        ? 'scale-130 bg-gradient-to-tr from-indigo-400/50 via-purple-400/40 to-cyan-300/30 blur-2xl'
                        : 'scale-95 bg-gradient-to-tr from-pink-200/30 to-purple-200/20 blur-lg'
                      : 'bg-gradient-to-tr from-purple-200/30 to-indigo-200/30 blur-md'
                  }`}
                />

                {/* Concentric decorative ring */}
                <div
                  className={`absolute w-56 h-56 rounded-full border-2 border-dashed border-indigo-300/60 transition-transform duration-1000 ${
                    breathActive ? 'animate-spin-slow' : ''
                  }`}
                />

                {/* Middle glowing aura */}
                <div
                  className={`absolute w-48 h-48 rounded-full transition-all duration-1000 ${
                    breathActive
                      ? breathPhase === 'Inhale'
                        ? 'scale-115 bg-gradient-to-tr from-purple-400/30 to-pink-400/30'
                        : breathPhase === 'Hold'
                        ? 'scale-120 bg-gradient-to-tr from-indigo-500/30 to-cyan-400/30'
                        : 'scale-90 bg-indigo-100/40'
                      : 'bg-indigo-50'
                  }`}
                />

                {/* Inner Core Physical Orb */}
                <div
                  className={`w-40 h-40 rounded-full glass-card border flex flex-col items-center justify-center transition-all duration-700 shadow-soft-xl z-10 ${
                    breathActive
                      ? 'border-indigo-400 bg-white/95 scale-105 shadow-indigo-200/50'
                      : 'border-slate-200 bg-white/90'
                  }`}
                >
                  <span className="text-[10px] font-black uppercase tracking-widest text-indigo-600">
                    {breathActive ? breathPhase : 'READY'}
                  </span>
                  <span className="font-serif font-black text-5xl text-slate-900 my-1 font-mono">
                    {breathActive ? breathSeconds : '4·7·8'}
                  </span>
                  <span className="text-[10px] font-bold text-purple-700 px-3 text-center">
                    {breathActive
                      ? breathPhase === 'Inhale'
                        ? 'Deep diaphragm fill'
                        : breathPhase === 'Hold'
                        ? 'Suspend gently'
                        : 'Slow mouth exhale'
                      : 'Press Start Below'}
                  </span>
                </div>
              </div>

              <button
                onClick={() => setBreathActive(!breathActive)}
                className={`mt-4 px-8 py-3.5 rounded-full text-xs font-black uppercase tracking-widest transition-all shadow-soft flex items-center gap-2 transform hover:scale-105 ${
                  breathActive
                    ? 'bg-rose-500 hover:bg-rose-600 text-white shadow-rose-200'
                    : 'bg-gradient-to-r from-purple-600 via-indigo-600 to-pink-600 hover:opacity-95 text-white shadow-indigo-300'
                }`}
              >
                {breathActive ? (
                  <>
                    <Pause className="w-4 h-4" /> Pause Breathing Session
                  </>
                ) : (
                  <>
                    <Play className="w-4 h-4 fill-white" /> Begin 3-Min Vagal Reset
                  </>
                )}
              </button>
            </div>
          </Card3DTilt>
        </div>

        {/* Sleep Metrics & Soundscapes (6 Columns) */}
        <div className="lg:col-span-6 space-y-6">
          <Card3DTilt>
            <div className="rounded-3xl glass-card p-7 border border-indigo-200/50 shadow-soft-lg bg-white/90 space-y-5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-xl bg-purple-100 text-purple-700 flex items-center justify-center">
                    <BedDouble className="w-4 h-4" />
                  </div>
                  <h3 className="font-serif font-black text-lg text-slate-900">
                    Last Night’s Sleep Architecture
                  </h3>
                </div>
                <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
                  {sampleSleepStress.hoursSlept}h Duration
                </span>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div className="p-3.5 rounded-2xl bg-indigo-50/80 border border-indigo-200/70 text-center">
                  <span className="text-[10px] font-extrabold text-indigo-700 uppercase block tracking-wider">Total Rest</span>
                  <span className="font-serif font-black text-2xl text-slate-900 block my-0.5">{sampleSleepStress.hoursSlept}h</span>
                  <span className="text-[10px] text-slate-500 block">Target: 8.0 hrs</span>
                </div>

                <div className="p-3.5 rounded-2xl bg-purple-50/80 border border-purple-200/70 text-center">
                  <span className="text-[10px] font-extrabold text-purple-700 uppercase block tracking-wider">Deep Stage IV</span>
                  <span className="font-serif font-black text-2xl text-slate-900 block my-0.5">{sampleSleepStress.deepSleepPercent}%</span>
                  <span className="text-[10px] text-emerald-600 font-bold block">Physical Repair</span>
                </div>

                <div className="p-3.5 rounded-2xl bg-pink-50/80 border border-pink-200/70 text-center">
                  <span className="text-[10px] font-extrabold text-pink-700 uppercase block tracking-wider">REM Sleep</span>
                  <span className="font-serif font-black text-2xl text-slate-900 block my-0.5">{sampleSleepStress.remPercent}%</span>
                  <span className="text-[10px] text-pink-700 font-bold block">Emotional Reset</span>
                </div>
              </div>

              {/* Sleep Stage Visual Bar */}
              <div className="space-y-1.5 pt-1">
                <div className="flex justify-between text-[11px] font-bold text-slate-600">
                  <span>Sleep Stage Distribution</span>
                  <span className="text-purple-700">Light (54%) • Deep (22%) • REM (24%)</span>
                </div>
                <div className="w-full h-3 rounded-full bg-slate-100 overflow-hidden flex">
                  <div style={{ width: '54%' }} className="bg-slate-300" title="Light Sleep: 54%" />
                  <div style={{ width: '22%' }} className="bg-purple-600" title="Deep Stage IV: 22%" />
                  <div style={{ width: '24%' }} className="bg-pink-500" title="REM Sleep: 24%" />
                </div>
              </div>

              <div className="p-3.5 rounded-2xl bg-gradient-to-r from-emerald-50 to-teal-50 border border-emerald-200/80 flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <Activity className="w-4 h-4 text-emerald-600 animate-pulse" />
                  <span className="text-slate-700 font-bold">Circadian Cortisol Rhythm</span>
                </div>
                <span className="font-bold text-emerald-800 bg-white px-2.5 py-0.5 rounded-full border border-emerald-200 shadow-sm">
                  Normal Diurnal Curve (Low Evening)
                </span>
              </div>
            </div>
          </Card3DTilt>

          {/* Soundscapes Audio Sanctuary */}
          <Card3DTilt>
            <div className="rounded-3xl glass-card p-7 border border-indigo-200/50 shadow-soft-lg bg-white/90 space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-xl bg-indigo-100 text-indigo-700 flex items-center justify-center">
                    <Volume2 className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="font-serif font-black text-lg text-slate-900">
                      Acoustic Soundscape Sanctuary
                    </h3>
                    <p className="text-xs text-slate-500">Delta & Theta binaural frequencies for deep stage induction</p>
                  </div>
                </div>
              </div>

              <div className="space-y-3 pt-1">
                {SOUNDSCAPE_CATALOGUE.map(track => {
                  const isThisTrack = currentSoundscape?.id === track.id;
                  const isPlaying = isThisTrack && isSoundscapePlaying;
                  return (
                    <div
                      key={track.id}
                      onClick={() => handleToggleSoundscape(track)}
                      className={`p-4 rounded-2xl border cursor-pointer transition-all duration-300 flex items-center justify-between ${
                        isPlaying
                          ? 'border-indigo-500 bg-gradient-to-r from-indigo-50/90 via-purple-50/90 to-pink-50/90 shadow-md ring-2 ring-indigo-200'
                          : isThisTrack
                          ? 'border-indigo-300 bg-indigo-50/50 shadow-sm'
                          : 'border-slate-200/80 bg-white hover:border-indigo-300 hover:shadow-soft-sm'
                      }`}
                    >
                      <div className="flex items-center gap-3.5 min-w-0">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleToggleSoundscape(track);
                          }}
                          className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 transition-all ${
                            isPlaying
                              ? 'bg-gradient-to-tr from-indigo-600 to-purple-600 text-white shadow-md'
                              : 'bg-slate-100 text-slate-700 hover:bg-purple-100 hover:text-purple-900'
                          }`}
                          title={isPlaying ? 'Pause soundscape' : 'Play soundscape'}
                        >
                          {isPlaying ? (
                            <div className="flex items-end gap-0.5 h-4">
                              <span className="w-1 bg-white animate-bounce rounded-full" style={{ height: '14px', animationDuration: '600ms' }} />
                              <span className="w-1 bg-white animate-bounce rounded-full" style={{ height: '8px', animationDuration: '400ms' }} />
                              <span className="w-1 bg-white animate-bounce rounded-full" style={{ height: '16px', animationDuration: '700ms' }} />
                            </div>
                          ) : (
                            <Play className="w-4 h-4 ml-0.5 fill-current" />
                          )}
                        </button>
                        <div className="min-w-0">
                          <h4 className="text-xs font-black text-slate-900 truncate">{track.title}</h4>
                          <p className="text-[11px] text-slate-500 truncate">{track.description}</p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2.5 shrink-0">
                        <span className="text-[11px] font-mono font-bold text-slate-500">{track.duration}</span>
                        <span
                          className={`text-[10px] font-extrabold px-2.5 py-1 rounded-full uppercase tracking-wider ${
                            isPlaying ? 'bg-indigo-600 text-white shadow-sm' : 'bg-slate-100 text-slate-600'
                          }`}
                        >
                          {track.category}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </Card3DTilt>
        </div>
      </div>
    </div>
  );
};
