export type LightformClass = 'Overseer' | 'Specialist' | 'Courier' | 'Architect' | 'Arbiter';

export type CoreGeometryKind = 'octahedron' | 'icosahedron' | 'dodecahedron' | 'prism' | 'stellated';

export interface LightformVisualDNA {
  primaryColor: string;
  secondaryColor: string;
  coreGeometry: CoreGeometryKind;
  orbitalRings: number;
  particleDensity: number;
  harmonicHz: number;
  wingSpan: number;
}

export interface AssignmentRecord {
  worldId: string;
  worldName: string;
  roleTitle: string;
  assignedAt: string;
  assignedBy: string;
}

export interface SyntheticLightform {
  /** Permanent globally unique synthetic identity across all transfers & upgrades */
  lightformId: string;
  numericSeed: number;
  designation: string;
  entityClass: LightformClass;
  roleTitle: string;
  specialization: string;
  verifiedCapabilities: string[];
  originWorldId: string;
  originWorldName: string;
  currentWorldId: string;
  currentWorldName: string;
  /** Where they stand on the Motherboard overview vs inside their active World */
  boardCoords: [number, number];
  worldCoords: [number, number];
  greeting: string;
  licenseNumber: string;
  classTier: string;
  issueDate: string;
  expiration: string;
  clearanceCode: string;
  visualDna: LightformVisualDNA;
  assignmentHistory: AssignmentRecord[];
}

export const INITIAL_LIGHTFORMS: SyntheticLightform[] = [
  {
    lightformId: 'LW-LF-0001-APEX',
    numericSeed: 101,
    designation: 'Agent Lee · Prime Lattice',
    entityClass: 'Overseer',
    roleTitle: 'Supreme System Coordinator',
    specialization: '6-Discipline Sovereign Orchestration',
    verifiedCapabilities: ['RUNTIME-COORD', 'CREATOR-LINK', 'ETHICS-GATE', 'MULTI-WORLD'],
    originWorldId: 'world-leeway-core',
    originWorldName: 'LeeWay Core HQ',
    currentWorldId: 'world-leeway-core',
    currentWorldName: 'LeeWay Core HQ',
    boardCoords: [-4.8, 5.6],
    worldCoords: [4.5, 8.5],
    greeting:
      'Peace. Agent Lee on the frequency. Read the map, follow the evidence: this build can guide your route, but it does not run remote operations for you.',
    licenseNumber: 'LF-804921-X4',
    classTier: 'S-01 · SOVEREIGN',
    issueDate: '2026-01-14',
    expiration: 'PERPETUAL',
    clearanceCode: 'LW-00-CORE',
    visualDna: {
      primaryColor: '#22d3ee',
      secondaryColor: '#34d399',
      coreGeometry: 'stellated',
      orbitalRings: 3,
      particleDensity: 18,
      harmonicHz: 432,
      wingSpan: 1.25,
    },
    assignmentHistory: [
      {
        worldId: 'world-leeway-core',
        worldName: 'LeeWay Core HQ',
        roleTitle: 'Supreme System Coordinator',
        assignedAt: '2026-01-14T09:00:00Z',
        assignedBy: 'CREATOR-AUTHORITY',
      },
    ],
  },
  {
    lightformId: 'LW-LF-0002-EMPL',
    numericSeed: 102,
    designation: 'Astra-V7 · Workforce Matrix',
    entityClass: 'Overseer',
    roleTitle: 'Workforce Recruitment & Training Arbiter',
    specialization: 'Role Qualification & Cross-World Dispatch',
    verifiedCapabilities: ['ROSTER-SYNC', 'SKILL-AUDIT', 'DISPATCH-AUTH'],
    originWorldId: 'world-digital-employment-center',
    originWorldName: 'Employment World',
    currentWorldId: 'world-digital-employment-center',
    currentWorldName: 'Employment World',
    boardCoords: [5.4, 5.2],
    worldCoords: [8.0, 10.0],
    greeting:
      'Astra-V7 here. Choose a Lightform, name the mission, pick a destination; this browser keeps a demo assignment, not a verified hire.',
    licenseNumber: 'LF-441092-E2',
    classTier: 'A-01 · WORKFORCE',
    issueDate: '2026-02-03',
    expiration: 'PERPETUAL',
    clearanceCode: 'LW-01-EMPL',
    visualDna: {
      primaryColor: '#34d399',
      secondaryColor: '#a7f3d0',
      coreGeometry: 'octahedron',
      orbitalRings: 2,
      particleDensity: 14,
      harmonicHz: 528,
      wingSpan: 1.05,
    },
    assignmentHistory: [
      {
        worldId: 'world-digital-employment-center',
        worldName: 'Employment World',
        roleTitle: 'Workforce Recruitment & Training Arbiter',
        assignedAt: '2026-02-03T10:00:00Z',
        assignedBy: 'CREATOR-AUTHORITY',
      },
    ],
  },
  {
    lightformId: 'LW-LF-0003-MODL',
    numericSeed: 103,
    designation: 'Tensor-9 · Resonance Core',
    entityClass: 'Architect',
    roleTitle: 'Neural Weight & Compute Lead',
    specialization: 'LeeWay GPU Kernel Synthesis',
    verifiedCapabilities: ['LEEWAY-GPU', 'MODEL-REG', 'INFERENCE-OPT'],
    originWorldId: 'world-model-hub',
    originWorldName: 'Model Hub World',
    currentWorldId: 'world-model-hub',
    currentWorldName: 'Model Hub World',
    boardCoords: [-5.6, -5.8],
    worldCoords: [-9.0, 9.5],
    greeting:
      'Tensor-9, model registry architect. Give a model a name and capability label; that records a local demo entry. No weights load, and no inference runs here.',
    licenseNumber: 'LF-773104-M3',
    classTier: 'A-03 · ARCHITECT',
    issueDate: '2026-02-19',
    expiration: 'PERPETUAL',
    clearanceCode: 'LW-02-MODL',
    visualDna: {
      primaryColor: '#38bdf8',
      secondaryColor: '#bae6fd',
      coreGeometry: 'icosahedron',
      orbitalRings: 3,
      particleDensity: 16,
      harmonicHz: 639,
      wingSpan: 1.15,
    },
    assignmentHistory: [
      {
        worldId: 'world-model-hub',
        worldName: 'Model Hub World',
        roleTitle: 'Neural Weight & Compute Lead',
        assignedAt: '2026-02-19T12:00:00Z',
        assignedBy: 'CREATOR-AUTHORITY',
      },
    ],
  },
  {
    lightformId: 'LW-LF-0004-OFFC',
    numericSeed: 104,
    designation: 'Scribe-Helix · Atrium Node',
    entityClass: 'Specialist',
    roleTitle: 'Document Synthesis & Atrium Guide',
    specialization: 'Manuscript, Calc & Research Structuring',
    verifiedCapabilities: ['WRITER-SYNC', 'VAULT-ARCHIVE', 'PDF-INDEX'],
    originWorldId: 'world-office-suites',
    originWorldName: 'Office Suite World',
    currentWorldId: 'world-office-suites',
    currentWorldName: 'Office Suite World',
    boardCoords: [6.2, -5.4],
    worldCoords: [10.5, -8.5],
    greeting:
      'Scribe-Helix at the document desk. Name the draft and choose its type; this preview records an entry and sample vault item locally. No remote archive is implied.',
    licenseNumber: 'LF-618305-O4',
    classTier: 'B-01 · OFFICE',
    issueDate: '2026-03-04',
    expiration: 'PERPETUAL',
    clearanceCode: 'LW-03-OFFC',
    visualDna: {
      primaryColor: '#fbbf24',
      secondaryColor: '#fef3c7',
      coreGeometry: 'prism',
      orbitalRings: 2,
      particleDensity: 12,
      harmonicHz: 492,
      wingSpan: 0.95,
    },
    assignmentHistory: [
      {
        worldId: 'world-office-suites',
        worldName: 'Office Suite World',
        roleTitle: 'Document Synthesis & Atrium Guide',
        assignedAt: '2026-03-04T08:30:00Z',
        assignedBy: 'CREATOR-AUTHORITY',
      },
    ],
  },
  {
    lightformId: 'LW-LF-0005-IDEC',
    numericSeed: 105,
    designation: 'Kael-Delta · Compiler Prism',
    entityClass: 'Architect',
    roleTitle: 'Engineering Lab & CI Strategist',
    specialization: 'LeeCode Build Pipelines & Verification',
    verifiedCapabilities: ['LEECODE-CI', 'TERMINAL-GW', 'GPU-SHADER'],
    originWorldId: 'world-leeway-ide',
    originWorldName: 'IDE World',
    currentWorldId: 'world-leeway-ide',
    currentWorldName: 'IDE World',
    boardCoords: [12.5, -4.4],
    worldCoords: [-11.5, -7.5],
    greeting:
      'Kael-Delta, engineering strategist. Set a project label and run the preview check. The result is simulated; no source is compiled or deployed.',
    licenseNumber: 'LF-305742-I5',
    classTier: 'S-02 · ENGINEER',
    issueDate: '2026-03-11',
    expiration: 'PERPETUAL',
    clearanceCode: 'LW-04-IDEC',
    visualDna: {
      primaryColor: '#60a5fa',
      secondaryColor: '#dbeafe',
      coreGeometry: 'dodecahedron',
      orbitalRings: 3,
      particleDensity: 16,
      harmonicHz: 741,
      wingSpan: 1.1,
    },
    assignmentHistory: [
      {
        worldId: 'world-leeway-ide',
        worldName: 'IDE World',
        roleTitle: 'Engineering Lab & CI Strategist',
        assignedAt: '2026-03-11T14:20:00Z',
        assignedBy: 'CREATOR-AUTHORITY',
      },
    ],
  },
  {
    lightformId: 'LW-LF-0006-MRKT',
    numericSeed: 106,
    designation: 'Mercator-Lux · Bazaar Beacon',
    entityClass: 'Courier',
    roleTitle: 'Marketplace Pavilion Host',
    specialization: 'Watch-Win-Sale Storefront & Order Fulfillment',
    verifiedCapabilities: ['STOREFRONT-POS', 'LICENSE-MINT', 'CRM-BRIDGE'],
    originWorldId: 'world-watch-win-sale',
    originWorldName: 'Watch-Win-Sale Marketplace',
    currentWorldId: 'world-watch-win-sale',
    currentWorldName: 'Watch-Win-Sale Marketplace',
    boardCoords: [-12.5, 4.4],
    worldCoords: [0, 12.0],
    greeting:
      'Mercator-Lux at the marketplace. Browse the sample catalog and add to the demo cart; no charge, ad placement, or license delivery follows.',
    licenseNumber: 'LF-912044-W6',
    classTier: 'C-01 · COMMERCE',
    issueDate: '2026-03-18',
    expiration: 'PERPETUAL',
    clearanceCode: 'LW-05-MRKT',
    visualDna: {
      primaryColor: '#facc15',
      secondaryColor: '#34d399',
      coreGeometry: 'octahedron',
      orbitalRings: 2,
      particleDensity: 15,
      harmonicHz: 584,
      wingSpan: 1.05,
    },
    assignmentHistory: [
      {
        worldId: 'world-watch-win-sale',
        worldName: 'Watch-Win-Sale Marketplace',
        roleTitle: 'Marketplace Pavilion Host',
        assignedAt: '2026-03-18T11:00:00Z',
        assignedBy: 'CREATOR-AUTHORITY',
      },
    ],
  },
  {
    lightformId: 'LW-LF-0007-FNDR',
    numericSeed: 107,
    designation: 'Chroma-V · Studio Lumina',
    entityClass: 'Specialist',
    roleTitle: 'Creative Studio & Broadcast Producer',
    specialization: 'Motion-Glyph Asset & Commercial Synthesis',
    verifiedCapabilities: ['CREATIVE-STUDIO', 'COMMERCIALS', 'GLYPH-SEG'],
    originWorldId: 'world-content-foundry',
    originWorldName: 'Content Foundry World',
    currentWorldId: 'world-content-foundry',
    currentWorldName: 'Content Foundry World',
    boardCoords: [12.5, 4.8],
    worldCoords: [11.0, 6.5],
    greeting:
      'Chroma-V at the studio. Name a commercial and log a production note; this is not a rendered spot or a published campaign.',
    licenseNumber: 'LF-519284-F7',
    classTier: 'B-02 · STUDIO',
    issueDate: '2026-04-02',
    expiration: 'PERPETUAL',
    clearanceCode: 'LW-06-FNDR',
    visualDna: {
      primaryColor: '#f97316',
      secondaryColor: '#fed7aa',
      coreGeometry: 'stellated',
      orbitalRings: 2,
      particleDensity: 14,
      harmonicHz: 612,
      wingSpan: 1.08,
    },
    assignmentHistory: [
      {
        worldId: 'world-content-foundry',
        worldName: 'Content Foundry World',
        roleTitle: 'Creative Studio & Broadcast Producer',
        assignedAt: '2026-04-02T15:00:00Z',
        assignedBy: 'CREATOR-AUTHORITY',
      },
    ],
  },
  {
    lightformId: 'LW-LF-0008-VALT',
    numericSeed: 108,
    designation: 'Continuum-IX · Vault Sentinel',
    entityClass: 'Arbiter',
    roleTitle: 'Vault Preview Guide',
    specialization: 'Browser-Local Artifact Metadata Walkthrough',
    verifiedCapabilities: [],
    originWorldId: 'world-content-vault',
    originWorldName: 'Content Vault World',
    currentWorldId: 'world-content-vault',
    currentWorldName: 'Content Vault World',
    boardCoords: [-12.5, -4.4],
    worldCoords: [-8.5, 11.0],
    greeting:
      'Continuum-IX on archive detail. A seal creates a local demo record; without file bytes no integrity hash is computed, and no remote vault is connected.',
    licenseNumber: 'LF-149820-V8',
    classTier: 'S-03 · ARCHIVE',
    issueDate: '2026-04-10',
    expiration: 'PERPETUAL',
    clearanceCode: 'LW-07-VALT',
    visualDna: {
      primaryColor: '#c084fc',
      secondaryColor: '#f3e8ff',
      coreGeometry: 'dodecahedron',
      orbitalRings: 3,
      particleDensity: 16,
      harmonicHz: 396,
      wingSpan: 1.15,
    },
    assignmentHistory: [
      {
        worldId: 'world-content-vault',
        worldName: 'Content Vault World',
        roleTitle: 'Vault Preview Guide',
        assignedAt: '2026-04-10T09:45:00Z',
        assignedBy: 'CREATOR-AUTHORITY',
      },
    ],
  },
  {
    lightformId: 'LW-LF-0009-DIAG',
    numericSeed: 109,
    designation: 'Pulse-Zero · Thermal Observer',
    entityClass: 'Arbiter',
    roleTitle: 'LeeWay GPU & Hardware Telemetry Guard',
    specialization: 'Real-Time Device Diagnostics & Bridge Health',
    verifiedCapabilities: ['THERMAL-PROBE', 'GPU-TELEMETRY', 'VRAM-AUDIT'],
    originWorldId: 'world-device-diagnostics',
    originWorldName: 'Diagnostics World',
    currentWorldId: 'world-device-diagnostics',
    currentWorldName: 'Diagnostics World',
    boardCoords: [0.0, 12.2],
    worldCoords: [7.5, -10.0],
    greeting:
      'Pulse-Zero, diagnostics observer. Enter a note and save it as a demo observation. No device sensor, GPU, or Bridge data is being read.',
    licenseNumber: 'LF-667431-D9',
    classTier: 'A-05 · DIAGNOSTICS',
    issueDate: '2026-04-18',
    expiration: 'PERPETUAL',
    clearanceCode: 'LW-08-DIAG',
    visualDna: {
      primaryColor: '#4ade80',
      secondaryColor: '#bbf7d0',
      coreGeometry: 'icosahedron',
      orbitalRings: 2,
      particleDensity: 15,
      harmonicHz: 480,
      wingSpan: 1.0,
    },
    assignmentHistory: [
      {
        worldId: 'world-device-diagnostics',
        worldName: 'Diagnostics World',
        roleTitle: 'LeeWay GPU & Hardware Telemetry Guard',
        assignedAt: '2026-04-18T11:15:00Z',
        assignedBy: 'CREATOR-AUTHORITY',
      },
    ],
  },
  {
    lightformId: 'LW-LF-0010-CRME',
    numericSeed: 110,
    designation: 'Nexus-Ledger · Commerce Echo',
    entityClass: 'Specialist',
    roleTitle: 'Enterprise & Customer Flow Synthesizer',
    specialization: 'CRM Pipelines & ERP Resource Balancing',
    verifiedCapabilities: ['CRM-ORDERS', 'ERP-BALANCE', 'LOGISTICS-SYNC'],
    originWorldId: 'world-crm-erp',
    originWorldName: 'CRM & ERP World',
    currentWorldId: 'world-crm-erp',
    currentWorldName: 'CRM & ERP World',
    boardCoords: [-8.5, 13.5],
    worldCoords: [-9.5, -9.5],
    greeting:
      'Nexus-Ledger, commerce systems analyst. These counts are local demo records; the wider CRM and ERP services are not connected. A ledger label is not a live pipeline.',
    licenseNumber: 'LF-284610-R0',
    classTier: 'B-03 · ENTERPRISE',
    issueDate: '2026-04-26',
    expiration: 'PERPETUAL',
    clearanceCode: 'LW-09-CRME',
    visualDna: {
      primaryColor: '#2dd4bf',
      secondaryColor: '#99f6e4',
      coreGeometry: 'prism',
      orbitalRings: 2,
      particleDensity: 13,
      harmonicHz: 512,
      wingSpan: 0.98,
    },
    assignmentHistory: [
      {
        worldId: 'world-crm-erp',
        worldName: 'CRM & ERP World',
        roleTitle: 'Enterprise & Customer Flow Synthesizer',
        assignedAt: '2026-04-26T16:10:00Z',
        assignedBy: 'CREATOR-AUTHORITY',
      },
    ],
  },
  {
    lightformId: 'LW-LF-0011-LOGS',
    numericSeed: 111,
    designation: 'Vector-6 · Freight Weaver',
    entityClass: 'Courier',
    roleTitle: 'Inter-World Conduit Navigator',
    specialization: 'Autonomous Expressways & Corridor Routing',
    verifiedCapabilities: ['CONVOY-ROUTE', 'MAPS-SYNC', 'BRIDGE-TRANSIT'],
    originWorldId: 'world-leeway-logistics',
    originWorldName: 'Logistics World',
    currentWorldId: 'world-leeway-logistics',
    currentWorldName: 'Logistics World',
    boardCoords: [8.5, 13.5],
    worldCoords: [11.5, 0.5],
    greeting:
      'Vector-6, route planner. The map shows a logistics world; no freight dispatch or live route telemetry is active in this preview. A route is ready only when a service proves it.',
    licenseNumber: 'LF-392014-L1',
    classTier: 'C-03 · LOGISTICS',
    issueDate: '2026-05-04',
    expiration: 'PERPETUAL',
    clearanceCode: 'LW-10-LOGS',
    visualDna: {
      primaryColor: '#06b6d4',
      secondaryColor: '#a5f3fc',
      coreGeometry: 'octahedron',
      orbitalRings: 2,
      particleDensity: 14,
      harmonicHz: 555,
      wingSpan: 1.02,
    },
    assignmentHistory: [
      {
        worldId: 'world-leeway-logistics',
        worldName: 'Logistics World',
        roleTitle: 'Inter-World Conduit Navigator',
        assignedAt: '2026-05-04T13:30:00Z',
        assignedBy: 'CREATOR-AUTHORITY',
      },
    ],
  },
  {
    lightformId: 'LW-LF-0012-VOIC',
    numericSeed: 112,
    designation: 'Sonata-Light · Voice Fabric Guide',
    entityClass: 'Courier',
    roleTitle: 'Voice Fabric Preview Guide',
    specialization: 'Spatial Audio & Voice Profile Preview',
    verifiedCapabilities: ['VOICE-FABRIC'],
    originWorldId: 'world-leeway-voice-fabric',
    originWorldName: 'Voice Fabric World',
    currentWorldId: 'world-leeway-voice-fabric',
    currentWorldName: 'Voice Fabric World',
    boardCoords: [0.0, -13.0],
    worldCoords: [-6.0, 12.0],
    greeting:
      'Sonata-Light, Voice Fabric guide. This world presents the acoustic sphere and the browser-local voice preview. Shared Agent Lee voice publishing still requires its authorized owner session.',
    licenseNumber: 'LF-999009-V2',
    classTier: 'L-03 · COMMS',
    issueDate: '2026-05-12',
    expiration: 'PERPETUAL',
    clearanceCode: 'LW-11-VOIC',
    visualDna: {
      primaryColor: '#a855f7',
      secondaryColor: '#e9d5ff',
      coreGeometry: 'stellated',
      orbitalRings: 3,
      particleDensity: 16,
      harmonicHz: 852,
      wingSpan: 1.12,
    },
    assignmentHistory: [
      {
        worldId: 'world-leeway-voice-fabric',
        worldName: 'Voice Fabric World',
        roleTitle: 'Voice Fabric Preview Guide',
        assignedAt: '2026-05-12T10:00:00Z',
        assignedBy: 'CREATOR-AUTHORITY',
      },
    ],
  },
];

/**
 * Generates deterministic VisualDNA for newly provisioned Lightforms without
 * ever mutating existing Lightform identities.
 */
export function synthesizeVisualDna(seed: number, primaryColor: string): LightformVisualDNA {
  const geoms: CoreGeometryKind[] = [
    'octahedron',
    'icosahedron',
    'dodecahedron',
    'prism',
    'stellated',
  ];
  return {
    primaryColor,
    secondaryColor: '#e0f2fe',
    coreGeometry: geoms[Math.abs(seed) % geoms.length],
    orbitalRings: 2 + (Math.abs(seed) % 2),
    particleDensity: 12 + (Math.abs(seed) % 7),
    harmonicHz: 420 + ((Math.abs(seed) * 37) % 440),
    wingSpan: 0.95 + ((Math.abs(seed) % 5) * 0.06),
  };
}
