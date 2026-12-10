import * as THREE from 'three';
import { PlacedObjectRecord, WorldEnvironmentPreset } from './types';
import { disposeObjectTree } from './assetFactory';
import {
  SimsCitizenNeeds,
  SimsCitizenRole,
  SimsSiteInspection,
  SimsWorldSimulation,
} from './simsSimulation';

export type { SimsCitizenNeeds, SimsCitizenRole, SimsSiteInspection };

// Reusable scratch vectors (zero per-frame GC allocations)
const _vA = new THREE.Vector3();
const _vB = new THREE.Vector3();
const _vC = new THREE.Vector3();
const _vDir = new THREE.Vector3();

function addSelectionCollider(root: THREE.Group, actorId: string, radius: number, height: number): THREE.Mesh {
  const collider = new THREE.Mesh(
    new THREE.CapsuleGeometry(radius, Math.max(0.4, height - radius * 2), 6, 12),
    new THREE.MeshBasicMaterial({
      transparent: true,
      opacity: 0,
      depthWrite: false,
      colorWrite: false,
    })
  );
  collider.name = `SelectionCollider_${actorId}`;
  collider.position.y = height * 0.48;
  collider.userData.autonomousActorId = actorId;
  collider.visible = true;
  collider.renderOrder = -1;
  root.add(collider);
  return collider;
}

export type AutonomousActorKind =
  | 'agent_lee'
  | 'citizen'
  | 'android_llm'
  | 'security_bot'
  | 'medic_bot'
  | 'data_vehicle'
  | 'golden_pill'
  | 'sims_site';

export type DataTravelerType =
  | 'pdf'
  | 'audio'
  | 'image'
  | 'video'
  | 'code'
  | 'directory'
  | 'spreadsheet'
  | 'social_facebook'
  | 'social_tiktok'
  | 'social_youtube'
  | 'social_instagram'
  | 'social_x'
  | 'social_linkedin'
  | 'social_github'
  | 'social_discord'
  | 'social_slack'
  | 'social_spotify'
  | 'social_gdrive'
  | 'social_stripe';

export interface DataPreviewPayload {
  kind:
    | 'pdf'
    | 'audio'
    | 'image'
    | 'video'
    | 'code'
    | 'directory'
    | 'spreadsheet'
    | 'social_automation';
  fileName: string;
  mimeType: string;
  sizeLabel: string;
  accentHex: string;
  originRoute: string;
  destinationRoute: string;
  // Document / PDF
  docTitle?: string;
  docAuthor?: string;
  docPages?: number;
  docSections?: { heading: string; body: string }[];
  // Audio
  audioTrack?: string;
  audioDuration?: string;
  audioCodec?: string;
  audioFreqHz?: number;
  waveformBars?: number[];
  // Image / Video
  previewImageUrl?: string;
  resolution?: string;
  frameRate?: string;
  codec?: string;
  duration?: string;
  chapters?: string[];
  // Code
  language?: string;
  repoPath?: string;
  codeLines?: string[];
  // Directory
  directoryPath?: string;
  entries?: { name: string; type: 'folder' | 'file'; size: string }[];
  // Spreadsheet
  columns?: string[];
  rows?: string[][];
  // Social / Automation Company Platform
  companyName?: string;
  brandColor?: string;
  brandMarkKey?: DataTravelerType;
  workflowName?: string;
  webhookEvent?: string;
  apiEndpoint?: string;
  payloadJson?: string[];
  trademarkNotice?: string;
}

export interface AutonomousActorInspection {
  actorId: string;
  kind: AutonomousActorKind;
  name: string;
  role: string;
  entityClassification?: 'Synthetic Light-Being Citizen' | 'Android LLM' | 'Specialized Robotics' | 'Agent Lee';
  homeWorld?: string;
  department?: string;
  authorizedSkills?: string[];
  communicationAvailability?: 'SCRIPTED_ONLY' | 'SIMULATION_ONLY' | 'MODEL_UNAVAILABLE';
  persistentId?: string;
  badgeCode: string;
  accentColor: string;
  statusLabel: string;
  currentAssignment: string;
  locationLabel: string;
  completedCount: number;
  reportSummary: string;
  dataPreview?: DataPreviewPayload;
  simsNeeds?: SimsCitizenNeeds;
  simsRole?: SimsCitizenRole;
  simsRoutineLabel?: string;
  simsSite?: SimsSiteInspection;
}

export type RoadTier = 'highway' | 'regular' | 'local';
export type IntersectionControl = 'none' | 'traffic_light' | 'stop_sign';

interface StreetNode {
  id: number;
  pos: THREE.Vector3;
  neighbors: number[];
  label?: string;
  isPortal?: boolean;
  portalWorldId?: string;
  portalWorldName?: string;
  portalFacingY?: number;
  isBuildingSite?: boolean;
  buildingName?: string;
  needsAlignment?: boolean;
  control?: IntersectionControl;
  isInnerCircle?: boolean;
  maxTier?: RoadTier;
}

interface StreetEdge {
  a: number;
  b: number;
  tier: RoadTier;
  width: number;
}

interface TrafficSignalMaterials {
  nsRed: THREE.MeshStandardMaterial;
  nsYellow: THREE.MeshStandardMaterial;
  nsGreen: THREE.MeshStandardMaterial;
  ewRed: THREE.MeshStandardMaterial;
  ewYellow: THREE.MeshStandardMaterial;
  ewGreen: THREE.MeshStandardMaterial;
}

interface StreetGraph {
  nodes: StreetNode[];
  edges: StreetEdge[];
  edgeWidthMap: Map<string, number>;
  pedestrianOnlyEdgeKeys: Set<string>;
  portalNodeIds: number[];
  buildingNodeIds: number[];
  roadGroup: THREE.Group;
  signals: TrafficSignalMaterials;
}

export interface BuildingDestination {
  id: string;
  name: string;
  isHome: boolean;
  roadNodeId: number;
  doorPos: THREE.Vector3;
  interiorPos: THREE.Vector3;
  accentHex: string;
}

/**
 * Shared corridor clearance check matching the EXACT 100% planar, zero-dead-end,
 * tangle-free street network so procedural buildings, homes, trees & grass berms
 * cluster cleanly inside city blocks with ZERO road overlaps.
 */
export function isPointClearOfPlannedRoads(
  x: number,
  z: number,
  footprintRadius: number,
  isHubWorld: boolean
): boolean {
  const absX = Math.abs(x);
  const absZ = Math.abs(z);
  const dist = Math.hypot(x, z);

  if (isHubWorld) {
    // Keep procedural buildings and landscaping outside the GPU installation footprint.
    if (Math.abs(x + 31.5) < 18.5 + footprintRadius && Math.abs(z - 48.0) < 8.2 + footprintRadius) {
      return false;
    }
    // Central CPU + Inner Circle corridor (R = 12.4)
    if (dist < 14.8 + footprintRadius) return false;
    // Stay strictly inside Outer Perimeter Highway (±59.5)
    if (absX > 56.5 - footprintRadius || absZ > 56.5 - footprintRadius) return false;
    // N-S & E-W Grand Edge-to-Edge Highways
    if (absX < 2.6 + footprintRadius || absZ < 2.6 + footprintRadius) return false;
    // Mid-District Beltway Highway (R = 33.0)
    if (Math.abs(dist - 33.0) < 2.7 + footprintRadius) return false;
    // Mid-City Collector Square (±46.0) + outer corner extensions to ±59.5
    if (Math.abs(absX - 46.0) < 2.0 + footprintRadius) return false;
    if (Math.abs(absZ - 46.0) < 2.0 + footprintRadius) return false;
    // 4 Diagonal Parkway Connectors (exact 45°)
    const diagDist = Math.abs(absX - absZ) * Math.SQRT1_2;
    if (diagDist < 1.95 + footprintRadius) return false;
    // Outer District Local Connectors (±19.5 from Mid Beltway out to Outer Perimeter)
    if (dist > 31.0) {
      if (Math.abs(absX - 19.5) < 1.45 + footprintRadius && absZ > 24.8 && absZ < 59.5) return false;
      if (Math.abs(absZ - 19.5) < 1.45 + footprintRadius && absX > 24.8 && absX < 59.5) return false;
    }
    return true;
  }

  // Sub-Worlds: Inner Circle (10.6), Mid Collector (24.5), Outer Perimeter Highway (37.5),
  // 4 Cardinal Highways (0°/90°), 4 Diagonal Collectors (45°), and 8 Mid->Outer Local Radials (22.5°/67.5°)
  if (dist < 13.0 + footprintRadius) return false;
  if (dist > 34.8 - footprintRadius) return false;
  if (absX < 2.3 + footprintRadius || absZ < 2.3 + footprintRadius) return false;
  if (Math.abs(dist - 24.5) < 1.95 + footprintRadius) return false;
  const diagDist = Math.abs(absX - absZ) * Math.SQRT1_2;
  if (diagDist < 1.6 + footprintRadius) return false;
  if (dist > 23.0) {
    // Distance from point (absX, absZ) to rays at 22.5° and 67.5°
    const c22 = 0.9238795325; // cos(22.5°)
    const s22 = 0.3826834324; // sin(22.5°)
    const d22 = Math.abs(absX * s22 - absZ * c22);
    const d67 = Math.abs(absX * c22 - absZ * s22);
    if (d22 < 1.38 + footprintRadius || d67 < 1.38 + footprintRadius) return false;
  }
  return true;
}

type CitizenState =
  | 'approaching_lee'
  | 'receiving_briefing'
  | 'traveling_to_task'
  | 'traveling_to_portal'
  | 'portal_entering'
  | 'portal_transit'
  | 'portal_arriving'
  | 'traveling_home'
  | 'entering_building'
  | 'inside_building'
  | 'inside_home'
  | 'exiting_building'
  | 'working_task'
  | 'resting_home'
  | 'visiting_community'
  | 'walking_to_pill'
  | 'aboard_pill';

type CitizenTaskType = 'repair' | 'realign' | 'transport' | 'build' | 'demolish' | 'road_work';

interface ActorNightAppearance {
  eyeMaterial: THREE.MeshStandardMaterial;
  glowMaterials: THREE.MeshStandardMaterial[];
  glowBaseIntensities: number[];
  spotlight: THREE.SpotLight | null;
  beamMaterial: THREE.MeshBasicMaterial | null;
}

interface RoamingCitizen {
  id: string;
  name: string;
  archetype: string;
  style: 'ribbon_spiral' | 'hollow_neural';
  simsRole: SimsCitizenRole;
  needs: SimsCitizenNeeds;
  badgeCode: string;
  colorHex: string;
  root: THREE.Group;
  headPivot: THREE.Object3D;
  leftLeg: THREE.Object3D;
  rightLeg: THREE.Object3D;
  leftArm: THREE.Object3D;
  rightArm: THREE.Object3D;
  cargoMesh: THREE.Object3D;
  workRing: THREE.Object3D;
  nightAppearance: ActorNightAppearance;
  plumbob: THREE.Mesh;
  doorPortalRing: THREE.Mesh;
  homeDest: BuildingDestination;
  activeDest: BuildingDestination | null;
  doorTransitT: number;
  indoorStayDuration: number;
  tasksSinceHome: number;
  currentNode: number;
  targetNode: number;
  edgeProgress: number;
  speed: number;
  state: CitizenState;
  taskType: CitizenTaskType;
  taskTargetNode: number;
  taskTargetLabel: string;
  assignedSiteId: string | null;
  boardingPillId: string | null;
  taskTimer: number;
  briefingTimer: number;
  completedTasks: number;
  idVerifiedBy: string | null;
  idPauseTimer: number;
  assistedByMedic: boolean;
  walkPhase: number;
  sidewalkSide: 1 | -1;
  sepOffsetX: number;
  sepOffsetZ: number;
  lastCheckX: number;
  lastCheckZ: number;
  stuckTimer: number;
  portalCooldown: number;
  portalRouteTargetNode: number | null;
  targetPortalWorld: string | null;
  targetPortalWorldId: string | null;
  portalTimer: number;
  portalEntryY: number;
}

type AgentLeeMode =
  | 'arriving'
  | 'hovering_watch'
  | 'broadcasting_directives'
  | 'post_broadcast_watch'
  | 'departing'
  | 'away_touring';

interface RoamingAgentLee {
  id: string;
  root: THREE.Group;
  halo: THREE.Object3D;
  haloOuter: THREE.Object3D;
  haloMid: THREE.Object3D;
  corePrism: THREE.Object3D;
  wingLeft: THREE.Object3D;
  wingRight: THREE.Object3D;
  leftLeg: THREE.Object3D;
  rightLeg: THREE.Object3D;
  leftArm: THREE.Object3D;
  rightArm: THREE.Object3D;
  hoverBaseY: number;
  mode: AgentLeeMode;
  phaseTimer: number;
  broadcastActive: boolean;
  broadcastTimer: number;
  broadcastCooldown: number;
  broadcastCount: number;
  dispatchedCount: number;
  tourCompletedCount: number;
  tourStops: { id: string; name: string }[];
  tourIndex: number;
  tourStopTimer: number;
  currentTourWorldName: string;
  currentFocusLabel: string;
  warpBeam: THREE.Mesh;
  warpBeamMat: THREE.MeshBasicMaterial;
  centerBeaconRing: THREE.Mesh;
  centerBeaconMat: THREE.MeshBasicMaterial;
  rayGroup: THREE.Group;
  rayBeams: THREE.Mesh[];
  rayPulseRings: THREE.Mesh[];
  rayMat: THREE.MeshBasicMaterial;
  rayRingMat: THREE.MeshBasicMaterial;
}

type BotState =
  | 'patrolling'
  | 'interacting'
  | 'walking_to_lee'
  | 'reporting_to_lee'
  | 'portal_entering'
  | 'portal_transit'
  | 'portal_arriving';

interface PatrolBot {
  id: string;
  kind: 'security_bot' | 'medic_bot';
  entityClassification?: 'android_llm';
  androidProfile?: {
    modelFamily: string;
    provider: string;
    version: string;
    availability: 'MODEL_UNAVAILABLE';
  };
  name: string;
  badgeCode: string;
  accentHex: string;
  root: THREE.Group;
  headPivot: THREE.Object3D;
  leftLeg: THREE.Object3D;
  rightLeg: THREE.Object3D;
  leftArm: THREE.Object3D;
  rightArm: THREE.Object3D;
  emblemBeacon: THREE.Object3D;
  nightAppearance: ActorNightAppearance;
  currentNode: number;
  targetNode: number;
  edgeProgress: number;
  speed: number;
  state: BotState;
  stateTimer: number;
  targetCitizenId: string | null;
  targetPortalWorld: string | null;
  targetPortalWorldId: string | null;
  portalRouteTargetNode: number | null;
  portalTimer: number;
  portalEntryY: number;
  actionCount: number;
  lastReport: string;
  walkPhase: number;
  portalCooldown: number;
  sidewalkSide: 1 | -1;
  recentNodes: number[];
  sepOffsetX: number;
  sepOffsetZ: number;
  lastCheckX: number;
  lastCheckZ: number;
  stuckTimer: number;
}

interface StargateArrival {
  id: string;
  sourceWorldId: string;
  sourceWorldName: string;
  destinationWorldName: string;
  actorKind: 'citizen' | 'security_bot' | 'medic_bot';
  name: string;
  accentHex: string;
  createdAt: number;
}

const pendingStargateArrivals = new Map<string, StargateArrival[]>();
const STARGATE_ENTRY_DURATION = 1.15;
const STARGATE_ARRIVAL_DURATION = 1.1;

function enqueueStargateArrival(destinationWorldId: string, arrival: StargateArrival) {
  const queue = pendingStargateArrivals.get(destinationWorldId) ?? [];
  queue.push(arrival);
  pendingStargateArrivals.set(destinationWorldId, queue);
}

function worldDisplayName(worldId: string): string {
  if (worldId === 'motherboard-district') return 'Sovereign Motherboard';
  return worldId
    .replace(/-world$/, '')
    .split('-')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

interface DataTraveler {
  id: string;
  travelerType: DataTravelerType;
  name: string;
  badgeCode: string;
  accentHex: string;
  root: THREE.Group;
  baseHoverY: number;
  currentNode: number;
  targetNode: number;
  edgeProgress: number;
  speed: number;
  laneSide: 1 | -1;
  deliveredCount: number;
  isYielding: boolean;
  yieldTimer: number;
  currentSpeedFactor: number;
  lateralNudge: number;
  fwdX: number;
  fwdZ: number;
  stopSignTimer: number;
  lastStoppedNode: number;
  trafficTier: 'night' | 'day' | 'evening_peak';
  active: boolean;
  recentNodes: number[];
  preview: DataPreviewPayload;
}

interface FlyingGoldenPill {
  id: string;
  name: string;
  badgeCode: string;
  root: THREE.Group;
  thruster: THREE.Object3D;
  mode: 'flying' | 'landing' | 'docked' | 'flying_to_orbital' | 'orbital_docked';
  startPos: THREE.Vector3;
  ctrlPos: THREE.Vector3;
  endPos: THREE.Vector3;
  flightT: number;
  flightDuration: number;
  dockTimer: number;
  padIndex: number;
  orbitalIndex: number;
  passengerCitizenId: string | null;
  passengerName: string | null;
  flightCount: number;
  routeLabel: string;
}

interface CloudCluster {
  group: THREE.Group;
  speedX: number;
  speedZ: number;
  wrapLimit: number;
  baseY: number;
  bobPhase: number;
}

// 3 Clear Illuminated Motherboard Rim Landing Pads (strictly outside skyscrapers so aircraft NEVER clip buildings!)
const MOTHERBOARD_EDGE_PADS: { name: string; pos: THREE.Vector3 }[] = [
  { name: 'North-West Rim Pad', pos: new THREE.Vector3(-62.2, 0.25, -28) },
  { name: 'East Rim Pad', pos: new THREE.Vector3(62.2, 0.25, 10) },
  { name: 'South-West Rim Pad', pos: new THREE.Vector3(-12, 0.25, 62.2) },
];

// ============================================================================
// AUTHENTIC DATA & OFFICIAL COMPANY LOGO CATALOG FOR ROAD TRAVELERS
// ============================================================================

interface TravelerBlueprint {
  type: DataTravelerType;
  name: string;
  accent: string;
  preview: DataPreviewPayload;
}

const TRAVELER_BLUEPRINTS: TravelerBlueprint[] = [
  {
    type: 'pdf',
    name: 'Sovereign_Architecture_Spec.pdf',
    accent: '#ef4444',
    preview: {
      kind: 'pdf',
      fileName: 'Sovereign_Architecture_Spec.pdf',
      mimeType: 'application/pdf',
      sizeLabel: '4.82 MB',
      accentHex: '#ef4444',
      originRoute: 'LeeWay Core HQ',
      destinationRoute: 'Content Vault World',
      docTitle: 'LeeWay Sovereign Ecosystem — Master Architecture v4.2',
      docAuthor: 'Leonard Lee · LeeWay Industries',
      docPages: 24,
      docSections: [
        {
          heading: '1. Sovereign Motherboard Topology',
          body: 'Connects 16 socketed worlds around the Central CPU Core & Superior Dual Integrated GPU alongside 8 outer orbital sphere realms.',
        },
        {
          heading: '2. Autonomous Digital Citizenship',
          body: 'Digital Light Beings complete civic maintenance, alignment, and logistics tasks one at a time via face-to-face Agent Lee briefings.',
        },
        {
          heading: '3. Verifiable Portable Media',
          body: 'All exported GLB geometries, PDF filings, and media payloads carry deterministic SHA-256 provenance manifests.',
        },
      ],
    },
  },
  {
    type: 'audio',
    name: 'VoiceFabric_Master_48kHz.wav',
    accent: '#c084fc',
    preview: {
      kind: 'audio',
      fileName: 'VoiceFabric_Master_48kHz.wav',
      mimeType: 'audio/wav',
      sizeLabel: '28.4 MB',
      accentHex: '#c084fc',
      originRoute: 'Voice Fabric World',
      destinationRoute: 'Content Foundry World',
      audioTrack: 'Sovereign Ambient Overture (Stem 04)',
      audioDuration: '03:42',
      audioCodec: 'PCM 24-bit · 48.0 kHz Stereo',
      audioFreqHz: 432,
      waveformBars: [28, 52, 74, 46, 88, 95, 62, 78, 92, 54, 68, 84, 71, 40, 65, 82, 58, 36, 49, 30],
    },
  },
  {
    type: 'image',
    name: 'IDE_Metropolis_Hero_4K.png',
    accent: '#10b981',
    preview: {
      kind: 'image',
      fileName: 'IDE_Metropolis_Hero_4K.png',
      mimeType: 'image/png',
      sizeLabel: '14.6 MB',
      accentHex: '#10b981',
      originRoute: 'Vision World',
      destinationRoute: 'IDE World',
      previewImageUrl: './assets/aistudio/LeeWay_IDE_Neon_Engineering_Metropolis-4_3201da1a.png',
      resolution: '3840 × 2160 (4K UHD)',
      codec: 'Lossless sRGB PNG-24',
    },
  },
  {
    type: 'video',
    name: 'Foundry_Showcase_Reel_4K.mp4',
    accent: '#f43f5e',
    preview: {
      kind: 'video',
      fileName: 'Foundry_Showcase_Reel_4K.mp4',
      mimeType: 'video/mp4',
      sizeLabel: '186.2 MB',
      accentHex: '#f43f5e',
      originRoute: 'Content Foundry World',
      destinationRoute: 'Watch-Win-Sale Marketplace',
      previewImageUrl: './assets/aistudio/Emerald_Gold_Corporate_Utopia-12_973dab1b.png',
      resolution: '3840 × 2160 · HDR10',
      frameRate: '60 fps',
      codec: 'H.265 / HEVC · AAC 320 kbps',
      duration: '02:18',
      chapters: ['00:00 Orbital Descent', '00:38 Motherboard Core', '01:14 Sovereign Worlds', '01:52 Creator Studio'],
    },
  },
  {
    type: 'code',
    name: 'autonomousEcosystem.ts',
    accent: '#22d3ee',
    preview: {
      kind: 'code',
      fileName: 'autonomousEcosystem.ts',
      mimeType: 'text/typescript',
      sizeLabel: '64.2 KB',
      accentHex: '#22d3ee',
      originRoute: 'IDE World',
      destinationRoute: 'Diagnostics World',
      language: 'TypeScript 5.x',
      repoPath: 'leeway-ecosystem/src/engine/autonomousEcosystem.ts',
      codeLines: [
        'export function dispatchNextAssignment(citizen: Citizen, lee: AgentLee) {',
        '  if (!citizen.isAtBriefingPoint(lee.position)) return citizen.walkTo(lee);',
        '  const task = lee.selectNextDistrictPriority();',
        '  citizen.assignSingleTask({ type: task.kind, target: task.nodeId });',
        '  return { status: "dispatched", verified: true };',
        '}',
      ],
    },
  },
  {
    type: 'directory',
    name: '/sovereign-assets/worlds/',
    accent: '#f5c352',
    preview: {
      kind: 'directory',
      fileName: '/sovereign-assets/worlds/',
      mimeType: 'inode/directory',
      sizeLabel: '1.42 GB (148 items)',
      accentHex: '#f5c352',
      originRoute: 'Content Vault World',
      destinationRoute: 'Logistics World',
      directoryPath: '/leeway/sovereign-assets/worlds/',
      entries: [
        { name: 'motherboard-hub/', type: 'folder', size: '412 MB' },
        { name: 'employment-campus/', type: 'folder', size: '268 MB' },
        { name: 'orbital-spheres/', type: 'folder', size: '310 MB' },
        { name: 'catalog-manifest.json', type: 'file', size: '184 KB' },
        { name: 'sha256-provenance.sig', type: 'file', size: '4.2 KB' },
      ],
    },
  },
  {
    type: 'spreadsheet',
    name: 'Q4_Ecosystem_Ledger.csv',
    accent: '#14b8a6',
    preview: {
      kind: 'spreadsheet',
      fileName: 'Q4_Ecosystem_Ledger.csv',
      mimeType: 'text/csv',
      sizeLabel: '842 KB',
      accentHex: '#14b8a6',
      originRoute: 'CRM & ERP World',
      destinationRoute: 'Office Suites World',
      columns: ['World District', 'Active Nodes', 'Throughput', 'Integrity'],
      rows: [
        ['Motherboard Core', '24 Worlds', '98.4 GB/s', '100%'],
        ['Content Foundry', '142 Pipelines', '42.1 GB/s', '99.9%'],
        ['Employment Hub', '84 Suites', '19.6 GB/s', '100%'],
        ['IDE Metropolis', '312 Repos', '67.8 GB/s', '100%'],
      ],
    },
  },
  {
    type: 'social_facebook',
    name: 'Facebook Page Automation',
    accent: '#1877F2',
    preview: {
      kind: 'social_automation',
      fileName: 'facebook-graph-sync.json',
      mimeType: 'application/vnd.leeway.automation+json',
      sizeLabel: '18.4 KB',
      accentHex: '#1877F2',
      originRoute: 'Content Foundry World',
      destinationRoute: 'Direct Connect Portal',
      companyName: 'Facebook',
      brandColor: '#1877F2',
      brandMarkKey: 'social_facebook',
      workflowName: 'Facebook Page Community Broadcast',
      webhookEvent: 'page.post.scheduled',
      apiEndpoint: 'POST https://graph.facebook.com/v20.0/{page-id}/feed',
      payloadJson: [
        '{',
        '  "platform": "Facebook",',
        '  "event": "page.post.scheduled",',
        '  "channel": "LeeWay Industries Official",',
        '  "media_attached": "Foundry_Showcase_Reel_4K.mp4",',
        '  "compliance": "verified_oauth_user_token"',
        '}',
      ],
      trademarkNotice: 'Facebook® and the f logo are registered trademarks of Meta Platforms, Inc. Displayed solely to represent user-authorized integration pipelines.',
    },
  },
  {
    type: 'social_tiktok',
    name: 'TikTok Creator Pipeline',
    accent: '#25F4EE',
    preview: {
      kind: 'social_automation',
      fileName: 'tiktok-creator-publish.json',
      mimeType: 'application/vnd.leeway.automation+json',
      sizeLabel: '22.1 KB',
      accentHex: '#FE2C55',
      originRoute: 'Content Foundry World',
      destinationRoute: 'Watch-Win-Sale Marketplace',
      companyName: 'TikTok',
      brandColor: '#010101',
      brandMarkKey: 'social_tiktok',
      workflowName: 'TikTok Short-Form Video Publish',
      webhookEvent: 'video.publish.ready',
      apiEndpoint: 'POST https://open.tiktokapis.com/v2/post/publish/video/init/',
      payloadJson: [
        '{',
        '  "platform": "TikTok",',
        '  "event": "video.publish.ready",',
        '  "aspect_ratio": "9:16",',
        '  "captions_srt": "auto_synced_en",',
        '  "privacy_level": "PUBLIC_TO_EVERYONE"',
        '}',
      ],
      trademarkNotice: 'TikTok® and the TikTok musical note logo are registered trademarks of ByteDance Ltd. Displayed for user-authorized automation workflow representation.',
    },
  },
  {
    type: 'social_youtube',
    name: 'YouTube 4K Broadcast Feed',
    accent: '#FF0000',
    preview: {
      kind: 'social_automation',
      fileName: 'youtube-studio-upload.json',
      mimeType: 'application/vnd.leeway.automation+json',
      sizeLabel: '31.6 KB',
      accentHex: '#FF0000',
      originRoute: 'Content Foundry World',
      destinationRoute: 'LeeWay Hosting Cloud',
      companyName: 'YouTube',
      brandColor: '#FF0000',
      brandMarkKey: 'social_youtube',
      workflowName: 'YouTube Studio 4K Premiere Queue',
      webhookEvent: 'videos.insert.complete',
      apiEndpoint: 'POST https://www.googleapis.com/upload/youtube/v3/videos',
      payloadJson: [
        '{',
        '  "platform": "YouTube",',
        '  "event": "videos.insert.complete",',
        '  "title": "Inside the LeeWay Sovereign Motherboard",',
        '  "quality": "2160p60 HDR",',
        '  "chapters_indexed": 4',
        '}',
      ],
      trademarkNotice: 'YouTube® and the YouTube play button logo are registered trademarks of Google LLC.',
    },
  },
  {
    type: 'social_instagram',
    name: 'Instagram Visual Carousel',
    accent: '#E1306C',
    preview: {
      kind: 'social_automation',
      fileName: 'instagram-reel-carousel.json',
      mimeType: 'application/vnd.leeway.automation+json',
      sizeLabel: '16.9 KB',
      accentHex: '#E1306C',
      originRoute: 'Vision World',
      destinationRoute: 'Content Foundry World',
      companyName: 'Instagram',
      brandColor: '#E1306C',
      brandMarkKey: 'social_instagram',
      workflowName: 'Instagram Creator Media Container',
      webhookEvent: 'media.carousel.published',
      apiEndpoint: 'POST https://graph.facebook.com/v20.0/{ig-user-id}/media_publish',
      payloadJson: [
        '{',
        '  "platform": "Instagram",',
        '  "event": "media.carousel.published",',
        '  "slides": 5,',
        '  "alt_text_verified": true',
        '}',
      ],
      trademarkNotice: 'Instagram® and the Instagram camera mark are registered trademarks of Meta Platforms, Inc.',
    },
  },
  {
    type: 'social_x',
    name: 'X Live Ecosystem Dispatch',
    accent: '#e2e8f0',
    preview: {
      kind: 'social_automation',
      fileName: 'x-thread-dispatch.json',
      mimeType: 'application/vnd.leeway.automation+json',
      sizeLabel: '9.4 KB',
      accentHex: '#e2e8f0',
      originRoute: 'Office Suites World',
      destinationRoute: 'Direct Connect Portal',
      companyName: 'X',
      brandColor: '#09090B',
      brandMarkKey: 'social_x',
      workflowName: 'X Release Thread Automation',
      webhookEvent: 'tweets.create.dispatched',
      apiEndpoint: 'POST https://api.x.com/2/tweets',
      payloadJson: [
        '{',
        '  "platform": "X",',
        '  "event": "tweets.create.dispatched",',
        '  "thread_count": 3,',
        '  "media_card": "IDE_Metropolis_Hero_4K.png"',
        '}',
      ],
      trademarkNotice: 'X™ and the X logo are trademarks of X Corp.',
    },
  },
  {
    type: 'social_linkedin',
    name: 'LinkedIn Talent & Hiring Sync',
    accent: '#0A66C2',
    preview: {
      kind: 'social_automation',
      fileName: 'linkedin-talent-bridge.json',
      mimeType: 'application/vnd.leeway.automation+json',
      sizeLabel: '24.8 KB',
      accentHex: '#0A66C2',
      originRoute: 'Employment World',
      destinationRoute: 'CRM & ERP World',
      companyName: 'LinkedIn',
      brandColor: '#0A66C2',
      brandMarkKey: 'social_linkedin',
      workflowName: 'LinkedIn Verified Portfolio & Career Sync',
      webhookEvent: 'organization.post.published',
      apiEndpoint: 'POST https://api.linkedin.com/rest/posts',
      payloadJson: [
        '{',
        '  "platform": "LinkedIn",',
        '  "event": "organization.post.published",',
        '  "department": "Employment World · Talent Hub",',
        '  "open_roles_synced": 12',
        '}',
      ],
      trademarkNotice: 'LinkedIn® and the LinkedIn logo are registered trademarks of LinkedIn Corporation.',
    },
  },
  {
    type: 'social_github',
    name: 'GitHub Repository CI/CD',
    accent: '#94a3b8',
    preview: {
      kind: 'social_automation',
      fileName: 'github-actions-deploy.json',
      mimeType: 'application/vnd.leeway.automation+json',
      sizeLabel: '14.2 KB',
      accentHex: '#94a3b8',
      originRoute: 'IDE World',
      destinationRoute: 'LeeWay Hosting Cloud',
      companyName: 'GitHub',
      brandColor: '#161B22',
      brandMarkKey: 'social_github',
      workflowName: 'GitHub Actions Build & Pages Deploy',
      webhookEvent: 'workflow_run.completed',
      apiEndpoint: 'POST https://api.github.com/repos/4citeb4u/Leeway-Agent-Virtual-Tablet/dispatches',
      payloadJson: [
        '{',
        '  "platform": "GitHub",',
        '  "event": "workflow_run.completed",',
        '  "branch": "main",',
        '  "conclusion": "success",',
        '  "tests_passed": 24',
        '}',
      ],
      trademarkNotice: 'GitHub® and the Octocat logo are registered trademarks of GitHub, Inc.',
    },
  },
  {
    type: 'social_discord',
    name: 'Discord Community Bot Bridge',
    accent: '#5865F2',
    preview: {
      kind: 'social_automation',
      fileName: 'discord-community-hook.json',
      mimeType: 'application/vnd.leeway.automation+json',
      sizeLabel: '11.5 KB',
      accentHex: '#5865F2',
      originRoute: 'Agent Roster World',
      destinationRoute: 'Global Family Connect',
      companyName: 'Discord',
      brandColor: '#5865F2',
      brandMarkKey: 'social_discord',
      workflowName: 'Discord Creator Guild Announcements',
      webhookEvent: 'guild.message.sent',
      apiEndpoint: 'POST https://discord.com/api/v10/webhooks/{id}/{token}',
      payloadJson: [
        '{',
        '  "platform": "Discord",',
        '  "event": "guild.message.sent",',
        '  "channel": "#sovereign-updates",',
        '  "members_notified": 1840',
        '}',
      ],
      trademarkNotice: 'Discord® and the Discord logo are registered trademarks of Discord Inc.',
    },
  },
  {
    type: 'social_slack',
    name: 'Slack Workspace Ops Channel',
    accent: '#36C5F0',
    preview: {
      kind: 'social_automation',
      fileName: 'slack-ops-digest.json',
      mimeType: 'application/vnd.leeway.automation+json',
      sizeLabel: '12.7 KB',
      accentHex: '#36C5F0',
      originRoute: 'Office Suites World',
      destinationRoute: 'Diagnostics World',
      companyName: 'Slack',
      brandColor: '#4A154B',
      brandMarkKey: 'social_slack',
      workflowName: 'Slack Engineering Digest & Alerts',
      webhookEvent: 'chat.postMessage',
      apiEndpoint: 'POST https://slack.com/api/chat.postMessage',
      payloadJson: [
        '{',
        '  "platform": "Slack",',
        '  "event": "chat.postMessage",',
        '  "channel": "#leeway-core-ops",',
        '  "status": "all_24_worlds_nominal"',
        '}',
      ],
      trademarkNotice: 'Slack® and the Slack hash logo are registered trademarks of Salesforce, Inc.',
    },
  },
  {
    type: 'social_spotify',
    name: 'Spotify Podcast & Audio Sync',
    accent: '#1DB954',
    preview: {
      kind: 'social_automation',
      fileName: 'spotify-audio-catalog.json',
      mimeType: 'application/vnd.leeway.automation+json',
      sizeLabel: '19.8 KB',
      accentHex: '#1DB954',
      originRoute: 'Voice Fabric World',
      destinationRoute: 'Content Foundry World',
      companyName: 'Spotify',
      brandColor: '#1DB954',
      brandMarkKey: 'social_spotify',
      workflowName: 'Spotify Creator Audio Episode Sync',
      webhookEvent: 'episode.catalog.updated',
      apiEndpoint: 'GET https://api.spotify.com/v1/shows/{id}/episodes',
      payloadJson: [
        '{',
        '  "platform": "Spotify",',
        '  "event": "episode.catalog.updated",',
        '  "show": "LeeWay Sovereign Architecture",',
        '  "bitrate": "320 kbps Ogg Vorbis"',
        '}',
      ],
      trademarkNotice: 'Spotify® and the Spotify logo are registered trademarks of Spotify AB.',
    },
  },
  {
    type: 'social_gdrive',
    name: 'Google Drive Cloud Sync',
    accent: '#34A853',
    preview: {
      kind: 'social_automation',
      fileName: 'gdrive-workspace-sync.json',
      mimeType: 'application/vnd.leeway.automation+json',
      sizeLabel: '26.3 KB',
      accentHex: '#34A853',
      originRoute: 'Content Vault World',
      destinationRoute: 'Office Suites World',
      companyName: 'Google Drive',
      brandColor: '#4285F4',
      brandMarkKey: 'social_gdrive',
      workflowName: 'Google Drive Shared Folder Mirror',
      webhookEvent: 'files.changes.synced',
      apiEndpoint: 'GET https://www.googleapis.com/drive/v3/files',
      payloadJson: [
        '{',
        '  "platform": "Google Drive",',
        '  "event": "files.changes.synced",',
        '  "folder": "LeeWay_Sovereign_Briefs",',
        '  "files_verified": 34',
        '}',
      ],
      trademarkNotice: 'Google Drive™ and the Drive triangle logo are trademarks of Google LLC.',
    },
  },
  {
    type: 'social_stripe',
    name: 'Stripe Commerce Settlement',
    accent: '#635BFF',
    preview: {
      kind: 'social_automation',
      fileName: 'stripe-settlement-event.json',
      mimeType: 'application/vnd.leeway.automation+json',
      sizeLabel: '8.9 KB',
      accentHex: '#635BFF',
      originRoute: 'Watch-Win-Sale Marketplace',
      destinationRoute: 'CRM & ERP World',
      companyName: 'Stripe',
      brandColor: '#635BFF',
      brandMarkKey: 'social_stripe',
      workflowName: 'Stripe Creator Payout & Invoice Hook',
      webhookEvent: 'checkout.session.completed',
      apiEndpoint: 'POST https://api.stripe.com/v1/checkout/sessions',
      payloadJson: [
        '{',
        '  "platform": "Stripe",',
        '  "event": "checkout.session.completed",',
        '  "product": "GLB Sovereign World Pack",',
        '  "settlement": "instant_verified"',
        '}',
      ],
      trademarkNotice: 'Stripe® and the Stripe S mark are registered trademarks of Stripe, Inc.',
    },
  },
  {
    type: 'image',
    name: 'Corporate_Utopia_Render.png',
    accent: '#fbbf24',
    preview: {
      kind: 'image',
      fileName: 'Corporate_Utopia_Render.png',
      mimeType: 'image/png',
      sizeLabel: '16.1 MB',
      accentHex: '#fbbf24',
      originRoute: 'Office Suites World',
      destinationRoute: 'LeeWay Core HQ',
      previewImageUrl: './assets/aistudio/Emerald_Gold_Corporate_Utopia-12_973dab1b.png',
      resolution: '3840 × 2160 (4K UHD)',
      codec: 'Lossless sRGB PNG-24',
    },
  },
  {
    type: 'pdf',
    name: 'Employment_Onboarding_Guide.pdf',
    accent: '#ef4444',
    preview: {
      kind: 'pdf',
      fileName: 'Employment_Onboarding_Guide.pdf',
      mimeType: 'application/pdf',
      sizeLabel: '3.15 MB',
      accentHex: '#ef4444',
      originRoute: 'Employment World',
      destinationRoute: 'Agent Skills World',
      docTitle: 'LeeWay Talent & Career Architecture Handbook',
      docAuthor: 'Employment World · Career Director',
      docPages: 16,
      docSections: [
        {
          heading: '1. Portfolio Verification',
          body: 'Candidates publish interactive 3D project rooms and verified skill modules inside Employment World.',
        },
        {
          heading: '2. Sovereign Collaboration',
          body: 'Digital Light Being specialists coordinate live interviews, skill reviews, and Creator residencies.',
        },
      ],
    },
  },
  {
    type: 'code',
    name: 'worldStore.ts',
    accent: '#38bdf8',
    preview: {
      kind: 'code',
      fileName: 'worldStore.ts',
      mimeType: 'text/typescript',
      sizeLabel: '68.8 KB',
      accentHex: '#38bdf8',
      originRoute: 'IDE World',
      destinationRoute: 'Motherboard Hub',
      language: 'TypeScript 5.x',
      repoPath: 'leeway-ecosystem/src/engine/worldStore.ts',
      codeLines: [
        'export const TOTAL_SOVEREIGN_WORLDS = SOVEREIGN_WORLD_RING.length + ORBITAL_SPHERE_WORLDS.length;',
        'export function createCanonicalWorlds(): WorldRecord[] {',
        '  const hub = buildMotherboardHub();',
        '  const nested = SOVEREIGN_WORLD_RING.map(buildSpecializedNestedWorld);',
        '  const spheres = ORBITAL_SPHERE_WORLDS.map(buildOrbitalSphereRealm);',
        '  return [hub, ...nested, ...spheres];',
        '}',
      ],
    },
  },
];

// ============================================================================
// PROCEDURAL CANVAS TEXTURES FOR FILES & OFFICIAL COMPANY LOGOS
// ============================================================================

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function createTravelerCanvasTexture(type: DataTravelerType, shortTitle: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 320;
  const ctx = canvas.getContext('2d')!;

  if (type === 'pdf') {
    // Crisp white upright PDF document matching image_45897a3e.png!
    ctx.fillStyle = '#f1f5f9';
    drawRoundedRect(ctx, 14, 14, 228, 292, 16);
    ctx.fill();
    // Folded corner shadow
    ctx.fillStyle = '#cbd5e1';
    ctx.beginPath();
    ctx.moveTo(188, 14);
    ctx.lineTo(242, 68);
    ctx.lineTo(188, 68);
    ctx.closePath();
    ctx.fill();
    // Bold crimson PDF header bar
    ctx.fillStyle = '#dc2626';
    drawRoundedRect(ctx, 32, 54, 152, 56, 8);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 34px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('PDF', 108, 94);
    // Green & slate document content lines (matching image_45897a3e.png)
    const lines = [142, 172, 202, 232, 260];
    lines.forEach((ly, idx) => {
      ctx.fillStyle = idx % 2 === 0 ? '#15803d' : '#475569';
      const lw = idx === lines.length - 1 ? 116 : 178 - (idx % 3) * 14;
      drawRoundedRect(ctx, 36, ly, lw, 12, 4);
      ctx.fill();
    });
  } else if (type === 'audio') {
    // Deep violet glowing AUDIO file card matching image_a58ddb49.png!
    ctx.fillStyle = '#5b21b6';
    drawRoundedRect(ctx, 16, 16, 224, 288, 20);
    ctx.fill();
    ctx.fillStyle = '#1e1038';
    drawRoundedRect(ctx, 32, 36, 192, 248, 14);
    ctx.fill();
    // Bright lavender AUDIO header
    ctx.fillStyle = '#e879f9';
    drawRoundedRect(ctx, 46, 52, 164, 62, 10);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 34px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('AUDIO', 128, 95);
    // Bitrate / duration readout
    ctx.fillStyle = '#f5d0fe';
    ctx.font = 'bold 18px monospace';
    ctx.fillText('48 kHz · WAV', 128, 156);
    // Illuminated transport/waveform bar
    ctx.strokeStyle = '#c084fc';
    ctx.lineWidth = 6;
    drawRoundedRect(ctx, 50, 184, 156, 56, 12);
    ctx.stroke();
    ctx.fillStyle = '#e879f9';
    for (let i = 0; i < 9; i++) {
      const bh = 12 + ((i * 17) % 28);
      ctx.fillRect(64 + i * 15, 212 - bh / 2, 8, bh);
    }
  } else if (type === 'image') {
    // Crisp white beveled photo frame with emerald mountains & golden sun (matching image_ae7e10e0.png!)
    ctx.fillStyle = '#e2e8f0';
    drawRoundedRect(ctx, 12, 34, 232, 248, 16);
    ctx.fill();
    ctx.fillStyle = '#071521';
    drawRoundedRect(ctx, 28, 52, 200, 168, 8);
    ctx.fill();
    // Golden sun
    ctx.fillStyle = '#fde047';
    ctx.beginPath();
    ctx.arc(178, 94, 18, 0, Math.PI * 2);
    ctx.fill();
    // Emerald & cyan geometric mountain peaks
    ctx.fillStyle = '#34d399';
    ctx.beginPath();
    ctx.moveTo(32, 216);
    ctx.lineTo(98, 112);
    ctx.lineTo(164, 216);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#38bdf8';
    ctx.beginPath();
    ctx.moveTo(108, 216);
    ctx.lineTo(168, 134);
    ctx.lineTo(224, 216);
    ctx.closePath();
    ctx.fill();
    // Crisp footer caption
    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 20px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('PNG · 4K', 128, 256);
  } else if (type === 'video') {
    ctx.fillStyle = '#0f172a';
    drawRoundedRect(ctx, 12, 38, 232, 240, 18);
    ctx.fill();
    ctx.strokeStyle = '#f43f5e';
    ctx.lineWidth = 6;
    drawRoundedRect(ctx, 16, 42, 224, 232, 16);
    ctx.stroke();
    // Film sprocket holes top/bottom
    ctx.fillStyle = '#334155';
    for (let i = 0; i < 6; i++) {
      ctx.fillRect(30 + i * 34, 52, 18, 12);
      ctx.fillRect(30 + i * 34, 250, 18, 12);
    }
    // Red cinema screen + play triangle
    ctx.fillStyle = '#881337';
    drawRoundedRect(ctx, 32, 78, 192, 140, 10);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(106, 118);
    ctx.lineTo(106, 178);
    ctx.lineTo(162, 148);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#fda4af';
    ctx.font = 'bold 18px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('MP4 · 4K 60FPS', 128, 240);
  } else if (type === 'code') {
    ctx.fillStyle = '#091521';
    drawRoundedRect(ctx, 14, 18, 228, 284, 18);
    ctx.fill();
    ctx.strokeStyle = '#22d3ee';
    ctx.lineWidth = 6;
    drawRoundedRect(ctx, 18, 22, 220, 276, 16);
    ctx.stroke();
    // Top window dots
    ['#f43f5e', '#fbbf24', '#10b981'].forEach((c, i) => {
      ctx.fillStyle = c;
      ctx.beginPath();
      ctx.arc(46 + i * 20, 48, 6, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.fillStyle = '#22d3ee';
    ctx.font = 'bold 42px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('</>', 128, 118);
    // Syntax highlighted lines
    const synColors = ['#34d399', '#fbbf24', '#38bdf8', '#c084fc', '#e2e8f0'];
    for (let i = 0; i < 5; i++) {
      ctx.fillStyle = synColors[i];
      const indent = (i % 3) * 16;
      drawRoundedRect(ctx, 36 + indent, 144 + i * 26, 172 - indent - (i % 2) * 28, 11, 4);
      ctx.fill();
    }
  } else if (type === 'spreadsheet') {
    ctx.fillStyle = '#ecfdf5';
    drawRoundedRect(ctx, 14, 20, 228, 280, 16);
    ctx.fill();
    ctx.fillStyle = '#059669';
    drawRoundedRect(ctx, 26, 32, 204, 58, 10);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 30px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('CSV / DATA', 128, 71);
    // Grid cells
    ctx.strokeStyle = '#6ee7b7';
    ctx.lineWidth = 3;
    for (let r = 0; r < 5; r++) {
      for (let c = 0; c < 3; c++) {
        ctx.fillStyle = r % 2 === 0 ? '#d1fae5' : '#ffffff';
        ctx.fillRect(30 + c * 65, 104 + r * 34, 60, 28);
        ctx.strokeRect(30 + c * 65, 104 + r * 34, 60, 28);
      }
    }
  } else if (type === 'directory') {
    ctx.fillStyle = '#b45309';
    drawRoundedRect(ctx, 16, 48, 112, 48, 12);
    ctx.fill();
    ctx.fillStyle = '#f59e0b';
    drawRoundedRect(ctx, 16, 76, 224, 206, 18);
    ctx.fill();
    ctx.fillStyle = '#fef3c7';
    drawRoundedRect(ctx, 32, 96, 192, 18, 6);
    ctx.fill();
    ctx.fillStyle = '#451a03';
    ctx.font = 'bold 42px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('DIR', 128, 188);
    ctx.font = 'bold 17px monospace';
    ctx.fillText(shortTitle.slice(0, 16), 128, 232);
  } else {
    // OFFICIAL COMPANY LOGOS — Crisp Rounded App Icon Tiles (Square 256x256 centered in 256x320)
    const padX = 16;
    const padY = 32;
    const size = 224;
    const cx = 128;
    const cy = padY + size / 2;

    if (type === 'social_facebook') {
      ctx.fillStyle = '#1877F2';
      drawRoundedRect(ctx, padX, padY, size, size, 48);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.font = '900 186px system-ui, -apple-system, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('f', cx + 12, cy + 78);
    } else if (type === 'social_tiktok') {
      ctx.fillStyle = '#010101';
      drawRoundedRect(ctx, padX, padY, size, size, 48);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.22)';
      ctx.lineWidth = 4;
      drawRoundedRect(ctx, padX + 2, padY + 2, size - 4, size - 4, 46);
      ctx.stroke();
      const drawNote = (ox: number, oy: number, color: string) => {
        ctx.fillStyle = color;
        ctx.strokeStyle = color;
        ctx.lineWidth = 22;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.arc(cx - 18 + ox, cy + 36 + oy, 30, 0.35, Math.PI * 1.65);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(cx + 12 + ox, cy + 36 + oy);
        ctx.lineTo(cx + 12 + ox, cy - 58 + oy);
        ctx.quadraticCurveTo(cx + 22 + ox, cy - 18 + oy, cx + 56 + ox, cy - 14 + oy);
        ctx.stroke();
      };
      drawNote(-7, -5, '#25F4EE');
      drawNote(7, 5, '#FE2C55');
      drawNote(0, 0, '#FFFFFF');
    } else if (type === 'social_youtube') {
      ctx.fillStyle = '#FF0000';
      drawRoundedRect(ctx, padX, padY + 26, size, size - 52, 46);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.moveTo(cx - 28, cy - 38);
      ctx.lineTo(cx - 28, cy + 38);
      ctx.lineTo(cx + 42, cy);
      ctx.closePath();
      ctx.fill();
    } else if (type === 'social_instagram') {
      const grad = ctx.createRadialGradient(padX + 42, padY + size - 16, 16, cx, cy, size * 0.95);
      grad.addColorStop(0, '#FDF497');
      grad.addColorStop(0.25, '#FD5949');
      grad.addColorStop(0.62, '#D6249F');
      grad.addColorStop(1, '#285AEB');
      ctx.fillStyle = grad;
      drawRoundedRect(ctx, padX, padY, size, size, 52);
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 14;
      drawRoundedRect(ctx, padX + 36, padY + 36, size - 72, size - 72, 36);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx, cy, 36, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(cx + 46, cy - 46, 10, 0, Math.PI * 2);
      ctx.fill();
    } else if (type === 'social_x') {
      ctx.fillStyle = '#09090B';
      drawRoundedRect(ctx, padX, padY, size, size, 48);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.28)';
      ctx.lineWidth = 4;
      drawRoundedRect(ctx, padX + 2, padY + 2, size - 4, size - 4, 46);
      ctx.stroke();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 16;
      ctx.beginPath();
      ctx.moveTo(cx - 50, cy - 54);
      ctx.lineTo(cx + 50, cy + 54);
      ctx.moveTo(cx + 48, cy - 54);
      ctx.lineTo(cx - 48, cy + 54);
      ctx.stroke();
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.moveTo(cx - 32, cy - 54);
      ctx.lineTo(cx + 32, cy + 54);
      ctx.stroke();
    } else if (type === 'social_linkedin') {
      ctx.fillStyle = '#0A66C2';
      drawRoundedRect(ctx, padX, padY, size, size, 44);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.font = '900 132px system-ui, -apple-system, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('in', cx, cy + 48);
    } else if (type === 'social_github') {
      ctx.fillStyle = '#161B22';
      drawRoundedRect(ctx, padX, padY, size, size, 48);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.22)';
      ctx.lineWidth = 4;
      drawRoundedRect(ctx, padX + 2, padY + 2, size - 4, size - 4, 46);
      ctx.stroke();
      // Iconic white circular emblem + cat ears silhouette
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(cx, cy + 6, 62, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#161B22';
      ctx.beginPath();
      ctx.ellipse(cx, cy + 16, 40, 32, 0, 0, Math.PI * 2);
      ctx.fill();
      // Ears
      ctx.beginPath();
      ctx.moveTo(cx - 34, cy - 4);
      ctx.lineTo(cx - 40, cy - 32);
      ctx.lineTo(cx - 14, cy - 16);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(cx + 34, cy - 4);
      ctx.lineTo(cx + 40, cy - 32);
      ctx.lineTo(cx + 14, cy - 16);
      ctx.closePath();
      ctx.fill();
      // Stem
      ctx.fillRect(cx - 14, cy + 40, 28, 32);
    } else if (type === 'social_discord') {
      ctx.fillStyle = '#5865F2';
      drawRoundedRect(ctx, padX, padY, size, size, 48);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      drawRoundedRect(ctx, cx - 58, cy - 38, 116, 78, 30);
      ctx.fill();
      ctx.fillStyle = '#5865F2';
      ctx.beginPath();
      ctx.arc(cx - 22, cy + 2, 13, 0, Math.PI * 2);
      ctx.arc(cx + 22, cy + 2, 13, 0, Math.PI * 2);
      ctx.fill();
    } else if (type === 'social_slack') {
      ctx.fillStyle = '#1a1026';
      drawRoundedRect(ctx, padX, padY, size, size, 48);
      ctx.fill();
      // 4-color Slack hash bars
      const bars: [number, number, number, number, string][] = [
        [cx - 56, cy - 22, 46, 18, '#36C5F0'],
        [cx + 10, cy - 56, 18, 46, '#2EB67D'],
        [cx + 10, cy + 4, 46, 18, '#ECB22E'],
        [cx - 28, cy + 10, 18, 46, '#E01E5A'],
      ];
      bars.forEach(([bx, by, bw, bh, col]) => {
        ctx.fillStyle = col;
        drawRoundedRect(ctx, bx, by, bw, bh, 9);
        ctx.fill();
      });
    } else if (type === 'social_spotify') {
      ctx.fillStyle = '#1DB954';
      ctx.beginPath();
      ctx.arc(cx, cy, 108, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#09090B';
      ctx.lineCap = 'round';
      [
        { r: 78, y: cy + 36, lw: 16 },
        { r: 64, y: cy + 54, lw: 14 },
        { r: 50, y: cy + 72, lw: 12 },
      ].forEach((a) => {
        ctx.lineWidth = a.lw;
        ctx.beginPath();
        ctx.arc(cx, a.y, a.r, Math.PI * 1.24, Math.PI * 1.76);
        ctx.stroke();
      });
    } else if (type === 'social_gdrive') {
      ctx.fillStyle = '#0f172a';
      drawRoundedRect(ctx, padX, padY, size, size, 48);
      ctx.fill();
      // Classic 3-stripe Google Drive geometric ribbon
      ctx.fillStyle = '#0F9D58';
      ctx.beginPath();
      ctx.moveTo(cx - 12, cy - 62);
      ctx.lineTo(cx - 72, cy + 42);
      ctx.lineTo(cx - 40, cy + 62);
      ctx.lineTo(cx + 18, cy - 42);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#F4B400';
      ctx.beginPath();
      ctx.moveTo(cx - 12, cy - 62);
      ctx.lineTo(cx + 22, cy - 62);
      ctx.lineTo(cx + 76, cy + 32);
      ctx.lineTo(cx + 42, cy + 32);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#4285F4';
      ctx.beginPath();
      ctx.moveTo(cx - 42, cy + 30);
      ctx.lineTo(cx + 76, cy + 30);
      ctx.lineTo(cx + 58, cy + 62);
      ctx.lineTo(cx - 60, cy + 62);
      ctx.closePath();
      ctx.fill();
    } else if (type === 'social_stripe') {
      ctx.fillStyle = '#635BFF';
      drawRoundedRect(ctx, padX, padY, size, size, 48);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.font = '900 156px system-ui, -apple-system, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('S', cx, cy + 56);
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

// ============================================================================
// PROCEDURAL 3D RIG FACTORIES (GROUNDED, ZERO LASERS, BIPEDAL BOTS & PURE FILES)
// ============================================================================

function tagActorTree(root: THREE.Object3D, actorId: string) {
  root.userData.autonomousActorId = actorId;
  root.traverse((c) => {
    c.userData.autonomousActorId = actorId;
  });
}

function createActorNightAppearance(
  root: THREE.Group,
  eyeMaterial: THREE.MeshStandardMaterial,
  glowMaterials: THREE.MeshStandardMaterial[],
  colorHex: string,
  hasFlashlight: boolean,
  emitterPosition: [number, number, number]
): ActorNightAppearance {
  const emitterMaterial = new THREE.MeshStandardMaterial({
    color: colorHex,
    emissive: colorHex,
    emissiveIntensity: 0.65,
    metalness: 0.35,
    roughness: 0.18,
  });
  const emitter = new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 8), emitterMaterial);
  emitter.position.set(...emitterPosition);
  root.add(emitter);
  glowMaterials.push(emitterMaterial);

  let spotlight: THREE.SpotLight | null = null;
  let beamMaterial: THREE.MeshBasicMaterial | null = null;
  if (hasFlashlight) {
    spotlight = new THREE.SpotLight(colorHex, 0, 8, Math.PI / 8, 0.82, 1.6);
    spotlight.position.set(...emitterPosition);
    spotlight.castShadow = false;
    spotlight.target.position.set(
      emitterPosition[0] + 0.05,
      emitterPosition[1] - 0.18,
      emitterPosition[2] + 7
    );
    root.add(spotlight, spotlight.target);

    beamMaterial = new THREE.MeshBasicMaterial({
      color: colorHex,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
      toneMapped: false,
    });
    const beam = new THREE.Mesh(new THREE.ConeGeometry(0.62, 4.6, 12, 1, true), beamMaterial);
    beam.rotation.x = -Math.PI / 2;
    beam.position.set(emitterPosition[0] + 0.05, emitterPosition[1] - 0.08, emitterPosition[2] + 2.3);
    root.add(beam);
  }

  return {
    eyeMaterial,
    glowMaterials,
    glowBaseIntensities: glowMaterials.map((material) => material.emissiveIntensity),
    spotlight,
    beamMaterial,
  };
}

function updateActorNightAppearance(
  appearance: ActorNightAppearance,
  nightFactor: number,
  elapsed: number
) {
  const pulse = 0.82 + (Math.sin(elapsed * 3.2) + 1) * 0.09;
  appearance.glowMaterials.forEach((material, index) => {
    const nightBoost = index === 0 ? 1.25 : index === 2 ? 3.5 : 0.85;
    material.emissiveIntensity =
      appearance.glowBaseIntensities[index] * (1 + nightFactor * nightBoost) * pulse;
  });
  appearance.eyeMaterial.emissiveIntensity = (0.9 + nightFactor * 2.8) * pulse;
  if (appearance.spotlight) {
    appearance.spotlight.intensity = nightFactor * 2.4 * pulse;
  }
  if (appearance.beamMaterial) {
    appearance.beamMaterial.opacity = nightFactor * 0.12 * pulse;
  }
}

/**
 * VIBRANT GLOWING DIGITAL CITIZEN RIG — Supports BOTH Digital Citizen Archetypes:
 *  1. 'ribbon_spiral': Luminous glowing colorful helical-filament Light Beings (now walking with articulated stride!)
 *  2. 'hollow_neural': Glowing translucent hollow neural Light Beings with luminous spine & heart crystal
 * Both glow in rich saturated colors (NEVER washed-out white!) and tilt their heads up to Agent Lee!
 */
function createHollowLightBeingRig(
  actorId: string,
  colorHex: string,
  style: 'ribbon_spiral' | 'hollow_neural' = 'hollow_neural',
  hasFlashlight = false
): {
  root: THREE.Group;
  headPivot: THREE.Object3D;
  leftLeg: THREE.Object3D;
  rightLeg: THREE.Object3D;
  leftArm: THREE.Object3D;
  rightArm: THREE.Object3D;
  halo: THREE.Object3D;
  cargoMesh: THREE.Object3D;
  workRing: THREE.Object3D;
  nightAppearance: ActorNightAppearance;
} {
  const root = new THREE.Group();
  root.scale.setScalar(1.0);

  const shellMat = new THREE.MeshPhysicalMaterial({
    color: colorHex,
    emissive: colorHex,
    emissiveIntensity: 1.15,
    roughness: 0.14,
    metalness: 0.18,
    transparent: true,
    opacity: style === 'ribbon_spiral' ? 0.34 : 0.44,
    depthWrite: false,
    side: THREE.DoubleSide,
  });

  const wireMat = new THREE.MeshBasicMaterial({
    color: colorHex,
    wireframe: true,
    transparent: true,
    opacity: 0.65,
  });

  const ribMat = new THREE.MeshStandardMaterial({
    color: colorHex,
    emissive: colorHex,
    emissiveIntensity: 2.35,
    roughness: 0.12,
    metalness: 0.32,
  });

  // Vibrant colored ground glow aura ring
  const baseGlow = new THREE.Mesh(
    new THREE.RingGeometry(0.24, 0.48, 24),
    new THREE.MeshBasicMaterial({
      color: colorHex,
      transparent: true,
      opacity: 0.72,
      side: THREE.DoubleSide,
      depthWrite: false,
    })
  );
  baseGlow.rotation.x = -Math.PI / 2;
  baseGlow.position.y = 0.04;
  root.add(baseGlow);

  // Articulated Luminous Legs (BOTH styles walk smoothly across the city!)
  const makeLeg = (x: number) => {
    const pivot = new THREE.Group();
    pivot.position.set(x, 0.88, 0);
    const legGeo = new THREE.CylinderGeometry(0.085, 0.06, 0.84, 10);
    const legMesh = new THREE.Mesh(legGeo, shellMat);
    legMesh.position.y = -0.42;
    const legRib = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.022, 0.82, 6), ribMat);
    legRib.position.y = -0.42;
    pivot.add(legMesh, legRib);
    root.add(pivot);
    return pivot;
  };
  const leftLeg = makeLeg(-0.13);
  const rightLeg = makeLeg(0.13);

  // Torso Silhouette (Ribbon Spiral weaves glowing colored helical strands; Hollow Neural shows glowing wireframe + spine)
  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.16, 0.68, 14, 1, true), shellMat);
  torso.position.y = 1.24;
  const spine = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.64, 8), ribMat);
  spine.position.y = 1.24;
  const heartCore = new THREE.Mesh(new THREE.OctahedronGeometry(0.105, 0), ribMat);
  heartCore.position.set(0, 1.34, 0.04);
  root.add(torso, spine, heartCore);

  if (style === 'ribbon_spiral') {
    // 4 Glowing Colored Helical Light Ribbons wrapping the body (vibrant color, NEVER plain white!)
    for (let s = 0; s < 4; s++) {
      const phase = (s * Math.PI * 2) / 4;
      const pts: THREE.Vector3[] = [];
      for (let k = 0; k <= 12; k++) {
        const t = k / 12;
        const y = 0.42 + t * 1.26;
        const r = 0.24 + Math.sin(t * Math.PI) * 0.08;
        const ang = phase + t * Math.PI * 2.8;
        pts.push(new THREE.Vector3(Math.cos(ang) * r, y, Math.sin(ang) * r));
      }
      const tubeGeo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 18, 0.02, 5, false);
      root.add(new THREE.Mesh(tubeGeo, ribMat));
    }
  } else {
    const torsoWire = new THREE.Mesh(new THREE.CylinderGeometry(0.245, 0.165, 0.68, 10, 2, true), wireMat);
    torsoWire.position.y = 1.24;
    root.add(torsoWire);
  }

  // Luminous Collar Ring
  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.23, 0.025, 8, 22), ribMat);
  collar.rotation.x = Math.PI / 2;
  collar.position.y = 1.56;
  root.add(collar);

  // Articulated Head Pivot so citizens visibly TILT HEADS UP to look at hovering Agent Lee!
  const headPivot = new THREE.Group();
  headPivot.position.set(0, 1.66, 0);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.19, 16, 14), shellMat);
  head.scale.set(0.92, 1.08, 0.96);
  head.position.y = 0.14;
  const eyeMat = new THREE.MeshStandardMaterial({
    color: colorHex,
    emissive: colorHex,
    emissiveIntensity: 0.9,
    metalness: 0.22,
    roughness: 0.16,
  });
  const eyeGeo = new THREE.SphereGeometry(0.035, 8, 6);
  const leftEye = new THREE.Mesh(eyeGeo, eyeMat);
  leftEye.position.set(-0.072, 0.16, 0.164);
  const rightEye = new THREE.Mesh(eyeGeo, eyeMat);
  rightEye.position.set(0.072, 0.16, 0.164);
  const headRing = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.018, 8, 24), ribMat);
  headRing.position.y = 0.14;
  const mindCore = new THREE.Mesh(new THREE.SphereGeometry(0.074, 10, 8), ribMat);
  mindCore.position.y = 0.15;
  headPivot.add(head, headRing, mindCore, leftEye, rightEye);
  if (style === 'hollow_neural') {
    const headWire = new THREE.Mesh(new THREE.SphereGeometry(0.195, 10, 8), wireMat);
    headWire.scale.set(0.92, 1.08, 0.96);
    headWire.position.y = 0.14;
    headPivot.add(headWire);
  }
  root.add(headPivot);

  // Articulated Arms
  const makeArm = (x: number) => {
    const pivot = new THREE.Group();
    pivot.position.set(x, 1.5, 0);
    const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.048, 0.62, 10), shellMat);
    arm.position.y = -0.31;
    const armRib = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.018, 0.6, 6), ribMat);
    armRib.position.y = -0.31;
    pivot.add(arm, armRib);
    root.add(pivot);
    return pivot;
  };
  const leftArm = makeArm(-0.29);
  const rightArm = makeArm(0.29);

  // Subtle colored halo crest on ribbon citizens
  const halo = new THREE.Group();
  halo.position.y = 2.08;
  const haloRing = new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.018, 8, 24), ribMat);
  haloRing.rotation.x = Math.PI / 2 - 0.16;
  halo.add(haloRing);
  halo.visible = style === 'ribbon_spiral';
  root.add(halo);

  // Carried Cargo Module
  const cargoMesh = new THREE.Group();
  const cargoBox = new THREE.Mesh(
    new THREE.BoxGeometry(0.36, 0.28, 0.36),
    new THREE.MeshStandardMaterial({
      color: '#f5c352',
      emissive: '#f59e0b',
      emissiveIntensity: 0.95,
      metalness: 0.72,
      roughness: 0.24,
    })
  );
  cargoMesh.add(cargoBox);
  cargoMesh.position.set(0, 1.16, 0.38);
  cargoMesh.visible = false;
  root.add(cargoMesh);

  // Ground Work Ring (visible during active work OR receiving Agent Lee's directive ray)
  const workRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.68, 0.032, 8, 28),
    new THREE.MeshBasicMaterial({
      color: colorHex,
      transparent: true,
      opacity: 0.82,
    })
  );
  workRing.rotation.x = Math.PI / 2;
  workRing.position.y = 0.09;
  workRing.visible = false;
  root.add(workRing);

  const nightAppearance = createActorNightAppearance(
    root,
    eyeMat,
    [shellMat, ribMat, eyeMat],
    colorHex,
    hasFlashlight,
    [0.3, 1.08, 0.22]
  );
  tagActorTree(root, actorId);
  return {
    root,
    headPivot,
    leftLeg,
    rightLeg,
    leftArm,
    rightArm,
    halo,
    cargoMesh,
    workRing,
    nightAppearance,
  };
}

/**
 * THE ONE AND ONLY SOVEREIGN AGENT LEE RIG — EXTREMELY DISTINCT HYBRID OF BOTH DIGITAL CITIZEN TYPES!
 *  • Blends Hollow Sculpted Sovereign Neural Body + Interwoven Dual-Color Gold & Emerald Helical Energy Filaments
 *  • Larger Heroic Stature (1.75x), Radiant Wing-Ribbons, Triple Counter-Rotating Sovereign Astral Halos,
 *    Crystalline Starlight Core & Hovering Center-Board Presence!
 */
function createUniqueSovereignAgentLeeRig(actorId: string): {
  root: THREE.Group;
  halo: THREE.Object3D;
  haloOuter: THREE.Object3D;
  haloMid: THREE.Object3D;
  corePrism: THREE.Object3D;
  wingLeft: THREE.Object3D;
  wingRight: THREE.Object3D;
  leftLeg: THREE.Object3D;
  rightLeg: THREE.Object3D;
  leftArm: THREE.Object3D;
  rightArm: THREE.Object3D;
} {
  const root = new THREE.Group();
  root.scale.setScalar(1.75);

  const goldFilamentMat = new THREE.MeshStandardMaterial({
    color: '#fef08a',
    emissive: '#f59e0b',
    emissiveIntensity: 2.75,
    roughness: 0.1,
    metalness: 0.65,
  });
  const emeraldFilamentMat = new THREE.MeshStandardMaterial({
    color: '#6ee7b7',
    emissive: '#10b981',
    emissiveIntensity: 2.55,
    roughness: 0.12,
    metalness: 0.45,
  });
  const cyanHaloMat = new THREE.MeshStandardMaterial({
    color: '#7dd3fc',
    emissive: '#0ea5e9',
    emissiveIntensity: 2.2,
    roughness: 0.12,
    metalness: 0.5,
  });
  const sovereignShellMat = new THREE.MeshPhysicalMaterial({
    color: '#10b981',
    emissive: '#f59e0b',
    emissiveIntensity: 1.05,
    roughness: 0.1,
    metalness: 0.35,
    transparent: true,
    opacity: 0.42,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const neuralWireMat = new THREE.MeshBasicMaterial({
    color: '#fde68a',
    wireframe: true,
    transparent: true,
    opacity: 0.55,
  });

  // Hovering Sovereign Levitation Aura Discs underneath Agent Lee
  const levRing1 = new THREE.Mesh(new THREE.TorusGeometry(0.72, 0.028, 10, 36), goldFilamentMat);
  levRing1.rotation.x = Math.PI / 2;
  levRing1.position.y = 0.08;
  const levRing2 = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.022, 8, 28), emeraldFilamentMat);
  levRing2.rotation.x = Math.PI / 2;
  levRing2.position.y = -0.1;
  root.add(levRing1, levRing2);

  // 1. Hollow Sculpted Sovereign Neural Body (Half of the Blend!)
  const makeLeg = (x: number) => {
    const pivot = new THREE.Group();
    pivot.position.set(x, 0.92, 0);
    const shell = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.062, 0.88, 12), sovereignShellMat);
    shell.position.y = -0.44;
    const rib = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.024, 0.86, 8), goldFilamentMat);
    rib.position.y = -0.44;
    pivot.add(shell, rib);
    root.add(pivot);
    return pivot;
  };
  const leftLeg = makeLeg(-0.14);
  const rightLeg = makeLeg(0.14);

  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.17, 0.76, 16, 1, true), sovereignShellMat);
  torso.position.y = 1.3;
  const torsoWire = new THREE.Mesh(new THREE.CylinderGeometry(0.29, 0.175, 0.76, 12, 3, true), neuralWireMat);
  torsoWire.position.y = 1.3;
  const spine = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.044, 0.74, 8), goldFilamentMat);
  spine.position.y = 1.3;

  // Radiant Starlight Sovereign Core Prism (Source of the World-Wide Broadcast Rays!)
  const corePrism = new THREE.Mesh(new THREE.OctahedronGeometry(0.18, 0), goldFilamentMat);
  corePrism.position.set(0, 1.38, 0.05);
  root.add(torso, torsoWire, spine, corePrism);

  // 2. Interwoven Dual-Color Gold & Emerald Helical Light Filaments (Second Half of the Blend!)
  for (let s = 0; s < 6; s++) {
    const phase = (s * Math.PI * 2) / 6;
    const pts: THREE.Vector3[] = [];
    for (let k = 0; k <= 16; k++) {
      const t = k / 16;
      const y = 0.28 + t * 1.52;
      const r = 0.25 + Math.sin(t * Math.PI) * 0.14;
      const ang = phase + t * Math.PI * 3.4;
      pts.push(new THREE.Vector3(Math.cos(ang) * r, y, Math.sin(ang) * r));
    }
    const tubeGeo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 22, 0.022, 6, false);
    root.add(new THREE.Mesh(tubeGeo, s % 2 === 0 ? goldFilamentMat : emeraldFilamentMat));
  }

  // Sweeping Sovereign Wing-Ribbons (Exclusive to Agent Lee!)
  const buildWingRibbon = (side: -1 | 1) => {
    const wg = new THREE.Group();
    wg.position.set(side * 0.24, 1.56, -0.14);
    for (let strand = 0; strand < 3; strand++) {
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 0, 0),
        new THREE.Vector3(side * (0.45 + strand * 0.14), 0.18 - strand * 0.16, -0.18),
        new THREE.Vector3(side * (0.86 + strand * 0.18), -0.18 - strand * 0.22, -0.34),
        new THREE.Vector3(side * (0.62 + strand * 0.1), -0.78 - strand * 0.16, -0.22),
      ]);
      wg.add(
        new THREE.Mesh(
          new THREE.TubeGeometry(curve, 18, 0.024 - strand * 0.004, 6, false),
          strand === 0 ? goldFilamentMat : strand === 1 ? emeraldFilamentMat : cyanHaloMat
        )
      );
    }
    root.add(wg);
    return wg;
  };
  const wingLeft = buildWingRibbon(-1);
  const wingRight = buildWingRibbon(1);

  // Regal Collar & Faceless Luminous Sovereign Head
  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.032, 10, 28), goldFilamentMat);
  collar.rotation.x = Math.PI / 2;
  collar.position.y = 1.66;
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.21, 18, 16), sovereignShellMat);
  head.scale.set(0.92, 1.1, 0.96);
  head.position.y = 1.94;
  const headWire = new THREE.Mesh(new THREE.SphereGeometry(0.218, 12, 10), neuralWireMat);
  headWire.scale.set(0.92, 1.1, 0.96);
  headWire.position.y = 1.94;
  const mindStar = new THREE.Mesh(new THREE.OctahedronGeometry(0.095, 0), emeraldFilamentMat);
  mindStar.position.y = 1.95;
  root.add(collar, head, headWire, mindStar);

  // Articulated Sovereign Arms
  const makeArm = (x: number) => {
    const pivot = new THREE.Group();
    pivot.position.set(x, 1.6, 0);
    const shell = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.052, 0.68, 10), sovereignShellMat);
    shell.position.y = -0.34;
    const rib = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.02, 0.66, 8), emeraldFilamentMat);
    rib.position.y = -0.34;
    const palmOrb = new THREE.Mesh(new THREE.SphereGeometry(0.068, 10, 8), goldFilamentMat);
    palmOrb.position.y = -0.68;
    pivot.add(shell, rib, palmOrb);
    root.add(pivot);
    return pivot;
  };
  const leftArm = makeArm(-0.34);
  const rightArm = makeArm(0.34);

  // Triple Counter-Rotating Sovereign Astral Halos (Crown + Shoulder + Outer Celestial Orbit)
  const halo = new THREE.Group();
  halo.position.y = 2.26;
  const crownRing = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.028, 10, 36), goldFilamentMat);
  crownRing.rotation.x = Math.PI / 2 - 0.14;
  halo.add(crownRing);

  const haloMid = new THREE.Group();
  haloMid.position.y = 1.48;
  const midRing = new THREE.Mesh(new THREE.TorusGeometry(0.78, 0.022, 10, 42), emeraldFilamentMat);
  midRing.rotation.set(Math.PI / 2 - 0.42, 0.28, 0);
  haloMid.add(midRing);

  const haloOuter = new THREE.Group();
  haloOuter.position.y = 1.48;
  const outerRing = new THREE.Mesh(new THREE.TorusGeometry(1.06, 0.018, 10, 48), cyanHaloMat);
  outerRing.rotation.set(Math.PI / 2 + 0.36, -0.25, 0.18);
  haloOuter.add(outerRing);

  root.add(halo, haloMid, haloOuter);

  tagActorTree(root, actorId);
  return {
    root,
    halo,
    haloOuter,
    haloMid,
    corePrism,
    wingLeft,
    wingRight,
    leftLeg,
    rightLeg,
    leftArm,
    rightArm,
  };
}

/**
 * BIPEDAL HUMANOID SECURITY & HEALTH/MEDIC BOTS (Walking Androids — NOT Vehicles! Zero Lasers!)
 */
function createHumanoidBotRig(
  actorId: string,
  kind: 'security_bot' | 'medic_bot',
  hasFlashlight = false
): {
  root: THREE.Group;
  headPivot: THREE.Object3D;
  leftLeg: THREE.Object3D;
  rightLeg: THREE.Object3D;
  leftArm: THREE.Object3D;
  rightArm: THREE.Object3D;
  emblemBeacon: THREE.Object3D;
  nightAppearance: ActorNightAppearance;
} {
  const root = new THREE.Group();
  const isSecurity = kind === 'security_bot';

  const armorMat = new THREE.MeshStandardMaterial({
    color: isSecurity ? '#1e293b' : '#f1f5f9',
    emissive: isSecurity ? '#075985' : '#047857',
    emissiveIntensity: 0.28,
    metalness: isSecurity ? 0.84 : 0.42,
    roughness: isSecurity ? 0.24 : 0.26,
  });
  const jointMat = new THREE.MeshStandardMaterial({
    color: isSecurity ? '#0f172a' : '#334155',
    metalness: 0.75,
    roughness: 0.35,
  });
  const accentMat = new THREE.MeshStandardMaterial({
    color: isSecurity ? '#38bdf8' : '#10b981',
    emissive: isSecurity ? '#0284c7' : '#059669',
    emissiveIntensity: 1.75,
    roughness: 0.16,
  });
  const trimMat = new THREE.MeshStandardMaterial({
    color: isSecurity ? '#f5c352' : '#ef4444',
    emissive: isSecurity ? '#d97706' : '#dc2626',
    emissiveIntensity: 0.9,
    metalness: 0.78,
    roughness: 0.22,
  });

  // Ground contact ring
  const footRing = new THREE.Mesh(
    new THREE.RingGeometry(0.28, 0.42, 20),
    new THREE.MeshBasicMaterial({
      color: isSecurity ? '#38bdf8' : '#10b981',
      transparent: true,
      opacity: 0.45,
      side: THREE.DoubleSide,
      depthWrite: false,
    })
  );
  footRing.rotation.x = -Math.PI / 2;
  footRing.position.y = 0.03;
  root.add(footRing);

  // Articulated Bipedal Robotic Legs (Walks on foot!)
  const makeLeg = (x: number) => {
    const pivot = new THREE.Group();
    pivot.position.set(x, 0.84, 0);
    const thigh = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.42, 0.2), armorMat);
    thigh.position.y = -0.21;
    const knee = new THREE.Mesh(new THREE.SphereGeometry(0.1, 10, 8), jointMat);
    knee.position.y = -0.42;
    const shin = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.36, 0.19), armorMat);
    shin.position.y = -0.62;
    const boot = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.11, 0.32), jointMat);
    boot.position.set(0, -0.78, 0.05);
    pivot.add(thigh, knee, shin, boot);
    root.add(pivot);
    return pivot;
  };
  const leftLeg = makeLeg(-0.17);
  const rightLeg = makeLeg(0.17);

  // Pelvis & Armored Torso
  const pelvis = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.18, 0.28), jointMat);
  pelvis.position.y = 0.92;
  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.6, 0.34), armorMat);
  torso.position.y = 1.3;
  const backpack = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.48, 0.18), jointMat);
  backpack.position.set(0, 1.32, -0.24);
  root.add(pelvis, torso, backpack);

  // Shoulder Pauldrons
  const pauldronGeo = new THREE.BoxGeometry(0.22, 0.18, 0.34);
  const leftPauldron = new THREE.Mesh(pauldronGeo, armorMat);
  leftPauldron.position.set(-0.37, 1.54, 0);
  const rightPauldron = new THREE.Mesh(pauldronGeo, armorMat);
  rightPauldron.position.set(0.37, 1.54, 0);
  root.add(leftPauldron, rightPauldron);

  // Distinct Chest Insignia & Shoulder Emblem (Security Shield vs Health Medical Cross)
  const emblemBeacon = new THREE.Group();
  if (isSecurity) {
    const shieldPlate = new THREE.Mesh(new THREE.OctahedronGeometry(0.14, 0), trimMat);
    shieldPlate.scale.set(1.0, 1.25, 0.35);
    shieldPlate.position.set(0, 1.34, 0.19);
    const beaconBar = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.06, 0.08), accentMat);
    beaconBar.position.set(0, 1.98, 0);
    emblemBeacon.add(shieldPlate, beaconBar);
  } else {
    // 3D Luminous Medical Cross on chest AND backpack
    const crossH = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.09, 0.06), accentMat);
    const crossV = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.28, 0.06), accentMat);
    const chestCross = new THREE.Group();
    chestCross.position.set(0, 1.34, 0.19);
    chestCross.add(crossH, crossV);
    const backCross = chestCross.clone();
    backCross.position.set(0, 1.34, -0.34);
    const topCrossH = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.06, 0.06), trimMat);
    const topCrossV = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.22, 0.06), trimMat);
    const crownCross = new THREE.Group();
    crownCross.position.set(0, 2.02, 0);
    crownCross.add(topCrossH, topCrossV);
    emblemBeacon.add(chestCross, backCross, crownCross);
  }
  root.add(emblemBeacon);

  // Humanoid Head Pivot + Glowing Visor (tilts UP to look at Agent Lee during Directive Broadcasts!)
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 0.12, 10), jointMat);
  neck.position.y = 1.65;
  const headPivot = new THREE.Group();
  headPivot.position.set(0, 1.68, 0);
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.3, 0.32), armorMat);
  head.position.y = 0.14;
  const visor = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.09, 0.06), accentMat);
  visor.position.set(0, 0.16, 0.15);
  const eyeGeo = new THREE.SphereGeometry(0.033, 8, 6);
  const leftEye = new THREE.Mesh(eyeGeo, accentMat);
  leftEye.position.set(-0.075, 0.16, 0.18);
  const rightEye = new THREE.Mesh(eyeGeo, accentMat);
  rightEye.position.set(0.075, 0.16, 0.18);
  headPivot.add(head, visor, leftEye, rightEye);
  root.add(neck, headPivot);

  // Articulated Robotic Arms
  const makeArm = (x: number) => {
    const pivot = new THREE.Group();
    pivot.position.set(x, 1.48, 0);
    const upper = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.32, 0.15), armorMat);
    upper.position.y = -0.16;
    const elbow = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 8), jointMat);
    elbow.position.y = -0.34;
    const forearm = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.3, 0.14), armorMat);
    forearm.position.y = -0.5;
    pivot.add(upper, elbow, forearm);
    root.add(pivot);
    return pivot;
  };
  const leftArm = makeArm(-0.37);
  const rightArm = makeArm(0.37);

  const nightAppearance = createActorNightAppearance(
    root,
    accentMat,
    [accentMat, trimMat, armorMat],
    isSecurity ? '#38bdf8' : '#10b981',
    hasFlashlight,
    [0.42, 0.88, 0.25]
  );
  tagActorTree(root, actorId);
  return { root, headPivot, leftLeg, rightLeg, leftArm, rightArm, emblemBeacon, nightAppearance };
}

/**
 * PURE 3D FILE / MEDIA / CODE / DIRECTORY / OFFICIAL COMPANY LOGO ROAD TRAVELERS
 * (NO car hulls! Matches the user's attached screenshots image_a58ddb49, image_ae7e10e0, image_45897a3e!)
 */
function createPureDataTravelerRig(
  actorId: string,
  bp: TravelerBlueprint
): { root: THREE.Group; baseHoverY: number } {
  const root = new THREE.Group();
  const isImageFlat = bp.type === 'image';
  const isDirectory = bp.type === 'directory';
  const isSocial = bp.type.startsWith('social_');

  const faceTex = createTravelerCanvasTexture(bp.type, bp.name);
  const faceMat = new THREE.MeshStandardMaterial({
    map: faceTex,
    emissive: '#ffffff',
    emissiveMap: faceTex,
    emissiveIntensity: 0.42,
    roughness: 0.24,
    metalness: 0.12,
  });

  const rimMat = new THREE.MeshStandardMaterial({
    color: bp.accent,
    emissive: bp.accent,
    emissiveIntensity: 0.85,
    metalness: 0.65,
    roughness: 0.24,
  });

  // Subtle ground hover ring underneath (matching image_a58ddb49.png!)
  const ringRadius = isSocial ? 0.62 : 0.68;
  const hoverRing = new THREE.Mesh(
    new THREE.TorusGeometry(ringRadius, 0.042, 8, 28),
    new THREE.MeshBasicMaterial({
      color: bp.accent,
      transparent: true,
      opacity: 0.72,
    })
  );
  hoverRing.rotation.x = Math.PI / 2;
  hoverRing.position.y = 0.08;
  root.add(hoverRing);

  if (isImageFlat) {
    // Sleek angled gliding photo frame (matching image_ae7e10e0.png!)
    const frameBody = new THREE.Mesh(
      new THREE.BoxGeometry(1.18, 0.11, 1.38),
      [rimMat, rimMat, faceMat, rimMat, rimMat, rimMat]
    );
    frameBody.position.y = 0.48;
    frameBody.rotation.x = 0.22;
    root.add(frameBody);
    tagActorTree(root, actorId);
    return { root, baseHoverY: 0.12 };
  }

  if (isDirectory) {
    // True 3D Sculpted Gold Directory Folder with peeking white/emerald file sheets
    const folderMat = new THREE.MeshStandardMaterial({
      color: '#eab308',
      emissive: '#b45309',
      emissiveIntensity: 0.45,
      metalness: 0.78,
      roughness: 0.24,
    });
    const backWall = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.96, 0.09), folderMat);
    backWall.position.set(0, 0.74, -0.14);
    const tab = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.18, 0.09), folderMat);
    tab.position.set(-0.32, 1.28, -0.14);
    const frontWall = new THREE.Mesh(
      new THREE.BoxGeometry(1.18, 0.88, 0.09),
      [folderMat, folderMat, folderMat, folderMat, faceMat, folderMat]
    );
    frontWall.position.set(0, 0.7, 0.14);
    frontWall.rotation.x = 0.14;
    const innerSheet = new THREE.Mesh(
      new THREE.BoxGeometry(1.0, 0.88, 0.05),
      new THREE.MeshStandardMaterial({ color: '#ecfdf5', emissive: '#34d399', emissiveIntensity: 0.35 })
    );
    innerSheet.position.set(0, 0.8, 0);
    root.add(backWall, tab, frontWall, innerSheet);
    tagActorTree(root, actorId);
    return { root, baseHoverY: 0.16 };
  }

  // Prominent Upright 3D Standing Card / File Slab / Official Social Media Company Logo Tile
  // Scaled up 1.48x and brightly emissive so Facebook, TikTok, YouTube, Instagram, X, LinkedIn, GitHub, Discord, Slack, Spotify, Drive & Stripe are unmistakably visible on every road!
  const cardW = isSocial ? 1.62 : 1.38;
  const cardH = isSocial ? 1.68 : 1.72;
  const cardD = isSocial ? 0.24 : 0.18;

  const slab = new THREE.Mesh(
    new THREE.BoxGeometry(cardW, cardH, cardD),
    [rimMat, rimMat, rimMat, rimMat, faceMat, faceMat]
  );
  slab.position.y = 0.34 + cardH * 0.5;
  root.add(slab);

  // Slim metallic side rail trim
  const topCap = new THREE.Mesh(new THREE.BoxGeometry(cardW + 0.06, 0.07, cardD + 0.06), rimMat);
  topCap.position.y = 0.34 + cardH + 0.03;
  root.add(topCap);

  tagActorTree(root, actorId);
  return { root, baseHoverY: 0.16 };
}

function createGoldenPillRig(actorId: string): {
  root: THREE.Group;
  thruster: THREE.Object3D;
} {
  const root = new THREE.Group();

  const goldHullMat = new THREE.MeshStandardMaterial({
    color: '#f5c352',
    emissive: '#b45309',
    emissiveIntensity: 0.55,
    metalness: 0.94,
    roughness: 0.16,
  });
  const canopyMat = new THREE.MeshPhysicalMaterial({
    color: '#06201b',
    emissive: '#10b981',
    emissiveIntensity: 0.65,
    metalness: 0.3,
    roughness: 0.08,
    transmission: 0.2,
  });
  const glowMat = new THREE.MeshBasicMaterial({
    color: '#fde68a',
    transparent: true,
    opacity: 0.88,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });

  const capsule = new THREE.Mesh(new THREE.CapsuleGeometry(0.54, 1.48, 12, 20), goldHullMat);
  capsule.rotation.x = Math.PI / 2;
  capsule.position.y = 0.68;
  root.add(capsule);

  const canopy = new THREE.Mesh(new THREE.SphereGeometry(0.46, 16, 12), canopyMat);
  canopy.scale.set(0.95, 0.56, 1.48);
  canopy.position.set(0, 0.94, 0.24);
  root.add(canopy);

  const wingGeo = new THREE.BoxGeometry(0.66, 0.07, 0.96);
  const leftWing = new THREE.Mesh(wingGeo, goldHullMat);
  leftWing.position.set(-0.74, 0.64, -0.18);
  leftWing.rotation.z = -0.16;
  const rightWing = new THREE.Mesh(wingGeo, goldHullMat);
  rightWing.position.set(0.74, 0.64, -0.18);
  rightWing.rotation.z = 0.16;
  root.add(leftWing, rightWing);

  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(0.57, 0.036, 8, 28),
    new THREE.MeshStandardMaterial({
      color: '#34d399',
      emissive: '#10b981',
      emissiveIntensity: 1.9,
    })
  );
  ring.position.set(0, 0.68, -0.1);
  root.add(ring);

  const thruster = new THREE.Mesh(new THREE.ConeGeometry(0.32, 1.35, 12), glowMat);
  thruster.rotation.x = -Math.PI / 2;
  thruster.position.set(0, 0.68, -1.68);
  root.add(thruster);

  tagActorTree(root, actorId);
  return { root, thruster };
}

// ============================================================================
// INTRICATE TIERED ROAD, HIGHWAY, TRAFFIC LIGHT & STOP SIGN GENERATOR
// ============================================================================

let cachedStopSignTexture: THREE.CanvasTexture | null = null;

function getStopSignTexture(): THREE.CanvasTexture {
  if (cachedStopSignTexture) return cachedStopSignTexture;
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, size, size);
    const cx = size / 2;
    const cy = size / 2;
    const drawOctagon = (rad: number) => {
      ctx.beginPath();
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
        const px = cx + Math.cos(a) * rad;
        const py = cy + Math.sin(a) * rad;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
    };
    drawOctagon(60);
    ctx.fillStyle = '#dc2626';
    ctx.fill();
    drawOctagon(53);
    ctx.lineWidth = 4.5;
    ctx.strokeStyle = '#ffffff';
    ctx.stroke();

    ctx.fillStyle = '#ffffff';
    ctx.font = '900 32px Inter, Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('STOP', cx, cy + 2);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  cachedStopSignTexture = tex;
  return tex;
}

interface Obstacle2D {
  x: number;
  z: number;
  r: number;
  id?: string;
}

function getTierWidth(tier: RoadTier, isHubWorld: boolean): number {
  if (tier === 'highway') return isHubWorld ? 3.35 : 2.85;
  if (tier === 'regular') return isHubWorld ? 2.12 : 1.88;
  return isHubWorld ? 1.32 : 1.2;
}

function tierRank(tier: RoadTier): number {
  return tier === 'highway' ? 3 : tier === 'regular' ? 2 : 1;
}

function segmentToPointDistSq(
  ax: number,
  az: number,
  bx: number,
  bz: number,
  px: number,
  pz: number
): { distSq: number; t: number; closestX: number; closestZ: number } {
  const vx = bx - ax;
  const vz = bz - az;
  const lenSq = vx * vx + vz * vz;
  if (lenSq < 1e-6) {
    return { distSq: (px - ax) ** 2 + (pz - az) ** 2, t: 0, closestX: ax, closestZ: az };
  }
  let t = ((px - ax) * vx + (pz - az) * vz) / lenSq;
  t = Math.max(0, Math.min(1, t));
  const closestX = ax + vx * t;
  const closestZ = az + vz * t;
  const dx = px - closestX;
  const dz = pz - closestZ;
  return { distSq: dx * dx + dz * dz, t, closestX, closestZ };
}

function buildOrganicStreetNetwork(
  objects: PlacedObjectRecord[],
  isHubWorld: boolean,
  environment: WorldEnvironmentPreset
): StreetGraph {
  const nodes: StreetNode[] = [];
  const rawEdges: StreetEdge[] = [];
  const edgeWidthMap = new Map<string, number>();
  const pedestrianOnlyEdgeKeys = new Set<string>();
  const roadGroup = new THREE.Group();
  roadGroup.name = 'OrganicStreetNetwork';

  // Exact-coordinate planar node registry: EVERY intersection shares one clean node
  // (ZERO random nudging, ZERO tangled recursive detours, ZERO dangling dead-end stubs!)
  const addNode = (
    x: number,
    z: number,
    meta?: Partial<StreetNode>,
    snapMergeRadius = 0.72
  ): number => {
    for (let i = 0; i < nodes.length; i++) {
      if (Math.hypot(nodes[i].pos.x - x, nodes[i].pos.z - z) <= snapMergeRadius) {
        if (meta?.control && (!nodes[i].control || meta.control === 'traffic_light')) {
          nodes[i].control = meta.control;
        }
        if (meta?.isInnerCircle) nodes[i].isInnerCircle = true;
        if (meta?.isPortal) {
          nodes[i].isPortal = true;
          nodes[i].portalWorldId = meta.portalWorldId;
          nodes[i].portalWorldName = meta.portalWorldName;
          nodes[i].portalFacingY = meta.portalFacingY;
        }
        if (meta?.isBuildingSite) {
          nodes[i].isBuildingSite = true;
          nodes[i].buildingName = meta.buildingName;
          nodes[i].needsAlignment = meta.needsAlignment;
        }
        return i;
      }
    }
    const id = nodes.length;
    nodes.push({
      id,
      pos: new THREE.Vector3(x, 0, z),
      neighbors: [],
      ...meta,
    });
    return id;
  };

  const edgeRegistry = new Map<string, StreetEdge>();

  const connectDirect = (a: number, b: number, tier: RoadTier) => {
    if (a === b) return;
    if (!nodes[a].neighbors.includes(b)) nodes[a].neighbors.push(b);
    if (!nodes[b].neighbors.includes(a)) nodes[b].neighbors.push(a);

    const key = a < b ? `${a}-${b}` : `${b}-${a}`;
    const w = getTierWidth(tier, isHubWorld);
    const existing = edgeRegistry.get(key);
    if (existing) {
      if (tierRank(tier) > tierRank(existing.tier)) {
        existing.tier = tier;
        existing.width = w;
        edgeWidthMap.set(key, w);
      }
    } else {
      const edge: StreetEdge = { a: Math.min(a, b), b: Math.max(a, b), tier, width: w };
      edgeRegistry.set(key, edge);
      rawEdges.push(edge);
      edgeWidthMap.set(key, w);
    }

    if (!nodes[a].maxTier || tierRank(tier) > tierRank(nodes[a].maxTier!)) {
      nodes[a].maxTier = tier;
    }
    if (!nodes[b].maxTier || tierRank(tier) > tierRank(nodes[b].maxTier!)) {
      nodes[b].maxTier = tier;
    }
  };

  const connectPedestrianOnly = (a: number, b: number) => {
    if (a === b) return;
    if (!nodes[a].neighbors.includes(b)) nodes[a].neighbors.push(b);
    if (!nodes[b].neighbors.includes(a)) nodes[b].neighbors.push(a);
    const key = a < b ? `${a}-${b}` : `${b}-${a}`;
    pedestrianOnlyEdgeKeys.add(key);
    edgeWidthMap.set(key, 0);
  };

  // Wire a closed planar ring cleanly
  const buildRing = (
    coords: [number, number][],
    tier: RoadTier,
    nodeMeta?: (idx: number) => Partial<StreetNode>,
    edgeWaypoints?: Map<number, [number, number][]>
  ): number[] => {
    const ids = coords.map(([x, z], idx) => addNode(x, z, nodeMeta ? nodeMeta(idx) : undefined));
    for (let i = 0; i < ids.length; i++) {
      const waypoints = edgeWaypoints?.get(i);
      if (!waypoints?.length) {
        connectDirect(ids[i], ids[(i + 1) % ids.length], tier);
        continue;
      }
      const route = [ids[i], ...waypoints.map(([x, z]) => addNode(x, z)), ids[(i + 1) % ids.length]];
      for (let point = 0; point < route.length - 1; point++) {
        connectDirect(route[point], route[point + 1], tier);
      }
    }
    return ids;
  };

  // Wire a planar chain cleanly from intersection to intersection
  const buildChain = (
    coords: [number, number][],
    tier: RoadTier,
    nodeMeta?: (idx: number) => Partial<StreetNode>
  ): number[] => {
    const ids = coords.map(([x, z], idx) => addNode(x, z, nodeMeta ? nodeMeta(idx) : undefined));
    for (let i = 0; i < ids.length - 1; i++) {
      connectDirect(ids[i], ids[i + 1], tier);
    }
    return ids;
  };

  if (isHubWorld) {
    // =========================================================================
    // MOTHERBOARD GRAND METROPOLIS — 100% PLANAR, CONNECTED, ZERO-DEAD-END NETWORK
    // Every single road meets cleanly at exact shared vertices (degree >= 3 everywhere!)
    // =========================================================================
    const innerR = 12.4;
    const midR = 33.0;
    const col = 46.0;
    const edge = 59.5;
    const dIn = innerR * Math.SQRT1_2; // 8.768
    const dMid = midR * Math.SQRT1_2;  // 23.335
    const c19 = Math.sqrt(midR * midR - 19.5 * 19.5); // 26.622 — exact circle chord at x/z = ±19.5!

    // 1. INNER SOVEREIGN CIRCLE (R = 12.4 — exact 8 vertices at 0°, 45°, 90°, ... with STOP SIGNS!)
    const innerCoords: [number, number][] = [
      [0, -innerR],
      [dIn, -dIn],
      [innerR, 0],
      [dIn, dIn],
      [0, innerR],
      [-dIn, dIn],
      [-innerR, 0],
      [-dIn, -dIn],
    ];
    buildRing(innerCoords, 'regular', (idx) => ({
      isInnerCircle: true,
      control: idx % 2 === 0 ? 'stop_sign' : 'none',
    }));

    // 2. MID-DISTRICT BELTWAY HIGHWAY (R = 33.0 — 20 exact convex circle vertices sharing EVERY avenue!)
    const midCoords: [number, number][] = [
      [0, -midR],
      [19.5, -c19],
      [dMid, -dMid],
      [c19, -19.5],
      [midR, 0],
      [c19, 19.5],
      [dMid, dMid],
      [19.5, c19],
      [0, midR],
      [-19.5, c19],
      [-dMid, dMid],
      [-c19, 19.5],
      [-midR, 0],
      [-c19, -19.5],
      [-dMid, -dMid],
      [-19.5, -c19],
    ];
    buildRing(midCoords, 'highway', (idx) => ({
      control: idx % 4 === 0 ? 'traffic_light' : idx % 2 === 0 ? 'stop_sign' : 'none',
    }));

    // 3. MID-CITY COLLECTOR SQUARE (±46.0 — 16 exact vertices matching every cross-avenue & diagonal!)
    const collectorCoords: [number, number][] = [
      [0, -col],
      [19.5, -col],
      [col, -col],
      [col, -19.5],
      [col, 0],
      [col, 19.5],
      [col, col],
      [19.5, col],
      [0, col],
      [-10.5, col],
      [-52.5, 38.5],
      [-col, 19.5],
      [-col, 0],
      [-col, -19.5],
      [-col, -col],
      [-19.5, -col],
    ];
    buildRing(
      collectorCoords,
      'regular',
      (idx) => ({
        control: idx % 4 === 0 ? 'traffic_light' : idx % 2 === 0 ? 'stop_sign' : 'none',
      }),
      new Map([[9, [[-10.5, 38.5]]]])
    );

    // 4. OUTER MOTHERBOARD PERIMETER HIGHWAY (±59.5 — 24 exact vertices matching every connector!)
    const perimeterCoords: [number, number][] = [
      [0, -edge],
      [19.5, -edge],
      [col, -edge],
      [edge, -edge],
      [edge, -col],
      [edge, -19.5],
      [edge, 0],
      [edge, 19.5],
      [edge, col],
      [edge, edge],
      [col, edge],
      [19.5, edge],
      [0, edge],
      [-10.5, edge],
      [-19.5, edge],
      [-col, edge],
      [-52.5, edge],
      [-edge, edge],
      [-edge, col],
      [-edge, 19.5],
      [-edge, 0],
      [-edge, -19.5],
      [-edge, -col],
      [-edge, -edge],
      [-col, -edge],
      [-19.5, -edge],
    ];
    buildRing(perimeterCoords, 'highway', (idx) => {
      const [px, pz] = perimeterCoords[idx];
      return Math.abs(px) < 0.5 || Math.abs(pz) < 0.5 ? { control: 'traffic_light' } : {};
    });

    // 5. FOUR GRAND EDGE-TO-EDGE CARDINAL HIGHWAYS (Inner -> Mid -> Collector -> Outer)
    buildChain([[0, -innerR], [0, -midR], [0, -col], [0, -edge]], 'highway');
    buildChain([[0, innerR], [0, midR], [0, col], [0, edge]], 'highway');
    buildChain([[innerR, 0], [midR, 0], [col, 0], [edge, 0]], 'highway');
    buildChain([[-innerR, 0], [-midR, 0], [-col, 0], [-edge, 0]], 'highway');

    // 6. FOUR DIAGONAL PARKWAYS + CLOSED LOCAL BLOCK CONNECTORS (ZERO DEAD ENDS!)
    for (const sx of [-1, 1] as const) {
      for (const sz of [-1, 1] as const) {
        if (sx === -1 && sz === 1) {
          // The north-west diagonal detours around the GPU footprint and rejoins the perimeter.
          buildChain(
            [
              [-dIn, dIn],
              [-dMid, dMid],
              [-23.335, 38.5],
              [-52.5, 38.5],
              [-52.5, edge],
              [-edge, edge],
            ],
            'regular'
          );
        } else {
          buildChain(
            [
              [sx * dIn, sz * dIn],
              [sx * dMid, sz * dMid],
              [sx * col, sz * col],
              [sx * edge, sz * edge],
            ],
            'regular'
          );
        }
        // Exact vertical local avenue x = ±19.5 (Mid Beltway -> Collector Square -> Outer Perimeter)
        if (sx === -1 && sz === 1) {
          buildChain(
            [
              [-19.5, c19],
              [-19.5, 38.5],
              [-10.5, 38.5],
              [-10.5, col],
              [-10.5, edge],
            ],
            'local',
            (idx) => (idx === 3 ? { control: 'stop_sign' } : {})
          );
        } else {
          buildChain(
            [
              [sx * 19.5, sz * c19],
              [sx * 19.5, sz * col],
              [sx * 19.5, sz * edge],
            ],
            'local',
            (idx) => (idx === 1 ? { control: 'stop_sign' } : {})
          );
        }
        // Exact horizontal local avenue z = ±19.5 (Mid Beltway -> Collector Square -> Outer Perimeter)
        buildChain(
          [
            [sx * c19, sz * 19.5],
            [sx * col, sz * 19.5],
            [sx * edge, sz * 19.5],
          ],
          'local',
          (idx) => (idx === 1 ? { control: 'stop_sign' } : {})
        );
        if (sx === -1 && sz === 1) {
          buildChain([[-52.5, 38.5], [-edge, col]], 'regular');
        } else {
          // Outer corner extensions from Collector (±46, ±46) cleanly to Outer Perimeter (±59.5)
          buildChain([[sx * col, sz * col], [sx * col, sz * edge]], 'regular');
          buildChain([[sx * col, sz * col], [sx * edge, sz * col]], 'regular');
        }
      }
    }
  } else {
    // =========================================================================
    // SUB-WORLD 100% PLANAR, CONNECTED, ZERO-DEAD-END SPIDER-RING NETWORK
    // =========================================================================
    const innerR = environment === 'celestial_void' ? 9.8 : 10.6;
    const midR = environment === 'celestial_void' ? 22.8 : 24.5;
    const outerR = environment === 'celestial_void' ? 35.5 : 37.5;

    // 1. Inner Circle (8 exact vertices at 45° steps — outfitted with STOP SIGNS!)
    const innerCoords: [number, number][] = [];
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      innerCoords.push([Math.sin(a) * innerR, -Math.cos(a) * innerR]);
    }
    buildRing(innerCoords, 'regular', (idx) => ({
      isInnerCircle: true,
      control: idx % 2 === 0 ? 'stop_sign' : 'none',
    }));

    // 2. Mid Collector Ring (16 exact vertices at 22.5° steps — aligns with ALL radials!)
    const midCoords: [number, number][] = [];
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      midCoords.push([Math.sin(a) * midR, -Math.cos(a) * midR]);
    }
    buildRing(midCoords, 'regular', (idx) => ({
      control: idx % 4 === 0 ? 'traffic_light' : idx % 2 === 0 ? 'stop_sign' : 'none',
    }));

    // 3. Outer Perimeter Highway Ring (16 exact matching vertices at 22.5° steps!)
    const outerCoords: [number, number][] = [];
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      outerCoords.push([Math.sin(a) * outerR, -Math.cos(a) * outerR]);
    }
    buildRing(outerCoords, 'highway', (idx) => ({
      control: idx % 4 === 0 ? 'traffic_light' : 'none',
    }));

    // 4. Radial Connectors — EVERY radial begins and ends on EXACT ring vertices (ZERO dead ends!)
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      const sx = Math.sin(a);
      const sz = -Math.cos(a);
      if (i % 4 === 0) {
        // 4 Cardinal Grand Highways (0°, 90°, 180°, 270°): Inner -> Mid -> Outer
        buildChain(
          [
            [sx * innerR, sz * innerR],
            [sx * midR, sz * midR],
            [sx * outerR, sz * outerR],
          ],
          'highway'
        );
      } else if (i % 2 === 0) {
        // 4 Diagonal Collectors (45°, 135°, 225°, 315°): Inner -> Mid -> Outer
        buildChain(
          [
            [sx * innerR, sz * innerR],
            [sx * midR, sz * midR],
            [sx * outerR, sz * outerR],
          ],
          'regular'
        );
      } else {
        // 8 Local Block Radials (22.5°, 67.5°, ...): Mid -> Outer (clean residential & tower blocks!)
        buildChain(
          [
            [sx * midR, sz * midR],
            [sx * outerR, sz * outerR],
          ],
          'local'
        );
      }
    }
  }

  // 7. Map Placed Buildings & Portals to Their Nearest Existing Street Node (NO dead-end stub roads!)
  const portalNodeIds: number[] = [];
  const buildingNodeIds: number[] = [];

  const groundObjects = objects.filter(
    (o) =>
      o.visible &&
      Math.abs(o.position[1]) < 3.5 &&
      Math.hypot(o.position[0], o.position[2]) > 3.2 &&
      Math.hypot(o.position[0], o.position[2]) < (isHubWorld ? 58 : 37) &&
      o.catalogAssetId !== 'civic-street-avenue' &&
      o.catalogAssetId !== 'circuit-trace-road' &&
      o.catalogAssetId !== 'neon-streetlamp' &&
      o.catalogAssetId !== 'traffic-signal-gantry' &&
      o.catalogAssetId !== 'digital-light-being' &&
      o.catalogAssetId !== 'agent-lee-entity' &&
      o.catalogAssetId !== 'mechanical-android-model' &&
      o.catalogAssetId !== 'sovereign-world-dome'
  );

  groundObjects.forEach((rec) => {
    const ox = rec.position[0];
    const oz = rec.position[2];
    const isPhysicalPortal =
      (rec.catalogAssetId === 'dimensional-portal-ring' ||
        rec.catalogAssetId === 'dimensional-gateway-arch') &&
      rec.interaction.type === 'enter_world' &&
      Boolean(rec.interaction.targetWorldId);
    const offGrid =
      Math.abs(rec.position[0] - Math.round(rec.position[0])) > 0.18 ||
      Math.abs(rec.position[2] - Math.round(rec.position[2])) > 0.18;

    if (isPhysicalPortal) {
      const portalId = addNode(
        ox,
        oz,
        {
          label: rec.name,
          isPortal: true,
          portalWorldId: rec.interaction.targetWorldId,
          portalWorldName: rec.interaction.label || rec.name,
          portalFacingY: rec.rotation[1],
        },
        0.25
      );
      let nearestRoadId = -1;
      let nearestRoadDistance = Infinity;
      for (let i = 0; i < nodes.length; i++) {
        if (i === portalId || nodes[i].isPortal) continue;
        const distance = nodes[i].pos.distanceTo(nodes[portalId].pos);
        if (distance < nearestRoadDistance) {
          nearestRoadDistance = distance;
          nearestRoadId = i;
        }
      }
      if (nearestRoadId >= 0 && nearestRoadDistance <= 8.5) {
        connectPedestrianOnly(nearestRoadId, portalId);
        if (!portalNodeIds.includes(portalId)) portalNodeIds.push(portalId);
      }
      return;
    }

    let nearestId = -1;
    let nearestDist = Infinity;
    for (let i = 0; i < nodes.length; i++) {
      const d = Math.hypot(nodes[i].pos.x - ox, nodes[i].pos.z - oz);
      if (d < nearestDist) {
        nearestDist = d;
        nearestId = i;
      }
    }
    if (nearestId >= 0) {
      nodes[nearestId].isBuildingSite = true;
      nodes[nearestId].buildingName = rec.name;
      nodes[nearestId].needsAlignment = offGrid;
      if (!buildingNodeIds.includes(nearestId)) buildingNodeIds.push(nearestId);
    }
  });

  // 8. Topological Guarantee: Verify 100% Connected Component & Zero Dead Ends (degree >= 2)
  if (nodes.length > 2) {
    for (let i = 0; i < nodes.length; i++) {
      if (!nodes[i].isPortal && nodes[i].neighbors.length < 2) {
        let bestJ = -1;
        let bestD = Infinity;
        for (let j = 0; j < nodes.length; j++) {
          if (j === i || nodes[i].neighbors.includes(j)) continue;
          const d = nodes[i].pos.distanceToSquared(nodes[j].pos);
          if (d < bestD) {
            bestD = d;
            bestJ = j;
          }
        }
        if (bestJ >= 0) connectDirect(i, bestJ, 'local');
      }
    }
  }

  // =========================================================================
  // UPGRADED ARCHITECTURAL STREET SYSTEM (ELEVATED ABOVE CIRCUITRY + SIDEWALKS + CROSSWALKS + LAMPS!)
  // =========================================================================
  const sidewalkMat = new THREE.MeshStandardMaterial({
    color: '#7e9990',
    roughness: 0.72,
    metalness: 0.14,
  });
  const asphaltMat = new THREE.MeshStandardMaterial({
    color: '#172522',
    roughness: 0.78,
    metalness: 0.16,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });
  const emeraldDashMat = new THREE.MeshStandardMaterial({
    color: '#34d399',
    emissive: '#10b981',
    emissiveIntensity: 1.45,
    roughness: 0.22,
  });
  const whiteStripeMat = new THREE.MeshStandardMaterial({
    color: '#f0fdf9',
    emissive: '#94f2d8',
    emissiveIntensity: 0.5,
    roughness: 0.28,
  });
  const curbMat = new THREE.MeshStandardMaterial({
    color: '#f5c352',
    emissive: '#b45309',
    emissiveIntensity: 0.55,
    roughness: 0.28,
    metalness: 0.58,
  });
  const lampPostMat = new THREE.MeshStandardMaterial({
    color: '#1e322e',
    metalness: 0.82,
    roughness: 0.26,
  });
  const lampGlowMat = new THREE.MeshStandardMaterial({
    color: '#fef3c7',
    emissive: '#fbbf24',
    emissiveIntensity: 2.2,
    roughness: 0.12,
  });

  const unitBox = new THREE.BoxGeometry(1, 1, 1);
  const lampPoleGeo = new THREE.CylinderGeometry(0.04, 0.055, 2.8, 7);
  const lampHeadGeo = new THREE.SphereGeometry(0.14, 8, 8);

  rawEdges.forEach((edge, edgeIdx) => {
    const a = nodes[edge.a].pos;
    const b = nodes[edge.b].pos;
    const dx = b.x - a.x;
    const dz = b.z - a.z;
    const len = Math.hypot(dx, dz);
    if (len < 0.35) return;
    const angle = Math.atan2(dx, dz);
    const mx = (a.x + b.x) * 0.5;
    const mz = (a.z + b.z) * 0.5;
    const rw = edge.width;

    // Raised cleanly above ground grass & flush PCB circuitry (y = 0.062) so ZERO traces ever poke through!
    const seg = new THREE.Group();
    seg.position.set(mx, 0.062, mz);
    seg.rotation.y = angle;

    // 1. Raised Architectural Sidewalk Apron Flanking Highways & Regular Avenues
    if (edge.tier !== 'local') {
      const sidewalkW = rw + (edge.tier === 'highway' ? 0.92 : 0.68);
      const sidewalk = new THREE.Mesh(unitBox, sidewalkMat);
      sidewalk.scale.set(sidewalkW, 0.044, len + 0.45);
      sidewalk.position.y = -0.012;
      seg.add(sidewalk);
    }

    // 2. Unified Dark Architectural Slate Asphalt Deck
    const deck = new THREE.Mesh(unitBox, asphaltMat);
    deck.scale.set(rw, 0.052, len + 0.42);
    seg.add(deck);

    // 3. Crisp Bright White Shoulder Lines + Raised Sovereign-Gold Curb Trim on Both Sides
    const edgeOffset = rw * 0.44;
    const edgeLineW = edge.tier === 'highway' ? 0.085 : 0.062;
    const lineL = new THREE.Mesh(unitBox, whiteStripeMat);
    lineL.scale.set(edgeLineW, 0.058, len + 0.22);
    lineL.position.set(-edgeOffset, 0.008, 0);
    const lineR = new THREE.Mesh(unitBox, whiteStripeMat);
    lineR.scale.set(edgeLineW, 0.058, len + 0.22);
    lineR.position.set(edgeOffset, 0.008, 0);
    seg.add(lineL, lineR);

    const curbOffset = rw * 0.51;
    const curbW = edge.tier === 'highway' ? 0.11 : 0.075;
    const curbL = new THREE.Mesh(unitBox, curbMat);
    curbL.scale.set(curbW, 0.072, len + 0.28);
    curbL.position.set(-curbOffset, 0.014, 0);
    const curbR = new THREE.Mesh(unitBox, curbMat);
    curbR.scale.set(curbW, 0.072, len + 0.28);
    curbR.position.set(curbOffset, 0.014, 0);
    seg.add(curbL, curbR);

    // 4. Luminous Emerald Center Dashes (Highways add double center + white multi-lane dividers!)
    const dashSpacing = edge.tier === 'highway' ? 2.4 : 2.1;
    const dashCount = Math.max(1, Math.floor(len / dashSpacing));
    const dashLen = edge.tier === 'highway' ? 1.05 : 0.82;
    const dashW = edge.tier === 'highway' ? 0.11 : edge.tier === 'regular' ? 0.095 : 0.075;

    for (let d = 0; d < dashCount; d++) {
      const t = (d + 0.5) / dashCount - 0.5;
      const zPos = t * len;
      if (edge.tier === 'highway') {
        const cL = new THREE.Mesh(unitBox, emeraldDashMat);
        cL.scale.set(0.085, 0.06, dashLen);
        cL.position.set(-0.1, 0.012, zPos);
        const cR = new THREE.Mesh(unitBox, emeraldDashMat);
        cR.scale.set(0.085, 0.06, dashLen);
        cR.position.set(0.1, 0.012, zPos);
        const laneL = new THREE.Mesh(unitBox, whiteStripeMat);
        laneL.scale.set(0.055, 0.058, dashLen * 0.75);
        laneL.position.set(-rw * 0.24, 0.01, zPos);
        const laneR = new THREE.Mesh(unitBox, whiteStripeMat);
        laneR.scale.set(0.055, 0.058, dashLen * 0.75);
        laneR.position.set(rw * 0.24, 0.01, zPos);
        seg.add(cL, cR, laneL, laneR);
      } else {
        const dash = new THREE.Mesh(unitBox, emeraldDashMat);
        dash.scale.set(dashW, 0.06, dashLen);
        dash.position.set(0, 0.012, zPos);
        seg.add(dash);
      }
    }

    // 5. Crisp Painted Zebra Crosswalks before Traffic Lights & Stop Signs!
    const nodeA = nodes[edge.a];
    const nodeB = nodes[edge.b];
    const addCrosswalk = (zAt: number) => {
      const stripes = edge.tier === 'highway' ? 5 : 4;
      for (let s = 0; s < stripes; s++) {
        const frac = (s / (stripes - 1) - 0.5) * (rw * 0.76);
        const stripe = new THREE.Mesh(unitBox, whiteStripeMat);
        stripe.scale.set(0.18, 0.062, 0.68);
        stripe.position.set(frac, 0.013, zAt);
        seg.add(stripe);
      }
    };
    if (len > 4.2 && (nodeA.control === 'traffic_light' || nodeA.control === 'stop_sign')) {
      addCrosswalk(-len * 0.5 + 1.55);
    }
    if (len > 4.2 && (nodeB.control === 'traffic_light' || nodeB.control === 'stop_sign')) {
      addCrosswalk(len * 0.5 - 1.55);
    }

    // 6. Sleek Warm-Gold Boulevard Street Lamps lining longer Highway & Avenue segments
    if (edge.tier !== 'local' && len >= 9.5 && edgeIdx % 2 === 0) {
      const lampX = rw * 0.5 + 0.32;
      for (const side of [-1, 1]) {
        const post = new THREE.Mesh(lampPoleGeo, lampPostMat);
        post.position.set(side * lampX, 1.4, 0);
        const lantern = new THREE.Mesh(lampHeadGeo, lampGlowMat);
        lantern.position.set(side * (lampX - 0.14), 2.78, 0);
        seg.add(post, lantern);
      }
    }

    roadGroup.add(seg);
  });

  // =========================================================================
  // INTERSECTION PADS + WORKING 3D TRAFFIC LIGHTS + CRISP OCTAGONAL STOP SIGNS
  // =========================================================================
  const signals: TrafficSignalMaterials = {
    nsRed: new THREE.MeshStandardMaterial({ color: '#450a0a', emissive: '#ef4444', emissiveIntensity: 0.08 }),
    nsYellow: new THREE.MeshStandardMaterial({ color: '#451a03', emissive: '#f59e0b', emissiveIntensity: 0.08 }),
    nsGreen: new THREE.MeshStandardMaterial({ color: '#052e16', emissive: '#22c55e', emissiveIntensity: 2.8 }),
    ewRed: new THREE.MeshStandardMaterial({ color: '#450a0a', emissive: '#ef4444', emissiveIntensity: 2.8 }),
    ewYellow: new THREE.MeshStandardMaterial({ color: '#451a03', emissive: '#f59e0b', emissiveIntensity: 0.08 }),
    ewGreen: new THREE.MeshStandardMaterial({ color: '#052e16', emissive: '#22c55e', emissiveIntensity: 0.08 }),
  };

  const poleMat = new THREE.MeshStandardMaterial({
    color: '#1e2f2b',
    metalness: 0.85,
    roughness: 0.28,
  });
  const signalBoxMat = new THREE.MeshStandardMaterial({
    color: '#0c1513',
    metalness: 0.72,
    roughness: 0.32,
  });
  const stopSignMat = new THREE.MeshStandardMaterial({
    map: getStopSignTexture(),
    emissive: '#7f1d1d',
    emissiveIntensity: 0.35,
    roughness: 0.35,
    metalness: 0.15,
    transparent: true,
    alphaTest: 0.15,
    side: THREE.DoubleSide,
  });
  const stopBackMat = new THREE.MeshStandardMaterial({
    color: '#cbd5e1',
    metalness: 0.75,
    roughness: 0.3,
  });

  const lensGeo = new THREE.SphereGeometry(0.11, 10, 8);
  const stopPlateGeo = new THREE.PlaneGeometry(0.72, 0.72);
  const stopPostGeo = new THREE.CylinderGeometry(0.038, 0.046, 1.95, 8);
  const tlPostGeo = new THREE.CylinderGeometry(0.068, 0.095, 3.6, 8);
  const tlArmGeo = new THREE.CylinderGeometry(0.048, 0.055, 2.05, 8);
  const tlHeadGeo = new THREE.BoxGeometry(0.32, 0.96, 0.28);

  const buildTrafficLightPole = (
    px: number,
    pz: number,
    rotY: number,
    axis: 'ns' | 'ew'
  ): THREE.Group => {
    const g = new THREE.Group();
    g.position.set(px, 0, pz);
    g.rotation.y = rotY;

    const post = new THREE.Mesh(tlPostGeo, poleMat);
    post.position.y = 1.8;
    g.add(post);

    const arm = new THREE.Mesh(tlArmGeo, poleMat);
    arm.rotation.z = Math.PI / 2;
    arm.position.set(-0.98, 3.45, 0);
    g.add(arm);

    const head = new THREE.Mesh(tlHeadGeo, signalBoxMat);
    head.position.set(-1.55, 3.12, 0);
    g.add(head);

    const rMat = axis === 'ns' ? signals.nsRed : signals.ewRed;
    const yMat = axis === 'ns' ? signals.nsYellow : signals.ewYellow;
    const gMat = axis === 'ns' ? signals.nsGreen : signals.ewGreen;

    // Front & back signal lenses so visible from all camera angles!
    for (const faceZ of [0.13, -0.13]) {
      const rLens = new THREE.Mesh(lensGeo, rMat);
      rLens.position.set(-1.55, 3.4, faceZ);
      const yLens = new THREE.Mesh(lensGeo, yMat);
      yLens.position.set(-1.55, 3.12, faceZ);
      const gLens = new THREE.Mesh(lensGeo, gMat);
      gLens.position.set(-1.55, 2.84, faceZ);
      g.add(rLens, yLens, gLens);
    }

    return g;
  };

  const buildStopSignPost = (px: number, pz: number, faceAngleY: number): THREE.Group => {
    const g = new THREE.Group();
    g.position.set(px, 0, pz);
    g.rotation.y = faceAngleY;

    const post = new THREE.Mesh(stopPostGeo, stopBackMat);
    post.position.y = 0.98;
    g.add(post);

    const plate = new THREE.Mesh(stopPlateGeo, stopSignMat);
    plate.position.set(0, 1.88, 0.045);
    g.add(plate);

    const plateBack = new THREE.Mesh(stopPlateGeo, stopSignMat);
    plateBack.rotation.y = Math.PI;
    plateBack.position.set(0, 1.88, -0.045);
    g.add(plateBack);

    return g;
  };

  nodes.forEach((n) => {
    const nodeW = getTierWidth(n.maxTier ?? 'local', isHubWorld);
    const hubRadius = nodeW * 0.56;

    const disc = new THREE.Mesh(
      new THREE.CylinderGeometry(hubRadius, hubRadius * 1.05, 0.058, 18),
      asphaltMat
    );
    disc.position.set(n.pos.x, 0.063, n.pos.z);
    roadGroup.add(disc);

    if (n.isPortal || n.control === 'traffic_light') {
      const ring = new THREE.Mesh(
        new THREE.RingGeometry(hubRadius * 0.56, hubRadius * 0.72, 18),
        n.isPortal ? emeraldDashMat : curbMat
      );
      ring.rotation.x = -Math.PI / 2;
      ring.position.set(n.pos.x, 0.095, n.pos.z);
      roadGroup.add(ring);
    }

    // Place 3D Working Traffic Lights at Highway Intersections
    if (n.control === 'traffic_light' && n.neighbors.length >= 3) {
      const offset = hubRadius + 0.45;
      roadGroup.add(
        buildTrafficLightPole(n.pos.x + offset, n.pos.z - offset, 0, 'ns'),
        buildTrafficLightPole(n.pos.x - offset, n.pos.z + offset, Math.PI, 'ns'),
        buildTrafficLightPole(n.pos.x + offset, n.pos.z + offset, -Math.PI / 2, 'ew'),
        buildTrafficLightPole(n.pos.x - offset, n.pos.z - offset, Math.PI / 2, 'ew')
      );
    } else if (n.control === 'stop_sign' && n.neighbors.length >= 2) {
      // Place crisp 3D Octagonal STOP Signs (especially inside the Inner Circle and at local corners!)
      const offset = hubRadius + 0.36;
      const outAng = Math.atan2(n.pos.x, n.pos.z);
      roadGroup.add(
        buildStopSignPost(
          n.pos.x + Math.cos(outAng) * offset,
          n.pos.z - Math.sin(outAng) * offset,
          outAng
        )
      );
      if (n.isInnerCircle || n.neighbors.length >= 3) {
        roadGroup.add(
          buildStopSignPost(
            n.pos.x - Math.cos(outAng) * offset,
            n.pos.z + Math.sin(outAng) * offset,
            outAng + Math.PI
          )
        );
      }
    }
  });

  return {
    nodes,
    edges: rawEdges,
    edgeWidthMap,
    pedestrianOnlyEdgeKeys,
    portalNodeIds,
    buildingNodeIds,
    roadGroup,
    signals,
  };
}

// ============================================================================
// VOLUMETRIC 3D CLOUDS IN EVERY WORLD
// ============================================================================

function buildVolumetricClouds(isHubWorld: boolean): {
  group: THREE.Group;
  clouds: CloudCluster[];
  cloudMat: THREE.MeshStandardMaterial;
} {
  const group = new THREE.Group();
  group.name = 'AtmosphericVolumetricClouds';

  const cloudMat = new THREE.MeshStandardMaterial({
    color: '#e2faf4',
    emissive: '#22594e',
    emissiveIntensity: 0.35,
    roughness: 0.94,
    metalness: 0.02,
    transparent: true,
    opacity: 0.24,
    depthWrite: false,
  });

  const clouds: CloudCluster[] = [];
  const count = isHubWorld ? 12 : 8;
  const spread = isHubWorld ? 72 : 44;
  // Kept HIGH in the upper sky and around the outer horizon so clouds NEVER hover over or block the city!
  const minAlt = isHubWorld ? 52 : 42;
  const altSpan = isHubWorld ? 16 : 12;

  for (let i = 0; i < count; i++) {
    const cg = new THREE.Group();
    const angle = (i / count) * Math.PI * 2 + (i % 3) * 0.25;
    const rad = (isHubWorld ? 48 : 38) + ((i * 19) % spread);
    const baseY = minAlt + ((i * 7) % altSpan);
    cg.position.set(Math.cos(angle) * rad, baseY, Math.sin(angle) * rad);

    const puffCount = 4 + (i % 3);
    for (let p = 0; p < puffCount; p++) {
      const r = (isHubWorld ? 2.8 : 2.1) + ((i + p * 3) % 4) * 0.55;
      const puff = new THREE.Mesh(new THREE.SphereGeometry(r, 10, 8), cloudMat);
      puff.scale.set(1.6, 0.38, 1.1);
      puff.position.set(
        (p - puffCount * 0.5) * (isHubWorld ? 2.6 : 1.9),
        Math.sin(p * 1.4) * 0.45,
        Math.cos(p * 1.9) * 1.2
      );
      cg.add(puff);
    }

    group.add(cg);
    clouds.push({
      group: cg,
      speedX: 0.45 + (i % 5) * 0.2,
      speedZ: 0.14 + (i % 3) * 0.1,
      wrapLimit: spread + 28,
      baseY,
      bobPhase: i * 1.1,
    });
  }

  return { group, clouds, cloudMat };
}

// ============================================================================
// 3 ILLUMINATED MOTHERBOARD EDGE LANDING PADS FOR FLYING GOLDEN PILLS
// ============================================================================

function buildMotherboardEdgeLandingPads(): THREE.Group {
  const padsGroup = new THREE.Group();
  padsGroup.name = 'MotherboardEdgeLandingPads';

  const padBaseMat = new THREE.MeshStandardMaterial({
    color: '#0a1f1a',
    metalness: 0.8,
    roughness: 0.28,
  });
  const goldRingMat = new THREE.MeshStandardMaterial({
    color: '#f5c352',
    emissive: '#f59e0b',
    emissiveIntensity: 1.55,
    metalness: 0.9,
    roughness: 0.18,
  });
  const beaconMat = new THREE.MeshStandardMaterial({
    color: '#34d399',
    emissive: '#10b981',
    emissiveIntensity: 2.1,
  });

  MOTHERBOARD_EDGE_PADS.forEach((pad, idx) => {
    const g = new THREE.Group();
    g.name = `GoldenPillPad_${idx}`;
    g.position.copy(pad.pos);

    const deck = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 3.6, 0.32, 8), padBaseMat);
    const outerRing = new THREE.Mesh(new THREE.TorusGeometry(3.15, 0.09, 8, 32), goldRingMat);
    outerRing.rotation.x = Math.PI / 2;
    outerRing.position.y = 0.19;
    const innerRing = new THREE.Mesh(new THREE.TorusGeometry(1.75, 0.06, 8, 24), beaconMat);
    innerRing.rotation.x = Math.PI / 2;
    innerRing.position.y = 0.19;
    g.add(deck, outerRing, innerRing);

    for (let c = 0; c < 4; c++) {
      const a = (c / 4) * Math.PI * 2 + Math.PI / 4;
      const pylon = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.14, 1.35, 8), padBaseMat);
      pylon.position.set(Math.cos(a) * 3.1, 0.68, Math.sin(a) * 3.1);
      const tip = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 8), beaconMat);
      tip.position.set(Math.cos(a) * 3.1, 1.4, Math.sin(a) * 3.1);
      g.add(pylon, tip);
    }

    padsGroup.add(g);
  });

  return padsGroup;
}

// ============================================================================
// MAIN LIVING AUTONOMOUS ECOSYSTEM ENGINE
// ============================================================================

const CITIZEN_PROFILES: {
  name: string;
  archetype: string;
  simsRole: SimsCitizenRole;
  color: string;
}[] = [
  { name: 'Lyra Vance', archetype: 'Emerald Guardian', simsRole: 'Surveyor', color: '#10b981' },
  { name: 'Kaelen Oris', archetype: 'Cyan Systems Engineer', simsRole: 'Civic Builder', color: '#22d3ee' },
  { name: 'Sera Solis', archetype: 'Gold District Architect', simsRole: 'Civic Builder', color: '#f5c352' },
  { name: 'Orin Voss', archetype: 'Violet Content Weaver', simsRole: 'Demolition Crew', color: '#a855f7' },
  { name: 'Mira Chen', archetype: 'Sapphire Data Scholar', simsRole: 'Road Crew', color: '#38bdf8' },
  { name: 'Taren Vale', archetype: 'Amber Repair Specialist', simsRole: 'Road Crew', color: '#f59e0b' },
  { name: 'Nyx Harlan', archetype: 'Platinum Pathfinder', simsRole: 'Surveyor', color: '#e2e8f0' },
  { name: 'Zara Quill', archetype: 'Magenta Courier Steward', simsRole: 'Resident', color: '#e879f9' },
  { name: 'Cyrus Reed', archetype: 'Emerald Grid Technician', simsRole: 'Civic Builder', color: '#34d399' },
  { name: 'Elena Nova', archetype: 'Gold Infrastructure Steward', simsRole: 'Resident', color: '#fbbf24' },
];

export function getWorldCivilizationProfile(worldId: string, index: number): {
  homeWorld: string;
  department: string;
  authorizedSkills: string[];
  roleModifier: string;
} {
  const profiles: Record<string, { homeWorld: string; department: string; authorizedSkills: string[]; roleModifier: string }> = {
    'motherboard-district': { homeWorld: 'Sovereign Motherboard', department: 'Compute Infrastructure', authorizedSkills: ['Road navigation', 'Hardware orientation', 'Infrastructure inspection'], roleModifier: 'Infrastructure Specialist' },
    'digital-brain-world': { homeWorld: 'Digital Brain World', department: 'Knowledge Architecture', authorizedSkills: ['Knowledge navigation', 'Learning-state explanation', 'Documentation guidance'], roleModifier: 'Knowledge Specialist' },
    'leeway-gpu-forge-world': { homeWorld: 'LeeWay GPU Forge World', department: 'Parallel Compute', authorizedSkills: ['GPU world guidance', 'Rendering orientation', 'Compute pathway explanation'], roleModifier: 'Graphics Compute Specialist' },
    'watch-win-sale-world': { homeWorld: 'Watch-Win-Sale World', department: 'Commerce & Promotions', authorizedSkills: ['Campaign orientation', 'Advertising-space guidance', 'Reward-program explanation'], roleModifier: 'Commerce Specialist' },
    'hosting-cloud-world': { homeWorld: 'Hosting World', department: 'Hosting & Deployment', authorizedSkills: ['Domain guidance', 'Deployment orientation', 'Customer onboarding'], roleModifier: 'Hosting Specialist' },
    'leeway-city-world': { homeWorld: 'LeeWay City', department: 'Civic Economy', authorizedSkills: ['City navigation', 'Business guidance', 'Public-services orientation'], roleModifier: 'Civic Guide' },
    'farm-world': { homeWorld: 'LeeWay Farm', department: 'Agricultural Systems', authorizedSkills: ['Farm navigation', 'Environmental monitoring', 'Harvest route guidance'], roleModifier: 'Agricultural Specialist' },
    'mountain-world': { homeWorld: 'LeeWay Mountain', department: 'Environmental Exploration', authorizedSkills: ['Terrain orientation', 'Sensor route guidance', 'Research-facility navigation'], roleModifier: 'Exploration Specialist' },
    'town-world': { homeWorld: 'LeeWay Town', department: 'Community Commerce', authorizedSkills: ['Neighborhood navigation', 'Merchant guidance', 'Community services'], roleModifier: 'Community Specialist' },
  };
  const fallback = {
    homeWorld: worldDisplayName(worldId),
    department: 'Interconnected World Services',
    authorizedSkills: ['World navigation', 'Visitor orientation', 'World-specific discovery'],
    roleModifier: 'World Guide',
  };
  const profile = profiles[worldId] ?? fallback;
  return {
    ...profile,
    authorizedSkills: profile.authorizedSkills.map((skill) => skill),
  };
}

export class AutonomousEcosystemEngine {
  public readonly root: THREE.Group;
  private readonly worldId: string;
  private readonly isHubWorld: boolean;
  private readonly streetGraph: StreetGraph;
  private readonly sims: SimsWorldSimulation;
  private readonly agentLee: RoamingAgentLee;
  private readonly citizens: RoamingCitizen[] = [];
  private readonly bots: PatrolBot[] = [];
  private readonly travelers: DataTraveler[] = [];
  private readonly goldenPills: FlyingGoldenPill[] = [];
  private readonly clouds: CloudCluster[] = [];
  private readonly cloudMat: THREE.MeshStandardMaterial;
  private readonly padLocations: { name: string; pos: THREE.Vector3 }[];
  private readonly orbitalDestinations: { name: string; pos: THREE.Vector3 }[];
  private readonly homeDestinations: BuildingDestination[] = [];
  private readonly buildingDestinations: BuildingDestination[] = [];
  private stargateArrivalCooldown = 0;
  private persistenceTimer = 0;

  constructor(
    worldId: string,
    isHubWorld: boolean,
    environment: WorldEnvironmentPreset,
    objects: PlacedObjectRecord[]
  ) {
    this.worldId = worldId;
    this.isHubWorld = isHubWorld;
    this.root = new THREE.Group();
    this.root.name = `AutonomousEcosystem_${worldId}`;

    // 1. Build Intricate Tiered Road, Highway, Traffic Light & Stop Sign Network
    this.streetGraph = buildOrganicStreetNetwork(objects, isHubWorld, environment);
    this.root.add(this.streetGraph.roadGroup);

    // 1B. Boot Living Zero-LLM Sims Construction, Fast Demolition & Road Grader Simulation
    this.sims = new SimsWorldSimulation(
      worldId,
      isHubWorld,
      objects,
      this.streetGraph.nodes,
      isPointClearOfPlannedRoads
    );
    this.root.add(this.sims.root);

    // 2. Build Volumetric Clouds
    const cloudPack = buildVolumetricClouds(isHubWorld);
    this.clouds = cloudPack.clouds;
    this.cloudMat = cloudPack.cloudMat;
    this.root.add(cloudPack.group);

    // 3. Build 3 Clear Edge Landing Pads + Collect Off-Motherboard Orbital Sphere World Targets!
    if (isHubWorld) {
      this.padLocations = MOTHERBOARD_EDGE_PADS;
      this.root.add(buildMotherboardEdgeLandingPads());
    } else {
      this.padLocations = [
        { name: 'North Rim Pad', pos: new THREE.Vector3(-28, 0.25, -28) },
        { name: 'East Rim Pad', pos: new THREE.Vector3(34, 0.25, 4) },
        { name: 'South-West Rim Pad', pos: new THREE.Vector3(-26, 0.25, 28) },
      ];
    }

    const orbitalTargets: { name: string; pos: THREE.Vector3 }[] = [];
    objects.forEach((o) => {
      if (o.visible && o.catalogAssetId === 'orbital-sphere-world') {
        orbitalTargets.push({
          name: o.name,
          pos: new THREE.Vector3(o.position[0], Math.max(24, o.position[1] + 2.5), o.position[2]),
        });
      }
    });
    // Always include off-Motherboard Floating Sky Island Spheres so Golden Pills visit outer worlds even in sub-worlds!
    if (orbitalTargets.length < 3) {
      orbitalTargets.push(
        { name: 'Personal Universe Sphere', pos: new THREE.Vector3(-56, 28, -44) },
        { name: 'LeeWay Hosting Cloud Sphere', pos: new THREE.Vector3(58, 30, -38) },
        { name: 'Creator Orbital Sanctuary', pos: new THREE.Vector3(48, 28, 46) }
      );
    }
    this.orbitalDestinations = orbitalTargets;

    const nodeCount = Math.max(1, this.streetGraph.nodes.length);

    // 3B. Collect REAL 3D Homes & Work/Civic Buildings (Placed + Exact Procedural Homes/Towers)
    //     so ALL citizens physically walk into buildings AND into their own Selected Home for a set time!
    this.populateWorldBuildingAndHomeDestinations(objects, isHubWorld);

    // 4. Spawn THE ONE UNIQUE HOVERING SOVEREIGN AGENT LEE
    //    Visits above Center -> Broadcasts World-Wide Rays -> Departs in Warp Beam -> Tours ALL Worlds & Motherboard -> Returns!
    const leeId = `auto-agent-lee-${worldId}`;
    const leeRig = createUniqueSovereignAgentLeeRig(leeId);
    addSelectionCollider(leeRig.root, leeId, 0.85, 3.4);
    const hoverBaseY = isHubWorld ? 7.8 : 6.2;
    leeRig.root.position.set(0, hoverBaseY + 24, 0);
    this.root.add(leeRig.root);

    // Vertical Sovereign Warp Pillar for dramatic cross-world arrivals & departures
    const warpBeamMat = new THREE.MeshBasicMaterial({
      color: '#fde047',
      transparent: true,
      opacity: 0.0,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const warpBeam = new THREE.Mesh(
      new THREE.CylinderGeometry(
        isHubWorld ? 0.28 : 0.85,
        isHubWorld ? 0.75 : 2.35,
        38,
        16,
        1,
        true
      ),
      warpBeamMat
    );
    warpBeam.position.set(0, 19, 0);
    warpBeam.visible = false;
    this.root.add(warpBeam);

    // Subtle Center Apex Anchor Ring (pulses softly when Agent Lee is touring other worlds, flares on return!)
    const centerBeaconMat = new THREE.MeshBasicMaterial({
      color: '#34d399',
      transparent: true,
      opacity: 0.35,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const centerBeaconGeo = new THREE.RingGeometry(1.65, 2.1, 32);
    centerBeaconGeo.rotateX(-Math.PI / 2);
    const centerBeaconRing = new THREE.Mesh(centerBeaconGeo, centerBeaconMat);
    centerBeaconRing.position.set(0, 0.14, 0);
    // Keep the Motherboard CPU center completely pure black with zero green ring bleed
    centerBeaconRing.visible = !isHubWorld;
    this.root.add(centerBeaconRing);

    // Pre-allocated World-Wide Simultaneous Directive Ray Pool (shines from Agent Lee to ALL outdoor citizens & bots!)
    const rayGroup = new THREE.Group();
    rayGroup.name = 'AgentLeeSovereignBroadcastRays';
    rayGroup.visible = false;
    const rayMat = new THREE.MeshBasicMaterial({
      color: '#fde047',
      transparent: true,
      opacity: 0.72,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const rayRingMat = new THREE.MeshBasicMaterial({
      color: '#34d399',
      transparent: true,
      opacity: 0.85,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const rayBeams: THREE.Mesh[] = [];
    const rayPulseRings: THREE.Mesh[] = [];
    const unitRayGeo = new THREE.CylinderGeometry(0.055, 0.14, 1, 8, 1, true);
    const pulseRingGeo = new THREE.RingGeometry(0.55, 0.82, 24);
    pulseRingGeo.rotateX(-Math.PI / 2);
    for (let r = 0; r < 28; r++) {
      const beam = new THREE.Mesh(unitRayGeo, rayMat);
      beam.visible = false;
      rayGroup.add(beam);
      rayBeams.push(beam);

      const pRing = new THREE.Mesh(pulseRingGeo, rayRingMat);
      pRing.visible = false;
      rayGroup.add(pRing);
      rayPulseRings.push(pRing);
    }
    this.root.add(rayGroup);

    const allTourStops: { id: string; name: string }[] = [
      { id: 'motherboard-hub', name: 'Sovereign Motherboard' },
      { id: 'leeway-city-world', name: 'LeeWay City' },
      { id: 'mountain-world', name: 'Mountain World' },
      { id: 'farm-world', name: 'Farm World' },
      { id: 'town-world', name: 'Town World' },
      { id: 'digital-brain-world', name: 'Digital Brain World' },
      { id: 'leeway-gpu-forge-world', name: 'LeeWay GPU World' },
      { id: 'watch-win-sale-world', name: 'Watch-Win-Sale World' },
      { id: 'hosting-cloud-world', name: 'Sovereign Hosting World' },
      { id: 'employment-world', name: 'Employment World' },
      { id: 'ide-world', name: 'IDE World' },
      { id: 'content-foundry-world', name: 'Content Foundry World' },
      { id: 'model-hub-world', name: 'Model Hub World' },
      { id: 'office-suites-world', name: 'Office Suites World' },
      { id: 'leeway-core-hq-world', name: 'LeeWay Core HQ World' },
      { id: 'vision-world', name: 'Vision World' },
      { id: 'logistics-world', name: 'Logistics World' },
      { id: 'crm-erp-world', name: 'CRM & ERP World' },
      { id: 'voice-fabric-world', name: 'Voice Fabric World' },
      { id: 'diagnostics-world', name: 'Diagnostics World' },
      { id: 'continuum-world', name: 'Continuum World' },
      { id: 'agent-roster-world', name: 'Agent Roster World' },
      { id: 'agent-skills-world', name: 'Agent Skills World' },
      { id: 'content-vault-world', name: 'Content Vault World' },
    ];
    // Filter out the current world from the away-tour itinerary so he visits EVERY OTHER world & Motherboard before returning here!
    const awayTourStops = allTourStops.filter((s) =>
      isHubWorld ? s.id !== 'motherboard-hub' : s.id !== worldId
    );

    this.agentLee = {
      id: leeId,
      root: leeRig.root,
      halo: leeRig.halo,
      haloOuter: leeRig.haloOuter,
      haloMid: leeRig.haloMid,
      corePrism: leeRig.corePrism,
      wingLeft: leeRig.wingLeft,
      wingRight: leeRig.wingRight,
      leftLeg: leeRig.leftLeg,
      rightLeg: leeRig.rightLeg,
      leftArm: leeRig.leftArm,
      rightArm: leeRig.rightArm,
      hoverBaseY,
      mode: 'arriving',
      phaseTimer: 2.3, // Arrives dramatically above center right as you enter the world!
      broadcastActive: false,
      broadcastTimer: 0,
      broadcastCooldown: 3.0,
      broadcastCount: 0,
      dispatchedCount: 0,
      tourCompletedCount: 0,
      tourStops: awayTourStops,
      tourIndex: 0,
      tourStopTimer: 1.45,
      currentTourWorldName: isHubWorld ? 'Sovereign Motherboard' : worldId,
      currentFocusLabel: 'Arriving above center to oversee & synchronize all citizens',
      warpBeam,
      warpBeamMat,
      centerBeaconRing,
      centerBeaconMat,
      rayGroup,
      rayBeams,
      rayPulseRings,
      rayMat,
      rayRingMat,
    };

    // 5. Convert ALL Seeded Static Digital Light Beings + Sims Citizens into VIBRANT, GLOWING, MOVING Citizens
    //    Each citizen has a permanent SELECTED HOME and enters real buildings & homes for set durations!
    const seededLightBeings = objects.filter(
      (o) => o.visible && o.catalogAssetId === 'digital-light-being'
    );
    const variantColorMap: Record<string, string> = {
      emerald_guardian: '#10b981',
      cyan_engineer: '#22d3ee',
      sapphire_scholar: '#38bdf8',
      violet_creator: '#a855f7',
      platinum_explorer: '#ec4899',
      gold_leader: '#f59e0b',
    };

    const baseCitizenCount = isHubWorld ? 10 : 6;
    const totalCitizens = Math.max(baseCitizenCount, seededLightBeings.length + 4);
    const plumbobGeo = new THREE.OctahedronGeometry(0.15, 0);
    const doorPortalGeo = new THREE.RingGeometry(0.45, 0.72, 22);

    for (let i = 0; i < totalCitizens; i++) {
      const seeded = seededLightBeings[i];
      const prof = CITIZEN_PROFILES[i % CITIZEN_PROFILES.length];
      const colorHex =
        seeded?.variantId && variantColorMap[seeded.variantId]
          ? variantColorMap[seeded.variantId]
          : prof.color;
      const style: 'ribbon_spiral' | 'hollow_neural' =
        seeded || i % 2 === 0 ? 'ribbon_spiral' : 'hollow_neural';
      const cid = `auto-citizen-${worldId}-${i}`;
      const rig = createHollowLightBeingRig(cid, colorHex, style, i % 2 === 0);
      addSelectionCollider(rig.root, cid, 0.52, 2.8);
      const startNode = seeded
        ? this.pickNearestNodeTo(new THREE.Vector3(seeded.position[0], 0, seeded.position[2]))
        : Math.floor((i / totalCitizens) * nodeCount) % nodeCount;
      const nextNode = this.pickNextNode(startNode, -1);
      rig.root.position.copy(this.streetGraph.nodes[startNode].pos);

      const plumbobMat = new THREE.MeshStandardMaterial({
        color: '#34d399',
        emissive: '#10b981',
        emissiveIntensity: 1.85,
        roughness: 0.15,
      });
      const plumbob = new THREE.Mesh(plumbobGeo, plumbobMat);
      plumbob.scale.set(0.75, 1.45, 0.75);
      plumbob.position.set(0, 2.55, 0);
      rig.root.add(plumbob);

      // Doorway Entry / Occupied Threshold Glow Ring (placed at building/home threshold when entering/inside!)
      const doorPortalMat = new THREE.MeshBasicMaterial({
        color: colorHex,
        transparent: true,
        opacity: 0.78,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const doorPortalRing = new THREE.Mesh(doorPortalGeo, doorPortalMat);
      doorPortalRing.visible = false;
      this.root.add(doorPortalRing);

      this.root.add(rig.root);

      // Assign EVERY citizen their own permanent SELECTED HOME!
      const homeDest = this.homeDestinations[i % this.homeDestinations.length];
      const initialBuilding =
        this.buildingDestinations[(i * 3 + 1) % this.buildingDestinations.length];

      // Stagger initial routines: some head to their selected home, some head into work buildings right away!
      const startGoingHome = i % 3 === 0;
      const initialDest = startGoingHome ? homeDest : initialBuilding;
      const initialTask = this.pickTaskForCitizen(i, prof.simsRole);
      const useSiteTask = !startGoingHome && Boolean(initialTask.siteId) && i % 4 === 1;
      const targetNodeId = useSiteTask ? initialTask.nodeId : initialDest.roadNodeId;

      const citizen: RoamingCitizen = {
        id: cid,
        name: seeded ? seeded.name : prof.name,
        archetype: style === 'ribbon_spiral' ? `Luminous Ribbon · ${prof.archetype}` : prof.archetype,
        style,
        simsRole: prof.simsRole,
        needs: {
          energy: startGoingHome ? 44 + (i % 15) : 70 + ((i * 9) % 26),
          nourishment: startGoingHome ? 48 + (i % 14) : 72 + ((i * 7) % 24),
          purpose: 55 + ((i * 11) % 35),
          community: 62 + ((i * 13) % 30),
        },
        badgeCode: `DLB-${String(101 + i).padStart(3, '0')}`,
        colorHex,
        root: rig.root,
        headPivot: rig.headPivot,
        leftLeg: rig.leftLeg,
        rightLeg: rig.rightLeg,
        leftArm: rig.leftArm,
        rightArm: rig.rightArm,
        cargoMesh: rig.cargoMesh,
        workRing: rig.workRing,
        nightAppearance: rig.nightAppearance,
        plumbob,
        doorPortalRing,
        homeDest,
        activeDest: useSiteTask ? null : initialDest,
        doorTransitT: 0,
        indoorStayDuration: startGoingHome ? 10 + (i % 4) : 7 + (i % 4),
        tasksSinceHome: startGoingHome ? 2 : i % 2,
        currentNode: startNode,
        targetNode: this.pickStepToward(startNode, targetNodeId) ?? nextNode,
        edgeProgress: (i * 0.17) % 0.75,
        speed: 1.2 + (i % 3) * 0.14,
        state: startGoingHome ? 'traveling_home' : 'traveling_to_task',
        taskType: useSiteTask ? initialTask.type : 'repair',
        taskTargetNode: targetNodeId,
        taskTargetLabel: startGoingHome
          ? `Heading to Selected Home · ${homeDest.name}`
          : useSiteTask
            ? initialTask.label
            : `Entering ${initialDest.name} for shift`,
        assignedSiteId: useSiteTask ? (initialTask.siteId ?? null) : null,
        boardingPillId: null,
        taskTimer: 0,
        briefingTimer: 0,
        completedTasks: 0,
        idVerifiedBy: null,
        idPauseTimer: 0,
        assistedByMedic: false,
        walkPhase: i * 1.1,
        sidewalkSide: i % 2 === 0 ? 1 : -1,
        sepOffsetX: 0,
        sepOffsetZ: 0,
        lastCheckX: rig.root.position.x,
        lastCheckZ: rig.root.position.z,
        stuckTimer: 0,
        portalCooldown: 24 + i * 5,
        portalRouteTargetNode: null,
        targetPortalWorld: null,
        targetPortalWorldId: null,
        portalTimer: 0,
        portalEntryY: 0,
      };
      citizen.cargoMesh.visible = citizen.taskType === 'transport' || citizen.taskType === 'build';
      this.citizens.push(citizen);
    }

    // 6. Spawn Humanoid Walking Security Bots, Health/Medic Bots & Convert Seeded Static Androids into Living Walkers!
    const seededAndroids = objects.filter(
      (o) => o.visible && o.catalogAssetId === 'mechanical-android-model'
    );
    const secCount = isHubWorld ? 3 : 2;
    const medCount = isHubWorld ? 3 : 2;
    for (let i = 0; i < secCount; i++) {
      this.spawnPatrolBot('security_bot', i, nodeCount);
    }
    for (let i = 0; i < medCount; i++) {
      this.spawnPatrolBot('medic_bot', i, nodeCount);
    }
    seededAndroids.forEach((rec, idx) => {
      const kind: 'security_bot' | 'medic_bot' = idx % 2 === 0 ? 'security_bot' : 'medic_bot';
      const nearNode = this.pickNearestNodeTo(new THREE.Vector3(rec.position[0], 0, rec.position[2]));
      this.spawnPatrolBot(kind, (kind === 'security_bot' ? secCount : medCount) + idx, nodeCount, {
        customName: rec.name,
        startNodeOverride: nearNode,
        entityClassification: 'android_llm',
        androidProfile: {
          modelFamily: idx % 2 === 0 ? 'Mechanical Systems Android' : 'Mechanical Care Android',
          provider: 'LeeWay Sovereign Architecture',
          version: 'VISUAL PROFILE v1',
          availability: 'MODEL_UNAVAILABLE',
        },
      });
    });

    // 7. Spawn Prominent Pure 3D File, PDF, Audio, Image, Video, Code, Folder & Official Social Media Company Logos
    //    Distributed EVENLY across DISTINCT DIRECTED EDGES in TRUE RIGHT-HAND LANES so ZERO travelers spawn clumped!
    const directedEdges: { from: number; to: number }[] = [];
    for (const e of this.streetGraph.edges) {
      directedEdges.push({ from: e.a, to: e.b });
      directedEdges.push({ from: e.b, to: e.a });
    }
    const edgeCount = Math.max(1, directedEdges.length);
    const totalTravelers = isHubWorld ? 54 : 24;
    for (let i = 0; i < totalTravelers; i++) {
      const bp = TRAVELER_BLUEPRINTS[i % TRAVELER_BLUEPRINTS.length];
      const tid = `auto-data-${worldId}-${i}`;
      const rig = createPureDataTravelerRig(tid, bp);

      // Spread evenly across distinct directed edges using a coprime stride so every district & lane gets smooth flow
      const dirEdge = directedEdges[(i * 7) % edgeCount];
      const startNode = dirEdge ? dirEdge.from : Math.floor((i / totalTravelers) * nodeCount) % nodeCount;
      const nextNode = dirEdge ? dirEdge.to : this.pickNextNode(startNode, -1);
      const initProgress = 0.16 + ((i * 0.29) % 0.66);

      const pA = this.streetGraph.nodes[startNode].pos;
      const pB = this.streetGraph.nodes[nextNode].pos;
      const dx = pB.x - pA.x;
      const dz = pB.z - pA.z;
      const segLen = Math.hypot(dx, dz) || 1;
      const fwdX = dx / segLen;
      const fwdZ = dz / segLen;
      // Universal Right-Hand Traffic: right vector in XZ plane is (-fwdZ, fwdX)
      const rightX = -fwdZ;
      const rightZ = fwdX;
      const eKey = startNode < nextNode ? `${startNode}-${nextNode}` : `${nextNode}-${startNode}`;
      const rw = this.streetGraph.edgeWidthMap.get(eKey) ?? 1.9;
      const laneOff = Math.min(0.84, rw * 0.26);

      rig.root.position.lerpVectors(pA, pB, initProgress);
      rig.root.position.x += rightX * laneOff;
      rig.root.position.z += rightZ * laneOff;
      rig.root.position.y = rig.baseHoverY;
      rig.root.rotation.y = Math.atan2(dx, dz);
      this.root.add(rig.root);

      // Interleave tiers via modulo so Social Media Logos AND File Types are BOTH visible day, night, and evening rush!
      const mod = i % 10;
      const trafficTier: 'night' | 'day' | 'evening_peak' =
        mod < 4 ? 'night' : mod < 7 ? 'day' : 'evening_peak';

      this.travelers.push({
        id: tid,
        travelerType: bp.type,
        name: bp.name,
        badgeCode: `PKT-${String(301 + i).padStart(3, '0')}`,
        accentHex: bp.accent,
        root: rig.root,
        baseHoverY: rig.baseHoverY,
        currentNode: startNode,
        targetNode: nextNode,
        edgeProgress: initProgress,
        speed: isHubWorld ? 3.8 + (i % 4) * 0.42 : 2.9 + (i % 3) * 0.36,
        laneSide: 1,
        deliveredCount: 0,
        isYielding: false,
        yieldTimer: 0,
        currentSpeedFactor: 1,
        lateralNudge: 0,
        fwdX,
        fwdZ,
        stopSignTimer: 0,
        lastStoppedNode: -1,
        trafficTier,
        active: true,
        recentNodes: [startNode],
        preview: bp.preview,
      });
    }

    // 8. Spawn Multiple Flying Golden Pills Connecting the 3 Rim Pads <-> Off-Motherboard Orbital Sphere Worlds (with Citizen Boarding!)
    const pillCount = isHubWorld ? 6 : 3;
    for (let i = 0; i < pillCount; i++) {
      const pid = `auto-pill-${worldId}-${i}`;
      const rig = createGoldenPillRig(pid);
      this.root.add(rig.root);

      const pill: FlyingGoldenPill = {
        id: pid,
        name: `Golden Sovereign Pill 0${i + 1}`,
        badgeCode: `GP-${String(i + 1).padStart(2, '0')}`,
        root: rig.root,
        thruster: rig.thruster,
        mode: 'flying',
        startPos: new THREE.Vector3(),
        ctrlPos: new THREE.Vector3(),
        endPos: new THREE.Vector3(),
        flightT: (i / pillCount) * 0.82,
        flightDuration: 10 + (i % 4) * 2.5,
        dockTimer: 0,
        padIndex: i % this.padLocations.length,
        orbitalIndex: i % this.orbitalDestinations.length,
        passengerCitizenId: null,
        passengerName: null,
        flightCount: 0,
        routeLabel: 'Orbital Sphere Transit',
      };
      // Stagger pills: some flying straight to off-Motherboard Orbital Spheres, some landing at rim pads for boarding!
      this.planPillMission(pill, i % 3 === 0 ? 'landing' : 'flying_to_orbital');
      this.goldenPills.push(pill);
    }
    this.persistCivilizationRegistry();
  }

  private spawnPatrolBot(
    kind: 'security_bot' | 'medic_bot',
    idx: number,
    nodeCount: number,
    opts?: {
      customName?: string;
      startNodeOverride?: number;
      entityClassification?: 'android_llm';
      androidProfile?: PatrolBot['androidProfile'];
    }
  ) {
    const isSec = kind === 'security_bot';
    const bid = `auto-${kind}-${this.worldId}-${idx}`;
    const rig = createHumanoidBotRig(bid, kind, idx % 2 === 0);
    addSelectionCollider(rig.root, bid, 0.48, 2.6);
    const startNode =
      opts?.startNodeOverride !== undefined
        ? opts.startNodeOverride % nodeCount
        : ((isSec ? 4 : 7) + idx * 5) % nodeCount;
    const nextNode = this.pickNextNode(startNode, -1);
    const initProgress = (idx * 0.27) % 0.7;
    const sidewalkSide: 1 | -1 = idx % 2 === 0 ? 1 : -1;

    const pA = this.streetGraph.nodes[startNode].pos;
    const pB = this.streetGraph.nodes[nextNode].pos;
    rig.root.position.lerpVectors(pA, pB, initProgress);
    this.root.add(rig.root);

    this.bots.push({
      id: bid,
      kind,
      entityClassification: opts?.entityClassification,
      androidProfile: opts?.androidProfile,
      name:
        opts?.customName ??
        (isSec ? `Security Android Unit 0${idx + 1}` : `Health & Medic Android 0${idx + 1}`),
      badgeCode: isSec ? `SEC-0${idx + 1}` : `MED-0${idx + 1}`,
      accentHex: isSec ? '#38bdf8' : '#10b981',
      root: rig.root,
      headPivot: rig.headPivot,
      leftLeg: rig.leftLeg,
      rightLeg: rig.rightLeg,
      leftArm: rig.leftArm,
      rightArm: rig.rightArm,
      emblemBeacon: rig.emblemBeacon,
      nightAppearance: rig.nightAppearance,
      currentNode: startNode,
      targetNode: nextNode,
      edgeProgress: initProgress,
      speed: isSec ? 1.32 + (idx % 3) * 0.08 : 1.24 + (idx % 3) * 0.08,
      state: 'patrolling',
      stateTimer: 0,
      targetCitizenId: null,
      targetPortalWorld: null,
      targetPortalWorldId: null,
      portalRouteTargetNode: null,
      portalTimer: 0,
      portalEntryY: 0,
      actionCount: 0,
      lastReport: isSec
        ? 'Walking avenue beat — verifying citizen credentials on foot'
        : 'Walking district rounds — assisting citizens with repairs',
      walkPhase: idx * 1.4,
      portalCooldown: 16 + idx * 11,
      sidewalkSide,
      recentNodes: [startNode],
      sepOffsetX: 0,
      sepOffsetZ: 0,
      lastCheckX: rig.root.position.x,
      lastCheckZ: rig.root.position.z,
      stuckTimer: 0,
    });

    const spawnedBot = this.bots[this.bots.length - 1];
    if (idx === 0 && !opts?.customName && this.streetGraph.portalNodeIds.length > 0) {
      const firstGate = this.streetGraph.portalNodeIds[0];
      spawnedBot.portalRouteTargetNode = firstGate;
      spawnedBot.targetNode = this.pickStepToward(startNode, firstGate);
      spawnedBot.edgeProgress = 0;
    }
  }

  private pickNextNode(current: number, avoid: number): number {
    const node = this.streetGraph.nodes[current];
    if (!node || node.neighbors.length === 0) return current;
    const candidates = node.neighbors.filter((n) => n !== avoid);
    const pool = candidates.length > 0 ? candidates : node.neighbors;
    return pool[Math.floor(Math.random() * pool.length)];
  }

  /**
   * True Breadth-First Search shortest-path next-hop so ZERO citizens or bots EVER get stuck
   * in a dead-end or local minimum!
   */
  private pickStepToward(current: number, goal: number): number {
    const nodes = this.streetGraph.nodes;
    const startNode = nodes[current];
    if (!startNode || startNode.neighbors.length === 0) return current;
    if (current === goal || !nodes[goal]) return this.pickNextNode(current, -1);

    const visited = new Uint8Array(nodes.length);
    const firstHop = new Int32Array(nodes.length).fill(-1);
    const queue: number[] = [];

    visited[current] = 1;
    for (const nb of startNode.neighbors) {
      if (nb === goal) return nb;
      if (!visited[nb]) {
        visited[nb] = 1;
        firstHop[nb] = nb;
        queue.push(nb);
      }
    }

    let head = 0;
    while (head < queue.length) {
      const u = queue[head++];
      const hop = firstHop[u];
      const nbs = nodes[u].neighbors;
      for (let i = 0; i < nbs.length; i++) {
        const v = nbs[i];
        if (v === goal) return hop;
        if (!visited[v]) {
          visited[v] = 1;
          firstHop[v] = hop;
          queue.push(v);
        }
      }
    }

    // Fallback if unreachable component: walk freely along connected street!
    return this.pickNextNode(current, -1);
  }

  private beginCitizenStargateEntry(cit: RoamingCitizen, node: StreetNode) {
    if (!node.portalWorldId) return;
    cit.state = 'portal_entering';
    cit.targetPortalWorld = node.portalWorldName || worldDisplayName(node.portalWorldId);
    cit.targetPortalWorldId = node.portalWorldId;
    cit.portalTimer = 0;
    cit.portalEntryY = cit.root.position.y;
    cit.portalRouteTargetNode = null;
    cit.root.position.copy(node.pos);
    cit.root.rotation.y = node.portalFacingY ?? cit.root.rotation.y;
    cit.taskTargetLabel = `Entering Stargate to ${cit.targetPortalWorld}`;
    cit.doorPortalRing.visible = false;
  }

  private beginBotStargateEntry(bot: PatrolBot, node: StreetNode) {
    if (!node.portalWorldId) return;
    bot.state = 'portal_entering';
    bot.targetPortalWorld = node.portalWorldName || worldDisplayName(node.portalWorldId);
    bot.targetPortalWorldId = node.portalWorldId;
    bot.portalTimer = 0;
    bot.portalEntryY = bot.root.position.y;
    bot.portalRouteTargetNode = null;
    bot.root.position.copy(node.pos);
    bot.root.rotation.y = node.portalFacingY ?? bot.root.rotation.y;
    bot.lastReport = `Entering Stargate to ${bot.targetPortalWorld}`;
  }

  private getStargateArrivalNode(sourceWorldId: string): number | null {
    if (this.streetGraph.portalNodeIds.length === 0) return null;
    if (this.isHubWorld) {
      const returnGate = this.streetGraph.portalNodeIds.find(
        (id) => this.streetGraph.nodes[id].portalWorldId === sourceWorldId
      );
      if (returnGate !== undefined) return returnGate;
    }
    return this.streetGraph.portalNodeIds[0];
  }

  private processStargateArrivals(dt: number) {
    this.stargateArrivalCooldown = Math.max(0, this.stargateArrivalCooldown - dt);
    if (this.stargateArrivalCooldown > 0) return;

    const queue = pendingStargateArrivals.get(this.worldId);
    if (!queue?.length) return;
    const readyIndex = queue.findIndex((arrival) => Date.now() - arrival.createdAt >= 1200);
    if (readyIndex < 0) return;

    const arrivalNode = this.getStargateArrivalNode(queue[readyIndex].sourceWorldId);
    if (arrivalNode === null) return;

    const [arrival] = queue.splice(readyIndex, 1);
    this.stargateArrivalCooldown = 3.5 + Math.random() * 3.5;
    if (queue.length === 0) pendingStargateArrivals.delete(this.worldId);

    const node = this.streetGraph.nodes[arrivalNode];
    if (arrival.actorKind === 'citizen') {
      this.spawnStargateCitizen(arrival, arrivalNode);
    } else {
      this.spawnPatrolBot(arrival.actorKind, this.bots.length, this.streetGraph.nodes.length, {
        customName: arrival.name,
        startNodeOverride: arrivalNode,
      });
      const visitor = this.bots[this.bots.length - 1];
      visitor.state = 'portal_arriving';
      visitor.stateTimer = STARGATE_ARRIVAL_DURATION;
      visitor.portalTimer = 0;
      visitor.targetPortalWorld = arrival.sourceWorldName;
      visitor.targetPortalWorldId = arrival.sourceWorldId;
      visitor.currentNode = arrivalNode;
      visitor.targetNode = this.pickNextNode(arrivalNode, -1);
      visitor.edgeProgress = 0;
      visitor.root.visible = true;
      visitor.root.position.set(node.pos.x, 2.2, node.pos.z);
      visitor.root.scale.setScalar(0.08);
      visitor.root.rotation.y = node.portalFacingY ?? visitor.root.rotation.y;
      visitor.lastReport = `Arriving from ${arrival.sourceWorldName} through a Stargate`;
    }
  }

  private spawnStargateCitizen(arrival: StargateArrival, nodeId: number) {
    const index = this.citizens.length;
    const profile = CITIZEN_PROFILES[index % CITIZEN_PROFILES.length];
    const style: 'ribbon_spiral' | 'hollow_neural' =
      index % 2 === 0 ? 'ribbon_spiral' : 'hollow_neural';
    const id = `stargate-citizen-${arrival.id}`;
    const colorHex = arrival.accentHex || profile.color;
    const rig = createHollowLightBeingRig(id, colorHex, style, index % 2 === 0);
    addSelectionCollider(rig.root, id, 0.52, 2.8);
    const plumbob = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.15, 0),
      new THREE.MeshStandardMaterial({
        color: '#34d399',
        emissive: '#10b981',
        emissiveIntensity: 1.85,
        roughness: 0.15,
      })
    );
    plumbob.scale.set(0.75, 1.45, 0.75);
    plumbob.position.set(0, 2.55, 0);
    rig.root.add(plumbob);

    const doorPortalRing = new THREE.Mesh(
      new THREE.RingGeometry(0.45, 0.72, 22),
      new THREE.MeshBasicMaterial({
        color: colorHex,
        transparent: true,
        opacity: 0.78,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    doorPortalRing.visible = false;
    this.root.add(doorPortalRing);
    this.root.add(rig.root);

    const homeDest = this.homeDestinations[index % this.homeDestinations.length];
    const node = this.streetGraph.nodes[nodeId];
    rig.root.position.set(node.pos.x, 2.2, node.pos.z);
    rig.root.scale.setScalar(0.08);
    rig.root.rotation.y = node.portalFacingY ?? 0;

    const citizen: RoamingCitizen = {
      id,
      name: arrival.name,
      archetype: `Stargate Visitor · ${profile.archetype}`,
      style,
      simsRole: profile.simsRole,
      needs: { energy: 92, nourishment: 92, purpose: 82, community: 80 },
      badgeCode: `DLB-XW-${String(index + 1).padStart(3, '0')}`,
      colorHex,
      root: rig.root,
      headPivot: rig.headPivot,
      leftLeg: rig.leftLeg,
      rightLeg: rig.rightLeg,
      leftArm: rig.leftArm,
      rightArm: rig.rightArm,
      cargoMesh: rig.cargoMesh,
      workRing: rig.workRing,
      nightAppearance: rig.nightAppearance,
      plumbob,
      doorPortalRing,
      homeDest,
      activeDest: null,
      doorTransitT: 0,
      indoorStayDuration: 8,
      tasksSinceHome: 0,
      currentNode: nodeId,
      targetNode: this.pickNextNode(nodeId, -1),
      edgeProgress: 0,
      speed: 1.2 + (index % 3) * 0.14,
      state: 'portal_arriving',
      taskType: 'repair',
      taskTargetNode: nodeId,
      taskTargetLabel: `Arriving from ${arrival.sourceWorldName} through a Stargate`,
      assignedSiteId: null,
      boardingPillId: null,
      taskTimer: 0,
      briefingTimer: 0,
      completedTasks: 0,
      idVerifiedBy: null,
      idPauseTimer: 0,
      assistedByMedic: false,
      walkPhase: index * 1.1,
      sidewalkSide: index % 2 === 0 ? 1 : -1,
      sepOffsetX: 0,
      sepOffsetZ: 0,
      lastCheckX: node.pos.x,
      lastCheckZ: node.pos.z,
      stuckTimer: 0,
      portalCooldown: 35,
      portalRouteTargetNode: null,
      targetPortalWorld: arrival.sourceWorldName,
      targetPortalWorldId: arrival.sourceWorldId,
      portalTimer: 0,
      portalEntryY: 0,
    };
    this.citizens.push(citizen);
  }

  private pickNearestNodeTo(pos: THREE.Vector3): number {
    let bestId = 0;
    let bestDist = Infinity;
    for (let i = 0; i < this.streetGraph.nodes.length; i++) {
      const d = this.streetGraph.nodes[i].pos.distanceToSquared(pos);
      if (d < bestDist) {
        bestDist = d;
        bestId = i;
      }
    }
    return bestId;
  }

  private pickTaskForCitizen(
    seed: number,
    simsRole?: SimsCitizenRole
  ): {
    type: CitizenTaskType;
    nodeId: number;
    label: string;
    siteId?: string;
  } {
    // 1. Prioritize Live Need-Driven Sims Construction, Fast Demolition & Road Grader Sites!
    const activeSites = this.sims.activeSites.filter((s) => s.phase !== 'completed');
    if (activeSites.length > 0) {
      const preferredSite =
        simsRole === 'Road Crew'
          ? activeSites.find((s) => s.projectType === 'road_repair')
          : simsRole === 'Demolition Crew'
            ? activeSites.find((s) => s.phase === 'demolition') ?? activeSites[0]
            : activeSites[seed % activeSites.length];

      if (preferredSite) {
        const type: CitizenTaskType =
          preferredSite.projectType === 'road_repair'
            ? 'road_work'
            : preferredSite.phase === 'demolition'
              ? 'demolish'
              : 'build';
        const verb =
          type === 'road_work'
            ? 'Operating Road Paver at'
            : type === 'demolish'
              ? 'Fast Demolition Clearing at'
              : 'Phased 90s Construction at';
        return {
          type,
          nodeId: preferredSite.roadNodeId,
          label: `${verb} ${preferredSite.title}`,
          siteId: preferredSite.id,
        };
      }
    }

    const buildingIds = this.streetGraph.buildingNodeIds;
    const misaligned = buildingIds.filter((id) => this.streetGraph.nodes[id].needsAlignment);

    const roll = (seed + Math.floor(Math.random() * 6)) % 3;
    if (roll === 0 && misaligned.length > 0) {
      const nodeId = misaligned[Math.floor(Math.random() * misaligned.length)];
      return {
        type: 'realign',
        nodeId,
        label: `Zero-LLM Orientation Check at ${this.streetGraph.nodes[nodeId].buildingName || 'District Structure'}`,
      };
    }
    if (roll === 1 && buildingIds.length > 0) {
      const nodeId = buildingIds[Math.floor(Math.random() * buildingIds.length)];
      return {
        type: 'repair',
        nodeId,
        label: `Repairing ${this.streetGraph.nodes[nodeId].buildingName || 'Circuit Conduit'}`,
      };
    }
    const pool = buildingIds.length > 0 ? buildingIds : this.streetGraph.nodes.map((n) => n.id);
    const nodeId = pool[Math.floor(Math.random() * pool.length)];
    return {
      type: 'transport',
      nodeId,
      label: `Transporting parts to ${this.streetGraph.nodes[nodeId]?.buildingName || 'District Plaza'}`,
    };
  }

  /**
   * Plans safe, high-altitude Golden Pill missions strictly ABOVE all skyscrapers (y >= 26m cruise)
   * connecting the 3 clear Rim Landing Pads <-> Off-Motherboard Orbital Sphere Worlds!
   */
  private planPillMission(
    pill: FlyingGoldenPill,
    nextMode: 'landing' | 'flying_to_orbital' | 'flying'
  ) {
    const safeCruiseY = this.isHubWorld ? 30 : 22;

    if (pill.flightCount === 0) {
      const angle = Math.random() * Math.PI * 2;
      const spread = this.isHubWorld ? 64 : 34;
      pill.startPos.set(Math.cos(angle) * spread, safeCruiseY + Math.random() * 6, Math.sin(angle) * spread);
    } else {
      pill.startPos.copy(pill.root.position);
    }

    if (nextMode === 'landing') {
      const nextPad = (pill.padIndex + 1 + Math.floor(Math.random() * 2)) % this.padLocations.length;
      pill.padIndex = nextPad;
      const pad = this.padLocations[nextPad];
      pill.endPos.set(pad.pos.x, pad.pos.y + 0.45, pad.pos.z);
      pill.mode = 'landing';
      pill.routeLabel = pill.passengerName
        ? `Returning ${pill.passengerName} to ${pad.name}`
        : `Landing at ${pad.name} for Boarding`;
      // High control point directly above the landing pad so descent is steep & NEVER clips buildings!
      pill.ctrlPos.set(
        pad.pos.x * 0.92 + pill.startPos.x * 0.08,
        Math.max(safeCruiseY + 4, pill.startPos.y + 4),
        pad.pos.z * 0.92 + pill.startPos.z * 0.08
      );
    } else if (nextMode === 'flying_to_orbital' && this.orbitalDestinations.length > 0) {
      const nextOrb =
        (pill.orbitalIndex + 1 + Math.floor(Math.random() * this.orbitalDestinations.length)) %
        this.orbitalDestinations.length;
      pill.orbitalIndex = nextOrb;
      const dest = this.orbitalDestinations[nextOrb];
      // Approach just outside the celestial sphere perimeter!
      const dirToCenter = dest.pos.clone().normalize();
      pill.endPos.copy(dest.pos).addScaledVector(dirToCenter, -5.8);
      pill.endPos.y = Math.max(safeCruiseY - 2, dest.pos.y);
      pill.mode = 'flying_to_orbital';
      pill.routeLabel = pill.passengerName
        ? `Flying ${pill.passengerName} to ${dest.name}`
        : `Off-Motherboard Transit → ${dest.name}`;
      // Steep vertical climb straight above the takeoff pad BEFORE cruising over buildings!
      pill.ctrlPos.set(
        pill.startPos.x * 0.65 + pill.endPos.x * 0.35,
        Math.max(safeCruiseY + 8, pill.endPos.y + 8),
        pill.startPos.z * 0.65 + pill.endPos.z * 0.35
      );
    } else {
      const angle = Math.atan2(-pill.startPos.z, -pill.startPos.x) + (Math.random() - 0.5) * 1.1;
      const dist = this.isHubWorld ? 64 : 36;
      pill.endPos.set(
        Math.cos(angle) * dist,
        safeCruiseY + Math.random() * 8,
        Math.sin(angle) * dist
      );
      pill.mode = 'flying';
      pill.routeLabel = 'High-Altitude Outer Perimeter Patrol';
      pill.ctrlPos.set(
        (pill.startPos.x + pill.endPos.x) * 0.5,
        safeCruiseY + 10,
        (pill.startPos.z + pill.endPos.z) * 0.5
      );
    }

    pill.flightT = 0;
    pill.flightDuration = 9.5 + Math.random() * 4.5;
    pill.flightCount++;
  }

  public update(
    delta: number,
    elapsed: number,
    trafficPhase: 'green' | 'yellow' | 'red',
    dayFactor: number,
    timeOfDay = 0.25
  ) {
    const dt = Math.min(delta, 0.08);
    this.persistenceTimer -= dt;
    if (this.persistenceTimer <= 0) {
      this.persistCivilizationRegistry();
      this.persistenceTimer = 5;
    }
    if (this.streetGraph.nodes.length < 2) return;

    this.processStargateArrivals(dt);

    // 0. Advance Zero-LLM Living Sims Construction, Fast Demolition & Road Grader Simulation
    this.sims.update(dt, elapsed);

    // 1. Update Volumetric Clouds
    this.cloudMat.color.setRGB(
      0.52 + dayFactor * 0.42,
      0.66 + dayFactor * 0.3,
      0.66 + dayFactor * 0.28
    );
    this.cloudMat.emissiveIntensity = 0.2 + (1 - dayFactor) * 0.26;

    for (const c of this.clouds) {
      c.group.position.x += c.speedX * dt;
      c.group.position.z += c.speedZ * dt;
      c.group.position.y = c.baseY + Math.sin(elapsed * 0.35 + c.bobPhase) * 0.45;
      if (c.group.position.x > c.wrapLimit) c.group.position.x = -c.wrapLimit;
      if (c.group.position.z > c.wrapLimit) c.group.position.z = -c.wrapLimit;
    }

    // 2. Update Agent Lee (Calm slow walk — STOPS to let citizens approach him face-to-face! ZERO LASERS!)
    this.updateAgentLee(dt, elapsed);

    // 3. Update Living Sims Citizens (Daily Needs, Rest, Park/School, Construction/Demo/Road Work & Pill Boarding!)
    for (const cit of this.citizens) {
      this.updateCitizen(cit, dt, elapsed);
      updateActorNightAppearance(cit.nightAppearance, 1 - dayFactor, elapsed + cit.walkPhase);
    }

    // 4. Update Bipedal Walking Security & Health Bots (Walk on foot, slower pace, face-to-face checks, ZERO lasers!)
    for (const bot of this.bots) {
      this.updateBot(bot, dt, elapsed);
      updateActorNightAppearance(bot.nightAppearance, 1 - dayFactor, elapsed + bot.walkPhase);
    }

    // 5. Update Synchronized N-S & E-W Traffic Signal Lights (Real Red / Yellow / Green Cycling!)
    const cycle = elapsed % 16.0;
    const nsPhase: 'green' | 'yellow' | 'red' =
      cycle < 6.2 ? 'green' : cycle < 7.8 ? 'yellow' : 'red';
    const ewPhase: 'green' | 'yellow' | 'red' =
      cycle < 8.2 ? 'red' : cycle < 14.4 ? 'green' : 'yellow';

    const sig = this.streetGraph.signals;
    const nightBrightness = 1 + (1 - dayFactor) * 0.45;
    const inactiveBrightness = 0.08 + (1 - dayFactor) * 0.08;
    sig.nsRed.emissiveIntensity = nsPhase === 'red' ? 3.1 * nightBrightness : inactiveBrightness;
    sig.nsYellow.emissiveIntensity = nsPhase === 'yellow' ? 3.0 * nightBrightness : inactiveBrightness;
    sig.nsGreen.emissiveIntensity = nsPhase === 'green' ? 3.0 * nightBrightness : inactiveBrightness;
    sig.ewRed.emissiveIntensity = ewPhase === 'red' ? 3.1 * nightBrightness : inactiveBrightness;
    sig.ewYellow.emissiveIntensity = ewPhase === 'yellow' ? 3.0 * nightBrightness : inactiveBrightness;
    sig.ewGreen.emissiveIntensity = ewPhase === 'green' ? 3.0 * nightBrightness : inactiveBrightness;

    // 6. Update Time-of-Day Dynamic Traffic (Real Social Media Logos & Files on ALL roads — Anti-Collision Enabled!)
    const isEveningRush = timeOfDay >= 0.38 && timeOfDay <= 0.64;
    const isQuietNight = timeOfDay > 0.64 && timeOfDay < 0.94;

    for (let i = 0; i < this.travelers.length; i++) {
      const tv = this.travelers[i];
      const shouldBeActive =
        tv.trafficTier === 'night'
          ? true
          : tv.trafficTier === 'day'
            ? !isQuietNight
            : isEveningRush;
      tv.active = shouldBeActive;
      tv.root.visible = shouldBeActive;
      if (shouldBeActive) {
        this.updateDataTraveler(tv, i, dt, elapsed, nsPhase, ewPhase, trafficPhase);
      }
    }

    // 7. Strict Zero-Clipping Anti-Collision Pass (NO Bots, Citizens, Agent Lee, or Traffic Walking Through Each Other!)
    this.applyPedestrianSeparation(dt);

    // 8. Update Flying Golden Pills (High-Altitude Orbital Sphere Flights + Rim Pad Citizen Boarding!)
    for (const pill of this.goldenPills) {
      this.updateGoldenPill(pill, dt, elapsed);
    }
  }

  /**
   * Populates REAL 3D Home & Work/Civic Building doorway coordinates matching both placed objects
   * and the exact procedural Homes & City Towers rendered by WorldViewport3D so citizens physically
   * walk up to real doorways, step inside for a set time, and walk back out!
   */
  private populateWorldBuildingAndHomeDestinations(
    objects: PlacedObjectRecord[],
    isHubWorld: boolean
  ) {
    const registerDest = (
      id: string,
      name: string,
      bx: number,
      bz: number,
      footprintR: number,
      isHome: boolean,
      accentHex: string
    ) => {
      const interiorPos = new THREE.Vector3(bx, 0, bz);
      const roadNodeId = this.pickNearestNodeTo(interiorPos);
      const roadPos = this.streetGraph.nodes[roadNodeId].pos;
      const dx = roadPos.x - bx;
      const dz = roadPos.z - bz;
      const d = Math.hypot(dx, dz) || 1;
      // Place doorway cleanly on the side of the building facing the nearest street!
      const doorDist = Math.min(d * 0.75, Math.max(1.25, footprintR + 0.35));
      const doorPos = new THREE.Vector3(
        bx + (dx / d) * doorDist,
        0,
        bz + (dz / d) * doorDist
      );
      const dest: BuildingDestination = {
        id,
        name,
        isHome,
        roadNodeId,
        doorPos,
        interiorPos,
        accentHex,
      };
      if (isHome) this.homeDestinations.push(dest);
      else this.buildingDestinations.push(dest);
    };

    // 1. Placed Ground Buildings & Homes
    objects.forEach((rec, idx) => {
      if (!rec.visible) return;
      if (Math.abs(rec.position[1]) > 3.5) return;
      const dist = Math.hypot(rec.position[0], rec.position[2]);
      if (dist < 4.5 || dist > (isHubWorld ? 56 : 36)) return;
      const aid = rec.catalogAssetId;
      if (
        aid === 'civic-street-avenue' ||
        aid === 'circuit-trace-road' ||
        aid === 'neon-streetlamp' ||
        aid === 'traffic-signal-gantry' ||
        aid === 'digital-light-being' ||
        aid === 'agent-lee-entity' ||
        aid === 'mechanical-android-model'
      ) {
        return;
      }
      const lowerName = `${rec.name} ${aid}`.toLowerCase();
      const isHome =
        lowerName.includes('home') ||
        lowerName.includes('house') ||
        lowerName.includes('villa') ||
        lowerName.includes('residence') ||
        lowerName.includes('loft');
      registerDest(
        `placed-${rec.instanceId}-${idx}`,
        rec.name,
        rec.position[0],
        rec.position[2],
        isHome ? 1.85 : 2.35,
        isHome,
        isHome ? '#38bdf8' : '#34d399'
      );
    });

    // 2. Exact Deterministic Procedural Homes & Towers (1-to-1 coordinates with WorldViewport3D!)
    if (isHubWorld) {
      let homeNum = 1;
      let towerNum = 1;
      const step = 4.25;
      for (let gx = -56; gx <= 56; gx += step) {
        for (let gz = -56; gz <= 56; gz += step) {
          const rawDist = Math.hypot(gx, gz);
          if (rawDist < 34.5) continue;
          const hash = Math.abs(Math.sin(gx * 12.9898 + gz * 78.233) * 43758.5453) % 1;
          const clusterWave = Math.sin(gx * 0.14) * Math.cos(gz * 0.14);
          if (clusterWave < -0.35 && hash < 0.55) continue;
          if (hash < 0.16) continue;

          const jx = gx + (hash - 0.5) * 0.85;
          const jz = gz + (((hash * 7.3) % 1) - 0.5) * 0.85;
          const w = 2.0 + ((hash * 3.7) % 1) * 1.65;
          const d = 2.0 + ((hash * 5.1) % 1) * 1.65;
          const footR = Math.hypot(w, d) * 0.54;
          if (!isPointClearOfPlannedRoads(jx, jz, footR, true)) continue;

          if (hash > 0.84 && homeNum <= 18) {
            registerDest(
              `hub-home-${homeNum}`,
              `Sovereign Residence #${homeNum}`,
              jx,
              jz,
              footR,
              true,
              '#38bdf8'
            );
            homeNum++;
          } else if (towerNum <= 24 && (homeNum + towerNum) % 3 === 0) {
            registerDest(
              `hub-tower-${towerNum}`,
              towerNum % 2 === 0 ? `Emerald Spire #${towerNum}` : `Gold Commerce Tower #${towerNum}`,
              jx,
              jz,
              footR,
              false,
              towerNum % 2 === 0 ? '#10b981' : '#f5c352'
            );
            towerNum++;
          }
        }
      }
    } else {
      // Sub-world Ring 1 Sovereign Homes (exact match to WorldViewport3D!)
      let homeNum = 1;
      const homeSlots = 28;
      for (let i = 0; i < homeSlots; i++) {
        const a = (i / homeSlots) * Math.PI * 2 + 0.14;
        const r = 15.8 + (i % 3) * 2.4;
        const hx = Math.cos(a) * r;
        const hz = Math.sin(a) * r;
        if (!isPointClearOfPlannedRoads(hx, hz, 2.05, false)) continue;
        registerDest(
          `sub-home-${homeNum}`,
          `Sovereign Villa #${homeNum}`,
          hx,
          hz,
          1.65,
          true,
          '#38bdf8'
        );
        homeNum++;
      }

      // Sub-world Ring 2 Architectural City Towers (exact match to WorldViewport3D!)
      let towerNum = 1;
      const towerSlots = 44;
      for (let i = 0; i < towerSlots; i++) {
        const a = (i / towerSlots) * Math.PI * 2 + 0.06;
        const r = 27.6 + (i % 3) * 2.5;
        const tx = Math.cos(a) * r;
        const tz = Math.sin(a) * r;
        const w = 2.3 + (i % 3) * 0.7;
        const d = 2.2 + ((i + 1) % 3) * 0.65;
        const footR = Math.hypot(w, d) * 0.55;
        if (!isPointClearOfPlannedRoads(tx, tz, footR, false)) continue;
        registerDest(
          `sub-tower-${towerNum}`,
          i % 2 === 1 ? `Gold Civic Tower #${towerNum}` : `Emerald District Hall #${towerNum}`,
          tx,
          tz,
          footR,
          false,
          i % 2 === 1 ? '#f5c352' : '#10b981'
        );
        towerNum++;
      }
    }

    // Fallback safety guarantee so homeDestinations & buildingDestinations are NEVER empty
    if (this.homeDestinations.length === 0) {
      const n0 = this.streetGraph.nodes[0]?.pos ?? new THREE.Vector3(14, 0, 14);
      this.homeDestinations.push({
        id: 'fallback-home-1',
        name: 'Sovereign Residence #1',
        isHome: true,
        roadNodeId: 0,
        doorPos: n0.clone().add(new THREE.Vector3(1.8, 0, 1.8)),
        interiorPos: n0.clone().add(new THREE.Vector3(3.0, 0, 3.0)),
        accentHex: '#38bdf8',
      });
    }
    if (this.buildingDestinations.length === 0) {
      const idx = Math.min(2, this.streetGraph.nodes.length - 1);
      const n1 = this.streetGraph.nodes[idx]?.pos ?? new THREE.Vector3(-14, 0, 14);
      this.buildingDestinations.push({
        id: 'fallback-bldg-1',
        name: 'Civic Operations Pavilion',
        isHome: false,
        roadNodeId: idx,
        doorPos: n1.clone().add(new THREE.Vector3(-1.8, 0, 1.8)),
        interiorPos: n1.clone().add(new THREE.Vector3(-3.0, 0, 3.0)),
        accentHex: '#34d399',
      });
    }
  }

  /**
   * Smooth damped personal-space separation solver: writes into persistent sepOffsetX/Z
   * so bots and citizens glide politely around each other and passing road data WITHOUT
   * snapping or jittering back to road centerlines!
   */
  private applyPedestrianSeparation(dt: number) {
    interface BipedalRef {
      pos: THREE.Vector3;
      radius: number;
      actor: { sepOffsetX: number; sepOffsetZ: number };
    }
    const walkers: BipedalRef[] = [];
    for (const c of this.citizens) {
      if (
        c.root.visible &&
        c.state !== 'aboard_pill' &&
        c.state !== 'entering_building' &&
        c.state !== 'inside_building' &&
        c.state !== 'inside_home' &&
        c.state !== 'exiting_building' &&
        c.state !== 'portal_entering' &&
        c.state !== 'portal_arriving'
      ) {
        walkers.push({ pos: c.root.position, radius: 0.56, actor: c });
      }
    }
    for (const b of this.bots) {
      if (
        b.root.visible &&
        b.state !== 'portal_transit' &&
        b.state !== 'portal_entering' &&
        b.state !== 'portal_arriving'
      ) {
        walkers.push({ pos: b.root.position, radius: 0.6, actor: b });
      }
    }

    // Gently decay previous separation offsets back toward 0 when clear
    const decay = Math.exp(-dt * 3.2);
    for (const w of walkers) {
      w.actor.sepOffsetX *= decay;
      w.actor.sepOffsetZ *= decay;
    }

    const pushStrength = Math.min(0.65, dt * 4.5);
    for (let i = 0; i < walkers.length; i++) {
      for (let j = i + 1; j < walkers.length; j++) {
        const a = walkers[i];
        const b = walkers[j];
        const dx = b.pos.x - a.pos.x;
        const dz = b.pos.z - a.pos.z;
        const minDist = a.radius + b.radius + 0.14;
        const distSq = dx * dx + dz * dz;
        if (distSq < minDist * minDist) {
          const dist = Math.sqrt(distSq);
          const nx = dist > 0.005 ? dx / dist : Math.cos(i * 1.7 + j);
          const nz = dist > 0.005 ? dz / dist : Math.sin(i * 1.7 + j);
          const overlap = (minDist - dist) * pushStrength;
          a.actor.sepOffsetX = THREE.MathUtils.clamp(a.actor.sepOffsetX - nx * overlap * 0.5, -1.05, 1.05);
          a.actor.sepOffsetZ = THREE.MathUtils.clamp(a.actor.sepOffsetZ - nz * overlap * 0.5, -1.05, 1.05);
          b.actor.sepOffsetX = THREE.MathUtils.clamp(b.actor.sepOffsetX + nx * overlap * 0.5, -1.05, 1.05);
          b.actor.sepOffsetZ = THREE.MathUtils.clamp(b.actor.sepOffsetZ + nz * overlap * 0.5, -1.05, 1.05);
        }
      }
    }

    // Keep pedestrians politely clear of passing road data packets
    for (const w of walkers) {
      for (const tv of this.travelers) {
        if (!tv.active) continue;
        const dx = w.pos.x - tv.root.position.x;
        const dz = w.pos.z - tv.root.position.z;
        const minDist = 1.25;
        const dSq = dx * dx + dz * dz;
        if (dSq < minDist * minDist && dSq > 0.0001) {
          const d = Math.sqrt(dSq);
          const push = (minDist - d) * pushStrength;
          w.actor.sepOffsetX = THREE.MathUtils.clamp(w.actor.sepOffsetX + (dx / d) * push, -1.15, 1.15);
          w.actor.sepOffsetZ = THREE.MathUtils.clamp(w.actor.sepOffsetZ + (dz / d) * push, -1.15, 1.15);
        }
      }
      w.pos.x += w.actor.sepOffsetX;
      w.pos.z += w.actor.sepOffsetZ;
    }
  }

  /**
   * THE ONE UNIQUE AGENT LEE — TRAVELS ACROSS ALL WORLDS & THE MOTHERBOARD!
   * Arrives above center in a Golden-Emerald Warp Pillar -> Hovers briefly -> Broadcasts Simultaneous
   * Directive Rays to ALL Citizens & Bots -> Departs in Warp Pillar to tour EVERY OTHER world & the
   * Motherboard -> Returns back to this world to broadcast again!
   */
  private updateAgentLee(dt: number, elapsed: number) {
    const lee = this.agentLee;
    const isBroadcasting = lee.mode === 'broadcasting_directives';
    const isWarping = lee.mode === 'arriving' || lee.mode === 'departing';

    // Spin triple counter-rotating sovereign halos & glowing heart prism
    const spinBoost = isBroadcasting ? 3.2 : isWarping ? 4.2 : 1.0;
    lee.halo.rotation.y += dt * 1.15 * spinBoost;
    lee.haloMid.rotation.y -= dt * 0.85 * spinBoost;
    lee.haloMid.rotation.z = Math.sin(elapsed * 0.9) * 0.22;
    lee.haloOuter.rotation.y += dt * 0.62 * spinBoost;
    lee.corePrism.rotation.y += dt * 1.8 * spinBoost;
    lee.corePrism.rotation.x = Math.sin(elapsed * 1.4) * 0.35;

    const wingWave = Math.sin(elapsed * (isBroadcasting ? 4.0 : 1.7)) * (isBroadcasting ? 0.28 : 0.12);
    lee.wingLeft.rotation.y = wingWave;
    lee.wingRight.rotation.y = -wingWave;

    // 1. ARRIVING FROM CROSS-WORLD TOUR (Descends in Vertical Warp Pillar above center!)
    if (lee.mode === 'arriving') {
      lee.broadcastActive = false;
      lee.rayGroup.visible = false;
      lee.root.visible = true;
      lee.phaseTimer -= dt;
      const frac = 1 - Math.max(0, lee.phaseTimer) / 2.3;
      const eased = 1 - Math.pow(1 - frac, 3);
      const y = THREE.MathUtils.lerp(lee.hoverBaseY + 26, lee.hoverBaseY, eased);
      lee.root.position.set(0, y, 0);
      lee.root.scale.setScalar(1.75 * (0.45 + 0.55 * eased));
      lee.root.rotation.y += dt * 2.2 * (1 - frac * 0.6);

      lee.warpBeam.visible = true;
      lee.warpBeamMat.opacity = Math.sin(frac * Math.PI) * (this.isHubWorld ? 0.14 : 0.45);
      lee.centerBeaconMat.opacity = 0.65;
      lee.centerBeaconRing.scale.setScalar(1.0 + Math.sin(elapsed * 6) * 0.15);
      lee.currentFocusLabel = 'Warping in from cross-world tour — stabilizing above center';

      if (lee.phaseTimer <= 0) {
        lee.root.scale.setScalar(1.75);
        lee.warpBeam.visible = false;
        lee.mode = 'hovering_watch';
        lee.phaseTimer = 2.6;
      }
      return;
    }

    // 2. BRIEF HOVERING WATCH BEFORE DIRECTIVE RAY BROADCAST
    if (lee.mode === 'hovering_watch') {
      lee.broadcastActive = false;
      lee.rayGroup.visible = false;
      lee.warpBeam.visible = false;
      lee.root.visible = true;
      lee.phaseTimer -= dt;
      const hoverY = lee.hoverBaseY + Math.sin(elapsed * 1.5) * 0.28;
      lee.root.position.set(0, THREE.MathUtils.lerp(lee.root.position.y, hoverY, Math.min(1, dt * 4)), 0);
      lee.root.rotation.y += dt * 0.35;
      lee.leftArm.rotation.z = THREE.MathUtils.lerp(lee.leftArm.rotation.z, 0.26, Math.min(1, dt * 4));
      lee.rightArm.rotation.z = THREE.MathUtils.lerp(lee.rightArm.rotation.z, -0.26, Math.min(1, dt * 4));
      lee.leftArm.rotation.x = -0.14;
      lee.rightArm.rotation.x = -0.14;
      lee.centerBeaconMat.opacity = 0.42;
      lee.currentFocusLabel = `Hovering directly above center · World-wide Directive Ray in ${Math.max(0, Math.ceil(lee.phaseTimer))}s`;

      if (lee.phaseTimer <= 0) {
        lee.mode = 'broadcasting_directives';
        lee.broadcastActive = true;
        lee.broadcastTimer = 5.2;
      }
      return;
    }

    // 3. SIMULTANEOUS WORLD-WIDE DIRECTIVE RAY BROADCAST (ALL outdoor citizens & bots stop & look UP!)
    if (lee.mode === 'broadcasting_directives') {
      lee.broadcastActive = true;
      lee.broadcastTimer -= dt;
      lee.warpBeam.visible = false;
      lee.root.visible = true;
      lee.currentFocusLabel =
        'Broadcasting synchronized Sovereign Directive Rays to all citizens & bots';

      const targetY = lee.hoverBaseY + 1.2 + Math.sin(elapsed * 2.4) * 0.22;
      lee.root.position.set(0, THREE.MathUtils.lerp(lee.root.position.y, targetY, Math.min(1, dt * 4)), 0);
      lee.root.rotation.y += dt * 0.65;
      lee.leftArm.rotation.z = THREE.MathUtils.lerp(lee.leftArm.rotation.z, 1.15, Math.min(1, dt * 5));
      lee.rightArm.rotation.z = THREE.MathUtils.lerp(lee.rightArm.rotation.z, -1.15, Math.min(1, dt * 5));
      lee.leftArm.rotation.x = -0.35;
      lee.rightArm.rotation.x = -0.35;
      lee.leftLeg.rotation.x = 0.08;
      lee.rightLeg.rotation.x = -0.06;

      lee.rayGroup.visible = true;
      const pulse = 0.55 + Math.sin(elapsed * 7.5) * 0.22;
      lee.rayMat.opacity = Math.min(
        this.isHubWorld ? 0.14 : 0.82,
        pulse * Math.min(1, lee.broadcastTimer * 1.6)
      );
      lee.rayRingMat.opacity = Math.min(
        this.isHubWorld ? 0.2 : 0.92,
        (0.62 + Math.sin(elapsed * 6.0) * 0.25) * Math.min(1, lee.broadcastTimer * 1.6)
      );
      lee.centerBeaconMat.opacity = 0.85;
      lee.centerBeaconRing.scale.setScalar(1.25 + Math.sin(elapsed * 8) * 0.14);

      const originVec = _vA.set(0, lee.root.position.y + 1.38 * 1.75, 0);
      const upVec = _vC.set(0, 1, 0);
      let rayIdx = 0;

      const emitRayTo = (targetPos: THREE.Vector3) => {
        if (rayIdx >= lee.rayBeams.length) return;
        const beam = lee.rayBeams[rayIdx];
        const ring = lee.rayPulseRings[rayIdx];
        const endVec = _vB.set(targetPos.x, targetPos.y + 1.45, targetPos.z);
        _vDir.subVectors(endVec, originVec);
        const dist = _vDir.length();
        if (dist < 0.2) return;

        beam.visible = true;
        beam.position.copy(originVec).addScaledVector(_vDir, 0.5);
        beam.scale.set(1, dist, 1);
        _vDir.normalize();
        beam.quaternion.setFromUnitVectors(upVec, _vDir);

        ring.visible = true;
        ring.position.set(targetPos.x, targetPos.y + 0.14, targetPos.z);
        ring.scale.setScalar(0.85 + Math.sin(elapsed * 6.5 + rayIdx) * 0.28);
        rayIdx++;
      };

      for (const c of this.citizens) {
        if (
          c.root.visible &&
          c.state !== 'aboard_pill' &&
          c.state !== 'inside_home' &&
          c.state !== 'inside_building' &&
          c.state !== 'portal_entering' &&
          c.state !== 'portal_arriving'
        ) {
          emitRayTo(c.root.position);
        }
      }
      for (const b of this.bots) {
        if (
          b.root.visible &&
          b.state !== 'portal_transit' &&
          b.state !== 'portal_entering' &&
          b.state !== 'portal_arriving'
        ) {
          emitRayTo(b.root.position);
        }
      }
      for (let i = rayIdx; i < lee.rayBeams.length; i++) {
        lee.rayBeams[i].visible = false;
        lee.rayPulseRings[i].visible = false;
      }

      if (lee.broadcastTimer <= 0) {
        lee.broadcastActive = false;
        lee.broadcastCount++;
        lee.rayGroup.visible = false;
        for (let i = 0; i < lee.rayBeams.length; i++) {
          lee.rayBeams[i].visible = false;
          lee.rayPulseRings[i].visible = false;
        }
        this.citizens.forEach((cit, idx) => {
          if (cit.state === 'approaching_lee' || cit.state === 'receiving_briefing') {
            this.assignCitizenNextRoutine(cit, idx);
          }
          lee.dispatchedCount++;
        });
        this.bots.forEach((bot) => {
          if (bot.state === 'walking_to_lee' || bot.state === 'reporting_to_lee') {
            bot.state = 'patrolling';
            bot.targetCitizenId = null;
          }
        });
        // Briefly observe execution, then DEPART to tour all other worlds & the Motherboard!
        lee.mode = 'post_broadcast_watch';
        lee.phaseTimer = 2.4;
      }
      return;
    }

    // 4. BRIEF CONFIRMATION BEFORE DEPARTING FOR NEXT WORLD
    if (lee.mode === 'post_broadcast_watch') {
      lee.broadcastActive = false;
      lee.phaseTimer -= dt;
      const hoverY = lee.hoverBaseY + Math.sin(elapsed * 1.6) * 0.24;
      lee.root.position.set(0, THREE.MathUtils.lerp(lee.root.position.y, hoverY, Math.min(1, dt * 4)), 0);
      lee.root.rotation.y += dt * 0.45;
      lee.leftArm.rotation.z = THREE.MathUtils.lerp(lee.leftArm.rotation.z, 0.25, Math.min(1, dt * 4));
      lee.rightArm.rotation.z = THREE.MathUtils.lerp(lee.rightArm.rotation.z, -0.25, Math.min(1, dt * 4));
      lee.centerBeaconMat.opacity = 0.4;
      const nextStop = lee.tourStops[0]?.name ?? 'Connected LeeWay Worlds';
      lee.currentFocusLabel = `Directives issued · Departing for ${nextStop} in ${Math.max(0, Math.ceil(lee.phaseTimer))}s`;

      if (lee.phaseTimer <= 0) {
        lee.mode = 'departing';
        lee.phaseTimer = 2.4;
      }
      return;
    }

    // 5. DEPARTING — ASCENDS INTO VERTICAL GOLDEN-EMERALD WARP PILLAR & LEAVES THIS WORLD!
    if (lee.mode === 'departing') {
      lee.broadcastActive = false;
      lee.rayGroup.visible = false;
      lee.root.visible = true;
      lee.phaseTimer -= dt;
      const frac = 1 - Math.max(0, lee.phaseTimer) / 2.4;
      const eased = frac * frac * frac;
      const y = THREE.MathUtils.lerp(lee.hoverBaseY, lee.hoverBaseY + 32, eased);
      lee.root.position.set(0, y, 0);
      lee.root.scale.setScalar(1.75 * Math.max(0.08, 1 - eased * 0.85));
      lee.root.rotation.y += dt * (1.2 + frac * 4.5);
      lee.leftArm.rotation.z = THREE.MathUtils.lerp(lee.leftArm.rotation.z, 1.35, Math.min(1, dt * 5));
      lee.rightArm.rotation.z = THREE.MathUtils.lerp(lee.rightArm.rotation.z, -1.35, Math.min(1, dt * 5));

      lee.warpBeam.visible = true;
      lee.warpBeamMat.opacity = Math.sin(frac * Math.PI) * (this.isHubWorld ? 0.16 : 0.52);
      lee.centerBeaconMat.opacity = 0.65 * (1 - frac);
      lee.currentFocusLabel = `Ascending to travel across all ${lee.tourStops.length} LeeWay worlds & Motherboard`;

      if (lee.phaseTimer <= 0) {
        lee.root.visible = false;
        lee.warpBeam.visible = false;
        lee.mode = 'away_touring';
        lee.tourIndex = 0;
        lee.tourStopTimer = 1.45; // Visits every single other world & Motherboard (~23s full ecosystem loop) before returning!
        lee.currentTourWorldName = lee.tourStops[0]?.name ?? 'Sovereign Motherboard';
      }
      return;
    }

    // 6. AWAY TOURING ALL OTHER LEEWAY WORLDS & THE MOTHERBOARD BEFORE RETURNING HERE!
    lee.broadcastActive = false;
    lee.root.visible = false;
    lee.rayGroup.visible = false;
    lee.warpBeam.visible = false;

    lee.tourStopTimer -= dt;
    const remainingStops = Math.max(1, lee.tourStops.length - lee.tourIndex);
    const etaSec = Math.max(1, Math.ceil((remainingStops - 1) * 1.45 + Math.max(0, lee.tourStopTimer)));
    lee.currentTourWorldName = lee.tourStops[lee.tourIndex]?.name ?? 'Sovereign Motherboard';
    lee.currentFocusLabel = `Touring ${lee.currentTourWorldName} (${lee.tourIndex + 1}/${lee.tourStops.length}) · Returning here in ${etaSec}s`;

    // Faint pulse on center anchor ring; flares brightly when within 2.5s of returning!
    const returningSoon = etaSec <= 3;
    lee.centerBeaconMat.opacity = returningSoon
      ? 0.45 + Math.sin(elapsed * 9) * 0.25
      : 0.14 + Math.sin(elapsed * 2.2) * 0.06;
    lee.centerBeaconRing.scale.setScalar(returningSoon ? 1.15 + Math.sin(elapsed * 7) * 0.12 : 1.0);

    if (lee.tourStopTimer <= 0) {
      lee.tourIndex++;
      if (lee.tourIndex >= lee.tourStops.length) {
        // Completed full tour of ALL other worlds & the Motherboard — RETURN to this world!
        lee.tourCompletedCount++;
        lee.tourIndex = 0;
        lee.mode = 'arriving';
        lee.phaseTimer = 2.3;
        lee.root.visible = true;
        lee.root.position.set(0, lee.hoverBaseY + 26, 0);
      } else {
        lee.tourStopTimer = 1.45;
      }
    }
  }

  private assignCitizenNextRoutine(cit: RoamingCitizen, seed: number) {
    // Regularly send EVERY citizen to their Selected Home (after 2 tasks OR when energy/nourishment dip!)
    const shouldGoHome =
      cit.tasksSinceHome >= 2 || cit.needs.energy < 52 || cit.needs.nourishment < 52;

    if (shouldGoHome) {
      cit.activeDest = cit.homeDest;
      cit.taskType = 'repair';
      cit.assignedSiteId = null;
      cit.taskTargetNode = cit.homeDest.roadNodeId;
      cit.indoorStayDuration = 9.5 + ((seed + cit.completedTasks) % 4) * 1.1; // 9.5s - 12.8s set home stay!
      cit.taskTargetLabel = `Heading to Selected Home · ${cit.homeDest.name}`;
      cit.state = 'traveling_home';
    } else {
      // Pick either an active Sims construction/road site (25% chance) OR a real 3D Building to physically enter!
      const nextTask = this.pickTaskForCitizen(cit.completedTasks + seed, cit.simsRole);
      const useSite = Boolean(nextTask.siteId) && (seed + cit.completedTasks) % 4 === 0;
      if (useSite) {
        cit.activeDest = null;
        cit.taskType = nextTask.type;
        cit.taskTargetNode = nextTask.nodeId;
        cit.taskTargetLabel = nextTask.label;
        cit.assignedSiteId = nextTask.siteId ?? null;
        cit.state = 'traveling_to_task';
      } else {
        const bldg =
          this.buildingDestinations[
            (seed + cit.completedTasks * 3 + cit.id.length) % this.buildingDestinations.length
          ];
        cit.activeDest = bldg;
        cit.taskType = (seed + cit.completedTasks) % 2 === 0 ? 'transport' : 'repair';
        cit.assignedSiteId = null;
        cit.taskTargetNode = bldg.roadNodeId;
        cit.indoorStayDuration = 6.5 + ((seed + cit.completedTasks) % 4) * 0.9; // 6.5s - 9.2s set indoor shift!
        cit.taskTargetLabel = `Heading inside ${bldg.name}`;
        cit.state = 'traveling_to_task';
      }
    }
    cit.targetNode = this.pickStepToward(cit.currentNode, cit.taskTargetNode);
    cit.edgeProgress = 0;
    cit.cargoMesh.visible = cit.taskType === 'transport' || cit.taskType === 'build';
  }

  private updateCitizen(cit: RoamingCitizen, dt: number, elapsed: number) {
    // 1. Animate hovering Sims Status Plumbob Crystal & update living Sims Needs
    cit.plumbob.rotation.y = elapsed * 1.8;
    cit.plumbob.position.y = 2.55 + Math.sin(elapsed * 2.8 + cit.walkPhase) * 0.08;
    const pMat = cit.plumbob.material as THREE.MeshStandardMaterial;
    cit.portalCooldown = Math.max(0, cit.portalCooldown - dt);

    if (cit.state === 'portal_entering') {
      const gate = this.streetGraph.nodes[cit.currentNode];
      cit.portalTimer += dt;
      const t = THREE.MathUtils.clamp(cit.portalTimer / STARGATE_ENTRY_DURATION, 0, 1);
      cit.root.visible = true;
      cit.root.position.set(
        gate.pos.x,
        cit.portalEntryY + Math.sin(t * Math.PI * 0.5) * 1.4,
        gate.pos.z
      );
      cit.root.scale.setScalar(1 - t * 0.94);
      cit.walkPhase += dt * 4.2;
      cit.leftLeg.rotation.x = Math.sin(cit.walkPhase) * 0.2 * (1 - t);
      cit.rightLeg.rotation.x = -cit.leftLeg.rotation.x;
      if (t >= 1 && cit.targetPortalWorldId) {
        cit.root.visible = false;
        cit.root.scale.setScalar(1);
        cit.state = 'portal_transit';
        cit.portalCooldown = 45;
        enqueueStargateArrival(cit.targetPortalWorldId, {
          id: `stargate-${cit.id}-${Date.now()}`,
          sourceWorldId: this.worldId,
          sourceWorldName: worldDisplayName(this.worldId),
          destinationWorldName: cit.targetPortalWorld ?? 'Connected World',
          actorKind: 'citizen',
          name: cit.name,
          accentHex: cit.colorHex,
          createdAt: Date.now(),
        });
      }
      return;
    }

    if (cit.state === 'portal_transit') {
      cit.root.visible = false;
      return;
    }

    if (cit.state === 'portal_arriving') {
      const gate = this.streetGraph.nodes[cit.currentNode];
      cit.portalTimer += dt;
      const t = THREE.MathUtils.clamp(cit.portalTimer / STARGATE_ARRIVAL_DURATION, 0, 1);
      cit.root.visible = true;
      cit.root.position.set(gate.pos.x, (1 - t) * 2.2, gate.pos.z);
      cit.root.scale.setScalar(0.08 + t * 0.92);
      if (t >= 1) {
        cit.root.scale.setScalar(1);
        cit.root.position.copy(gate.pos);
        cit.state = 'traveling_to_task';
        this.assignCitizenNextRoutine(cit, cit.completedTasks + cit.id.length);
      }
      return;
    }

    const isWorking = cit.state === 'working_task' || cit.state === 'inside_building';
    const isResting = cit.state === 'resting_home' || cit.state === 'inside_home';
    const isSocial = cit.state === 'visiting_community' || cit.state === 'aboard_pill';

    cit.needs.energy = Math.max(
      5,
      Math.min(100, cit.needs.energy + (isResting ? 9.5 : isWorking ? -1.4 : -0.65) * dt)
    );
    cit.needs.nourishment = Math.max(
      8,
      Math.min(100, cit.needs.nourishment + (isResting ? 11.0 : -0.75) * dt)
    );
    cit.needs.purpose = Math.max(
      10,
      Math.min(100, cit.needs.purpose + (isWorking ? 7.5 : -0.45) * dt)
    );
    cit.needs.community = Math.max(
      10,
      Math.min(100, cit.needs.community + (isSocial ? 9.0 : -0.5) * dt)
    );

    if (isWorking) {
      pMat.color.set('#fbbf24');
      pMat.emissive.set('#f59e0b');
    } else if (isResting || cit.state === 'traveling_home') {
      pMat.color.set('#38bdf8');
      pMat.emissive.set('#0284c7');
    } else if (cit.state === 'walking_to_pill') {
      pMat.color.set('#c084fc');
      pMat.emissive.set('#a855f7');
    } else if (cit.needs.energy < 36 || cit.needs.nourishment < 36) {
      pMat.color.set('#fb923c');
      pMat.emissive.set('#ea580c');
    } else {
      pMat.color.set('#34d399');
      pMat.emissive.set('#10b981');
    }

    // Aboard a Flying Golden Pill visiting an off-Motherboard Orbital Sphere World!
    if (cit.state === 'aboard_pill') {
      cit.root.visible = false;
      cit.doorPortalRing.visible = false;
      return;
    }

    // INSIDE SELECTED HOME OR WORK BUILDING FOR A SET TIME!
    if (cit.state === 'inside_home' || cit.state === 'inside_building') {
      cit.root.visible = false;
      cit.workRing.visible = false;
      cit.cargoMesh.visible = false;
      cit.taskTimer -= dt;

      if (cit.activeDest) {
        cit.doorPortalRing.visible = true;
        cit.doorPortalRing.position.set(cit.activeDest.doorPos.x, 1.05, cit.activeDest.doorPos.z);
        const portalMat = cit.doorPortalRing.material as THREE.MeshBasicMaterial;
        portalMat.color.set(cit.state === 'inside_home' ? '#38bdf8' : '#34d399');
        portalMat.opacity = 0.42 + Math.sin(elapsed * 4.5 + cit.walkPhase) * 0.22;
        cit.doorPortalRing.scale.setScalar(0.88 + Math.sin(elapsed * 3.5 + cit.walkPhase) * 0.16);
      }

      if (cit.taskTimer <= 0) {
        // Set stay time complete! Step back OUT of the doorway onto the street!
        cit.state = 'exiting_building';
        cit.doorTransitT = 0;
        cit.root.visible = true;
        if (cit.activeDest) {
          cit.root.position.copy(cit.activeDest.interiorPos);
        }
        cit.root.scale.setScalar(0.18);
      }
      return;
    }

    cit.root.visible = true;

    // SYNCHRONIZED AGENT LEE DIRECTIVE BROADCAST (Outdoor citizens stop immediately & look UP!)
    if (this.agentLee.broadcastActive) {
      const dx = -cit.root.position.x;
      const dz = -cit.root.position.z;
      if (dx * dx + dz * dz > 0.01) {
        cit.root.rotation.y = Math.atan2(dx, dz);
      }
      cit.headPivot.rotation.x = THREE.MathUtils.lerp(cit.headPivot.rotation.x, -0.62, Math.min(1, dt * 6));
      cit.leftLeg.rotation.x *= 0.82;
      cit.rightLeg.rotation.x *= 0.82;
      cit.leftArm.rotation.x = THREE.MathUtils.lerp(cit.leftArm.rotation.x, -0.32, Math.min(1, dt * 5));
      cit.rightArm.rotation.x = THREE.MathUtils.lerp(cit.rightArm.rotation.x, -0.32, Math.min(1, dt * 5));
      return;
    }
    cit.headPivot.rotation.x = THREE.MathUtils.lerp(cit.headPivot.rotation.x, 0, Math.min(1, dt * 6));

    // PHYSICALLY WALKING FROM STREET NODE UP TO DOORWAY & STEPPING INSIDE BUILDING / HOME!
    if (cit.state === 'entering_building') {
      const dest = cit.activeDest ?? cit.homeDest;
      const roadPos = this.streetGraph.nodes[cit.currentNode].pos;
      cit.doorTransitT += dt * 0.62; // ~1.6s smooth doorway entry walk
      cit.walkPhase += dt * 3.9;

      cit.doorPortalRing.visible = true;
      cit.doorPortalRing.position.set(dest.doorPos.x, 1.05, dest.doorPos.z);
      (cit.doorPortalRing.material as THREE.MeshBasicMaterial).color.set(
        dest.isHome ? '#38bdf8' : '#fde047'
      );
      cit.doorPortalRing.scale.setScalar(1.05 + Math.sin(elapsed * 8) * 0.14);

      if (cit.doorTransitT < 0.62) {
        const subT = cit.doorTransitT / 0.62;
        cit.root.position.lerpVectors(roadPos, dest.doorPos, subT);
        cit.root.scale.setScalar(1.0);
        _vDir.subVectors(dest.doorPos, roadPos);
      } else {
        const subT = Math.min(1, (cit.doorTransitT - 0.62) / 0.38);
        cit.root.position.lerpVectors(dest.doorPos, dest.interiorPos, subT);
        cit.root.scale.setScalar(Math.max(0.12, 1 - subT * 0.88));
        _vDir.subVectors(dest.interiorPos, dest.doorPos);
      }
      if (_vDir.lengthSq() > 0.001) {
        cit.root.rotation.y = Math.atan2(_vDir.x, _vDir.z);
      }
      const swing = Math.sin(cit.walkPhase) * 0.35;
      cit.leftLeg.rotation.x = swing;
      cit.rightLeg.rotation.x = -swing;
      cit.leftArm.rotation.x = -swing * 0.6;
      cit.rightArm.rotation.x = swing * 0.6;

      if (cit.doorTransitT >= 1) {
        cit.root.visible = false;
        cit.root.scale.setScalar(1.0);
        cit.taskTimer = cit.indoorStayDuration;
        if (dest.isHome) {
          cit.state = 'inside_home';
          cit.taskTargetLabel = `Resting inside Selected Home · ${dest.name}`;
        } else {
          cit.state = 'inside_building';
          cit.taskTargetLabel = `Working inside ${dest.name}`;
        }
      }
      return;
    }

    // PHYSICALLY STEPPING OUT OF BUILDING / HOME DOORWAY BACK ONTO THE STREET!
    if (cit.state === 'exiting_building') {
      const dest = cit.activeDest ?? cit.homeDest;
      const roadPos = this.streetGraph.nodes[cit.currentNode].pos;
      cit.doorTransitT += dt * 0.68; // ~1.45s smooth doorway exit walk
      cit.walkPhase += dt * 3.9;

      cit.doorPortalRing.visible = true;
      cit.doorPortalRing.position.set(dest.doorPos.x, 1.05, dest.doorPos.z);

      if (cit.doorTransitT < 0.38) {
        const subT = cit.doorTransitT / 0.38;
        cit.root.position.lerpVectors(dest.interiorPos, dest.doorPos, subT);
        cit.root.scale.setScalar(0.15 + subT * 0.85);
        _vDir.subVectors(dest.doorPos, dest.interiorPos);
      } else {
        const subT = Math.min(1, (cit.doorTransitT - 0.38) / 0.62);
        cit.root.position.lerpVectors(dest.doorPos, roadPos, subT);
        cit.root.scale.setScalar(1.0);
        _vDir.subVectors(roadPos, dest.doorPos);
      }
      if (_vDir.lengthSq() > 0.001) {
        cit.root.rotation.y = Math.atan2(_vDir.x, _vDir.z);
      }
      const swing = Math.sin(cit.walkPhase) * 0.35;
      cit.leftLeg.rotation.x = swing;
      cit.rightLeg.rotation.x = -swing;
      cit.leftArm.rotation.x = -swing * 0.6;
      cit.rightArm.rotation.x = swing * 0.6;

      if (cit.doorTransitT >= 1) {
        cit.root.scale.setScalar(1.0);
        cit.root.position.copy(roadPos);
        cit.doorPortalRing.visible = false;
        cit.completedTasks++;
        if (dest.isHome) {
          cit.tasksSinceHome = 0;
          cit.needs.energy = 100;
          cit.needs.nourishment = 100;
        } else {
          cit.tasksSinceHome++;
          cit.needs.purpose = Math.min(100, cit.needs.purpose + 32);
        }
        this.assignCitizenNextRoutine(cit, cit.completedTasks + cit.id.length);
      }
      return;
    }

    cit.doorPortalRing.visible = false;
    cit.root.scale.setScalar(1.0);

    // Pause politely when a walking Security Bot checks ID face-to-face
    if (cit.idPauseTimer > 0) {
      cit.idPauseTimer -= dt;
      cit.leftLeg.rotation.x *= 0.84;
      cit.rightLeg.rotation.x *= 0.84;
      cit.leftArm.rotation.x *= 0.84;
      cit.rightArm.rotation.x *= 0.84;
      return;
    }

    // Walking right up to a docked Flying Golden Pill to board for an Off-Motherboard Sphere Trip!
    if (cit.state === 'walking_to_pill') {
      const pill = this.goldenPills.find((p) => p.id === cit.boardingPillId);
      if (!pill || pill.mode !== 'docked') {
        cit.boardingPillId = null;
        this.assignCitizenNextRoutine(cit, cit.completedTasks + cit.id.length);
        return;
      }
      const padPos = this.padLocations[pill.padIndex].pos;
      const dx = padPos.x - cit.root.position.x;
      const dz = padPos.z - cit.root.position.z;
      const dist = Math.hypot(dx, dz);
      if (dist < 1.65) {
        cit.state = 'aboard_pill';
        cit.root.visible = false;
        pill.passengerCitizenId = cit.id;
        pill.passengerName = cit.name;
        pill.dockTimer = Math.min(pill.dockTimer, 1.2);
        return;
      }
      const step = Math.min(dist, cit.speed * 1.15 * dt);
      cit.root.position.x += (dx / dist) * step;
      cit.root.position.z += (dz / dist) * step;
      cit.root.rotation.y = Math.atan2(dx, dz);
      cit.walkPhase += dt * 3.8;
      const swing = Math.sin(cit.walkPhase) * 0.36;
      cit.leftLeg.rotation.x = swing;
      cit.rightLeg.rotation.x = -swing;
      cit.leftArm.rotation.x = -swing * 0.65;
      cit.rightArm.rotation.x = swing * 0.65;
      return;
    }

    if (cit.state === 'resting_home' || cit.state === 'visiting_community') {
      this.assignCitizenNextRoutine(cit, cit.completedTasks + cit.id.length);
      return;
    }

    if (cit.state === 'approaching_lee' || cit.state === 'receiving_briefing') {
      this.assignCitizenNextRoutine(cit, cit.completedTasks + cit.id.length);
      return;
    }

    // WALKING ALONG CLEAN CONNECTED SIDEWALKS TO TARGET BUILDING OR SELECTED HOME!
    if (
      cit.state === 'traveling_to_task' ||
      cit.state === 'traveling_home' ||
      cit.state === 'traveling_to_portal'
    ) {
      cit.workRing.visible = false;
      cit.cargoMesh.visible =
        cit.state === 'traveling_to_task' &&
        (cit.taskType === 'transport' || cit.taskType === 'build');

      // Guarantee targetNode is always a distinct valid street node
      if (cit.targetNode === cit.currentNode || !this.streetGraph.nodes[cit.targetNode]) {
        const target = cit.state === 'traveling_to_portal'
          ? cit.portalRouteTargetNode ?? cit.taskTargetNode
          : cit.taskTargetNode;
        cit.targetNode = this.pickStepToward(cit.currentNode, target);
        if (cit.targetNode === cit.currentNode) {
          cit.targetNode = this.pickNextNode(cit.currentNode, -1);
        }
        cit.edgeProgress = 0;
      }

      const a = this.streetGraph.nodes[cit.currentNode].pos;
      const b = this.streetGraph.nodes[cit.targetNode].pos;
      const segLen = Math.max(0.5, a.distanceTo(b));
      cit.edgeProgress += (cit.speed * dt) / segLen;
      cit.walkPhase += dt * 3.7;

      if (cit.edgeProgress >= 1) {
        cit.currentNode = cit.targetNode;
        cit.edgeProgress = 0;
        const currentNode = this.streetGraph.nodes[cit.currentNode];
        if (
          currentNode.isPortal &&
          cit.portalCooldown <= 0 &&
          (cit.portalRouteTargetNode === cit.currentNode || Math.random() < 0.35)
        ) {
          this.beginCitizenStargateEntry(cit, currentNode);
          return;
        }
        if (cit.currentNode === cit.taskTargetNode) {
          // Arrived at street node outside target Building or Selected Home!
          if (cit.state === 'traveling_home') {
            cit.activeDest = cit.homeDest;
            cit.state = 'entering_building';
            cit.doorTransitT = 0;
            cit.cargoMesh.visible = false;
            return;
          }
          if (cit.activeDest) {
            cit.state = 'entering_building';
            cit.doorTransitT = 0;
            cit.cargoMesh.visible = false;
            return;
          }
          // Otherwise active outdoor Sims construction / road grading site
          cit.state = 'working_task';
          cit.taskTimer = cit.assignedSiteId ? 10.5 : 5.4;
          cit.assistedByMedic = false;
          cit.cargoMesh.visible = false;
          cit.workRing.visible = true;
          if (cit.assignedSiteId) {
            const site = this.sims.activeSites.find((s) => s.id === cit.assignedSiteId);
            site?.assignedWorkerNames.add(cit.name);
          }
          return;
        }
        if (
          cit.portalRouteTargetNode === null &&
          cit.portalCooldown <= 0 &&
          this.streetGraph.portalNodeIds.length > 0 &&
          Math.random() < 0.08
        ) {
          const gateId =
            this.streetGraph.portalNodeIds[
              Math.floor(Math.random() * this.streetGraph.portalNodeIds.length)
            ];
          cit.portalRouteTargetNode = gateId;
          cit.taskTargetNode = gateId;
          cit.taskTargetLabel = `Walking to ${this.streetGraph.nodes[gateId].portalWorldName} Stargate`;
          cit.activeDest = null;
          cit.assignedSiteId = null;
          cit.state = 'traveling_to_portal';
        }
        const routeTarget =
          cit.state === 'traveling_to_portal'
            ? cit.portalRouteTargetNode ?? cit.taskTargetNode
            : cit.taskTargetNode;
        cit.targetNode = this.pickStepToward(cit.currentNode, routeTarget);
      }

      const pCur = this.streetGraph.nodes[cit.currentNode].pos;
      const pNxt = this.streetGraph.nodes[cit.targetNode].pos;
      _vDir.subVectors(pNxt, pCur);
      const dirLen = _vDir.length() || 1;
      const rightX = -_vDir.z / dirLen;
      const rightZ = _vDir.x / dirLen;
      const eKey =
        cit.currentNode < cit.targetNode
          ? `${cit.currentNode}-${cit.targetNode}`
          : `${cit.targetNode}-${cit.currentNode}`;
      const rw = this.streetGraph.edgeWidthMap.get(eKey) ?? 1.9;
      const swOff = this.streetGraph.pedestrianOnlyEdgeKeys.has(eKey)
        ? 0
        : cit.sidewalkSide * (rw * 0.5 + 0.24);

      cit.root.position.lerpVectors(pCur, pNxt, cit.edgeProgress);
      cit.root.position.x += rightX * swOff;
      cit.root.position.z += rightZ * swOff;
      if (_vDir.lengthSq() > 0.001) {
        cit.root.rotation.y = Math.atan2(_vDir.x, _vDir.z);
      }

      // Anti-stuck watchdog for citizens
      const moved = Math.hypot(
        cit.root.position.x - cit.lastCheckX,
        cit.root.position.z - cit.lastCheckZ
      );
      if (moved > 0.35) {
        cit.lastCheckX = cit.root.position.x;
        cit.lastCheckZ = cit.root.position.z;
        cit.stuckTimer = 0;
      } else {
        cit.stuckTimer += dt;
        if (cit.stuckTimer > 2.4) {
          cit.stuckTimer = 0;
          cit.edgeProgress = 0;
          cit.targetNode = this.pickNextNode(cit.currentNode, -1);
          cit.lastCheckX = cit.root.position.x;
          cit.lastCheckZ = cit.root.position.z;
        }
      }

      const swing = Math.sin(cit.walkPhase) * 0.35;
      cit.leftLeg.rotation.x = swing;
      cit.rightLeg.rotation.x = -swing;
      if (cit.cargoMesh.visible) {
        cit.leftArm.rotation.x = -0.82;
        cit.rightArm.rotation.x = -0.82;
      } else {
        cit.leftArm.rotation.x = -swing * 0.65;
        cit.rightArm.rotation.x = swing * 0.65;
      }
      return;
    }

    if (cit.state === 'working_task') {
      const rate = cit.assistedByMedic ? 1.8 : 1.0;
      cit.taskTimer -= dt * rate;
      cit.workRing.visible = true;
      cit.workRing.rotation.z += dt * 1.4;
      cit.leftLeg.rotation.x *= 0.85;
      cit.rightLeg.rotation.x *= 0.85;
      cit.leftArm.rotation.x = -0.58 + Math.sin(elapsed * 4.0) * 0.22;
      cit.rightArm.rotation.x = -0.58 - Math.sin(elapsed * 4.0) * 0.22;

      if (cit.taskTimer <= 0) {
        cit.completedTasks++;
        cit.tasksSinceHome++;
        cit.workRing.visible = false;
        if (cit.assignedSiteId) {
          const site = this.sims.activeSites.find((s) => s.id === cit.assignedSiteId);
          site?.assignedWorkerNames.delete(cit.name);
          cit.assignedSiteId = null;
        }
        this.assignCitizenNextRoutine(cit, cit.completedTasks + cit.id.length);
      }
    }
  }

  private updateBot(bot: PatrolBot, dt: number, elapsed: number) {
    bot.portalCooldown = Math.max(0, bot.portalCooldown - dt);

    if (bot.state === 'portal_entering') {
      const gate = this.streetGraph.nodes[bot.currentNode];
      bot.portalTimer += dt;
      const t = THREE.MathUtils.clamp(bot.portalTimer / STARGATE_ENTRY_DURATION, 0, 1);
      bot.root.visible = true;
      bot.root.position.set(
        gate.pos.x,
        bot.portalEntryY + Math.sin(t * Math.PI * 0.5) * 1.4,
        gate.pos.z
      );
      bot.root.scale.setScalar(1 - t * 0.94);
      bot.walkPhase += dt * 4.2;
      bot.leftLeg.rotation.x = Math.sin(bot.walkPhase) * 0.2 * (1 - t);
      bot.rightLeg.rotation.x = -bot.leftLeg.rotation.x;
      if (t >= 1 && bot.targetPortalWorldId) {
        bot.root.visible = false;
        bot.root.scale.setScalar(1);
        bot.state = 'portal_transit';
        bot.portalCooldown = 45;
        enqueueStargateArrival(bot.targetPortalWorldId, {
          id: `stargate-${bot.id}-${Date.now()}`,
          sourceWorldId: this.worldId,
          sourceWorldName: worldDisplayName(this.worldId),
          destinationWorldName: bot.targetPortalWorld ?? 'Connected World',
          actorKind: bot.kind,
          name: bot.name,
          accentHex: bot.accentHex,
          createdAt: Date.now(),
        });
      }
      return;
    }

    if (bot.state === 'portal_transit') {
      bot.root.visible = false;
      return;
    }

    if (bot.state === 'portal_arriving') {
      const gate = this.streetGraph.nodes[bot.currentNode];
      bot.portalTimer += dt;
      const t = THREE.MathUtils.clamp(bot.portalTimer / STARGATE_ARRIVAL_DURATION, 0, 1);
      bot.root.visible = true;
      bot.root.position.set(gate.pos.x, (1 - t) * 2.2, gate.pos.z);
      bot.root.scale.setScalar(0.08 + t * 0.92);
      if (t >= 1) {
        bot.root.scale.setScalar(1);
        bot.root.position.copy(gate.pos);
        bot.state = 'patrolling';
        bot.portalCooldown = 35;
        bot.targetPortalWorld = null;
        bot.targetPortalWorldId = null;
        bot.lastReport = 'Resumed patrol after Stargate arrival';
      }
      return;
    }

    bot.root.visible = true;

    // SYNCHRONIZED AGENT LEE DIRECTIVE BROADCAST:
    // Every Security Bot & Health/Medic Bot STOPS briefly, turns toward center (0, 0),
    // and tilts its head UP to look at hovering Agent Lee receiving the world-wide ray!
    if (this.agentLee.broadcastActive) {
      const dx = -bot.root.position.x;
      const dz = -bot.root.position.z;
      if (dx * dx + dz * dz > 0.01) {
        bot.root.rotation.y = Math.atan2(dx, dz);
      }
      bot.headPivot.rotation.x = THREE.MathUtils.lerp(bot.headPivot.rotation.x, -0.58, Math.min(1, dt * 6));
      bot.leftLeg.rotation.x *= 0.82;
      bot.rightLeg.rotation.x *= 0.82;
      bot.leftArm.rotation.x = THREE.MathUtils.lerp(bot.leftArm.rotation.x, -0.25, Math.min(1, dt * 5));
      bot.rightArm.rotation.x = THREE.MathUtils.lerp(bot.rightArm.rotation.x, -0.55, Math.min(1, dt * 5));
      bot.stuckTimer = 0;
      return;
    }
    bot.headPivot.rotation.x = THREE.MathUtils.lerp(bot.headPivot.rotation.x, 0, Math.min(1, dt * 6));

    if (bot.state === 'interacting') {
      bot.stateTimer -= dt;
      const targetCit = this.citizens.find((c) => c.id === bot.targetCitizenId);
      // Immediately release if citizen stepped indoors or moved away so bot NEVER stalls!
      const citMissingOrFar =
        !targetCit ||
        !targetCit.root.visible ||
        Math.hypot(
          targetCit.root.position.x - bot.root.position.x,
          targetCit.root.position.z - bot.root.position.z
        ) > 5.5;

      if (!citMissingOrFar && targetCit) {
        const dx = targetCit.root.position.x - bot.root.position.x;
        const dz = targetCit.root.position.z - bot.root.position.z;
        if (dx * dx + dz * dz > 0.01) {
          bot.root.rotation.y = Math.atan2(dx, dz);
        }
      }
      // Standing face-to-face (NO LASERS!)
      bot.leftLeg.rotation.x *= 0.85;
      bot.rightLeg.rotation.x *= 0.85;
      bot.leftArm.rotation.x = -0.45 + Math.sin(elapsed * 3.0) * 0.14;
      bot.rightArm.rotation.x = -0.35 - Math.sin(elapsed * 3.0) * 0.12;

      if (bot.stateTimer <= 0 || citMissingOrFar) {
        bot.actionCount++;
        if (bot.kind === 'security_bot') {
          bot.lastReport = `Verified ID for ${targetCit?.name || 'Citizen'} — synced upward to Agent Lee`;
        } else {
          bot.lastReport = `Assisted ${targetCit?.name || 'Citizen'} on foot — synced upward to Agent Lee`;
        }
        bot.state = 'patrolling';
        bot.targetCitizenId = null;
        bot.stuckTimer = 0;
        bot.lastCheckX = bot.root.position.x;
        bot.lastCheckZ = bot.root.position.z;
      }
      return;
    }

    if (bot.state === 'walking_to_lee') {
      // Compare horizontal XZ distance (Agent Lee hovers above Y=8..12!)
      const distXZ = Math.hypot(
        bot.root.position.x - this.agentLee.root.position.x,
        bot.root.position.z - this.agentLee.root.position.z
      );
      if (distXZ < 3.4) {
        bot.state = 'reporting_to_lee';
        bot.stateTimer = 1.8;
        return;
      }
      const leeNode = this.pickNearestNodeTo(this.agentLee.root.position);
      if (bot.targetNode === bot.currentNode || !this.streetGraph.nodes[bot.targetNode]) {
        bot.targetNode = this.pickStepToward(bot.currentNode, leeNode);
        if (bot.targetNode === bot.currentNode) {
          bot.targetNode = this.pickNextNode(bot.currentNode, -1);
        }
        bot.edgeProgress = 0;
      }
      const a = this.streetGraph.nodes[bot.currentNode].pos;
      const b = this.streetGraph.nodes[bot.targetNode].pos;
      const segLen = Math.max(0.5, a.distanceTo(b));
      bot.edgeProgress += (bot.speed * dt) / segLen;
      bot.walkPhase += dt * 3.9;
      if (bot.edgeProgress >= 1) {
        bot.currentNode = bot.targetNode;
        bot.edgeProgress = 0;
        if (bot.currentNode === leeNode) {
          bot.state = 'reporting_to_lee';
          bot.stateTimer = 1.8;
          return;
        }
        bot.targetNode = this.pickStepToward(bot.currentNode, leeNode);
      }
      bot.root.position.lerpVectors(
        this.streetGraph.nodes[bot.currentNode].pos,
        this.streetGraph.nodes[bot.targetNode].pos,
        bot.edgeProgress
      );
      _vDir.subVectors(
        this.streetGraph.nodes[bot.targetNode].pos,
        this.streetGraph.nodes[bot.currentNode].pos
      );
      if (_vDir.lengthSq() > 0.001) {
        bot.root.rotation.y = Math.atan2(_vDir.x, _vDir.z);
      }
      const swing = Math.sin(bot.walkPhase) * 0.36;
      bot.leftLeg.rotation.x = swing;
      bot.rightLeg.rotation.x = -swing;
      bot.leftArm.rotation.x = -swing * 0.6;
      bot.rightArm.rotation.x = swing * 0.6;
      return;
    }

    if (bot.state === 'reporting_to_lee') {
      bot.stateTimer -= dt;
      const dx = this.agentLee.root.position.x - bot.root.position.x;
      const dz = this.agentLee.root.position.z - bot.root.position.z;
      if (dx * dx + dz * dz > 0.01) {
        bot.root.rotation.y = Math.atan2(dx, dz);
      }
      bot.leftLeg.rotation.x *= 0.85;
      bot.rightLeg.rotation.x *= 0.85;
      bot.rightArm.rotation.x = -0.45;
      if (bot.stateTimer <= 0) {
        bot.state = 'patrolling';
        bot.targetCitizenId = null;
        bot.stuckTimer = 0;
      }
      return;
    }

    // Patrolling on foot cleanly along district SIDEWALKS (never stuck in road centerlines!)
    if (bot.targetNode === bot.currentNode || !this.streetGraph.nodes[bot.targetNode]) {
      bot.targetNode =
        bot.portalRouteTargetNode !== null
          ? this.pickStepToward(bot.currentNode, bot.portalRouteTargetNode)
          : this.pickNextNode(bot.currentNode, -1);
      bot.edgeProgress = 0;
    }

    const a = this.streetGraph.nodes[bot.currentNode].pos;
    const b = this.streetGraph.nodes[bot.targetNode].pos;
    const segLen = Math.max(0.5, a.distanceTo(b));
    bot.edgeProgress += (bot.speed * dt) / segLen;
    bot.walkPhase += dt * 4.0;

    if (bot.edgeProgress >= 1) {
      const prev = bot.currentNode;
      bot.currentNode = bot.targetNode;
      bot.edgeProgress = 0;
      bot.recentNodes.push(bot.currentNode);
      if (bot.recentNodes.length > 6) bot.recentNodes.shift();

      // Occasionally walk into a connected World Portal!
      const curNode = this.streetGraph.nodes[bot.currentNode];
      if (
        curNode.isPortal &&
        bot.portalCooldown <= 0 &&
        (bot.portalRouteTargetNode === bot.currentNode || Math.random() < 0.35)
      ) {
        this.beginBotStargateEntry(bot, curNode);
        return;
      }

      const pickFreshPatrolNext = () => {
        const fresh = curNode.neighbors.filter((nb) => nb !== prev && !bot.recentNodes.includes(nb));
        if (fresh.length > 0) return fresh[Math.floor(Math.random() * fresh.length)];
        return this.pickNextNode(bot.currentNode, prev);
      };

      if (
        bot.portalRouteTargetNode === null &&
        bot.portalCooldown <= 0 &&
        this.streetGraph.portalNodeIds.length > 0 &&
        Math.random() < 0.08
      ) {
        bot.portalRouteTargetNode =
          this.streetGraph.portalNodeIds[
            Math.floor(Math.random() * this.streetGraph.portalNodeIds.length)
          ];
      }

      if (bot.portalRouteTargetNode !== null) {
        bot.targetNode = this.pickStepToward(bot.currentNode, bot.portalRouteTargetNode);
      } else if (bot.kind === 'medic_bot') {
        const workingCit = this.citizens.find(
          (c) =>
            c.root.visible &&
            c.state === 'working_task' &&
            !c.assistedByMedic &&
            c.currentNode !== bot.currentNode
        );
        if (workingCit) {
          const step = this.pickStepToward(bot.currentNode, workingCit.currentNode);
          bot.targetNode = step !== bot.currentNode ? step : pickFreshPatrolNext();
        } else {
          bot.targetNode = pickFreshPatrolNext();
        }
      } else {
        bot.targetNode = pickFreshPatrolNext();
      }
    }

    const pCur = this.streetGraph.nodes[bot.currentNode].pos;
    const pNxt = this.streetGraph.nodes[bot.targetNode].pos;
    _vDir.subVectors(pNxt, pCur);
    const dirLen = _vDir.length() || 1;
    const rightX = -_vDir.z / dirLen;
    const rightZ = _vDir.x / dirLen;
    const eKey =
      bot.currentNode < bot.targetNode
        ? `${bot.currentNode}-${bot.targetNode}`
        : `${bot.targetNode}-${bot.currentNode}`;
    const rw = this.streetGraph.edgeWidthMap.get(eKey) ?? 1.9;
    const swOff = this.streetGraph.pedestrianOnlyEdgeKeys.has(eKey)
      ? 0
      : bot.sidewalkSide * (rw * 0.5 + 0.28);

    bot.root.position.lerpVectors(pCur, pNxt, bot.edgeProgress);
    bot.root.position.x += rightX * swOff;
    bot.root.position.z += rightZ * swOff;
    if (_vDir.lengthSq() > 0.001) {
      bot.root.rotation.y = Math.atan2(_vDir.x, _vDir.z);
    }

    // Anti-Stuck Watchdog: guarantees NO bot can EVER remain frozen or oscillating in place!
    const movedDist = Math.hypot(
      bot.root.position.x - bot.lastCheckX,
      bot.root.position.z - bot.lastCheckZ
    );
    if (movedDist > 0.35) {
      bot.lastCheckX = bot.root.position.x;
      bot.lastCheckZ = bot.root.position.z;
      bot.stuckTimer = 0;
    } else {
      bot.stuckTimer += dt;
      if (bot.stuckTimer > 1.8) {
        bot.stuckTimer = 0;
        const freshNode = this.pickNextNode(bot.currentNode, bot.targetNode);
        bot.targetNode = freshNode !== bot.currentNode ? freshNode : this.pickNextNode(bot.currentNode, -1);
        bot.edgeProgress = 0.05;
        bot.recentNodes.length = 0;
        bot.lastCheckX = bot.root.position.x;
        bot.lastCheckZ = bot.root.position.z;
      }
    }

    // Bipedal robotic walking stride
    const swing = Math.sin(bot.walkPhase) * 0.38;
    bot.leftLeg.rotation.x = swing;
    bot.rightLeg.rotation.x = -swing;
    bot.leftArm.rotation.x = -swing * 0.65;
    bot.rightArm.rotation.x = swing * 0.65;

    // Proximity interaction checks (face-to-face on foot — NO LASERS!)
    for (const cit of this.citizens) {
      if (!cit.root.visible) continue;
      const d = Math.hypot(
        bot.root.position.x - cit.root.position.x,
        bot.root.position.z - cit.root.position.z
      );
      if (bot.kind === 'security_bot') {
        if (
          d < 2.5 &&
          cit.state === 'traveling_to_task' &&
          cit.idPauseTimer <= 0 &&
          cit.idVerifiedBy !== bot.name
        ) {
          bot.state = 'interacting';
          bot.stateTimer = 2.0;
          bot.targetCitizenId = cit.id;
          cit.idPauseTimer = 2.0;
          cit.idVerifiedBy = bot.name;
          break;
        }
      } else {
        if (d < 3.6 && cit.state === 'working_task' && !cit.assistedByMedic) {
          bot.state = 'interacting';
          bot.stateTimer = 2.5;
          bot.targetCitizenId = cit.id;
          cit.assistedByMedic = true;
          break;
        }
      }
    }
  }

  private updateDataTraveler(
    tv: DataTraveler,
    tvIndex: number,
    dt: number,
    elapsed: number,
    nsPhase: 'green' | 'yellow' | 'red',
    ewPhase: 'green' | 'yellow' | 'red',
    _fallbackPhase: 'green' | 'yellow' | 'red'
  ) {
    // Guarantee valid distinct edge endpoints
    if (tv.targetNode === tv.currentNode || !this.streetGraph.nodes[tv.targetNode]) {
      tv.targetNode = this.pickNextNode(tv.currentNode, -1);
      tv.edgeProgress = 0;
    }

    const targetNodeObj = this.streetGraph.nodes[tv.targetNode];
    const pA0 = this.streetGraph.nodes[tv.currentNode].pos;
    const pB0 = targetNodeObj.pos;
    const dx0 = pB0.x - pA0.x;
    const dz0 = pB0.z - pA0.z;
    const segLen = Math.max(0.5, Math.hypot(dx0, dz0));
    const fwdX = dx0 / segLen;
    const fwdZ = dz0 / segLen;
    // Universal Right-Hand Traffic normal (opposing traffic ALWAYS uses opposite sides of road!)
    const rightX0 = -fwdZ;
    const rightZ0 = fwdX;
    tv.fwdX = fwdX;
    tv.fwdZ = fwdZ;

    const nearIntersection = tv.edgeProgress > 0.72 && tv.edgeProgress < 0.88 && segLen > 3.2;
    const axisPhase = Math.abs(dx0) > Math.abs(dz0) ? ewPhase : nsPhase;

    // 1. Real Red-Light Stop at Traffic Light Intersections (only at the stop line!)
    const heldByRedLight =
      nearIntersection && targetNodeObj.control === 'traffic_light' && axisPhase === 'red';

    // 2. Brief Stop-Sign Pause (0.48s max, never loops!)
    let heldByStopSign = false;
    if (nearIntersection && targetNodeObj.control === 'stop_sign' && tv.lastStoppedNode !== tv.targetNode) {
      if (tv.stopSignTimer <= 0) {
        tv.stopSignTimer = 0.48;
      } else {
        tv.stopSignTimer -= dt;
        if (tv.stopSignTimer <= 0) {
          tv.lastStoppedNode = tv.targetNode;
        }
      }
      heldByStopSign = tv.lastStoppedNode !== tv.targetNode;
    }

    // 3. DEADLOCK-FREE SAME-LANE SPACING & CROSS-TRAFFIC YIELD (ZERO FROZEN CLUSTERS!)
    let targetSpeedFactor = 1.0;
    let desiredNudge = 0;

    if (heldByRedLight || heldByStopSign) {
      targetSpeedFactor = 0;
    } else {
      for (let j = 0; j < this.travelers.length; j++) {
        if (j === tvIndex) continue;
        const other = this.travelers[j];
        if (!other.active) continue;
        const ox = other.root.position.x - tv.root.position.x;
        const oz = other.root.position.z - tv.root.position.z;
        const dSq = ox * ox + oz * oz;
        if (dSq > 9.6 || dSq < 0.0001) continue;

        const dirDot = fwdX * other.fwdX + fwdZ * other.fwdZ;
        const projFwd = ox * fwdX + oz * fwdZ;
        const projRight = ox * rightX0 + oz * rightZ0;
        const absLat = Math.abs(projRight);

        if (dirDot > 0.52) {
          // SAME-DIRECTION TRAFFIC IN SAME LANE: smooth spacing, NEVER head-on deadlock!
          if (projFwd > 0.05 && projFwd < 3.0 && absLat < 0.86) {
            if (projFwd < 1.55) {
              targetSpeedFactor = Math.min(targetSpeedFactor, 0.0);
            } else {
              const frac = (projFwd - 1.55) / 1.45;
              targetSpeedFactor = Math.min(targetSpeedFactor, 0.25 + frac * 0.75);
            }
          } else if (Math.abs(projFwd) <= 1.2 && absLat < 0.85) {
            // Side-by-side pinch on a corner: gently nudge laterally without stopping
            desiredNudge += projRight >= 0 ? -0.22 : 0.22;
          }
        } else if (dirDot > -0.45) {
          // CROSSING INTERSECTION TRAFFIC: strict total-order tie-breaker (j < tvIndex & !other.isYielding)
          // makes circular deadlocks MATHEMATICALLY IMPOSSIBLE!
          if (
            j < tvIndex &&
            !other.isYielding &&
            tv.yieldTimer < 1.3 &&
            projFwd > 0.2 &&
            projFwd < 2.05 &&
            absLat < 1.1
          ) {
            targetSpeedFactor = Math.min(targetSpeedFactor, 0.08);
          }
        }
        // Note: Opposing traffic (dirDot <= -0.45) drives in the OPPOSITE right-hand lane — NEVER blocks us!
      }
    }

    // Hard Anti-Clump / Deadlock-Breaker: if blocked by traffic (not a red light) for > 1.75s, glide smoothly around!
    if (!heldByRedLight && !heldByStopSign && targetSpeedFactor < 0.25) {
      tv.yieldTimer += dt;
      if (tv.yieldTimer > 1.75) {
        targetSpeedFactor = 0.75;
        desiredNudge = 0.26;
        if (tv.yieldTimer > 2.6) tv.yieldTimer = 0;
      }
    } else {
      tv.yieldTimer = Math.max(0, tv.yieldTimer - dt * 2.5);
    }

    tv.isYielding = targetSpeedFactor < 0.2;
    tv.currentSpeedFactor = THREE.MathUtils.lerp(
      tv.currentSpeedFactor,
      targetSpeedFactor,
      Math.min(1, dt * 8.5)
    );
    tv.lateralNudge = THREE.MathUtils.lerp(
      tv.lateralNudge,
      THREE.MathUtils.clamp(desiredNudge, -0.35, 0.35),
      Math.min(1, dt * 5.0)
    );

    const edgeKey =
      tv.currentNode < tv.targetNode
        ? `${tv.currentNode}-${tv.targetNode}`
        : `${tv.targetNode}-${tv.currentNode}`;
    const roadW = this.streetGraph.edgeWidthMap.get(edgeKey) ?? 1.9;
    const highwayBoost = roadW >= 2.8 ? 1.38 : roadW >= 1.85 ? 1.05 : 0.82;
    const yellowSlow =
      nearIntersection && targetNodeObj.control === 'traffic_light' && axisPhase === 'yellow'
        ? 0.62
        : 1.0;

    tv.edgeProgress += (tv.speed * highwayBoost * yellowSlow * tv.currentSpeedFactor * dt) / segLen;

    if (tv.edgeProgress >= 1) {
      const prev = tv.currentNode;
      tv.currentNode = tv.targetNode;
      const curNode = this.streetGraph.nodes[tv.currentNode];

      // Pick smooth forward-flowing next street (avoid immediate U-turns & recently visited loops!)
      const nonBack = curNode.neighbors.filter((nb) => nb !== prev);
      const freshNeighbors = nonBack.filter((nb) => !tv.recentNodes.includes(nb));
      const pool = freshNeighbors.length > 0 ? freshNeighbors : nonBack.length > 0 ? nonBack : curNode.neighbors;

      // Prefer straight/gentle turns 70% of the time so streams flow naturally along full roads & avenues
      const forwardCandidates = pool.filter((nb) => {
        const np = this.streetGraph.nodes[nb].pos;
        const ndx = np.x - curNode.pos.x;
        const ndz = np.z - curNode.pos.z;
        const nLen = Math.hypot(ndx, ndz) || 1;
        return (ndx * fwdX + ndz * fwdZ) / nLen > -0.15;
      });
      const chosenPool =
        forwardCandidates.length > 0 && Math.random() < 0.72 ? forwardCandidates : pool;

      tv.targetNode =
        chosenPool.length > 0
          ? chosenPool[Math.floor(Math.random() * chosenPool.length)]
          : this.pickNextNode(tv.currentNode, prev);

      tv.recentNodes.push(tv.currentNode);
      if (tv.recentNodes.length > 6) tv.recentNodes.shift();
      tv.edgeProgress = 0;
      tv.lastStoppedNode = -1;
      tv.stopSignTimer = 0;
      tv.yieldTimer = 0;
      tv.deliveredCount++;
    }

    const pA = this.streetGraph.nodes[tv.currentNode].pos;
    const pB = this.streetGraph.nodes[tv.targetNode].pos;
    _vDir.subVectors(pB, pA);
    const len = _vDir.length() || 1;
    // Universal Right-Hand Lane Offset (opposing directions ALWAYS cruise cleanly side-by-side!)
    const rightX = -_vDir.z / len;
    const rightZ = _vDir.x / len;

    const activeEdgeKey =
      tv.currentNode < tv.targetNode
        ? `${tv.currentNode}-${tv.targetNode}`
        : `${tv.targetNode}-${tv.currentNode}`;
    const activeW = this.streetGraph.edgeWidthMap.get(activeEdgeKey) ?? 1.9;
    const laneOffset = Math.min(0.84, activeW * 0.26) + tv.lateralNudge;

    tv.root.position.lerpVectors(pA, pB, tv.edgeProgress);
    tv.root.position.x += rightX * laneOffset;
    tv.root.position.z += rightZ * laneOffset;
    tv.root.position.y = tv.baseHoverY + Math.sin(elapsed * 2.6 + tvIndex) * 0.06;
    tv.root.rotation.y = Math.atan2(_vDir.x, _vDir.z);
  }

  private updateGoldenPill(pill: FlyingGoldenPill, dt: number, elapsed: number) {
    // 1. Docked at a Motherboard Rim Pad — Inviting Citizens to Walk Up & Board for Off-Motherboard Orbital Flights!
    if (pill.mode === 'docked') {
      pill.dockTimer -= dt;
      pill.thruster.visible = false;
      pill.root.position.y =
        this.padLocations[pill.padIndex].pos.y + 0.45 + Math.sin(elapsed * 2.2) * 0.04;

      // Invite a nearby available citizen to walk right up and step inside!
      if (!pill.passengerCitizenId) {
        const alreadyBoarding = this.citizens.some(
          (c) => c.boardingPillId === pill.id && c.state === 'walking_to_pill'
        );
        if (!alreadyBoarding) {
          const padPos = this.padLocations[pill.padIndex].pos;
          let bestCit: RoamingCitizen | null = null;
          let bestDist = 36;
          for (const c of this.citizens) {
            if (c.state === 'traveling_to_task' && !c.assignedSiteId && !c.boardingPillId) {
              const d = c.root.position.distanceTo(padPos);
              if (d < bestDist) {
                bestDist = d;
                bestCit = c;
              }
            }
          }
          if (bestCit) {
            bestCit.state = 'walking_to_pill';
            bestCit.boardingPillId = pill.id;
            bestCit.taskTargetLabel = `Boarding ${pill.name} for off-Motherboard flight`;
            pill.routeLabel = `Boarding ${bestCit.name} at ${this.padLocations[pill.padIndex].name}`;
          }
        }
      }

      if (pill.dockTimer <= 0) {
        // Lift off cleanly above skyscrapers straight toward an Off-Motherboard Orbital Sphere World!
        this.planPillMission(pill, 'flying_to_orbital');
      }
      return;
    }

    // 2. Docked at an Off-Motherboard Orbital Sphere World!
    if (pill.mode === 'orbital_docked') {
      pill.dockTimer -= dt;
      pill.thruster.visible = false;
      const dest = this.orbitalDestinations[pill.orbitalIndex];
      pill.root.position.y = Math.max(24, dest.pos.y) + Math.sin(elapsed * 2.0 + pill.orbitalIndex) * 0.25;
      if (pill.dockTimer <= 0) {
        // Return cleanly to a Motherboard Rim Pad!
        this.planPillMission(pill, 'landing');
      }
      return;
    }

    pill.thruster.visible = true;
    pill.flightT += dt / pill.flightDuration;
    if (pill.flightT >= 1) {
      if (pill.mode === 'landing') {
        pill.mode = 'docked';
        pill.dockTimer = 6.5 + Math.random() * 4.0;
        pill.root.position.copy(pill.endPos);
        pill.root.rotation.x = 0;

        // Disembark passenger citizen cleanly onto the Motherboard Rim & resume building/home routines!
        if (pill.passengerCitizenId) {
          const passenger = this.citizens.find((c) => c.id === pill.passengerCitizenId);
          if (passenger) {
            passenger.boardingPillId = null;
            passenger.root.visible = true;
            const nearestNode = this.pickNearestNodeTo(pill.endPos);
            passenger.currentNode = nearestNode;
            passenger.root.position.copy(this.streetGraph.nodes[nearestNode].pos);
            passenger.needs.community = Math.min(100, passenger.needs.community + 24);
            passenger.completedTasks++;
            this.assignCitizenNextRoutine(passenger, passenger.completedTasks + passenger.id.length);
          }
          pill.passengerCitizenId = null;
          pill.passengerName = null;
        }
        pill.routeLabel = `Docked at ${this.padLocations[pill.padIndex].name} — Boarding Open`;
      } else if (pill.mode === 'flying_to_orbital') {
        pill.mode = 'orbital_docked';
        pill.dockTimer = 4.5 + Math.random() * 3.5;
        pill.root.position.copy(pill.endPos);
        const destName = this.orbitalDestinations[pill.orbitalIndex]?.name || 'Orbital Sphere World';
        pill.routeLabel = pill.passengerName
          ? `Synced ${pill.passengerName} at ${destName}`
          : `Docked at ${destName}`;
      } else {
        this.planPillMission(pill, Math.random() < 0.55 ? 'flying_to_orbital' : 'landing');
      }
      return;
    }

    const t = pill.flightT;
    const inv = 1 - t;

    _vA.copy(pill.startPos).multiplyScalar(inv * inv);
    _vB.copy(pill.ctrlPos).multiplyScalar(2 * inv * t);
    _vC.copy(pill.endPos).multiplyScalar(t * t);
    pill.root.position.copy(_vA).add(_vB).add(_vC);

    // Strict anti-building-clipping altitude envelope while over the inner Motherboard skyline!
    const distFromCenter = Math.hypot(pill.root.position.x, pill.root.position.z);
    if (this.isHubWorld && distFromCenter < 56 && t > 0.1 && t < 0.9) {
      pill.root.position.y = Math.max(pill.root.position.y, 24.5);
    }

    const tNext = Math.min(1, t + 0.02);
    const invN = 1 - tNext;
    _vA.copy(pill.startPos).multiplyScalar(invN * invN);
    _vB.copy(pill.ctrlPos).multiplyScalar(2 * invN * tNext);
    _vC.copy(pill.endPos).multiplyScalar(tNext * tNext);
    _vDir.copy(_vA).add(_vB).add(_vC);
    if (this.isHubWorld && Math.hypot(_vDir.x, _vDir.z) < 56 && tNext > 0.1 && tNext < 0.9) {
      _vDir.y = Math.max(_vDir.y, 24.5);
    }
    pill.root.lookAt(_vDir);

    const pulse = 0.85 + Math.sin(elapsed * 16 + pill.padIndex) * 0.25;
    pill.thruster.scale.set(1, pulse, 1);
  }

  public getActorInspection(actorId: string): AutonomousActorInspection | null {
    // 0. Check Living Sims Construction, Fast Demolition & Road Grader Sites!
    const simsSite = this.sims.getSiteInspection(actorId);
    if (simsSite) {
      return {
        actorId,
        kind: 'sims_site',
        name: simsSite.title,
        role:
          simsSite.projectType === 'road_repair'
            ? 'Zero-LLM Road Pattern & Grading Crew'
            : simsSite.phase === 'demolition'
              ? 'Fast Demolition & Lot Clearing Site'
              : '6-Minute Phased Sims Construction Site',
        badgeCode: simsSite.fingerprint.slice(0, 14),
        accentColor:
          simsSite.phase === 'demolition'
            ? '#f97316'
            : simsSite.projectType === 'park'
              ? '#22c55e'
              : simsSite.projectType === 'school'
                ? '#38bdf8'
                : '#f5c352',
        statusLabel: simsSite.phaseLabel,
        currentAssignment: simsSite.triggerRule,
        locationLabel: this.isHubWorld ? 'Sovereign Motherboard' : `World · ${this.worldId}`,
        completedCount: simsSite.completedCheckpointCount,
        reportSummary: `${simsSite.engineStack} · Simulation fingerprint ${simsSite.fingerprint} (not verification evidence).`,
        simsSite,
      };
    }

    if (actorId === this.agentLee.id) {
      const modeLabel =
        this.agentLee.mode === 'broadcasting_directives'
          ? 'Broadcasting Simultaneous World-Wide Directive Rays'
          : this.agentLee.mode === 'arriving'
            ? 'Arriving via Sovereign Warp Pillar'
            : this.agentLee.mode === 'departing'
              ? 'Departing for Cross-World Ecosystem Tour'
              : this.agentLee.mode === 'away_touring'
                ? `Touring ${this.agentLee.currentTourWorldName}`
                : 'Hovering Directly Above Center';
      return {
        actorId,
        kind: 'agent_lee',
        name: 'Agent Lee',
        role: 'One True Sovereign Hybrid Guide (Tours All Worlds & Motherboard)',
        entityClassification: 'Agent Lee',
        homeWorld: 'LeeWay Sovereign Ecosystem',
        department: 'Sovereign Guidance',
        authorizedSkills: ['World navigation', 'Citizen guidance', 'Ecosystem orientation'],
        communicationAvailability: 'SCRIPTED_ONLY',
        persistentId: actorId,
        badgeCode: 'CORE-001',
        accentColor: '#f5c352',
        statusLabel: modeLabel,
        currentAssignment: this.agentLee.currentFocusLabel,
        locationLabel:
          this.agentLee.mode === 'away_touring'
            ? this.agentLee.currentTourWorldName
            : this.isHubWorld
              ? 'Center Apex · Sovereign Motherboard'
              : `Center Apex · ${this.worldId}`,
        completedCount: this.agentLee.dispatchedCount,
        reportSummary: `${this.agentLee.broadcastCount} synchronized broadcasts · ${this.agentLee.tourCompletedCount} complete all-world tours finished · ${this.sims.completedSimulationCount} simulation checkpoints recorded (not verified receipts).`,
      };
    }

    const cit = this.citizens.find((c) => c.id === actorId);
    if (cit) {
      const remSec = Math.max(0, Math.ceil(cit.taskTimer));
      const citizenIndex = this.citizens.findIndex((c) => c.id === actorId);
      const civilization = getWorldCivilizationProfile(this.worldId, citizenIndex);
      const stateText =
        cit.state === 'portal_entering'
          ? `Entering Stargate to ${cit.targetPortalWorld}`
          : cit.state === 'portal_transit'
            ? `In transit to ${cit.targetPortalWorld}`
            : cit.state === 'portal_arriving'
              ? `Arriving from ${cit.targetPortalWorld}`
              : cit.state === 'traveling_to_portal'
                ? `Walking to ${cit.targetPortalWorld || 'Stargate'}`
                : cit.state === 'traveling_home'
          ? `Walking Home to ${cit.homeDest.name}`
          : cit.state === 'entering_building'
            ? `Entering ${cit.activeDest?.name || cit.homeDest.name}`
            : cit.state === 'inside_home'
              ? `Inside Selected Home · ${cit.homeDest.name} (${remSec}s left)`
              : cit.state === 'inside_building'
                ? `Inside ${cit.activeDest?.name || 'Building'} (${remSec}s left)`
                : cit.state === 'exiting_building'
                  ? `Exiting ${cit.activeDest?.name || cit.homeDest.name}`
                  : cit.state === 'walking_to_pill'
                    ? 'Walking to Rim Pad to Board Golden Pill'
                    : cit.state === 'aboard_pill'
                      ? 'Aboard Golden Pill → Off-Motherboard Sphere'
                      : cit.state === 'working_task'
                        ? `Working (${cit.taskType.replace('_', ' ').toUpperCase()})`
                        : 'Commuting Along City Streets';
      return {
        actorId,
        kind: 'citizen',
        name: cit.name,
        role: `${civilization.roleModifier} · ${cit.simsRole} · ${cit.archetype}`,
        entityClassification: 'Synthetic Light-Being Citizen',
        homeWorld: civilization.homeWorld,
        department: civilization.department,
        authorizedSkills: civilization.authorizedSkills,
        communicationAvailability: 'SCRIPTED_ONLY',
        persistentId: cit.id,
        badgeCode: cit.badgeCode,
        accentColor: cit.colorHex,
        statusLabel: cit.idPauseTimer > 0 ? 'ID Check in Progress' : stateText,
        currentAssignment: cit.taskTargetLabel,
        locationLabel: `Home: ${cit.homeDest.name}`,
        completedCount: cit.completedTasks,
        reportSummary: cit.idVerifiedBy
          ? `Selected Home: ${cit.homeDest.name} · ID verified by ${cit.idVerifiedBy} · Enters real buildings & rests at home on schedule.`
          : `Selected Home: ${cit.homeDest.name} · Enters real buildings for work shifts and returns home for set rest stays.`,
        simsNeeds: {
          energy: Math.round(cit.needs.energy),
          nourishment: Math.round(cit.needs.nourishment),
          purpose: Math.round(cit.needs.purpose),
          community: Math.round(cit.needs.community),
        },
        simsRole: cit.simsRole,
        simsRoutineLabel: stateText,
      };
    }

    const bot = this.bots.find((b) => b.id === actorId);
    if (bot) {
      const isSec = bot.kind === 'security_bot';
      const isAndroid = bot.entityClassification === 'android_llm';
      const civilization = getWorldCivilizationProfile(this.worldId, this.bots.findIndex((b) => b.id === actorId));
      return {
        actorId,
        kind: isAndroid ? 'android_llm' : bot.kind,
        name: bot.name,
        role: isAndroid
          ? `${bot.androidProfile?.modelFamily || 'Mechanical Compute Android'} · ${civilization.department}`
          : isSec
            ? 'Bipedal Security Patrol Android'
            : 'Bipedal Health & Repair Android',
        entityClassification: isAndroid ? 'Android LLM' : 'Specialized Robotics',
        homeWorld: civilization.homeWorld,
        department: civilization.department,
        authorizedSkills: isAndroid
          ? ['Mechanical model identity', 'Scripted capability description', 'World navigation']
          : isSec
            ? ['Street patrol', 'Citizen ID verification', 'Agent Lee reporting']
            : ['Street patrol', 'Citizen assistance', 'Repair routing'],
        communicationAvailability: isAndroid ? 'MODEL_UNAVAILABLE' : 'SCRIPTED_ONLY',
        persistentId: bot.id,
        badgeCode: bot.badgeCode,
        accentColor: bot.accentHex,
        statusLabel:
          bot.state === 'interacting'
            ? isSec
              ? 'Verifying Citizen ID'
              : 'Assisting Repair On Foot'
            : bot.state === 'reporting_to_lee'
              ? 'Reporting In Person to Agent Lee'
              : bot.state === 'walking_to_lee'
                ? 'Walking to Agent Lee to Report'
                : bot.state === 'portal_entering'
                  ? `Entering ${bot.targetPortalWorld}`
                  : bot.state === 'portal_transit'
                    ? `In transit to ${bot.targetPortalWorld}`
                    : bot.state === 'portal_arriving'
                      ? `Arriving from ${bot.targetPortalWorld}`
                  : 'Walking Beat Patrol',
        currentAssignment: bot.lastReport,
        locationLabel:
          bot.state === 'portal_entering' ||
          bot.state === 'portal_transit' ||
          bot.state === 'portal_arriving'
            ? bot.targetPortalWorld || 'Connected World'
            : 'Organic Civic Sidewalk',
        completedCount: bot.actionCount,
        reportSummary: isSec
          ? 'Walks streets on foot with personal-space collision avoidance, verifies citizen IDs face-to-face, and reports to Agent Lee.'
          : 'Walks streets on foot with personal-space collision avoidance, assists citizens with repairs, and reports to Agent Lee.',
      };
    }

    const tv = this.travelers.find((v) => v.id === actorId);
    if (tv) {
      const isSocial = tv.travelerType.startsWith('social_');
      return {
        actorId,
        kind: 'data_vehicle',
        name: tv.name,
        role: isSocial
          ? `${tv.preview.companyName || 'Platform'} Automation Stream`
          : `${tv.preview.mimeType} · Live Road Data Packet`,
        badgeCode: tv.badgeCode,
        accentColor: tv.accentHex,
        statusLabel: tv.isYielding ? 'Yielding at Signal / Traffic' : 'In Active Transit',
        currentAssignment: `${tv.preview.originRoute} → ${tv.preview.destinationRoute}`,
        locationLabel: `Tiered Street Network (${tv.preview.sizeLabel})`,
        completedCount: tv.deliveredCount,
        reportSummary: `Traffic tier: ${tv.trafficTier.replace('_', ' ')} · Roaming across highways, avenues, and local streets with live signal & anti-collision spacing.`,
        dataPreview: tv.preview,
      };
    }

    const pill = this.goldenPills.find((p) => p.id === actorId);
    if (pill) {
      return {
        actorId,
        kind: 'golden_pill',
        name: pill.name,
        role: 'Orbital & Rim Sovereign Shuttle',
        badgeCode: pill.badgeCode,
        accentColor: '#f5c352',
        statusLabel:
          pill.mode === 'docked'
            ? 'Docked at Rim Pad (Boarding)'
            : pill.mode === 'orbital_docked'
              ? 'Docked at Off-Motherboard Sphere'
              : pill.mode === 'flying_to_orbital'
                ? 'Flying to Orbital Sphere World'
                : pill.mode === 'landing'
                  ? 'Descending to Clear Rim Pad'
                  : 'High-Altitude Outer Patrol',
        currentAssignment: pill.routeLabel,
        locationLabel:
          pill.mode === 'orbital_docked' || pill.mode === 'flying_to_orbital'
            ? this.orbitalDestinations[pill.orbitalIndex]?.name || 'Orbital Sphere World'
            : this.padLocations[pill.padIndex]?.name || 'Motherboard Airspace',
        completedCount: pill.flightCount,
        reportSummary: pill.passengerName
          ? `Carrying passenger ${pill.passengerName} safely above the skyline between the Motherboard rim and off-Motherboard orbital sphere worlds.`
          : 'Cruises strictly above skyscrapers, lands at clear outer rim pads for citizens to board, and flies to off-Motherboard orbital sphere worlds.',
      };
    }

    return null;
  }

  public getActorSnapshot(): {
    worldId: string;
    actorId: string;
    kind: AutonomousActorKind;
    name: string;
    visible: boolean;
    position: [number, number, number];
  }[] {
    const actors: {
      worldId: string;
      actorId: string;
      kind: AutonomousActorKind;
      name: string;
      visible: boolean;
      position: [number, number, number];
    }[] = [
      {
        worldId: this.worldId,
        actorId: this.agentLee.id,
        kind: 'agent_lee',
        name: 'Agent Lee',
        visible: this.agentLee.root.visible,
        position: [this.agentLee.root.position.x, this.agentLee.root.position.y, this.agentLee.root.position.z],
      },
    ];
    for (const citizen of this.citizens) {
      actors.push({
        worldId: this.worldId,
        actorId: citizen.id,
        kind: 'citizen',
        name: citizen.name,
        visible: citizen.root.visible,
        position: [citizen.root.position.x, citizen.root.position.y, citizen.root.position.z],
      });
    }
    for (const bot of this.bots) {
      actors.push({
        worldId: this.worldId,
        actorId: bot.id,
        kind: bot.entityClassification === 'android_llm' ? 'android_llm' : bot.kind,
        name: bot.name,
        visible: bot.root.visible,
        position: [bot.root.position.x, bot.root.position.y, bot.root.position.z],
      });
    }
    return actors;
  }

  private persistCivilizationRegistry(): void {
    if (typeof localStorage === 'undefined') return;
    const key = 'leeway_civilization_entities_v1';
    let worlds: Record<string, unknown> = {};
    try {
      const existing = localStorage.getItem(key);
      if (existing) worlds = JSON.parse(existing) as Record<string, unknown>;
    } catch {
      worlds = {};
    }
    worlds[this.worldId] = {
      worldId: this.worldId,
      persistedAt: new Date().toISOString(),
      actors: this.getActorSnapshot().map((actor) => ({
        actorId: actor.actorId,
        kind: actor.kind,
        name: actor.name,
        persistent: true,
      })),
    };
    try {
      localStorage.setItem(key, JSON.stringify(worlds));
    } catch {
      // Browser-local persistence is unavailable; authority fallback remains UNAVAILABLE.
    }
  }

  public dispose() {
    this.sims.dispose();
    disposeObjectTree(this.root);
  }
}
