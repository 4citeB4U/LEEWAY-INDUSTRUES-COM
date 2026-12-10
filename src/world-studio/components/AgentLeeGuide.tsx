import React, { useCallback, useEffect, useState } from 'react';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  RotateCcw,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';

interface AgentLeeGuideProps {
  isOpen: boolean;
  worldName: string;
  onClose: () => void;
  onFocusOverview: () => void;
  onFocusCpu: () => void;
  onFocusAgentLee: () => void;
  onEnterWorld: (worldId: string) => void;
  onOpenCreatorStudio: () => void;
  onOpenReferenceAtlas: () => void;
}

interface TourStep {
  title: string;
  subtitle: string;
  narration: string;
  cameraCue: 'overview' | 'cpu' | 'agent_lee';
  actionLabel: string;
  actionType: 'cpu' | 'ide' | 'studio' | 'atlas';
}

const TOUR_STEPS: TourStep[] = [
  {
    title: 'MEET AGENT LEE',
    subtitle: 'Sovereign Motherboard · Step 1 of 4',
    narration:
      'Welcome to LeeWay Industries — a World in Worlds. I am Agent Lee, your digital light guide. Behind me sits the central LeeWay CPU surrounded by sixteen socketed Sovereign Worlds.',
    cameraCue: 'agent_lee',
    actionLabel: 'Inspect CPU Core',
    actionType: 'cpu',
  },
  {
    title: '16 NESTED WORLDS',
    subtitle: 'World-Within-Worlds Architecture · Step 2 of 4',
    narration:
      'Click any glowing dome or floating portal sign to travel straight inside IDE World, Model Hub, Content Foundry, Employment Center, Watch-Win-Sale, or the Continuum Tree of Light.',
    cameraCue: 'overview',
    actionLabel: 'Enter IDE World',
    actionType: 'ide',
  },
  {
    title: 'CREATOR STUDIO & 18 MATERIALS',
    subtitle: 'Live 3D Authoring · Step 3 of 4',
    narration:
      'Switch into Creator Studio to place any of 38 production PBR assets, apply 18 realistic architectural finishes, reconstruct images into 3D, or export SHA-256 verified GLB files.',
    cameraCue: 'cpu',
    actionLabel: 'Open Creator Studio',
    actionType: 'studio',
  },
  {
    title: 'APPROVED REFERENCE ATLAS',
    subtitle: 'Visual Alignment & Walking · Step 4 of 4',
    narration:
      'Use WASD or arrow keys anytime to walk at street level, or open the Reference Atlas to compare every approved LeeWay artwork side-by-side with its live 3D world.',
    cameraCue: 'overview',
    actionLabel: 'Open Reference Atlas',
    actionType: 'atlas',
  },
];

export const AgentLeeGuide: React.FC<AgentLeeGuideProps> = ({
  isOpen,
  worldName,
  onClose,
  onFocusOverview,
  onFocusCpu,
  onFocusAgentLee,
  onEnterWorld,
  onOpenCreatorStudio,
  onOpenReferenceAtlas,
}) => {
  const [stepIdx, setStepIdx] = useState(0);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isMuted, setIsMuted] = useState(false);

  const step = TOUR_STEPS[stepIdx];

  const stopSpeech = useCallback(() => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setIsSpeaking(false);
  }, []);

  const speakStep = useCallback(
    (index: number) => {
      stopSpeech();
      if (isMuted) return;
      if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
      const target = TOUR_STEPS[index];
      if (!target) return;

      const utter = new SpeechSynthesisUtterance(target.narration);
      utter.rate = 0.98;
      utter.pitch = 0.96;
      utter.onstart = () => setIsSpeaking(true);
      utter.onend = () => setIsSpeaking(false);
      utter.onerror = () => setIsSpeaking(false);
      window.speechSynthesis.speak(utter);
    },
    [isMuted, stopSpeech]
  );

  useEffect(() => {
    if (!isOpen) stopSpeech();
    return () => stopSpeech();
  }, [isOpen, stopSpeech]);

  const goToStep = (nextIdx: number, autoSpeak = false) => {
    const clamped = Math.max(0, Math.min(TOUR_STEPS.length - 1, nextIdx));
    setStepIdx(clamped);
    const cue = TOUR_STEPS[clamped].cameraCue;
    if (cue === 'cpu') onFocusCpu();
    else if (cue === 'agent_lee') onFocusAgentLee();
    else onFocusOverview();

    if (autoSpeak && !isMuted) {
      speakStep(clamped);
    } else {
      stopSpeech();
    }
  };

  const handleTogglePlay = () => {
    if (isSpeaking) {
      stopSpeech();
    } else {
      if (isMuted) setIsMuted(false);
      const cue = step.cameraCue;
      if (cue === 'cpu') onFocusCpu();
      else if (cue === 'agent_lee') onFocusAgentLee();
      else onFocusOverview();
      speakStep(stepIdx);
    }
  };

  const runAction = () => {
    stopSpeech();
    if (step.actionType === 'cpu') onFocusCpu();
    else if (step.actionType === 'ide') onEnterWorld('ide-world');
    else if (step.actionType === 'studio') onOpenCreatorStudio();
    else onOpenReferenceAtlas();
  };

  if (!isOpen) return null;

  return (
    <div
      role="region"
      aria-label="Meet Agent Lee Guided Tour"
      className="pointer-events-auto w-[312px] max-w-[88vw] studio-panel-strong border border-amber-400/45 rounded-xl p-3.5 text-emerald-50 shadow-[0_14px_40px_rgba(0,0,0,0.65)]"
    >
      {/* Header Row with Hollow Digital Light Being Emblem */}
      <div className="flex items-start justify-between gap-2.5">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-10 h-10 rounded-lg bg-[#051813] border border-emerald-400/50 flex items-center justify-center shrink-0 relative overflow-hidden">
            <svg viewBox="0 0 36 36" className="w-7 h-7" aria-hidden="true">
              <defs>
                <linearGradient id="leeGrad" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#34d399" />
                  <stop offset="100%" stopColor="#f5c352" />
                </linearGradient>
              </defs>
              <circle cx="18" cy="10" r="4.3" fill="none" stroke="url(#leeGrad)" strokeWidth="1.7" />
              <path
                d="M9.5 29 C11 20.5 13.5 17 18 17 C22.5 17 25 20.5 26.5 29"
                fill="none"
                stroke="url(#leeGrad)"
                strokeWidth="1.7"
              />
              <path
                d="M12.5 28 C14 21.5 16 19.5 18 19.5 C20 19.5 22 21.5 23.5 28"
                fill="none"
                stroke="#f5c352"
                strokeWidth="1.1"
                strokeDasharray="2 1.5"
              />
              <ellipse cx="18" cy="30.5" rx="9" ry="2.1" fill="none" stroke="#10b981" strokeWidth="1.1" />
            </svg>
          </div>
          <div className="min-w-0">
            <div className="font-display text-xs font-bold tracking-[0.12em] text-amber-300 uppercase truncate">
              {step.title}
            </div>
            <div className="text-[10px] text-emerald-300/80 truncate">
              {worldName} · {step.subtitle}
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            stopSpeech();
            onClose();
          }}
          title="Skip & Close Guide"
          className="p-1 rounded text-emerald-300/70 hover:text-white hover:bg-emerald-950/80"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Synchronized Caption Body */}
      <p className="text-[11.5px] text-emerald-50/90 leading-relaxed mt-2.5">
        {step.narration}
      </p>

      {/* Progress Bars */}
      <div className="flex gap-1 mt-2.5">
        {TOUR_STEPS.map((_, idx) => (
          <button
            key={idx}
            type="button"
            onClick={() => goToStep(idx, isSpeaking)}
            aria-label={`Tour step ${idx + 1}`}
            className={`h-1 flex-1 rounded-full transition-colors ${
              idx === stepIdx
                ? 'bg-amber-400'
                : idx < stepIdx
                  ? 'bg-emerald-500/70'
                  : 'bg-emerald-900/80'
            }`}
          />
        ))}
      </div>

      {/* Audio + Navigation + CTA Row */}
      <div className="flex items-center justify-between gap-1.5 mt-3 pt-2.5 border-t border-emerald-500/20">
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={handleTogglePlay}
            title={isSpeaking ? 'Pause Narration' : 'Play Voice Tour'}
            className={`p-1.5 rounded border transition-colors ${
              isSpeaking
                ? 'bg-amber-400/20 border-amber-400/60 text-amber-300'
                : 'studio-surface text-emerald-200 hover:text-white'
            }`}
          >
            {isSpeaking ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
          </button>

          <button
            type="button"
            onClick={() => {
              const nextMuted = !isMuted;
              setIsMuted(nextMuted);
              if (nextMuted) stopSpeech();
            }}
            title={isMuted ? 'Unmute Voice' : 'Mute Voice'}
            className="p-1.5 rounded studio-surface border text-emerald-200 hover:text-white"
          >
            {isMuted ? <VolumeX className="w-3.5 h-3.5 text-amber-400" /> : <Volume2 className="w-3.5 h-3.5" />}
          </button>

          <button
            type="button"
            onClick={() => goToStep(0, !isMuted)}
            title="Replay Tour"
            className="p-1.5 rounded studio-surface border text-emerald-200 hover:text-white"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            disabled={stepIdx === 0}
            onClick={() => goToStep(stepIdx - 1, isSpeaking)}
            aria-label="Previous step"
            className="p-1.5 rounded studio-surface border text-emerald-200 hover:text-white disabled:opacity-35"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            disabled={stepIdx === TOUR_STEPS.length - 1}
            onClick={() => goToStep(stepIdx + 1, isSpeaking)}
            aria-label="Next step"
            className="p-1.5 rounded studio-surface border text-emerald-200 hover:text-white disabled:opacity-35"
          >
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <button
          type="button"
          onClick={runAction}
          className="flex items-center gap-1 px-2.5 py-1.5 rounded-md text-[11px] font-bold leeway-gold-btn whitespace-nowrap"
        >
          <span>{step.actionLabel}</span>
          <ArrowRight className="w-3 h-3" />
        </button>
      </div>
    </div>
  );
};
