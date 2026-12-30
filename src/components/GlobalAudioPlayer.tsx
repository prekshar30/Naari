import React, { useState, useEffect } from 'react';
import { useNaari } from '../context/NaariContext';
import { soundscapeAudioEngine, SoundscapeTrack } from '../services/audioService';
import {
  Play,
  Pause,
  Square,
  Volume2,
  VolumeX,
  Volume1,
  X,
  Sparkles,
  Music,
  Moon
} from 'lucide-react';

export const GlobalAudioPlayer: React.FC = () => {
  const { currentSoundscape, isSoundscapePlaying, toggleSoundscape, stopSoundscape } = useNaari();
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(180);
  const [volume, setVolume] = useState(0.8);
  const [isMuted, setIsMuted] = useState(false);
  const [prevVolume, setPrevVolume] = useState(0.8);

  useEffect(() => {
    const handleProgress = (curr: number, dur: number) => {
      setProgress(curr);
      if (dur > 0) setDuration(dur);
    };

    soundscapeAudioEngine.onProgress(handleProgress);
  }, []);

  if (!currentSoundscape) {
    return null;
  }

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = Math.floor(secs % 60);
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  const handleVolumeChange = (newVol: number) => {
    setVolume(newVol);
    setIsMuted(newVol === 0);
    soundscapeAudioEngine.setVolume(newVol);
  };

  const toggleMute = () => {
    if (isMuted) {
      handleVolumeChange(prevVolume || 0.8);
    } else {
      setPrevVolume(volume);
      handleVolumeChange(0);
    }
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const targetTime = Number(e.target.value);
    setProgress(targetTime);
    soundscapeAudioEngine.seek(targetTime);
  };

  return (
    <div className="fixed bottom-6 left-6 z-40 max-w-md w-[calc(100vw-3rem)] sm:w-96 select-none animate-in fade-in slide-in-from-bottom-4 duration-300">
      <div className="p-4 rounded-3xl glass-card bg-white/90 backdrop-blur-2xl border border-white/90 shadow-[0_16px_40px_rgba(168,85,247,0.18)] space-y-3">
        {/* Top Info Bar */}
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-indigo-600 via-purple-600 to-pink-500 text-white flex items-center justify-center shrink-0 shadow-md relative overflow-hidden">
              {isSoundscapePlaying ? (
                <div className="flex items-end gap-0.5 h-4">
                  <span className="w-1 bg-white animate-bounce rounded-full" style={{ height: '14px', animationDuration: '600ms' }} />
                  <span className="w-1 bg-white animate-bounce rounded-full" style={{ height: '8px', animationDuration: '400ms' }} />
                  <span className="w-1 bg-white animate-bounce rounded-full" style={{ height: '16px', animationDuration: '700ms' }} />
                </div>
              ) : (
                <Music className="w-5 h-5" />
              )}
            </div>

            <div className="min-w-0">
              <span className="text-[10px] font-black text-purple-700 uppercase tracking-widest block truncate">
                {currentSoundscape.category}
              </span>
              <h4 className="text-xs font-black text-slate-900 truncate">
                {currentSoundscape.title}
              </h4>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {/* Play/Pause */}
            <button
              onClick={() => toggleSoundscape()}
              className="w-9 h-9 rounded-xl bg-purple-600 hover:bg-purple-700 text-white flex items-center justify-center shadow-soft transition-transform active:scale-95"
              title={isSoundscapePlaying ? 'Pause' : 'Play'}
            >
              {isSoundscapePlaying ? (
                <Pause className="w-4 h-4 fill-white" />
              ) : (
                <Play className="w-4 h-4 ml-0.5 fill-white" />
              )}
            </button>

            {/* Stop */}
            <button
              onClick={() => stopSoundscape()}
              className="w-8 h-8 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center transition"
              title="Stop"
            >
              <Square className="w-3.5 h-3.5 fill-current" />
            </button>

            {/* Close */}
            <button
              onClick={() => stopSoundscape()}
              className="w-8 h-8 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-100 flex items-center justify-center transition"
              title="Close player"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Progress Bar & Timing */}
        <div className="space-y-1">
          <input
            type="range"
            min={0}
            max={duration || 180}
            value={progress}
            onChange={handleSeek}
            className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-purple-600 focus:outline-none"
          />
          <div className="flex justify-between items-center text-[10px] font-mono text-slate-400 font-bold">
            <span>{formatTime(progress)}</span>
            <span>{formatTime(duration)}</span>
          </div>
        </div>

        {/* Volume Control */}
        <div className="flex items-center gap-2 pt-1 border-t border-purple-50">
          <button
            onClick={toggleMute}
            className="text-slate-400 hover:text-purple-700 transition"
            title={isMuted ? 'Unmute' : 'Mute'}
          >
            {isMuted ? (
              <VolumeX className="w-4 h-4 text-rose-500" />
            ) : volume < 0.5 ? (
              <Volume1 className="w-4 h-4" />
            ) : (
              <Volume2 className="w-4 h-4" />
            )}
          </button>
          <input
            type="range"
            min={0}
            max={1}
            step={0.05}
            value={isMuted ? 0 : volume}
            onChange={e => handleVolumeChange(Number(e.target.value))}
            className="w-24 h-1 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-purple-600"
          />
          <span className="text-[10px] text-slate-400 font-medium ml-auto">
            {isSoundscapePlaying ? 'Playing Ambient Sound' : 'Paused'}
          </span>
        </div>
      </div>
    </div>
  );
};
