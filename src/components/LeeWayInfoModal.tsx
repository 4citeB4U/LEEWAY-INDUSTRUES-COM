import React, { useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Check,
  ChevronDown,
  ChevronUp,
  Cpu,
  ExternalLink,
  FileText,
  Globe,
  HelpCircle,
  Info,
  Laptop,
  LockKeyhole,
  Package,
  ShieldCheck,
  Sparkles,
  X,
} from 'lucide-react';
import {
  CROSS_DEVICE_PLATFORMS,
  FAQ_ITEMS,
  LEEWAY_METHOD_STEPS,
  LEEWAY_VS_CONVENTIONAL,
  OFFICIAL_BRAND_STATEMENTS,
  OFFICIAL_LEEWAY_DOCUMENTS,
  OWNERSHIP_BOUNDARY_ROWS,
  SIGNATURE_UNIVERSE_WORLDS,
  SIX_REQUIRED_FUNCTIONS,
  TWELVE_ECOSYSTEM_PILLARS,
  TWENTY_FOUR_PACKAGE_ITEMS,
  WHAT_YOU_ARE_RESPONSIBLE_FOR,
  WHAT_YOU_KEEP_PERMANENTLY,
} from '../data/leewayCopy';

export type InfoSheetTopic = 'about' | 'included' | 'how' | 'support';

interface LeeWayInfoModalProps {
  topic: InfoSheetTopic | null;
  onChangeTopic: (topic: InfoSheetTopic) => void;
  onClose: () => void;
  onEnterWorld: (worldId: string) => void;
  onOpenExploreDrawer: () => void;
  onOpenTablet: () => void;
}

export const LeeWayInfoModal: React.FC<LeeWayInfoModalProps> = ({
  topic,
  onChangeTopic,
  onClose,
  onEnterWorld,
  onOpenExploreDrawer,
  onOpenTablet,
}) => {
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);
  const [showFullPackage, setShowFullPackage] = useState(false);

  if (!topic) return null;

  const tabs: { id: InfoSheetTopic; label: string; icon: React.ReactNode }[] = [
    { id: 'about', label: 'About LeeWay', icon: <Info className="w-4 h-4" /> },
    { id: 'included', label: "What's Included & Ownership", icon: <Package className="w-4 h-4" /> },
    { id: 'how', label: 'How It Works', icon: <Cpu className="w-4 h-4" /> },
    { id: 'support', label: 'FAQ & Support', icon: <HelpCircle className="w-4 h-4" /> },
  ];

  const handleJumpWorld = (worldId: string) => {
    onClose();
    onEnterWorld(worldId);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="LeeWay Sovereign Ecosystem Information"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/82 p-3 sm:p-6"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-[1100px] max-h-[92vh] flex flex-col rounded-2xl bg-[#051511] border border-amber-400/40 text-emerald-50 shadow-2xl overflow-hidden">
        {/* TOP HEADER + TAB NAVIGATION */}
        <div className="shrink-0 px-6 sm:px-8 pt-6 pb-4 border-b border-emerald-400/20 bg-[#04110e]">
          <div className="flex items-start justify-between gap-4">
            <div className="space-y-1.5">
              <div className="text-xs sm:text-sm font-semibold tracking-wide text-amber-300">
                LeeWay Sovereign Ecosystem · A World in Worlds
              </div>
              <h2 className="font-display text-2xl sm:text-3xl lg:text-[38px] font-extrabold text-white tracking-[-0.02em] leading-[1.1] text-balance">
                {topic === 'about'
                  ? OFFICIAL_BRAND_STATEMENTS.mainHeadline
                  : topic === 'included'
                    ? 'What You Receive, What Stays Yours, and What You Handle'
                    : topic === 'how'
                      ? 'How the LeeWay Living Motherboard & Worlds Work'
                      : 'Frequently Asked Questions & Support'}
              </h2>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close dialog"
              className="p-2 rounded-lg text-emerald-300/80 hover:text-white hover:bg-emerald-950/90 transition-colors shrink-0"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Interactive Tab Bar */}
          <div className="flex flex-wrap items-center gap-2 mt-5 p-1.5 rounded-xl bg-[#071e18] border border-emerald-400/20">
            {tabs.map((tab) => {
              const active = topic === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => onChangeTopic(tab.id)}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold whitespace-nowrap transition-colors ${
                    active
                      ? 'bg-amber-400 text-[#051410]'
                      : 'text-emerald-100/85 hover:text-white hover:bg-emerald-900/50'
                  }`}
                >
                  {tab.icon}
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* SCROLLABLE BODY */}
        <div className="flex-1 overflow-y-auto studio-scroll px-6 sm:px-8 py-7 space-y-10">
          {/* ===============================================================
              TAB 1: ABOUT LEEWAY
              =============================================================== */}
          {topic === 'about' && (
            <>
              {/* Hero Ownership Mission */}
              <section className="space-y-4">
                <p className="font-display text-xl sm:text-2xl font-bold text-amber-200 leading-snug">
                  {OFFICIAL_BRAND_STATEMENTS.subHeadline}
                </p>
                <p className="text-base sm:text-[17px] text-emerald-50/92 leading-[1.7] max-w-[72ch]">
                  {OFFICIAL_BRAND_STATEMENTS.corePromise}{' '}
                  {OFFICIAL_BRAND_STATEMENTS.citizenRecruitment} Whether you are a student, creator,
                  family, developer, or entrepreneur, LeeWay is built around five enduring values:{' '}
                  <strong className="text-white font-semibold">
                    ownership, freedom, intelligence, creation, and independence
                  </strong>
                  .
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-2">
                  <div className="rounded-xl bg-[#071e18] border border-emerald-400/20 p-4 space-y-1.5">
                    <div className="font-display text-sm font-bold text-amber-300">
                      For Creators &amp; Builders
                    </div>
                    <div className="text-sm text-emerald-100/90 leading-relaxed">
                      {OFFICIAL_BRAND_STATEMENTS.businessStatement}
                    </div>
                  </div>
                  <div className="rounded-xl bg-[#071e18] border border-emerald-400/20 p-4 space-y-1.5">
                    <div className="font-display text-sm font-bold text-amber-300">
                      Meet Agent Lee
                    </div>
                    <div className="text-sm text-emerald-100/90 leading-relaxed">
                      {OFFICIAL_BRAND_STATEMENTS.agentLeeStatement}
                    </div>
                  </div>
                  <div className="rounded-xl bg-[#071e18] border border-emerald-400/20 p-4 space-y-1.5">
                    <div className="font-display text-sm font-bold text-amber-300">
                      Unified Connectivity
                    </div>
                    <div className="text-sm text-emerald-100/90 leading-relaxed">
                      {OFFICIAL_BRAND_STATEMENTS.connectivityStatement}
                    </div>
                  </div>
                  <div className="rounded-xl bg-[#071e18] border border-emerald-400/20 p-4 space-y-1.5">
                    <div className="font-display text-sm font-bold text-amber-300">
                      Human Sovereignty
                    </div>
                    <div className="text-sm text-emerald-100/90 leading-relaxed">
                      {OFFICIAL_BRAND_STATEMENTS.independenceStatement}
                    </div>
                  </div>
                </div>
              </section>

              <div className="h-px bg-emerald-400/15" />

              {/* Quick Clarity: What You Keep vs What You Are Responsible For */}
              <section className="space-y-4">
                <div className="flex flex-wrap items-baseline justify-between gap-3">
                  <div>
                    <h3 className="font-display text-xl sm:text-2xl font-bold text-white tracking-tight">
                      Clear Ownership From Day One
                    </h3>
                    <p className="text-sm sm:text-[15px] text-emerald-200/85 mt-1">
                      Plain-language separation between what stays permanently yours and optional services you control.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onChangeTopic('included')}
                    className="text-sm font-semibold text-amber-300 hover:text-amber-200 flex items-center gap-1.5 whitespace-nowrap"
                  >
                    <span>See full 24-item breakdown</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div className="rounded-xl bg-[#071f18] border border-emerald-400/25 p-5 space-y-3">
                    <div className="flex items-center gap-2.5 text-base font-bold text-emerald-200">
                      <ShieldCheck className="w-5 h-5 text-emerald-400 shrink-0" />
                      <span>What We Give You — &amp; What Stays Yours</span>
                    </div>
                    <ul className="space-y-2 text-sm sm:text-[15px] text-emerald-50/92 leading-relaxed">
                      {WHAT_YOU_KEEP_PERMANENTLY.slice(0, 6).map((item) => (
                        <li key={item} className="flex items-start gap-2.5">
                          <Check className="w-4 h-4 text-emerald-400 shrink-0 mt-1" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="rounded-xl bg-[#071a16] border border-amber-400/25 p-5 space-y-3">
                    <div className="flex items-center gap-2.5 text-base font-bold text-amber-200">
                      <Globe className="w-5 h-5 text-amber-400 shrink-0" />
                      <span>What You Are Responsible For</span>
                    </div>
                    <ul className="space-y-2 text-sm sm:text-[15px] text-emerald-50/92 leading-relaxed">
                      {WHAT_YOU_ARE_RESPONSIBLE_FOR.slice(0, 6).map((item) => (
                        <li key={item} className="flex items-start gap-2.5">
                          <span className="text-amber-300 font-bold shrink-0 mt-0.5">·</span>
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </section>

              <div className="h-px bg-emerald-400/15" />

              {/* Explore the 8 Signature Worlds */}
              <section className="space-y-4">
                <div>
                  <h3 className="font-display text-xl sm:text-2xl font-bold text-white tracking-tight">
                    Explore the LeeWay Universe — 8 Signature Worlds
                  </h3>
                  <p className="text-sm sm:text-[15px] text-emerald-200/85 mt-1">
                    Each world has its own identity, purpose, and interactive 3D environment. Click any world to enter immediately.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  {SIGNATURE_UNIVERSE_WORLDS.map((w) => (
                    <button
                      key={w.id}
                      type="button"
                      onClick={() => handleJumpWorld(w.id)}
                      className="text-left group rounded-xl bg-[#071e18] border border-emerald-400/20 hover:border-amber-300/65 hover:bg-[#0b2a22] p-4 transition-colors flex flex-col justify-between gap-3"
                    >
                      <div className="space-y-1.5">
                        <div className="text-xs font-semibold text-emerald-300/85">
                          {w.tagline}
                        </div>
                        <div className="font-display text-base font-bold text-white group-hover:text-amber-200 transition-colors">
                          {w.name}
                        </div>
                        <p className="text-sm text-emerald-100/85 leading-relaxed">
                          {w.description}
                        </p>
                      </div>
                      <div className="flex items-center gap-1.5 text-sm font-semibold text-amber-300">
                        <span>Enter world</span>
                        <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
                      </div>
                    </button>
                  ))}
                </div>
              </section>

              <div className="h-px bg-emerald-400/15" />

              {/* Meet Agent Lee + The L-E-E-W-A-Y Method */}
              <section className="space-y-4">
                <div>
                  <h3 className="font-display text-xl sm:text-2xl font-bold text-white tracking-tight">
                    Meet Agent Lee &amp; The L-E-E-W-A-Y Method
                  </h3>
                  <p className="text-sm sm:text-base text-emerald-100/90 leading-relaxed mt-1.5 max-w-[74ch]">
                    Agent Lee is your dedicated guide across the Motherboard and every connected world —
                    designed to assist with orientation, organization, learning, creative building, and
                    diagnostics while always respecting your explicit permissions and ownership.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
                  {LEEWAY_METHOD_STEPS.map((step) => (
                    <div
                      key={step.word}
                      className="rounded-xl bg-[#071e18] border border-emerald-400/20 p-4 space-y-1.5"
                    >
                      <div className="font-display text-lg font-extrabold text-amber-300">
                        {step.letter}{' '}
                        <span className="text-white text-base font-bold">· {step.word}</span>
                      </div>
                      <p className="text-sm text-emerald-100/85 leading-relaxed">
                        {step.detail}
                      </p>
                    </div>
                  ))}
                </div>
              </section>

              <div className="h-px bg-emerald-400/15" />

              {/* One Ecosystem Across Your Devices */}
              <section className="space-y-4">
                <div>
                  <h3 className="font-display text-xl sm:text-2xl font-bold text-white tracking-tight">
                    One Ecosystem Across Your Devices
                  </h3>
                  <p className="text-sm sm:text-[15px] text-emerald-200/85 mt-1">
                    From imagination to enterprise — built for continuity across the hardware you already own.
                  </p>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  {CROSS_DEVICE_PLATFORMS.map((p) => (
                    <div
                      key={p.name}
                      className="rounded-xl bg-[#071e18] border border-emerald-400/20 p-4 space-y-1.5"
                    >
                      <div className="flex items-center gap-2 text-base font-bold text-white">
                        <Laptop className="w-4 h-4 text-amber-300 shrink-0" />
                        <span>{p.name}</span>
                      </div>
                      <p className="text-sm text-emerald-100/85 leading-relaxed">{p.role}</p>
                    </div>
                  ))}
                </div>
              </section>

              <div className="h-px bg-emerald-400/15" />

              {/* Official LeeWay Library — All 6 Canonical PDFs */}
              <section className="space-y-4">
                <div>
                  <h3 className="font-display text-xl sm:text-2xl font-bold text-white flex items-center gap-2.5 tracking-tight">
                    <BookOpen className="w-5 h-5 text-amber-300" />
                    <span>Official LeeWay Document Library</span>
                  </h3>
                  <p className="text-sm sm:text-[15px] text-emerald-200/85 mt-1">
                    Read the founding vision, Agent Lee origin novel, Sovereign GPU monograph, and executive verification standard directly.
                  </p>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {OFFICIAL_LEEWAY_DOCUMENTS.map((doc) => (
                    <a
                      key={doc.href}
                      href={doc.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group rounded-xl bg-[#071e18] border border-emerald-400/20 hover:border-amber-300/65 hover:bg-[#0b2a22] p-5 transition-colors flex items-start justify-between gap-4"
                    >
                      <div className="space-y-1.5 min-w-0">
                        <div className="text-xs text-amber-300 font-semibold">
                          {doc.category} · PDF
                        </div>
                        <div className="font-display text-base font-bold text-white group-hover:text-amber-200 transition-colors">
                          {doc.title}
                        </div>
                        <p className="text-sm text-emerald-100/85 leading-relaxed">
                          {doc.summary}
                        </p>
                      </div>
                      <span className="shrink-0 p-2.5 rounded-lg bg-emerald-950/80 text-amber-300 group-hover:bg-amber-400 group-hover:text-[#051410] transition-colors">
                        <ExternalLink className="w-4 h-4" />
                      </span>
                    </a>
                  ))}
                </div>
              </section>

              {/* Honest Release & Availability Boundary */}
              <section className="rounded-xl bg-[#071a16] border border-emerald-400/25 p-5 space-y-2">
                <div className="font-display text-sm font-bold text-amber-200">
                  Transparency &amp; Release Status
                </div>
                <p className="text-sm text-emerald-100/90 leading-relaxed">
                  <strong className="text-white">Available interactively right now:</strong> the 3D
                  Sovereign Motherboard, all 29 enterable worlds (including all 8 signature worlds),
                  the enlarged multi-color-ring Dual GPU and USB I/O hardware showcase, live
                  autonomous citizens and data carriers, Virtual Tablet preview, and Agent Lee
                  voice/caption orientation. Creator Studio and world-editing tools are private to
                  the Creator Master Tablet and provisioned owner worlds.{' '}
                  <strong className="text-white">Under active development &amp; qualification:</strong>{' '}
                  commercial managed cloud hosting tiers, live domain registration automation,
                  physical host PCIe GPU bridge qualification, and multi-device Continuum
                  synchronization.
                </p>
              </section>
            </>
          )}

          {/* ===============================================================
              TAB 2: WHAT'S INCLUDED & OWNERSHIP
              =============================================================== */}
          {topic === 'included' && (
            <>
              {/* Side-by-Side: What Stays Yours vs What You Are Responsible For */}
              <section className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="rounded-xl bg-[#072019] border border-emerald-400/30 p-6 space-y-3.5">
                  <div>
                    <div className="text-xs font-semibold text-emerald-300">
                      Permanent User Custody
                    </div>
                    <h3 className="font-display text-xl font-bold text-white mt-1">
                      What You Keep — Even If Paid Services End
                    </h3>
                  </div>
                  <ul className="space-y-2.5 text-sm sm:text-[15px] text-emerald-50/92 leading-relaxed">
                    {WHAT_YOU_KEEP_PERMANENTLY.map((item) => (
                      <li key={item} className="flex items-start gap-2.5">
                        <Check className="w-4 h-4 text-emerald-400 shrink-0 mt-1" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-xl bg-[#081b17] border border-amber-400/30 p-6 space-y-3.5">
                  <div>
                    <div className="text-xs font-semibold text-amber-300">
                      Clear Ongoing Choices &amp; Responsibilities
                    </div>
                    <h3 className="font-display text-xl font-bold text-white mt-1">
                      What You Are Responsible For
                    </h3>
                  </div>
                  <ul className="space-y-2.5 text-sm sm:text-[15px] text-emerald-50/92 leading-relaxed">
                    {WHAT_YOU_ARE_RESPONSIBLE_FOR.map((item) => (
                      <li key={item} className="flex items-start gap-2.5">
                        <span className="text-amber-300 font-bold shrink-0 mt-0.5">·</span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </section>

              <div className="h-px bg-emerald-400/15" />

              {/* 12 Core Pillars */}
              <section className="space-y-4">
                <div>
                  <h3 className="font-display text-xl sm:text-2xl font-bold text-white tracking-tight">
                    12 Pillars of Your LeeWay Ecosystem
                  </h3>
                  <p className="text-sm sm:text-[15px] text-emerald-200/85 mt-1">
                    Designed as a complete personal and business foundation rather than disconnected subscriptions.
                  </p>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {TWELVE_ECOSYSTEM_PILLARS.map((pillar) => (
                    <div
                      key={pillar.number}
                      className="rounded-xl bg-[#071e18] border border-emerald-400/20 p-5 space-y-2"
                    >
                      <div className="text-xs font-mono tabular-nums text-amber-300 font-semibold">
                        {pillar.number} · {pillar.category}
                      </div>
                      <div className="font-display text-base font-bold text-white">
                        {pillar.title}
                      </div>
                      <p className="text-sm text-emerald-100/88 leading-relaxed">
                        {pillar.summary}
                      </p>
                    </div>
                  ))}
                </div>
              </section>

              <div className="h-px bg-emerald-400/15" />

              {/* User Ownership vs What LeeWay Retains */}
              <section className="space-y-3.5">
                <h3 className="font-display text-xl sm:text-2xl font-bold text-white tracking-tight">
                  What Belongs to You vs. What LeeWay Retains
                </h3>
                <div className="overflow-x-auto rounded-xl border border-emerald-400/20">
                  <table className="w-full text-left border-collapse text-sm">
                    <thead>
                      <tr className="bg-[#07211a] text-emerald-200 border-b border-emerald-400/20">
                        <th className="py-3.5 px-4 font-bold">Area</th>
                        <th className="py-3.5 px-4 font-bold text-emerald-300">Belongs to You</th>
                        <th className="py-3.5 px-4 font-bold text-amber-300">Retained by LeeWay</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-emerald-400/15">
                      {OWNERSHIP_BOUNDARY_ROWS.map((row) => (
                        <tr key={row.area} className="bg-[#051813]">
                          <td className="py-3.5 px-4 font-semibold text-white whitespace-nowrap">
                            {row.area}
                          </td>
                          <td className="py-3.5 px-4 text-emerald-50/92 leading-relaxed">
                            {row.belongsToYou}
                          </td>
                          <td className="py-3.5 px-4 text-emerald-100/82 leading-relaxed">
                            {row.retainedByLeeWay}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>

              <div className="h-px bg-emerald-400/15" />

              {/* LeeWay vs Conventional Platforms */}
              <section className="space-y-3.5">
                <h3 className="font-display text-xl sm:text-2xl font-bold text-white tracking-tight">
                  LeeWay Sovereign Ecosystem vs. Conventional Digital Services
                </h3>
                <div className="overflow-x-auto rounded-xl border border-emerald-400/20">
                  <table className="w-full text-left border-collapse text-sm">
                    <thead>
                      <tr className="bg-[#07211a] text-emerald-200 border-b border-emerald-400/20">
                        <th className="py-3.5 px-4 font-bold">Dimension</th>
                        <th className="py-3.5 px-4 font-bold text-emerald-300">LeeWay Ecosystem</th>
                        <th className="py-3.5 px-4 font-bold text-emerald-200/75">Conventional Platforms</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-emerald-400/15">
                      {LEEWAY_VS_CONVENTIONAL.map((row) => (
                        <tr key={row.dimension} className="bg-[#051813]">
                          <td className="py-3.5 px-4 font-semibold text-white whitespace-nowrap">
                            {row.dimension}
                          </td>
                          <td className="py-3.5 px-4 text-emerald-50/94 leading-relaxed">
                            {row.leeway}
                          </td>
                          <td className="py-3.5 px-4 text-emerald-200/75 leading-relaxed">
                            {row.conventional}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>

              <div className="h-px bg-emerald-400/15" />

              {/* 24-Item Personal Ownership Package */}
              <section className="space-y-3.5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="font-display text-xl sm:text-2xl font-bold text-white tracking-tight">
                      Complete 24-Item Personal Ownership Package
                    </h3>
                    <p className="text-sm text-emerald-200/85 mt-1">
                      Full inventory distinguishing permanently retained personal tools from optional renewable services.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowFullPackage((v) => !v)}
                    className="px-4 py-2 rounded-lg text-sm font-semibold bg-[#08251d] border border-emerald-400/35 text-amber-300 hover:bg-[#0c3127] whitespace-nowrap"
                  >
                    {showFullPackage ? 'Show Compact View' : 'Show All 24 Items'}
                  </button>
                </div>

                <div className="overflow-x-auto rounded-xl border border-emerald-400/20">
                  <table className="w-full text-left border-collapse text-sm">
                    <thead>
                      <tr className="bg-[#07211a] text-emerald-200 border-b border-emerald-400/20">
                        <th className="py-3 px-4 font-bold w-14">#</th>
                        <th className="py-3 px-4 font-bold">Included Element</th>
                        <th className="py-3 px-4 font-bold">Purpose</th>
                        <th className="py-3 px-4 font-bold whitespace-nowrap">Custody</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-emerald-400/15">
                      {(showFullPackage
                        ? TWENTY_FOUR_PACKAGE_ITEMS
                        : TWENTY_FOUR_PACKAGE_ITEMS.slice(0, 10)
                      ).map((row) => (
                        <tr key={row.index} className="bg-[#051813]">
                          <td className="py-3 px-4 font-mono tabular-nums text-emerald-300/85">
                            {row.index}
                          </td>
                          <td className="py-3 px-4 font-semibold text-white">{row.item}</td>
                          <td className="py-3 px-4 text-emerald-100/88">{row.purpose}</td>
                          <td
                            className={`py-3 px-4 font-semibold whitespace-nowrap ${
                              row.retention === 'Stays Yours'
                                ? 'text-emerald-300'
                                : 'text-amber-300'
                            }`}
                          >
                            {row.retention}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            </>
          )}

          {/* ===============================================================
              TAB 3: HOW IT WORKS
              =============================================================== */}
          {topic === 'how' && (
            <>
              <section className="space-y-4">
                <h3 className="font-display text-xl sm:text-2xl font-bold text-white tracking-tight">
                  Navigating the Living 3D Motherboard &amp; Worlds
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm sm:text-[15px] text-emerald-100/90 leading-relaxed">
                  <div className="rounded-xl bg-[#071e18] border border-emerald-400/20 p-5 space-y-2">
                    <div className="font-display text-base font-bold text-amber-300">
                      01. Orbit, Zoom &amp; Walk at Street Level
                    </div>
                    <p>
                      Drag anywhere on the 3D scene to orbit around the central Fire Logo CPU,
                      enlarged multi-color-ring Dual GPU, and USB perimeter bays, or press{' '}
                      <strong className="text-white">WASD / Arrow keys</strong> to walk along
                      connected streets alongside citizens and data vehicles.
                    </p>
                  </div>
                  <div className="rounded-xl bg-[#071e18] border border-emerald-400/20 p-5 space-y-2">
                    <div className="font-display text-base font-bold text-amber-300">
                      02. Enter Any of the 29 Sovereign Worlds
                    </div>
                    <p>
                      Click any socketed Motherboard portal dome, outer celestial orbital sphere, or
                      open <strong className="text-white">Explore</strong> to enter LeeWay City,
                      Mountain World, Farm World, Town World, Digital Brain World, LeeWay GPU World,
                      Watch-Win-Sale World, Sovereign Hosting World, and more. Use{' '}
                      <strong className="text-white">Back to Motherboard</strong> anytime.
                    </p>
                  </div>
                  <div className="rounded-xl bg-[#071e18] border border-emerald-400/20 p-5 space-y-2">
                    <div className="font-display text-base font-bold text-amber-300">
                      03. Inspect Living Citizens, Bots &amp; True Data Carriers
                    </div>
                    <p>
                      Click any roaming Digital Light Being, Security Bot, Medic Bot, Agent Lee, or
                      moving file/media carrier on the roads to inspect their live ID card, mission,
                      or file contents.
                    </p>
                  </div>
                  <div className="rounded-xl bg-[#071e18] border border-emerald-400/20 p-5 space-y-2">
                    <div className="font-display text-base font-bold text-amber-300">
                      04. Private Creator Tools
                    </div>
                    <p>
                      The public LeeWay website is for exploration and cannot edit or save changes
                      to the shared world. <strong className="text-white">Creator Studio</strong> is
                      reserved for the Creator Master Tablet and provisioned owner-authorized
                      personal worlds; those controls are not available here.
                    </p>
                  </div>
                </div>
              </section>

              <div className="h-px bg-emerald-400/15" />

              {/* Six Required Functions from Executive Inspection Sheet */}
              <section className="space-y-4">
                <div>
                  <h3 className="font-display text-xl sm:text-2xl font-bold text-white tracking-tight">
                    One Vision. Six Functions. Proven Work.
                  </h3>
                  <p className="text-sm sm:text-[15px] text-emerald-200/85 mt-1">
                    Every part of the LeeWay Ecosystem is inspected against six foundational system functions.
                  </p>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {SIX_REQUIRED_FUNCTIONS.map((fn) => (
                    <div
                      key={fn.code}
                      className="rounded-xl bg-[#071e18] border border-emerald-400/20 p-5 space-y-2"
                    >
                      <div className="font-mono tabular-nums text-xs font-semibold text-amber-300">
                        Function {fn.code}
                      </div>
                      <div className="font-display text-base font-bold text-white">{fn.title}</div>
                      <p className="text-sm text-emerald-100/88 leading-relaxed">{fn.summary}</p>
                    </div>
                  ))}
                </div>
              </section>

              <div className="rounded-xl bg-[#071e18] border border-amber-400/30 p-5 flex flex-wrap items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="font-display text-base font-bold text-white">
                    Try the Floating Virtual Tablet
                  </div>
                  <div className="text-sm text-emerald-200/85">
                    Launch the live interactive LeeWay Master Tablet interface right over the Motherboard.
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenTablet();
                  }}
                  className="px-5 py-2.5 rounded-lg text-sm font-bold leeway-gold-btn whitespace-nowrap"
                >
                  Open Virtual Tablet
                </button>
              </div>
            </>
          )}

          {/* ===============================================================
              TAB 4: FAQ & SUPPORT
              =============================================================== */}
          {topic === 'support' && (
            <>
              <section className="space-y-3.5">
                <h3 className="font-display text-xl sm:text-2xl font-bold text-white tracking-tight">
                  Frequently Asked Questions
                </h3>
                <div className="divide-y divide-emerald-400/15 rounded-xl border border-emerald-400/20 overflow-hidden bg-[#071c17]">
                  {FAQ_ITEMS.map((faq, idx) => {
                    const isOpen = openFaqIndex === idx;
                    return (
                      <div key={faq.question}>
                        <button
                          type="button"
                          onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                          className="w-full flex items-center justify-between gap-4 px-5 py-4 text-left hover:bg-[#0b2720] transition-colors"
                        >
                          <span className="text-base font-semibold text-white">
                            {faq.question}
                          </span>
                          {isOpen ? (
                            <ChevronUp className="w-5 h-5 text-amber-300 shrink-0" />
                          ) : (
                            <ChevronDown className="w-5 h-5 text-emerald-300/75 shrink-0" />
                          )}
                        </button>
                        {isOpen && (
                          <div className="px-5 pb-5 text-sm sm:text-[15px] text-emerald-100/90 leading-relaxed">
                            {faq.answer}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </section>

              <div className="h-px bg-emerald-400/15" />

              <section className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="rounded-xl bg-[#071e18] border border-emerald-400/20 p-5 space-y-2">
                  <div className="flex items-center gap-2 text-base font-bold text-white">
                    <Sparkles className="w-4 h-4 text-amber-300" />
                    <span>Guided Help From Agent Lee</span>
                  </div>
                  <p className="text-sm text-emerald-100/88 leading-relaxed">
                    Toggle Agent Lee anytime from the Explore menu for synchronized voice-and-caption
                    guidance across every world. Voice playback and microphone input stay under your
                    explicit control in Settings.
                  </p>
                </div>

                <div className="rounded-xl bg-[#071e18] border border-emerald-400/20 p-5 space-y-2">
                  <div className="flex items-center gap-2 text-base font-bold text-white">
                    <FileText className="w-4 h-4 text-amber-300" />
                    <span>Reference Monographs &amp; Backups</span>
                  </div>
                  <p className="text-sm text-emerald-100/88 leading-relaxed">
                    This public experience is read-only. Creator Studio access belongs in the
                    Creator Master Tablet or a provisioned personal world; public browsing does not
                    grant editing, saving, or export controls.
                  </p>
                </div>
              </section>
            </>
          )}
        </div>

        {/* FOOTER BAR */}
        <div className="shrink-0 px-6 sm:px-8 py-4 border-t border-emerald-400/20 bg-[#04110e] flex flex-wrap items-center justify-between gap-3">
          <div className="text-xs sm:text-sm text-emerald-300/80 font-medium">
            {OFFICIAL_BRAND_STATEMENTS.footerBrand} · {OFFICIAL_BRAND_STATEMENTS.watermark}
          </div>
          <div className="flex items-center gap-2.5">
            <div
              aria-disabled="true"
              title="Creator Studio is private to the Creator Master Tablet and provisioned personal worlds"
              className="flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-semibold bg-[#101b16] border border-white/10 text-emerald-100/55"
            >
              <LockKeyhole className="w-4 h-4 shrink-0" />
              <span>Creator Studio · Private</span>
            </div>
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenExploreDrawer();
              }}
              className="px-5 py-2.5 rounded-lg text-sm font-bold leeway-gold-btn whitespace-nowrap"
            >
              Explore All Worlds
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
