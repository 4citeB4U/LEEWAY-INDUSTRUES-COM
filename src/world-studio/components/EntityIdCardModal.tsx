import React, { useEffect, useRef, useState } from 'react';
import {
  Activity,
  Bot,
  Code2,
  Cpu,
  FileSpreadsheet,
  FileText,
  Film,
  Folder,
  FolderOpen,
  HardHat,
  HeartPulse,
  Image as ImageIcon,
  MessageSquare,
  Music,
  Pause,
  Plane,
  Play,
  ShieldCheck,
  Sparkles,
  Volume2,
  Webhook,
  X,
} from 'lucide-react';
import { CatalogAssetSpec, PlacedObjectRecord } from '../engine/types';
import {
  AutonomousActorInspection,
  DataPreviewPayload,
  DataTravelerType,
} from '../engine/autonomousEcosystem';

interface EntityIdCardModalProps {
  record: PlacedObjectRecord | null;
  catalogSpec?: CatalogAssetSpec | null;
  autonomousActor?: AutonomousActorInspection | null;
  worldName: string;
  onClose: () => void;
  onSummonAgentLee: () => void;
}

const CompanyBrandMark: React.FC<{ brandKey?: DataTravelerType; brandColor?: string }> = ({
  brandKey,
  brandColor = '#38bdf8',
}) => {
  switch (brandKey) {
    case 'social_facebook':
      return (
        <span className="w-11 h-11 rounded-xl flex items-center justify-center bg-[#1877F2] text-white shrink-0 shadow-md">
          <svg viewBox="0 0 24 24" className="w-6 h-6 fill-current" aria-hidden="true">
            <path d="M13.5 21v-7.5h2.6l.4-3h-3V8.6c0-.9.3-1.5 1.6-1.5h1.6V4.4c-.3 0-1.3-.1-2.4-.1-2.4 0-4 1.4-4 4.1v2.1H7.7v3h2.6V21h3.2z" />
          </svg>
        </span>
      );
    case 'social_tiktok':
      return (
        <span className="w-11 h-11 rounded-xl flex items-center justify-center bg-[#09090b] border border-white/20 shrink-0 shadow-md">
          <svg viewBox="0 0 24 24" className="w-6 h-6" aria-hidden="true">
            <path
              d="M15.2 4.2c.7 1.3 1.9 2.2 3.4 2.4v2.6c-1.3-.1-2.5-.5-3.4-1.2v6.1a4.7 4.7 0 1 1-4.7-4.7c.3 0 .6 0 .9.1v2.7a2.1 2.1 0 1 0 1.4 2V4.2h2.4z"
              fill="#25F4EE"
              transform="translate(-0.7 -0.6)"
            />
            <path
              d="M15.2 4.2c.7 1.3 1.9 2.2 3.4 2.4v2.6c-1.3-.1-2.5-.5-3.4-1.2v6.1a4.7 4.7 0 1 1-4.7-4.7c.3 0 .6 0 .9.1v2.7a2.1 2.1 0 1 0 1.4 2V4.2h2.4z"
              fill="#FE2C55"
              transform="translate(0.7 0.6)"
            />
            <path
              d="M15.2 4.2c.7 1.3 1.9 2.2 3.4 2.4v2.6c-1.3-.1-2.5-.5-3.4-1.2v6.1a4.7 4.7 0 1 1-4.7-4.7c.3 0 .6 0 .9.1v2.7a2.1 2.1 0 1 0 1.4 2V4.2h2.4z"
              fill="#FFFFFF"
            />
          </svg>
        </span>
      );
    case 'social_youtube':
      return (
        <span className="w-11 h-11 rounded-xl flex items-center justify-center bg-[#FF0000] text-white shrink-0 shadow-md">
          <svg viewBox="0 0 24 24" className="w-6 h-6 fill-current" aria-hidden="true">
            <path d="M9.8 15.6V8.4L16.2 12l-6.4 3.6z" />
          </svg>
        </span>
      );
    case 'social_instagram':
      return (
        <span
          className="w-11 h-11 rounded-xl flex items-center justify-center text-white shrink-0 shadow-md"
          style={{
            background:
              'radial-gradient(circle at 25% 105%, #fdf497 0%, #fd5949 45%, #d6249f 65%, #285AEB 95%)',
          }}
        >
          <svg viewBox="0 0 24 24" className="w-6 h-6 fill-none stroke-current" strokeWidth="2" aria-hidden="true">
            <rect x="4" y="4" width="16" height="16" rx="4.5" />
            <circle cx="12" cy="12" r="3.5" />
            <circle cx="16.8" cy="7.2" r="0.9" fill="currentColor" stroke="none" />
          </svg>
        </span>
      );
    case 'social_x':
      return (
        <span className="w-11 h-11 rounded-xl flex items-center justify-center bg-black border border-white/25 text-white shrink-0 shadow-md">
          <svg viewBox="0 0 24 24" className="w-5 h-5 fill-current" aria-hidden="true">
            <path d="M17.5 4h2.7l-5.9 6.8L21.2 20h-5.4l-4.2-5.5L6.8 20H4.1l6.3-7.2L3.8 4h5.5l3.8 5 4.4-5zm-1 14.3h1.5L8.6 5.6H7l9.5 12.7z" />
          </svg>
        </span>
      );
    case 'social_linkedin':
      return (
        <span className="w-11 h-11 rounded-xl flex items-center justify-center bg-[#0A66C2] text-white shrink-0 shadow-md font-display font-extrabold text-xl tracking-tight">
          in
        </span>
      );
    case 'social_github':
      return (
        <span className="w-11 h-11 rounded-xl flex items-center justify-center bg-[#161b22] border border-white/20 text-white shrink-0 shadow-md">
          <svg viewBox="0 0 24 24" className="w-6 h-6 fill-current" aria-hidden="true">
            <path d="M12 2.4a9.6 9.6 0 0 0-3 18.7c.5.1.7-.2.7-.5v-1.8c-2.7.6-3.3-1.2-3.3-1.2-.4-1.1-1.1-1.4-1.1-1.4-.9-.6.1-.6.1-.6 1 .1 1.5 1 1.5 1 .9 1.5 2.3 1.1 2.9.8.1-.6.3-1.1.6-1.3-2.2-.2-4.5-1.1-4.5-4.9 0-1.1.4-2 1-2.7-.1-.2-.4-1.2.1-2.6 0 0 .8-.3 2.7 1a9.4 9.4 0 0 1 5 0c1.9-1.3 2.7-1 2.7-1 .5 1.4.2 2.4.1 2.6.6.7 1 1.6 1 2.7 0 3.8-2.3 4.6-4.5 4.9.4.3.7.9.7 1.8v2.7c0 .3.2.6.7.5A9.6 9.6 0 0 0 12 2.4z" />
          </svg>
        </span>
      );
    case 'social_discord':
      return (
        <span className="w-11 h-11 rounded-xl flex items-center justify-center bg-[#5865F2] text-white shrink-0 shadow-md">
          <svg viewBox="0 0 24 24" className="w-6 h-6 fill-current" aria-hidden="true">
            <path d="M18.9 6.3a15 15 0 0 0-3.7-1.1l-.5 1a13.7 13.7 0 0 0-5.4 0l-.5-1a15 15 0 0 0-3.7 1.1C2.8 9.8 2.1 13.2 2.4 16.5a15.2 15.2 0 0 0 4.6 2.3l1-1.6c-.5-.2-1-.4-1.5-.7l.4-.3c2.9 1.3 6.1 1.3 9 0l.4.3c-.5.3-1 .5-1.5.7l1 1.6a15.2 15.2 0 0 0 4.6-2.3c.4-3.8-.6-7.2-2.5-10.2zM9 14.4c-.9 0-1.6-.8-1.6-1.8s.7-1.8 1.6-1.8 1.6.8 1.6 1.8-.7 1.8-1.6 1.8zm6 0c-.9 0-1.6-.8-1.6-1.8s.7-1.8 1.6-1.8 1.6.8 1.6 1.8-.7 1.8-1.6 1.8z" />
          </svg>
        </span>
      );
    case 'social_slack':
      return (
        <span className="w-11 h-11 rounded-xl flex items-center justify-center bg-[#4A154B] shrink-0 shadow-md">
          <svg viewBox="0 0 24 24" className="w-6 h-6" aria-hidden="true">
            <rect x="4" y="10.2" width="6.5" height="2.4" rx="1.2" fill="#36C5F0" />
            <rect x="10.2" y="4" width="2.4" height="6.5" rx="1.2" fill="#2EB67D" />
            <rect x="13.5" y="11.4" width="6.5" height="2.4" rx="1.2" fill="#ECB22E" />
            <rect x="11.4" y="13.5" width="2.4" height="6.5" rx="1.2" fill="#E01E5A" />
          </svg>
        </span>
      );
    case 'social_spotify':
      return (
        <span className="w-11 h-11 rounded-xl flex items-center justify-center bg-[#1DB954] text-[#08120c] shrink-0 shadow-md">
          <svg viewBox="0 0 24 24" className="w-6 h-6 fill-none stroke-current" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
            <path d="M5.5 9.2c4.2-1.2 9.4-.9 13 1" />
            <path d="M6.8 12.8c3.4-.9 7.6-.7 10.6.9" />
            <path d="M8.1 16.2c2.6-.7 5.8-.5 8.1.7" />
          </svg>
        </span>
      );
    case 'social_gdrive':
      return (
        <span className="w-11 h-11 rounded-xl flex items-center justify-center bg-white shrink-0 shadow-md">
          <svg viewBox="0 0 24 24" className="w-6 h-6" aria-hidden="true">
            <polygon points="8.6,4.5 15.4,4.5 21,14.2 14.2,14.2" fill="#FBBC04" />
            <polygon points="3,14.2 8.6,4.5 12,10.3 6.4,20" fill="#34A853" />
            <polygon points="6.4,20 9.8,14.2 21,14.2 17.6,20" fill="#4285F4" />
          </svg>
        </span>
      );
    case 'social_stripe':
      return (
        <span className="w-11 h-11 rounded-xl flex items-center justify-center bg-[#635BFF] text-white shrink-0 shadow-md font-display font-extrabold text-2xl">
          S
        </span>
      );
    default:
      return (
        <span
          style={{ backgroundColor: brandColor }}
          className="w-11 h-11 rounded-xl flex items-center justify-center text-white shrink-0 shadow-md"
        >
          <Webhook className="w-5 h-5" />
        </span>
      );
  }
};

const DataTravelerPreviewBody: React.FC<{ preview: DataPreviewPayload }> = ({ preview }) => {
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [audioStep, setAudioStep] = useState(0);
  const [isPlayingVideo, setIsPlayingVideo] = useState(false);
  const [activeChapterIdx, setActiveChapterIdx] = useState(0);
  const [imageError, setImageError] = useState(false);

  const audioCtxRef = useRef<AudioContext | null>(null);
  const audioTimerRef = useRef<number | null>(null);

  const stopAudioPreview = () => {
    if (audioTimerRef.current !== null) {
      window.clearInterval(audioTimerRef.current);
      audioTimerRef.current = null;
    }
    if (audioCtxRef.current) {
      audioCtxRef.current.close().catch(() => {});
      audioCtxRef.current = null;
    }
    setIsPlayingAudio(false);
    setAudioStep(0);
  };

  useEffect(() => {
    return () => {
      stopAudioPreview();
    };
  }, [preview.fileName]);

  useEffect(() => {
    if (!isPlayingVideo || !preview.chapters || preview.chapters.length === 0) return;
    const id = window.setInterval(() => {
      setActiveChapterIdx((prev) => (prev + 1) % preview.chapters!.length);
    }, 2600);
    return () => window.clearInterval(id);
  }, [isPlayingVideo, preview.chapters]);

  const toggleAudioPreview = () => {
    if (isPlayingAudio) {
      stopAudioPreview();
      return;
    }
    try {
      const AudioContextCtor =
        window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = new AudioContextCtor();
      audioCtxRef.current = ctx;
      const baseHz = preview.audioFreqHz ?? 261.63;
      const ratios = [1, 1.25, 1.5, 1.875, 2, 1.5, 1.25, 1.125];
      let step = 0;

      const triggerNote = () => {
        if (!audioCtxRef.current) return;
        const now = audioCtxRef.current.currentTime;
        const osc = audioCtxRef.current.createOscillator();
        const gain = audioCtxRef.current.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(baseHz * ratios[step % ratios.length], now);
        gain.gain.setValueAtTime(0.001, now);
        gain.gain.exponentialRampToValueAtTime(0.08, now + 0.04);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.34);
        osc.connect(gain);
        gain.connect(audioCtxRef.current.destination);
        osc.start(now);
        osc.stop(now + 0.36);
        step += 1;
        setAudioStep(step);
      };

      setIsPlayingAudio(true);
      triggerNote();
      audioTimerRef.current = window.setInterval(triggerNote, 360);
    } catch {
      setIsPlayingAudio(false);
    }
  };

  if (preview.kind === 'pdf') {
    return (
      <div className="rounded-xl overflow-hidden border border-slate-300/30 bg-[#f8fafc] text-slate-900 shadow-inner">
        <div className="flex items-center justify-between bg-[#dc2626] px-4 py-2 text-white">
          <div className="flex items-center gap-2 text-xs font-bold tracking-wider uppercase">
            <FileText className="w-4 h-4" />
            <span>PDF Document</span>
          </div>
          <span className="text-[11px] font-medium tabular-nums">
            {preview.docPages ?? 8} pages · {preview.sizeLabel}
          </span>
        </div>
        <div className="p-4 space-y-3 max-h-[260px] overflow-y-auto">
          <div className="border-b border-slate-200 pb-2.5">
            <h3 className="font-display text-sm font-bold text-slate-900 leading-snug">
              {preview.docTitle ?? preview.fileName}
            </h3>
            <p className="text-[11px] text-slate-500 mt-0.5">
              Author: {preview.docAuthor ?? 'LeeWay Sovereign Press'} · {preview.mimeType}
            </p>
          </div>
          <div className="space-y-2.5">
            {(preview.docSections ?? []).map((sec, idx) => (
              <div key={sec.heading} className="border-l-2 border-emerald-600 pl-3">
                <div className="text-[11px] font-bold text-emerald-900">
                  {idx + 1}. {sec.heading}
                </div>
                <p className="text-[11.5px] text-slate-700 leading-relaxed mt-0.5">{sec.body}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (preview.kind === 'audio') {
    const bars = preview.waveformBars ?? [24, 52, 74, 48, 86, 66, 38, 80, 92, 62, 44, 70, 56, 34, 60, 48];
    return (
      <div className="rounded-xl border border-violet-400/40 bg-[#140a24] p-4 space-y-3.5">
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="text-[10px] font-bold uppercase tracking-[0.18em] text-violet-300">
              Spatial Audio Stream
            </div>
            <div className="text-sm font-bold text-white truncate mt-0.5">
              {preview.audioTrack ?? preview.fileName}
            </div>
            <div className="text-[11px] text-violet-200/75 tabular-nums mt-0.5">
              {preview.audioCodec ?? 'FLAC 24-bit'} · {preview.audioDuration ?? '03:42'} · {preview.sizeLabel}
            </div>
          </div>
          <button
            type="button"
            onClick={toggleAudioPreview}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-bold bg-violet-500 hover:bg-violet-400 text-white shrink-0 transition-colors"
          >
            {isPlayingAudio ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            <span>{isPlayingAudio ? 'Stop' : 'Play'}</span>
          </button>
        </div>

        <div className="h-16 flex items-end gap-1.5 px-2 py-2 rounded-lg bg-black/40 border border-violet-400/20">
          {bars.map((heightPct, idx) => {
            const active = isPlayingAudio && idx <= audioStep % bars.length;
            const dynamicH = isPlayingAudio
              ? Math.max(18, Math.min(100, heightPct + ((idx + audioStep) % 3) * 8 - 8))
              : heightPct;
            return (
              <div
                key={idx}
                style={{ height: `${dynamicH}%` }}
                className={`flex-1 rounded-sm transition-all duration-200 ${
                  active ? 'bg-fuchsia-400' : 'bg-violet-400/65'
                }`}
              />
            );
          })}
        </div>

        <div className="flex items-center justify-between text-[11px] text-violet-200/80">
          <span className="flex items-center gap-1.5">
            <Volume2 className="w-3.5 h-3.5 text-fuchsia-300" />
            <span>{isPlayingAudio ? 'Synthesizing live audio preview' : 'Click Play to audition harmonic audio stream'}</span>
          </span>
          <span className="font-mono-data tabular-nums">{preview.audioFreqHz ?? 262} Hz</span>
        </div>
      </div>
    );
  }

  if (preview.kind === 'image') {
    return (
      <div className="rounded-xl overflow-hidden border border-emerald-400/35 bg-[#04120e]">
        <div className="relative aspect-[16/10] w-full bg-[#020a08] overflow-hidden">
          {preview.previewImageUrl && !imageError ? (
            <img
              src={preview.previewImageUrl}
              alt={preview.fileName}
              referrerPolicy="no-referrer"
              onError={() => setImageError(true)}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center gap-2 text-emerald-300/70">
              <ImageIcon className="w-8 h-8" />
              <span className="text-xs">{preview.fileName}</span>
            </div>
          )}
        </div>
        <div className="flex items-center justify-between px-3.5 py-2.5 text-[11px] text-emerald-200/85 border-t border-emerald-400/20 tabular-nums">
          <span>
            {preview.resolution ?? '3840 × 2160'} · {preview.codec ?? 'PNG-24'}
          </span>
          <span className="font-semibold text-white">{preview.sizeLabel}</span>
        </div>
      </div>
    );
  }

  if (preview.kind === 'video') {
    const chapters = preview.chapters ?? ['00:00 — Opening', '00:45 — Walkthrough'];
    return (
      <div className="rounded-xl overflow-hidden border border-rose-400/35 bg-[#12070b]">
        <div className="relative aspect-video w-full bg-black overflow-hidden">
          {preview.previewImageUrl && !imageError ? (
            <img
              src={preview.previewImageUrl}
              alt={preview.fileName}
              referrerPolicy="no-referrer"
              onError={() => setImageError(true)}
              className="w-full h-full object-cover opacity-85"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-rose-300/75">
              <Film className="w-9 h-9" />
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-transparent flex flex-col justify-end p-3">
            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => setIsPlayingVideo((v) => !v)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold bg-rose-500 hover:bg-rose-400 text-white"
              >
                {isPlayingVideo ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                <span>{isPlayingVideo ? 'Pause Storyboard' : 'Play Storyboard'}</span>
              </button>
              <span className="text-[11px] font-mono-data text-white/90 tabular-nums">
                {preview.resolution ?? '4K'} · {preview.frameRate ?? '60 fps'} · {preview.duration ?? '02:18'}
              </span>
            </div>
          </div>
        </div>
        <div className="p-3 space-y-1.5 border-t border-rose-400/20">
          <div className="text-[10px] font-bold uppercase tracking-wider text-rose-300/90">
            Video Chapters ({preview.codec ?? 'H.265'})
          </div>
          <div className="grid grid-cols-1 gap-1">
            {chapters.map((chapter, idx) => (
              <button
                key={chapter}
                type="button"
                onClick={() => setActiveChapterIdx(idx)}
                className={`text-left px-2.5 py-1.5 rounded-lg text-[11.5px] transition-colors ${
                  activeChapterIdx === idx
                    ? 'bg-rose-500/20 text-white font-semibold border border-rose-400/35'
                    : 'text-rose-100/80 hover:bg-white/5'
                }`}
              >
                {chapter}
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (preview.kind === 'code') {
    return (
      <div className="rounded-xl overflow-hidden border border-cyan-400/35 bg-[#050d0c]">
        <div className="flex items-center justify-between px-3.5 py-2 bg-[#0a1c19] border-b border-cyan-400/20 text-[11px]">
          <span className="font-mono-data text-cyan-200 truncate">
            {preview.repoPath ?? preview.fileName}
          </span>
          <span className="text-cyan-300/80 font-semibold shrink-0 ml-2">
            {preview.language ?? 'TypeScript'} · {preview.sizeLabel}
          </span>
        </div>
        <pre className="p-3.5 text-[11.5px] font-mono-data leading-relaxed overflow-x-auto max-h-[240px] text-emerald-100">
          {(preview.codeLines ?? []).map((line, idx) => (
            <div key={idx} className="flex gap-3">
              <span className="w-5 text-right text-emerald-400/45 select-none tabular-nums">
                {idx + 1}
              </span>
              <span
                className={
                  line.trim().startsWith('//')
                    ? 'text-emerald-400/70'
                    : line.includes('export ') || line.includes('return ') || line.includes('const ')
                      ? 'text-cyan-200'
                      : 'text-emerald-100'
                }
              >
                {line}
              </span>
            </div>
          ))}
        </pre>
      </div>
    );
  }

  if (preview.kind === 'directory') {
    return (
      <div className="rounded-xl overflow-hidden border border-amber-400/35 bg-[#0c120d]">
        <div className="flex items-center justify-between px-3.5 py-2 bg-amber-500/10 border-b border-amber-400/25 text-[11px]">
          <span className="flex items-center gap-1.5 font-mono-data text-amber-200 truncate">
            <FolderOpen className="w-3.5 h-3.5 text-amber-300 shrink-0" />
            <span>{preview.directoryPath ?? `/${preview.fileName}`}</span>
          </span>
          <span className="text-amber-200/80 tabular-nums shrink-0 ml-2">
            {(preview.entries ?? []).length} items · {preview.sizeLabel}
          </span>
        </div>
        <div className="divide-y divide-emerald-400/10 max-h-[230px] overflow-y-auto">
          {(preview.entries ?? []).map((entry) => (
            <div
              key={entry.name}
              className="flex items-center justify-between px-3.5 py-2 text-xs hover:bg-emerald-950/50"
            >
              <span className="flex items-center gap-2 text-emerald-50 min-w-0 truncate">
                {entry.type === 'folder' ? (
                  <Folder className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                ) : (
                  <FileText className="w-3.5 h-3.5 text-emerald-300 shrink-0" />
                )}
                <span className="font-mono-data truncate">{entry.name}</span>
              </span>
              <span className="text-[11px] text-emerald-300/75 font-mono-data tabular-nums shrink-0 ml-2">
                {entry.size}
              </span>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (preview.kind === 'spreadsheet') {
    const columns = preview.columns ?? [];
    const rows = preview.rows ?? [];
    return (
      <div className="rounded-xl overflow-hidden border border-teal-400/35 bg-[#041411]">
        <div className="flex items-center justify-between px-3.5 py-2 bg-teal-500/10 border-b border-teal-400/20 text-[11px]">
          <span className="flex items-center gap-1.5 font-semibold text-teal-200">
            <FileSpreadsheet className="w-3.5 h-3.5 text-teal-300" />
            <span>{preview.fileName}</span>
          </span>
          <span className="text-teal-200/80 tabular-nums">
            {rows.length} rows · {preview.sizeLabel}
          </span>
        </div>
        <div className="overflow-x-auto max-h-[230px]">
          <table className="w-full text-left text-[11.5px] border-collapse">
            <thead>
              <tr className="bg-[#07211b] text-teal-200/90 border-b border-teal-400/20">
                {columns.map((col) => (
                  <th key={col} className="px-3 py-2 font-semibold whitespace-nowrap">
                    {col}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-teal-400/10 text-emerald-50 tabular-nums">
              {rows.map((row, rIdx) => (
                <tr key={rIdx} className="hover:bg-teal-950/40">
                  {row.map((cell, cIdx) => (
                    <td key={cIdx} className="px-3 py-1.5 whitespace-nowrap">
                      {cell}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  // social_automation — Official Company Brand Integration Payload + Legal Attribution
  return (
    <div className="rounded-xl overflow-hidden border border-emerald-400/30 bg-[#05120f] space-y-0">
      <div className="flex items-center gap-3 p-3.5 border-b border-emerald-400/20 bg-[#071a15]">
        <CompanyBrandMark brandKey={preview.brandMarkKey} brandColor={preview.brandColor} />
        <div className="min-w-0 flex-1">
          <div className="text-sm font-bold text-white leading-tight">
            {preview.companyName ?? preview.fileName}
          </div>
          <div className="text-[11.5px] text-emerald-200/90 truncate mt-0.5">
            {preview.workflowName ?? 'Automated Platform Data Sync'}
          </div>
          <div className="text-[10.5px] font-mono-data text-amber-200/90 truncate mt-0.5">
            {preview.webhookEvent ?? 'event.sync'} · {preview.apiEndpoint ?? 'api.leeway.io'}
          </div>
        </div>
      </div>

      <pre className="p-3.5 text-[11px] font-mono-data leading-relaxed text-emerald-100 bg-[#030b09] overflow-x-auto max-h-[195px]">
        {(preview.payloadJson ?? ['{ "status": "verified" }']).join('\n')}
      </pre>

      {preview.trademarkNotice && (
        <div className="px-3.5 py-2 border-t border-emerald-400/15 bg-[#040f0c] text-[10px] text-emerald-300/70 leading-snug">
          {preview.trademarkNotice}
        </div>
      )}
    </div>
  );
};

export const EntityIdCardModal: React.FC<EntityIdCardModalProps> = ({
  record,
  catalogSpec = null,
  autonomousActor = null,
  worldName,
  onClose,
  onSummonAgentLee,
}) => {
  const [demoPrompt, setDemoPrompt] = useState('');
  const [demoOutput, setDemoOutput] = useState<string | null>(null);
  const [scriptedInteraction, setScriptedInteraction] = useState<string | null>(null);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  useEffect(() => {
    setScriptedInteraction(null);
  }, [autonomousActor?.actorId]);

  if (autonomousActor) {
    const preview = autonomousActor.dataPreview;
    const accent = autonomousActor.accentColor || '#10b981';

    const getTravelerIcon = () => {
      if (!preview) return FileText;
      switch (preview.kind) {
        case 'audio':
          return Music;
        case 'image':
          return ImageIcon;
        case 'video':
          return Film;
        case 'code':
          return Code2;
        case 'directory':
          return FolderOpen;
        case 'spreadsheet':
          return FileSpreadsheet;
        case 'social_automation':
          return Webhook;
        default:
          return FileText;
      }
    };

    const formatCountdown = (totalSeconds: number) => {
      const clamped = Math.max(0, Math.ceil(totalSeconds));
      const mins = Math.floor(clamped / 60);
      const secs = clamped % 60;
      if (mins === 0) return `${secs}s`;
      return `${mins}m ${String(secs).padStart(2, '0')}s`;
    };

    const Icon =
      autonomousActor.kind === 'security_bot'
        ? ShieldCheck
        : autonomousActor.kind === 'medic_bot'
          ? HeartPulse
          : autonomousActor.kind === 'android_llm'
            ? Bot
            : autonomousActor.kind === 'data_vehicle'
            ? getTravelerIcon()
            : autonomousActor.kind === 'golden_pill'
              ? Plane
              : autonomousActor.kind === 'sims_site'
                ? HardHat
                : Sparkles;

    const cardHeader =
      autonomousActor.kind === 'security_bot'
        ? 'WALKING SECURITY BOT PATROL CARD'
        : autonomousActor.kind === 'medic_bot'
          ? 'WALKING HEALTH & MEDIC BOT CARD'
          : autonomousActor.kind === 'android_llm'
            ? 'ANDROID LLM IDENTIFICATION CARD'
            : autonomousActor.kind === 'data_vehicle'
            ? preview?.kind === 'social_automation'
              ? 'SOCIAL & AUTOMATION DATA STREAM'
              : 'LIVE DATA TRAVELER INSPECTION'
            : autonomousActor.kind === 'golden_pill'
              ? 'GOLDEN PILL FLIGHT TRANSPONDER'
              : autonomousActor.kind === 'sims_site'
                ? 'SIMS CONSTRUCTION & SELF-HEALING SITE'
                : autonomousActor.kind === 'agent_lee'
                  ? 'AGENT LEE — LIVE OVERSEER'
                  : 'ROAMING DIGITAL CITIZEN ID CARD';

    return (
      <div
        role="dialog"
        aria-modal="true"
        aria-label={cardHeader}
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4"
      >
        <div
          style={{ borderColor: `${accent}99` }}
          className={`w-full ${
            preview ? 'max-w-[580px]' : 'max-w-[500px]'
          } rounded-2xl studio-panel-strong border p-5 text-emerald-50 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto`}
        >
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              {preview?.kind === 'social_automation' ? (
                <CompanyBrandMark
                  brandKey={preview.brandMarkKey}
                  brandColor={preview.brandColor}
                />
              ) : (
                <span
                  style={{
                    borderColor: `${accent}88`,
                    color: accent,
                  }}
                  className="w-11 h-11 rounded-xl flex items-center justify-center bg-[#041812] border shrink-0"
                >
                  <Icon className="w-5 h-5" />
                </span>
              )}
              <div className="min-w-0">
                <div
                  style={{ color: accent }}
                  className="text-[10px] font-bold uppercase tracking-[0.2em]"
                >
                  {cardHeader} · {autonomousActor.badgeCode}
                </div>
                <h2 className="font-display text-lg font-bold text-white leading-snug truncate">
                  {autonomousActor.name}
                </h2>
                <div className="text-[11px] text-emerald-200/80 truncate mt-0.5">
                  {autonomousActor.role} · {autonomousActor.statusLabel}
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close inspection card"
              className="p-1.5 rounded-lg text-emerald-300/75 hover:text-white hover:bg-emerald-950 shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Authentic Visual Representation for Clicked Data Travelers */}
          {preview ? (
            <>
              <DataTravelerPreviewBody preview={preview} />
              <div className="flex flex-wrap items-center justify-between gap-2 text-[11.5px] text-emerald-200/85 pt-0.5">
                <span>
                  Route: <strong className="text-white">{preview.originRoute}</strong> →{' '}
                  <strong className="text-amber-200">{preview.destinationRoute}</strong>
                </span>
                <span className="font-mono-data tabular-nums text-emerald-300/85">
                  {preview.mimeType} · {preview.sizeLabel}
                </span>
              </div>
            </>
          ) : autonomousActor.simsSite ? (
            <>
              <div className="rounded-xl bg-[#041610]/90 border border-emerald-400/25 p-3.5 space-y-3">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-semibold text-white">
                    {autonomousActor.simsSite.phaseLabel}
                  </span>
                  <span className="font-mono-data text-amber-200 font-bold tabular-nums">
                    {Math.round(autonomousActor.simsSite.progressPct)}% ·{' '}
                    {formatCountdown(autonomousActor.simsSite.remainingSeconds)} left
                  </span>
                </div>
                <div className="h-2 w-full rounded-full bg-emerald-950/90 overflow-hidden border border-emerald-400/20">
                  <div
                    style={{ width: `${Math.min(100, Math.max(2, autonomousActor.simsSite.progressPct))}%` }}
                    className={`h-full rounded-full transition-all duration-300 ${
                      autonomousActor.simsSite.phase === 'demolition'
                        ? 'bg-rose-500'
                        : autonomousActor.simsSite.projectType === 'road_repair'
                          ? 'bg-amber-400'
                          : 'bg-emerald-400'
                    }`}
                  />
                </div>
                <div className="grid grid-cols-2 gap-2.5 text-xs pt-0.5">
                  <div>
                    <div className="text-[10px] uppercase tracking-wider text-emerald-300/75">
                      Build Cadence
                    </div>
                    <div className="font-semibold text-white mt-0.5 tabular-nums">
                      {autonomousActor.simsSite.phase === 'demolition'
                        ? 'Fast Demolition (10s)'
                        : autonomousActor.simsSite.projectType === 'road_repair'
                          ? `Road Paver Cycle (${formatCountdown(autonomousActor.simsSite.totalBuildSeconds)})`
                          : `Phased Build (${formatCountdown(autonomousActor.simsSite.totalBuildSeconds)})`}
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] uppercase tracking-wider text-emerald-300/75">
                      Assigned Crew
                    </div>
                    <div className="font-semibold text-emerald-100 mt-0.5 truncate">
                      {autonomousActor.simsSite.assignedWorkers.length > 0
                        ? autonomousActor.simsSite.assignedWorkers.join(' · ')
                        : 'Awaiting nearest citizen crew'}
                    </div>
                  </div>
                </div>
              </div>

              <div className="rounded-xl bg-[#041610]/90 border border-emerald-400/20 p-3 space-y-2 text-xs">
                <div>
                  <div className="text-[10px] uppercase tracking-wider text-emerald-300/80">
                    Zero-LLM Deterministic Audit Rule
                  </div>
                  <div className="text-emerald-50/95 mt-0.5 leading-relaxed">
                    {autonomousActor.simsSite.triggerRule}
                  </div>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-emerald-400/15 text-[11px] text-emerald-200/80">
                  <span>{autonomousActor.simsSite.engineStack}</span>
                  <span className="font-mono-data text-amber-200/90 tabular-nums">
                    SIM {autonomousActor.simsSite.fingerprint}
                  </span>
                </div>
              </div>
            </>
          ) : (
            <>
              <div className="grid grid-cols-2 gap-2.5 text-xs">
                {autonomousActor.entityClassification && (
                  <div className="rounded-xl bg-[#041610]/90 border border-emerald-400/20 p-2.5">
                    <div className="text-[10px] uppercase tracking-wider text-emerald-300/80">
                      Entity Classification
                    </div>
                    <div className="font-semibold text-white mt-0.5">
                      {autonomousActor.entityClassification}
                    </div>
                  </div>
                )}
                {autonomousActor.persistentId && (
                  <div className="rounded-xl bg-[#041610]/90 border border-emerald-400/20 p-2.5">
                    <div className="text-[10px] uppercase tracking-wider text-emerald-300/80">
                      Persistent ID
                    </div>
                    <div className="font-mono-data text-amber-200 mt-0.5 truncate">
                      {autonomousActor.persistentId}
                    </div>
                  </div>
                )}
                {autonomousActor.homeWorld && (
                  <div className="rounded-xl bg-[#041610]/90 border border-sky-400/20 p-2.5">
                    <div className="text-[10px] uppercase tracking-wider text-sky-300/80">
                      Home World / Department
                    </div>
                    <div className="font-semibold text-white mt-0.5">
                      {autonomousActor.homeWorld} · {autonomousActor.department || 'General'}
                    </div>
                  </div>
                )}
                {autonomousActor.communicationAvailability && (
                  <div className="rounded-xl bg-[#041610]/90 border border-amber-400/20 p-2.5">
                    <div className="text-[10px] uppercase tracking-wider text-amber-300/80">
                      Communication
                    </div>
                    <div className="font-semibold text-amber-200 mt-0.5">
                      {autonomousActor.communicationAvailability}
                    </div>
                  </div>
                )}
                {autonomousActor.authorizedSkills && autonomousActor.authorizedSkills.length > 0 && (
                  <div className="col-span-2 rounded-xl bg-[#041610]/90 border border-violet-400/20 p-2.5">
                    <div className="text-[10px] uppercase tracking-wider text-violet-300/80">
                      Authorized Skills
                    </div>
                    <div className="text-emerald-50/95 mt-0.5 leading-relaxed">
                      {autonomousActor.authorizedSkills.join(' · ')}
                    </div>
                  </div>
                )}
                <div className="rounded-xl bg-[#041610]/90 border border-emerald-400/20 p-2.5">
                  <div className="text-[10px] uppercase tracking-wider text-emerald-300/80">
                    Current Location
                  </div>
                  <div className="font-semibold text-white mt-0.5 truncate">
                    {autonomousActor.locationLabel}
                  </div>
                </div>
                <div className="rounded-xl bg-[#041610]/90 border border-emerald-400/20 p-2.5">
                  <div className="text-[10px] uppercase tracking-wider text-emerald-300/80">
                    Completed Tasks
                  </div>
                  <div className="font-semibold text-amber-200 mt-0.5 tabular-nums">
                    {autonomousActor.completedCount} verified
                  </div>
                </div>
                <div className="col-span-2 rounded-xl bg-[#041610]/90 border border-emerald-400/20 p-2.5">
                  <div className="text-[10px] uppercase tracking-wider text-emerald-300/80">
                    Active Assignment / Directive
                  </div>
                  <div className="text-emerald-50/95 mt-0.5 leading-relaxed">
                    {autonomousActor.currentAssignment}
                  </div>
                </div>
              </div>

              {autonomousActor.kind === 'android_llm' && (
                <div className="rounded-xl bg-[#041418]/90 border border-sky-400/25 p-3 text-xs space-y-2">
                  <div className="text-[10px] uppercase tracking-wider text-sky-300/80">
                    Android LLM Profile
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <div className="text-[10px] text-sky-200/70">Provider</div>
                      <div className="text-white">LeeWay Sovereign Architecture</div>
                    </div>
                    <div>
                      <div className="text-[10px] text-sky-200/70">Availability</div>
                      <div className="text-amber-200">MODEL_UNAVAILABLE</div>
                    </div>
                  </div>
                  <p className="text-[11px] leading-relaxed text-emerald-100/80">
                    This is a mechanical world-entity profile. No unverified model family, live inference, credentials or execution capability is represented as operational.
                  </p>
                </div>
              )}

              {autonomousActor.simsNeeds && (
                <div className="rounded-xl bg-[#041610]/90 border border-emerald-400/20 p-3 space-y-2.5">
                  <div className="flex items-center justify-between gap-2 text-[11px]">
                    <span className="uppercase tracking-wider font-bold text-emerald-300/90">
                      Living Sims Needs
                    </span>
                    <span className="text-amber-200/90 truncate">
                      {autonomousActor.simsRole ?? 'Resident'}
                      {autonomousActor.simsRoutineLabel
                        ? ` · ${autonomousActor.simsRoutineLabel}`
                        : ''}
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-x-4 gap-y-2 text-[11px]">
                    {(
                      [
                        { label: 'Energy', value: autonomousActor.simsNeeds.energy, color: 'bg-emerald-400' },
                        { label: 'Nourishment', value: autonomousActor.simsNeeds.nourishment, color: 'bg-amber-400' },
                        { label: 'Purpose', value: autonomousActor.simsNeeds.purpose, color: 'bg-sky-400' },
                        { label: 'Community', value: autonomousActor.simsNeeds.community, color: 'bg-violet-400' },
                      ] as const
                    ).map((need) => (
                      <div key={need.label} className="space-y-1">
                        <div className="flex items-center justify-between text-emerald-100/90">
                          <span>{need.label}</span>
                          <span className="font-mono-data tabular-nums text-white">
                            {Math.round(need.value)}%
                          </span>
                        </div>
                        <div className="h-1.5 w-full rounded-full bg-emerald-950 overflow-hidden">
                          <div
                            style={{ width: `${Math.min(100, Math.max(0, need.value))}%` }}
                            className={`h-full rounded-full ${
                              need.value < 30 ? 'bg-rose-500' : need.color
                            }`}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex flex-wrap gap-2" aria-label="Scripted citizen interactions">
                {[
                  ['occupation', 'Ask occupation'],
                  ['world', 'Ask about world'],
                  ['skills', 'Explore skills'],
                  ['directions', 'Request directions'],
                ].map(([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => {
                      const base = autonomousActor.entityClassification === 'Android LLM'
                        ? `SCRIPTED PROFILE — ${autonomousActor.name} is a mechanical world entity. It is not currently a connected model.`
                        : autonomousActor.entityClassification === 'Agent Lee'
                          ? `SCRIPTED PROFILE — Agent Lee provides sovereign world navigation and ecosystem orientation.`
                          : `SCRIPTED PROFILE — ${autonomousActor.name} serves ${autonomousActor.department || 'the world'} as ${autonomousActor.role}.`;
                      const answer =
                        key === 'occupation'
                          ? `${base} Current assignment: ${autonomousActor.currentAssignment}.`
                          : key === 'world'
                            ? `${base} Home world: ${autonomousActor.homeWorld || worldName}.`
                            : key === 'skills'
                              ? `${base} Authorized skills: ${(autonomousActor.authorizedSkills || ['World navigation']).join(', ')}.`
                              : `${base} Directions are available through the existing world guidance interface. Communication status: ${autonomousActor.communicationAvailability || 'SCRIPTED_ONLY'}.`;
                      setScriptedInteraction(answer);
                    }}
                    className="px-3 py-1.5 rounded-full text-[10px] font-semibold studio-surface border border-emerald-400/30 text-emerald-100 hover:text-white"
                  >
                    {label}
                  </button>
                ))}
              </div>
              {scriptedInteraction && (
                <div className="rounded-xl border border-amber-400/25 bg-amber-950/20 p-3 text-[11.5px] leading-relaxed text-amber-100/90" aria-live="polite">
                  {scriptedInteraction}
                </div>
              )}

              <p className="text-[11.5px] text-emerald-200/85 leading-relaxed">
                {autonomousActor.reportSummary} · Operating in{' '}
                <strong className="text-white">{worldName}</strong>.
              </p>
            </>
          )}

          <div className="flex items-center justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={onSummonAgentLee}
              className="px-4 py-2 rounded-full text-xs font-bold leeway-gold-btn"
            >
              Open Agent Lee Guide
            </button>
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-full text-xs font-semibold studio-surface border border-emerald-400/30 text-emerald-100 hover:text-white"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!record) return null;

  const isMotherboardTechnology =
    record.worldId === 'motherboard-district' &&
    (
      record.catalogAssetId.startsWith('motherboard-') ||
      record.catalogAssetId === 'memory-dimm-bank' ||
      record.catalogAssetId === 'leeway-central-cpu' ||
      record.catalogAssetId === 'dual-integrated-gpu' ||
      record.catalogAssetId === 'capacitor-tower' ||
      record.catalogAssetId === 'usb-io-backplane'
    );

  if (isMotherboardTechnology && catalogSpec) {
    const worldLinks: Record<string, { worldId: string; name: string }> = {
      'motherboard-neural-accelerator': { worldId: 'model-hub-world', name: 'Model Hub World' },
      'motherboard-machine-vision': { worldId: 'vision-world', name: 'Vision World' },
      'motherboard-robotics-controller': { worldId: 'ide-world', name: 'IDE World' },
      'motherboard-communications': { worldId: 'device-bridge-world', name: 'Device Bridge World' },
      'motherboard-engineering': { worldId: 'ide-world', name: 'IDE World' },
      'motherboard-diagnostics': { worldId: 'diagnostics-world', name: 'Diagnostics World' },
      'motherboard-microcontroller-array': { worldId: 'ide-world', name: 'IDE World' },
      'motherboard-voltage-regulator': { worldId: 'leeway-gpu-forge-world', name: 'LeeWay GPU Forge World' },
      'motherboard-network-controller': { worldId: 'model-hub-world', name: 'Model Hub World' },
      'motherboard-wireless-chip': { worldId: 'device-bridge-world', name: 'Device Bridge World' },
      'motherboard-sensor-controller': { worldId: 'vision-world', name: 'Vision World' },
      'motherboard-storage-module': { worldId: 'continuum-world', name: 'Continuum World' },
      'motherboard-pcie-interface': { worldId: 'leeway-gpu-forge-world', name: 'LeeWay GPU Forge World' },
      'motherboard-heatsink-assembly': { worldId: 'leeway-gpu-forge-world', name: 'LeeWay GPU Forge World' },
      'leeway-central-cpu': { worldId: 'leeway-core-hq-world', name: 'LeeWay Core HQ World' },
      'dual-integrated-gpu': { worldId: 'leeway-gpu-forge-world', name: 'LeeWay GPU Forge World' },
      'memory-dimm-bank': { worldId: 'model-hub-world', name: 'Model Hub World' },
      'usb-io-backplane': { worldId: 'device-bridge-world', name: 'Device Bridge World' },
      'capacitor-tower': { worldId: 'leeway-gpu-forge-world', name: 'LeeWay GPU Forge World' },
    };
    const link = worldLinks[record.catalogAssetId];
    const connected = record.catalogAssetId === 'leeway-central-cpu'
      ? 'Memory, GPU, neural, storage and communication buses'
      : record.catalogAssetId === 'dual-integrated-gpu'
        ? 'CPU, memory, neural processing and PCIe interface'
        : record.catalogAssetId === 'motherboard-neural-accelerator'
          ? 'CPU, GPU, memory and robotics coordination'
          : 'Central CPU, neighboring processor regions and motherboard bus traces';

    return (
      <div
        role="dialog"
        aria-modal="true"
        aria-label={`${record.name} hardware identification`}
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4"
      >
        <div className="w-full max-w-[540px] rounded-2xl studio-panel-strong border border-amber-400/55 p-5 text-emerald-50 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <span className="w-11 h-11 rounded-xl flex items-center justify-center border border-amber-400/50 bg-amber-500/10 text-amber-300 shrink-0">
                <Cpu className="w-5 h-5" />
              </span>
              <div className="min-w-0">
                <div className="text-[10px] font-bold uppercase tracking-[0.2em] text-amber-300">
                  Motherboard Hardware Identification
                </div>
                <h2 className="font-display text-lg font-bold text-white leading-snug">{record.name}</h2>
              </div>
            </div>
            <button type="button" onClick={onClose} aria-label="Close hardware identification" className="p-1.5 rounded-lg text-emerald-300/75 hover:text-white hover:bg-emerald-950">
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-2 gap-2.5 text-xs">
            <div className="rounded-xl bg-[#041418]/90 border border-emerald-400/20 p-2.5">
              <div className="text-[10px] uppercase tracking-wider text-emerald-300/80">Identification</div>
              <div className="font-mono-data text-white mt-0.5">{catalogSpec.catalogCode}</div>
            </div>
            <div className="rounded-xl bg-[#041418]/90 border border-emerald-400/20 p-2.5">
              <div className="text-[10px] uppercase tracking-wider text-emerald-300/80">Classification</div>
              <div className="font-semibold text-white mt-0.5">{catalogSpec.category} · {catalogSpec.status}</div>
            </div>
            <div className="col-span-2 rounded-xl bg-[#041418]/90 border border-emerald-400/20 p-2.5">
              <div className="text-[10px] uppercase tracking-wider text-emerald-300/80">Engineering Purpose</div>
              <div className="text-emerald-100 mt-1 leading-relaxed">{catalogSpec.description}</div>
            </div>
            <div className="col-span-2 rounded-xl bg-[#041418]/90 border border-sky-400/20 p-2.5">
              <div className="text-[10px] uppercase tracking-wider text-sky-300/80">Connected Regions</div>
              <div className="text-white mt-0.5 leading-relaxed">{connected}</div>
            </div>
            <div className="rounded-xl bg-[#041418]/90 border border-amber-400/20 p-2.5">
              <div className="text-[10px] uppercase tracking-wider text-amber-300/80">LeeWay World</div>
              <div className="text-white mt-0.5">{link?.name ?? 'Motherboard District'}</div>
            </div>
            <div className="rounded-xl bg-[#041418]/90 border border-amber-400/20 p-2.5">
              <div className="text-[10px] uppercase tracking-wider text-amber-300/80">Implementation Status</div>
              <div className="text-amber-200 mt-0.5">{record.catalogAssetId.startsWith('motherboard-') ? 'VISUAL_ONLY' : catalogSpec.status}</div>
            </div>
          </div>

          <div className="rounded-xl border border-red-400/25 bg-red-950/20 p-3 text-[11px] leading-relaxed text-red-100/85">
            Operational access restricted. Public visitors receive descriptive information only; telemetry, development tools and administrative controls require authenticated LeeWay authority.
          </div>
        </div>
      </div>
    );
  }

  const isAndroidModel =
    record.catalogAssetId === 'mechanical-android-model' ||
    record.catalogAssetId === 'mechanical-llm-machine';

  const isLightBeing =
    record.catalogAssetId === 'agent-lee-entity' ||
    record.catalogAssetId === 'digital-light-being';

  if (!isAndroidModel && !isLightBeing) return null;

  const runControlledDemo = () => {
    const q = demoPrompt.trim();
    if (isAndroidModel) {
      setDemoOutput(
        `[CONTROLLED DEMONSTRATION — ${record.name}] Visual mechanical entity profile only. Persistent entity ID ${record.instanceId}. Model provider and live inference are UNAVAILABLE; no model response or capability is claimed.`
      );
    } else {
      setDemoOutput(
        `${record.name}: "Welcome to ${worldName}. As a hollow Digital Light Being citizen of the LeeWay Sovereign Ecosystem, I collaborate alongside mechanical Model Androids to keep this district operational."`
      );
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={isAndroidModel ? 'Android Model Identification Card' : 'Digital Citizen Identification Card'}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4"
    >
      <div
        className={`w-full max-w-[520px] rounded-2xl studio-panel-strong border p-5 text-emerald-50 shadow-2xl space-y-4 ${
          isAndroidModel ? 'border-sky-400/55' : 'border-emerald-400/55'
        }`}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <span
              className={`w-11 h-11 rounded-xl flex items-center justify-center border shrink-0 ${
                isAndroidModel
                  ? 'bg-sky-500/15 border-sky-400/50 text-sky-300'
                  : 'bg-emerald-500/15 border-emerald-400/50 text-amber-300'
              }`}
            >
              {isAndroidModel ? <Bot className="w-5 h-5" /> : <Sparkles className="w-5 h-5" />}
            </span>
            <div>
              <div
                className={`text-[10px] font-bold uppercase tracking-[0.2em] ${
                  isAndroidModel ? 'text-sky-300' : 'text-amber-300'
                }`}
              >
                {isAndroidModel
                  ? 'ANDROID MODEL IDENTIFICATION CARD'
                  : 'DIGITAL CITIZEN IDENTIFICATION CARD'}
              </div>
              <h2 className="font-display text-lg font-bold text-white leading-snug">
                {record.name}
              </h2>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close card"
            className="p-1.5 rounded-lg text-emerald-300/75 hover:text-white hover:bg-emerald-950"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {isAndroidModel ? (
          <div className="grid grid-cols-2 gap-2.5 text-xs">
            <div className="rounded-xl bg-[#041418]/90 border border-sky-400/20 p-2.5">
              <div className="text-[10px] uppercase tracking-wider text-sky-300/80">Entity Class</div>
              <div className="font-semibold text-white mt-0.5">Mechanical Compute Android</div>
            </div>
            <div className="rounded-xl bg-[#041418]/90 border border-sky-400/20 p-2.5">
              <div className="text-[10px] uppercase tracking-wider text-sky-300/80">Runtime State</div>
              <div className="font-semibold text-amber-200 mt-0.5 flex items-center gap-1.5">
                <Activity className="w-3.5 h-3.5 text-sky-300" />
                <span>MODEL_UNAVAILABLE · Visual Entity</span>
              </div>
            </div>
            <div className="rounded-xl bg-[#041418]/90 border border-sky-400/20 p-2.5">
              <div className="text-[10px] uppercase tracking-wider text-sky-300/80">Model / Provider</div>
              <div className="font-mono-data text-emerald-100 mt-0.5">Unverified · LeeWay Visual Profile</div>
            </div>
            <div className="rounded-xl bg-[#041418]/90 border border-sky-400/20 p-2.5">
              <div className="text-[10px] uppercase tracking-wider text-sky-300/80">Assigned Facility</div>
              <div className="font-semibold text-white mt-0.5 truncate">{worldName}</div>
            </div>
            <div className="rounded-xl bg-[#041418]/90 border border-violet-400/20 p-2.5">
              <div className="text-[10px] uppercase tracking-wider text-violet-300/80">Persistent ID</div>
              <div className="font-mono-data text-amber-200 mt-0.5 truncate">{record.instanceId}</div>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-2.5 text-xs">
            <div className="rounded-xl bg-[#041610]/90 border border-emerald-400/20 p-2.5">
              <div className="text-[10px] uppercase tracking-wider text-emerald-300/80">Entity Class</div>
              <div className="font-semibold text-white mt-0.5">Hollow Digital Light Being</div>
            </div>
            <div className="rounded-xl bg-[#041610]/90 border border-emerald-400/20 p-2.5">
              <div className="text-[10px] uppercase tracking-wider text-emerald-300/80">Assigned World</div>
              <div className="font-semibold text-amber-200 mt-0.5 truncate">{worldName}</div>
            </div>
            <div className="rounded-xl bg-[#041610]/90 border border-emerald-400/20 p-2.5">
              <div className="text-[10px] uppercase tracking-wider text-emerald-300/80">Citizen Role</div>
              <div className="font-semibold text-white mt-0.5">
                {record.catalogAssetId === 'agent-lee-entity'
                  ? 'Principal Ecosystem Correspondent'
                  : 'Sovereign District Specialist'}
              </div>
            </div>
            <div className="rounded-xl bg-[#041610]/90 border border-emerald-400/20 p-2.5">
              <div className="text-[10px] uppercase tracking-wider text-emerald-300/80">Governance</div>
              <div className="font-semibold text-emerald-200 mt-0.5 flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>LeeWay Agent Skills</span>
              </div>
            </div>
            <div className="rounded-xl bg-[#041610]/90 border border-violet-400/20 p-2.5">
              <div className="text-[10px] uppercase tracking-wider text-violet-300/80">Persistent ID</div>
              <div className="font-mono-data text-amber-200 mt-0.5 truncate">{record.instanceId}</div>
            </div>
            <div className="rounded-xl bg-[#041610]/90 border border-amber-400/20 p-2.5">
              <div className="text-[10px] uppercase tracking-wider text-amber-300/80">Communication</div>
              <div className="font-semibold text-amber-200 mt-0.5">SCRIPTED_ONLY</div>
            </div>
          </div>
        )}

        <div className="rounded-xl bg-[#030d0b]/90 border border-emerald-400/20 p-3 space-y-2.5">
          <div className="flex items-center gap-1.5 text-[11px] font-semibold text-emerald-200">
            {isAndroidModel ? <Cpu className="w-3.5 h-3.5 text-sky-300" /> : <MessageSquare className="w-3.5 h-3.5 text-amber-300" />}
            <span>
              {isAndroidModel
                ? 'Controlled Model Demonstration'
                : 'Speak with Digital Light Being Citizen'}
            </span>
          </div>
          <div className="flex gap-2">
            <input
              type="text"
              value={demoPrompt}
              onChange={(e) => setDemoPrompt(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') runControlledDemo();
              }}
              placeholder={
                isAndroidModel
                  ? 'Query model specs or run controlled demo...'
                  : 'Ask about this world or department...'
              }
              className="flex-1 px-3 py-1.5 rounded-lg text-xs bg-[#061813] border border-emerald-400/25 text-white placeholder:text-emerald-300/50 focus:outline-none focus:border-amber-300/70"
            />
            <button
              type="button"
              onClick={runControlledDemo}
              className="px-3.5 py-1.5 rounded-lg text-xs font-bold leeway-gold-btn shrink-0"
            >
              Send
            </button>
          </div>
          {demoOutput && (
            <p className="text-[11.5px] text-emerald-100/90 leading-relaxed bg-[#061813]/85 rounded-lg p-2.5 border border-emerald-400/20">
              {demoOutput}
            </p>
          )}
        </div>

        <div className="flex items-center justify-end gap-2 pt-1">
          {!isAndroidModel && (
            <button
              type="button"
              onClick={() => {
                onClose();
                onSummonAgentLee();
              }}
              className="px-4 py-2 rounded-full text-xs font-bold leeway-gold-btn"
            >
              Open Agent Lee Guide
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
