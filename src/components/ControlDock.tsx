/*
LEEWAY HEADER — DO NOT REMOVE
REGION: LEEWAY.ECOSYSTEM.INTERACTION
TAG: LEEWAY.ECOSYSTEM.INTERACTION.CONTROL_DOCK
5WH:
WHAT = Render navigation, scene controls, and status actions for the ecosystem.
WHY = Make authorized 3D-world and Master Tablet controls accessible to the user.
WHO = LeeWay Sovereign Ecosystem application under Creator authority.
WHERE = src/components/ControlDock.tsx
WHEN = 2026-11-30
HOW = Bind typed React controls to callbacks supplied by the application scene.
LICENSE = No license declaration is present in this repository.
*/

import React, { useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  Camera,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  CircleDollarSign,
  Compass,
  Feather,
  IdCard,
  Image as ImageIcon,
  Layers,
  LogOut,
  Monitor,
  RotateCcw,
  ShoppingBag,
  Sparkles,
  Tablet,
  type LucideIcon,
  Volume2,
  Zap,
} from 'lucide-react';
import { UserSession } from '../ecosystem/sovereignStore';
import { WorldDefinition } from '../ecosystem/worldEngine';
import { ComponentSpec } from '../world/componentSpecs';
import { WorldFacilityHit } from '../world/independentWorldBuilder';
import { CameraPresetId } from '../world/universeScene';

interface ControlDockProps {
  collapsed: boolean;
  suppressDisplayHint?: boolean;
  onToggleCollapse: () => void;
  cameraPreset: CameraPresetId;
  onSelectCamera: (preset: CameraPresetId) => void;
  explode: number;
  onExplodeChange: (value: number) => void;
  pulseEnabled: boolean;
  onTogglePulse: () => void;
  highGlow: boolean;
  onToggleGlow: () => void;
  autoRotate: boolean;
  onToggleAutoRotate: () => void;
  showReference: boolean;
  onToggleReference: () => void;
  isFlying: boolean;
  onToggleFlight: () => void;
  worlds: WorldDefinition[];
  activeWorld: WorldDefinition | null;
  onEnterWorld: (world: WorldDefinition) => void;
  onExitWorld: () => void;
  onOpenLightforms: () => void;
  onOpenMasterTablet: (tab?: 'apps' | 'marketplace') => void;
  onOpenVirtualTablet: (view: string, title: string) => void;
  onOpenExplain: () => void;
  onOpenJourney: () => void;
  onOpenPricing: () => void;
  onRequestAccess: () => void;
  onSignOut: () => void;
  onSnapshot: () => void;
  session: UserSession | null;
  selectedFacility: WorldFacilityHit | null;
  selectedComponent: ComponentSpec | null;
  onClearSelection: () => void;
}

const CAMERA_OPTIONS: Array<{ id: CameraPresetId; label: string }> = [
  { id: 'hero', label: 'Hero' },
  { id: 'isometric', label: 'Isometric' },
  { id: 'top', label: 'Top' },
  { id: 'macro', label: 'CPU' },
];

interface KnobToggleProps {
  label: string;
  active: boolean;
  icon: LucideIcon;
  activeStyle: string;
  onClick: () => void;
  hint?: string;
}

const KnobToggle: React.FC<KnobToggleProps> = ({
  label,
  active,
  icon: Icon,
  activeStyle,
  onClick,
  hint,
}) => (
  <button
    type="button"
    onClick={onClick}
    aria-pressed={active}
    title={hint}
    className="flex min-w-12 flex-col items-center gap-1 rounded-lg px-1 py-0.5 text-[10px] font-medium text-slate-300 transition-colors hover:bg-white/[0.05]"
  >
    <span
      className={`relative flex h-10 w-10 items-center justify-center rounded-full border bg-[radial-gradient(circle_at_35%_30%,#334155,#101b2a_66%)] shadow-[inset_0_2px_5px_rgba(255,255,255,0.12),0_3px_8px_rgba(0,0,0,0.55)] ${
        active ? activeStyle : 'border-white/15 text-slate-500'
      }`}
    >
      <span
        className={`absolute top-[4px] left-1/2 h-2.5 w-0.5 -translate-x-1/2 rounded-full bg-current transition-transform ${
          active ? 'rotate-[28deg]' : '-rotate-[28deg]'
        }`}
      />
      <span className="mt-1 flex h-6 w-6 items-center justify-center rounded-full bg-black/25">
        <Icon className="h-3.5 w-3.5" />
      </span>
    </span>
    <span>{label}</span>
  </button>
);

interface RotarySliderProps {
  value: number;
  onChange: (value: number) => void;
}

const RotarySlider: React.FC<RotarySliderProps> = ({ value, onChange }) => {
  const percent = Math.round(value * 100);
  const updateFromKey = (event: React.KeyboardEvent<HTMLDivElement>) => {
    let next: number | null = null;
    if (event.key === 'ArrowUp' || event.key === 'ArrowRight') next = value + 0.05;
    if (event.key === 'ArrowDown' || event.key === 'ArrowLeft') next = value - 0.05;
    if (event.key === 'PageUp') next = value + 0.2;
    if (event.key === 'PageDown') next = value - 0.2;
    if (event.key === 'Home') next = 0;
    if (event.key === 'End') next = 1;
    if (next !== null) {
      event.preventDefault();
      onChange(Math.max(0, Math.min(1, next)));
    }
  };

  return (
    <div
      role="slider"
      tabIndex={0}
      aria-label="Motherboard separation"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={percent}
      onKeyDown={updateFromKey}
      onPointerDown={(event) => {
        event.currentTarget.setPointerCapture(event.pointerId);
      }}
      onPointerMove={(event) => {
        if (event.buttons === 1) onChange(Math.max(0, Math.min(1, value - event.movementY / 90)));
      }}
      className="relative flex h-10 w-10 shrink-0 cursor-ns-resize touch-none items-center justify-center rounded-full border border-cyan-400/45 bg-[radial-gradient(circle_at_35%_30%,#334155,#101b2a_66%)] shadow-[inset_0_2px_5px_rgba(255,255,255,0.14),0_3px_8px_rgba(0,0,0,0.55)] outline-none focus-visible:ring-2 focus-visible:ring-cyan-300"
      title="Drag or use arrow keys to adjust separation"
    >
      <span
        className="absolute top-[4px] left-1/2 h-3 w-0.5 -translate-x-1/2 rounded-full bg-cyan-200"
        style={{ transform: `translateX(-50%) rotate(${-135 + value * 270}deg)`, transformOrigin: '50% 16px' }}
      />
      <Layers className="mt-1 h-4 w-4 text-cyan-200" />
    </div>
  );
};

export const ControlDock: React.FC<ControlDockProps> = ({
  collapsed,
  suppressDisplayHint = false,
  onToggleCollapse,
  cameraPreset,
  onSelectCamera,
  explode,
  onExplodeChange,
  pulseEnabled,
  onTogglePulse,
  highGlow,
  onToggleGlow,
  autoRotate,
  onToggleAutoRotate,
  showReference,
  onToggleReference,
  isFlying,
  onToggleFlight,
  worlds,
  activeWorld,
  onEnterWorld,
  onExitWorld,
  onOpenLightforms,
  onOpenMasterTablet,
  onOpenVirtualTablet,
  onOpenExplain,
  onOpenJourney,
  onOpenPricing,
  onRequestAccess,
  onSignOut,
  onSnapshot,
  session,
  selectedFacility,
  selectedComponent,
  onClearSelection,
}) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [displayHintDismissed, setDisplayHintDismissed] = useState(false);
  const displayHintVisible = !displayHintDismissed && !suppressDisplayHint;

  const isCreator = session?.role === 'creator';
  const accessibleWorlds = worlds.filter(
    (w) => w.accessControl !== 'creator' || isCreator,
  );
  const activeIdx = activeWorld
    ? Math.max(0, accessibleWorlds.findIndex((w) => w.worldId === activeWorld.worldId))
    : 0;
  const prevWorld =
    accessibleWorlds[(activeIdx - 1 + accessibleWorlds.length) % Math.max(1, accessibleWorlds.length)];
  const nextWorld =
    accessibleWorlds[(activeIdx + 1) % Math.max(1, accessibleWorlds.length)];

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-2.5 z-20 flex flex-col items-center gap-1.5 px-3 sm:px-4">
      {/* Selected Motherboard Component Readout */}
      {(selectedFacility || selectedComponent) && !collapsed && (
        <div
          className="pointer-events-auto mb-1.5 flex max-w-[min(780px,94vw)] items-center justify-between gap-4 rounded-xl border border-cyan-500/25 bg-[#080e14]/95 px-4 py-2 shadow-xl"
          role="region"
          aria-label="Selected structure details"
        >
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
              <span className="font-semibold text-cyan-300">
                {selectedFacility ? selectedFacility.building.name : selectedComponent?.name}
              </span>
              <span aria-hidden="true">·</span>
              <span>
                {selectedFacility ? selectedFacility.building.role : selectedComponent?.layerLabel}
              </span>
            </div>
            <p className="mt-0.5 truncate text-xs text-slate-300">
              {selectedFacility
                ? selectedFacility.building.description
                : selectedComponent?.description}
            </p>
          </div>
          <button
            type="button"
            onClick={onClearSelection}
            className="shrink-0 whitespace-nowrap rounded-lg border border-white/10 px-2.5 py-1 text-xs font-medium text-slate-300 transition-colors hover:bg-white/10 hover:text-white"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Active Independent World HUD + Unmistakable Return to Main Universe Button */}
      {activeWorld && (
        <div className="pointer-events-auto mb-1.5 flex max-w-[min(920px,95vw)] flex-wrap items-center justify-between gap-2.5 rounded-2xl border border-emerald-400/35 bg-[#071319]/95 px-3.5 py-2 shadow-xl">
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={onExitWorld}
              className="flex items-center gap-1.5 whitespace-nowrap rounded-lg bg-cyan-500/20 px-3 py-1.5 text-xs font-bold text-cyan-100 ring-1 ring-cyan-400/45 transition-colors hover:bg-cyan-500/30"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Back to Main Universe</span>
            </button>
            <img
              src={activeWorld.authenticLogoPath}
              alt=""
              className="h-7 w-7 rounded-lg border border-white/15 object-cover"
            />
            <div className="text-xs">
              <div className="font-bold text-white">{activeWorld.worldDesignation}</div>
              <div className="max-w-[min(520px,72vw)] text-[11px] text-emerald-300">
                {activeWorld.visualIdentity.biomeTitle} · Drag to orbit 360° · Scroll to zoom · WASD / arrows walk · Shift run · F fly
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {prevWorld && nextWorld && accessibleWorlds.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={() => onEnterWorld(prevWorld)}
                  aria-label="Previous world"
                  className="rounded-lg border border-white/10 bg-white/[0.04] p-1.5 text-slate-300 hover:bg-white/10 hover:text-white"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => onEnterWorld(nextWorld)}
                  aria-label="Next world"
                  className="rounded-lg border border-white/10 bg-white/[0.04] p-1.5 text-slate-300 hover:bg-white/10 hover:text-white"
                >
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </>
            )}

            <button
              type="button"
              onClick={onToggleFlight}
              aria-pressed={isFlying}
              className={`flex items-center gap-1.5 whitespace-nowrap rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                isFlying
                  ? 'border-amber-400/50 bg-amber-500/20 text-amber-200'
                  : 'border-white/12 bg-white/[0.05] text-slate-200 hover:bg-white/10'
              }`}
            >
              <Feather className="h-3.5 w-3.5" />
              <span>{isFlying ? 'Flight ON (Space/C)' : 'Walk (Press F to Fly)'}</span>
            </button>

            <button
              type="button"
              onClick={() => onOpenMasterTablet('apps')}
              className="flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-cyan-400/35 bg-cyan-500/15 px-2.5 py-1.5 text-xs font-semibold text-cyan-100 hover:bg-cyan-500/25"
            >
              <Tablet className="h-3.5 w-3.5" />
              <span>Agent Virtual Tablet</span>
            </button>
          </div>
        </div>
      )}

      {/* Collapse / Expand Dock Handle */}
      <button
        type="button"
        onClick={onToggleCollapse}
        aria-expanded={!collapsed}
        title="Toggle controls (H)"
        className="pointer-events-auto mb-1 flex items-center gap-2 whitespace-nowrap rounded-xl border border-blue-300/70 bg-gradient-to-b from-blue-500 to-blue-700 px-6 py-3 text-base font-bold text-white shadow-[0_0_24px_rgba(37,99,235,0.5)] transition-all hover:from-blue-400 hover:to-blue-600 hover:shadow-[0_0_30px_rgba(37,99,235,0.7)]"
      >
        {collapsed ? (
          <>
            <ChevronUp className="h-5 w-5" />
            <span>Show Controls</span>
          </>
        ) : (
          <>
            <ChevronDown className="h-5 w-5" />
            <span>Hide Controls</span>
          </>
        )}
      </button>

      {/* Main Bottom Control Bar */}
      <div
        className={`pointer-events-auto w-full max-w-[min(1020px,95vw)] ${
          collapsed ? 'hidden' : 'block'
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-2.5 rounded-2xl border border-white/12 bg-[#080e14]/95 px-3.5 py-2 shadow-2xl">
          {/* Camera Presets + World / Tablet Launchers */}
          <div className="flex flex-wrap items-center gap-1 rounded-xl bg-white/[0.04] p-1">
            {CAMERA_OPTIONS.map((opt) => {
              const active = !activeWorld && cameraPreset === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onSelectCamera(opt.id)}
                  className={`whitespace-nowrap shrink-0 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors ${
                    active
                      ? 'bg-cyan-500/20 text-cyan-200 ring-1 ring-cyan-400/40'
                      : 'text-slate-300 hover:bg-white/[0.06] hover:text-white'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => onOpenMasterTablet('apps')}
              className="flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg bg-emerald-500/15 px-2.5 py-1.5 text-xs font-semibold text-emerald-200 ring-1 ring-emerald-400/35 hover:bg-emerald-500/25"
            >
              <Tablet className="h-3.5 w-3.5" />
              <span>Agent Virtual Tablet</span>
            </button>
            <button
              type="button"
              onClick={() =>
                onOpenVirtualTablet(
                  'watch-win-sale',
                  'Watch-Win-Sale · Commercials & Advertising',
                )
              }
              className="flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg bg-amber-500/15 px-2.5 py-1.5 text-xs font-semibold text-amber-200 ring-1 ring-amber-400/35 hover:bg-amber-500/25"
            >
              <ShoppingBag className="h-3.5 w-3.5" />
              <span>Watch-Win-Sale Ads</span>
            </button>
          </div>

          {/* Motherboard Explode Slider (when on Overworld) */}
          {!activeWorld && (
            <div className="flex items-center gap-2 px-1">
              <RotarySlider value={explode} onChange={onExplodeChange} />
              <div className="flex flex-col text-xs">
                <span className="whitespace-nowrap font-medium text-slate-200">Explode</span>
                <span className="font-mono text-slate-400">{Math.round(explode * 100)}%</span>
              </div>
            </div>
          )}

          {/* Toggles & Quick Actions */}
          <div className="flex flex-wrap items-center gap-1.5">
            {!activeWorld && (
              <KnobToggle
                label="Pulse"
                active={pulseEnabled}
                icon={Zap}
                activeStyle="border-cyan-300/70 text-cyan-200 shadow-[0_0_12px_rgba(34,211,238,0.25)]"
                onClick={onTogglePulse}
              />
            )}

            <KnobToggle
              label="Glow"
              active={highGlow}
              icon={Sparkles}
              activeStyle="border-amber-300/70 text-amber-200 shadow-[0_0_12px_rgba(251,191,36,0.25)]"
              onClick={onToggleGlow}
            />

            <KnobToggle
              label="Orbit"
              active={autoRotate}
              icon={RotateCcw}
              activeStyle="border-emerald-300/70 text-emerald-200 shadow-[0_0_12px_rgba(52,211,153,0.25)]"
              onClick={onToggleAutoRotate}
              hint="Toggle camera auto-orbit. Cosmic layers spin only at the distant overview; zoomed-in views stay still by default."
            />

            <button
              type="button"
              onClick={onOpenLightforms}
              className="flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg border border-cyan-400/30 bg-cyan-500/10 px-2.5 py-1.5 text-xs font-medium text-cyan-200 transition-colors hover:bg-cyan-500/20"
            >
              <IdCard className="h-3.5 w-3.5" />
              <span>Lightform IDs</span>
            </button>

            <button
              type="button"
              onClick={onToggleReference}
              aria-pressed={showReference}
              className={`flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors ${
                showReference
                  ? 'border-white/30 bg-white/15 text-white'
                  : 'border-white/10 bg-transparent text-slate-400 hover:bg-white/[0.06] hover:text-slate-200'
              }`}
            >
              <ImageIcon className="h-3.5 w-3.5" />
              <span>Ref</span>
            </button>

            <button
              type="button"
              onClick={onSnapshot}
              className="flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg border border-white/12 bg-white/[0.06] px-2.5 py-1.5 text-xs font-medium text-slate-200 transition-colors hover:bg-white/15 hover:text-white"
            >
              <Camera className="h-3.5 w-3.5" />
              <span>Snapshot</span>
            </button>
          </div>
        </div>
      </div>

      {/* Website identity and Display navigation */}
      <div className="relative pointer-events-auto w-full max-w-[min(1020px,96vw)]">
        {displayHintVisible && !menuOpen && (
          <div
            id="display-start-hint"
            className="absolute bottom-full right-2 z-30 mb-3 w-[min(88vw,350px)] rounded-2xl border border-blue-300/45 bg-[#071523]/[.98] p-3.5 text-left shadow-[0_12px_42px_rgba(0,0,0,.65),0_0_22px_rgba(37,99,235,.2)]"
            role="note"
          >
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.14em] text-blue-200">
              <Sparkles className="h-4 w-4" />
              Peace. Start here.
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-200">
              Read the board from above: each dome is a registered app world; the galaxies set the
              backdrop. Open <strong className="text-white">Display</strong> for About, the app library,
              and Agent Lee&apos;s written journey. Choose a gateway to enter; select a facility to bring
              its preview widget over the 3D scene. Some controls write browser-local demo records, not
              live services. Your controls, your route.
            </p>
            <button
              type="button"
              onClick={() => setDisplayHintDismissed(true)}
              className="mt-2 rounded-md px-2 py-1 text-[10px] font-semibold text-blue-200 hover:bg-white/10"
            >
              Dismiss
            </button>
            <span
              aria-hidden="true"
              className="absolute -bottom-1.5 right-7 h-3 w-3 rotate-45 border-b border-r border-blue-300/45 bg-[#071523]"
            />
          </div>
        )}
        {menuOpen && (
          <div
            id="display-actions"
            className="absolute bottom-full right-0 mb-2 max-h-[min(70vh,560px)] w-[min(88vw,340px)] overflow-y-auto rounded-2xl border border-blue-300/45 bg-[#07111b] p-2 shadow-2xl"
            role="menu"
            aria-label="Display actions"
          >
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setMenuOpen(false);
                onOpenJourney();
              }}
              className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-medium text-slate-100 hover:bg-cyan-500/15"
            >
              <Compass className="h-4 w-4 text-cyan-300" />
              <span>The LeeWay Journey</span>
            </button>
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setMenuOpen(false);
                onOpenPricing();
              }}
              className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-medium text-slate-100 hover:bg-amber-500/15"
            >
              <CircleDollarSign className="h-4 w-4 text-amber-300" />
              <span>Pricing &amp; onboarding</span>
            </button>
            <div className="my-1 border-t border-white/10" />
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setMenuOpen(false);
                onOpenExplain();
              }}
              className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-medium text-slate-100 hover:bg-blue-500/15"
            >
              <BookOpen className="h-4 w-4 text-blue-300" />
              <span>About LeeWay Sovereign Ecosystem</span>
            </button>
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setMenuOpen(false);
                onOpenVirtualTablet('desktop', 'LeeWay Agent Virtual Tablet · All Widgets');
              }}
              className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-medium text-slate-100 hover:bg-cyan-500/15"
            >
              <Tablet className="h-4 w-4 text-cyan-300" />
              <span>Agent Virtual Tablet · All Widgets</span>
            </button>
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setMenuOpen(false);
                onOpenVirtualTablet('voiceFabric', 'LeeWay Voice Fabric · Voice Preview');
              }}
              className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-medium text-slate-100 hover:bg-violet-500/15"
            >
              <Volume2 className="h-4 w-4 text-violet-300" />
              <span>Voice Fabric · Preview voices</span>
            </button>
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setMenuOpen(false);
                onOpenVirtualTablet('agentVision', 'Agent Lee Vision · Camera Preview');
              }}
              className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-medium text-slate-100 hover:bg-emerald-500/15"
            >
              <Camera className="h-4 w-4 text-emerald-300" />
              <span>Vision · Camera preview</span>
            </button>
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setMenuOpen(false);
                onOpenVirtualTablet('continuum', 'Continuum · Interactive Sphere');
              }}
              className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-medium text-slate-100 hover:bg-amber-500/15"
            >
              <Layers className="h-4 w-4 text-amber-300" />
              <span>Open Continuum Sphere</span>
            </button>
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setMenuOpen(false);
                onOpenVirtualTablet(
                  'watch-win-sale',
                  'Watch-Win-Sale · Commercials & Advertising',
                );
              }}
              className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-medium text-slate-100 hover:bg-amber-500/15"
            >
              <ShoppingBag className="h-4 w-4 text-amber-300" />
              <span>Watch-Win-Sale Commercial Page</span>
            </button>
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setMenuOpen(false);
                onOpenMasterTablet('apps');
              }}
              className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-medium text-slate-100 hover:bg-cyan-500/15"
            >
              <Tablet className="h-4 w-4 text-cyan-300" />
              <span>Agent Virtual Tablet</span>
            </button>
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setMenuOpen(false);
                onOpenLightforms();
              }}
              className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-medium text-slate-100 hover:bg-emerald-500/15"
            >
              <IdCard className="h-4 w-4 text-emerald-300" />
              <span>Synthetic Lightform Registry</span>
            </button>
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setMenuOpen(false);
                onOpenMasterTablet('marketplace');
              }}
              className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-medium text-slate-100 hover:bg-amber-500/15"
            >
              <ShoppingBag className="h-4 w-4 text-amber-300" />
              <span>Agent Virtual Tablet · Watch-Win-Sale</span>
            </button>
            <div className="my-1 border-t border-white/10" />
            {session ? (
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setMenuOpen(false);
                  onSignOut();
                }}
                className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-medium text-rose-200 hover:bg-rose-500/15"
              >
                <LogOut className="h-4 w-4 text-rose-300" />
                <span>Switch Account / Sign Out</span>
              </button>
            ) : (
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setMenuOpen(false);
                  onRequestAccess();
                }}
                className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-medium text-emerald-100 hover:bg-emerald-500/15"
              >
                <LogOut className="h-4 w-4 text-emerald-300" />
                <span>Request account access</span>
              </button>
            )}
          </div>
        )}

        <div className="rounded-full bg-gradient-to-r from-emerald-400/80 via-cyan-400/85 to-emerald-400/80 p-[1.5px] shadow-[0_0_24px_rgba(34,211,238,0.22)]">
          <div className="flex items-center justify-between gap-2 rounded-full bg-[#040c15]/95 px-2.5 py-1.5 backdrop-blur-xl sm:gap-3 sm:px-5 sm:py-2">
            {/* Left: Key LeeWay footer emblem */}
            <div className="flex shrink-0 items-center gap-3">
              <div className="relative h-12 w-12 overflow-hidden rounded-full border border-cyan-300/75 bg-[#081a2c] shadow-[0_0_15px_rgba(34,211,238,0.45)] sm:h-16 sm:w-16">
                <img
                  src="./assets/tablet-icons/small.webp"
                  alt="LeeWay Official Emblem"
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="hidden h-8 w-px bg-gradient-to-b from-transparent via-cyan-400/35 to-transparent sm:block" />
            </div>

            {/* Center: Canonical Sovereignty Brand Stack */}
            <div className="min-w-0 flex-1 text-center">
              <div className="truncate text-xs font-bold tracking-[0.16em] text-white sm:text-base sm:tracking-[0.22em]">
                LEEWAY SOVEREIGN ECOSYSTEM
              </div>
              <div className="mt-0.5 flex items-center justify-center gap-2.5 text-[10px] font-semibold tracking-[0.18em] text-cyan-300 sm:text-xs">
                <span aria-hidden="true">∞</span>
                <span>A WORLD IN WORLDS</span>
                <span aria-hidden="true">∞</span>
              </div>
              <div className="mt-1 text-[7px] font-medium leading-3 tracking-[0.08em] text-white/45 sm:text-[9px] sm:tracking-[0.14em]">
                POWERED BY LEEWAY INNOVATIONS — A LEEWAY INDUSTRIES PRODUCT
              </div>
            </div>

            {/* Right: Blue Display Button */}
            <div className="flex shrink-0 items-center gap-3">
              <div className="hidden h-8 w-px bg-gradient-to-b from-transparent via-cyan-400/35 to-transparent sm:block" />
              <button
                type="button"
                onClick={() => {
                  setDisplayHintDismissed(true);
                  setMenuOpen((o) => !o);
                }}
                aria-expanded={menuOpen}
                aria-controls="display-actions"
                aria-label={menuOpen ? 'Close Display panel' : 'Open Display panel'}
                aria-describedby={displayHintVisible ? 'display-start-hint' : undefined}
                className={`flex items-center gap-2 whitespace-nowrap rounded-full border border-blue-300/80 bg-gradient-to-b from-blue-500 to-blue-700 px-3.5 py-2 text-xs font-bold tracking-[0.14em] text-white shadow-[0_0_16px_rgba(37,99,235,0.42)] transition-all hover:from-blue-400 hover:to-blue-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-200 sm:px-4 ${
                  displayHintVisible ? 'ring-2 ring-blue-300/65 motion-safe:animate-pulse' : ''
                }`}
              >
                <Monitor className="h-4 w-4" />
                <span>DISPLAY</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
