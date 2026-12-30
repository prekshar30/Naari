// NAARI Ambient Soundscape & Sleep Music Audio Engine
// Real audio playback with Web Audio API generative fallback for 100% offline & sandbox reliability.
// Supports Volume control, Seeking, Progress tracking, Play/Pause/Stop, and Single-track enforcement.

export interface SoundscapeTrack {
  id: string;
  title: string;
  category: 'Rainfall' | 'Ocean Waves' | 'Forest Ambience' | 'Meditation Music' | 'Calming Instrumental' | 'Sleep Soundscape';
  duration: string;
  durationSeconds: number;
  description: string;
  audioUrl?: string;
  synthPreset: 'rain' | 'ocean' | 'forest' | 'vagus432' | 'instrumental' | 'pinknoise';
}

export const SOUNDSCAPE_CATALOGUE: SoundscapeTrack[] = [
  {
    id: 'snd_rain',
    title: 'Monsoon Rainfall on Broad Leaves',
    category: 'Rainfall',
    duration: '3:00',
    durationSeconds: 180,
    description: 'Immersive binaural rain recording that downregulates sympathetic arousal and triggers delta-wave sleep transition.',
    audioUrl: 'https://cdn.freesound.org/previews/516/516629_11236109-lq.mp3',
    synthPreset: 'rain',
  },
  {
    id: 'snd_ocean',
    title: 'Tranquil Pelvic Ocean Waves',
    category: 'Ocean Waves',
    duration: '4:00',
    durationSeconds: 240,
    description: 'Rhythmic, gentle tidal swells timed to resting respiratory cycles to soothe lower abdominal tension.',
    audioUrl: 'https://cdn.freesound.org/previews/412/412068_5121236-lq.mp3',
    synthPreset: 'ocean',
  },
  {
    id: 'snd_forest',
    title: 'Enchanted Cedar Forest Ambience',
    category: 'Forest Ambience',
    duration: '3:30',
    durationSeconds: 210,
    description: 'Brisk mountain pines, distant stream murmurs, and calming natural forest birds for evening nervous system recovery.',
    audioUrl: 'https://cdn.freesound.org/previews/244/244941_37876-lq.mp3',
    synthPreset: 'forest',
  },
  {
    id: 'snd_vagus',
    title: 'Vagus Nerve 432Hz Sound Healing',
    category: 'Meditation Music',
    duration: '5:00',
    durationSeconds: 300,
    description: 'Deep resonant Tibetan singing bowls tuned to the 432Hz somatic harmonic to elevate heart-rate variability (HRV).',
    audioUrl: 'https://cdn.freesound.org/previews/538/538965_10444365-lq.mp3',
    synthPreset: 'vagus432',
  },
  {
    id: 'snd_instrumental',
    title: 'Calming Lullaby Instrumental & Piano',
    category: 'Calming Instrumental',
    duration: '3:20',
    durationSeconds: 200,
    description: 'Gentle acoustic piano and ambient cello melodies designed to ease evening racing thoughts and hormonal anxiety.',
    audioUrl: 'https://cdn.freesound.org/previews/464/464499_9961300-lq.mp3',
    synthPreset: 'instrumental',
  },
  {
    id: 'snd_pinknoise',
    title: 'Velvet Pink Noise for Stage IV Sleep',
    category: 'Sleep Soundscape',
    duration: '6:00',
    durationSeconds: 360,
    description: 'Organic 1/f frequency spectrum that smooths ambient auditory spikes to prevent nocturnal sleep interruptions.',
    audioUrl: 'https://cdn.freesound.org/previews/387/387799_71257-lq.mp3',
    synthPreset: 'pinknoise',
  },
];

type AudioCallback = () => void;
type ProgressCallback = (currentTime: number, duration: number) => void;
type ErrorCallback = (errorMsg: string) => void;

class SoundscapeAudioEngine {
  private audioEl: HTMLAudioElement | null = null;
  private audioCtx: AudioContext | null = null;
  private synthGainNode: GainNode | null = null;
  private synthInterval: any = null;
  private isUsingSynth = false;

  private currentTrack: SoundscapeTrack | null = null;
  private isPlaying = false;
  private volume = 0.8;
  private currentTime = 0;
  private duration = 0;
  private isLoading = false;

  private onPlayCallbacks: AudioCallback[] = [];
  private onPauseCallbacks: AudioCallback[] = [];
  private onStopCallbacks: AudioCallback[] = [];
  private onProgressCallbacks: ProgressCallback[] = [];
  private onErrorCallbacks: ErrorCallback[] = [];

  constructor() {
    // Initialized lazily upon user interaction to satisfy browser autoplay policy
  }

  private initAudioElement() {
    if (!this.audioEl) {
      this.audioEl = new Audio();
      this.audioEl.crossOrigin = 'anonymous';

      this.audioEl.addEventListener('play', () => {
        this.isPlaying = true;
        this.isLoading = false;
        this.notifyPlay();
      });

      this.audioEl.addEventListener('pause', () => {
        this.isPlaying = false;
        this.notifyPause();
      });

      this.audioEl.addEventListener('ended', () => {
        this.stop();
      });

      this.audioEl.addEventListener('timeupdate', () => {
        if (this.audioEl) {
          this.currentTime = this.audioEl.currentTime;
          this.duration = this.audioEl.duration || this.currentTrack?.durationSeconds || 180;
          this.notifyProgress();
        }
      });

      this.audioEl.addEventListener('error', () => {
        // Fall back to Web Audio synthesis if network URL fails
        if (this.currentTrack && this.isPlaying) {
          this.fallbackToSynth(this.currentTrack);
        }
      });
    }
  }

  private initAudioContext(): AudioContext {
    if (!this.audioCtx) {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      this.audioCtx = new AudioContextClass();
    }
    if (this.audioCtx.state === 'suspended') {
      this.audioCtx.resume();
    }
    return this.audioCtx;
  }

  /**
   * High-fidelity Web Audio synthesis for reliable offline & sandbox ambient soundscapes.
   */
  private fallbackToSynth(track: SoundscapeTrack) {
    try {
      this.stopCurrent();
      const ctx = this.initAudioContext();
      this.isUsingSynth = true;
      this.isLoading = false;
      this.isPlaying = true;

      const masterGain = ctx.createGain();
      masterGain.gain.setValueAtTime(this.volume * 0.45, ctx.currentTime);
      masterGain.connect(ctx.destination);
      this.synthGainNode = masterGain;

      const bufferSize = ctx.sampleRate * 2;
      const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const output = noiseBuffer.getChannelData(0);

      // Pink & brown noise spectrum
      let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.99886 * b0 + white * 0.0555179;
        b1 = 0.99332 * b1 + white * 0.0750759;
        b2 = 0.96900 * b2 + white * 0.1538520;
        b3 = 0.86650 * b3 + white * 0.3104856;
        b4 = 0.55000 * b4 + white * 0.5329522;
        b5 = -0.7616 * b5 - white * 0.0168980;
        output[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.08;
        b6 = white * 0.115926;
      }

      if (track.synthPreset === 'rain' || track.synthPreset === 'pinknoise') {
        const whiteNoise = ctx.createBufferSource();
        whiteNoise.buffer = noiseBuffer;
        whiteNoise.loop = true;

        const filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(track.synthPreset === 'rain' ? 1200 : 800, ctx.currentTime);

        whiteNoise.connect(filter);
        filter.connect(masterGain);
        whiteNoise.start();
      } else if (track.synthPreset === 'ocean') {
        // Ocean swells using modulated filtered noise
        const whiteNoise = ctx.createBufferSource();
        whiteNoise.buffer = noiseBuffer;
        whiteNoise.loop = true;

        const filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(500, ctx.currentTime);

        const swellGain = ctx.createGain();
        swellGain.gain.setValueAtTime(0.2, ctx.currentTime);

        // LFO for surf waves (0.12 Hz swell cycle)
        const lfo = ctx.createOscillator();
        lfo.frequency.setValueAtTime(0.12, ctx.currentTime);
        const lfoGain = ctx.createGain();
        lfoGain.gain.setValueAtTime(0.3, ctx.currentTime);
        lfo.connect(lfoGain);
        lfoGain.connect(swellGain.gain);

        whiteNoise.connect(filter);
        filter.connect(swellGain);
        swellGain.connect(masterGain);

        lfo.start();
        whiteNoise.start();
      } else if (track.synthPreset === 'vagus432') {
        // Pure 432 Hz healing tone with gentle harmonic fifth
        const osc1 = ctx.createOscillator();
        osc1.type = 'sine';
        osc1.frequency.setValueAtTime(432, ctx.currentTime);

        const osc2 = ctx.createOscillator();
        osc2.type = 'sine';
        osc2.frequency.setValueAtTime(648, ctx.currentTime); // Perfect fifth harmonic

        const toneGain1 = ctx.createGain();
        toneGain1.gain.setValueAtTime(0.25, ctx.currentTime);
        const toneGain2 = ctx.createGain();
        toneGain2.gain.setValueAtTime(0.12, ctx.currentTime);

        osc1.connect(toneGain1);
        osc2.connect(toneGain2);
        toneGain1.connect(masterGain);
        toneGain2.connect(masterGain);

        osc1.start();
        osc2.start();
      } else {
        // Calming ambient arpeggiation / chord drone
        const frequencies = [261.63, 329.63, 392.00, 523.25]; // C4 Major ambient chord
        frequencies.forEach((freq, idx) => {
          const osc = ctx.createOscillator();
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(freq, ctx.currentTime);

          const g = ctx.createGain();
          g.gain.setValueAtTime(0.08 / (idx + 1), ctx.currentTime);

          osc.connect(g);
          g.connect(masterGain);
          osc.start();
        });
      }

      // Simulated timer for progress bar
      this.duration = track.durationSeconds;
      this.currentTime = 0;
      this.synthInterval = setInterval(() => {
        this.currentTime += 1;
        if (this.currentTime >= this.duration) {
          this.stop();
        } else {
          this.notifyProgress();
        }
      }, 1000);

      this.notifyPlay();
    } catch (e) {
      console.warn('Synth playback initialization:', e);
    }
  }

  public play(track: SoundscapeTrack) {
    this.initAudioElement();
    this.stopCurrent();

    this.currentTrack = track;
    this.duration = track.durationSeconds;
    this.currentTime = 0;
    this.isLoading = true;

    // Try HTMLAudioElement stream first
    if (track.audioUrl && this.audioEl) {
      this.audioEl.src = track.audioUrl;
      this.audioEl.volume = this.volume;

      const playPromise = this.audioEl.play();
      if (playPromise !== undefined) {
        playPromise
          .then(() => {
            this.isLoading = false;
            this.isPlaying = true;
            this.notifyPlay();
          })
          .catch(() => {
            // Autoplay blocked or network error -> activate seamless Web Audio synth
            this.fallbackToSynth(track);
          });
      }
    } else {
      this.fallbackToSynth(track);
    }
  }

  public pause() {
    if (this.isUsingSynth && this.synthGainNode && this.audioCtx) {
      this.synthGainNode.gain.setValueAtTime(0, this.audioCtx.currentTime);
      this.isPlaying = false;
      this.notifyPause();
    } else if (this.audioEl) {
      this.audioEl.pause();
      this.isPlaying = false;
      this.notifyPause();
    }
  }

  public resume() {
    if (this.isUsingSynth && this.synthGainNode && this.audioCtx) {
      this.synthGainNode.gain.setValueAtTime(this.volume * 0.45, this.audioCtx.currentTime);
      this.isPlaying = true;
      this.notifyPlay();
    } else if (this.audioEl && this.currentTrack) {
      this.audioEl.play().catch(() => {
        if (this.currentTrack) this.fallbackToSynth(this.currentTrack);
      });
    }
  }

  public toggle(track?: SoundscapeTrack) {
    if (track && (!this.currentTrack || this.currentTrack.id !== track.id)) {
      this.play(track);
      return;
    }
    if (this.isPlaying) {
      this.pause();
    } else {
      this.resume();
    }
  }

  public stop() {
    this.stopCurrent();
    this.isPlaying = false;
    this.currentTrack = null;
    this.currentTime = 0;
    this.notifyStop();
  }

  private stopCurrent() {
    if (this.audioEl) {
      this.audioEl.pause();
      this.audioEl.currentTime = 0;
      this.audioEl.src = '';
    }
    if (this.synthInterval) {
      clearInterval(this.synthInterval);
      this.synthInterval = null;
    }
    if (this.audioCtx && this.audioCtx.state !== 'closed') {
      try {
        this.audioCtx.close();
      } catch (e) {}
      this.audioCtx = null;
    }
    this.isUsingSynth = false;
  }

  public setVolume(vol: number) {
    this.volume = Math.max(0, Math.min(1, vol));
    if (this.audioEl) {
      this.audioEl.volume = this.volume;
    }
    if (this.synthGainNode && this.audioCtx) {
      this.synthGainNode.gain.setValueAtTime(this.volume * 0.45, this.audioCtx.currentTime);
    }
  }

  public seek(seconds: number) {
    this.currentTime = Math.max(0, Math.min(this.duration, seconds));
    if (!this.isUsingSynth && this.audioEl) {
      this.audioEl.currentTime = this.currentTime;
    }
    this.notifyProgress();
  }

  public getState() {
    return {
      currentTrack: this.currentTrack,
      isPlaying: this.isPlaying,
      volume: this.volume,
      currentTime: this.currentTime,
      duration: this.duration || this.currentTrack?.durationSeconds || 180,
      isLoading: this.isLoading,
    };
  }

  // Listener subscriptions
  public onPlay(cb: AudioCallback) {
    this.onPlayCallbacks.push(cb);
  }
  public onPause(cb: AudioCallback) {
    this.onPauseCallbacks.push(cb);
  }
  public onStop(cb: AudioCallback) {
    this.onStopCallbacks.push(cb);
  }
  public onProgress(cb: ProgressCallback) {
    this.onProgressCallbacks.push(cb);
  }
  public onError(cb: ErrorCallback) {
    this.onErrorCallbacks.push(cb);
  }

  private notifyPlay() {
    this.onPlayCallbacks.forEach(cb => cb());
  }
  private notifyPause() {
    this.onPauseCallbacks.forEach(cb => cb());
  }
  private notifyStop() {
    this.onStopCallbacks.forEach(cb => cb());
  }
  private notifyProgress() {
    this.onProgressCallbacks.forEach(cb => cb(this.currentTime, this.duration));
  }
  private notifyError(msg: string) {
    this.onErrorCallbacks.forEach(cb => cb(msg));
  }
}

export const soundscapeAudioEngine = new SoundscapeAudioEngine();
