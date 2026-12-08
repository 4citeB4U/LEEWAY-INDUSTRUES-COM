/*
LEEWAY HEADER — DO NOT REMOVE
REGION: LEEWAY.ECOSYSTEM.TABLET
TAG: LEEWAY.ECOSYSTEM.TABLET.MASTER_TABLET_CONSOLE
5WH:
WHAT = Render Master Tablet application, campaign, and ecosystem-management panels.
WHY = Give users a unified interface to the registered LeeWay application worlds.
WHO = LeeWay Sovereign Ecosystem application under Creator authority.
WHERE = src/components/MasterTabletOverlay.tsx
WHEN = 2026-11-30
HOW = Compose typed React panels backed by the local sovereign ecosystem store.
LICENSE = No license declaration is present in this repository.
*/

import React, { useEffect, useState } from 'react';
import {
  Activity,
  ArchiveRestore,
  Briefcase,
  Cpu,
  FileText,
  Globe,
  Lock,
  Monitor,
  PlusCircle,
  ShoppingBag,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { AppCategory } from '../ecosystem/canonicalApps';
import { SovereignStateSnapshot, sovereignStore } from '../ecosystem/sovereignStore';
import { WorldDefinition } from '../ecosystem/worldEngine';

export type TabletTabId =
  | 'apps'
  | 'employment'
  | 'office'
  | 'modelhub'
  | 'diagnostics'
  | 'marketplace';

interface MasterTabletOverlayProps {
  open: boolean;
  initialTab?: TabletTabId;
  snapshot: SovereignStateSnapshot;
  worlds: WorldDefinition[];
  allWorldsIncludingArchived: WorldDefinition[];
  onClose: () => void;
  onEnterWorld: (world: WorldDefinition) => void;
  onOpenWidget: (world: WorldDefinition) => void;
}

export const MasterTabletOverlay: React.FC<MasterTabletOverlayProps> = ({
  open,
  initialTab = 'apps',
  snapshot,
  worlds,
  allWorldsIncludingArchived,
  onClose,
  onEnterWorld,
  onOpenWidget,
}) => {
  const [tab, setTab] = useState<TabletTabId>(initialTab);
  const [marketplaceView, setMarketplaceView] = useState<'commercials' | 'products'>('commercials');
  const [statusNotice, setStatusNotice] = useState<string | null>(null);

  // Form states for bidirectional Tablet actions
  const [selectedLfId, setSelectedLfId] = useState(snapshot.lightforms[0]?.lightformId ?? '');
  const [targetWorldId, setTargetWorldId] = useState(worlds[0]?.worldId ?? '');
  const [missionTask, setMissionTask] = useState('');

  const [docTitle, setDocTitle] = useState('');
  const [docType, setDocType] = useState<'Writer' | 'Calc' | 'Impress' | 'PDF Workspace'>('Writer');
  const [docSummary, setDocSummary] = useState('');

  const [modelName, setModelName] = useState('');
  const [modelCap, setModelCap] = useState('');

  const [diagMessage, setDiagMessage] = useState('');
  const [diagSeverity, setDiagSeverity] = useState<'nominal' | 'advisory' | 'alert'>('nominal');

  // Creator Provisioning form
  const [newAppName, setNewAppName] = useState('');
  const [newAppDesig, setNewAppDesig] = useState('');
  const [newAppCategory, setNewAppCategory] = useState<AppCategory>('Creation');
  const [newAppPurpose, setNewAppPurpose] = useState('');

  useEffect(() => {
    if (open) {
      setTab(initialTab);
      if (initialTab === 'marketplace') setMarketplaceView('commercials');
    }
  }, [open, initialTab]);

  if (!open) return null;

  const isCreator = snapshot.session?.role === 'creator';
  const cartEntries = Object.entries(snapshot.cart).filter(([, q]) => q > 0);
  const cartTotal = cartEntries.reduce((acc, [pid, q]) => {
    const p = snapshot.catalog.find((c) => c.productId === pid);
    return acc + (p ? p.priceUsd * q : 0);
  }, 0);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-3 sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-label="LeeWay Master Tablet Sovereign Console"
    >
      <div className="flex h-[min(90vh,860px)] w-full max-w-6xl flex-col overflow-hidden rounded-3xl border border-cyan-400/35 bg-[#060f17] shadow-2xl">
        {/* Tablet Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-cyan-400/20 bg-[#0b1a28] px-5 py-3.5">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-cyan-400/50 bg-cyan-500/10 text-cyan-200">
              <Cpu className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h2 className="text-sm font-bold tracking-wider text-white">
                LEEWAY MASTER TABLET · SOVEREIGN CONSOLE
              </h2>
              <p className="text-xs text-cyan-300">
                {snapshot.session
                  ? `Local demo session: ${snapshot.session.name} (${isCreator ? 'Creator preview' : 'Member preview'})`
                  : 'Public preview — no account session'}
                {' · '}Browser-local prototype state only
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close Master Tablet"
            className="rounded-lg border border-white/10 p-1.5 text-slate-300 transition-colors hover:bg-white/10 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Navigation Strip */}
        <div className="flex flex-wrap items-center gap-1.5 border-b border-white/10 bg-[#050b12] px-5 py-2.5">
          {[
            { id: 'apps' as const, label: 'Apps & Worlds', icon: Globe },
            { id: 'marketplace' as const, label: 'Watch-Win-Sale Commercials', icon: ShoppingBag },
            { id: 'employment' as const, label: 'Employment', icon: Briefcase },
            { id: 'office' as const, label: 'Office Suites', icon: FileText },
            { id: 'modelhub' as const, label: 'Model Hub', icon: Cpu },
            { id: 'diagnostics' as const, label: 'Diagnostics', icon: Activity },
          ].map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setTab(item.id);
                  setStatusNotice(null);
                }}
                className={`flex items-center gap-1.5 whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                  active
                    ? 'bg-cyan-500/20 text-cyan-200 ring-1 ring-cyan-400/40'
                    : 'text-slate-300 hover:bg-white/[0.06] hover:text-white'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>

        {statusNotice && (
          <div className="border-b border-emerald-400/25 bg-emerald-950/35 px-5 py-2 text-xs font-medium text-emerald-200">
            {statusNotice}
          </div>
        )}

        {/* Body */}
        <div className="min-h-0 flex-1 overflow-y-auto p-5">
          {tab === 'apps' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
                {allWorldsIncludingArchived.map((w) => {
                  const locked = w.accessControl === 'creator' && !isCreator;
                  const archived = w.status === 'archived';
                  return (
                    <div
                      key={w.appId}
                      className={`flex flex-col justify-between rounded-2xl border p-4 transition-colors ${
                        archived
                          ? 'border-white/10 bg-white/[0.02] opacity-65'
                          : 'border-white/12 bg-[#0a1622] hover:border-cyan-400/40'
                      }`}
                    >
                      <div>
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex items-center gap-3">
                            <img
                              src={w.authenticLogoPath}
                              alt={w.appDesignation}
                              className="h-12 w-12 rounded-xl border border-white/15 bg-[#050c14] object-cover p-0.5"
                            />
                            <div>
                              <div className="text-sm font-bold text-white">{w.appDesignation}</div>
                              <div className="font-mono text-[11px] text-cyan-300">
                                {w.worldDesignation} · v{w.appVersion}
                              </div>
                            </div>
                          </div>
                          {locked && (
                            <span className="inline-flex items-center gap-1 rounded-md border border-amber-400/40 bg-amber-500/15 px-2 py-0.5 text-[10px] font-semibold text-amber-200">
                              <Lock className="h-3 w-3" />
                              Creator
                            </span>
                          )}
                        </div>
                        <p className="mt-2.5 text-xs leading-relaxed text-slate-300">
                          {w.virtualTabletGuide[0]}
                        </p>
                        <div className="mt-2 flex flex-wrap gap-1 text-[10px] font-mono text-slate-400">
                          {w.serviceBindings.slice(0, 3).map((sb) => (
                            <span key={sb} className="rounded bg-white/[0.05] px-1.5 py-0.5">
                              {sb}
                            </span>
                          ))}
                        </div>
                      </div>

                      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-3">
                        {!archived ? (
                          <>
                            <div className="flex flex-wrap gap-1.5">
                              <button
                                type="button"
                                disabled={locked}
                                onClick={() => {
                                  onEnterWorld(w);
                                  onClose();
                                }}
                                className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                                  locked
                                    ? 'cursor-not-allowed bg-white/5 text-slate-500'
                                    : 'bg-cyan-500/20 text-cyan-100 ring-1 ring-cyan-400/40 hover:bg-cyan-500/30'
                                }`}
                              >
                                <Globe className="h-3.5 w-3.5" />
                                <span>{locked ? 'Creator Auth Required' : 'Enter 3D World'}</span>
                              </button>
                              {!locked && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    onOpenWidget(w);
                                    onClose();
                                  }}
                                  className="flex items-center gap-1.5 rounded-lg bg-blue-500/20 px-3 py-1.5 text-xs font-semibold text-blue-100 ring-1 ring-blue-400/40 hover:bg-blue-500/30"
                                >
                                  <Monitor className="h-3.5 w-3.5" />
                                  <span>Open Widget UI</span>
                                </button>
                              )}
                            </div>
                          </>
                        ) : (
                          <span className="text-xs font-medium text-amber-300">Archived World</span>
                        )}

                        {isCreator && (
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => {
                                const parts = w.appVersion.split('.').map(Number);
                                const nextV = `${parts[0] || 1}.${parts[1] || 0}.${(parts[2] || 0) + 1}`;
                                sovereignStore.upgradeApplication(w.appId, nextV);
                                setStatusNotice(`Upgraded ${w.appDesignation} -> v${nextV}`);
                              }}
                              title="Bump patch version"
                              className="rounded-lg border border-white/10 px-2 py-1 text-[11px] text-slate-300 hover:bg-white/10"
                            >
                              +Upgrade
                            </button>
                            {w.appId !== 'leeway-core' &&
                              (archived ? (
                                <button
                                  type="button"
                                  onClick={() => {
                                    sovereignStore.restoreApplication(w.appId);
                                    setStatusNotice(`Restored ${w.worldDesignation} cleanly.`);
                                  }}
                                  className="inline-flex items-center gap-1 rounded-lg border border-emerald-400/30 bg-emerald-500/15 px-2 py-1 text-[11px] text-emerald-200 hover:bg-emerald-500/25"
                                >
                                  <ArchiveRestore className="h-3 w-3" />
                                  <span>Restore</span>
                                </button>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => {
                                    sovereignStore.retireApplication(w.appId);
                                    setStatusNotice(`Archived ${w.worldDesignation}; records preserved.`);
                                  }}
                                  className="inline-flex items-center gap-1 rounded-lg border border-rose-400/30 bg-rose-500/10 px-2 py-1 text-[11px] text-rose-200 hover:bg-rose-500/20"
                                >
                                  <Trash2 className="h-3 w-3" />
                                  <span>Archive</span>
                                </button>
                              ))}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Creator Dynamic Provisioning Console */}
              {isCreator && (
                <div className="rounded-2xl border border-amber-400/30 bg-[#0d1924] p-5">
                  <div className="flex items-center gap-2 text-sm font-bold text-amber-200">
                    <PlusCircle className="h-4 w-4" />
                    <span>Creator App-to-World Dynamic Provisioning</span>
                  </div>
                  <p className="mt-1 text-xs text-slate-300">
                    Install a new authorized Master Tablet application below—its corresponding
                    Gateway Dome, distinct 3D World, and resident Lightform synthesize automatically.
                  </p>
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      const res = sovereignStore.registerApplication({
                        name: newAppName,
                        designation: newAppDesig,
                        category: newAppCategory,
                        purpose: newAppPurpose,
                      });
                      if (!res.ok) {
                        setStatusNotice(res.error ?? 'Failed to provision application.');
                        return;
                      }
                      setStatusNotice(
                        `Provisioned "${newAppName}" & launched "${res.world?.worldDesignation}" onto the Motherboard!`,
                      );
                      setNewAppName('');
                      setNewAppDesig('');
                      setNewAppPurpose('');
                    }}
                    className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-4"
                  >
                    <input
                      type="text"
                      required
                      value={newAppName}
                      onChange={(e) => setNewAppName(e.target.value)}
                      placeholder="App Name (e.g. LeeWay Analytics)"
                      className="rounded-lg border border-white/15 bg-[#050c13] px-3 py-2 text-xs text-white focus:border-cyan-400 focus:outline-none"
                    />
                    <input
                      type="text"
                      required
                      value={newAppDesig}
                      onChange={(e) => setNewAppDesig(e.target.value)}
                      placeholder="Short Label (e.g. Analytics)"
                      className="rounded-lg border border-white/15 bg-[#050c13] px-3 py-2 text-xs text-white focus:border-cyan-400 focus:outline-none"
                    />
                    <select
                      value={newAppCategory}
                      onChange={(e) => setNewAppCategory(e.target.value as AppCategory)}
                      className="rounded-lg border border-white/15 bg-[#050c13] px-3 py-2 text-xs text-white focus:border-cyan-400 focus:outline-none"
                    >
                      <option value="Creation">Creation</option>
                      <option value="Business">Business</option>
                      <option value="Workplace">Workplace</option>
                      <option value="Devices">Devices</option>
                      <option value="Information">Information</option>
                    </select>
                    <button
                      type="submit"
                      className="rounded-lg bg-amber-400 px-3 py-2 text-xs font-bold text-slate-950 hover:bg-amber-300"
                    >
                      Provision App &amp; World
                    </button>
                    <input
                      type="text"
                      required
                      value={newAppPurpose}
                      onChange={(e) => setNewAppPurpose(e.target.value)}
                      placeholder="Application Purpose & Service Workflow Description"
                      className="sm:col-span-4 rounded-lg border border-white/15 bg-[#050c13] px-3 py-2 text-xs text-white focus:border-cyan-400 focus:outline-none"
                    />
                  </form>
                </div>
                )}
            </div>
          )}

          {tab === 'marketplace' && (
            <div className="space-y-4">
              <p className="rounded-lg border border-amber-300/25 bg-amber-500/[.06] px-3 py-2 text-[11px] leading-relaxed text-amber-100">
                Demonstration only: campaign intake stays in this browser, sample catalog amounts are
                not an offer, and no advertising delivery, payment, or license fulfillment is connected.
              </p>
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-400/20 bg-amber-500/[0.07] px-4 py-3">
                <div>
                  <div className="text-sm font-bold text-amber-200">Watch-Win-Sale · Commercials & Advertising</div>
                  <p className="mt-1 text-xs leading-relaxed text-slate-300">
                  Peace. Watch-Win-Sale puts the commercial offer on screen: explore spot concepts and campaign terms. This preview does not produce, book, or distribute a live advertisement.
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => setMarketplaceView('commercials')}
                    aria-pressed={marketplaceView === 'commercials'}
                    className={`rounded-lg px-3 py-2 text-xs font-semibold ${
                      marketplaceView === 'commercials'
                        ? 'bg-amber-400/20 text-amber-100 ring-1 ring-amber-300/50'
                        : 'border border-white/10 text-slate-300 hover:bg-white/5'
                    }`}
                  >
                    Commercials & Advertise
                  </button>
                  <button
                    type="button"
                    onClick={() => setMarketplaceView('products')}
                    aria-pressed={marketplaceView === 'products'}
                    className={`rounded-lg px-3 py-2 text-xs font-semibold ${
                      marketplaceView === 'products'
                        ? 'bg-cyan-400/20 text-cyan-100 ring-1 ring-cyan-300/50'
                        : 'border border-white/10 text-slate-300 hover:bg-white/5'
                    }`}
                  >
                    LeeWay Products
                  </button>
                </div>
              </div>

              {marketplaceView === 'commercials' ? (
                <div className="space-y-3">
                  <div className="grid gap-3 sm:grid-cols-3">
                    <div className="rounded-xl border border-white/10 bg-[#0a1622] p-3">
                      <div className="text-xs font-bold text-cyan-200">Choose your spot length</div>
                      <p className="mt-1 text-xs text-slate-300">15, 30, or 60-second commercials.</p>
                    </div>
                    <div className="rounded-xl border border-white/10 bg-[#0a1622] p-3">
                      <div className="text-xs font-bold text-cyan-200">Weekly campaign placement</div>
                      <p className="mt-1 text-xs text-slate-300">One-week placement is a proposed option; confirm availability and pricing before booking.</p>
                    </div>
                    <div className="rounded-xl border border-white/10 bg-[#0a1622] p-3">
                      <div className="text-xs font-bold text-cyan-200">Create, store, promote</div>
                      <p className="mt-1 text-xs text-slate-300">Discuss production or review of a submitted ad; no live distribution is available here.</p>
                    </div>
                  </div>
                  <div className="rounded-xl border border-emerald-400/20 bg-emerald-950/20 px-4 py-3 text-xs leading-relaxed text-slate-300">
                    <strong className="text-emerald-200">Advertising concept:</strong> Campaigns could be showcased alongside LeeWay ecosystem experiences and products. In this preview, submitted files stay in this browser&apos;s local IndexedDB workspace; they are not uploaded, reviewed by a service, published, or charged.
                  </div>
                  <iframe
                    title="Watch-Win-Sale commercial and advertising experience"
                    src="./assets/aistudio/Watch-Win-Sale-Branded_a661f8fb.html"
                    loading="lazy"
                    className="h-[min(74vh,900px)] w-full rounded-xl border border-white/10 bg-[#090e16]"
                  />
                  <a
                    href="./assets/aistudio/Watch-Win-Sale-Branded_a661f8fb.html"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex text-xs font-medium text-cyan-300 underline underline-offset-2"
                  >
                    Open the full Watch-Win-Sale HTML in a new tab
                  </a>
                </div>
              ) : (
                <div className="space-y-3">
                <p className="rounded-lg border border-amber-300/20 bg-amber-500/[.05] px-3 py-2 text-[11px] text-amber-100">
                  Sample catalog values for interface preview only. No product purchase or license delivery is available.
                </p>
                <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1.5fr_1fr]">
                <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                {snapshot.catalog.map((prod) => (
                  <div
                    key={prod.productId}
                    className="flex flex-col justify-between rounded-2xl border border-amber-400/25 bg-[#0a1622] p-4"
                  >
                    <div>
                      <div className="flex items-center gap-3">
                        <img
                          src={prod.iconPath}
                          alt={prod.title}
                          className="h-11 w-11 rounded-xl border border-white/15 object-cover"
                        />
                        <div>
                          <div className="text-sm font-bold text-white">{prod.title}</div>
                          <div className="text-[11px] font-medium text-amber-300">
                            Sample ${prod.priceUsd}.00 · {prod.licenseType}
                          </div>
                        </div>
                      </div>
                      <p className="mt-2.5 text-xs leading-relaxed text-slate-300">{prod.tagline}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        sovereignStore.addToCart(prod.productId);
                        setStatusNotice(`Added "${prod.title}" to the local demo cart.`);
                      }}
                      className="mt-4 w-full rounded-lg bg-amber-400/20 py-2 text-xs font-semibold text-amber-200 ring-1 ring-amber-400/40 hover:bg-amber-400/30"
                    >
                      Add to Demo Cart · ${prod.priceUsd}
                    </button>
                  </div>
                ))}
                </div>

                  <div className="space-y-4 rounded-2xl border border-white/12 bg-[#0a1622] p-4">
                <h3 className="text-sm font-bold text-white">Local Demo Cart</h3>
                {cartEntries.length === 0 ? (
                  <p className="text-xs text-slate-400">Your Watch-Win-Sale cart is empty.</p>
                ) : (
                  <div className="space-y-2">
                    {cartEntries.map(([pid, qty]) => {
                      const prod = snapshot.catalog.find((p) => p.productId === pid);
                      if (!prod) return null;
                      return (
                        <div
                          key={pid}
                          className="flex items-center justify-between rounded-lg border border-white/10 bg-[#050c13] px-3 py-2 text-xs"
                        >
                          <div className="min-w-0">
                            <div className="truncate font-semibold text-white">{prod.title}</div>
                            <div className="text-slate-400">
                              ${prod.priceUsd} × {qty}
                            </div>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => sovereignStore.updateCartQty(pid, qty - 1)}
                              className="rounded border border-white/15 px-2 py-0.5 text-slate-200"
                            >
                              -
                            </button>
                            <button
                              type="button"
                              onClick={() => sovereignStore.updateCartQty(pid, qty + 1)}
                              className="rounded border border-white/15 px-2 py-0.5 text-slate-200"
                            >
                              +
                            </button>
                          </div>
                        </div>
                      );
                    })}
                    <div className="flex items-center justify-between pt-2 text-sm font-bold text-amber-300">
                      <span>Total</span>
                      <span>${cartTotal}.00</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        const res = sovereignStore.checkoutCart('tablet');
                        if (res.ok && res.order) {
                          setStatusNotice(
                            `Demo order ${res.order.orderId} was recorded locally ($${res.order.totalUsd}); no payment or license delivery occurred.`,
                          );
                        } else {
                          setStatusNotice(res.error ?? 'No order was placed.');
                        }
                      }}
                      className="w-full rounded-xl bg-gradient-to-r from-amber-400 to-emerald-400 py-2.5 text-xs font-bold text-slate-950"
                    >
                      Record Demo Checkout · No Payment
                    </button>
                  </div>
                )}

                {snapshot.orders.length > 0 && (
                  <div className="border-t border-white/10 pt-3">
                    <div className="text-xs font-semibold text-cyan-300">Local Demo Order Records</div>
                    <div className="mt-2 max-h-44 space-y-2 overflow-y-auto">
                      {snapshot.orders.map((ord) => (
                        <div
                          key={ord.orderId}
                          className="rounded-lg border border-emerald-400/20 bg-emerald-950/20 p-2.5 text-[11px]"
                        >
                          <div className="flex justify-between font-mono text-emerald-300">
                            <span>{ord.orderId}</span>
                            <span>${ord.totalUsd}.00</span>
                          </div>
                          <div className="mt-1 text-slate-300">
                            {ord.items.map((i) => `${i.title} (×${i.qty})`).join(', ')}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
            </div>
          )}
            </div>
          )}

          {tab === 'employment' && (
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_1.3fr]">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const res = sovereignStore.assignLightformMission({
                    lightformId: selectedLfId,
                    targetWorldId,
                    taskTitle: missionTask,
                    source: 'tablet',
                  });
                  if (!res.ok) {
                    setStatusNotice(res.error ?? 'Assignment failed.');
                    return;
                  }
                  setStatusNotice(
                    `Recorded a browser-local demo assignment for ${res.mission?.lightformName} to ${res.mission?.targetWorldName}.`,
                  );
                  setMissionTask('');
                }}
                className="space-y-3 rounded-2xl border border-white/12 bg-[#0a1622] p-4"
              >
                <h3 className="text-sm font-bold text-white">Assign Synthetic Demo Lightform</h3>
                <select
                  value={selectedLfId}
                  onChange={(e) => setSelectedLfId(e.target.value)}
                  className="w-full rounded-lg border border-white/15 bg-[#050c13] px-3 py-2 text-xs text-white"
                >
                  {snapshot.lightforms.map((lf) => (
                    <option key={lf.lightformId} value={lf.lightformId}>
                      {lf.designation} ({lf.currentWorldName})
                    </option>
                  ))}
                </select>
                <select
                  value={targetWorldId}
                  onChange={(e) => setTargetWorldId(e.target.value)}
                  className="w-full rounded-lg border border-white/15 bg-[#050c13] px-3 py-2 text-xs text-white"
                >
                  {worlds.map((w) => (
                    <option key={w.worldId} value={w.worldId}>
                      {w.worldDesignation} {w.accessControl === 'creator' ? '(Creator)' : ''}
                    </option>
                  ))}
                </select>
                <input
                  type="text"
                  required
                  value={missionTask}
                  onChange={(e) => setMissionTask(e.target.value)}
                  placeholder="Mission Directive (e.g. Audit Build Pipeline)"
                  className="w-full rounded-lg border border-white/15 bg-[#050c13] px-3 py-2 text-xs text-white"
                />
                <button
                  type="submit"
                  className="w-full rounded-lg bg-emerald-500/25 py-2 text-xs font-semibold text-emerald-100 ring-1 ring-emerald-400/40 hover:bg-emerald-500/35"
                >
                  Record Demo Assignment
                </button>
              </form>

              <div className="space-y-2.5">
                <h3 className="text-sm font-bold text-white">Browser-Local Demo Assignments</h3>
                {snapshot.missions.map((m) => (
                  <div
                    key={m.id}
                    className="rounded-xl border border-white/10 bg-[#0a1622] p-3 text-xs"
                  >
                    <div className="flex items-center justify-between text-cyan-300">
                      <span className="font-bold">{m.lightformName}</span>
                      <span className="font-mono text-[11px]">→ {m.targetWorldName}</span>
                    </div>
                    <div className="mt-1 text-slate-200">{m.taskTitle}</div>
                    <div className="mt-1 font-mono text-[10px] text-slate-400">
                      Origin: {m.source.toUpperCase()} · {m.lightformId}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === 'office' && (
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_1.3fr]">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const doc = sovereignStore.createOfficeDocument({
                    title: docTitle,
                    docType,
                    summary: docSummary,
                    source: 'tablet',
                  });
                  setStatusNotice(
                    `Saved "${doc.title}" (${doc.docType}) and a sample vault record in browser-local demo state.`,
                  );
                  setDocTitle('');
                  setDocSummary('');
                }}
                className="space-y-3 rounded-2xl border border-white/12 bg-[#0a1622] p-4"
              >
                <h3 className="text-sm font-bold text-white">Create Office Suite Document</h3>
                <input
                  type="text"
                  required
                  value={docTitle}
                  onChange={(e) => setDocTitle(e.target.value)}
                  placeholder="Document Title"
                  className="w-full rounded-lg border border-white/15 bg-[#050c13] px-3 py-2 text-xs text-white"
                />
                <select
                  value={docType}
                  onChange={(e) =>
                    setDocType(e.target.value as 'Writer' | 'Calc' | 'Impress' | 'PDF Workspace')
                  }
                  className="w-full rounded-lg border border-white/15 bg-[#050c13] px-3 py-2 text-xs text-white"
                >
                  <option value="Writer">Writer</option>
                  <option value="Calc">Calc</option>
                  <option value="Impress">Impress</option>
                  <option value="PDF Workspace">PDF Workspace</option>
                </select>
                <textarea
                  rows={3}
                  value={docSummary}
                  onChange={(e) => setDocSummary(e.target.value)}
                  placeholder="Document summary stored in this browser-local demo..."
                  className="w-full rounded-lg border border-white/15 bg-[#050c13] px-3 py-2 text-xs text-white"
                />
                <button
                  type="submit"
                  className="w-full rounded-lg bg-amber-400/20 py-2 text-xs font-semibold text-amber-100 ring-1 ring-amber-400/40"
                >
                  Create Local Demo Record
                </button>
              </form>

              <div className="space-y-2.5">
                <h3 className="text-sm font-bold text-white">Browser-Local Demo Documents</h3>
                {snapshot.documents.map((d) => (
                  <div
                    key={d.id}
                    className="rounded-xl border border-white/10 bg-[#0a1622] p-3 text-xs"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-white">{d.title}</span>
                      <span className="rounded bg-amber-400/15 px-2 py-0.5 text-[10px] text-amber-200">
                        {d.docType}
                      </span>
                    </div>
                    <p className="mt-1 text-slate-300">{d.summary}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === 'modelhub' && (
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_1.3fr]">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const mdl = sovereignStore.registerModelHubModel({
                    modelName,
                    capability: modelCap,
                    source: 'tablet',
                  });
                  setStatusNotice(
                    `Saved "${mdl.modelName}" to the local demo registry. No GPU inference was run.`,
                  );
                  setModelName('');
                  setModelCap('');
                }}
                className="space-y-3 rounded-2xl border border-white/12 bg-[#0a1622] p-4"
              >
                <h3 className="text-sm font-bold text-white">Add Local Demo Model Entry</h3>
                <input
                  type="text"
                  required
                  value={modelName}
                  onChange={(e) => setModelName(e.target.value)}
                  placeholder="Model Designation (e.g. LeeWay-Spatial-7B)"
                  className="w-full rounded-lg border border-white/15 bg-[#050c13] px-3 py-2 text-xs text-white"
                />
                <input
                  type="text"
                  required
                  value={modelCap}
                  onChange={(e) => setModelCap(e.target.value)}
                  placeholder="Capability (e.g. Realtime Terrain & Voice Inference)"
                  className="w-full rounded-lg border border-white/15 bg-[#050c13] px-3 py-2 text-xs text-white"
                />
                <button
                  type="submit"
                  className="w-full rounded-lg bg-sky-500/25 py-2 text-xs font-semibold text-sky-100 ring-1 ring-sky-400/40"
                >
                  Save Local Model Entry
                </button>
              </form>

              <div className="space-y-2.5">
                <h3 className="text-sm font-bold text-white">Local Demo Model Entries</h3>
                {snapshot.models.map((m) => (
                  <div
                    key={m.id}
                    className="rounded-xl border border-white/10 bg-[#0a1622] p-3 text-xs"
                  >
                    <div className="flex items-center justify-between text-sky-300">
                      <span className="font-bold">{m.modelName}</span>
                      <span className="font-mono text-[10px]">Preview label · {m.gpuAuthority}</span>
                    </div>
                    <div className="mt-1 text-slate-300">{m.capability}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === 'diagnostics' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-4">
                <div className="rounded-xl border border-white/10 bg-[#0a1622] p-3">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Physical Host</div>
                  <div className="mt-1 text-xs font-semibold text-amber-300">Host adapter unavailable</div>
                  <p className="mt-1 text-[11px] text-slate-400">No browser authority to report capacity or allocation.</p>
                </div>
                <div className="rounded-xl border border-white/10 bg-[#0a1622] p-3">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Browser Quota</div>
                  {snapshot.storageResources.browser ? (
                    <>
                      <div className="mt-1 text-xs font-semibold text-emerald-300">
                        {(snapshot.storageResources.browser.allocatedBytes / 1024 / 1024).toFixed(2)} MiB allocated
                      </div>
                      <p className="mt-1 text-[11px] text-slate-400">
                        {(snapshot.storageResources.browser.availableBytes / 1024 / 1024).toFixed(2)} MiB available · {(snapshot.storageResources.browser.pressure * 100).toFixed(2)}% pressure
                      </p>
                    </>
                  ) : (
                    <div className="mt-1 text-xs text-slate-300">Storage estimate not available</div>
                  )}
                </div>
                <div className="rounded-xl border border-white/10 bg-[#0a1622] p-3">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">GitHub Resources</div>
                  <div className="mt-1 text-xs font-semibold text-sky-300">82 repositories observed</div>
                  <p className="mt-1 text-[11px] text-slate-400">
                    3 GGUF files metadata-qualified · readiness blocked before model metadata · repository size is not disk capacity.
                  </p>
                </div>
                <div className="rounded-xl border border-white/10 bg-[#0a1622] p-3">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Formula / Bridge</div>
                  <div className="mt-1 text-xs font-semibold text-emerald-300">Formula LIVE · host evaluated</div>
                  <p className="mt-1 text-[11px] text-slate-400">
                    Bridge unbound · Docker VHDX {snapshot.storageResources.dockerStorage.dataVhdxAllocatedGiB.toFixed(2)} GiB allocated · browser direct connection 0
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => void sovereignStore.refreshStorageResources()}
                className="rounded-lg border border-cyan-400/30 bg-cyan-500/10 px-3 py-2 text-xs font-semibold text-cyan-100"
              >
                Refresh Browser Storage Measurement
              </button>
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_1.3fr]">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const ev = sovereignStore.logDiagnosticEvent({
                    deviceNode: 'LeeWay GPU Triple-Fan Accelerator',
                    severity: diagSeverity,
                    message: diagMessage,
                    source: 'tablet',
                  });
                  setStatusNotice(`Saved your note as a browser-local demo observation (${ev.severity}); no telemetry was read.`);
                  setDiagMessage('');
                }}
                className="space-y-3 rounded-2xl border border-white/12 bg-[#0a1622] p-4"
              >
                <h3 className="text-sm font-bold text-white">Add Local Diagnostic Observation</h3>
                <select
                  value={diagSeverity}
                  onChange={(e) =>
                    setDiagSeverity(e.target.value as 'nominal' | 'advisory' | 'alert')
                  }
                  className="w-full rounded-lg border border-white/15 bg-[#050c13] px-3 py-2 text-xs text-white"
                >
                  <option value="nominal">Nominal</option>
                  <option value="advisory">Advisory</option>
                  <option value="alert">Alert</option>
                </select>
                <textarea
                  rows={3}
                  required
                  value={diagMessage}
                  onChange={(e) => setDiagMessage(e.target.value)}
                  placeholder="Enter an observation note"
                  className="w-full rounded-lg border border-white/15 bg-[#050c13] px-3 py-2 text-xs text-white"
                />
                <button
                  type="submit"
                  className="w-full rounded-lg bg-emerald-500/25 py-2 text-xs font-semibold text-emerald-100 ring-1 ring-emerald-400/40"
                >
                  Save Local Demo Observation
                </button>
              </form>

              <div className="space-y-2.5">
                <h3 className="text-sm font-bold text-white">Local Demo Observations</h3>
                {snapshot.diagnostics.map((d) => (
                  <div
                    key={d.id}
                    className="rounded-xl border border-white/10 bg-[#0a1622] p-3 text-xs"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-emerald-300">Demo label · {d.deviceNode}</span>
                      <span className="font-mono text-[10px] uppercase text-slate-400">
                        {d.severity} · {d.gpuLoadPct}% demo value
                      </span>
                    </div>
                    <p className="mt-1 text-slate-200">{d.message}</p>
                  </div>
                ))}
              </div>
            </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between border-t border-white/10 bg-[#050c13] px-5 py-2.5 text-[11px] text-slate-400">
          <span className="flex items-center gap-1.5">
            <Sparkles className="h-3.5 w-3.5 text-cyan-400" />
            <span>3D worlds reflect this browser-local app registry; external live-service sync is not connected.</span>
          </span>
          <span className="font-mono">LeeWay GPU Authority</span>
        </div>
      </div>
    </div>
  );
};
