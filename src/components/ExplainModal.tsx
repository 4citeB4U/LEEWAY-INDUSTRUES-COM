import React, { useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  ChevronDown,
  Compass,
  ExternalLink,
  HelpCircle,
  Mail,
  Send,
  X,
} from 'lucide-react';

export type ExplainTabId = 'about' | 'faq' | 'contact';

interface ExplainModalProps {
  open: boolean;
  initialTab?: ExplainTabId;
  onClose: () => void;
  onStartJourney: () => void;
}

interface FaqItem {
  q: string;
  a: string;
}

const FAQ_ITEMS: FaqItem[] = [
  {
    q: 'What is the LeeWay Sovereign Ecosystem ("A World in Worlds")?',
    a: 'Peace. Check the architecture: this public preview places registered LeeWay app gateways around a 3D motherboard. Different districts, different design missions, one map. The scene and its local widgets are here to explore; a gateway is not proof that its remote service is online. Read the interface, then read the evidence.',
  },
  {
    q: 'How do I explore inside an Application World?',
    a: 'Choose a gateway on the board to enter its 3D world and open the matching workstation in this website. Inside, select a facility to open its preview while the scene stays active. Move with WASD or the arrow keys, hold Shift to run, and press F for flight (Space or E up; C or Q down). Press Esc to close a widget or return to the main universe. Your controls call the route.',
  },
  {
    q: 'What are Synthetic Lightforms and how do I inspect them?',
    a: 'Synthetic Lightforms are browser-local demo profiles, not people, employees, or verified identities. Open a profile to inspect its prototype labels and assignment controls. The record can show how a mission interface is designed; it cannot verify a real credential or prove a workforce service is connected.',
  },
  {
    q: 'Can I purchase LeeWay products inside the 3D Universe?',
    a: 'Watch-Win-Sale puts the advertising and product-marketplace concept on screen: commercial lengths, a proposed weekly placement, and a sample catalog. The catalog is not an offer. Campaign intake stays in this browser; ad delivery, publishing, payment, and license fulfillment are not connected.',
  },
  {
    q: 'How do Creator-only worlds and dynamic app provisioning work?',
    a: 'LeeWay Core HQ is Creator-only. This client-side preview does not provide production Creator authorization, ZITADEL sign-in, or a server-side provisioning boundary. A local demo role can open prototype controls; it cannot establish production access. The boundary stays clear.',
  },
  {
    q: 'Who is Agent Lee and what are LeeWay Innovations & LeeWay Industries?',
    a: 'Peace. Agent Lee on the frequency. In this preview, I am the written guide: I can point out the board, the gateways, and the controls on screen. I do not authenticate visitors or operate remote services here. Approved Voice Fabric audio is not connected, so no substitute system voice is used.',
  },
];

export const ExplainModal: React.FC<ExplainModalProps> = ({
  open,
  initialTab = 'about',
  onClose,
  onStartJourney,
}) => {
  const [activeTab, setActiveTab] = useState<ExplainTabId>(initialTab);
  const [openFaqIdx, setOpenFaqIdx] = useState<number>(0);

  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactTopic, setContactTopic] = useState('General Inquiry');
  const [contactMessage, setContactMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);

  if (!open) return null;

  const handleSubmitContact = (e: React.FormEvent) => {
    e.preventDefault();
    if (!contactName.trim() || !contactEmail.trim() || !contactMessage.trim()) return;
    setSubmitted(true);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-3 sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-label="Explain LeeWay Universe — About, FAQ, and Contact"
    >
      <div className="flex h-[min(88vh,860px)] w-full max-w-6xl flex-col overflow-hidden rounded-2xl border border-cyan-400/35 bg-[#071019] shadow-2xl">
        {/* Modal Header & Section Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-cyan-400/20 bg-[#0b1926] px-5 py-3">
          <div className="flex flex-wrap items-center gap-3">
            <div>
              <h2 className="text-sm font-bold tracking-[0.12em] text-white sm:text-base">
                LEEWAY SOVEREIGN ECOSYSTEM
              </h2>
              <p className="text-[10px] font-semibold tracking-[0.18em] text-cyan-300 sm:text-xs">
                A WORLD IN WORLDS
              </p>
              <p className="mt-0.5 text-[8px] font-medium tracking-[0.12em] text-white/45">
                POWERED BY LEEWAY INNOVATIONS — A LEEWAY INDUSTRIES PRODUCT
              </p>
            </div>

            <nav
              className="flex items-center gap-1 rounded-xl border border-white/10 bg-[#060d15] p-1"
              aria-label="Explain sections"
            >
              <button
                type="button"
                onClick={() => setActiveTab('about')}
                className={`flex items-center gap-1.5 whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                  activeTab === 'about'
                    ? 'bg-cyan-500/20 text-cyan-200 ring-1 ring-cyan-400/40'
                    : 'text-slate-300 hover:bg-white/[0.06] hover:text-white'
                }`}
              >
                <BookOpen className="h-3.5 w-3.5" />
                <span>About (Living Book)</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('faq')}
                className={`flex items-center gap-1.5 whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                  activeTab === 'faq'
                    ? 'bg-cyan-500/20 text-cyan-200 ring-1 ring-cyan-400/40'
                    : 'text-slate-300 hover:bg-white/[0.06] hover:text-white'
                }`}
              >
                <HelpCircle className="h-3.5 w-3.5" />
                <span>Frequently Asked Questions</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('contact')}
                className={`flex items-center gap-1.5 whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                  activeTab === 'contact'
                    ? 'bg-cyan-500/20 text-cyan-200 ring-1 ring-cyan-400/40'
                    : 'text-slate-300 hover:bg-white/[0.06] hover:text-white'
                }`}
              >
                <Mail className="h-3.5 w-3.5" />
                <span>Contact</span>
              </button>
            </nav>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close Explain window"
            className="rounded-lg border border-white/10 p-1.5 text-slate-300 transition-colors hover:bg-white/10 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Tab Body */}
        <div className="min-h-0 flex-1 overflow-y-auto">
          {activeTab === 'about' && (
            <div className="flex h-full flex-col">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 bg-[#08131d] px-5 py-2 text-xs text-slate-300">
                <span>
                  Discover LeeWay — The Living Book (Founding Vision Edition 03, Agent Lee &amp;
                  Ecosystem Guide)
                </span>
                <a
                  href="./assets/aistudio/Discover-LeeWay-Public_70587d15.html"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 whitespace-nowrap font-medium text-cyan-300 hover:text-cyan-200"
                >
                  <span>Open Full Page</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
                <button
                  type="button"
                  onClick={onStartJourney}
                  className="inline-flex items-center gap-1 whitespace-nowrap rounded-md border border-cyan-400/30 px-2.5 py-1 text-[11px] font-semibold text-cyan-200 hover:bg-cyan-500/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300"
                >
                  <Compass className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Start the LeeWay Journey</span>
                </button>
              </div>
              <div className="shrink-0 border-b border-white/10 bg-[#08131d]/80 px-5 py-3">
                <h3 className="text-sm font-bold text-white">
                  Welcome to the LeeWay Sovereign Ecosystem
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-slate-300">
                  Read the board, choose a registered world, and open its preview widget without
                  leaving the scene. The interface is here; each service still has to earn its claim
                  with evidence.
                </p>
              </div>
              <iframe
                src="./assets/aistudio/Discover-LeeWay-Public_70587d15.html"
                title="Discover LeeWay — The Living Book"
                className="h-full min-h-[520px] w-full flex-1 border-0 bg-[#070e16]"
              />
              <footer className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-t border-white/10 bg-[#060d14] px-5 py-2 text-[9px]">
                <span className="font-semibold tracking-[0.12em] text-slate-200">
                  LEEWAY SOVEREIGN ECOSYSTEM · A WORLD IN WORLDS
                </span>
                <span className="font-medium tracking-[0.1em] text-white/40">
                  POWERED BY LEEWAY INNOVATIONS — A LEEWAY INDUSTRIES PRODUCT
                </span>
              </footer>
            </div>
          )}

          {activeTab === 'faq' && (
            <div className="mx-auto max-w-4xl space-y-4 p-6">
              <div>
                <h3 className="text-xl font-bold text-white">Frequently Asked Questions</h3>
                <p className="mt-1 text-sm text-slate-400">
                  Guides for navigating the 3D motherboard, interacting with citizens and Light
                  Beings, and exploring the LeeWay architecture.
                </p>
              </div>

              <div className="space-y-2.5">
                {FAQ_ITEMS.map((item, idx) => {
                  const isOpen = openFaqIdx === idx;
                  return (
                    <div
                      key={item.q}
                      className="overflow-hidden rounded-xl border border-white/10 bg-[#0b1824]"
                    >
                      <button
                        type="button"
                        onClick={() => setOpenFaqIdx(isOpen ? -1 : idx)}
                        aria-expanded={isOpen}
                        className="flex w-full items-center justify-between gap-4 px-5 py-3.5 text-left text-sm font-semibold text-slate-100 transition-colors hover:bg-white/[0.04]"
                      >
                        <span>{item.q}</span>
                        <ChevronDown
                          className={`h-4 w-4 shrink-0 text-cyan-400 transition-transform duration-200 ${
                            isOpen ? 'rotate-180' : ''
                          }`}
                        />
                      </button>
                      {isOpen && (
                        <div className="border-t border-white/10 px-5 py-3.5 text-sm leading-relaxed text-slate-300">
                          {item.a}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {activeTab === 'contact' && (
            <div className="mx-auto grid max-w-5xl grid-cols-1 gap-6 p-6 md:grid-cols-2">
              <div className="space-y-5">
                <div>
                  <h3 className="text-xl font-bold text-white">Contact LeeWay Innovations</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-300">
                    Reach out regarding the LeeWay Universe Motherboard, Agent Lee ecosystem tools,
                    partnerships, or product inquiries.
                  </p>
                </div>

                <div className="space-y-3 rounded-xl border border-white/10 bg-[#0b1824] p-4 text-sm">
                  <div>
                    <div className="text-xs font-medium text-slate-400">Organization</div>
                    <div className="mt-0.5 font-semibold text-white">
                      LeeWay Innovations · A LeeWay Industries Product
                    </div>
                  </div>
                  <div className="border-t border-white/10 pt-3">
                    <div className="text-xs font-medium text-slate-400">Direct Email</div>
                    <a
                      href="mailto:osirussees@gmail.com"
                      className="mt-0.5 inline-block font-mono text-cyan-300 hover:text-cyan-200"
                    >
                      osirussees@gmail.com
                    </a>
                  </div>
                  <div className="border-t border-white/10 pt-3">
                    <div className="text-xs font-medium text-slate-400">
                      Ecosystem Product Repositories
                    </div>
                    <ul className="mt-2 space-y-1.5 text-xs">
                      <li>
                        <a
                          href="https://github.com/agentlee2116-ctrl/Leeway-Global-P2P"
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-cyan-300 hover:underline"
                        >
                          <span>LeeWay Global Family Connect</span>
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      </li>
                      <li>
                        <a
                          href="https://github.com/larrylee2912-ux/Direct-Connect-Portal"
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-cyan-300 hover:underline"
                        >
                          <span>Direct Connect Portal</span>
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      </li>
                      <li>
                        <a
                          href="https://github.com/larrylee2912-ux/Motion-Glyph-LAB"
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-cyan-300 hover:underline"
                        >
                          <span>Motion-Glyph-LAB</span>
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      </li>
                      <li>
                        <a
                          href="https://github.com/larrylee2912-ux/Watch-Win-Sale"
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-cyan-300 hover:underline"
                        >
                          <span>Watch-Win-Sale</span>
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      </li>
                    </ul>
                  </div>
                </div>
              </div>

              {/* Interactive Contact Form */}
              <div className="rounded-xl border border-white/10 bg-[#0b1824] p-5">
                {submitted ? (
                  <div className="flex h-full flex-col items-center justify-center py-8 text-center">
                    <CheckCircle2 className="h-10 w-10 text-emerald-400" />
                    <h4 className="mt-3 text-base font-semibold text-white">Message Prepared</h4>
                    <p className="mt-1.5 max-w-sm text-xs leading-relaxed text-slate-300">
                      Thank you, {contactName}. You can send this directly to{' '}
                      <a
                        href={`mailto:osirussees@gmail.com?subject=${encodeURIComponent(
                          `[LeeWay Universe] ${contactTopic}`,
                        )}&body=${encodeURIComponent(
                          `From: ${contactName} (${contactEmail})\n\n${contactMessage}`,
                        )}`}
                        className="text-cyan-300 underline"
                      >
                        osirussees@gmail.com
                      </a>{' '}
                      via your mail client or submit another note below.
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setSubmitted(false);
                        setContactMessage('');
                      }}
                      className="mt-4 rounded-lg border border-white/15 bg-white/[0.06] px-4 py-1.5 text-xs font-medium text-white hover:bg-white/10"
                    >
                      New Message
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleSubmitContact} className="space-y-3.5">
                    <h4 className="text-base font-semibold text-white">Send an Inquiry</h4>
                    <div>
                      <label htmlFor="contact-name" className="block text-xs text-slate-300">
                        Your Name
                      </label>
                      <input
                        id="contact-name"
                        type="text"
                        required
                        value={contactName}
                        onChange={(e) => setContactName(e.target.value)}
                        placeholder="Leonard Lee"
                        className="mt-1 w-full rounded-lg border border-white/15 bg-[#060d14] px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label htmlFor="contact-email" className="block text-xs text-slate-300">
                        Email Address
                      </label>
                      <input
                        id="contact-email"
                        type="email"
                        required
                        value={contactEmail}
                        onChange={(e) => setContactEmail(e.target.value)}
                        placeholder="you@example.com"
                        className="mt-1 w-full rounded-lg border border-white/15 bg-[#060d14] px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label htmlFor="contact-topic" className="block text-xs text-slate-300">
                        Topic
                      </label>
                      <select
                        id="contact-topic"
                        value={contactTopic}
                        onChange={(e) => setContactTopic(e.target.value)}
                        className="mt-1 w-full rounded-lg border border-white/15 bg-[#060d14] px-3 py-2 text-sm text-white focus:border-cyan-400 focus:outline-none"
                      >
                        <option>General Inquiry</option>
                        <option>LeeWay Ecosystem Partnership</option>
                        <option>Support &amp; Documentation</option>
                        <option>Press &amp; Showcase</option>
                      </select>
                    </div>
                    <div>
                      <label htmlFor="contact-msg" className="block text-xs text-slate-300">
                        Message
                      </label>
                      <textarea
                        id="contact-msg"
                        rows={4}
                        required
                        value={contactMessage}
                        onChange={(e) => setContactMessage(e.target.value)}
                        placeholder="How can we help?"
                        className="mt-1 w-full rounded-lg border border-white/15 bg-[#060d14] px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none"
                      />
                    </div>
                    <button
                      type="submit"
                      className="flex w-full items-center justify-center gap-2 rounded-lg bg-cyan-500/25 px-4 py-2 text-xs font-semibold text-cyan-100 ring-1 ring-cyan-400/50 transition-colors hover:bg-cyan-500/35"
                    >
                      <Send className="h-3.5 w-3.5" />
                      <span>Prepare Inquiry</span>
                    </button>
                  </form>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
