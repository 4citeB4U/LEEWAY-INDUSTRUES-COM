import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';

interface AgentLeeHologramProps {
  visible: boolean;
  worldName: string;
  voiceEnabled?: boolean;
  micGranted?: boolean;
  onboardingStage?: {
    label: string;
    body: string;
    stepNumber: number;
    totalSteps: number;
  } | null;
  onDismiss: () => void;
  onFocusOverview: () => void;
  onFocusCpu: () => void;
  onFocusAgentLee: () => void;
  onEnterWorld: (worldId: string) => void;
  onOpenReferenceAtlas: () => void;
  onToggleVoiceEnabled?: (next: boolean) => void;
}

interface TourStep {
  label: string;
  body: string;
  cameraCue: 'overview' | 'cpu' | 'agent_lee';
  actionLabel: string;
  actionType: 'overview' | 'ide' | 'atlas';
}

const TOUR_STEPS: TourStep[] = [
  {
    label: 'MEET AGENT LEE',
    body: "Your non-human guide to exploring LeeWay's public worlds. Creator tools are reserved for the Creator Master Tablet and provisioned private worlds.",
    cameraCue: 'overview',
    actionLabel: 'Enter Motherboard',
    actionType: 'overview',
  },
  {
    label: '24 SOVEREIGN WORLDS',
    body: 'Click any glowing world portal around the central processor — or any outer-space Orbital Sphere World — to step straight inside.',
    cameraCue: 'cpu',
    actionLabel: 'Enter IDE World',
    actionType: 'ide',
  },
  {
    label: 'PUBLIC EXPLORATION',
    body: 'This public website is for exploring LeeWay worlds. Creator Studio is reserved for the Creator Master Tablet and provisioned private worlds; public visitors cannot edit this shared experience.',
    cameraCue: 'overview',
    actionLabel: 'Explore the Motherboard',
    actionType: 'overview',
  },
  {
    label: 'REFERENCE ATLAS & WALK MODE',
    body: 'Compare all approved LeeWay artwork side-by-side with live 3D worlds in the Reference Atlas, or use WASD keys to walk at eye level.',
    cameraCue: 'overview',
    actionLabel: 'Reference Atlas',
    actionType: 'atlas',
  },
];

/**
 * Iconic bottom-left luminous hollow faceless Digital Light Being silhouette of Agent Lee
 * with outstretched welcoming hand, golden-emerald energy filaments, sparkling particles,
 * and the sleek "MEET AGENT LEE" card directly matching image_6af13174.png.
 */
export const AgentLeeHologram: React.FC<AgentLeeHologramProps> = ({
  visible,
  worldName,
  voiceEnabled = true,
  micGranted = false,
  onboardingStage = null,
  onDismiss,
  onFocusOverview,
  onFocusCpu,
  onFocusAgentLee,
  onEnterWorld,
  onOpenReferenceAtlas,
  onToggleVoiceEnabled,
}) => {
  const [stepIdx, setStepIdx] = useState(0);
  const [expanded, setExpanded] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [localMuted, setLocalMuted] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const isMuted = localMuted || !voiceEnabled;
  const step = TOUR_STEPS[stepIdx];
  const displayLabel = onboardingStage ? onboardingStage.label : step.label;
  const displayBody = onboardingStage ? onboardingStage.body : step.body;

  const stopSpeech = useCallback(() => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setIsSpeaking(false);
  }, []);

  const speakText = useCallback(
    (text: string) => {
      stopSpeech();
      if (isMuted) return;
      if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
      const utter = new SpeechSynthesisUtterance(text);
      utter.rate = 0.98;
      utter.pitch = 0.96;
      utter.onstart = () => setIsSpeaking(true);
      utter.onend = () => setIsSpeaking(false);
      utter.onerror = () => setIsSpeaking(false);
      window.speechSynthesis.speak(utter);
    },
    [isMuted, stopSpeech]
  );

  const speakStep = useCallback(
    (index: number) => {
      const target = TOUR_STEPS[index];
      if (!target) return;
      speakText(target.body);
    },
    [speakText]
  );

  useEffect(() => {
    if (!visible || isMuted) stopSpeech();
    return () => stopSpeech();
  }, [visible, isMuted, stopSpeech]);

  // Animated luminous golden-emerald filament & stardust particle canvas overlay over the Agent Lee bust
  useEffect(() => {
    if (!visible) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = 440;
    const H = 360;
    canvas.width = W;
    canvas.height = H;

    interface Spark {
      x: number;
      y: number;
      vx: number;
      vy: number;
      size: number;
      gold: boolean;
      phase: number;
    }

    const sparks: Spark[] = [];
    // Concentrate particles along Agent Lee's head, torso, outstretched arm, and sweeping bottom light trail
    for (let i = 0; i < 64; i++) {
      const zone = i % 3;
      const x =
        zone === 0
          ? 70 + Math.random() * 115
          : zone === 1
            ? 140 + Math.random() * 145
            : 20 + Math.random() * 400;
      const y =
        zone === 0
          ? 55 + Math.random() * 270
          : zone === 1
            ? 195 + Math.random() * 90
            : 280 + Math.random() * 70;
      sparks.push({
        x,
        y,
        vx: 0.14 + Math.random() * 0.32,
        vy: -0.25 + (Math.random() - 0.5) * 0.2,
        size: 0.9 + Math.random() * 2.1,
        gold: Math.random() > 0.36,
        phase: Math.random() * Math.PI * 2,
      });
    }

    let raf = 0;
    let t = 0;
    const draw = () => {
      t += 0.025;
      ctx.clearRect(0, 0, W, H);

      // Sweeping golden-emerald energy ribbons arcing from Agent Lee's torso across the lower foreground
      for (let r = 0; r < 3; r++) {
        ctx.beginPath();
        const yOff = 295 + r * 14;
        ctx.moveTo(0, yOff + Math.sin(t + r) * 8);
        ctx.bezierCurveTo(
          115,
          yOff - 28 + Math.cos(t * 0.8 + r) * 10,
          255,
          yOff + 18 + Math.sin(t * 0.9 + r) * 8,
          W,
          yOff - 10
        );
        const grad = ctx.createLinearGradient(0, yOff, W, yOff);
        grad.addColorStop(0, 'rgba(52, 211, 153, 0)');
        grad.addColorStop(0.28, r === 1 ? 'rgba(251, 191, 36, 0.58)' : 'rgba(52, 211, 153, 0.44)');
        grad.addColorStop(0.65, 'rgba(245, 195, 82, 0.36)');
        grad.addColorStop(1, 'rgba(52, 211, 153, 0)');
        ctx.strokeStyle = grad;
        ctx.lineWidth = r === 1 ? 2.2 : 1.3;
        ctx.stroke();
      }

      // Luminous drifting stardust sparks
      for (const s of sparks) {
        s.x += s.vx;
        s.y += s.vy * 0.55;
        if (s.x > W + 8) s.x = 30 + Math.random() * 140;
        if (s.y < 35) s.y = 335;
        const alpha = 0.25 + 0.65 * (0.5 + 0.5 * Math.sin(t * 2.2 + s.phase));
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
        ctx.fillStyle = s.gold
          ? `rgba(253, 224, 115, ${alpha.toFixed(2)})`
          : `rgba(110, 231, 183, ${alpha.toFixed(2)})`;
        ctx.fill();
      }

      raf = requestAnimationFrame(draw);
    };

    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, [visible]);

  const goToStep = (nextIdx: number, autoSpeak = false) => {
    const clamped = Math.max(0, Math.min(TOUR_STEPS.length - 1, nextIdx));
    setStepIdx(clamped);
    const cue = TOUR_STEPS[clamped].cameraCue;
    if (cue === 'cpu') onFocusCpu();
    else if (cue === 'agent_lee') onFocusAgentLee();
    else onFocusOverview();
    if (autoSpeak && !isMuted) speakStep(clamped);
    else stopSpeech();
  };

  const handleTogglePlay = () => {
    if (!onboardingStage) setExpanded(true);
    if (isSpeaking) {
      stopSpeech();
    } else {
      if (localMuted) setLocalMuted(false);
      if (!voiceEnabled && onToggleVoiceEnabled) onToggleVoiceEnabled(true);
      if (onboardingStage) {
        speakText(onboardingStage.body);
      } else {
        speakStep(stepIdx);
      }
    }
  };

  const runAction = () => {
    stopSpeech();
    if (step.actionType === 'ide') onEnterWorld('ide-world');
    else if (step.actionType === 'atlas') onOpenReferenceAtlas();
    else if (step.actionType === 'overview') onFocusOverview();
    else onFocusCpu();
  };

  if (!visible) return null;

  return (
    <div className="pointer-events-none relative flex items-end select-none">
      {/* HOLLOW, FACELESS LUMINOUS EMERALD-GOLD AGENT LEE SILHOUETTE (Exact pose from image_6af13174.png) */}
      <div
        className="pointer-events-none relative w-[250px] sm:w-[300px] h-[270px] sm:h-[318px] -ml-10 sm:-ml-6 -mb-4 shrink-0"
        aria-hidden="true"
      >
        {/* Soft radiant emerald & gold aura behind Agent Lee */}
        <div
          className="absolute inset-0 rounded-full opacity-65"
          style={{
            background:
              'radial-gradient(circle at 40% 56%, rgba(16,185,129,0.28) 0%, rgba(245,195,82,0.16) 36%, rgba(3,10,8,0) 72%)',
          }}
        />

        {/* Sculptural Hollow Luminous Digital Light Being SVG (Head, Shoulders, Welcoming Extended Hand & Energy Filaments) */}
        <svg
          viewBox="0 0 360 360"
          className="absolute inset-0 w-full h-full drop-shadow-[0_0_18px_rgba(52,211,153,0.45)]"
        >
          <defs>
            <linearGradient id="leeRimGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#a7f3d0" />
              <stop offset="42%" stopColor="#34d399" />
              <stop offset="72%" stopColor="#fde68a" />
              <stop offset="100%" stopColor="#f59e0b" />
            </linearGradient>
            <linearGradient id="leeHollowFill" x1="25%" y1="5%" x2="75%" y2="95%">
              <stop offset="0%" stopColor="#10b981" stopOpacity="0.22" />
              <stop offset="48%" stopColor="#064e3b" stopOpacity="0.16" />
              <stop offset="82%" stopColor="#f59e0b" stopOpacity="0.24" />
              <stop offset="100%" stopColor="#04100d" stopOpacity="0.05" />
            </linearGradient>
            <linearGradient id="leeGoldVein" x1="0%" y1="100%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#f59e0b" stopOpacity="0.95" />
              <stop offset="50%" stopColor="#fef08a" stopOpacity="0.98" />
              <stop offset="100%" stopColor="#34d399" stopOpacity="0.85" />
            </linearGradient>
            <radialGradient id="leePalmGlow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#fef9c3" stopOpacity="0.95" />
              <stop offset="45%" stopColor="#fbbf24" stopOpacity="0.45" />
              <stop offset="100%" stopColor="#10b981" stopOpacity="0" />
            </radialGradient>
            <filter id="leeSoftGlow" x="-25%" y="-25%" width="150%" height="150%">
              <feGaussianBlur stdDeviation="3.2" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* Outer Translucent Hollow Silhouette — Head, Graceful Neck, Shoulders, Torso & Outstretched Welcoming Arm/Hand */}
          <path
            d="M 118 42
               C 146 40, 166 64, 167 94
               C 168 111, 165 123, 162 134
               C 159 146, 152 154, 146 157
               C 145 166, 149 175, 160 183
               C 178 194, 198 205, 214 222
               C 232 238, 250 237, 274 222
               C 288 213, 304 205, 317 203
               C 324 202, 326 207, 319 212
               C 311 217, 304 221, 316 218
               C 329 214, 342 214, 344 219
               C 345 224, 332 227, 319 229
               C 332 229, 341 232, 339 237
               C 337 241, 322 241, 308 240
               C 316 244, 322 248, 317 252
               C 311 255, 296 250, 282 248
               C 256 259, 232 272, 206 270
               C 192 269, 181 262, 174 254
               C 177 288, 184 326, 192 358
               L 54 358
               C 59 314, 64 268, 66 238
               C 68 204, 80 184, 98 173
               C 107 167, 110 158, 108 148
               C 96 138, 88 122, 87 100
               C 86 68, 97 44, 118 42 Z"
            fill="url(#leeHollowFill)"
            stroke="url(#leeRimGrad)"
            strokeWidth="2.3"
            filter="url(#leeSoftGlow)"
          />

          {/* Secondary Inner Fresnel Contour (Creates true hollow volumetric depth) */}
          <path
            d="M 122 50
               C 144 49, 159 69, 160 95
               C 161 114, 156 132, 146 146
               C 134 152, 114 146, 102 132
               C 95 120, 94 102, 95 85
               C 97 64, 106 51, 122 50 Z"
            fill="none"
            stroke="#a7f3d0"
            strokeOpacity="0.45"
            strokeWidth="1.2"
          />

          {/* Subtle Faceless Contoured Cranial Grid / Light Meridians (Zero facial features — strictly hollow light being!) */}
          <path
            d="M 118 44 C 134 62, 142 92, 136 148 M 102 68 C 122 72, 146 72, 163 78 M 92 98 C 118 104, 146 105, 165 104 M 96 125 C 120 132, 142 132, 160 128"
            fill="none"
            stroke="#6ee7b7"
            strokeOpacity="0.32"
            strokeWidth="1"
          />

          {/* Glowing Golden-Amber Internal Energy Veins & Neural Light Filaments flowing from torso into outstretched palm */}
          <g filter="url(#leeSoftGlow)">
            <path
              d="M 78 355 C 90 296, 110 250, 124 202 C 132 176, 128 158, 132 142"
              fill="none"
              stroke="url(#leeGoldVein)"
              strokeWidth="2.2"
            />
            <path
              d="M 102 355 C 118 300, 142 254, 160 222 C 185 236, 218 256, 258 242 C 280 234, 298 225, 314 220"
              fill="none"
              stroke="url(#leeGoldVein)"
              strokeWidth="2.4"
            />
            <path
              d="M 136 355 C 144 306, 146 268, 158 232 C 170 212, 188 228, 214 246 C 242 260, 272 246, 304 234"
              fill="none"
              stroke="#fde68a"
              strokeOpacity="0.82"
              strokeWidth="1.5"
            />
            <path
              d="M 68 352 C 74 282, 84 224, 108 188 C 126 176, 154 188, 180 208 C 204 228, 238 248, 278 230"
              fill="none"
              stroke="#34d399"
              strokeOpacity="0.88"
              strokeWidth="1.6"
            />
            <path
              d="M 116 176 C 128 214, 152 248, 174 354"
              fill="none"
              stroke="#fbbf24"
              strokeOpacity="0.65"
              strokeWidth="1.4"
            />
          </g>

          {/* Radiant Golden Light Spark Nodes along Spine, Clavicle & Palm */}
          <circle cx="132" cy="186" r="4.5" fill="url(#leePalmGlow)" />
          <circle cx="154" cy="218" r="6" fill="url(#leePalmGlow)" />
          <circle cx="122" cy="264" r="7" fill="url(#leePalmGlow)" />
          <circle cx="298" cy="224" r="18" fill="url(#leePalmGlow)" />
          <circle cx="304" cy="222" r="3" fill="#fef9c3" />
        </svg>

        {/* Live Animated Stardust & Sweeping Light Trails Canvas */}
        <canvas
          ref={canvasRef}
          className="pointer-events-none absolute -left-4 -bottom-4 w-[390px] h-[320px]"
        />
      </div>

      {/* SLEEK "MEET AGENT LEE" CARD BESIDE AGENT LEE'S EXTENDED HAND (Exact match to image_6af13174.png) */}
      <div
        role="region"
        aria-label="Meet Agent Lee Guide"
        className="pointer-events-auto -ml-20 sm:-ml-16 mb-1.5 w-[274px] sm:w-[292px] rounded-2xl leeway-glass-card border border-emerald-300/30 px-4 py-3 text-emerald-50 shadow-[0_14px_38px_rgba(0,0,0,0.55)] relative z-10"
      >
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => setExpanded((e) => !e)}
            className="flex items-center gap-2 text-left group"
          >
            {/* Gold Audio Waveform Icon (Matches image_6af13174.png) */}
            <svg viewBox="0 0 24 18" className="w-4 h-3.5 shrink-0" aria-hidden="true">
              <rect x="1" y="7" width="2" height="4" rx="1" fill="#f5c352" />
              <rect x="5" y="4" width="2" height="10" rx="1" fill="#f5c352" />
              <rect x="9" y="1" width="2" height="16" rx="1" fill="#fde68a" />
              <rect x="13" y="4" width="2" height="10" rx="1" fill="#f5c352" />
              <rect x="17" y="6" width="2" height="6" rx="1" fill="#34d399" />
              <rect x="21" y="8" width="2" height="2" rx="1" fill="#34d399" />
            </svg>
            <span className="font-display text-[11px] font-bold tracking-[0.16em] text-amber-200 group-hover:text-amber-100 uppercase">
              {displayLabel}
            </span>
          </button>

          <div className="flex items-center gap-1">
            {micGranted && (
              <span
                title="Agent Lee Microphone Connected"
                className="w-2 h-2 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.9)] mr-0.5"
              />
            )}
            <button
              type="button"
              onClick={handleTogglePlay}
              title={isSpeaking ? 'Pause Agent Lee Voice' : 'Listen to Agent Lee'}
              className={`p-1 rounded-md transition-colors ${
                isSpeaking
                  ? 'bg-amber-400/25 text-amber-200'
                  : 'text-emerald-200/75 hover:text-amber-200 hover:bg-emerald-950/70'
              }`}
            >
              {isSpeaking ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
            </button>
            <button
              type="button"
              onClick={() => {
                const nextMuted = !isMuted;
                setLocalMuted(nextMuted);
                if (onToggleVoiceEnabled) onToggleVoiceEnabled(!nextMuted);
                if (nextMuted) stopSpeech();
              }}
              title={isMuted ? 'Unmute Voice' : 'Mute Voice'}
              className="p-1 rounded-md text-emerald-200/75 hover:text-white hover:bg-emerald-950/70"
            >
              {isMuted ? <VolumeX className="w-3 h-3 text-amber-400" /> : <Volume2 className="w-3 h-3" />}
            </button>
            <button
              type="button"
              onClick={() => {
                stopSpeech();
                onDismiss();
              }}
              title="Hide Agent Lee"
              className="p-1 rounded-md text-emerald-200/60 hover:text-white hover:bg-emerald-950/70"
            >
              <X className="w-3 h-3" />
            </button>
          </div>
        </div>

        <p className="text-[11.5px] text-emerald-50/90 leading-relaxed mt-1.5">
          {displayBody}
        </p>

        {/* Expandable Guided Tour Controls (Keeps initial arrival super clean like image_6af13174.png!) */}
        {expanded && !onboardingStage && (
          <div className="mt-2.5 pt-2.5 border-t border-emerald-400/20 space-y-2">
            <div className="flex items-center justify-between text-[10px] text-emerald-300/80">
              <span className="truncate">{worldName}</span>
              <span className="font-mono-data shrink-0">
                {stepIdx + 1} / {TOUR_STEPS.length}
              </span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  disabled={stepIdx === 0}
                  onClick={() => goToStep(stepIdx - 1, isSpeaking)}
                  aria-label="Previous step"
                  className="p-1 rounded studio-surface border text-emerald-200 hover:text-white disabled:opacity-35"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  disabled={stepIdx === TOUR_STEPS.length - 1}
                  onClick={() => goToStep(stepIdx + 1, isSpeaking)}
                  aria-label="Next step"
                  className="p-1 rounded studio-surface border text-emerald-200 hover:text-white disabled:opacity-35"
                >
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
              <button
                type="button"
                onClick={runAction}
                className="flex items-center gap-1 px-2.5 py-1 rounded-full text-[10.5px] font-bold leeway-gold-btn whitespace-nowrap"
              >
                <span>{step.actionLabel}</span>
                <ArrowRight className="w-3 h-3" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
