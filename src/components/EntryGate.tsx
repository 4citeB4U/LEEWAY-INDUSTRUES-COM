/*
LEEWAY HEADER — DO NOT REMOVE
REGION: LEEWAY.ECOSYSTEM.ACCESS
TAG: LEEWAY.ECOSYSTEM.ACCESS.ENTRY_GATE
5WH:
WHAT = Present the ecosystem loading screen and local sign-in or preview-entry choices.
WHY = Gate access to the interactive Motherboard and independent application worlds.
WHO = LeeWay Sovereign Ecosystem application under Creator authority.
WHERE = src/components/EntryGate.tsx
WHEN = 2026-11-30
HOW = Use React state and the sovereign store for the browser application's entry flow.
LICENSE = No license declaration is present in this repository.
*/

import React, { useEffect, useState } from 'react';
import { ArrowRight, KeyRound, ShieldCheck, Sparkles, UserCheck } from 'lucide-react';
import { CREATOR_PASSKEY, sovereignStore } from '../ecosystem/sovereignStore';

interface EntryGateProps {
  onAuthenticated: () => void;
  onExplorePreview: (openOnboarding: boolean) => void;
}

const BOOT_STEPS = [
  'Reading the 3D motherboard and its registered gateways...',
  'Bringing the browser preview worlds into focus...',
  'Loading local Lightform demonstration records...',
  'Opening the public journey; no customer session is created...',
];

export const EntryGate: React.FC<EntryGateProps> = ({ onAuthenticated, onExplorePreview }) => {
  const [bootProgress, setBootProgress] = useState(0);
  const [bootStepIdx, setBootStepIdx] = useState(0);
  const [bootDone, setBootDone] = useState(false);

  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [creatorPasskey, setCreatorPasskey] = useState('');
  const [showCreatorField, setShowCreatorField] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const start = performance.now();
    const duration = 950;
    let raf = 0;

    const step = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      setBootProgress(Math.round(t * 100));
      setBootStepIdx(Math.min(BOOT_STEPS.length - 1, Math.floor(t * BOOT_STEPS.length)));
      if (t < 1) {
        raf = requestAnimationFrame(step);
      } else {
        setBootDone(true);
      }
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const res = sovereignStore.signInOrRegister({
      mode,
      name: name || (mode === 'signin' ? 'LeeWay Explorer' : 'New Member'),
      email,
      creatorPasskey: showCreatorField ? creatorPasskey : undefined,
    });
    if (!res.ok) {
      setError(res.error ?? 'Unable to authorize session.');
      return;
    }
    onAuthenticated();
  };

  const handleQuickEnter = (role: 'member' | 'creator') => {
    setError(null);
    const res = sovereignStore.signInOrRegister({
      mode: 'signin',
      name: role === 'creator' ? 'Leonard Lee (Creator)' : 'LeeWay Explorer',
      email: role === 'creator' ? 'osirussees@gmail.com' : 'explorer@leeway.io',
      creatorPasskey: role === 'creator' ? CREATOR_PASSKEY : undefined,
    });
    if (res.ok) {
      onAuthenticated();
    }
  };

  if (!bootDone) {
    return (
      <div
        className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#03080e] px-6 text-center"
        aria-label="Loading LeeWay Sovereign Ecosystem"
      >
        <div className="relative flex flex-col items-center">
          <div className="relative h-44 w-44 overflow-hidden rounded-2xl border-2 border-amber-400/70 bg-[#071624] p-1 shadow-[0_0_48px_rgba(245,158,11,0.28)]">
            <img
              src="./assets/leeway-watch-win-sale-creator.webp"
              alt="LeeWay Creator Emblem"
              className="h-full w-full object-contain"
            />
          </div>

          <h1 className="mt-6 text-xl font-bold tracking-[0.22em] text-white sm:text-2xl">
            LEEWAY SOVEREIGN ECOSYSTEM
          </h1>
          <p className="mt-1.5 text-xs font-semibold tracking-[0.22em] text-cyan-300">
            A WORLD IN WORLDS
          </p>

          <div className="mt-6 w-72 sm:w-96">
            <div className="h-2 w-full overflow-hidden rounded-full bg-white/10">
              <div
                className="h-full rounded-full bg-gradient-to-r from-emerald-400 via-cyan-400 to-amber-300 transition-[width] duration-75"
                style={{ width: `${bootProgress}%` }}
              />
            </div>
            <div className="mt-2.5 flex items-center justify-between text-xs text-slate-300">
              <span className="truncate">{BOOT_STEPS[bootStepIdx]}</span>
              <span className="font-mono ml-3 shrink-0 text-cyan-300">{bootProgress}%</span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!import.meta.env.DEV) {
    return (
      <div
        className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[#03080e]/95 p-4"
        role="dialog"
        aria-modal="true"
        aria-label="LeeWay account access information"
      >
        <div className="w-full max-w-xl rounded-3xl border border-cyan-400/30 bg-[#07111a] p-6 text-center shadow-[0_24px_80px_rgba(0,0,0,0.85)] sm:p-8">
          <div className="mx-auto h-24 w-24 overflow-hidden rounded-2xl border border-amber-400/40 bg-[#05101a] p-1.5">
            <img
              src="./assets/leeway-watch-win-sale-creator.webp"
              alt="LeeWay Sovereign Ecosystem emblem"
              className="h-full w-full object-contain"
            />
          </div>
          <h2 className="mt-5 text-lg font-bold tracking-[0.12em] text-white">
            Identity before entry
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-slate-300">
            Peace. Every operation needs a verified foundation. This build has no connected ZITADEL
            sign-in or server-side entitlement check, so no account, product, or device can be activated
            here. That's the evidence, not a sales pitch. The public map stays open—continue the journey
            or prepare an onboarding request for a human follow-up.
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-2">
            <button
              type="button"
              onClick={() => onExplorePreview(false)}
              className="rounded-lg bg-cyan-500/25 px-4 py-2.5 text-xs font-bold text-cyan-100 ring-1 ring-cyan-400/40 hover:bg-cyan-500/35 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-200"
            >
              Return to public journey
            </button>
            <button
              type="button"
              onClick={() => onExplorePreview(true)}
              className="rounded-lg border border-amber-300/35 px-4 py-2.5 text-xs font-bold text-amber-100 hover:bg-amber-500/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-200"
            >
              Request onboarding
            </button>
          </div>
          <a
            href="mailto:osirussees@gmail.com?subject=LeeWay%20onboarding%20and%20access%20request"
            className="mt-4 inline-block text-xs text-cyan-300 underline hover:text-cyan-200"
          >
            Contact LeeWay Innovations by email
          </a>
          <p className="mt-4 text-[10px] text-slate-500">
            Powered by LeeWay Innovations · A LeeWay Industries Product
          </p>
        </div>
      </div>
    );
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[#03080e] p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Sign in or Sign up to enter the LeeWay Universe"
    >
      <div className="w-full max-w-4xl overflow-hidden rounded-3xl border border-cyan-400/30 bg-[#07111a] shadow-[0_24px_80px_rgba(0,0,0,0.85)]">
        <div className="grid grid-cols-1 md:grid-cols-[1fr_1.15fr]">
          {/* Left Identity Seal Showcase */}
          <div className="flex flex-col items-center justify-between border-b border-white/10 bg-gradient-to-b from-[#0a1d2d] via-[#07131e] to-[#040a10] p-7 text-center md:border-b-0 md:border-r">
            <div className="w-full">
              <div className="mx-auto h-36 w-36 overflow-hidden rounded-2xl border-2 border-amber-400/60 bg-[#05101a] p-1.5 shadow-[0_0_40px_rgba(245,158,11,0.25)]">
                <img
                  src="./assets/leeway-watch-win-sale-creator.webp"
                  alt="LeeWay Creator Commercial Emblem"
                  className="h-full w-full object-contain"
                />
              </div>
              <h2 className="mt-5 text-lg font-bold tracking-[0.18em] text-white">
                WATCH-WIN-SALE
              </h2>
              <p className="mt-1 text-xs font-semibold tracking-[0.16em] text-cyan-300">
                COMMERCIALS · ADVERTISING · OFFERS
              </p>
              <p className="mt-4 text-xs leading-relaxed text-slate-300">
                Peace. Watch-Win-Sale is the LeeWay commercial and advertising concept: explore campaign
                layouts and a sample catalog. This local preview does not publish ads, charge customers,
                or deliver products.
              </p>
            </div>

            <div className="mt-6 w-full rounded-xl border border-emerald-400/20 bg-emerald-950/25 p-3 text-left">
              <div className="flex items-center gap-2 text-xs font-semibold text-emerald-300">
                <span>Agent Virtual Tablet ↔ 3D Universe</span>
              </div>
              <p className="mt-1 text-[11px] leading-relaxed text-slate-300">
                The preview maps Agent Virtual Tablet apps to 3D worlds. Creator-only spaces stay gated here;
                local demo credentials are not production authentication.
              </p>
            </div>
          </div>

          {/* Right Auth Form */}
          <div className="p-6 sm:p-8">
            <p className="mb-3 rounded-lg border border-amber-300/20 bg-amber-500/[.06] px-3 py-2 text-[11px] leading-relaxed text-amber-100">
              Developer preview only. This local demo session is not ZITADEL authentication and does
              not create a customer account.
            </p>
            <div className="flex items-center gap-1 rounded-xl border border-white/10 bg-[#040a10] p-1">
              <button
                type="button"
                onClick={() => {
                  setMode('signin');
                  setError(null);
                }}
                className={`flex-1 rounded-lg py-2 text-xs font-semibold transition-colors ${
                  mode === 'signin'
                    ? 'bg-cyan-500/20 text-cyan-200 ring-1 ring-cyan-400/40'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('signup');
                  setError(null);
                }}
                className={`flex-1 rounded-lg py-2 text-xs font-semibold transition-colors ${
                  mode === 'signup'
                    ? 'bg-cyan-500/20 text-cyan-200 ring-1 ring-cyan-400/40'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                Create Local Demo Session
              </button>
            </div>

            <form onSubmit={handleSubmit} className="mt-5 space-y-3.5">
              {mode === 'signup' && (
                <div>
                  <label htmlFor="gate-name" className="block text-xs font-medium text-slate-300">
                    Full Name / Callsign
                  </label>
                  <input
                    id="gate-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Leonard Lee"
                    className="mt-1 w-full rounded-lg border border-white/15 bg-[#040a10] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none"
                  />
                </div>
              )}

              <div>
                <label htmlFor="gate-email" className="block text-xs font-medium text-slate-300">
                  Email Address
                </label>
                <input
                  id="gate-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@leeway.io"
                  className="mt-1 w-full rounded-lg border border-white/15 bg-[#040a10] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none"
                />
              </div>

              <div className="pt-1">
                <button
                  type="button"
                  onClick={() => setShowCreatorField((v) => !v)}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-amber-300 hover:text-amber-200"
                >
                  <KeyRound className="h-3.5 w-3.5" />
                  <span>
                    {showCreatorField
                      ? 'Hide Creator Authorization Passkey'
                      : 'Sign in with Creator Authorization Passkey'}
                  </span>
                </button>

                {showCreatorField && (
                  <div className="mt-2">
                    <label htmlFor="gate-passkey" className="block text-xs text-amber-200">
                      Creator Passkey (Unlocks LeeWay Core HQ &amp; App Provisioning)
                    </label>
                    <input
                      id="gate-passkey"
                      type="password"
                      value={creatorPasskey}
                      onChange={(e) => setCreatorPasskey(e.target.value)}
                      placeholder="Enter Creator Passkey"
                      className="mt-1 w-full rounded-lg border border-amber-400/35 bg-[#040a10] px-3.5 py-2 text-sm text-white placeholder:text-slate-500 focus:border-amber-300 focus:outline-none"
                    />
                  </div>
                )}
              </div>

              {error && (
                <div
                  role="alert"
                  className="rounded-lg border border-rose-500/40 bg-rose-950/40 px-3 py-2 text-xs text-rose-200"
                >
                  {error}
                </div>
              )}

              <button
                type="submit"
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-cyan-500 px-4 py-2.5 text-xs font-bold tracking-wider text-slate-950 shadow-lg transition-opacity hover:opacity-95"
              >
                <span>{mode === 'signin' ? 'ENTER LOCAL DEMO' : 'CREATE LOCAL DEMO SESSION'}</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </form>

            {/* Quick Role Access */}
            <div className="mt-6 border-t border-white/10 pt-4">
              <div className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
                Developer Demo Shortcuts
              </div>
              <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => handleQuickEnter('member')}
                  className="flex items-center justify-center gap-2 rounded-lg border border-cyan-400/30 bg-cyan-500/10 px-3 py-2 text-xs font-medium text-cyan-200 transition-colors hover:bg-cyan-500/20"
                >
                  <UserCheck className="h-3.5 w-3.5" />
                  <span>Explorer Entry</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleQuickEnter('creator')}
                  className="flex items-center justify-center gap-2 rounded-lg border border-amber-400/35 bg-amber-500/10 px-3 py-2 text-xs font-medium text-amber-200 transition-colors hover:bg-amber-500/20"
                >
                  <ShieldCheck className="h-3.5 w-3.5" />
                  <span>Verified Creator Entry</span>
                </button>
              </div>
              <button
                type="button"
                onClick={() => onExplorePreview(false)}
                className="mt-2.5 w-full rounded-lg border border-emerald-400/30 bg-emerald-500/10 px-3 py-2 text-xs font-semibold text-emerald-100 hover:bg-emerald-500/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-200"
              >
                Explore public journey without signing in
              </button>
              <div className="mt-3 flex items-center justify-center gap-1.5 text-[11px] text-slate-500">
                <Sparkles className="h-3 w-3 text-emerald-400" />
                <span>Powered by LeeWay Innovations · A LeeWay Industries Product</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
