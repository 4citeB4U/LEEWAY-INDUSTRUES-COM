import React, { useEffect, useRef, useState } from 'react';
import {
  ExternalLink,
  GripHorizontal,
  Maximize2,
  Minimize2,
  Minus,
  RefreshCw,
  Tablet,
  X,
} from 'lucide-react';

export const LEEWAY_VIRTUAL_TABLET_URL =
  'https://4citeb4u.github.io/Leeway-Agent-Virtual-Tablet/';

interface FloatingTabletWidgetProps {
  isOpen: boolean;
  onClose: () => void;
}

export const FloatingTabletWidget: React.FC<FloatingTabletWidgetProps> = ({
  isOpen,
  onClose,
}) => {
  const [minimized, setMinimized] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [reloadNonce, setReloadNonce] = useState(0);
  const [pos, setPos] = useState<{ x: number; y: number }>({ x: 84, y: 74 });
  const dragRef = useRef<{
    dragging: boolean;
    startX: number;
    startY: number;
    origX: number;
    origY: number;
  }>({ dragging: false, startX: 0, startY: 0, origX: 84, origY: 74 });

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      if (!dragRef.current.dragging) return;
      const dx = e.clientX - dragRef.current.startX;
      const dy = e.clientY - dragRef.current.startY;
      setPos({
        x: Math.max(12, Math.min(window.innerWidth - 360, dragRef.current.origX + dx)),
        y: Math.max(12, Math.min(window.innerHeight - 120, dragRef.current.origY + dy)),
      });
    };
    const onUp = () => {
      dragRef.current.dragging = false;
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };
  }, []);

  if (!isOpen) return null;

  if (minimized) {
    return (
      <div className="fixed bottom-16 right-5 z-50 pointer-events-auto">
        <div className="rounded-full leeway-glass-card border border-amber-400/55 shadow-2xl px-3.5 py-2 flex items-center gap-2.5 text-emerald-50">
          <button
            type="button"
            onClick={() => setMinimized(false)}
            className="flex items-center gap-2 text-xs font-bold text-amber-200 hover:text-white"
          >
            <Tablet className="w-4 h-4 text-emerald-300" />
            <span>LeeWay Virtual Tablet</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Virtual Tablet"
            className="p-1 rounded-full text-emerald-300/75 hover:text-white hover:bg-emerald-950"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    );
  }

  const containerStyle: React.CSSProperties = expanded
    ? {
        inset: '24px',
        width: 'calc(100vw - 48px)',
        height: 'calc(100vh - 48px)',
      }
    : {
        left: `${pos.x}px`,
        top: `${pos.y}px`,
        width: 'min(92vw, 880px)',
        height: 'min(76vh, 610px)',
      };

  return (
    <div
      role="dialog"
      aria-label="LeeWay Agent Virtual Tablet"
      style={containerStyle}
      className="fixed z-50 pointer-events-auto flex flex-col rounded-[26px] bg-[#04110d]/96 border-2 border-amber-400/55 shadow-[0_24px_70px_rgba(0,0,0,0.82),0_0_32px_rgba(16,185,129,0.22)] overflow-hidden"
    >
      {/* Draggable Sleek Sovereign Tablet Bezel Header */}
      <div
        onPointerDown={(e) => {
          if (expanded) return;
          if ((e.target as HTMLElement).closest('button, a')) return;
          dragRef.current = {
            dragging: true,
            startX: e.clientX,
            startY: e.clientY,
            origX: pos.x,
            origY: pos.y,
          };
        }}
        className={`flex items-center justify-between gap-3 px-4 py-2.5 bg-gradient-to-r from-[#071f18] via-[#0a2a21] to-[#071c16] border-b border-emerald-400/25 select-none ${
          expanded ? '' : 'cursor-grab active:cursor-grabbing'
        }`}
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="w-7 h-7 rounded-lg bg-amber-400/15 border border-amber-300/45 flex items-center justify-center text-amber-300 shrink-0">
            <Tablet className="w-4 h-4" />
          </span>
          <div className="min-w-0">
            <div className="font-display text-xs font-bold tracking-[0.12em] text-amber-200 uppercase truncate">
              LeeWay Agent Virtual Tablet
            </div>
            <div className="text-[10px] text-emerald-300/75 truncate">
              Live Interactive Preview · 4citeb4u.github.io/Leeway-Agent-Virtual-Tablet
            </div>
          </div>
          {!expanded && (
            <GripHorizontal className="w-4 h-4 text-emerald-300/45 hidden sm:block ml-1 shrink-0" />
          )}
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={() => setReloadNonce((n) => n + 1)}
            title="Reload Virtual Tablet"
            className="p-1.5 rounded-lg text-emerald-200/80 hover:text-white hover:bg-emerald-950"
          >
            <RefreshCw className="w-3.5 h-3.5" />
          </button>
          <a
            href={LEEWAY_VIRTUAL_TABLET_URL}
            target="_blank"
            rel="noopener noreferrer"
            title="Open GitHub Pages Tablet in New Tab"
            className="p-1.5 rounded-lg text-emerald-200/80 hover:text-amber-200 hover:bg-emerald-950"
          >
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
          <button
            type="button"
            onClick={() => setMinimized(true)}
            title="Minimize Tablet Widget"
            className="p-1.5 rounded-lg text-emerald-200/80 hover:text-white hover:bg-emerald-950"
          >
            <Minus className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setExpanded((v) => !v)}
            title={expanded ? 'Restore Floating Size' : 'Expand Tablet Fullscreen'}
            className="p-1.5 rounded-lg text-emerald-200/80 hover:text-white hover:bg-emerald-950"
          >
            {expanded ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
          </button>
          <button
            type="button"
            onClick={onClose}
            title="Close Virtual Tablet"
            className="p-1.5 rounded-lg text-emerald-200/80 hover:text-rose-300 hover:bg-rose-950/50"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Live GitHub Pages Interactive Tablet Iframe */}
      <div className="flex-1 min-h-0 bg-[#020806] relative p-1.5">
        <iframe
          key={reloadNonce}
          src={LEEWAY_VIRTUAL_TABLET_URL}
          title="LeeWay Agent Virtual Tablet Live Preview"
          allow="microphone; camera; autoplay; clipboard-read; clipboard-write; fullscreen"
          className="w-full h-full rounded-[18px] border border-emerald-400/20 bg-black"
        />
      </div>

      {/* Subtle Bottom Tablet Chin Indicator */}
      <div className="px-4 py-1.5 bg-[#04110d] border-t border-emerald-400/15 flex items-center justify-between text-[10px] text-emerald-300/65">
        <span>Drag header bar to reposition widget over the 3D world</span>
        <span className="font-mono-data text-amber-300/80">LIVE GITHUB PAGES</span>
      </div>
    </div>
  );
};
