/*
LEEWAY HEADER — DO NOT REMOVE
REGION: LEEWAY.ECOSYSTEM.ONBOARDING
TAG: LEEWAY.ECOSYSTEM.ONBOARDING.CUSTOMER_JOURNEY
5WH:
WHAT = Present the optional accessible LeeWay customer journey, transcript, pricing notes, and onboarding request.
WHY = Explain the ecosystem and proposed customer path without pretending preview interactions are production services.
WHO = LeeWay Sovereign Ecosystem public product preview.
WHERE = src/components/JourneyOverlay.tsx
WHEN = 2026-11-30
HOW = Render a compact journey strip with collapsible story, transcript, pricing, and manual email-draft panels.
LICENSE = No license declaration is present in this repository.
*/

import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CircleDollarSign,
  Mail,
  MessageCircle,
  Pause,
  Play,
  RotateCcw,
  Volume2,
  X,
} from 'lucide-react';
import type { JourneyChapter } from '../ecosystem/journeyChapters';

type JourneyPanel = 'story' | 'transcript' | 'pricing' | 'onboarding';

interface JourneyOverlayProps {
  open: boolean;
  chapters: JourneyChapter[];
  activeIndex: number;
  playing: boolean;
  initialPanel?: JourneyPanel;
  onActiveIndexChange: (index: number) => void;
  onPlayingChange: (playing: boolean) => void;
  onClose: () => void;
  onFocusApp: (appId: string | null) => void;
  agentTabletAvailable: boolean;
  onOpenAgent: () => void;
  onSpeakChapter: (text: string) => void;
}

const paceOptions = [
  { value: 0.75, label: 'Slow' },
  { value: 1, label: 'Standard' },
  { value: 1.35, label: 'Fast' },
];

const MIN_CHAPTER_TIME_MS = 17_000;
const READING_WORDS_PER_MINUTE = 165;

export const JourneyOverlay: React.FC<JourneyOverlayProps> = ({
  open,
  chapters,
  activeIndex,
  playing,
  initialPanel = 'story',
  onActiveIndexChange,
  onPlayingChange,
  onClose,
  onFocusApp,
  agentTabletAvailable,
  onOpenAgent,
  onSpeakChapter,
}) => {
  const [panel, setPanel] = useState<JourneyPanel>(initialPanel);
  const [pace, setPace] = useState(1);
  const [largeText, setLargeText] = useState(false);
  const [edition, setEdition] = useState('Personal Edition');
  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [organization, setOrganization] = useState('');
  const [applications, setApplications] = useState('');
  const [deviceNeeds, setDeviceNeeds] = useState('');
  const [hostingNeeds, setHostingNeeds] = useState('');
  const [priorities, setPriorities] = useState('');
  const [emailDraft, setEmailDraft] = useState('');

  const chapter = chapters[activeIndex];

  useEffect(() => {
    if (open) setPanel(initialPanel);
  }, [open, initialPanel]);

  useEffect(() => {
    if (open && chapter) onFocusApp(chapter.appId ?? null);
  }, [open, chapter, onFocusApp]);

  useEffect(() => {
    if (!open || !playing || panel !== 'story') return;
    if (activeIndex >= chapters.length - 1) {
      onPlayingChange(false);
      return;
    }

    const wordCount = chapter.narration.trim().split(/\s+/).length;
    const readingTimeMs = Math.max(
      MIN_CHAPTER_TIME_MS,
      (wordCount / READING_WORDS_PER_MINUTE) * 60_000,
    );
    const timer = window.setTimeout(() => {
      onActiveIndexChange(activeIndex + 1);
    }, readingTimeMs / pace);
    return () => window.clearTimeout(timer);
  }, [
    activeIndex,
    chapter,
    chapters.length,
    onActiveIndexChange,
    onPlayingChange,
    open,
    pace,
    panel,
    playing,
  ]);

  if (!open || !chapter) return null;

  const openOnboarding = () => {
    onPlayingChange(false);
    setEmailDraft('');
    setPanel('onboarding');
  };

  const handleOnboardingSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const subject = `[LeeWay] ${edition} onboarding and scoped quote`;
    const body = [
      `Name: ${contactName.trim()}`,
      `Email: ${contactEmail.trim()}`,
      `Organization: ${organization.trim() || 'Not provided'}`,
      `Edition of interest: ${edition}`,
      `Applications of interest: ${applications.trim() || 'Not provided'}`,
      `Device needs: ${deviceNeeds.trim() || 'Not provided'}`,
      `Hosting needs: ${hostingNeeds.trim() || 'Not provided'}`,
      `Priorities / timing: ${priorities.trim() || 'Not provided'}`,
      '',
      'I understand this is a request for a conversation and scoped quote, not an account, purchase, deployment, or service activation.',
    ].join('\n');
    setEmailDraft(
      `mailto:osirussees@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`,
    );
  };

  const step = (direction: -1 | 1) => {
    const next = Math.max(0, Math.min(chapters.length - 1, activeIndex + direction));
    onActiveIndexChange(next);
  };

  const handleKeyboardNavigation = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (!event.altKey || (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight')) return;
    event.preventDefault();
    event.stopPropagation();
    step(event.key === 'ArrowRight' ? 1 : -1);
  };

  const appChapterIndex = chapters
    .slice(0, activeIndex + 1)
    .filter((item) => item.appId).length;
  const totalAppChapters = chapters.filter((item) => item.appId).length;

  return (
    <div
      className="pointer-events-none fixed inset-x-0 bottom-[102px] z-40 flex justify-center px-3 sm:bottom-[112px]"
      onKeyDown={handleKeyboardNavigation}
    >
      <section
        className="pointer-events-auto w-full max-w-[min(760px,96vw)] overflow-hidden rounded-2xl border border-cyan-300/35 bg-[#06111c]/[.97] text-slate-100 shadow-[0_16px_60px_rgba(0,0,0,.7),0_0_24px_rgba(34,211,238,.12)] backdrop-blur-xl"
        aria-label="The LeeWay Journey — A World in Worlds"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 px-3 py-2 sm:px-4">
          <div className="flex min-w-0 items-center gap-2">
            <BookOpen className="h-4 w-4 shrink-0 text-cyan-300" aria-hidden="true" />
            <div className="min-w-0">
              <div className="truncate text-[11px] font-bold uppercase tracking-[0.12em] text-cyan-100">
                Agent Lee · The LeeWay Journey
              </div>
              <div className="text-[10px] text-slate-400">
                {chapter.appId
                  ? `World ${appChapterIndex} of ${totalAppChapters}`
                  : `Chapter ${chapter.section} · ${activeIndex + 1} of ${chapters.length}`}
                {' · '}A World in Worlds · Public preview; no account created
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={onOpenAgent}
              disabled={!agentTabletAvailable}
              title={
                agentTabletAvailable
                  ? 'Open the local Agent Tablet conversation'
                  : 'Agent Lee is available only from the local Creator preview'
              }
              aria-label="Talk to Agent Lee"
              className="inline-flex h-8 items-center gap-1 rounded-md border border-cyan-300/30 px-2 text-[10px] font-semibold text-cyan-100 hover:bg-cyan-500/10 disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300"
            >
              <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Talk to Agent Lee</span>
            </button>
            <button
              type="button"
              onClick={() => {
                onPlayingChange(false);
                onSpeakChapter(chapter.narration);
              }}
              disabled={!agentTabletAvailable}
              title={
                agentTabletAvailable
                  ? 'Hear this chapter through the local LeeWay Voice Fabric'
                  : 'Chapter audio is available only from the local Creator preview'
              }
              aria-label="Hear this chapter with Agent Lee"
              className="inline-flex h-8 items-center gap-1 rounded-md border border-cyan-300/30 px-2 text-[10px] font-semibold text-cyan-100 hover:bg-cyan-500/10 disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300"
            >
              <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Hear chapter</span>
            </button>
            <label className="sr-only" htmlFor="journey-pace">
              Journey reading pace
            </label>
            <select
              id="journey-pace"
              value={pace}
              onChange={(event) => setPace(Number(event.target.value))}
              className="h-8 rounded-md border border-white/10 bg-[#0b1a28] px-2 text-[10px] text-slate-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300"
            >
              {paceOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label} pace
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={() => setLargeText((current) => !current)}
              aria-pressed={largeText}
              className="rounded-md border border-white/10 px-2 py-1.5 text-[10px] text-slate-200 hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300"
            >
              {largeText ? 'Standard text' : 'Larger text'}
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close LeeWay Journey"
              className="rounded-md p-1.5 text-slate-400 hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        <p
          className={`px-3 pt-1 text-[10px] sm:px-4 ${
            agentTabletAvailable ? 'text-slate-400' : 'text-amber-200/80'
          }`}
          role="status"
        >
          {agentTabletAvailable
            ? 'Local Agent Tablet link · spoken replies and chapter audio use LeeWay Voice Fabric; microphone transcription stays local.'
            : 'This public page has no remote Agent Lee connection. Open the journey on the local Creator machine to use its Agent Tablet.'}
        </p>

        {panel === 'story' && (
          <div className="px-3 py-2.5 sm:px-4">
            <div aria-live="polite" aria-atomic="true">
              <h2 className="text-sm font-bold text-white">{chapter.title}</h2>
              <p
                className={`mt-1 leading-relaxed text-slate-200 ${
                  largeText ? 'text-sm' : 'text-xs'
                }`}
              >
                {chapter.narration}
              </p>
            </div>

            <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-2">
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => step(-1)}
                  disabled={activeIndex === 0}
                  aria-label="Previous journey chapter"
                  aria-keyshortcuts="Alt+ArrowLeft"
                  className="inline-flex items-center gap-1 rounded-md border border-white/10 px-2.5 py-1.5 text-[11px] font-semibold text-slate-200 hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300"
                >
                  <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
                  Previous
                </button>
                <button
                  type="button"
                  onClick={() => onPlayingChange(!playing)}
                  className="inline-flex items-center gap-1.5 rounded-md bg-cyan-500/20 px-2.5 py-1.5 text-[11px] font-semibold text-cyan-100 ring-1 ring-cyan-400/40 hover:bg-cyan-500/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-200"
                >
                  {playing ? (
                    <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                  ) : (
                    <Play className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                  {playing ? 'Pause' : 'Continue'}
                </button>
                <button
                  type="button"
                  onClick={() => step(1)}
                  disabled={activeIndex === chapters.length - 1}
                  aria-label="Next journey chapter"
                  aria-keyshortcuts="Alt+ArrowRight"
                  className="inline-flex items-center gap-1 rounded-md border border-white/10 px-2.5 py-1.5 text-[11px] font-semibold text-slate-200 hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300"
                >
                  Next
                  <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onActiveIndexChange(0);
                    onPlayingChange(true);
                    setPanel('story');
                  }}
                  className="inline-flex items-center gap-1 rounded-md border border-white/10 px-2.5 py-1.5 text-[11px] font-semibold text-slate-300 hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300"
                >
                  <RotateCcw className="h-3 w-3" aria-hidden="true" />
                  Restart
                </button>
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    onPlayingChange(false);
                    setPanel('transcript');
                  }}
                  className="rounded-md border border-white/10 px-2.5 py-1.5 text-[11px] font-semibold text-slate-200 hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300"
                >
                  Full transcript
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onPlayingChange(false);
                    setPanel('pricing');
                  }}
                  className="inline-flex items-center gap-1 rounded-md border border-amber-300/30 px-2.5 py-1.5 text-[11px] font-semibold text-amber-100 hover:bg-amber-500/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-200"
                >
                  <CircleDollarSign className="h-3.5 w-3.5" aria-hidden="true" />
                  Pricing
                </button>
              </div>
            </div>
            <p className="mt-1.5 text-[10px] text-slate-500">
              {agentTabletAvailable
                ? 'Hear chapter sends this text to the local Agent Tablet for Voice Fabric playback; spoken Q&A stays in that conversation.'
                : 'This public preview has no remote voice connection; the local Agent Tablet is available only on the Creator machine.'}
            </p>
          </div>
        )}

        {panel === 'transcript' && (
          <div className="max-h-[min(46vh,390px)] overflow-y-auto p-3 sm:p-4">
            <div className="mb-3 flex items-center justify-between gap-2">
              <div>
                <h2 className="text-sm font-bold text-white">Complete written transcript</h2>
                <p className="text-[11px] text-slate-400">
                  Every chapter is available as text; select a chapter to continue the tour there.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPanel('story')}
                className="rounded-md border border-white/10 px-2.5 py-1.5 text-[11px] text-slate-200 hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300"
              >
                Back to journey
              </button>
            </div>
            <ol className="space-y-2">
              {chapters.map((item, index) => (
                <li
                  key={item.id}
                  className={`rounded-lg border p-3 ${
                    index === activeIndex
                      ? 'border-cyan-400/40 bg-cyan-500/[.08]'
                      : 'border-white/10 bg-white/[.025]'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => {
                      onActiveIndexChange(index);
                      onPlayingChange(false);
                      setPanel('story');
                    }}
                    className="text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300"
                  >
                    <span className="text-[10px] font-semibold uppercase tracking-wider text-cyan-300">
                      Chapter {item.section}{item.appId ? ' · Application world' : ''}
                    </span>
                    <span className="mt-0.5 block text-xs font-bold text-white">{item.title}</span>
                    <span className={`mt-1 block leading-relaxed text-slate-300 ${largeText ? 'text-sm' : 'text-xs'}`}>
                      {item.narration}
                    </span>
                  </button>
                </li>
              ))}
            </ol>
          </div>
        )}

        {panel === 'pricing' && (
          <div className="max-h-[min(46vh,390px)] overflow-y-auto p-3 sm:p-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="text-sm font-bold text-white">Pricing &amp; editions</h2>
                <p className="mt-1 text-xs leading-relaxed text-slate-300">
                  Peace. Quote from the scope, not from a guess. No verified rate sheet is connected
                  here: define the work, confirm every inclusion, then agree on the final cost before
                  any payment.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPanel('story')}
                aria-label="Return to journey"
                className="rounded-md p-1.5 text-slate-400 hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-3 grid gap-2 sm:grid-cols-2">
              <article className="rounded-xl border border-cyan-400/25 bg-cyan-500/[.06] p-3">
                <h3 className="text-xs font-bold text-cyan-100">Personal Edition</h3>
                <p className="mt-1 text-[11px] leading-relaxed text-slate-300">
                  One person, one mission. Name the apps, devices, storage, setup, and support you
                  need; confirm the scope before the quote sets the number.
                </p>
              </article>
              <article className="rounded-xl border border-violet-400/25 bg-violet-500/[.06] p-3">
                <h3 className="text-xs font-bold text-violet-100">Company Edition</h3>
                <p className="mt-1 text-[11px] leading-relaxed text-slate-300">
                  A team needs room to coordinate. Define roles, permissions, workflows, integrations,
                  devices, and support; then confirm what the quote actually includes.
                </p>
              </article>
            </div>

            <div className="mt-2 rounded-xl border border-amber-300/20 bg-amber-500/[.05] p-3 text-[11px] leading-relaxed text-slate-300">
              <strong className="text-amber-100">Hosting and equipment:</strong> The ambition is remote
              self-hosting without requiring customer-owned GPU hardware. That is a product goal, not a
              capability this site has verified or provisioned. Confirm the hosting location, capacity,
              data controls, and equipment requirements before calling it a deliverable.
            </div>

            <div className="mt-3 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={openOnboarding}
                className="inline-flex items-center gap-2 rounded-lg bg-cyan-500/25 px-3 py-2 text-xs font-bold text-cyan-100 ring-1 ring-cyan-400/40 hover:bg-cyan-500/35 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-200"
              >
                Finalize your ecosystem · request a scoped quote
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => setPanel('story')}
                className="rounded-lg border border-white/10 px-3 py-2 text-xs font-semibold text-slate-200 hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300"
              >
                Return to journey
              </button>
            </div>
          </div>
        )}

        {panel === 'onboarding' && (
          <div className="max-h-[min(54vh,470px)] overflow-y-auto p-3 sm:p-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="text-sm font-bold text-white">Onboarding — build your universe</h2>
                <p className="mt-1 text-xs leading-relaxed text-slate-300">
                  Peace. Every real launch needs a blueprint. Here is the proposed route from invitation
                  to activation; keep the record exact: this form creates no account, takes no payment,
                  installs no software, registers no hardware, and activates no service.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPanel('pricing')}
                aria-label="Return to pricing information"
                className="rounded-md p-1.5 text-slate-400 hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <ol className="mt-3 grid gap-x-4 gap-y-1.5 text-[11px] leading-relaxed text-slate-300 sm:grid-cols-2">
              <li>1. Start with the preview; name your mission and preferred edition.</li>
              <li>2. Set the scope; confirm price, data boundaries, support, and terms.</li>
              <li>3. Use a verified invitation and ZITADEL sign-in (not connected here).</li>
              <li>4. Match each product to a server-checked entitlement.</li>
              <li>5. Receive only an authorized, compatible package.</li>
              <li>6. Install Device Bridge and review what it can access.</li>
              <li>7. Establish a Device Passport and verify the connection.</li>
              <li>8. Activate only the services named in the agreement.</li>
            </ol>

            <form onSubmit={handleOnboardingSubmit} className="mt-4 grid gap-2.5 sm:grid-cols-2">
              <div>
                <label htmlFor="journey-name" className="block text-[11px] font-medium text-slate-300">
                  Contact name *
                </label>
                <input
                  id="journey-name"
                  type="text"
                  autoComplete="name"
                  required
                  value={contactName}
                  onChange={(event) => setContactName(event.target.value)}
                  className="mt-1 w-full rounded-md border border-white/15 bg-[#030a11] px-2.5 py-2 text-xs text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300"
                />
              </div>
              <div>
                <label htmlFor="journey-email" className="block text-[11px] font-medium text-slate-300">
                  Email address *
                </label>
                <input
                  id="journey-email"
                  type="email"
                  autoComplete="email"
                  required
                  value={contactEmail}
                  onChange={(event) => setContactEmail(event.target.value)}
                  className="mt-1 w-full rounded-md border border-white/15 bg-[#030a11] px-2.5 py-2 text-xs text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300"
                />
              </div>
              <div>
                <label htmlFor="journey-organization" className="block text-[11px] font-medium text-slate-300">
                  Organization (optional)
                </label>
                <input
                  id="journey-organization"
                  type="text"
                  autoComplete="organization"
                  value={organization}
                  onChange={(event) => setOrganization(event.target.value)}
                  className="mt-1 w-full rounded-md border border-white/15 bg-[#030a11] px-2.5 py-2 text-xs text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300"
                />
              </div>
              <div>
                <label htmlFor="journey-edition" className="block text-[11px] font-medium text-slate-300">
                  Edition of interest
                </label>
                <select
                  id="journey-edition"
                  value={edition}
                  onChange={(event) => setEdition(event.target.value)}
                  className="mt-1 w-full rounded-md border border-white/15 bg-[#030a11] px-2.5 py-2 text-xs text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300"
                >
                  <option>Personal Edition</option>
                  <option>Company Edition</option>
                  <option>Not sure yet</option>
                </select>
              </div>
              <div>
                <label htmlFor="journey-apps" className="block text-[11px] font-medium text-slate-300">
                  Applications you are interested in
                </label>
                <input
                  id="journey-apps"
                  type="text"
                  value={applications}
                  onChange={(event) => setApplications(event.target.value)}
                  placeholder="For example: Office, advertising, Continuum"
                  className="mt-1 w-full rounded-md border border-white/15 bg-[#030a11] px-2.5 py-2 text-xs text-white placeholder:text-slate-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300"
                />
              </div>
              <div>
                <label htmlFor="journey-devices" className="block text-[11px] font-medium text-slate-300">
                  Device needs
                </label>
                <input
                  id="journey-devices"
                  type="text"
                  value={deviceNeeds}
                  onChange={(event) => setDeviceNeeds(event.target.value)}
                  placeholder="Device types or approximate count"
                  className="mt-1 w-full rounded-md border border-white/15 bg-[#030a11] px-2.5 py-2 text-xs text-white placeholder:text-slate-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300"
                />
              </div>
              <div>
                <label htmlFor="journey-hosting" className="block text-[11px] font-medium text-slate-300">
                  Hosting preference
                </label>
                <select
                  id="journey-hosting"
                  value={hostingNeeds}
                  onChange={(event) => setHostingNeeds(event.target.value)}
                  className="mt-1 w-full rounded-md border border-white/15 bg-[#030a11] px-2.5 py-2 text-xs text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300"
                >
                  <option value="">Not sure yet</option>
                  <option>Remote / self-hosting concept</option>
                  <option>Customer-managed environment</option>
                  <option>Discuss options</option>
                </select>
              </div>
              <div>
                <label htmlFor="journey-priorities" className="block text-[11px] font-medium text-slate-300">
                  Priorities or timing
                </label>
                <input
                  id="journey-priorities"
                  type="text"
                  value={priorities}
                  onChange={(event) => setPriorities(event.target.value)}
                  className="mt-1 w-full rounded-md border border-white/15 bg-[#030a11] px-2.5 py-2 text-xs text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300"
                />
              </div>
              <div className="sm:col-span-2">
                <p className="text-[10px] leading-relaxed text-slate-500">
                  Keep credentials, payment details, private keys, and sensitive device information out
                  of this form. Your entries stay in this tab; they enter an email only if you open the
                  draft yourself.
                </p>
                <button
                  type="submit"
                  className="mt-2 inline-flex items-center gap-2 rounded-lg bg-cyan-500/25 px-3 py-2 text-xs font-bold text-cyan-100 ring-1 ring-cyan-400/40 hover:bg-cyan-500/35 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-200"
                >
                  <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                  Prepare onboarding email draft
                </button>
                {emailDraft && (
                  <p className="mt-2 text-xs text-emerald-200" role="status">
                    Draft prepared. Review every line, then send only if you choose: {' '}
                    <a className="font-semibold underline" href={emailDraft}>
                      Open email draft to osirussees@gmail.com
                    </a>
                    . The site will not send it for you.
                  </p>
                )}
              </div>
            </form>

            <div className="mt-4 flex flex-wrap gap-2 border-t border-white/10 pt-3">
              <button
                type="button"
                onClick={() => setPanel('pricing')}
                className="inline-flex items-center gap-1.5 rounded-md border border-white/10 px-2.5 py-1.5 text-[11px] text-slate-200 hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300"
              >
                <CircleDollarSign className="h-3.5 w-3.5" aria-hidden="true" />
                Pricing information
              </button>
              <button
                type="button"
                onClick={() => setPanel('story')}
                className="rounded-md border border-white/10 px-2.5 py-1.5 text-[11px] text-slate-200 hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300"
              >
                Return to journey
              </button>
            </div>
          </div>
        )}

        {panel === 'story' && (
          <details className="border-t border-white/10 px-3 py-1.5 sm:px-4">
            <summary className="flex cursor-pointer list-none items-center gap-1.5 text-[10px] font-semibold text-slate-400 hover:text-slate-200">
              <ChevronDown className="h-3 w-3" aria-hidden="true" />
              Accessibility and privacy
            </summary>
            <p className="pb-1 pt-1.5 text-[10px] leading-relaxed text-slate-400">
              All journey content is written and keyboard accessible. Reduced-motion settings disable
              camera travel while retaining the written guide and gateway highlight. Your onboarding
              entries stay in this tab until you close it and are never submitted automatically.
            </p>
          </details>
        )}
      </section>
    </div>
  );
};
