/*
LEEWAY HEADER — DO NOT REMOVE
REGION: LEEWAY.ECOSYSTEM.PUBLIC_EXPERIENCE
TAG: LEEWAY.ECOSYSTEM.PUBLIC_EXPERIENCE.NAVIGATION_PANEL
5WH:
WHAT = Render an accessible navigation alternative and factual public product guide.
WHY = Keep key information reachable without requiring 3D navigation.
WHO = LeeWay Sovereign Ecosystem public preview.
WHERE = src/components/PublicNavigationPanel.tsx
WHEN = 2026-12-03
HOW = Present grouped destinations and verified status details in a keyboard-operable modal.
LICENSE = No license declaration is present in this repository.
*/

import { useEffect, useRef, useState } from 'react';
import { ArrowRight, Menu, X } from 'lucide-react';
import {
  PUBLIC_GUIDE_SECTIONS,
  PublicGuideAction,
} from '../ecosystem/publicNavigation';

interface PublicNavigationPanelProps {
  open: boolean;
  onOpen: () => void;
  onClose: () => void;
  onNavigate: (action: PublicGuideAction) => void;
}

const STATUS_STYLES = {
  'Preview available': 'border-cyan-300/30 bg-cyan-400/10 text-cyan-100',
  'Information only': 'border-blue-300/30 bg-blue-400/10 text-blue-100',
  Unavailable: 'border-amber-300/35 bg-amber-400/10 text-amber-100',
  'Approval required': 'border-orange-300/35 bg-orange-400/10 text-orange-100',
} as const;

const GROUPS = ['Explore', 'Product', 'Ownership & trust', 'Help & account'] as const;

export const PublicNavigationPanel = ({
  open,
  onOpen,
  onClose,
  onNavigate,
}: PublicNavigationPanelProps) => {
  const [selectedId, setSelectedId] = useState('explore');
  const triggerRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const selected = PUBLIC_GUIDE_SECTIONS.find((section) => section.id === selectedId);

  useEffect(() => {
    if (!open) return;

    const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const focusable = () =>
      Array.from(
        dialogRef.current?.querySelectorAll<HTMLElement>(
          'button:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])',
        ) ?? [],
      );
    focusable()[0]?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Tab') return;
      const elements = focusable();
      if (elements.length === 0) return;
      const first = elements[0];
      const last = elements[elements.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      if (previousFocus?.isConnected) previousFocus.focus();
    };
  }, [open]);

  if (!selected) return null;

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        onClick={onOpen}
        aria-haspopup="dialog"
        aria-expanded={open}
        className="fixed left-3 top-3 z-30 inline-flex items-center gap-2 rounded-full border border-cyan-300/35 bg-[#06111c]/95 px-3 py-2 text-xs font-semibold text-cyan-50 shadow-lg backdrop-blur transition hover:border-cyan-200/70 hover:bg-[#0b2232] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-200"
      >
        <Menu className="h-4 w-4" aria-hidden="true" />
        <span>Explore LeeWay</span>
      </button>

      {open && selected && (
        <div
          ref={dialogRef}
          className="fixed inset-0 z-[60] flex items-center justify-center bg-black/80 p-2 sm:p-5"
          role="dialog"
          aria-modal="true"
          aria-labelledby="public-guide-title"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) onClose();
          }}
        >
          <div className="flex h-[min(90vh,900px)] w-full max-w-6xl flex-col overflow-hidden rounded-2xl border border-cyan-300/30 bg-[#071019] shadow-2xl">
            <header className="flex items-center justify-between gap-4 border-b border-white/10 bg-[#0b1926] px-4 py-3 sm:px-6">
              <div>
                <h1 id="public-guide-title" className="text-sm font-bold tracking-wide text-white sm:text-base">
                  LeeWay public guide
                </h1>
                <p className="mt-0.5 text-[11px] text-slate-400">
                  Accessible navigation · verified preview status
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close LeeWay public guide"
                className="rounded-lg border border-white/10 p-2 text-slate-300 hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-200"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </header>

            <div className="grid min-h-0 flex-1 grid-cols-1 md:grid-cols-[260px_minmax(0,1fr)]">
              <nav
                aria-label="Public website destinations"
                className="max-h-40 overflow-y-auto border-b border-white/10 bg-[#050b12] p-2 md:max-h-none md:border-b-0 md:border-r md:p-3"
              >
                {GROUPS.map((group) => (
                  <section key={group} className="mb-3 last:mb-0">
                    <h2 className="px-2 py-1 text-[10px] font-bold uppercase tracking-[0.16em] text-slate-500">
                      {group}
                    </h2>
                    <div className="grid grid-cols-2 gap-1 md:grid-cols-1">
                      {PUBLIC_GUIDE_SECTIONS.filter((section) => section.group === group).map(
                        (section) => (
                          <button
                            key={section.id}
                            type="button"
                            onClick={() => setSelectedId(section.id)}
                            aria-current={section.id === selected.id ? 'page' : undefined}
                            className={`rounded-lg px-2.5 py-2 text-left text-xs transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-200 ${
                              section.id === selected.id
                                ? 'bg-cyan-400/15 font-semibold text-cyan-100 ring-1 ring-cyan-300/35'
                                : 'text-slate-300 hover:bg-white/[0.06] hover:text-white'
                            }`}
                          >
                            {section.label}
                          </button>
                        ),
                      )}
                    </div>
                  </section>
                ))}
              </nav>

              <article
                key={selected.id}
                className="min-h-0 overflow-y-auto p-5 sm:p-8"
                aria-live="polite"
              >
                <span
                  className={`inline-flex rounded-full border px-2.5 py-1 text-[10px] font-semibold ${STATUS_STYLES[selected.status]}`}
                >
                  {selected.status}
                </span>
                <h2 className="mt-4 text-xl font-bold text-white sm:text-2xl">{selected.title}</h2>
                <p className="mt-3 max-w-3xl text-sm leading-relaxed text-slate-300">
                  {selected.summary}
                </p>
                <ul className="mt-6 max-w-3xl space-y-3">
                  {selected.facts.map((fact) => (
                    <li key={fact} className="flex gap-3 text-sm leading-relaxed text-slate-300">
                      <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-cyan-300" aria-hidden="true" />
                      <span>{fact}</span>
                    </li>
                  ))}
                </ul>
                {selected.action && selected.actionLabel && (
                  <button
                    type="button"
                    onClick={() => {
                      const action = selected.action;
                      if (!action) return;
                      onClose();
                      onNavigate(action);
                    }}
                    className="mt-8 inline-flex items-center gap-2 rounded-lg border border-cyan-300/40 bg-cyan-400/10 px-4 py-2.5 text-xs font-semibold text-cyan-100 transition hover:bg-cyan-400/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-200"
                  >
                    {selected.actionLabel}
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                )}
                <a href="https://rapidwebdevelop.com/" target="_blank" rel="noopener noreferrer" className="mt-8 block w-fit rounded-lg border border-cyan-300/40 px-4 py-2.5 text-xs font-semibold text-cyan-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-200">About the Creator</a>
                <p className="mt-10 border-t border-white/10 pt-4 text-[10px] leading-relaxed text-slate-500">
                  This guide describes the current website preview. It is not a contract, account
                  portal, support case, purchase, provisioning action, or service-availability
                  guarantee.
                </p>
              </article>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
