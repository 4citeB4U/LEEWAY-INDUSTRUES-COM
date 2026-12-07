/*
LEEWAY HEADER — DO NOT REMOVE
REGION: LEEWAY.ECOSYSTEM.TABLET
TAG: LEEWAY.ECOSYSTEM.TABLET.EMBEDDED_WIDGET_WINDOW
5WH:
WHAT = Present a LeeWay application widget or full commercial page over the 3D ecosystem.
WHY = Let visitors inspect the real application UI without leaving the Motherboard or world.
WHO = LeeWay Sovereign Ecosystem application under Creator authority.
WHERE = src/components/WidgetWindow.tsx
WHEN = 2026-11-30
HOW = Host the selected local or published UI in a dismissible, accessible iframe window.
LICENSE = No license declaration is present in this repository.
*/

import React, { useEffect, useRef, useState } from 'react';
import { Maximize2, Minimize2, X } from 'lucide-react';
import { LOCAL_AGENT_TABLET_ORIGIN } from '../ecosystem/agentTablet';

export interface WidgetWindowMessage {
  type: 'leeway:journey-narration';
  requestId: number;
  text: string;
}

interface WidgetWindowProps {
  title: string;
  src: string;
  allow?: string;
  notice?: string;
  message?: WidgetWindowMessage;
  fullScreen?: boolean;
  onClose: () => void;
}

export const WidgetWindow: React.FC<WidgetWindowProps> = ({
  title,
  src,
  allow,
  notice,
  message,
  fullScreen = false,
  onClose,
}) => {
  const iframeRef = useRef<HTMLIFrameElement | null>(null);
  const windowRef = useRef<HTMLElement | null>(null);
  const dragOffsetRef = useRef<{ x: number; y: number } | null>(null);
  const [loadedSrc, setLoadedSrc] = useState<string | null>(null);
  const [frameStatus, setFrameStatus] = useState<'loading' | 'loaded' | 'failed'>('loading');
  const [position, setPosition] = useState<{ left: number; top: number } | null>(null);
  const [minimized, setMinimized] = useState(false);
  const [maximized, setMaximized] = useState(fullScreen);

  useEffect(() => {
    setLoadedSrc(null);
    setFrameStatus('loading');
    setMinimized(false);
    setMaximized(fullScreen);
    setPosition(null);
    const timeout = window.setTimeout(() => {
      setFrameStatus((status) => (status === 'loading' ? 'failed' : status));
    }, 12000);
    return () => window.clearTimeout(timeout);
  }, [fullScreen, src]);

  useEffect(() => {
    if (!message || loadedSrc !== src) return;
    if (new URL(src, window.location.href).origin !== LOCAL_AGENT_TABLET_ORIGIN) return;
    iframeRef.current?.contentWindow?.postMessage(message, LOCAL_AGENT_TABLET_ORIGIN);
  }, [loadedSrc, message, src]);

  const startDrag = (event: React.PointerEvent<HTMLDivElement>) => {
    if (maximized || event.button !== 0) return;
    if (event.target instanceof Element && event.target.closest('button, a')) return;
    const rect = windowRef.current?.getBoundingClientRect();
    if (!rect) return;
    dragOffsetRef.current = { x: event.clientX - rect.left, y: event.clientY - rect.top };
    if (!position) setPosition({ left: rect.left, top: rect.top });
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const moveWindow = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!dragOffsetRef.current) return;
    const left = event.clientX - dragOffsetRef.current.x;
    const top = event.clientY - dragOffsetRef.current.y;
    setPosition({
      left: Math.max(8, Math.min(left, window.innerWidth - 220)),
      top: Math.max(8, Math.min(top, window.innerHeight - 64)),
    });
  };

  const finishDrag = (event: React.PointerEvent<HTMLDivElement>) => {
    dragOffsetRef.current = null;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
  };

  const floatingPosition =
    position && !maximized
      ? {
          position: 'fixed' as const,
          left: position.left,
          top: position.top,
          right: 'auto',
          bottom: 'auto',
        }
      : undefined;

  return (
    <div
      className={`pointer-events-none fixed inset-0 z-[70] flex items-center justify-end ${
        maximized ? 'p-0' : 'p-2 sm:p-5'
      }`}
      role="dialog"
      aria-modal="false"
      aria-label={title}
    >
      <section
        ref={windowRef}
        style={{
          ...floatingPosition,
          resize: minimized || maximized ? 'none' : 'both',
          overflow: minimized ? 'hidden' : 'auto',
          maxWidth: maximized ? '100vw' : 'calc(100vw - 1rem)',
          maxHeight: maximized ? '100vh' : 'calc(100vh - 1rem)',
        }}
        className={`pointer-events-auto flex ${
          maximized
            ? 'fixed inset-0 h-screen w-screen rounded-none'
            : minimized
              ? 'h-auto w-[min(96vw,1050px)]'
              : 'h-[min(94vh,900px)] w-[min(96vw,1050px)] sm:h-[min(88vh,900px)] sm:w-[min(78vw,1050px)]'
        } flex-col border border-cyan-300/50 bg-[#050b12]/95 shadow-[0_24px_90px_rgba(0,0,0,.7),0_0_30px_rgba(34,211,238,.22)] backdrop-blur-sm ${
          maximized ? '' : 'rounded-2xl'
        }`}
      >
        <header
          onPointerDown={startDrag}
          onPointerMove={moveWindow}
          onPointerUp={finishDrag}
          onPointerCancel={finishDrag}
          className="flex shrink-0 touch-none items-center justify-between gap-3 border-b border-cyan-300/20 bg-[#081725] px-4 py-3 sm:px-5"
        >
          <div className="min-w-0">
            <div className="text-[9px] font-bold uppercase tracking-[0.2em] text-cyan-300/80">
              In-site application preview
            </div>
            <h2 className="truncate text-sm font-bold text-white sm:text-base">{title}</h2>
            {notice && <p className="mt-1 max-w-3xl text-[10px] leading-4 text-slate-300">{notice}</p>}
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setMinimized((value) => !value);
                setMaximized(false);
              }}
              aria-label={minimized ? `Restore ${title}` : `Minimize ${title}`}
              className="rounded-lg border border-white/15 p-2 text-slate-200 hover:bg-white/10"
            >
              <Minimize2 className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => {
                setMaximized((value) => !value);
                setMinimized(false);
              }}
              aria-label={maximized ? `Exit full screen for ${title}` : `Maximize ${title}`}
              className="rounded-lg border border-white/15 p-2 text-slate-200 hover:bg-white/10"
            >
              {maximized ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label={`Close ${title}`}
              className="rounded-lg border border-white/15 p-2 text-slate-200 hover:bg-white/10"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </header>
        {!minimized && (
          <div className="relative min-h-0 flex-1 bg-[#07111a]">
            {frameStatus !== 'loaded' && (
              <div
                className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 p-6 text-center"
                role={frameStatus === 'failed' ? 'alert' : 'status'}
              >
                <h3 className="text-sm font-semibold text-cyan-100">
                  {frameStatus === 'failed' ? 'Widget could not load here' : `Loading ${title}…`}
                </h3>
                <p className="max-w-lg text-xs leading-relaxed text-slate-300">
                  {frameStatus === 'failed'
                    ? 'The application did not finish loading inside this site. It may be temporarily unavailable or may block embedded previews.'
                    : 'The application preview is starting. This window will show an explicit message if it cannot load.'}
                </p>
              </div>
            )}
            <iframe
              ref={iframeRef}
              key={src}
              src={src}
              title={title}
              loading="eager"
              onLoad={() => {
                setLoadedSrc(src);
                setFrameStatus('loaded');
              }}
              onError={() => setFrameStatus('failed')}
              referrerPolicy="strict-origin-when-cross-origin"
              allow={allow}
              allowFullScreen
              className="absolute inset-0 h-full w-full border-0 bg-[#020408]"
              style={{ visibility: frameStatus === 'loaded' ? 'visible' : 'hidden' }}
            />
          </div>
        )}
      </section>
    </div>
  );
};
