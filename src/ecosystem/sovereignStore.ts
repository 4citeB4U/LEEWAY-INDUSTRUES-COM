import { AccessLevel, CANONICAL_TABLET_APPS, CanonicalTabletApp } from './canonicalApps';
import {
  INITIAL_LIGHTFORMS,
  SyntheticLightform,
  synthesizeVisualDna,
} from './lightformEngine';
import {
  WorldDefinition,
  WorldRecoveryPoint,
  reconcileAllWorlds,
} from './worldEngine';
import {
  createStorageResourceSnapshot,
  measureBrowserStorage,
  StorageResourceSnapshot,
} from './storageResourceAccounting';
import { LEEWAY_ASSET_SPECS, LEEWAY_ASSET_VERSION } from '../world/assetCatalog';
import type { WorldAssetInstanceRecord, WorldAssetVector3 } from '../world/assetCatalog';

export interface UserSession {
  userId: string;
  name: string;
  email: string;
  role: 'creator' | 'member';
  signedInAt: string;
}

export interface RegisteredAppRecord extends CanonicalTabletApp {
  status: 'active' | 'archived';
  worldVersion: string;
  updatedAt: string;
}

export interface EmploymentMission {
  id: string;
  lightformId: string;
  lightformName: string;
  targetWorldId: string;
  targetWorldName: string;
  taskTitle: string;
  source: 'tablet' | 'world';
  status: 'active' | 'completed';
  createdAt: string;
}

export interface OfficeDocumentRecord {
  id: string;
  title: string;
  docType: 'Writer' | 'Calc' | 'Impress' | 'PDF Workspace';
  author: string;
  summary: string;
  vaultDemoRecordCreated: boolean;
  source: 'tablet' | 'world';
  createdAt: string;
}

export interface ModelHubEntry {
  id: string;
  modelName: string;
  capability: string;
  gpuAuthority: 'LeeWay GPU';
  status: 'online' | 'benchmarking';
  source: 'tablet' | 'world';
  registeredAt: string;
}

export interface DiagnosticEventRecord {
  id: string;
  deviceNode: string;
  severity: 'nominal' | 'advisory' | 'alert';
  message: string;
  gpuLoadPct: number;
  source: 'tablet' | 'world';
  timestamp: string;
}

export interface VaultArtifactRecord {
  id: string;
  title: string;
  originAppId: string;
  integrityStatus: 'not-computed-no-file-bytes';
  createdAt: string;
}

export interface FoundryProductionRecord {
  id: string;
  title: string;
  format: 'Commercial' | 'Motion-Glyph' | 'Studio Reel';
  targetApp: string;
  createdAt: string;
}

export interface IdeBuildRecord {
  id: string;
  projectName: string;
  testsPassed: number;
  testsTotal: number;
  status: 'passed' | 'queued';
  timestamp: string;
}

export interface MarketplaceProduct {
  productId: string;
  title: string;
  tagline: string;
  priceUsd: number;
  category: 'Application' | 'Studio Toolkit' | 'Hardware Edition';
  iconPath: string;
  repository?: string;
  licenseType: string;
}

export interface MarketplaceOrder {
  orderId: string;
  buyerName: string;
  buyerEmail: string;
  items: Array<{ productId: string; title: string; qty: number; priceUsd: number }>;
  totalUsd: number;
  source: 'tablet' | 'world';
  purchasedAt: string;
}

export interface SovereignStateSnapshot {
  session: UserSession | null;
  apps: RegisteredAppRecord[];
  lightforms: SyntheticLightform[];
  missions: EmploymentMission[];
  documents: OfficeDocumentRecord[];
  models: ModelHubEntry[];
  diagnostics: DiagnosticEventRecord[];
  vaultArtifacts: VaultArtifactRecord[];
  foundryProductions: FoundryProductionRecord[];
  ideBuilds: IdeBuildRecord[];
  catalog: MarketplaceProduct[];
  cart: Record<string, number>;
  orders: MarketplaceOrder[];
  recoveryLocations: Record<string, WorldRecoveryPoint>;
  worldAssetInstances: WorldAssetInstanceRecord[];
  worldDrafts: Record<string, { revision: number; savedAt: string }>;
  storageResources: StorageResourceSnapshot;
}

const LEEWAY_ASSET_IDS = new Set<string>(LEEWAY_ASSET_SPECS.map((asset) => asset.id));

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function isWorldAssetVector(value: unknown, positive = false): value is WorldAssetVector3 {
  if (!isRecord(value)) return false;
  const coordinates = [value.x, value.y, value.z];
  return coordinates.every(
    (coordinate) =>
      typeof coordinate === 'number' &&
      Number.isFinite(coordinate) &&
      (!positive || (coordinate >= 0.01 && coordinate <= 20)),
  );
}

function isWorldAssetInstanceRecord(value: unknown): value is WorldAssetInstanceRecord {
  if (!isRecord(value)) return false;
  if (
    typeof value.instanceId !== 'string' ||
    !value.instanceId ||
    typeof value.worldId !== 'string' ||
    !value.worldId ||
    typeof value.assetId !== 'string' ||
    !LEEWAY_ASSET_IDS.has(value.assetId) ||
    value.assetVersion !== LEEWAY_ASSET_VERSION ||
    typeof value.displayName !== 'string' ||
    value.parentInstanceId !== null ||
    !isWorldAssetVector(value.position) ||
    !isWorldAssetVector(value.rotation) ||
    !isWorldAssetVector(value.scale, true) ||
    value.interactionConfiguration !== null ||
    typeof value.createdAt !== 'string' ||
    typeof value.updatedAt !== 'string'
  ) {
    return false;
  }
  if (
    value.variation !== null &&
    (!isRecord(value.variation) ||
      value.assetId !== 'architecture.office-tower' ||
      typeof value.variation.floors !== 'number' ||
      !Number.isInteger(value.variation.floors) ||
      value.variation.floors < 1 ||
      value.variation.floors > 12)
  ) {
    return false;
  }
  return (
    value.materialOverrides === null ||
    (isRecord(value.materialOverrides) &&
      typeof value.materialOverrides.tint === 'string' &&
      /^#[\da-f]{6}$/i.test(value.materialOverrides.tint))
  );
}

function reconcileWorldAssetInstances(value: unknown): WorldAssetInstanceRecord[] {
  if (!Array.isArray(value)) return [];
  const records: WorldAssetInstanceRecord[] = [];
  const seen = new Set<string>();
  let rejected = 0;
  for (const item of value) {
    if (!isWorldAssetInstanceRecord(item) || seen.has(item.instanceId)) {
      rejected += 1;
      continue;
    }
    seen.add(item.instanceId);
    records.push(item);
  }
  if (rejected > 0) {
    console.error(`Ignored ${rejected} invalid or duplicate saved world asset record(s).`);
  }
  return records;
}

function reconcileWorldDrafts(value: unknown): Record<string, { revision: number; savedAt: string }> {
  if (!isRecord(value)) return {};
  const drafts: Record<string, { revision: number; savedAt: string }> = {};
  for (const [worldId, candidate] of Object.entries(value)) {
    if (
      worldId &&
      isRecord(candidate) &&
      typeof candidate.revision === 'number' &&
      Number.isInteger(candidate.revision) &&
      candidate.revision >= 1 &&
      typeof candidate.savedAt === 'string'
    ) {
      drafts[worldId] = { revision: candidate.revision, savedAt: candidate.savedAt };
    }
  }
  return drafts;
}

export const CREATOR_PASSKEY = 'LEEWAY-CREATOR';
export const CREATOR_EMAILS = ['osirussees@gmail.com', 'creator@leeway.io'];

const INITIAL_CATALOG: MarketplaceProduct[] = [
  {
    productId: 'prod-global-p2p',
    title: 'LeeWay Global Family Connect',
    tagline: 'Private end-to-end encrypted family & community P2P messaging workspace.',
    priceUsd: 29,
    category: 'Application',
    iconPath: './assets/tablet-icons/home.webp',
    repository: 'https://github.com/agentlee2116-ctrl/Leeway-Global-P2P',
    licenseType: 'Perpetual Family Seat',
  },
  {
    productId: 'prod-direct-connect',
    title: 'Direct Connect Portal',
    tagline: 'Personal & enterprise telephony, email, and live CRM follow-up console.',
    priceUsd: 39,
    category: 'Application',
    iconPath: './assets/tablet-icons/crm-erp.webp',
    repository: 'https://github.com/larrylee2912-ux/Direct-Connect-Portal',
    licenseType: 'Commercial Seat',
  },
  {
    productId: 'prod-motion-glyph',
    title: 'Motion-Glyph-LAB',
    tagline: 'Image segmentation, independent visual layers, Lottie & animated SVG export engine.',
    priceUsd: 49,
    category: 'Studio Toolkit',
    iconPath: './assets/tablet-icons/content-foundry.webp',
    repository: 'https://github.com/larrylee2912-ux/Motion-Glyph-LAB',
    licenseType: 'Creator Studio License',
  },
  {
    productId: 'prod-watch-win-sale',
    title: 'Watch-Win-Sale Publisher Suite',
    tagline: 'Interactive product storefront, campaign commercials & coupon settlement suite.',
    priceUsd: 59,
    category: 'Application',
    iconPath: './assets/tablet-icons/small.webp',
    repository: 'https://github.com/larrylee2912-ux/Watch-Win-Sale',
    licenseType: 'Merchant Edition',
  },
  {
    productId: 'prod-tablet-pro',
    title: 'LeeWay Agent Virtual Tablet',
    tagline: 'Full 22-button LeeWay Agentic Workflow workspace with LeeWay GPU runtime.',
    priceUsd: 149,
    category: 'Hardware Edition',
    iconPath: './assets/tablet-icons/digital-brain.webp',
    licenseType: 'Sovereign Ecosystem Key',
  },
];

function createDefaultState(): SovereignStateSnapshot {
  const now = new Date().toISOString();
  return {
    session: null,
    apps: CANONICAL_TABLET_APPS.map((a) => ({
      ...a,
      status: 'active',
      worldVersion: `W-${a.version}`,
      updatedAt: now,
    })),
    lightforms: INITIAL_LIGHTFORMS.map((lf) => ({
      ...lf,
      verifiedCapabilities: [...lf.verifiedCapabilities],
      assignmentHistory: [...lf.assignmentHistory],
    })),
    missions: [
      {
        id: 'msn-001',
        lightformId: 'LW-LF-0005-IDEC',
        lightformName: 'Kael-Delta · Compiler Prism',
        targetWorldId: 'world-leeway-ide',
        targetWorldName: 'IDE World',
        taskTitle: 'Verify LeeWay GPU Shader & Ecosystem Build Suite',
        source: 'tablet',
        status: 'active',
        createdAt: now,
      },
      {
        id: 'msn-002',
        lightformId: 'LW-LF-0006-MRKT',
        lightformName: 'Mercator-Lux · Bazaar Beacon',
        targetWorldId: 'world-watch-win-sale',
        targetWorldName: 'Watch-Win-Sale Marketplace',
        taskTitle: 'Host Live Product Storefront & CRM Order Sync',
        source: 'world',
        status: 'active',
        createdAt: now,
      },
    ],
    documents: [
      {
        id: 'doc-001',
        title: 'Discover LeeWay — Founding Vision Edition 03',
        docType: 'Writer',
        author: 'Agent Lee',
        summary: 'Canonical Living Book architecture uniting Agent Virtual Tablet apps with 3D Worlds.',
        vaultDemoRecordCreated: true,
        source: 'tablet',
        createdAt: now,
      },
      {
        id: 'doc-002',
        title: 'Q2 Watch-Win-Sale Revenue & Logistics Plan',
        docType: 'Calc',
        author: 'Scribe-Helix',
        summary: 'Product inventory projections synchronized between Office Suites and CRM & ERP.',
        vaultDemoRecordCreated: true,
        source: 'world',
        createdAt: now,
      },
    ],
    models: [
      {
        id: 'mdl-001',
        modelName: 'LeeWay-Vision-Lattice-v4',
        capability: 'Multimodal Spatial & UI Recognition',
        gpuAuthority: 'LeeWay GPU',
        status: 'online',
        source: 'tablet',
        registeredAt: now,
      },
      {
        id: 'mdl-002',
        modelName: 'Agent-Lee-Coordinator-Core',
        capability: '6-Discipline Workflow Reasoning',
        gpuAuthority: 'LeeWay GPU',
        status: 'online',
        source: 'world',
        registeredAt: now,
      },
    ],
    diagnostics: [
      {
        id: 'diag-001',
        deviceNode: 'LeeWay GPU Primary Node',
        severity: 'nominal',
        message: 'Triple-fan thermal envelope stable at 54°C; multi-CPU staging clear.',
        gpuLoadPct: 38,
        source: 'tablet',
        timestamp: now,
      },
    ],
    vaultArtifacts: [
      {
        id: 'vlt-001',
        title: 'Discover-LeeWay-Public_70587d15.html',
        originAppId: 'office-suites',
        integrityStatus: 'not-computed-no-file-bytes',
        createdAt: now,
      },
    ],
    foundryProductions: [
      {
        id: 'fnd-001',
        title: 'LeeWay Universe Launch Showcase Reel',
        format: 'Commercial',
        targetApp: 'watch-win-sale',
        createdAt: now,
      },
    ],
    ideBuilds: [
      {
        id: 'bld-001',
        projectName: 'leeway-sovereign-universe-engine',
        testsPassed: 15,
        testsTotal: 15,
        status: 'passed',
        timestamp: now,
      },
    ],
    catalog: INITIAL_CATALOG,
    cart: {},
    orders: [],
    recoveryLocations: {},
    worldAssetInstances: [],
    worldDrafts: {},
    storageResources: createStorageResourceSnapshot(null, now),
  };
}

export function reconcilePersistedAppRecords(
  storedApps: readonly RegisteredAppRecord[],
): RegisteredAppRecord[] {
  const persistedById = new Map(storedApps.map((app) => [app.appId, app]));
  const legacyVoiceVision = persistedById.get('leeway-voice-vision');
  const canonicalIds = new Set(CANONICAL_TABLET_APPS.map((app) => app.appId));
  const now = new Date().toISOString();

  const canonicalApps = CANONICAL_TABLET_APPS.map((app) => {
    const saved =
      persistedById.get(app.appId) ??
      (app.appId === 'leeway-voice-fabric' || app.appId === 'leeway-vision'
        ? legacyVoiceVision
        : undefined);

    return {
      ...app,
      status: saved?.status ?? 'active',
      version: saved?.version ?? app.version,
      worldVersion: saved?.worldVersion ?? `W-${app.version}`,
      updatedAt: saved?.updatedAt ?? now,
    };
  });

  const customApps = storedApps.filter(
    (app) => !canonicalIds.has(app.appId) && app.appId !== 'leeway-voice-vision',
  );
  return [...canonicalApps, ...customApps];
}

const STORAGE_KEY = 'leeway_sovereign_ecosystem_v1';

export class SovereignEcosystemStore {
  private state: SovereignStateSnapshot;
  private listeners = new Set<() => void>();
  private channel: BroadcastChannel | null = null;
  private cachedWorlds: WorldDefinition[] | null = null;

  constructor(
    private readonly enablePersistence = true,
    private readonly allowDemoAuth = import.meta.env?.DEV ?? true,
  ) {
    this.state = this.loadInitialState();
    void this.refreshStorageResources();
    if (!this.allowDemoAuth) {
      this.state = { ...this.state, session: null };
    }
    if (enablePersistence && typeof window !== 'undefined' && typeof BroadcastChannel !== 'undefined') {
      this.channel = new BroadcastChannel('leeway-sovereign-ecosystem');
      this.channel.onmessage = (ev) => {
        if (ev.data && typeof ev.data === 'object' && Array.isArray(ev.data.apps)) {
          const incoming = ev.data as SovereignStateSnapshot;
          this.state = {
            ...incoming,
            session: this.allowDemoAuth ? incoming.session : null,
            worldAssetInstances:
              incoming.worldAssetInstances === undefined
                ? this.state.worldAssetInstances
                : reconcileWorldAssetInstances(incoming.worldAssetInstances),
            worldDrafts:
              incoming.worldDrafts === undefined
                ? this.state.worldDrafts
                : reconcileWorldDrafts(incoming.worldDrafts),
          };
          this.cachedWorlds = null;
          this.notify();
        }
      };
    }
  }

  private loadInitialState(): SovereignStateSnapshot {
    if (!this.enablePersistence || typeof window === 'undefined' || !window.localStorage) {
      return createDefaultState();
    }
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return createDefaultState();
      const parsed = JSON.parse(raw) as Partial<SovereignStateSnapshot>;
      const def = createDefaultState();
      const storedApps = Array.isArray(parsed.apps) && parsed.apps.length > 0 ? parsed.apps : def.apps;
      const storedLightforms =
        Array.isArray(parsed.lightforms) && parsed.lightforms.length > 0
          ? parsed.lightforms
          : def.lightforms;
      const legacyCommsWorldId = 'world-leeway-voice-vision';
      const voiceFabricWorldId = 'world-leeway-voice-fabric';

      return {
        ...def,
        ...parsed,
        storageResources: def.storageResources,
        worldAssetInstances: reconcileWorldAssetInstances(parsed.worldAssetInstances),
        worldDrafts: reconcileWorldDrafts(parsed.worldDrafts),
        apps: reconcilePersistedAppRecords(storedApps),
        lightforms: storedLightforms.map((lightform) => ({
          ...lightform,
          originWorldId:
            lightform.originWorldId === legacyCommsWorldId
              ? voiceFabricWorldId
              : lightform.originWorldId,
          originWorldName:
            lightform.originWorldId === legacyCommsWorldId
              ? 'Voice Fabric World'
              : lightform.originWorldName,
          currentWorldId:
            lightform.currentWorldId === legacyCommsWorldId
              ? voiceFabricWorldId
              : lightform.currentWorldId,
          currentWorldName:
            lightform.currentWorldId === legacyCommsWorldId
              ? 'Voice Fabric World'
              : lightform.currentWorldName,
          assignmentHistory: lightform.assignmentHistory.map((assignment) =>
            assignment.worldId === legacyCommsWorldId
              ? {
                  ...assignment,
                  worldId: voiceFabricWorldId,
                  worldName: 'Voice Fabric World',
                }
              : assignment,
          ),
        })),
        catalog: def.catalog,
      };
    } catch {
      return createDefaultState();
    }
  }

  private persistAndNotify() {
    this.cachedWorlds = null;
    if (this.enablePersistence && typeof window !== 'undefined' && window.localStorage) {
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(this.state));
      } catch {
        // Ignore quota errors in restricted sandboxes
      }
    }
    if (this.channel) {
      try {
        this.channel.postMessage(this.state);
      } catch {
        // Ignore channel errors
      }
    }
    this.notify();
  }

  private commitWorldState(nextState: SovereignStateSnapshot, errorMessage: string): void {
    if (this.enablePersistence) {
      try {
        if (typeof window === 'undefined' || !window.localStorage) {
          throw new Error('Browser local storage is unavailable.');
        }
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(nextState));
      } catch (error) {
        throw new Error(errorMessage, { cause: error });
      }
    }
    this.state = nextState;
    if (this.channel) {
      try {
        this.channel.postMessage(this.state);
      } catch (error) {
        console.error('Unable to broadcast the saved world draft to another tab.', error);
      }
    }
    this.notify();
  }

  private notify() {
    for (const fn of this.listeners) fn();
  }

  subscribe(listener: () => void): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  getSnapshot(): SovereignStateSnapshot {
    return this.state;
  }

  async refreshStorageResources(): Promise<StorageResourceSnapshot> {
    const browser = await measureBrowserStorage();
    const storageResources = createStorageResourceSnapshot(browser);
    this.state = { ...this.state, storageResources };
    this.persistAndNotify();
    return storageResources;
  }

  getWorlds(includeArchived = false): WorldDefinition[] {
    if (!this.cachedWorlds) {
      const popMap = new Map<string, string[]>();
      for (const lf of this.state.lightforms) {
        const arr = popMap.get(lf.currentWorldId) ?? [];
        arr.push(lf.lightformId);
        popMap.set(lf.currentWorldId, arr);
      }
      this.cachedWorlds = reconcileAllWorlds(this.state.apps, popMap);
    }
    return includeArchived
      ? this.cachedWorlds
      : this.cachedWorlds.filter((w) => w.status === 'active');
  }

  // --- AUTHENTICATION & AUTHORIZATION ---
  signInOrRegister(params: {
    mode: 'signin' | 'signup';
    name: string;
    email: string;
    creatorPasskey?: string;
  }): { ok: boolean; error?: string; session?: UserSession } {
    if (!this.allowDemoAuth) {
      return {
        ok: false,
        error: 'Sign-in is not connected in this build. Use the public preview and request an invitation.',
      };
    }

    const cleanEmail = params.email.trim().toLowerCase();
    const cleanName = params.name.trim() || cleanEmail.split('@')[0] || 'Explorer';
    if (!cleanEmail || !cleanEmail.includes('@')) {
      return { ok: false, error: 'Please enter a valid email address.' };
    }

    const wantsCreator = Boolean(params.creatorPasskey && params.creatorPasskey.trim().length > 0);
    if (wantsCreator && params.creatorPasskey?.trim() !== CREATOR_PASSKEY) {
      return {
        ok: false,
        error: 'Creator authorization could not be verified. Check the development-only preview credential.',
      };
    }

    const isCreator =
      params.creatorPasskey?.trim() === CREATOR_PASSKEY ||
      (params.mode === 'signin' && CREATOR_EMAILS.includes(cleanEmail) && params.creatorPasskey === CREATOR_PASSKEY);

    const session: UserSession = {
      userId: `usr-${cleanEmail.replace(/[^a-z0-9]/g, '-')}`,
      name: cleanName,
      email: cleanEmail,
      role: isCreator ? 'creator' : 'member',
      signedInAt: new Date().toISOString(),
    };
    this.state = { ...this.state, session };
    this.persistAndNotify();
    return { ok: true, session };
  }

  signOut() {
    this.state = { ...this.state, session: null };
    this.persistAndNotify();
  }

  canAccessWorld(world: WorldDefinition): { allowed: boolean; reason?: string } {
    if (world.status === 'archived') {
      return { allowed: false, reason: `${world.worldDesignation} is currently archived.` };
    }
    if (world.accessControl === 'creator') {
      if (!this.allowDemoAuth || !this.isLocalCreatorSession()) {
        return {
          allowed: false,
          reason: `Authorization Denied: ${world.worldDesignation} requires an authorized Creator session.`,
        };
      }
    }
    return { allowed: true };
  }

  // --- WORLD & APPLICATION LIFECYCLE (CREATOR-AUTHORIZED) ---
  registerApplication(input: {
    name: string;
    designation: string;
    category: CanonicalTabletApp['category'];
    purpose: string;
    accessLevel?: AccessLevel;
  }): { ok: boolean; world?: WorldDefinition; error?: string } {
    if (!this.isLocalCreatorSession()) {
      return { ok: false, error: 'Creator session required to register new applications.' };
    }
    const slug = input.designation
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
    const appId = slug || `app-${Date.now()}`;
    if (this.state.apps.some((a) => a.appId === appId)) {
      return { ok: false, error: `Application ID "${appId}" is already registered.` };
    }

    const newApp: RegisteredAppRecord = {
      appId,
      tabletIndex: 100 + this.state.apps.length,
      name: input.name.trim(),
      designation: input.designation.trim(),
      category: input.category,
      version: '1.0.0',
      worldVersion: 'W-1.0.0',
      iconPath: './assets/tablet-icons/continuum.webp',
      accessLevel: input.accessLevel ?? 'member',
      story: `${input.designation.trim()} provisioned via LeeWay Core Registry.`,
      purpose: input.purpose.trim(),
      virtualTabletGuide: [
        `Launch ${input.designation.trim()} from the Agent Virtual Tablet or enter its provisioned 3D World.`,
        input.purpose.trim(),
      ],
      serviceBindings: [`${appId}.service`, 'continuum.experiences'],
      supportedOperations: ['operate-facility'],
      connections: ['leeway-core', 'content-vault'],
      status: 'active',
      updatedAt: new Date().toISOString(),
    };

    const seed = 200 + this.state.lightforms.length;
    const newLightform: SyntheticLightform = {
      lightformId: `LW-LF-${String(seed).padStart(4, '0')}-PROV`,
      numericSeed: seed,
      designation: `Envoy-${seed} · ${input.designation.trim()}`,
      entityClass: 'Specialist',
      roleTitle: `${input.designation.trim()} Custodian`,
      specialization: input.purpose.trim().slice(0, 48),
      verifiedCapabilities: ['DYNAMIC-PROV', 'TABLET-SYNC'],
      originWorldId: `world-${appId}`,
      originWorldName: `${input.designation.trim()} World`,
      currentWorldId: `world-${appId}`,
      currentWorldName: `${input.designation.trim()} World`,
      boardCoords: [0, 14.5],
      worldCoords: [6, 6],
      greeting: `Peace. I am Envoy-${seed}, a local demo guide for ${input.designation.trim()}. My profile is generated with this browser record; it is not a verified identity or production authority.`,
      licenseNumber: `LF-PROV-${seed}`,
      classTier: 'B-01 · PROVISIONED',
      issueDate: new Date().toISOString().slice(0, 10),
      expiration: 'PERPETUAL',
      clearanceCode: `LW-${seed}-PROV`,
      visualDna: synthesizeVisualDna(seed, '#22d3ee'),
      assignmentHistory: [
        {
          worldId: `world-${appId}`,
          worldName: `${input.designation.trim()} World`,
          roleTitle: `${input.designation.trim()} Custodian`,
          assignedAt: new Date().toISOString(),
          assignedBy: this.state.session?.email ?? 'Local demo creator',
        },
      ],
    };

    this.state = {
      ...this.state,
      apps: [...this.state.apps, newApp],
      lightforms: [...this.state.lightforms, newLightform],
    };
    this.persistAndNotify();
    const world = this.getWorlds(true).find((w) => w.appId === appId);
    return { ok: true, world };
  }

  upgradeApplication(appId: string, nextVersion: string): { ok: boolean; error?: string } {
    if (!this.isLocalCreatorSession()) {
      return { ok: false, error: 'Creator session required to upgrade applications.' };
    }
    this.state = {
      ...this.state,
      apps: this.state.apps.map((a) =>
        a.appId === appId
          ? {
              ...a,
              version: nextVersion,
              worldVersion: `W-${nextVersion}`,
              updatedAt: new Date().toISOString(),
            }
          : a,
      ),
    };
    this.persistAndNotify();
    return { ok: true };
  }

  retireApplication(appId: string): { ok: boolean; error?: string } {
    if (!this.isLocalCreatorSession()) {
      return { ok: false, error: 'Creator session required to archive an application world.' };
    }
    if (appId === 'leeway-core') {
      return { ok: false, error: 'LeeWay Core HQ cannot be archived.' };
    }
    this.state = {
      ...this.state,
      apps: this.state.apps.map((a) =>
        a.appId === appId ? { ...a, status: 'archived', updatedAt: new Date().toISOString() } : a,
      ),
    };
    this.persistAndNotify();
    return { ok: true };
  }

  restoreApplication(appId: string): { ok: boolean; error?: string } {
    if (!this.isLocalCreatorSession()) {
      return { ok: false, error: 'Creator session required to restore an archived world.' };
    }

    this.state = {
      ...this.state,
      apps: this.state.apps.map((a) =>
        a.appId === appId ? { ...a, status: 'active', updatedAt: new Date().toISOString() } : a,
      ),
    };
    this.persistAndNotify();
    return { ok: true };
  }

  private isLocalCreatorSession(): boolean {
    return this.allowDemoAuth && this.state.session?.role === 'creator';
  }

  // --- BIDIRECTIONAL APPLICATION OPERATIONS ---
  assignLightformMission(params: {
    lightformId: string;
    targetWorldId: string;
    taskTitle: string;
    source: 'tablet' | 'world';
  }): { ok: boolean; mission?: EmploymentMission; error?: string } {
    const targetWorld = this.getWorlds(false).find((w) => w.worldId === params.targetWorldId);
    if (!targetWorld) return { ok: false, error: 'Target world not active.' };
    const auth = this.canAccessWorld(targetWorld);
    if (!auth.allowed) return { ok: false, error: auth.reason };

    const lf = this.state.lightforms.find((l) => l.lightformId === params.lightformId);
    if (!lf) return { ok: false, error: 'Lightform identity not found.' };

    const now = new Date().toISOString();
    const mission: EmploymentMission = {
      id: `msn-${Date.now().toString(36)}`,
      lightformId: lf.lightformId,
      lightformName: lf.designation,
      targetWorldId: targetWorld.worldId,
      targetWorldName: targetWorld.worldDesignation,
      taskTitle: params.taskTitle.trim() || `Operate ${targetWorld.appDesignation}`,
      source: params.source,
      status: 'active',
      createdAt: now,
    };

    const updatedLightforms = this.state.lightforms.map((item) => {
      if (item.lightformId !== lf.lightformId) return item;
      return {
        ...item,
        currentWorldId: targetWorld.worldId,
        currentWorldName: targetWorld.worldDesignation,
        assignmentHistory: [
          ...item.assignmentHistory,
          {
            worldId: targetWorld.worldId,
            worldName: targetWorld.worldDesignation,
            roleTitle: mission.taskTitle,
            assignedAt: now,
            assignedBy: this.state.session?.email ?? 'Ecosystem User',
          },
        ],
      };
    });

    this.state = {
      ...this.state,
      lightforms: updatedLightforms,
      missions: [mission, ...this.state.missions],
    };
    this.persistAndNotify();
    return { ok: true, mission };
  }

  createOfficeDocument(params: {
    title: string;
    docType: OfficeDocumentRecord['docType'];
    summary: string;
    source: 'tablet' | 'world';
  }): OfficeDocumentRecord {
    const now = new Date().toISOString();
    const doc: OfficeDocumentRecord = {
      id: `doc-${Date.now().toString(36)}`,
      title: params.title.trim(),
      docType: params.docType,
      author: this.state.session?.name ?? 'LeeWay Explorer',
      summary: params.summary.trim() || 'Browser-local demonstration document; no remote Vault sync is connected.',
      vaultDemoRecordCreated: true,
      source: params.source,
      createdAt: now,
    };
    const vaultEntry: VaultArtifactRecord = {
      id: `vlt-${Date.now().toString(36)}`,
      title: `${doc.title} (${doc.docType})`,
      originAppId: 'office-suites',
      integrityStatus: 'not-computed-no-file-bytes',
      createdAt: now,
    };
    this.state = {
      ...this.state,
      documents: [doc, ...this.state.documents],
      vaultArtifacts: [vaultEntry, ...this.state.vaultArtifacts],
    };
    this.persistAndNotify();
    return doc;
  }

  registerModelHubModel(params: {
    modelName: string;
    capability: string;
    source: 'tablet' | 'world';
  }): ModelHubEntry {
    const model: ModelHubEntry = {
      id: `mdl-${Date.now().toString(36)}`,
      modelName: params.modelName.trim(),
      capability: params.capability.trim(),
      gpuAuthority: 'LeeWay GPU',
      status: 'online',
      source: params.source,
      registeredAt: new Date().toISOString(),
    };
    this.state = { ...this.state, models: [model, ...this.state.models] };
    this.persistAndNotify();
    return model;
  }

  logDiagnosticEvent(params: {
    deviceNode: string;
    severity: DiagnosticEventRecord['severity'];
    message: string;
    gpuLoadPct?: number;
    source: 'tablet' | 'world';
  }): DiagnosticEventRecord {
    const ev: DiagnosticEventRecord = {
      id: `diag-${Date.now().toString(36)}`,
      deviceNode: params.deviceNode.trim() || 'LeeWay GPU Node',
      severity: params.severity,
      message: params.message.trim(),
      gpuLoadPct: params.gpuLoadPct ?? 42,
      source: params.source,
      timestamp: new Date().toISOString(),
    };
    this.state = { ...this.state, diagnostics: [ev, ...this.state.diagnostics] };
    this.persistAndNotify();
    return ev;
  }

  recordIdeBuild(projectName: string): IdeBuildRecord {
    const build: IdeBuildRecord = {
      id: `bld-${Date.now().toString(36)}`,
      projectName: projectName.trim() || 'leeway-app-module',
      testsPassed: 15,
      testsTotal: 15,
      status: 'passed',
      timestamp: new Date().toISOString(),
    };
    this.state = { ...this.state, ideBuilds: [build, ...this.state.ideBuilds] };
    this.persistAndNotify();
    return build;
  }

  recordFoundryProduction(title: string, format: FoundryProductionRecord['format']): FoundryProductionRecord {
    const prod: FoundryProductionRecord = {
      id: `fnd-${Date.now().toString(36)}`,
      title: title.trim(),
      format,
      targetApp: 'watch-win-sale',
      createdAt: new Date().toISOString(),
    };
    this.state = { ...this.state, foundryProductions: [prod, ...this.state.foundryProductions] };
    this.persistAndNotify();
    return prod;
  }

  storeVaultArtifact(title: string, originAppId: string): VaultArtifactRecord {
    const art: VaultArtifactRecord = {
      id: `vlt-${Date.now().toString(36)}`,
      title: title.trim(),
      originAppId,
      integrityStatus: 'not-computed-no-file-bytes',
      createdAt: new Date().toISOString(),
    };
    this.state = { ...this.state, vaultArtifacts: [art, ...this.state.vaultArtifacts] };
    this.persistAndNotify();
    return art;
  }

  // --- MARKETPLACE STOREFRONT (WATCH-WIN-SALE) ---
  addToCart(productId: string) {
    const prev = this.state.cart[productId] ?? 0;
    this.state = {
      ...this.state,
      cart: { ...this.state.cart, [productId]: prev + 1 },
    };
    this.persistAndNotify();
  }

  updateCartQty(productId: string, qty: number) {
    const next = { ...this.state.cart };
    if (qty <= 0) delete next[productId];
    else next[productId] = qty;
    this.state = { ...this.state, cart: next };
    this.persistAndNotify();
  }

  checkoutCart(source: 'tablet' | 'world'): { ok: boolean; order?: MarketplaceOrder; error?: string } {
    if (!this.allowDemoAuth) {
      return {
        ok: false,
        error: 'Payment processing is not configured in this build. No order has been placed.',
      };
    }

    const entries = Object.entries(this.state.cart).filter(([, q]) => q > 0);
    if (entries.length === 0) return { ok: false, error: 'Your cart is empty.' };

    const items = entries
      .map(([pid, qty]) => {
        const prod = this.state.catalog.find((c) => c.productId === pid);
        return prod ? { productId: prod.productId, title: prod.title, qty, priceUsd: prod.priceUsd } : null;
      })
      .filter((x): x is NonNullable<typeof x> => Boolean(x));

    const totalUsd = items.reduce((sum, item) => sum + item.priceUsd * item.qty, 0);
    const order: MarketplaceOrder = {
      orderId: `ORD-${Date.now().toString(36).toUpperCase()}`,
      buyerName: this.state.session?.name ?? 'LeeWay Guest',
      buyerEmail: this.state.session?.email ?? 'guest@leeway.io',
      items,
      totalUsd,
      source,
      purchasedAt: new Date().toISOString(),
    };

    this.state = {
      ...this.state,
      cart: {},
      orders: [order, ...this.state.orders],
    };
    this.persistAndNotify();
    return { ok: true, order };
  }

  // --- PERSISTENT WORLD RECOVERY LOCATION ---
  saveRecoveryLocation(worldId: string, point: WorldRecoveryPoint) {
    this.state = {
      ...this.state,
      recoveryLocations: {
        ...this.state.recoveryLocations,
        [worldId]: point,
      },
    };
    this.persistAndNotify();
  }

  getRecoveryLocation(world: WorldDefinition): WorldRecoveryPoint {
    return this.state.recoveryLocations[world.worldId] ?? world.entranceLocation;
  }

  getWorldAssetInstances(worldId: string): WorldAssetInstanceRecord[] {
    return this.state.worldAssetInstances.filter((instance) => instance.worldId === worldId);
  }

  saveWorldAssetInstance(instance: WorldAssetInstanceRecord): void {
    if (!isWorldAssetInstanceRecord(instance)) {
      throw new Error('Cannot save an invalid world asset instance.');
    }
    const instances = [
      ...this.state.worldAssetInstances.filter((saved) => saved.instanceId !== instance.instanceId),
      instance,
    ];
    this.commitWorldState(
      { ...this.state, worldAssetInstances: instances },
      'Could not save this world object to browser storage.',
    );
  }

  removeWorldAssetInstance(instanceId: string): WorldAssetInstanceRecord | null {
    const instance = this.state.worldAssetInstances.find((saved) => saved.instanceId === instanceId);
    if (!instance) return null;
    this.commitWorldState(
      {
        ...this.state,
        worldAssetInstances: this.state.worldAssetInstances.filter(
          (saved) => saved.instanceId !== instanceId,
        ),
      },
      'Could not remove this world object from browser storage.',
    );
    return instance;
  }

  saveWorldDraft(worldId: string): { revision: number; savedAt: string } {
    if (!worldId) throw new Error('A world is required before saving a draft.');
    const draft = {
      revision: (this.state.worldDrafts[worldId]?.revision ?? 0) + 1,
      savedAt: new Date().toISOString(),
    };
    this.commitWorldState(
      { ...this.state, worldDrafts: { ...this.state.worldDrafts, [worldId]: draft } },
      'Could not save the world draft to browser storage.',
    );
    return draft;
  }
}

export const sovereignStore = new SovereignEcosystemStore(true);
