import React, { useEffect, useState } from 'react';
import {
  Compass,
  Eye,
  Mic,
  MicOff,
  Moon,
  RotateCcw,
  Save,
  Settings,
  ShieldCheck,
  Sparkles,
  Sun,
  Sunrise,
  Sunset,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';

export type MicPermissionState = 'prompt' | 'granted' | 'denied' | 'unsupported';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  // Permissions & Audio
  micPermission: MicPermissionState;
  onRequestMicPermission: () => void;
  voiceEnabled: boolean;
  onToggleVoiceEnabled: (v: boolean) => void;
  // Day / Night Sun & Moon Cycle
  dayNightAutoOrbit: boolean;
  onToggleDayNightAutoOrbit: (v: boolean) => void;
  dayNightSpeed: number;
  onChangeDayNightSpeed: (v: number) => void;
  manualTimeOfDay: number | null;
  liveTimeOfDay: number;
  onSetManualTimeOfDay: (t: number | null) => void;
  // Display & Universe HUD
  showPortalLabels: boolean;
  onTogglePortalLabels: (v: boolean) => void;
  showFarOffGalaxies: boolean;
  onToggleFarOffGalaxies: (v: boolean) => void;
  agentLeeVisible: boolean;
  onToggleAgentLeeVisible: (v: boolean) => void;
  leftOpen: boolean;
  onToggleLeftOpen: (v: boolean) => void;
  rightOpen: boolean;
  onToggleRightOpen: (v: boolean) => void;
  // Actions
  onReplayDescent: () => void;
  onSaveWorld: () => void;
  onResetWorldToCanonical: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose,
  micPermission,
  onRequestMicPermission,
  voiceEnabled,
  onToggleVoiceEnabled,
  dayNightAutoOrbit,
  onToggleDayNightAutoOrbit,
  dayNightSpeed,
  onChangeDayNightSpeed,
  manualTimeOfDay,
  liveTimeOfDay,
  onSetManualTimeOfDay,
  showPortalLabels,
  onTogglePortalLabels,
  showFarOffGalaxies,
  onToggleFarOffGalaxies,
  agentLeeVisible,
  onToggleAgentLeeVisible,
  leftOpen,
  onToggleLeftOpen,
  rightOpen,
  onToggleRightOpen,
  onReplayDescent,
  onSaveWorld,
  onResetWorldToCanonical,
}) => {
  const [governanceStatus, setGovernanceStatus] = useState<{
    standards?: { version: string; status: string };
    rootOfTrust?: {
      creatorAuthentication: boolean;
      sessionAuthenticated: boolean;
      canonicalRootOfTrust: string;
      zitadel: string;
    };
    veritas?: {
      independent: string;
      localIntegrityReceipts: boolean;
      algorithm: string;
      mode: string;
    };
    modelHub?: { status: string };
    demonstrationMode?: boolean;
  } | null>(null);
  const [creatorPassword, setCreatorPassword] = useState('');
  const [authMessage, setAuthMessage] = useState('');
  const [receiptMessage, setReceiptMessage] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    fetch('/api/governance/status')
      .then((response) => response.json())
      .then((status) => setGovernanceStatus(status))
      .catch(() => setGovernanceStatus(null));
  }, [isOpen]);

  const loginCreator = async () => {
    setAuthMessage('');
    try {
      const response = await fetch('/api/governance/creator/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: creatorPassword }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'Creator authentication failed.');
      setCreatorPassword('');
      setAuthMessage('Local demonstration session active (not canonical Creator authentication).');
      const status = await fetch('/api/governance/status').then((item) => item.json());
      setGovernanceStatus(status);
    } catch (error) {
      setAuthMessage(error instanceof Error ? error.message : 'Creator authentication failed.');
    }
  };

  const logoutCreator = async () => {
    await fetch('/api/governance/creator/logout', { method: 'POST' });
    setAuthMessage('Creator session ended.');
    const status = await fetch('/api/governance/status').then((item) => item.json());
    setGovernanceStatus(status);
  };

  const testReceiptVerification = async () => {
    setReceiptMessage('');
    try {
      const created = await fetch('/api/governance/receipts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          subject: 'lee-way.local/governance/self-test',
          payload: { test: 'canonical-receipt-verification', timestamp: new Date().toISOString() },
        }),
      });
      const createdResult = await created.json();
      if (!created.ok) throw new Error(createdResult.error || 'Receipt creation failed.');
      const verified = await fetch('/api/governance/receipts/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ receipt: createdResult.receipt }),
      });
      const verifiedResult = await verified.json();
      setReceiptMessage(
        verifiedResult.valid
          ? 'Local HMAC integrity check passed. This is NOT Independent Veritas verification.'
          : 'Local integrity check failed or the receipt was already consumed (replay rejected).'
      );
    } catch (error) {
      setReceiptMessage(error instanceof Error ? error.message : 'Receipt verification failed.');
    }
  };

  if (!isOpen) return null;

  const sliderVal = manualTimeOfDay !== null ? manualTimeOfDay : liveTimeOfDay;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="LeeWay Ecosystem Settings"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
    >
      <div className="w-full max-w-[640px] max-h-[88vh] rounded-2xl studio-panel-strong border border-amber-400/45 shadow-2xl flex flex-col overflow-hidden text-emerald-50">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-emerald-400/20 shrink-0">
          <div className="flex items-center gap-2.5">
            <span className="w-8 h-8 rounded-xl bg-amber-400/15 border border-amber-300/40 flex items-center justify-center text-amber-300">
              <Settings className="w-4 h-4" />
            </span>
            <div>
              <h2 className="font-display text-base font-bold text-white leading-tight">
                LeeWay Ecosystem Settings
              </h2>
              <p className="text-[11px] text-emerald-200/75">
                Agent Lee permissions, Sun &amp; Moon orbital cycle, display panels &amp; world preferences
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Settings"
            className="p-1.5 rounded-lg text-emerald-300/75 hover:text-white hover:bg-emerald-950"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto studio-scroll p-5 space-y-5">
          {/* 1. AGENT LEE PERMISSIONS & VOICE */}
          <section className="rounded-xl bg-[#041410]/85 border border-emerald-400/20 p-4 space-y-3">
            <div className="flex items-center gap-2 text-xs font-display font-bold uppercase tracking-[0.16em] text-amber-300">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Agent Lee &amp; Device Permissions</span>
            </div>

            <div className="flex items-center justify-between gap-3">
              <div>
                <div className="text-xs font-semibold text-white">Microphone Access for Agent Lee</div>
                <div className="text-[11px] text-emerald-200/70">
                  Status:{' '}
                  <span
                    className={
                      micPermission === 'granted'
                        ? 'text-emerald-300 font-semibold'
                        : micPermission === 'denied'
                          ? 'text-rose-300 font-semibold'
                          : 'text-amber-200 font-semibold'
                    }
                  >
                    {micPermission === 'granted'
                      ? 'Granted & Ready'
                      : micPermission === 'denied'
                        ? 'Blocked in Browser'
                        : micPermission === 'unsupported'
                          ? 'Unavailable on Device'
                          : 'Not Yet Requested'}
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={onRequestMicPermission}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold leeway-gold-btn shrink-0"
              >
                {micPermission === 'granted' ? (
                  <Mic className="w-3.5 h-3.5" />
                ) : (
                  <MicOff className="w-3.5 h-3.5" />
                )}
                <span>{micPermission === 'granted' ? 'Re-Verify Mic' : 'Enable Microphone'}</span>
              </button>
            </div>

            <div className="flex items-center justify-between gap-3 pt-2 border-t border-emerald-400/15">
              <div>
                <div className="text-xs font-semibold text-white">Agent Lee Spoken Narration</div>
                <div className="text-[11px] text-emerald-200/70">
                  Web Speech voice synthesis during onboarding descent and guided tours
                </div>
              </div>
              <button
                type="button"
                onClick={() => onToggleVoiceEnabled(!voiceEnabled)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors ${
                  voiceEnabled
                    ? 'bg-emerald-500/20 border-emerald-400/60 text-emerald-200'
                    : 'bg-[#030e0b] border-emerald-400/20 text-emerald-300/65'
                }`}
              >
                {voiceEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
                <span>{voiceEnabled ? 'Voice On' : 'Muted'}</span>
              </button>
            </div>
          </section>

          {/* 2. SUN & MOON ORBITAL DAY/NIGHT CYCLE */}
          <section className="rounded-xl bg-[#041410]/85 border border-emerald-400/20 p-4 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-display font-bold uppercase tracking-[0.16em] text-amber-300">
                <Sun className="w-3.5 h-3.5" />
                <span>Sun &amp; Moon Day / Night Orbit</span>
              </div>
              <button
                type="button"
                onClick={() => {
                  onSetManualTimeOfDay(null);
                  onToggleDayNightAutoOrbit(!dayNightAutoOrbit);
                }}
                className={`px-3 py-1 rounded-full text-[11px] font-semibold border ${
                  dayNightAutoOrbit && manualTimeOfDay === null
                    ? 'bg-amber-400/20 border-amber-300/60 text-amber-200'
                    : 'bg-[#030e0b] border-emerald-400/20 text-emerald-200/75'
                }`}
              >
                {dayNightAutoOrbit && manualTimeOfDay === null ? 'Auto-Orbit Active' : 'Paused / Manual'}
              </button>
            </div>

            {/* Instant Time-of-Day Presets */}
            <div className="grid grid-cols-4 gap-2">
              {(
                [
                  ['Dawn', 0.04, Sunrise],
                  ['Day', 0.25, Sun],
                  ['Dusk', 0.5, Sunset],
                  ['Night', 0.76, Moon],
                ] as const
              ).map(([label, tVal, Icon]) => (
                <button
                  key={label}
                  type="button"
                  onClick={() => onSetManualTimeOfDay(tVal)}
                  className="flex flex-col items-center gap-1 py-2 rounded-lg studio-surface border border-emerald-400/20 hover:border-amber-300/60 text-[11px] font-semibold text-emerald-100 hover:text-amber-200"
                >
                  <Icon className="w-4 h-4 text-amber-300" />
                  <span>{label}</span>
                </button>
              ))}
            </div>

            {/* Continuous Solar/Lunar Orbit Scrubber */}
            <div className="space-y-1.5 pt-1">
              <div className="flex items-center justify-between text-[11px] text-emerald-200/80">
                <span>Orbital Position (Applies to Motherboard &amp; Every World)</span>
                <span className="font-mono-data text-amber-300">
                  {Math.round(sliderVal * 24)
                    .toString()
                    .padStart(2, '0')}
                  :00
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={1}
                step={0.01}
                value={sliderVal}
                onChange={(e) => onSetManualTimeOfDay(parseFloat(e.target.value))}
                className="w-full accent-amber-400"
              />
            </div>

            {/* Orbit Speed */}
            <div className="flex items-center justify-between gap-3 pt-1">
              <span className="text-[11px] text-emerald-200/80">Auto-Orbit Speed</span>
              <div className="flex items-center gap-1.5">
                {[0.5, 1, 2.5, 5].map((spd) => (
                  <button
                    key={spd}
                    type="button"
                    onClick={() => {
                      onSetManualTimeOfDay(null);
                      onToggleDayNightAutoOrbit(true);
                      onChangeDayNightSpeed(spd);
                    }}
                    className={`px-2.5 py-1 rounded-md text-[11px] font-mono-data border ${
                      dayNightSpeed === spd && manualTimeOfDay === null
                        ? 'bg-emerald-500/25 border-emerald-300/60 text-white'
                        : 'studio-surface border-emerald-400/20 text-emerald-200/75'
                    }`}
                  >
                    {spd}x
                  </button>
                ))}
              </div>
            </div>
          </section>

          {/* 3. INTERFACE PANELS & COSMOS DISPLAY */}
          <section className="rounded-xl bg-[#041410]/85 border border-emerald-400/20 p-4 space-y-2.5">
            <div className="flex items-center gap-2 text-xs font-display font-bold uppercase tracking-[0.16em] text-amber-300 mb-1">
              <Eye className="w-3.5 h-3.5" />
              <span>Side Panels &amp; Universe Display</span>
            </div>

            {(
              [
                ['Left Navigation Panel', leftOpen, onToggleLeftOpen],
                ['Right Welcome / Context Panel', rightOpen, onToggleRightOpen],
                ['Agent Lee Hologram Presence', agentLeeVisible, onToggleAgentLeeVisible],
                ['Floating World Portal Labels', showPortalLabels, onTogglePortalLabels],
                ['Deep-Space Galaxies & Dense Starfield', showFarOffGalaxies, onToggleFarOffGalaxies],
              ] as const
            ).map(([label, value, setter]) => (
              <div key={label} className="flex items-center justify-between py-1">
                <span className="text-xs text-emerald-100/90">{label}</span>
                <button
                  type="button"
                  onClick={() => setter(!value)}
                  className={`w-11 h-6 rounded-full transition-colors relative border ${
                    value
                      ? 'bg-emerald-500/40 border-emerald-300/65'
                      : 'bg-[#030b09] border-emerald-400/25'
                  }`}
                >
                  <span
                    className={`block w-4 h-4 rounded-full transition-transform ${
                      value
                        ? 'translate-x-5 bg-amber-300'
                        : 'translate-x-1 bg-emerald-300/50'
                    }`}
                  />
                </button>
              </div>
            ))}
          </section>

          {/* 4. GOVERNANCE STATUS — LOCAL DEMONSTRATION, NOT PRODUCTION AUTHORITY */}
          <section className="rounded-xl bg-[#041410]/85 border border-amber-400/25 p-4 space-y-3">
            <div className="flex items-center gap-2 text-xs font-display font-bold uppercase tracking-[0.16em] text-amber-300">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>LeeWay Governance &amp; Veritas</span>
            </div>
            <div className="rounded-lg border border-amber-400/40 bg-amber-400/10 px-3 py-2 text-[11px] text-amber-100/90 leading-relaxed">
              Demonstration mode only. Local password sessions and self-issued HMAC receipts are
              identity/integrity prototypes. Canonical Root of Trust, Zitadel, Independent Veritas,
              Receipt Authority and Model Hub are <strong>UNAVAILABLE</strong> in this deployment.
              No production privilege or verification is granted here.
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <div className="rounded-lg studio-surface border border-emerald-400/20 p-3">
                <div className="text-[10px] uppercase tracking-wider text-emerald-300/70">Canonical Standards</div>
                <div className="mt-1 text-xs font-semibold text-amber-200">
                  {governanceStatus?.standards?.status || 'Loading'} · declaration only
                </div>
              </div>
              <div className="rounded-lg studio-surface border border-emerald-400/20 p-3">
                <div className="text-[10px] uppercase tracking-wider text-emerald-300/70">Creator Root of Trust</div>
                <div className="mt-1 text-xs font-semibold text-amber-200">
                  Canonical: {governanceStatus?.rootOfTrust?.canonicalRootOfTrust || 'UNAVAILABLE'} · Zitadel: {governanceStatus?.rootOfTrust?.zitadel || 'UNAVAILABLE'}
                </div>
              </div>
              <div className="rounded-lg studio-surface border border-emerald-400/20 p-3">
                <div className="text-[10px] uppercase tracking-wider text-emerald-300/70">Local Session (demo)</div>
                <div className={`mt-1 text-xs font-semibold ${governanceStatus?.rootOfTrust?.sessionAuthenticated ? 'text-emerald-300' : 'text-amber-200'}`}>
                  {governanceStatus?.rootOfTrust?.sessionAuthenticated ? 'Local session active' : 'No local session'}
                </div>
              </div>
              <div className="rounded-lg studio-surface border border-emerald-400/20 p-3">
                <div className="text-[10px] uppercase tracking-wider text-emerald-300/70">Independent Veritas</div>
                <div className="mt-1 text-xs font-semibold text-amber-200">
                  {governanceStatus?.veritas?.independent || 'UNAVAILABLE'}
                </div>
              </div>
              <div className="rounded-lg studio-surface border border-emerald-400/20 p-3">
                <div className="text-[10px] uppercase tracking-wider text-emerald-300/70">Local Integrity Receipts</div>
                <div className="mt-1 text-xs font-semibold text-amber-200">
                  {governanceStatus?.veritas?.localIntegrityReceipts
                    ? `${governanceStatus.veritas?.algorithm} · ${governanceStatus.veritas?.mode}`
                    : 'UNAVAILABLE — secret not configured'}
                </div>
              </div>
              <div className="rounded-lg studio-surface border border-emerald-400/20 p-3">
                <div className="text-[10px] uppercase tracking-wider text-emerald-300/70">Model Hub / Inference</div>
                <div className="mt-1 text-xs font-semibold text-amber-200">
                  {governanceStatus?.modelHub?.status || 'UNAVAILABLE'}
                </div>
              </div>
            </div>

            {governanceStatus?.rootOfTrust?.sessionAuthenticated ? (
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={logoutCreator}
                  className="px-3 py-1.5 rounded-full text-xs font-semibold studio-surface border border-emerald-400/30 text-emerald-100"
                >
                  End Creator Session
                </button>
              </div>
            ) : (
              <div className="flex flex-wrap items-center gap-2">
                <input
                  type="password"
                  value={creatorPassword}
                  onChange={(event) => setCreatorPassword(event.target.value)}
                  placeholder="Creator password"
                  autoComplete="current-password"
                  className="min-w-[220px] flex-1 rounded-lg border border-emerald-400/25 bg-[#020907] px-3 py-2 text-xs text-white outline-none focus:border-amber-300/60"
                />
                <button
                  type="button"
                  onClick={loginCreator}
                  disabled={!creatorPassword}
                  className="px-3 py-1.5 rounded-full text-xs font-bold leeway-gold-btn disabled:opacity-50"
                >
                  Authenticate Creator
                </button>
              </div>
            )}
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={testReceiptVerification}
                className="px-3 py-1.5 rounded-full text-xs font-semibold studio-surface border border-amber-400/30 text-amber-100"
              >
                Run Local Integrity Check
              </button>
              {authMessage && <span className="text-[11px] text-emerald-200/80">{authMessage}</span>}
              {receiptMessage && <span className="text-[11px] text-emerald-200/80">{receiptMessage}</span>}
            </div>
          </section>

          {/* 5. ONBOARDING & WORKSPACE CONTROLS */}
          <section className="rounded-xl bg-[#041410]/85 border border-emerald-400/20 p-4 flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => {
                onClose();
                onReplayDescent();
              }}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-bold leeway-gold-btn"
            >
              <Compass className="w-3.5 h-3.5" />
              <span>Replay Space Descent Onboarding</span>
            </button>
            <button
              type="button"
              onClick={() => {
                onSaveWorld();
                onClose();
              }}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold studio-surface border border-emerald-400/30 text-emerald-100 hover:text-white"
            >
              <Save className="w-3.5 h-3.5 text-emerald-300" />
              <span>Save Active World</span>
            </button>
            <button
              type="button"
              onClick={() => {
                onResetWorldToCanonical();
                onClose();
              }}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold studio-surface border border-rose-400/30 text-rose-200 hover:bg-rose-950/40"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Active World</span>
            </button>
          </section>
        </div>
      </div>
    </div>
  );
};
