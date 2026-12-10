import React, { useEffect, useMemo, useState } from 'react';
import { Clapperboard, Pause, Play, RotateCcw, Save, Square, X } from 'lucide-react';
import { CinematicSequence } from '../engine/cinematicStudio';

interface CinematicStudioProps {
  isOpen: boolean;
  sequence: CinematicSequence;
  onClose: () => void;
  onApplyKeyframe: (position: [number, number, number], target: [number, number, number], fieldOfView: number) => void;
  onCaptureFrame: () => string | null;
  onRestoreCamera: () => void;
}

export const CinematicStudio: React.FC<CinematicStudioProps> = ({
  isOpen,
  sequence,
  onClose,
  onApplyKeyframe,
  onCaptureFrame,
  onRestoreCamera,
}) => {
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const [capturedFrames, setCapturedFrames] = useState<number[]>([]);

  useEffect(() => {
    if (!playing) return;
    const timer = window.setInterval(() => {
      setTime((current) => {
        const next = Math.min(sequence.durationSeconds, current + 0.1);
        if (next >= sequence.durationSeconds) setPlaying(false);
        return next;
      });
    }, 100);
    return () => window.clearInterval(timer);
  }, [playing, sequence.durationSeconds]);

  useEffect(() => {
    const active = [...sequence.keyframes]
      .reverse()
      .find((keyframe) => keyframe.timeSeconds <= time);
    if (active) {
      onApplyKeyframe(active.position, active.target, active.fieldOfView);
    }
  }, [time, sequence.keyframes, onApplyKeyframe]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
      if (event.code === 'Space') {
        event.preventDefault();
        setPlaying((value) => !value);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  const progress = useMemo(
    () => Math.max(0, Math.min(100, (time / sequence.durationSeconds) * 100)),
    [time, sequence.durationSeconds]
  );

  if (!isOpen) return null;

  const captureFrame = () => {
    const frame = onCaptureFrame();
    if (!frame) return;
    const a = document.createElement('a');
    a.href = frame;
    a.download = `${sequence.id}-frame-${String(Math.round(time * 30)).padStart(5, '0')}.png`;
    a.click();
    setCapturedFrames((frames) => [...frames, Math.round(time * 30)]);
  };

  const stopAndRestore = () => {
    setPlaying(false);
    setTime(0);
    onRestoreCamera();
  };

  return (
    <div className="fixed inset-0 z-[70] flex items-end justify-center p-4 pointer-events-none">
      <section
        role="dialog"
        aria-modal="true"
        aria-label={`${sequence.id} cinematic timeline`}
        className="pointer-events-auto w-full max-w-[760px] rounded-2xl studio-panel-strong border border-amber-400/50 shadow-2xl p-4 text-emerald-50"
      >
        <header className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Clapperboard className="w-5 h-5 text-amber-300" />
            <div>
              <div className="text-[10px] uppercase tracking-[0.18em] text-amber-300">Creator Cinematic Studio</div>
              <h2 className="font-display text-sm font-bold text-white">{sequence.id} · {sequence.title}</h2>
            </div>
          </div>
          <button type="button" onClick={stopAndRestore} aria-label="Close cinematic studio" className="p-1.5 rounded-lg hover:bg-emerald-950 text-emerald-200">
            <X className="w-4 h-4" />
          </button>
        </header>

        <div className="mt-3">
          <div className="h-2 rounded-full bg-[#061710] border border-emerald-400/20 overflow-hidden">
            <div className="h-full bg-amber-400 transition-[width] duration-100" style={{ width: `${progress}%` }} />
          </div>
          <input
            type="range"
            min={0}
            max={sequence.durationSeconds}
            step={0.1}
            value={time}
            onChange={(event) => setTime(Number(event.target.value))}
            aria-label="Cinematic timeline position"
            className="w-full mt-2 accent-amber-400"
          />
          <div className="flex items-center justify-between text-[10px] font-mono-data text-emerald-200/75">
            <span>{time.toFixed(1)}s</span>
            <span>{sequence.durationSeconds.toFixed(1)}s · 1920×1080 · 30 FPS</span>
          </div>
        </div>

        <div className="mt-3 grid grid-cols-1 md:grid-cols-2 gap-2">
          {sequence.keyframes.map((keyframe) => (
            <button
              key={`${keyframe.timeSeconds}-${keyframe.shot}`}
              type="button"
              onClick={() => setTime(keyframe.timeSeconds)}
              className="text-left rounded-xl border border-emerald-400/20 bg-[#041610]/90 px-3 py-2 text-xs"
            >
              <span className="text-amber-200 font-mono-data">{keyframe.timeSeconds.toFixed(1)}s</span>
              <span className="ml-2 text-white">{keyframe.shot}</span>
            </button>
          ))}
        </div>

        <footer className="mt-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex gap-2">
            <button type="button" onClick={() => setPlaying((value) => !value)} className="px-3 py-2 rounded-lg leeway-gold-btn text-xs font-bold">
              {playing ? <Pause className="w-4 h-4 inline mr-1" /> : <Play className="w-4 h-4 inline mr-1" />}
              {playing ? 'Pause' : 'Play'}
            </button>
            <button type="button" onClick={stopAndRestore} className="px-3 py-2 rounded-lg studio-surface border border-emerald-400/30 text-xs">
              <Square className="w-4 h-4 inline mr-1" />Stop
            </button>
          </div>
          <div className="flex gap-2">
            <button type="button" onClick={captureFrame} className="px-3 py-2 rounded-lg studio-surface border border-sky-400/30 text-xs">
              <Save className="w-4 h-4 inline mr-1" />Capture Frame
            </button>
            <button type="button" onClick={() => setCapturedFrames([])} className="px-3 py-2 rounded-lg studio-surface border border-emerald-400/30 text-xs">
              <RotateCcw className="w-4 h-4 inline mr-1" />Reset
            </button>
          </div>
        </footer>

        <div className="mt-2 text-[10px] text-emerald-200/70">
          Voice: {sequence.voiceStatus} · Export: {sequence.exportStatus} · Captured: {capturedFrames.length}
        </div>
      </section>
    </div>
  );
};
