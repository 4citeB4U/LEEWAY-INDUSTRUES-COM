/**
 * LEEWAY — WORLD / APPLICATION REGISTRY BINDING
 *
 * Creator decision (2026-12-09): the 29-world Studio EXTENDS the canonical
 * 16-application registry. It does NOT replace it.
 *
 * Digital worlds are immersive access environments. Applications are functional
 * capabilities. The Master Tablet governs both. This module is a binding map only:
 * CANONICAL_TABLET_APPS in src/ecosystem/canonicalApps.ts remains the single
 * application registry. No duplicate app instance is created here.
 */

export type LaunchSurface = 'tablet' | 'world' | 'both';

export interface WorldApplicationBinding {
  /** Identity from the canonical registry — never a new local app id. */
  canonicalAppId: string;
  /** Primary immersive world that opens this capability. */
  primaryWorldId: string;
  /** Additional worlds that may launch the same canonical application. */
  additionalWorldIds: string[];
  launchSurface: LaunchSurface;
  /** Canonical service bindings declared by the owning registry entry. */
  serviceBindings: string[];
}

export interface UnboundWorld {
  worldId: string;
  /** Owning LeeWay authority that must qualify a future binding. */
  owningAuthority: string;
  status: 'UNBOUND_IMMERSIVE_ENVIRONMENT';
}

const BINDINGS: WorldApplicationBinding[] = [
  {
    canonicalAppId: 'digital-employment-center',
    primaryWorldId: 'employment-world',
    additionalWorldIds: [],
    launchSurface: 'both',
    serviceBindings: ['employment.roster', 'employment.assignments', 'lightform.identity'],
  },
  {
    canonicalAppId: 'model-hub',
    primaryWorldId: 'model-hub-world',
    additionalWorldIds: [],
    launchSurface: 'both',
    serviceBindings: ['modelhub.registry', 'leeway.gpu', 'diagnostics.telemetry'],
  },
  {
    canonicalAppId: 'office-suites',
    primaryWorldId: 'office-suites-world',
    additionalWorldIds: [],
    launchSurface: 'both',
    serviceBindings: ['office.documents', 'vault.storage', 'continuum.experiences'],
  },
  {
    canonicalAppId: 'leeway-ide',
    primaryWorldId: 'ide-world',
    additionalWorldIds: [],
    launchSurface: 'both',
    serviceBindings: ['ide.projects', 'ide.builds', 'modelhub.registry'],
  },
  {
    canonicalAppId: 'content-foundry',
    primaryWorldId: 'content-foundry-world',
    additionalWorldIds: [],
    launchSurface: 'both',
    serviceBindings: ['foundry.productions', 'vault.storage', 'marketplace.catalog'],
  },
  {
    canonicalAppId: 'watch-win-sale',
    primaryWorldId: 'watch-win-sale-world',
    additionalWorldIds: [],
    launchSurface: 'both',
    serviceBindings: ['marketplace.catalog', 'marketplace.orders', 'crm.sales'],
  },
  {
    canonicalAppId: 'content-vault',
    primaryWorldId: 'content-vault-world',
    additionalWorldIds: [],
    launchSurface: 'both',
    serviceBindings: [],
  },
  {
    canonicalAppId: 'continuum',
    primaryWorldId: 'continuum-world',
    additionalWorldIds: [],
    launchSurface: 'both',
    serviceBindings: ['continuum.experiences', 'vault.storage'],
  },
  {
    canonicalAppId: 'device-diagnostics',
    primaryWorldId: 'diagnostics-world',
    additionalWorldIds: [],
    launchSurface: 'both',
    serviceBindings: ['diagnostics.telemetry', 'leeway.gpu', 'device.bridge'],
  },
  {
    canonicalAppId: 'crm-erp',
    primaryWorldId: 'crm-erp-world',
    additionalWorldIds: [],
    launchSurface: 'both',
    serviceBindings: ['crm.sales', 'erp.resources', 'marketplace.orders'],
  },
  {
    canonicalAppId: 'leeway-logistics',
    primaryWorldId: 'logistics-world',
    additionalWorldIds: [],
    launchSurface: 'both',
    serviceBindings: ['logistics.dispatch', 'maps.routing', 'erp.resources'],
  },
  {
    canonicalAppId: 'leeway-voice-fabric',
    primaryWorldId: 'voice-fabric-world',
    additionalWorldIds: [],
    launchSurface: 'both',
    serviceBindings: ['voice.fabric', 'audio.spatial'],
  },
  {
    canonicalAppId: 'leeway-vision',
    primaryWorldId: 'vision-world',
    additionalWorldIds: [],
    launchSurface: 'both',
    serviceBindings: ['vision.pipeline'],
  },
  {
    canonicalAppId: 'agent-roster',
    primaryWorldId: 'agent-roster-world',
    additionalWorldIds: [],
    launchSurface: 'world',
    serviceBindings: [],
  },
  {
    canonicalAppId: 'agent-skills',
    primaryWorldId: 'agent-skills-world',
    additionalWorldIds: [],
    launchSurface: 'world',
    serviceBindings: [],
  },
  {
    canonicalAppId: 'leeway-core',
    primaryWorldId: 'leeway-core-hq-world',
    additionalWorldIds: [],
    launchSurface: 'both',
    serviceBindings: ['core.governance', 'digital.brain', 'registry.provisioning'],
  },
];

const UNBOUND_WORLDS: UnboundWorld[] = [
  { worldId: 'motherboard-district', owningAuthority: 'LeeWay Core / motherboard hub', status: 'UNBOUND_IMMERSIVE_ENVIRONMENT' },
  { worldId: 'leeway-city-world', owningAuthority: 'LeeWay Core', status: 'UNBOUND_IMMERSIVE_ENVIRONMENT' },
  { worldId: 'mountain-world', owningAuthority: 'LeeWay Core', status: 'UNBOUND_IMMERSIVE_ENVIRONMENT' },
  { worldId: 'farm-world', owningAuthority: 'LeeWay Core', status: 'UNBOUND_IMMERSIVE_ENVIRONMENT' },
  { worldId: 'town-world', owningAuthority: 'LeeWay Core', status: 'UNBOUND_IMMERSIVE_ENVIRONMENT' },
  { worldId: 'digital-brain-world', owningAuthority: 'Memory Harness / Digital Brain', status: 'UNBOUND_IMMERSIVE_ENVIRONMENT' },
  { worldId: 'global-family-connect-world', owningAuthority: 'Device Bridge / Edge RTC', status: 'UNBOUND_IMMERSIVE_ENVIRONMENT' },
  { worldId: 'direct-connect-world', owningAuthority: 'Device Bridge', status: 'UNBOUND_IMMERSIVE_ENVIRONMENT' },
  { worldId: 'motion-glyph-lab-world', owningAuthority: 'Agent Skills', status: 'UNBOUND_IMMERSIVE_ENVIRONMENT' },
  { worldId: 'app-marketplace-world', owningAuthority: 'GitHub Matrix / Application Manager', status: 'UNBOUND_IMMERSIVE_ENVIRONMENT' },
  { worldId: 'hosting-cloud-world', owningAuthority: 'Hosting Department / Runtime Fabric', status: 'UNBOUND_IMMERSIVE_ENVIRONMENT' },
  { worldId: 'device-bridge-world', owningAuthority: 'Device Bridge', status: 'UNBOUND_IMMERSIVE_ENVIRONMENT' },
  { worldId: 'leeway-gpu-forge-world', owningAuthority: 'LeeWay GPU / Resource Governor', status: 'UNBOUND_IMMERSIVE_ENVIRONMENT' },
  { worldId: 'personal-universe-world', owningAuthority: 'Master Tablet / Continuum', status: 'UNBOUND_IMMERSIVE_ENVIRONMENT' },
];

export const CANONICAL_APP_IDS_IN_STUDIO: readonly string[] = BINDINGS.map((b) => b.canonicalAppId);
export const WORLD_APPLICATION_BINDINGS: readonly WorldApplicationBinding[] = BINDINGS;
export const UNBOUND_IMMERSIVE_WORLDS: readonly UnboundWorld[] = UNBOUND_WORLDS;

/** All worlds observed in the studio implementation (30 records including the hub). */
export const OBSERVED_WORLD_IDS: readonly string[] = [
  ...BINDINGS.flatMap((b) => [b.primaryWorldId, ...b.additionalWorldIds]),
  ...UNBOUND_WORLDS.map((w) => w.worldId),
];

/**
 * Resolve a world destination without creating a duplicate application instance.
 * An UNBOUND result means the world is an immersive environment whose owning
 * authority has not declared a canonical application binding yet.
 */
export function resolveWorldDestination(worldId: string):
  | { kind: 'CANONICAL_APPLICATION'; binding: WorldApplicationBinding }
  | { kind: 'UNBOUND_IMMERSIVE_ENVIRONMENT'; unbound: UnboundWorld }
  | { kind: 'UNKNOWN_WORLD'; worldId: string } {
  const binding = BINDINGS.find(
    (b) => b.primaryWorldId === worldId || b.additionalWorldIds.includes(worldId)
  );
  if (binding) return { kind: 'CANONICAL_APPLICATION', binding };
  const unbound = UNBOUND_WORLDS.find((w) => w.worldId === worldId);
  if (unbound) return { kind: 'UNBOUND_IMMERSIVE_ENVIRONMENT', unbound };
  return { kind: 'UNKNOWN_WORLD', worldId };
}

/** Fail-closed integrity check against the single canonical registry. */
export function validateAgainstCanonicalRegistry(canonicalAppIds: readonly string[]): {
  missing: string[];
  extra: string[];
  duplicateWorldIds: string[];
} {
  const canonical = new Set(canonicalAppIds);
  const mapped = new Set(CANONICAL_APP_IDS_IN_STUDIO);
  const seen = new Set<string>();
  const duplicateWorldIds: string[] = [];
  for (const id of OBSERVED_WORLD_IDS) {
    if (seen.has(id)) duplicateWorldIds.push(id);
    seen.add(id);
  }
  return {
    missing: [...canonical].filter((id) => !mapped.has(id)),
    extra: [...mapped].filter((id) => !canonical.has(id)),
    duplicateWorldIds,
  };
}
