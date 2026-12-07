/*
LEEWAY HEADER — DO NOT REMOVE
REGION: LEEWAY.ECOSYSTEM.WORLD
TAG: LEEWAY.ECOSYSTEM.WORLD.APPLICATION_WORLD_ENGINE
5WH:
WHAT = Reconcile registered applications into typed worlds, terrain, and facilities.
WHY = Keep each authorized Master Tablet application represented in the 3D universe.
WHO = LeeWay Sovereign Ecosystem application under Creator authority.
WHERE = src/ecosystem/worldEngine.ts
WHEN = 2026-11-30
HOW = Derive world definitions and geometry metadata from canonical application records.
LICENSE = No license declaration is present in this repository.
*/

import { AccessLevel, CanonicalTabletApp } from './canonicalApps';

export type WorldArchTheme =
  | 'employment'
  | 'agent-roster'
  | 'agent-skills'
  | 'modelhub'
  | 'office'
  | 'ide'
  | 'foundry'
  | 'marketplace'
  | 'vault'
  | 'diagnostics'
  | 'crm'
  | 'logistics'
  | 'voice'
  | 'vision'
  | 'continuum'
  | 'core';

export interface WorldVisualIdentity {
  theme: WorldArchTheme;
  biomeTitle: string;
  skyTopColor: number;
  skyHorizonColor: number;
  fogColor: number;
  fogDensity: number;
  terrainPrimary: number;
  terrainSecondary: number;
  terrainPeak: number;
  roadColor: number;
  conduitColor: number;
  waterColor: number;
  accentColor: number;
  accentHex: string;
  buildingWall: number;
  buildingRoof: number;
  domeTint: number;
}

export interface WorldBuildingDef {
  id: string;
  name: string;
  role: string;
  description: string;
  operationId: string;
  operationLabel: string;
  x: number;
  z: number;
  footprintW: number;
  footprintD: number;
  height: number;
  walkableInterior?: boolean;
  shape:
    | 'citadel'
    | 'atrium'
    | 'reactor'
    | 'studio'
    | 'pavilion'
    | 'monolith'
    | 'hangar'
    | 'amphitheater'
    | 'exchange'
    | 'tablet-kiosk'
    | 'application-core';
}

export interface WorldDistrictZone {
  id: string;
  name: string;
  purpose: string;
  centerX: number;
  centerZ: number;
}

export interface WorldTerrainConfig {
  mode: 'terraced' | 'canyon' | 'crystalline' | 'basin' | 'atoll' | 'grid-plaza' | 'crater';
  reliefAmplitude: number;
  hasWaterChannels: boolean;
  elevationSeed: number;
}

export interface WorldNavigationBounds {
  playableRadius: number;
  vistaRadius: number;
  minY: number;
  maxY: number;
  minZoomDistance: number;
  maxZoomDistance: number;
}

export interface WorldRecoveryPoint {
  x: number;
  y: number;
  z: number;
  yaw: number;
}

export interface WorldDefinition {
  appId: string;
  worldId: string;
  appDesignation: string;
  worldDesignation: string;
  appVersion: string;
  worldVersion: string;
  authenticLogoPath: string;
  status: 'active' | 'archived';
  accessControl: AccessLevel;
  /** Gateway position on the Motherboard Overview */
  gatewayCoords: { wx: number; wz: number };
  visualIdentity: WorldVisualIdentity;
  serviceBindings: string[];
  connectedWorldIds: string[];
  buildings: WorldBuildingDef[];
  districts: WorldDistrictZone[];
  terrainConfig: WorldTerrainConfig;
  navigationBounds: WorldNavigationBounds;
  entranceLocation: WorldRecoveryPoint;
  recoveryLocationKey: string;
  populationRefs: string[];
  employmentRefs: string[];
  persistentStateKey: string;
  telemetryRef: string;
  virtualTabletGuide: string[];
}

/**
 * Deterministic expandable ring/grid layout on the Motherboard Overview so
 * registering new applications automatically provisions new gateway dome pads.
 */
export function computeGatewayCoordinates(index: number, total: number): { wx: number; wz: number } {
  // Primary 12 curated outer & mid-perimeter positions avoiding Central CPU, GPU, and DDR5 lanes
  const PRESET_SLOTS: Array<[number, number]> = [
    [-21.2, -17.2],
    [-7.6, -18.6],
    [7.6, -18.6],
    [21.2, -17.2],
    [-26.2, 0.0],
    [26.2, 0.0],
    [-21.2, 16.8],
    [-7.6, 18.6],
    [7.6, 18.6],
    [21.2, 16.8],
    [-16.4, -10.8],
    [16.4, 10.8],
  ];
  if (index < PRESET_SLOTS.length) {
    return { wx: PRESET_SLOTS[index][0], wz: PRESET_SLOTS[index][1] };
  }
  const extraIdx = index - PRESET_SLOTS.length;
  const ringAngle = (extraIdx / Math.max(4, total - PRESET_SLOTS.length)) * Math.PI * 2 + 0.35;
  return {
    wx: Number((Math.cos(ringAngle) * 28.5).toFixed(2)),
    wz: Number((Math.sin(ringAngle) * 23.0).toFixed(2)),
  };
}

function resolveThemeForApp(app: CanonicalTabletApp): WorldArchTheme {
  const id = app.appId.toLowerCase();
  if (id.includes('agent-roster')) return 'agent-roster';
  if (id.includes('agent-skills')) return 'agent-skills';
  if (id.includes('employment')) return 'employment';
  if (id.includes('model')) return 'modelhub';
  if (id.includes('office')) return 'office';
  if (id.includes('ide') || id.includes('code')) return 'ide';
  if (id.includes('foundry') || id.includes('creative')) return 'foundry';
  if (id.includes('watch-win-sale') || id.includes('market') || app.isMarketplaceWorld) return 'marketplace';
  if (id.includes('continuum')) return 'continuum';
  if (id.includes('vault')) return 'vault';
  if (id.includes('diagnostic') || id.includes('gpu')) return 'diagnostics';
  if (id.includes('crm') || id.includes('erp')) return 'crm';
  if (id.includes('logistic') || id.includes('map')) return 'logistics';
  if (id.includes('vision')) return 'vision';
  if (id.includes('voice') || id.includes('connect')) return 'voice';
  if (id.includes('core') || id.includes('brain')) return 'core';

  // Deterministic dynamic theme selection for newly provisioned Tablet applications
  const themes: WorldArchTheme[] = ['ide', 'modelhub', 'office', 'foundry', 'vault', 'crm'];
  const hash = id.split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  return themes[hash % themes.length];
}

const THEME_PALETTES: Record<WorldArchTheme, Omit<WorldVisualIdentity, 'theme'>> = {
  'agent-roster': {
    biomeTitle: 'Synthetic Constellation Registry',
    skyTopColor: 0x080d26,
    skyHorizonColor: 0x1e2d55,
    fogColor: 0x111c3b,
    fogDensity: 0.0028,
    terrainPrimary: 0x1e293b,
    terrainSecondary: 0x334155,
    terrainPeak: 0xbae6fd,
    roadColor: 0x111827,
    conduitColor: 0x38bdf8,
    waterColor: 0x818cf8,
    accentColor: 0x38bdf8,
    accentHex: '#38bdf8',
    buildingWall: 0xe0f2fe,
    buildingRoof: 0x1e3a8a,
    domeTint: 0x38bdf8,
  },
  'agent-skills': {
    biomeTitle: 'Simulation Academy Highlands',
    skyTopColor: 0x18120a,
    skyHorizonColor: 0x4a3212,
    fogColor: 0x34240e,
    fogDensity: 0.003,
    terrainPrimary: 0x57534e,
    terrainSecondary: 0x78716c,
    terrainPeak: 0xfef3c7,
    roadColor: 0x292524,
    conduitColor: 0xfbbf24,
    waterColor: 0x38bdf8,
    accentColor: 0xfbbf24,
    accentHex: '#fbbf24',
    buildingWall: 0xf5f5f4,
    buildingRoof: 0x92400e,
    domeTint: 0xfbbf24,
  },
  employment: {
    biomeTitle: 'Workforce Civic Terraces',
    skyTopColor: 0x051f18,
    skyHorizonColor: 0x0d3b2e,
    fogColor: 0x0b3227,
    fogDensity: 0.0036,
    terrainPrimary: 0x115e3b,
    terrainSecondary: 0x187d4f,
    terrainPeak: 0xa7f3d0,
    roadColor: 0x1f2937,
    conduitColor: 0x34d399,
    waterColor: 0x0ea5e9,
    accentColor: 0x34d399,
    accentHex: '#34d399',
    buildingWall: 0xe2e8f0,
    buildingRoof: 0x047857,
    domeTint: 0x34d399,
  },
  modelhub: {
    biomeTitle: 'Cryo-Tensor Alpine Basin',
    skyTopColor: 0x041226,
    skyHorizonColor: 0x0c2d52,
    fogColor: 0x092442,
    fogDensity: 0.0035,
    terrainPrimary: 0x164e63,
    terrainSecondary: 0x0284c7,
    terrainPeak: 0xe0f2fe,
    roadColor: 0x1e293b,
    conduitColor: 0x38bdf8,
    waterColor: 0x22d3ee,
    accentColor: 0x38bdf8,
    accentHex: '#38bdf8',
    buildingWall: 0xdbeafe,
    buildingRoof: 0x0369a1,
    domeTint: 0x38bdf8,
  },
  office: {
    biomeTitle: 'Solar Travertine Business Park',
    skyTopColor: 0x1c1407,
    skyHorizonColor: 0x422d0c,
    fogColor: 0x332209,
    fogDensity: 0.0034,
    terrainPrimary: 0x78552b,
    terrainSecondary: 0xa1743c,
    terrainPeak: 0xfef3c7,
    roadColor: 0x3f3426,
    conduitColor: 0xfbbf24,
    waterColor: 0x06b6d4,
    accentColor: 0xfbbf24,
    accentHex: '#fbbf24',
    buildingWall: 0xfef3c7,
    buildingRoof: 0xb45309,
    domeTint: 0xfbbf24,
  },
  ide: {
    biomeTitle: 'Cobalt Compiler Megastructure',
    skyTopColor: 0x050b1f,
    skyHorizonColor: 0x132454,
    fogColor: 0x0e1b40,
    fogDensity: 0.0036,
    terrainPrimary: 0x172554,
    terrainSecondary: 0x1d4ed8,
    terrainPeak: 0x93c5fd,
    roadColor: 0x0f172a,
    conduitColor: 0x60a5fa,
    waterColor: 0x3b82f6,
    accentColor: 0x60a5fa,
    accentHex: '#60a5fa',
    buildingWall: 0xcbd5e1,
    buildingRoof: 0x1d4ed8,
    domeTint: 0x60a5fa,
  },
  foundry: {
    biomeTitle: 'Volcanic Production Studios',
    skyTopColor: 0x1f0a05,
    skyHorizonColor: 0x4a190c,
    fogColor: 0x3b1309,
    fogDensity: 0.0037,
    terrainPrimary: 0x3f1d14,
    terrainSecondary: 0x7c2d12,
    terrainPeak: 0xfdba74,
    roadColor: 0x1c1917,
    conduitColor: 0xf97316,
    waterColor: 0xef4444,
    accentColor: 0xf97316,
    accentHex: '#f97316',
    buildingWall: 0x44403c,
    buildingRoof: 0xc2410c,
    domeTint: 0xf97316,
  },
  marketplace: {
    biomeTitle: 'Watch-Win-Sale Grand Commerce Promenade',
    skyTopColor: 0x041d24,
    skyHorizonColor: 0x164e3a,
    fogColor: 0x0f3b31,
    fogDensity: 0.0032,
    terrainPrimary: 0x0e5e46,
    terrainSecondary: 0xb45309,
    terrainPeak: 0xfef08a,
    roadColor: 0x1f2937,
    conduitColor: 0xfacc15,
    waterColor: 0x22d3ee,
    accentColor: 0xfacc15,
    accentHex: '#facc15',
    buildingWall: 0xf8fafc,
    buildingRoof: 0xd97706,
    domeTint: 0xfacc15,
  },
  vault: {
    biomeTitle: 'Amethyst Artifact Vault',
    skyTopColor: 0x120624,
    skyHorizonColor: 0x2e1065,
    fogColor: 0x230b4d,
    fogDensity: 0.0036,
    terrainPrimary: 0x3b0764,
    terrainSecondary: 0x6b21a8,
    terrainPeak: 0xf3e8ff,
    roadColor: 0x1e1b4b,
    conduitColor: 0xc084fc,
    waterColor: 0xa855f7,
    accentColor: 0xc084fc,
    accentHex: '#c084fc',
    buildingWall: 0xe9d5ff,
    buildingRoof: 0x7e22ce,
    domeTint: 0xc084fc,
  },
  diagnostics: {
    biomeTitle: 'LeeWay GPU Hardware Proving Ground',
    skyTopColor: 0x041a10,
    skyHorizonColor: 0x0d3d23,
    fogColor: 0x092e1a,
    fogDensity: 0.0035,
    terrainPrimary: 0x064e3b,
    terrainSecondary: 0x15803d,
    terrainPeak: 0x86efac,
    roadColor: 0x18181b,
    conduitColor: 0x4ade80,
    waterColor: 0x10b981,
    accentColor: 0x4ade80,
    accentHex: '#4ade80',
    buildingWall: 0xd4d4d8,
    buildingRoof: 0x16a34a,
    domeTint: 0x4ade80,
  },
  crm: {
    biomeTitle: 'Teal Enterprise Harbor Atoll',
    skyTopColor: 0x03191d,
    skyHorizonColor: 0x0d454d,
    fogColor: 0x09343a,
    fogDensity: 0.0034,
    terrainPrimary: 0x115e59,
    terrainSecondary: 0x0f766e,
    terrainPeak: 0x99f6e4,
    roadColor: 0x1e293b,
    conduitColor: 0x2dd4bf,
    waterColor: 0x14b8a6,
    accentColor: 0x2dd4bf,
    accentHex: '#2dd4bf',
    buildingWall: 0xf0fdfa,
    buildingRoof: 0x0d9488,
    domeTint: 0x2dd4bf,
  },
  logistics: {
    biomeTitle: 'Pelagic Freight & Transit Canyon',
    skyTopColor: 0x041721,
    skyHorizonColor: 0x0c3e52,
    fogColor: 0x092f3e,
    fogDensity: 0.0034,
    terrainPrimary: 0x164e63,
    terrainSecondary: 0x0e7490,
    terrainPeak: 0xa5f3fc,
    roadColor: 0x0f172a,
    conduitColor: 0x06b6d4,
    waterColor: 0x22d3ee,
    accentColor: 0x06b6d4,
    accentHex: '#06b6d4',
    buildingWall: 0xe0f2fe,
    buildingRoof: 0x0891b2,
    domeTint: 0x06b6d4,
  },
  voice: {
    biomeTitle: 'Acoustic Resonance Sphere District',
    skyTopColor: 0x130829,
    skyHorizonColor: 0x3b136b,
    fogColor: 0x2b0e4f,
    fogDensity: 0.0035,
    terrainPrimary: 0x4c1d95,
    terrainSecondary: 0x7c3aed,
    terrainPeak: 0xddd6fe,
    roadColor: 0x1e1b4b,
    conduitColor: 0xa855f7,
    waterColor: 0x22d3ee,
    accentColor: 0xa855f7,
    accentHex: '#a855f7',
    buildingWall: 0xf5f3ff,
    buildingRoof: 0x6d28d9,
    domeTint: 0xa855f7,
  },
  vision: {
    biomeTitle: 'Lightfield Insight Observatory',
    skyTopColor: 0x061527,
    skyHorizonColor: 0x164e63,
    fogColor: 0x0b3049,
    fogDensity: 0.0031,
    terrainPrimary: 0x0c4a6e,
    terrainSecondary: 0x0e7490,
    terrainPeak: 0xe0f2fe,
    roadColor: 0x102a43,
    conduitColor: 0x67e8f9,
    waterColor: 0x38bdf8,
    accentColor: 0x67e8f9,
    accentHex: '#67e8f9',
    buildingWall: 0xe0f2fe,
    buildingRoof: 0x0369a1,
    domeTint: 0x67e8f9,
  },
  continuum: {
    biomeTitle: 'Continuum Lineage Expanse',
    skyTopColor: 0x100b2e,
    skyHorizonColor: 0x312e81,
    fogColor: 0x1e1b4b,
    fogDensity: 0.0028,
    terrainPrimary: 0x312e81,
    terrainSecondary: 0x6d28d9,
    terrainPeak: 0xc4b5fd,
    roadColor: 0x1e1b4b,
    conduitColor: 0xa78bfa,
    waterColor: 0x818cf8,
    accentColor: 0xa78bfa,
    accentHex: '#a78bfa',
    buildingWall: 0xe0e7ff,
    buildingRoof: 0x5b21b6,
    domeTint: 0xa78bfa,
  },
  core: {
    biomeTitle: 'Sovereign Creator Crown Citadel',
    skyTopColor: 0x02121a,
    skyHorizonColor: 0x083448,
    fogColor: 0x062736,
    fogDensity: 0.0032,
    terrainPrimary: 0x064e3b,
    terrainSecondary: 0x0284c7,
    terrainPeak: 0xecfeff,
    roadColor: 0x0f172a,
    conduitColor: 0x22d3ee,
    waterColor: 0x38bdf8,
    accentColor: 0x22d3ee,
    accentHex: '#22d3ee',
    buildingWall: 0xf8fafc,
    buildingRoof: 0x0284c7,
    domeTint: 0x22d3ee,
  },
};

function buildFacilitiesForTheme(
  app: CanonicalTabletApp,
  theme: WorldArchTheme,
): { buildings: WorldBuildingDef[]; districts: WorldDistrictZone[]; terrain: WorldTerrainConfig } {
  const tabletKiosk: WorldBuildingDef = {
    id: `${app.appId}-kiosk`,
    name: `${app.designation} Virtual Tablet Terminal`,
    role: 'Agent Virtual Tablet Guide Kiosk',
    description: `Interactive guide to ${app.name} and its available preview. A live service connection is not implied.`,
    operationId: 'tablet-guide',
    operationLabel: `Open ${app.designation} Tablet Bridge`,
    x: 0,
    z: 18,
    footprintW: 7,
    footprintD: 5,
    height: 6.5,
    walkableInterior: true,
    shape: 'tablet-kiosk',
  };

  if (theme === 'agent-roster') {
    return {
      terrain: { mode: 'crystalline', reliefAmplitude: 5.2, hasWaterChannels: false, elevationSeed: 29 },
      districts: [
        { id: 'roster-constellation', name: 'Identity Constellation', purpose: 'Read-only synthetic Lightform preview', centerX: 0, centerZ: -8 },
        { id: 'roster-ledger', name: 'Sample Identity Gallery', purpose: 'Illustrative identities only; no live workforce data', centerX: -30, centerZ: -12 },
        { id: 'roster-observatory', name: 'Role Observatory', purpose: 'Explore role categories without assigning workers', centerX: 30, centerZ: -12 },
      ],
      buildings: [
        tabletKiosk,
        {
          id: 'roster-constellation-tower',
          name: 'Agent Roster Constellation Tower',
          role: 'Read-only Synthetic Identity Preview',
          description: 'A visual registry landmark; it contains no active worker identities or employment records.',
          operationId: 'tablet-guide',
          operationLabel: 'Open Roster Preview Guide',
          x: 0,
          z: -8,
          footprintW: 18,
          footprintD: 16,
          height: 23,
          walkableInterior: true,
          shape: 'citadel',
        },
        {
          id: 'roster-sample-gallery',
          name: 'Sample Identity Gallery',
          role: 'Illustrative Records',
          description: 'Displays synthetic preview concepts only; no real Lightform identity data is connected.',
          operationId: 'tablet-guide',
          operationLabel: 'Inspect Preview Scope',
          x: -30,
          z: -12,
          footprintW: 13,
          footprintD: 11,
          height: 13,
          shape: 'atrium',
        },
        {
          id: 'roster-role-observatory',
          name: 'Role Observatory',
          role: 'Role Category Preview',
          description: 'A distinct landmark for exploring role categories without assigning workers.',
          operationId: 'tablet-guide',
          operationLabel: 'Explore Role Categories',
          x: 30,
          z: -12,
          footprintW: 13,
          footprintD: 12,
          height: 17,
          shape: 'atrium',
        },
      ],
    };
  }

  if (theme === 'agent-skills') {
    return {
      terrain: { mode: 'terraced', reliefAmplitude: 8.1, hasWaterChannels: false, elevationSeed: 30 },
      districts: [
        { id: 'skills-academy', name: 'Skills Academy Campus', purpose: 'Learning and qualification preview', centerX: 0, centerZ: -8 },
        { id: 'skills-simulation', name: 'Simulation Grounds', purpose: 'Illustrative practice environments', centerX: -30, centerZ: -12 },
        { id: 'skills-library', name: 'Learning Resource Hall', purpose: 'Preview learning paths; no credentials issued', centerX: 30, centerZ: -12 },
      ],
      buildings: [
        tabletKiosk,
        {
          id: 'skills-academy-hall',
          name: 'Agent Skills Academy Hall',
          role: 'Synthetic-Agent Learning Preview',
          description: 'A visual academy landmark; no live course completion or certification service is connected.',
          operationId: 'tablet-guide',
          operationLabel: 'Open Skills Preview Guide',
          x: 0,
          z: -8,
          footprintW: 20,
          footprintD: 16,
          height: 18,
          walkableInterior: true,
          shape: 'atrium',
        },
        {
          id: 'skills-simulation-arena',
          name: 'Simulation Practice Arena',
          role: 'Illustrative Training Ground',
          description: 'Represents simulated practice only; it does not train agents or issue qualifications.',
          operationId: 'tablet-guide',
          operationLabel: 'Inspect Simulation Scope',
          x: -30,
          z: -12,
          footprintW: 15,
          footprintD: 14,
          height: 12,
          shape: 'amphitheater',
        },
        {
          id: 'skills-learning-hall',
          name: 'Learning Resource Hall',
          role: 'Preview Learning Paths',
          description: 'A distinct learning landmark with no active learner or certification data.',
          operationId: 'tablet-guide',
          operationLabel: 'Explore Learning Paths',
          x: 30,
          z: -12,
          footprintW: 14,
          footprintD: 12,
          height: 16,
          shape: 'atrium',
        },
      ],
    };
  }

  if (theme === 'marketplace') {
    return {
      terrain: { mode: 'atoll', reliefAmplitude: 5.5, hasWaterChannels: true, elevationSeed: 6 },
      districts: [
        { id: 'watch-plaza', name: 'WATCH Commercials & Advertising Plaza', purpose: 'Live 3D commercials and product advertisement booths', centerX: 0, centerZ: 0 },
        { id: 'win-terrace', name: 'WIN Rewards Terrace', purpose: 'Authorized member perks & credits', centerX: -32, centerZ: -12 },
        { id: 'sale-exchange', name: 'SALE Checkout Exchange', purpose: 'Official product purchase & license delivery', centerX: 32, centerZ: -12 },
      ],
      buildings: [
        tabletKiosk,
        {
          id: 'market-grand-pavilion',
          name: 'Watch-Win-Sale Grand Marketplace Pavilion',
          role: 'Commercial Showcase & Official LeeWay Product Storefront',
          description:
            'Walk-in commercial pavilion showcasing LeeWay advertisements, branded campaigns, downloadable apps, developer toolkits, and Sovereign Hardware editions ready for instant checkout.',
          operationId: 'open-marketplace',
          operationLabel: 'Browse & Purchase Products',
          x: 0,
          z: -6,
          footprintW: 22,
          footprintD: 18,
          height: 15,
          walkableInterior: true,
          shape: 'pavilion',
        },
        {
          id: 'market-booth-p2p',
          name: 'Global Family Connect Showroom',
          role: 'Product Booth · $29.00',
          description: 'End-to-end encrypted family & organization P2P communication suite. Click to inspect and purchase.',
          operationId: 'open-marketplace',
          operationLabel: 'Buy Global Family Connect',
          x: -28,
          z: -14,
          footprintW: 12,
          footprintD: 10,
          height: 9.5,
          walkableInterior: true,
          shape: 'atrium',
        },
        {
          id: 'market-booth-glyph',
          name: 'Motion-Glyph-LAB Studio Booth',
          role: 'Product Booth · $49.00',
          description: 'Interactive vector segmentation, Lottie & SVG motion export suite. Click to purchase.',
          operationId: 'open-marketplace',
          operationLabel: 'Buy Motion-Glyph-LAB',
          x: 28,
          z: -14,
          footprintW: 12,
          footprintD: 10,
          height: 10.5,
          walkableInterior: true,
          shape: 'studio',
        },
        {
          id: 'market-booth-direct',
          name: 'Direct Connect Portal Kiosk',
          role: 'Product Booth · $39.00',
          description: 'Unified telephony, email & CRM customer communications hub. Click to inspect and purchase.',
          operationId: 'open-marketplace',
          operationLabel: 'Buy Direct Connect Portal',
          x: -28,
          z: 18,
          footprintW: 11,
          footprintD: 10,
          height: 9,
          shape: 'exchange',
        },
        {
          id: 'market-checkout-tower',
          name: 'Sovereign Checkout & Fulfillment Desk',
          role: 'Order Verification & CRM Receipt Sync',
          description: 'Designed to issue verified order receipts and provision purchased app entitlements to your Agent Virtual Tablet; this public preview does not perform those actions.',
          operationId: 'open-marketplace',
          operationLabel: 'Open Cart & Checkout',
          x: 28,
          z: 18,
          footprintW: 11,
          footprintD: 11,
          height: 13,
          shape: 'citadel',
        },
      ],
    };
  }

  if (theme === 'voice') {
    return {
      terrain: { mode: 'basin', reliefAmplitude: 5.2, hasWaterChannels: true, elevationSeed: 15 },
      districts: [
        { id: 'voice-acoustic-core', name: 'Acoustic Sphere Plaza', purpose: 'Voice profiles and spatial sound controls', centerX: 0, centerZ: -8 },
        { id: 'voice-wave-lab', name: 'Waveform Mixing Hall', purpose: 'Audio preview and tuning concepts', centerX: -30, centerZ: -12 },
        { id: 'voice-library', name: 'Voice Library Pavilion', purpose: 'Browse voice profiles and delivery styles', centerX: 30, centerZ: -12 },
      ],
      buildings: [
        tabletKiosk,
        {
          id: 'voice-acoustic-spire',
          name: 'Voice Fabric Acoustic Spire',
          role: 'Spatial Audio & Voice Profile Studio',
          description: 'A dedicated acoustic facility centered on the Voice Fabric sphere, with nearby waveform and voice-library districts.',
          operationId: 'audition-voice',
          operationLabel: 'Open Voice Fabric Preview',
          x: 0,
          z: -8,
          footprintW: 18,
          footprintD: 16,
          height: 22,
          walkableInterior: true,
          shape: 'reactor',
        },
        {
          id: 'voice-wave-lab',
          name: 'Spatial Waveform Mixing Hall',
          role: 'Acoustic Preview District',
          description: 'Represents the waveform and spatial-audio controls available in Voice Fabric.',
          operationId: 'audition-voice',
          operationLabel: 'Explore Voice Controls',
          x: -30,
          z: -12,
          footprintW: 14,
          footprintD: 12,
          height: 13,
          walkableInterior: true,
          shape: 'amphitheater',
        },
        {
          id: 'voice-profile-library',
          name: 'Voice Profile Library Pavilion',
          role: 'Voice Selection & Preview',
          description: 'Represents the published voice library; shared Agent Lee publishing remains owner-authorized.',
          operationId: 'audition-voice',
          operationLabel: 'Browse Voice Profiles',
          x: 30,
          z: -12,
          footprintW: 14,
          footprintD: 12,
          height: 13,
          walkableInterior: true,
          shape: 'atrium',
        },
      ],
    };
  }

  if (theme === 'vision') {
    return {
      terrain: { mode: 'crystalline', reliefAmplitude: 8.2, hasWaterChannels: true, elevationSeed: 16 },
      districts: [
        { id: 'vision-observatory', name: 'Lightfield Observatory', purpose: 'Optical input and visual interpretation', centerX: 0, centerZ: -8 },
        { id: 'vision-prism-gallery', name: 'Prism & Lens Gallery', purpose: 'Light, lenses, and optical controls', centerX: -30, centerZ: -12 },
        { id: 'vision-insight-terrace', name: 'Insight Terrace', purpose: 'Visual review and interpretation concepts', centerX: 30, centerZ: -12 },
      ],
      buildings: [
        tabletKiosk,
        {
          id: 'vision-lightfield-observatory',
          name: 'Agent Lee Lightfield Observatory',
          role: 'Vision & Optical Insight Center',
          description: 'A dedicated Vision facility built around the lightfield lens, with prism and insight districts.',
          operationId: 'run-vision-scan',
          operationLabel: 'Open Vision Preview',
          x: 0,
          z: -8,
          footprintW: 18,
          footprintD: 16,
          height: 23,
          walkableInterior: true,
          shape: 'citadel',
        },
        {
          id: 'vision-prism-gallery',
          name: 'Prism & Lens Gallery',
          role: 'Optical Preview District',
          description: 'A walk-in gallery representing light, lens, and visual inspection controls.',
          operationId: 'inspect-lightfield',
          operationLabel: 'Explore Optical Controls',
          x: -30,
          z: -12,
          footprintW: 14,
          footprintD: 12,
          height: 14,
          walkableInterior: true,
          shape: 'atrium',
        },
        {
          id: 'vision-insight-terrace',
          name: 'Visual Insight Terrace',
          role: 'Interpretation & Review',
          description: 'A separate district for reviewing visual information after the visitor opts into camera use.',
          operationId: 'run-vision-scan',
          operationLabel: 'Open Vision Interface',
          x: 30,
          z: -12,
          footprintW: 14,
          footprintD: 12,
          height: 14,
          walkableInterior: true,
          shape: 'amphitheater',
        },
      ],
    };
  }

  if (theme === 'employment') {
    return {
      terrain: { mode: 'terraced', reliefAmplitude: 6.2, hasWaterChannels: true, elevationSeed: 1 },
      districts: [
        { id: 'emp-hq', name: 'Recruitment Citadel', purpose: 'Onboarding & role authorization', centerX: 0, centerZ: -6 },
        { id: 'emp-academy', name: 'Training Amphitheater', purpose: 'Skill certification & Agent Skills drills', centerX: -30, centerZ: -12 },
        { id: 'emp-dispatch', name: 'Workforce Dispatch Plaza', purpose: 'Cross-world Lightform assignment routing', centerX: 30, centerZ: -12 },
      ],
      buildings: [
        tabletKiosk,
        {
          id: 'emp-hq-building',
          name: 'Recruitment Headquarters',
          role: 'Workforce & Synthetic Identity Command',
          description: 'Central employment hall where synthetic Lightforms receive cross-world missions associated with Agent Virtual Tablet Employment.',
          operationId: 'assign-worker',
          operationLabel: 'Assign Lightform Mission',
          x: 0,
          z: -8,
          footprintW: 18,
          footprintD: 16,
          height: 22,
          walkableInterior: true,
          shape: 'atrium',
        },
        {
          id: 'emp-academy-building',
          name: 'Training Academy Amphitheater',
          role: 'Skill Certification Campus',
          description: 'Open tiered academy validating Agent Skills procedures and computational readiness.',
          operationId: 'assign-worker',
          operationLabel: 'Certify & Dispatch Worker',
          x: -30,
          z: -12,
          footprintW: 16,
          footprintD: 16,
          height: 10,
          shape: 'amphitheater',
        },
        {
          id: 'emp-roster-tower',
          name: 'Agent Roster Registry Tower',
          role: 'Permanent Identity Verification',
          description: 'Maintains continuous employment histories across every world transfer.',
          operationId: 'inspect-roster',
          operationLabel: 'View Lightform Roster',
          x: 30,
          z: -12,
          footprintW: 12,
          footprintD: 12,
          height: 19,
          shape: 'citadel',
        },
        {
          id: 'emp-housing-east',
          name: 'Workforce Briefing Wing',
          role: 'Mission Readiness & Experience Sync',
          description: 'Synchronizes milestones between Workforce Center and Continuum.',
          operationId: 'assign-worker',
          operationLabel: 'Open Assignment Board',
          x: 28,
          z: 22,
          footprintW: 12,
          footprintD: 10,
          height: 11,
          shape: 'pavilion',
        },
      ],
    };
  }

  if (theme === 'modelhub') {
    return {
      terrain: { mode: 'crystalline', reliefAmplitude: 9.5, hasWaterChannels: true, elevationSeed: 2 },
      districts: [
        { id: 'mh-core', name: 'Neural Tensor Plaza', purpose: 'Model registration & LeeWay GPU hosting', centerX: 0, centerZ: -6 },
        { id: 'mh-lab', name: 'Inference Benchmark Labs', purpose: 'Model evaluation & throughput trials', centerX: -32, centerZ: -10 },
        { id: 'mh-weights', name: 'Weights Foundry Ridge', purpose: 'Active model capability tiers', centerX: 32, centerZ: -10 },
      ],
      buildings: [
        tabletKiosk,
        {
          id: 'mh-tensor-spire',
          name: 'Model Hub Tensor Reactor Spire',
          role: 'Primary Intelligence Registry',
          description: 'Houses registered LeeWay intelligence weights executing exclusively on LeeWay GPU hardware.',
          operationId: 'register-model',
          operationLabel: 'Register Intelligence Model',
          x: 0,
          z: -8,
          footprintW: 16,
          footprintD: 16,
          height: 26,
          walkableInterior: true,
          shape: 'reactor',
        },
        {
          id: 'mh-bench-lab',
          name: 'Inference Testing Laboratory',
          role: 'Calibration & Latency Qualification',
          description: 'Benchmarks multimodal voice, vision, and reasoning capabilities before IDE integration.',
          operationId: 'register-model',
          operationLabel: 'Register & Test Model',
          x: -32,
          z: -12,
          footprintW: 14,
          footprintD: 12,
          height: 12,
          shape: 'hangar',
        },
        {
          id: 'mh-compute-bay',
          name: 'LeeWay GPU Compute Wing',
          role: 'Authorized Acceleration Bay',
          description: 'Displays real-time VRAM leases and multi-CPU staging pipelines.',
          operationId: 'register-model',
          operationLabel: 'Inspect Model Registry',
          x: 32,
          z: -12,
          footprintW: 14,
          footprintD: 12,
          height: 14,
          shape: 'monolith',
        },
      ],
    };
  }

  if (theme === 'office') {
    return {
      terrain: { mode: 'grid-plaza', reliefAmplitude: 4.0, hasWaterChannels: true, elevationSeed: 3 },
      districts: [
        { id: 'off-atrium', name: 'Document Atrium', purpose: 'Writer, PDF & Research authoring', centerX: 0, centerZ: -6 },
        { id: 'off-calc', name: 'Calc & Base Tower', purpose: 'Budgets & structured records', centerX: -30, centerZ: -10 },
        { id: 'off-press', name: 'Impress & Draw Gallery', purpose: 'Presentations & diagrams', centerX: 30, centerZ: -10 },
      ],
      buildings: [
        tabletKiosk,
        {
          id: 'off-main-atrium',
          name: 'Executive Document Atrium',
          role: 'Walk-in Office Suites Collaboration Hall',
          description: 'Walk inside the glass colonnade where documents created on the Agent Virtual Tablet render for team review.',
          operationId: 'create-document',
          operationLabel: 'Create Office Document',
          x: 0,
          z: -8,
          footprintW: 20,
          footprintD: 16,
          height: 18,
          walkableInterior: true,
          shape: 'atrium',
        },
        {
          id: 'off-calc-tower',
          name: 'Calc & Base Analytics Tower',
          role: 'Financial & Structured Data Wing',
          description: 'Manages spreadsheets, budgets, and relational Base records synced to Content Vault.',
          operationId: 'create-document',
          operationLabel: 'Draft Calc / Base Sheet',
          x: -30,
          z: -12,
          footprintW: 12,
          footprintD: 12,
          height: 22,
          shape: 'exchange',
        },
        {
          id: 'off-impress-hall',
          name: 'Impress & Research Auditorium',
          role: 'Briefings & Manuscript Publishing',
          description: 'Prepares executive presentations and publishes verified manuscripts to Content Foundry.',
          operationId: 'create-document',
          operationLabel: 'Publish Presentation Brief',
          x: 30,
          z: -12,
          footprintW: 14,
          footprintD: 12,
          height: 14,
          shape: 'amphitheater',
        },
      ],
    };
  }

  if (theme === 'ide') {
    return {
      terrain: { mode: 'crater', reliefAmplitude: 7.5, hasWaterChannels: false, elevationSeed: 4 },
      districts: [
        { id: 'ide-citadel', name: 'Compiler Citadel', purpose: 'LeeCode & software synthesis', centerX: 0, centerZ: -8 },
        { id: 'ide-test', name: 'Automated Test Yard', purpose: 'Verification & sandbox checks', centerX: -32, centerZ: -12 },
        { id: 'ide-gateway', name: 'Terminal Gateway Docks', purpose: 'Deployment & preview staging', centerX: 32, centerZ: -12 },
      ],
      buildings: [
        tabletKiosk,
        {
          id: 'ide-compiler-citadel',
          name: 'LeeCode Compiler Citadel',
          role: 'Core Engineering Command',
          description: 'Primary engineering fortress representing TypeScript and bundle verification associated with Agent Virtual Tablet IDE.',
          operationId: 'run-build',
          operationLabel: 'Run Build & Test Suite',
          x: 0,
          z: -8,
          footprintW: 18,
          footprintD: 16,
          height: 25,
          walkableInterior: true,
          shape: 'citadel',
        },
        {
          id: 'ide-test-hangar',
          name: 'Terminal Gateway & QA Hangar',
          role: 'Execution & Preview Verification',
          description: 'Isolated testing hangar executing continuous integration probes on ecosystem projects.',
          operationId: 'run-build',
          operationLabel: 'Execute QA Test Run',
          x: -32,
          z: -12,
          footprintW: 15,
          footprintD: 12,
          height: 11,
          walkableInterior: true,
          shape: 'hangar',
        },
        {
          id: 'ide-preview-spire',
          name: 'Live Preview Relay Tower',
          role: 'Release Staging Facility',
          description: 'Bridges verified builds from IDE to Content Vault and Marketplace distribution.',
          operationId: 'run-build',
          operationLabel: 'Inspect Build Telemetry',
          x: 32,
          z: -12,
          footprintW: 12,
          footprintD: 12,
          height: 19,
          shape: 'reactor',
        },
      ],
    };
  }

  if (theme === 'foundry') {
    return {
      terrain: { mode: 'canyon', reliefAmplitude: 8.5, hasWaterChannels: true, elevationSeed: 5 },
      districts: [
        { id: 'fnd-stage', name: 'Soundstage Complex', purpose: 'Video & commercial synthesis', centerX: 0, centerZ: -8 },
        { id: 'fnd-glyph', name: 'Motion-Glyph Foundry', purpose: 'Layered vector & UI motion production', centerX: -30, centerZ: -10 },
      ],
      buildings: [
        tabletKiosk,
        {
          id: 'fnd-soundstage',
          name: 'Content Foundry Soundstage Alpha',
          role: 'Walk-in Production Studio',
          description: 'Produces commercials, showcase media, and interactive creative releases exported to Watch-Win-Sale.',
          operationId: 'render-media',
          operationLabel: 'Produce Studio Release',
          x: 0,
          z: -8,
          footprintW: 20,
          footprintD: 15,
          height: 14,
          walkableInterior: true,
          shape: 'studio',
        },
        {
          id: 'fnd-glyph-lab',
          name: 'Motion-Glyph Asset Forge',
          role: 'Layered SVG & Motion Export',
          description: 'Segments visual artwork into animated buttons, logos, and banners for Tablet applications.',
          operationId: 'render-media',
          operationLabel: 'Synthesize Motion Asset',
          x: -30,
          z: -12,
          footprintW: 14,
          footprintD: 12,
          height: 12,
          shape: 'pavilion',
        },
        {
          id: 'fnd-broadcast-tower',
          name: 'Commercial Broadcast Spire',
          role: 'Watch-Win-Sale Pipeline Relay',
          description: 'Streams approved promotional reels directly into the Watch-Win-Sale Marketplace.',
          operationId: 'render-media',
          operationLabel: 'Publish to Marketplace',
          x: 30,
          z: -12,
          footprintW: 12,
          footprintD: 12,
          height: 22,
          shape: 'citadel',
        },
      ],
    };
  }

  if (theme === 'vault') {
    return {
      terrain: { mode: 'basin', reliefAmplitude: 7.0, hasWaterChannels: true, elevationSeed: 7 },
      districts: [
        { id: 'vlt-archive', name: 'Content Vault Preview Ring', purpose: 'Browser-local artifact metadata preview', centerX: 0, centerZ: -8 },
      ],
      buildings: [
        tabletKiosk,
        {
          id: 'vlt-sanctum',
          name: 'Grand Continuum Vault Sanctum',
          role: 'Metadata-Only Archive Preview',
          description: 'Visual archive preview; it stores only browser-local metadata and does not preserve files or compute integrity hashes.',
          operationId: 'create-local-demo-record',
          operationLabel: 'Create Local Demo Record',
          x: 0,
          z: -8,
          footprintW: 18,
          footprintD: 18,
          height: 24,
          walkableInterior: true,
          shape: 'monolith',
        },
        {
          id: 'vlt-west-obelisk',
          name: 'Provenance Obelisk West',
          role: 'Archive Metadata Preview',
          description: 'Illustrates artifact lineage; no files are read and no checksum or cryptographic audit is performed.',
          operationId: 'create-local-demo-record',
          operationLabel: 'Inspect Preview Scope',
          x: -28,
          z: -12,
          footprintW: 10,
          footprintD: 10,
          height: 20,
          shape: 'monolith',
        },
        {
          id: 'vlt-east-obelisk',
          name: 'Cold Storage Wing East',
          role: 'Browser-Local Record Preview',
          description: 'Shows sample retention concepts only; no immutable backup, File Manager, or Continuum synchronization is connected.',
          operationId: 'create-local-demo-record',
          operationLabel: 'Browse Preview Records',
          x: 28,
          z: -12,
          footprintW: 12,
          footprintD: 12,
          height: 16,
          shape: 'atrium',
        },
      ],
    };
  }

  if (theme === 'continuum') {
    return {
      terrain: { mode: 'basin', reliefAmplitude: 6.8, hasWaterChannels: true, elevationSeed: 17 },
      districts: [
        { id: 'continuum-sphere', name: 'Continuum Sphere Plaza', purpose: 'Context, lineage, and continuity', centerX: 0, centerZ: -8 },
        { id: 'continuum-lineage', name: 'Lineage Walk', purpose: 'Follow the history of authorized work', centerX: -30, centerZ: -12 },
        { id: 'continuum-evidence', name: 'Evidence Archive', purpose: 'Inspect provenance and connected artifacts', centerX: 30, centerZ: -12 },
      ],
      buildings: [
        tabletKiosk,
        {
          id: 'continuum-sphere-sanctum',
          name: 'Continuum Sphere Sanctum',
          role: 'Context & Lineage Experience',
          description: 'A dedicated Continuum facility centered on the 3D sphere, with lineage and evidence districts.',
          operationId: 'preserve-context',
          operationLabel: 'Open Continuum Sphere',
          x: 0,
          z: -8,
          footprintW: 18,
          footprintD: 18,
          height: 24,
          walkableInterior: true,
          shape: 'monolith',
        },
        {
          id: 'continuum-lineage-hall',
          name: 'Continuum Lineage Hall',
          role: 'Experience History',
          description: 'Represents the sequence and provenance of authorized work over time.',
          operationId: 'inspect-lineage',
          operationLabel: 'Explore Lineage',
          x: -30,
          z: -12,
          footprintW: 14,
          footprintD: 12,
          height: 14,
          walkableInterior: true,
          shape: 'atrium',
        },
        {
          id: 'continuum-evidence-archive',
          name: 'Continuum Evidence Archive',
          role: 'Grounded Sources & Preservation',
          description: 'A distinct archive district paired with Content Vault; no remote storage is implied by this preview.',
          operationId: 'inspect-lineage',
          operationLabel: 'Inspect Continuity Evidence',
          x: 30,
          z: -12,
          footprintW: 14,
          footprintD: 12,
          height: 16,
          walkableInterior: true,
          shape: 'monolith',
        },
      ],
    };
  }

  if (theme === 'diagnostics') {
    return {
      terrain: { mode: 'grid-plaza', reliefAmplitude: 5.0, hasWaterChannels: false, elevationSeed: 8 },
      districts: [
        { id: 'diag-gpu', name: 'LeeWay GPU Reactor', purpose: 'Exclusive GPU authority & thermal telemetry', centerX: 0, centerZ: -8 },
      ],
      buildings: [
        tabletKiosk,
        {
          id: 'diag-gpu-reactor',
          name: 'LeeWay GPU Reactor & Telemetry Hub',
          role: 'Exclusive GPU Execution Monitor',
          description: 'Live 3D diagnostic facility displaying LeeWay GPU utilization, multi-CPU channels, and device alerts shared with the Tablet.',
          operationId: 'log-diagnostic',
          operationLabel: 'Log Diagnostic / GPU Probe',
          x: 0,
          z: -8,
          footprintW: 20,
          footprintD: 16,
          height: 18,
          walkableInterior: true,
          shape: 'reactor',
        },
        {
          id: 'diag-bridge-bay',
          name: 'Device Bridge Enrollment Bay',
          role: 'Hardware Node Qualification',
          description: 'Connects authorized host hardware nodes and monitors PCIe bridge staging.',
          operationId: 'log-diagnostic',
          operationLabel: 'Inspect Device Bridge',
          x: -30,
          z: -12,
          footprintW: 14,
          footprintD: 12,
          height: 11,
          shape: 'hangar',
        },
        {
          id: 'diag-cooling-array',
          name: 'Thermal Cooling & VRAM Vault',
          role: 'Memory Buffer Lease Telemetry',
          description: 'Tracks VRAM allocations and prevents thermal bottlenecks during heavy 3D world rendering.',
          operationId: 'log-diagnostic',
          operationLabel: 'Run Memory Audit',
          x: 30,
          z: -12,
          footprintW: 12,
          footprintD: 12,
          height: 16,
          shape: 'citadel',
        },
      ],
    };
  }

  if (theme === 'core') {
    return {
      terrain: { mode: 'crystalline', reliefAmplitude: 7.5, hasWaterChannels: true, elevationSeed: 12 },
      districts: [
        { id: 'core-sanctuary', name: 'Creator Sovereign Sanctuary', purpose: 'Ecosystem provisioning & governance', centerX: 0, centerZ: -8 },
      ],
      buildings: [
        tabletKiosk,
        {
          id: 'core-citadel',
          name: 'Sovereign Creator Command Citadel',
          role: 'Creator-Only Enterprise HQ',
          description: 'Authorized exclusively for Creator sessions. Houses Digital Brain, Universal App Provisioning Forge, and Identity Continuity Ledger.',
          operationId: 'provision-app',
          operationLabel: 'Provision / Govern Apps',
          x: 0,
          z: -8,
          footprintW: 20,
          footprintD: 20,
          height: 28,
          walkableInterior: true,
          shape: 'citadel',
        },
        {
          id: 'core-brain-observatory',
          name: 'Digital Brain & Blackboard Hall',
          role: 'Context & Mission Synthesis',
          description: 'Organizes persistent ecosystem goals and multi-world cognitive workflows.',
          operationId: 'provision-app',
          operationLabel: 'Open Governance Forge',
          x: -30,
          z: -12,
          footprintW: 14,
          footprintD: 14,
          height: 16,
          shape: 'atrium',
        },
      ],
    };
  }

  // Remaining authentic Tablet app worlds (CRM & ERP, Logistics, or newly registered apps)
  return {
    terrain: {
      mode: theme === 'logistics' ? 'canyon' : 'terraced',
      reliefAmplitude: 6.0,
      hasWaterChannels: true,
      elevationSeed: app.tabletIndex + 3,
    },
    districts: [
      { id: `${app.appId}-hub`, name: `${app.designation} Central Hub`, purpose: app.purpose, centerX: 0, centerZ: -8 },
    ],
    buildings: [
      tabletKiosk,
      {
        id: `${app.appId}-primary`,
        name: `${app.name} Operations Center`,
        role: `${app.category} Command Facility`,
        description: app.purpose,
        operationId: app.supportedOperations[0] ?? 'tablet-guide',
        operationLabel: `Operate ${app.designation}`,
        x: 0,
        z: -8,
        footprintW: 18,
        footprintD: 15,
        height: 18,
        walkableInterior: true,
        shape: theme === 'logistics' ? 'hangar' : 'exchange',
      },
      {
        id: `${app.appId}-wing`,
        name: `${app.designation} Partner Relay`,
        role: 'Inter-World Ecosystem Interface',
        description: `Connects ${app.name} directly to linked applications (${app.connections.join(', ') || 'Core'}).`,
        operationId: app.supportedOperations[0] ?? 'tablet-guide',
        operationLabel: 'Inspect Connected Services',
        x: -28,
        z: -10,
        footprintW: 13,
        footprintD: 11,
        height: 12,
        shape: 'pavilion',
      },
    ],
  };
}

/**
 * Dynamically generates and reconciles a WorldDefinition from a canonical
 * Master Tablet application record. Never hardcodes a static planet list.
 */
export function reconcileWorldFromApp(
  app: CanonicalTabletApp,
  index: number,
  total: number,
  options: {
    status?: 'active' | 'archived';
    worldVersion?: string;
    populationRefs?: string[];
    employmentRefs?: string[];
  } = {},
): WorldDefinition {
  const theme = resolveThemeForApp(app);
  const palette = THEME_PALETTES[theme];
  const { buildings, districts, terrain } = buildFacilitiesForTheme(app, theme);
  const worldId = `world-${app.appId}`;
  const gatewayCoords = computeGatewayCoordinates(index, total);
  const applicationCore: WorldBuildingDef = {
    id: `${app.appId}-application-core`,
    name: `${app.name} 3D Application Core`,
    role: `${app.category} Application Landmark`,
    description: `The central 3D representation of ${app.name}. Select it to open the matching application preview and controls.`,
    operationId: app.supportedOperations[0] ?? 'tablet-guide',
    operationLabel: `Open ${app.designation} Controls`,
    x: 0,
    z: 0,
    footprintW: 16,
    footprintD: 16,
    height: 15,
    walkableInterior: true,
    shape: 'application-core',
  };

  return {
    appId: app.appId,
    worldId,
    appDesignation: app.name,
    worldDesignation: `${app.designation} World`,
    appVersion: app.version,
    worldVersion: options.worldVersion ?? `W-${app.version}`,
    authenticLogoPath: app.iconPath,
    status: options.status ?? 'active',
    accessControl: app.accessLevel,
    gatewayCoords,
    visualIdentity: {
      theme,
      ...palette,
    },
    serviceBindings: app.serviceBindings,
    connectedWorldIds: app.connections.map((cid) => `world-${cid}`),
    buildings: [applicationCore, ...buildings],
    districts,
    terrainConfig: terrain,
    navigationBounds: {
      playableRadius: 118,
      vistaRadius: 175,
      minY: 1.4,
      maxY: 64,
      minZoomDistance: 3.5,
      maxZoomDistance: 90,
    },
    entranceLocation: { x: 0, y: 2.2, z: 36, yaw: 0 },
    recoveryLocationKey: `recovery:${worldId}`,
    populationRefs: options.populationRefs ?? [],
    employmentRefs: options.employmentRefs ?? [],
    persistentStateKey: `state:${worldId}`,
    telemetryRef: `telemetry:leeway-gpu:${app.appId}`,
    virtualTabletGuide: app.virtualTabletGuide,
  };
}

/**
 * Reconciles the complete active + archived world inventory directly from the
 * canonical application list.
 */
export function reconcileAllWorlds(
  apps: Array<
    CanonicalTabletApp & {
      status?: 'active' | 'archived';
      worldVersion?: string;
    }
  >,
  populationByWorld: Map<string, string[]> = new Map(),
): WorldDefinition[] {
  return apps.map((app, idx) =>
    reconcileWorldFromApp(app, idx, apps.length, {
      status: app.status ?? 'active',
      worldVersion: app.worldVersion,
      populationRefs: populationByWorld.get(`world-${app.appId}`) ?? [],
    }),
  );
}
