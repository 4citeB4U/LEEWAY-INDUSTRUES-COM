import React, { useMemo, useState } from 'react';
import {
  ArrowRightLeft,
  ChevronLeft,
  ChevronRight,
  Crosshair,
  MessageSquare,
  Star,
  X,
} from 'lucide-react';
import { LightformClass, SyntheticLightform } from '../ecosystem/lightformEngine';
import { sovereignStore } from '../ecosystem/sovereignStore';
import { WorldDefinition } from '../ecosystem/worldEngine';

interface WorkstationModalProps {
  lightform: SyntheticLightform | null;
  lightforms: SyntheticLightform[];
  worlds: WorldDefinition[];
  isCreator: boolean;
  onClose: () => void;
  onSelectLightform: (lf: SyntheticLightform) => void;
  onEnterWorld: (world: WorldDefinition) => void;
  onExitToOverworld: () => void;
}

const LightformPortraitSVG: React.FC<{ lightform: SyntheticLightform }> = ({ lightform }) => {
  const { primaryColor, secondaryColor, coreGeometry, orbitalRings, harmonicHz } =
    lightform.visualDna;
  const seed = lightform.numericSeed;

  return (
    <svg
      viewBox="0 0 140 170"
      className="h-full w-full rounded-lg border border-white/15"
      role="img"
      aria-label={`Synthetic Lightform VisualDNA signature for ${lightform.designation}`}
    >
      <defs>
        <linearGradient id={`lf-bg-${lightform.lightformId}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#071926" />
          <stop offset="100%" stopColor="#03070c" />
        </linearGradient>
        <radialGradient id={`lf-glow-${lightform.lightformId}`} cx="50%" cy="46%" r="50%">
          <stop offset="0%" stopColor={primaryColor} stopOpacity="0.72" />
          <stop offset="55%" stopColor={secondaryColor} stopOpacity="0.22" />
          <stop offset="100%" stopColor={primaryColor} stopOpacity="0" />
        </radialGradient>
      </defs>

      <rect width="140" height="170" fill={`url(#lf-bg-${lightform.lightformId})`} />
      <rect width="140" height="170" fill={`url(#lf-glow-${lightform.lightformId})`} />

      {/* Harmonic Circuit Lattice */}
      <g stroke={primaryColor} strokeOpacity="0.24" strokeWidth="1" fill="none">
        <path d="M10 22 H42 L52 32 H130" />
        <path d="M10 140 H40 L52 128 H130" />
        <line x1="70" y1="8" x2="70" y2="152" strokeDasharray="3 4" />
      </g>

      {/* Non-Human Orbital Energy Rings */}
      {Array.from({ length: orbitalRings }).map((_, idx) => {
        const rx = 38 + idx * 8;
        const ry = 14 + idx * 5;
        const rot = (idx * 42 + (seed % 30)) - 25;
        return (
          <ellipse
            key={idx}
            cx="70"
            cy="78"
            rx={rx}
            ry={ry}
            transform={`rotate(${rot} 70 78)`}
            fill="none"
            stroke={idx % 2 === 0 ? primaryColor : secondaryColor}
            strokeOpacity="0.72"
            strokeWidth="1.6"
          />
        );
      })}

      {/* Wing Shards */}
      <polygon
        points="20,76 46,62 46,90"
        fill={secondaryColor}
        fillOpacity="0.45"
        stroke={primaryColor}
        strokeWidth="1.2"
      />
      <polygon
        points="120,76 94,62 94,90"
        fill={secondaryColor}
        fillOpacity="0.45"
        stroke={primaryColor}
        strokeWidth="1.2"
      />

      {/* Crystalline Lightform Core Geometry */}
      {coreGeometry === 'octahedron' || coreGeometry === 'stellated' ? (
        <polygon
          points="70,30 98,78 70,124 42,78"
          fill={primaryColor}
          fillOpacity="0.45"
          stroke={secondaryColor}
          strokeWidth="2"
        />
      ) : coreGeometry === 'prism' ? (
        <polygon
          points="70,28 102,94 70,122 38,94"
          fill={primaryColor}
          fillOpacity="0.45"
          stroke={secondaryColor}
          strokeWidth="2"
        />
      ) : (
        <polygon
          points="70,32 95,49 95,99 70,118 45,99 45,49"
          fill={primaryColor}
          fillOpacity="0.42"
          stroke={secondaryColor}
          strokeWidth="2"
        />
      )}

      {/* Inner Resonant Singularity */}
      <circle cx="70" cy="78" r="10" fill="#ffffff" fillOpacity="0.92" />
      <circle cx="70" cy="78" r="16" fill="none" stroke={primaryColor} strokeWidth="1.5" />

      <text
        x="70"
        y="158"
        textAnchor="middle"
        fill={secondaryColor}
        fontSize="8"
        fontFamily="JetBrains Mono, monospace"
      >
        {harmonicHz} Hz · {coreGeometry.toUpperCase()}
      </text>
    </svg>
  );
};

const Pdf417BarcodeSVG: React.FC<{ seed: number }> = ({ seed }) => {
  const cols = 48;
  const rows = 6;
  const cells: Array<{ x: number; y: number; w: number }> = [];
  let s = seed * 7919 + 101;
  const next = () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (c < 2 || c > cols - 3 || next() > 0.44) {
        cells.push({
          x: c * 5,
          y: r * 4,
          w: c < 2 || c > cols - 3 ? 3.5 : 2 + Math.floor(next() * 2.5),
        });
      }
    }
  }

  return (
    <svg viewBox={`0 0 ${cols * 5} ${rows * 4}`} className="h-6 w-full" aria-hidden="true">
      {cells.map((cell, idx) => (
        <rect
          key={idx}
          x={cell.x}
          y={cell.y}
          width={cell.w}
          height={3.2}
          fill="#cbd5e1"
          fillOpacity="0.88"
        />
      ))}
    </svg>
  );
};

type FilterTab = 'all' | LightformClass;

const FILTER_TABS: Array<{ id: FilterTab; label: string }> = [
  { id: 'all', label: 'All Lightforms' },
  { id: 'Overseer', label: 'Overseers' },
  { id: 'Architect', label: 'Architects' },
  { id: 'Specialist', label: 'Specialists' },
  { id: 'Courier', label: 'Couriers' },
  { id: 'Arbiter', label: 'Arbiters' },
];

export const WorkstationModal: React.FC<WorkstationModalProps> = ({
  lightform,
  lightforms,
  worlds,
  isCreator,
  onClose,
  onSelectLightform,
  onEnterWorld,
  onExitToOverworld,
}) => {
  const [filterTab, setFilterTab] = useState<FilterTab>('all');
  const [transferWorldId, setTransferWorldId] = useState<string>('');
  const [transferNotice, setTransferNotice] = useState<string | null>(null);

  const filteredList = useMemo(() => {
    if (filterTab === 'all') return lightforms;
    return lightforms.filter((lf) => lf.entityClass === filterTab);
  }, [filterTab, lightforms]);

  if (!lightform) return null;

  const liveLightform =
    lightforms.find((l) => l.lightformId === lightform.lightformId) ?? lightform;

  const activeList = filteredList.some((p) => p.lightformId === liveLightform.lightformId)
    ? filteredList
    : lightforms;
  const currentIdx = Math.max(
    0,
    activeList.findIndex((p) => p.lightformId === liveLightform.lightformId),
  );
  const prevLf = activeList[(currentIdx - 1 + activeList.length) % activeList.length];
  const nextLf = activeList[(currentIdx + 1) % activeList.length];

  const currentWorld =
    worlds.find((w) => w.worldId === liveLightform.currentWorldId) ?? null;

  const assignableWorlds = worlds.filter(
    (w) => w.accessControl !== 'creator' || isCreator,
  );
  const selectedTransferTarget =
    transferWorldId || assignableWorlds[0]?.worldId || '';

  const mrzTop = `I<LWY${liveLightform.licenseNumber.replace(/-/g, '')}<<${liveLightform.lightformId.replace(/-/g, '')}<<<<<<<`.slice(
    0,
    40,
  );
  const mrzBottom = `${liveLightform.designation
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '<')}<<${liveLightform.currentWorldName
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '<')}<<<<<<<`.slice(0, 40);

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center overflow-y-auto bg-black/75 p-4"
      role="dialog"
      aria-modal="true"
      aria-label={`${liveLightform.designation} local preview profile`}
    >
      <div className="w-full max-w-2xl overflow-hidden rounded-2xl border border-cyan-400/35 bg-[#081018] shadow-2xl">
        {/* Local Lightform Preview Profile */}
        <div className="flex items-center justify-between border-b border-cyan-400/20 bg-[#0c1b29] px-5 py-3">
          <div className="flex flex-wrap items-center gap-2 text-xs font-semibold tracking-wide text-cyan-200">
            <span>LEEWAY PROTOTYPE</span>
            <span aria-hidden="true" className="text-slate-500">·</span>
            <span className="text-slate-300">SYNTHETIC LIGHTFORM PREVIEW RECORD</span>
            <span aria-hidden="true" className="text-slate-500">·</span>
            <span className="inline-flex items-center gap-1 text-amber-300">
              <Star className="h-3 w-3 fill-amber-300" />
              DEMO ID · NOT VERIFIED
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Lightform preview profile"
            className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-white/10 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Registry Filter Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 bg-[#060c13] px-5 py-2">
          <div className="flex flex-wrap items-center gap-1">
            {FILTER_TABS.map((tab) => {
              const active = filterTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    setFilterTab(tab.id);
                    const subset =
                      tab.id === 'all'
                        ? lightforms
                        : lightforms.filter((lf) => lf.entityClass === tab.id);
                    if (
                      subset.length > 0 &&
                      !subset.some((lf) => lf.lightformId === liveLightform.lightformId)
                    ) {
                      onSelectLightform(subset[0]);
                    }
                  }}
                  className={`whitespace-nowrap rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                    active
                      ? 'bg-cyan-500/20 text-cyan-200 ring-1 ring-cyan-400/40'
                      : 'text-slate-400 hover:bg-white/[0.06] hover:text-slate-200'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
          <span className="font-mono text-xs text-slate-400 tabular-nums">
            {currentIdx + 1} / {activeList.length}
          </span>
        </div>

        {/* Main Card Body */}
        <div className="max-h-[75vh] overflow-y-auto p-5">
          <p className="mb-4 rounded-lg border border-amber-300/25 bg-amber-500/[.06] px-3 py-2 text-[11px] leading-relaxed text-amber-100">
            These profiles and identifiers are browser-local demonstration data. They do not verify a
            person, employment, credentials, or production access.
          </p>
          {/* Spoken Greeting Response */}
          <div className="mb-4 flex items-start gap-2.5 rounded-xl border border-emerald-400/25 bg-emerald-950/30 px-3.5 py-2.5">
            <MessageSquare className="mt-0.5 h-4 w-4 shrink-0 text-emerald-300" />
            <div className="min-w-0 text-xs leading-relaxed text-emerald-100">
              <span className="font-semibold text-emerald-300">{liveLightform.designation}:</span>{' '}
              <span>&ldquo;{liveLightform.greeting}&rdquo;</span>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-[148px_1fr]">
            <div className="mx-auto w-36 sm:w-full">
              <LightformPortraitSVG lightform={liveLightform} />
            </div>

            <div className="min-w-0 space-y-2.5">
              <div>
                <div className="flex flex-wrap items-center gap-1.5 text-xs text-slate-400">
                  <span>{liveLightform.entityClass} Lightform</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono text-cyan-300">{liveLightform.lightformId}</span>
                </div>
                <h2 className="mt-0.5 text-lg font-bold tracking-tight text-white">
                  {liveLightform.designation}
                </h2>
                <div className="text-xs font-medium text-cyan-300">{liveLightform.roleTitle}</div>
              </div>

              <div className="grid grid-cols-2 gap-x-4 gap-y-2 border-y border-white/10 py-2.5 text-xs">
                <div>
                  <div className="text-slate-400">Demo Record ID</div>
                  <div className="font-mono mt-0.5 font-semibold text-amber-300">
                    {liveLightform.licenseNumber}
                  </div>
                </div>
                <div>
                  <div className="text-slate-400">Demo Class Label</div>
                  <div className="font-mono mt-0.5 font-semibold text-slate-100">
                    {liveLightform.classTier}
                  </div>
                </div>
                <div>
                  <div className="text-slate-400">Origin World</div>
                  <div className="mt-0.5 truncate text-slate-200">
                    {liveLightform.originWorldName}
                  </div>
                </div>
                <div>
                  <div className="text-slate-400">Current Assignment</div>
                  <div className="mt-0.5 truncate font-semibold text-emerald-300">
                    {liveLightform.currentWorldName}
                  </div>
                </div>
                <div className="col-span-2">
                  <div className="text-slate-400">Prototype Capability Labels</div>
                  <div className="font-mono mt-0.5 text-cyan-200">
                    {liveLightform.verifiedCapabilities.join(' · ')}
                  </div>
                </div>
              </div>

              <Pdf417BarcodeSVG seed={liveLightform.numericSeed} />
            </div>
          </div>

          {/* Browser-Local Cross-World Assignment Control */}
          <div className="mt-4 rounded-xl border border-white/10 bg-[#060d15] p-3.5">
            <div className="flex items-center gap-2 text-xs font-semibold text-cyan-200">
              <ArrowRightLeft className="h-3.5 w-3.5" />
              <span>Reassign Local Demo Profile</span>
            </div>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <select
                value={selectedTransferTarget}
                onChange={(e) => setTransferWorldId(e.target.value)}
                className="min-w-[200px] flex-1 rounded-lg border border-white/15 bg-[#04090e] px-3 py-1.5 text-xs text-white"
              >
                {assignableWorlds.map((w) => (
                  <option key={w.worldId} value={w.worldId}>
                    {w.worldDesignation}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={() => {
                  const res = sovereignStore.assignLightformMission({
                    lightformId: liveLightform.lightformId,
                    targetWorldId: selectedTransferTarget,
                    taskTitle: `${liveLightform.roleTitle} Cross-World Ops`,
                    source: 'world',
                  });
                  setTransferNotice(
                    res.ok
                        ? `Saved a local demo assignment for ${liveLightform.lightformId} to ${res.mission?.targetWorldName}.`
                      : res.error ?? 'Reassignment blocked.',
                  );
                }}
                className="rounded-lg bg-emerald-500/20 px-3 py-1.5 text-xs font-semibold text-emerald-200 ring-1 ring-emerald-400/40 hover:bg-emerald-500/30"
              >
                Dispatch Lightform
              </button>
            </div>
            {transferNotice && (
              <div className="mt-2 text-xs text-emerald-300">{transferNotice}</div>
            )}

            {/* Continuity Assignment History */}
            <div className="mt-3 border-t border-white/10 pt-2">
              <div className="text-[11px] font-medium text-slate-400">
                Local Demo Assignment History ({liveLightform.assignmentHistory.length})
              </div>
              <div className="mt-1 max-h-20 space-y-1 overflow-y-auto text-[11px] text-slate-300">
                {liveLightform.assignmentHistory.map((h, i) => (
                  <div key={`${h.assignedAt}-${i}`} className="truncate font-mono">
                    {h.worldName} · {h.roleTitle}
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* MRZ */}
          <div className="mt-3 rounded-lg border border-white/10 bg-[#04090e] px-3 py-2 font-mono text-[11px] leading-relaxed tracking-wider text-slate-400">
            <div className="truncate">{mrzTop}</div>
            <div className="truncate">{mrzBottom}</div>
          </div>

          {/* Footer Navigation */}
          <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setTransferNotice(null);
                  onSelectLightform(prevLf);
                }}
                className="flex items-center gap-1 whitespace-nowrap rounded-lg border border-white/12 bg-white/[0.04] px-3 py-1.5 text-xs font-medium text-slate-200 transition-colors hover:bg-white/10"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
                <span>Prev</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setTransferNotice(null);
                  onSelectLightform(nextLf);
                }}
                className="flex items-center gap-1 whitespace-nowrap rounded-lg border border-white/12 bg-white/[0.04] px-3 py-1.5 text-xs font-medium text-slate-200 transition-colors hover:bg-white/10"
              >
                <span>Next</span>
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>

            <button
              type="button"
              onClick={() => {
                if (
                  currentWorld &&
                  (currentWorld.accessControl !== 'creator' || isCreator)
                ) {
                  onEnterWorld(currentWorld);
                } else {
                  onExitToOverworld();
                }
                onClose();
              }}
              className="flex items-center gap-1.5 whitespace-nowrap rounded-lg bg-cyan-500/20 px-3.5 py-1.5 text-xs font-semibold text-cyan-200 ring-1 ring-cyan-400/40 transition-colors hover:bg-cyan-500/30"
            >
              <Crosshair className="h-3.5 w-3.5" />
              <span>
                {currentWorld && (currentWorld.accessControl !== 'creator' || isCreator)
                  ? `Visit ${currentWorld.worldDesignation}`
                  : 'View Main Universe'}
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
