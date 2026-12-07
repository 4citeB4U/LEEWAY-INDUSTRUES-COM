import React, { useState } from 'react';
import {
  Activity,
  CheckCircle2,
  Cpu,
  FileText,
  Layers,
  ShoppingCart,
  Tablet,
  Users,
  X,
} from 'lucide-react';
import { SovereignStateSnapshot, sovereignStore } from '../ecosystem/sovereignStore';
import { WorldArchTheme, WorldDefinition } from '../ecosystem/worldEngine';
import { WorldFacilityHit } from '../world/independentWorldBuilder';

interface WorldFacilityPanelProps {
  hit: WorldFacilityHit | null;
  snapshot: SovereignStateSnapshot;
  worlds: WorldDefinition[];
  onClose: () => void;
  onOpenMasterTablet: () => void;
  onOpenWidget: (world: WorldDefinition) => void;
}

interface PreviewBriefing {
  narration: string;
  actions: string[];
}

const PREVIEW_BRIEFINGS: Record<WorldArchTheme, PreviewBriefing> = {
  'agent-roster': {
    narration:
      'Explore this read-only synthetic identity preview. It contains no live worker identities, assignments, or employment records.',
    actions: ['Inspect the constellation registry landmark', 'Explore illustrative role categories', 'No workforce service is connected'],
  },
  'agent-skills': {
    narration:
      'Explore a read-only learning and simulation preview. It does not train agents, record course completion, or issue qualifications.',
    actions: ['Inspect the academy and practice grounds', 'Explore illustrative learning paths', 'No certification service is connected'],
  },
  employment: {
    narration:
      'Choose a synthetic Lightform, destination world, and task label. Submit writes a demo assignment to this browser; it does not verify a person or create employment.',
    actions: ['Select a Lightform', 'Choose a destination', 'Name the task', 'Record the local demo assignment'],
  },
  modelhub: {
    narration:
      'Enter a model name and capability label to create a local demo entry. No weights load, no inference runs, and no LeeWay GPU job is launched.',
    actions: ['Enter a model name', 'Add a capability label', 'Save the local demo record'],
  },
  office: {
    narration:
      'Create a title and document type. The prototype stores a browser-local record and sample vault item; no external office or remote-storage service is connected.',
    actions: ['Name the document', 'Choose Writer, Calc, Impress, or PDF Workspace', 'Create the local record'],
  },
  ide: {
    narration:
      'Set a project label and run the preview check. It records a simulated result; no source is compiled, no CI job runs, and nothing is deployed.',
    actions: ['Review the project label', 'Run the simulated verification', 'Inspect the local result'],
  },
  foundry: {
    narration:
      'Name a commercial and record a production entry. This preview does not render a spot or publish an advertisement.',
    actions: ['Name the commercial', 'Create the local production record', 'Review the sample showcase'],
  },
  marketplace: {
    narration:
      'Browse the sample catalog and campaign page. Cart and submission previews stay local; no ad is delivered, payment taken, or license fulfilled.',
    actions: ['Review 15-, 30-, and 60-second spot concepts', 'Inspect the proposed one-week placement', 'Try the sample catalog without checkout'],
  },
  vault: {
    narration:
      'Seal creates a browser-local Content Vault demo record. No file bytes are attached, so no integrity hash is computed; this is not remote storage.',
    actions: ['Create a demo artifact record', 'Inspect its uncomputed integrity status', 'Remember: no remote vault is connected'],
  },
  continuum: {
    narration:
      'Open the Continuum sphere interface to explore context and lineage. This website preview does not claim that remote storage or synchronization is connected.',
    actions: ['Inspect the 3D Continuum sphere', 'Open the Continuum interface', 'Keep storage claims tied to available evidence'],
  },
  diagnostics: {
    narration:
      'Enter an observation and save it as a demo note. The form does not read hardware, GPU, or Device Bridge telemetry.',
    actions: ['Enter a note yourself', 'Save it to the local demo ledger', 'No hardware probe is run'],
  },
  crm: {
    narration:
      'This district opens the Agent Virtual Tablet CRM/ERP preview. No production CRM, ERP, or sales pipeline is connected.',
    actions: ['Inspect the displayed local record counts', 'Open the Agent Virtual Tablet preview'],
  },
  logistics: {
    narration:
      'The Logistics district is visible in the 3D preview, but this panel does not dispatch freight or show live route telemetry.',
    actions: ['Inspect the themed world', 'Use the Agent Virtual Tablet app directory'],
  },
  voice: {
    narration:
      'Open Voice Fabric to explore acoustic controls and audition profiles in a browser-local draft. Shared Agent Lee voice publishing still requires a separately authorized owner session.',
    actions: ['Inspect the acoustic sphere and its tuning dials', 'Open the Voice Fabric Studio', 'Preview changes without altering the Creator binding'],
  },
  vision: {
    narration:
      'Open the separate Vision interface to inspect the lightfield preview. Camera use begins only after the visitor starts it and grants browser permission.',
    actions: ['Inspect the optical lens and insight rays', 'Open the Vision preview', 'Choose whether to start the camera'],
  },
  core: {
    narration:
      'LeeWay Core is Creator-only. This preview keeps its gateway protected; local demo credentials are not production authorization.',
    actions: ['Review the public app directory', 'No Core operation is opened by this panel'],
  },
};

export const WorldFacilityPanel: React.FC<WorldFacilityPanelProps> = ({
  hit,
  snapshot,
  worlds,
  onClose,
  onOpenMasterTablet,
  onOpenWidget,
}) => {
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const [lfId, setLfId] = useState(snapshot.lightforms[0]?.lightformId ?? '');
  const [targetW, setTargetW] = useState(worlds[0]?.worldId ?? '');
  const [taskName, setTaskName] = useState('');

  const [docTitle, setDocTitle] = useState('');
  const [docType, setDocType] = useState<'Writer' | 'Calc' | 'Impress' | 'PDF Workspace'>('Writer');

  const [modelName, setModelName] = useState('');
  const [modelCap, setModelCap] = useState('');

  const [diagText, setDiagText] = useState('');
  const [ideProject, setIdeProject] = useState('leeway-gpu-renderer');
  const [foundryTitle, setFoundryTitle] = useState('Ecosystem Launch Promo');

  if (!hit) return null;

  const { world, building } = hit;
  const theme = world.visualIdentity.theme;
  const preview = PREVIEW_BRIEFINGS[theme];
  const resident =
    snapshot.lightforms.find((lightform) => lightform.currentWorldId === world.worldId) ??
    snapshot.lightforms.find((lightform) => lightform.originWorldId === world.worldId);
  const cartEntries = Object.entries(snapshot.cart).filter(([, q]) => q > 0);
  const cartTotal = cartEntries.reduce((acc, [pid, q]) => {
    const prod = snapshot.catalog.find((c) => c.productId === pid);
    return acc + (prod ? prod.priceUsd * q : 0);
  }, 0);

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-black/75 p-4"
      role="dialog"
      aria-modal="true"
      aria-label={`${building.name} — Agent Virtual Tablet Interface`}
    >
      <div className="flex max-h-[min(88vh,820px)] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-cyan-400/35 bg-[#07111a] shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between gap-3 border-b border-cyan-400/20 bg-[#0b1b29] px-5 py-3.5">
          <div className="flex items-center gap-3">
            <img
              src={world.authenticLogoPath}
              alt={world.appDesignation}
              className="h-11 w-11 rounded-xl border border-white/15 bg-[#050c14] object-cover p-0.5"
            />
            <div>
              <h2 className="text-base font-bold text-white">{building.name}</h2>
              <div className="flex flex-wrap items-center gap-2 text-xs text-cyan-300">
                <span>{world.worldDesignation}</span>
                <span aria-hidden="true">·</span>
                <span>{building.role}</span>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close facility interface"
            className="rounded-lg border border-white/10 p-1.5 text-slate-300 hover:bg-white/10 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        <div className="min-h-0 flex-1 space-y-5 overflow-y-auto p-5">
          <p className="rounded-lg border border-amber-300/20 bg-amber-500/[.05] px-3 py-2 text-[11px] leading-relaxed text-amber-100">
            This facility panel is an informational preview. Its launch buttons open application
            interfaces separately; those interfaces apply their own permissions and authorization.
          </p>

          {/* Published Agent Virtual Tablet preview */}
          <div className="rounded-xl border border-cyan-400/25 bg-[#0a1825] p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-cyan-300">
                <Tablet className="h-4 w-4" />
                <span>Agent Virtual Tablet · {world.appDesignation}</span>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenMasterTablet();
                  }}
                  className="rounded-lg border border-cyan-400/40 bg-cyan-500/15 px-3 py-1 text-xs font-semibold text-cyan-100 hover:bg-cyan-500/25"
                >
                  Open Agent Virtual Tablet
                </button>
                <button
                  type="button"
                  onClick={() => onOpenWidget(world)}
                  className="rounded-lg border border-blue-400/45 bg-blue-500/20 px-3 py-1 text-xs font-semibold text-blue-100 hover:bg-blue-500/30"
                >
                  {theme === 'voice'
                    ? 'Open Voice Fabric Preview'
                    : theme === 'vision'
                      ? 'Open Vision Preview'
                      : theme === 'continuum'
                        ? 'Open Continuum Sphere'
                        : theme === 'agent-roster' || theme === 'agent-skills'
                          ? 'Open Apps Directory'
                        : 'Open App Widget'}
                </button>
              </div>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-slate-200">
              <strong className="text-cyan-100">
                {resident?.designation.split(' · ')[0] ?? 'Agent Lee'} · {resident?.roleTitle ?? 'Preview guide'}:
              </strong>{' '}
              {resident?.greeting ?? `Peace. Check the ${building.name} preview; the interface shows the work in this browser, not a live service.`}
            </p>
            <p className="mt-2 text-xs leading-relaxed text-slate-300">{preview.narration}</p>
            <ul className="mt-2.5 space-y-1 text-xs text-slate-300">
              {preview.actions.map((line) => (
                <li key={line} className="flex items-start gap-2">
                  <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-400" />
                  <span>{line}</span>
                </li>
              ))}
            </ul>
          </div>

          {statusMsg && (
            <div className="flex items-center gap-2 rounded-xl border border-emerald-400/35 bg-emerald-950/35 px-4 py-2.5 text-xs font-medium text-emerald-200">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
              <span>{statusMsg}</span>
            </div>
          )}

          {/* Theme-Specific Real Operational Controls */}
          {theme === 'marketplace' && (
            <div className="grid grid-cols-1 gap-5 lg:grid-cols-[1.4fr_1fr]">
              <div className="space-y-2.5">
                <h3 className="flex items-center gap-2 text-sm font-bold text-amber-200">
                  <ShoppingCart className="h-4 w-4" />
                  <span>Sample Product Catalog · Demo Only</span>
                </h3>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {snapshot.catalog.map((p) => (
                    <div
                      key={p.productId}
                      className="flex flex-col justify-between rounded-xl border border-amber-400/25 bg-[#0a1622] p-3.5"
                    >
                      <div>
                        <div className="flex items-center gap-2.5">
                          <img
                            src={p.iconPath}
                            alt={p.title}
                            className="h-9 w-9 rounded-lg object-cover"
                          />
                          <div>
                            <div className="text-xs font-bold text-white">{p.title}</div>
                            <div className="text-[11px] font-semibold text-amber-300">
                              ${p.priceUsd}.00 · {p.category}
                            </div>
                          </div>
                        </div>
                        <p className="mt-2 text-[11px] text-slate-300">{p.tagline}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          sovereignStore.addToCart(p.productId);
                          setStatusMsg(`Added ${p.title} to the local demo cart. Sample value: $${p.priceUsd}.`);
                        }}
                        className="mt-3 w-full rounded-lg bg-amber-400/20 py-1.5 text-xs font-semibold text-amber-100 ring-1 ring-amber-400/40 hover:bg-amber-400/30"
                      >
                        Add to Demo Cart · ${p.priceUsd}
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-3 rounded-xl border border-white/12 bg-[#0a1622] p-4">
                <h4 className="text-sm font-bold text-white">Local Demo Cart · No Payment</h4>
                {cartEntries.length === 0 ? (
                  <p className="text-xs text-slate-400">
                    Select any product from the showroom booths to begin checkout.
                  </p>
                ) : (
                  <>
                    <div className="space-y-2">
                      {cartEntries.map(([pid, qty]) => {
                        const prod = snapshot.catalog.find((c) => c.productId === pid);
                        if (!prod) return null;
                        return (
                          <div
                            key={pid}
                            className="flex items-center justify-between rounded-lg bg-[#050c13] px-3 py-2 text-xs"
                          >
                            <span className="truncate font-medium text-white">
                              {prod.title} (×{qty})
                            </span>
                            <span className="font-mono text-amber-300">
                              ${prod.priceUsd * qty}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                    <div className="flex justify-between border-t border-white/10 pt-2 text-sm font-bold text-amber-200">
                      <span>Order Total</span>
                      <span>${cartTotal}.00</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        const res = sovereignStore.checkoutCart('world');
                        if (res.ok && res.order) {
                          setStatusMsg(
                            `Demo order ${res.order.orderId} was recorded locally ($${res.order.totalUsd}); no payment or license delivery occurred.`,
                          );
                        } else {
                          setStatusMsg(res.error ?? 'No order was placed.');
                        }
                      }}
                      className="w-full rounded-lg bg-gradient-to-r from-amber-400 to-emerald-400 py-2 text-xs font-bold text-slate-950"
                    >
                      Record Demo Checkout · No Payment
                    </button>
                  </>
                )}

                {snapshot.orders.length > 0 && (
                  <div className="border-t border-white/10 pt-3">
                    <div className="text-xs font-semibold text-emerald-300">
                      Local Demo Order Records ({snapshot.orders.length})
                    </div>
                    <div className="mt-1.5 max-h-32 space-y-1.5 overflow-y-auto text-[11px]">
                      {snapshot.orders.slice(0, 4).map((o) => (
                        <div key={o.orderId} className="rounded bg-[#050c13] p-2 text-slate-300">
                          <span className="font-mono text-emerald-300">{o.orderId}</span> · ${o.totalUsd}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {theme === 'employment' && (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const res = sovereignStore.assignLightformMission({
                    lightformId: lfId,
                    targetWorldId: targetW,
                    taskTitle: taskName,
                    source: 'world',
                  });
                  setStatusMsg(
                    res.ok
                        ? `Recorded a local demo assignment for ${res.mission?.lightformName} in ${res.mission?.targetWorldName}.`
                      : res.error ?? 'Error assigning worker.',
                  );
                  setTaskName('');
                }}
                className="space-y-3 rounded-xl border border-white/12 bg-[#0a1622] p-4"
              >
                <div className="flex items-center gap-2 text-xs font-bold text-emerald-300">
                  <Users className="h-4 w-4" />
                  <span>Recruitment Dispatch Terminal</span>
                </div>
                <select
                  value={lfId}
                  onChange={(e) => setLfId(e.target.value)}
                  className="w-full rounded-lg border border-white/15 bg-[#050c13] px-3 py-2 text-xs text-white"
                >
                  {snapshot.lightforms.map((l) => (
                    <option key={l.lightformId} value={l.lightformId}>
                      {l.designation}
                    </option>
                  ))}
                </select>
                <select
                  value={targetW}
                  onChange={(e) => setTargetW(e.target.value)}
                  className="w-full rounded-lg border border-white/15 bg-[#050c13] px-3 py-2 text-xs text-white"
                >
                  {worlds.map((w) => (
                    <option key={w.worldId} value={w.worldId}>
                      {w.worldDesignation}
                    </option>
                  ))}
                </select>
                <input
                  type="text"
                  required
                  value={taskName}
                  onChange={(e) => setTaskName(e.target.value)}
                  placeholder="Assignment Objective"
                  className="w-full rounded-lg border border-white/15 bg-[#050c13] px-3 py-2 text-xs text-white"
                />
                <button
                  type="submit"
                  className="w-full rounded-lg bg-emerald-500/25 py-2 text-xs font-semibold text-emerald-100 ring-1 ring-emerald-400/40"
                >
                  Record Demo Assignment
                </button>
              </form>

              <div className="space-y-2 rounded-xl border border-white/12 bg-[#0a1622] p-4">
                <div className="text-xs font-bold text-white">Local Demo Assignment Ledger</div>
                <div className="max-h-52 space-y-2 overflow-y-auto">
                  {snapshot.missions.slice(0, 6).map((m) => (
                    <div key={m.id} className="rounded-lg bg-[#050c13] p-2.5 text-xs">
                      <div className="font-semibold text-emerald-300">
                        {m.lightformName} → {m.targetWorldName}
                      </div>
                      <div className="text-slate-300">{m.taskTitle}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {theme === 'office' && (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const doc = sovereignStore.createOfficeDocument({
                    title: docTitle,
                    docType,
                    summary: 'Created in the browser-local Office Suites demo.',
                    source: 'world',
                  });
                  setStatusMsg(`Saved "${doc.title}" as a browser-local demo record.`);
                  setDocTitle('');
                }}
                className="space-y-3 rounded-xl border border-white/12 bg-[#0a1622] p-4"
              >
                <div className="flex items-center gap-2 text-xs font-bold text-amber-300">
                  <FileText className="h-4 w-4" />
                  <span>Atrium Collaborative Desk</span>
                </div>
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
                <button
                  type="submit"
                  className="w-full rounded-lg bg-amber-400/20 py-2 text-xs font-semibold text-amber-100 ring-1 ring-amber-400/40"
                >
                  Save Local Demo Document
                </button>
              </form>

              <div className="space-y-2 rounded-xl border border-white/12 bg-[#0a1622] p-4">
                <div className="text-xs font-bold text-white">Browser-Local Demo Documents</div>
                {snapshot.documents.slice(0, 5).map((d) => (
                  <div key={d.id} className="rounded-lg bg-[#050c13] p-2.5 text-xs">
                    <div className="font-semibold text-amber-200">
                      {d.title} ({d.docType})
                    </div>
                    <div className="text-slate-300">{d.summary}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {theme === 'modelhub' && (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const mdl = sovereignStore.registerModelHubModel({
                    modelName,
                    capability: modelCap,
                    source: 'world',
                  });
                  setStatusMsg(`Saved "${mdl.modelName}" to the local demo registry. No GPU inference was run.`);
                  setModelName('');
                  setModelCap('');
                }}
                className="space-y-3 rounded-xl border border-white/12 bg-[#0a1622] p-4"
              >
                <div className="flex items-center gap-2 text-xs font-bold text-sky-300">
                  <Cpu className="h-4 w-4" />
                  <span>Local Demo Model Registry</span>
                </div>
                <input
                  type="text"
                  required
                  value={modelName}
                  onChange={(e) => setModelName(e.target.value)}
                  placeholder="Model Name"
                  className="w-full rounded-lg border border-white/15 bg-[#050c13] px-3 py-2 text-xs text-white"
                />
                <input
                  type="text"
                  required
                  value={modelCap}
                  onChange={(e) => setModelCap(e.target.value)}
                  placeholder="Capability Route"
                  className="w-full rounded-lg border border-white/15 bg-[#050c13] px-3 py-2 text-xs text-white"
                />
                <button
                  type="submit"
                  className="w-full rounded-lg bg-sky-500/25 py-2 text-xs font-semibold text-sky-100 ring-1 ring-sky-400/40"
                >
                  Save Local Demo Model Entry
                </button>
              </form>
              <div className="space-y-2 rounded-xl border border-white/12 bg-[#0a1622] p-4">
                <div className="text-xs font-bold text-white">Local Demo Model Entries</div>
                {snapshot.models.slice(0, 5).map((m) => (
                  <div key={m.id} className="rounded-lg bg-[#050c13] p-2.5 text-xs">
                    <div className="font-semibold text-sky-300">{m.modelName}</div>
                    <div className="text-slate-300">{m.capability}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {theme === 'diagnostics' && (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  sovereignStore.logDiagnosticEvent({
                    deviceNode: 'LeeWay GPU Reactor Node',
                    severity: 'nominal',
                    message: diagText,
                    source: 'world',
                  });
                  setStatusMsg('Saved your note as a browser-local demo observation; no hardware telemetry was read.');
                  setDiagText('');
                }}
                className="space-y-3 rounded-xl border border-white/12 bg-[#0a1622] p-4"
              >
                <div className="flex items-center gap-2 text-xs font-bold text-emerald-300">
                  <Activity className="h-4 w-4" />
                  <span>Local Demo Observation</span>
                </div>
                <input
                  type="text"
                  required
                  value={diagText}
                  onChange={(e) => setDiagText(e.target.value)}
                  placeholder="Log GPU / Device Telemetry Observation"
                  className="w-full rounded-lg border border-white/15 bg-[#050c13] px-3 py-2 text-xs text-white"
                />
                <button
                  type="submit"
                  className="w-full rounded-lg bg-emerald-500/25 py-2 text-xs font-semibold text-emerald-100 ring-1 ring-emerald-400/40"
                >
                  Save Local Demo Observation
                </button>
              </form>
              <div className="space-y-2 rounded-xl border border-white/12 bg-[#0a1622] p-4">
                <div className="text-xs font-bold text-white">Local Demo Observations</div>
                {snapshot.diagnostics.slice(0, 5).map((d) => (
                  <div key={d.id} className="rounded-lg bg-[#050c13] p-2.5 text-xs text-slate-200">
                    <span className="font-semibold text-emerald-300">{d.deviceNode}:</span>{' '}
                    {d.message}
                  </div>
                ))}
              </div>
            </div>
          )}

          {(theme === 'ide' || theme === 'foundry' || theme === 'vault' || theme === 'crm' || theme === 'logistics' || theme === 'core') && (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-3 rounded-xl border border-white/12 bg-[#0a1622] p-4">
                <div className="flex items-center gap-2 text-xs font-bold text-cyan-300">
                  <Layers className="h-4 w-4" />
                  <span>{building.operationLabel}</span>
                </div>
                {theme === 'ide' && (
                  <>
                    <input
                      type="text"
                      value={ideProject}
                      onChange={(e) => setIdeProject(e.target.value)}
                      className="w-full rounded-lg border border-white/15 bg-[#050c13] px-3 py-2 text-xs text-white"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const b = sovereignStore.recordIdeBuild(ideProject);
                        setStatusMsg(`IDE Build ${b.projectName}: ${b.testsPassed}/${b.testsTotal} passed.`);
                      }}
                      className="w-full rounded-lg bg-blue-500/25 py-2 text-xs font-semibold text-blue-100 ring-1 ring-blue-400/40"
                    >
                      Run Verification Build
                    </button>
                  </>
                )}
                {theme === 'foundry' && (
                  <>
                    <input
                      type="text"
                      value={foundryTitle}
                      onChange={(e) => setFoundryTitle(e.target.value)}
                      className="w-full rounded-lg border border-white/15 bg-[#050c13] px-3 py-2 text-xs text-white"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const p = sovereignStore.recordFoundryProduction(foundryTitle, 'Commercial');
                        setStatusMsg(`Saved "${p.title}" as a local production demo record; nothing was rendered or published.`);
                      }}
                      className="w-full rounded-lg bg-orange-500/25 py-2 text-xs font-semibold text-orange-100 ring-1 ring-orange-400/40"
                    >
                      Produce Commercial Release
                    </button>
                  </>
                )}
                {theme === 'vault' && (
                  <button
                    type="button"
                    onClick={() => {
                      sovereignStore.storeVaultArtifact(
                        `Snapshot-${new Date().toISOString().slice(11, 19)}`,
                        world.appId,
                      );
                      setStatusMsg(`Saved a browser-local demo artifact record; no file bytes were provided, so its integrity hash was not computed.`);
                    }}
                    className="w-full rounded-lg bg-purple-500/25 py-2 text-xs font-semibold text-purple-100 ring-1 ring-purple-400/40"
                  >
                  Create Local Vault Demo Record
                  </button>
                )}
                {(theme === 'crm' || theme === 'logistics' || theme === 'core') && (
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenMasterTablet();
                    }}
                    className="w-full rounded-lg bg-cyan-500/25 py-2 text-xs font-semibold text-cyan-100 ring-1 ring-cyan-400/40"
                  >
                    Launch Agent Virtual Tablet
                  </button>
                )}
              </div>

              <div className="space-y-2 rounded-xl border border-white/12 bg-[#0a1622] p-4 text-xs">
                <div className="font-bold text-white">Browser-Local Demo Records</div>
                <div className="text-slate-300">
                  Vault Artifacts: <span className="font-mono text-cyan-300">{snapshot.vaultArtifacts.length}</span>
                </div>
                <div className="text-slate-300">
                  Marketplace Orders: <span className="font-mono text-amber-300">{snapshot.orders.length}</span>
                </div>
                <div className="text-slate-300">
                  IDE Verification Builds: <span className="font-mono text-blue-300">{snapshot.ideBuilds.length}</span>
                </div>
                <div className="text-slate-300">
                  Connected Worlds: <span className="font-mono text-emerald-300">{world.connectedWorldIds.length}</span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
