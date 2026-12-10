import * as THREE from 'three';
import { PlacedObjectRecord } from './types';
import { disposeObjectTree } from './assetFactory';

// ============================================================================
// LEEWAY LIVING SIMS-STYLE SIMULATION & ZERO-LLM SELF-HEALING ENGINE
//   • Deterministic zero-LLM spatial & civic audits (NO LLM calls!)
//   • Fast Demolition (~10s) to clear misaligned / obsolete structures
//   • Phased Construction (~90s per building)
//   • Visible 3D Construction Cranes, Rising Framing, Walls/Roof, Landscaping
//   • Visible 3D Robotic Road Grader / Paver Machines fixing road patterns
//   • Deterministic non-cryptographic simulation fingerprints (NOT verification receipts)
// ============================================================================

export type SimsCitizenRole =
  | 'Surveyor'
  | 'Demolition Crew'
  | 'Civic Builder'
  | 'Road Crew'
  | 'Resident';

export interface SimsCitizenNeeds {
  energy: number;       // 0..100 — restored by resting at Home
  nourishment: number;  // 0..100 — restored at Home / Plaza
  purpose: number;      // 0..100 — restored by working sites / surveying
  community: number;    // 0..100 — restored at Parks / Schools / socializing
}

export type SimsProjectType = 'home' | 'park' | 'school' | 'road_repair';

export type SimsSitePhase =
  | 'demolition'
  | 'site_prep'
  | 'framing'
  | 'walls_roof'
  | 'finishing'
  | 'completed';

export interface SimsSiteInspection {
  siteId: string;
  projectType: SimsProjectType;
  title: string;
  phase: SimsSitePhase;
  phaseLabel: string;
  progressPct: number;
  remainingSeconds: number;
  totalBuildSeconds: number;
  triggerRule: string;
  engineStack: string;
  assignedWorkers: string[];
  fingerprint: string;
  completedCheckpointCount: number;
}

export interface SimsActiveSite {
  id: string;
  projectType: SimsProjectType;
  title: string;
  position: THREE.Vector3;
  roadNodeId: number;
  phase: SimsSitePhase;
  elapsedSeconds: number;
  demolitionDuration: number; // ~10s fast teardown
  buildDuration: number;      // 90s for full Home / Park / School; 12s for Road Repair
  triggerRule: string;
  fingerprint: string;
  assignedWorkerNames: Set<string>;
  root: THREE.Group;
  // Animated 3D visual sub-parts
  obsoleteMesh?: THREE.Group;
  dustGroup?: THREE.Group;
  craneJib?: THREE.Object3D;
  craneHook?: THREE.Object3D;
  prepGroup?: THREE.Group;
  framingGroup?: THREE.Group;
  wallsRoofGroup?: THREE.Group;
  finishGroup?: THREE.Group;
  roadMachine?: THREE.Group;
  roadBeacon?: THREE.Object3D;
  roadRoller?: THREE.Object3D;
  beaconLights: THREE.Mesh[];
}

export interface SimsCompletedAmenity {
  id: string;
  type: 'home' | 'park' | 'school';
  title: string;
  position: THREE.Vector3;
  roadNodeId: number;
  fingerprint: string;
}

const BUILD_DURATION_SECONDS = 90;
const FAST_DEMOLITION_SECONDS = 10; // Fast, decisive teardown (~10 seconds)
const ROAD_REPAIR_SECONDS = 12;

/**
 * Deterministic zero-LLM simulation fingerprint.
 * This is NOT a cryptographic receipt, NOT Independent Veritas, and NOT verification evidence.
 */
export function computeSimulationFingerprint(seed: string): string {
  let h1 = 0x811c9dc5;
  let h2 = 0x9e3779b9;
  for (let i = 0; i < seed.length; i++) {
    const ch = seed.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 0x01000193);
    h2 = Math.imul(h2 ^ (ch + i), 0x85ebca6b);
  }
  const hex1 = (h1 >>> 0).toString(16).padStart(8, '0');
  const hex2 = (h2 >>> 0).toString(16).padStart(8, '0');
  const hex3 = ((h1 ^ h2) >>> 0).toString(16).padStart(8, '0');
  return `SIM-${hex1}${hex2}${hex3}`.toUpperCase();
}

/** Backward-compatible name used by previously loaded simulation clients. */
export function computeDeterministicReceipt(seed: string): string {
  return computeSimulationFingerprint(seed);
}

function tagSiteTree(root: THREE.Object3D, siteId: string) {
  root.userData.autonomousActorId = siteId;
  root.traverse((c) => {
    c.userData.autonomousActorId = siteId;
  });
}

function createSharedMaterials() {
  return {
    asphaltPad: new THREE.MeshStandardMaterial({
      color: '#1b2623',
      roughness: 0.85,
      metalness: 0.15,
    }),
    obsoleteMat: new THREE.MeshStandardMaterial({
      color: '#5c5346',
      roughness: 0.88,
      metalness: 0.18,
    }),
    dustMat: new THREE.MeshStandardMaterial({
      color: '#d6cfc2',
      transparent: true,
      opacity: 0.55,
      roughness: 0.95,
    }),
    steelMat: new THREE.MeshStandardMaterial({
      color: '#f5c352',
      emissive: '#b45309',
      emissiveIntensity: 0.4,
      metalness: 0.82,
      roughness: 0.25,
    }),
    craneYellow: new THREE.MeshStandardMaterial({
      color: '#f59e0b',
      emissive: '#92400e',
      emissiveIntensity: 0.35,
      metalness: 0.65,
      roughness: 0.32,
    }),
    darkMetal: new THREE.MeshStandardMaterial({
      color: '#111d1a',
      metalness: 0.82,
      roughness: 0.28,
    }),
    homeWall: new THREE.MeshStandardMaterial({
      color: '#dbeee6',
      roughness: 0.58,
      metalness: 0.12,
    }),
    schoolWall: new THREE.MeshStandardMaterial({
      color: '#cbe7de',
      roughness: 0.45,
      metalness: 0.24,
    }),
    roofMat: new THREE.MeshStandardMaterial({
      color: '#183a32',
      metalness: 0.5,
      roughness: 0.36,
    }),
    glassEmerald: new THREE.MeshStandardMaterial({
      color: '#34d399',
      emissive: '#10b981',
      emissiveIntensity: 1.25,
      roughness: 0.15,
      metalness: 0.4,
    }),
    warmWindow: new THREE.MeshStandardMaterial({
      color: '#fef08a',
      emissive: '#f59e0b',
      emissiveIntensity: 1.4,
      roughness: 0.15,
    }),
    grassMat: new THREE.MeshStandardMaterial({
      color: '#15803d',
      emissive: '#064e3b',
      emissiveIntensity: 0.3,
      roughness: 0.85,
    }),
    foliageMat: new THREE.MeshStandardMaterial({
      color: '#22c55e',
      emissive: '#065f46',
      emissiveIntensity: 0.35,
      roughness: 0.72,
    }),
    trunkMat: new THREE.MeshStandardMaterial({
      color: '#78350f',
      roughness: 0.88,
    }),
    beaconAmber: new THREE.MeshStandardMaterial({
      color: '#fbbf24',
      emissive: '#f59e0b',
      emissiveIntensity: 2.2,
    }),
    coneOrange: new THREE.MeshStandardMaterial({
      color: '#f97316',
      emissive: '#ea580c',
      emissiveIntensity: 0.85,
    }),
  };
}

type SiteMats = ReturnType<typeof createSharedMaterials>;

function buildConstructionSiteRig(
  siteId: string,
  projectType: 'home' | 'park' | 'school',
  mats: SiteMats,
  hasDemolition: boolean
): {
  root: THREE.Group;
  obsoleteMesh?: THREE.Group;
  dustGroup?: THREE.Group;
  craneJib: THREE.Object3D;
  craneHook: THREE.Object3D;
  prepGroup: THREE.Group;
  framingGroup: THREE.Group;
  wallsRoofGroup: THREE.Group;
  finishGroup: THREE.Group;
  beaconLights: THREE.Mesh[];
} {
  const root = new THREE.Group();
  root.name = `SimsSite_${siteId}`;
  const beaconLights: THREE.Mesh[] = [];

  const lotW = projectType === 'school' ? 5.6 : projectType === 'park' ? 5.4 : 4.4;
  const lotD = projectType === 'school' ? 4.8 : projectType === 'park' ? 5.4 : 4.2;

  // Base lot pad
  const pad = new THREE.Mesh(new THREE.BoxGeometry(lotW, 0.12, lotD), mats.asphaltPad);
  pad.position.y = 0.06;
  root.add(pad);

  // Stage 0: Obsolete / Misaligned Prototype for FAST DEMOLITION
  let obsoleteMesh: THREE.Group | undefined;
  let dustGroup: THREE.Group | undefined;
  if (hasDemolition) {
    obsoleteMesh = new THREE.Group();
    const oldBody = new THREE.Mesh(
      new THREE.BoxGeometry(lotW * 0.62, 3.2, lotD * 0.62),
      mats.obsoleteMat
    );
    oldBody.position.y = 1.6;
    oldBody.rotation.y = 0.38; // Visibly misaligned orientation!
    const oldTop = new THREE.Mesh(
      new THREE.BoxGeometry(lotW * 0.44, 1.4, lotD * 0.44),
      mats.obsoleteMat
    );
    oldTop.position.set(0.25, 3.6, -0.15);
    oldTop.rotation.y = 0.38;
    obsoleteMesh.add(oldBody, oldTop);
    root.add(obsoleteMesh);

    dustGroup = new THREE.Group();
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const puff = new THREE.Mesh(new THREE.SphereGeometry(0.42 + (i % 3) * 0.16, 8, 6), mats.dustMat);
      puff.position.set(Math.cos(a) * 1.45, 0.55 + (i % 3) * 0.35, Math.sin(a) * 1.45);
      dustGroup.add(puff);
    }
    root.add(dustGroup);
  }

  // Stage 1: Site Prep, Corner Stakes, Material Pallets & Active Tower Crane
  const prepGroup = new THREE.Group();
  const stakeGeo = new THREE.CylinderGeometry(0.05, 0.05, 0.72, 6);
  const beaconGeo = new THREE.SphereGeometry(0.11, 8, 6);
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const stake = new THREE.Mesh(stakeGeo, mats.coneOrange);
      stake.position.set(sx * (lotW * 0.47), 0.38, sz * (lotD * 0.47));
      const b = new THREE.Mesh(beaconGeo, mats.beaconAmber);
      b.position.set(sx * (lotW * 0.47), 0.8, sz * (lotD * 0.47));
      prepGroup.add(stake, b);
      beaconLights.push(b);
    }
  }
  // Stacked material pallets
  const pallet = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.48, 0.72), mats.steelMat);
  pallet.position.set(-lotW * 0.36, 0.34, lotD * 0.34);
  prepGroup.add(pallet);

  // Rotating 3D Construction Tower Crane
  const craneBase = new THREE.Group();
  craneBase.position.set(lotW * 0.42, 0.1, -lotD * 0.38);
  const mast = new THREE.Mesh(new THREE.BoxGeometry(0.32, 6.2, 0.32), mats.craneYellow);
  mast.position.y = 3.1;
  craneBase.add(mast);

  const craneJib = new THREE.Group();
  craneJib.position.y = 6.15;
  const boom = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.22, 0.24), mats.craneYellow);
  boom.position.x = -1.45;
  const counterWeight = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.45, 0.55), mats.darkMetal);
  counterWeight.position.x = 0.85;
  craneJib.add(boom, counterWeight);

  const craneHook = new THREE.Group();
  craneHook.position.set(-2.2, -1.6, 0);
  const cable = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 2.8, 6), mats.darkMetal);
  cable.position.y = 1.4;
  const loadBeam = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.16, 0.24), mats.steelMat);
  craneHook.add(cable, loadBeam);
  craneJib.add(craneHook);

  craneBase.add(craneJib);
  prepGroup.add(craneBase);
  root.add(prepGroup);

  // Stage 2: Structural Foundation & Rising Steel Framing
  const framingGroup = new THREE.Group();
  const slab = new THREE.Mesh(
    new THREE.BoxGeometry(lotW * 0.78, 0.28, lotD * 0.76),
    mats.darkMetal
  );
  slab.position.y = 0.22;
  framingGroup.add(slab);

  const frameH = projectType === 'school' ? 4.4 : projectType === 'park' ? 2.4 : 3.4;
  const colGeo = new THREE.BoxGeometry(0.16, frameH, 0.16);
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const col = new THREE.Mesh(colGeo, mats.steelMat);
      col.position.set(sx * lotW * 0.34, frameH * 0.5 + 0.25, sz * lotD * 0.32);
      framingGroup.add(col);
    }
  }
  const topBeamX = new THREE.BoxGeometry(lotW * 0.72, 0.16, 0.16);
  const topBeamZ = new THREE.BoxGeometry(0.16, 0.16, lotD * 0.68);
  for (const sz of [-1, 1]) {
    const bx = new THREE.Mesh(topBeamX, mats.steelMat);
    bx.position.set(0, frameH + 0.25, sz * lotD * 0.32);
    framingGroup.add(bx);
  }
  for (const sx of [-1, 1]) {
    const bz = new THREE.Mesh(topBeamZ, mats.steelMat);
    bz.position.set(sx * lotW * 0.34, frameH + 0.25, 0);
    framingGroup.add(bz);
  }
  root.add(framingGroup);

  // Stage 3: Exterior Walls, Glazing & Roof (Distinct per Home / School / Park!)
  const wallsRoofGroup = new THREE.Group();
  if (projectType === 'park') {
    const lawn = new THREE.Mesh(new THREE.BoxGeometry(lotW * 0.88, 0.18, lotD * 0.88), mats.grassMat);
    lawn.position.y = 0.2;
    const pathX = new THREE.Mesh(new THREE.BoxGeometry(lotW * 0.86, 0.22, 0.85), mats.homeWall);
    pathX.position.y = 0.21;
    const pathZ = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.22, lotD * 0.86), mats.homeWall);
    pathZ.position.y = 0.21;
    const fountainBasin = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 1.2, 0.45, 14), mats.darkMetal);
    fountainBasin.position.y = 0.42;
    const waterCore = new THREE.Mesh(new THREE.CylinderGeometry(0.82, 0.82, 0.24, 14), mats.glassEmerald);
    waterCore.position.y = 0.58;
    wallsRoofGroup.add(lawn, pathX, pathZ, fountainBasin, waterCore);
  } else if (projectType === 'school') {
    const mainWing = new THREE.Mesh(new THREE.BoxGeometry(lotW * 0.78, 3.8, lotD * 0.64), mats.schoolWall);
    mainWing.position.y = 2.15;
    const glassFacade = new THREE.Mesh(new THREE.BoxGeometry(lotW * 0.56, 2.2, lotD * 0.67), mats.glassEmerald);
    glassFacade.position.y = 2.15;
    const roofCap = new THREE.Mesh(new THREE.BoxGeometry(lotW * 0.84, 0.36, lotD * 0.7), mats.roofMat);
    roofCap.position.y = 4.22;
    const clockTower = new THREE.Mesh(new THREE.BoxGeometry(1.15, 2.1, 1.15), mats.roofMat);
    clockTower.position.y = 5.2;
    const clockFace = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 1.22, 14), mats.warmWindow);
    clockFace.rotation.x = Math.PI / 2;
    clockFace.position.y = 5.45;
    wallsRoofGroup.add(mainWing, glassFacade, roofCap, clockTower, clockFace);
  } else {
    // Sovereign 2-Story Residential Home
    const floor1 = new THREE.Mesh(new THREE.BoxGeometry(lotW * 0.72, 1.65, lotD * 0.68), mats.homeWall);
    floor1.position.y = 1.08;
    const trimBand = new THREE.Mesh(new THREE.BoxGeometry(lotW * 0.76, 0.18, lotD * 0.72), mats.steelMat);
    trimBand.position.y = 1.95;
    const floor2 = new THREE.Mesh(new THREE.BoxGeometry(lotW * 0.62, 1.45, lotD * 0.58), mats.homeWall);
    floor2.position.y = 2.75;
    const win1 = new THREE.Mesh(new THREE.BoxGeometry(lotW * 0.52, 0.62, lotD * 0.71), mats.warmWindow);
    win1.position.y = 1.12;
    const win2 = new THREE.Mesh(new THREE.BoxGeometry(lotW * 0.44, 0.55, lotD * 0.61), mats.warmWindow);
    win2.position.y = 2.78;
    const roof = new THREE.Mesh(new THREE.ConeGeometry(lotW * 0.56, 1.25, 4), mats.roofMat);
    roof.rotation.y = Math.PI / 4;
    roof.position.y = 4.1;
    wallsRoofGroup.add(floor1, trimBand, floor2, win1, win2, roof);
  }
  root.add(wallsRoofGroup);

  // Stage 4: Final Landscaping, Trees, Lamps & Civic Polish
  const finishGroup = new THREE.Group();
  const treeOffsets: [number, number][] =
    projectType === 'park'
      ? [
          [-1.85, -1.85],
          [1.85, -1.85],
          [-1.85, 1.85],
          [1.85, 1.85],
        ]
      : [
          [-lotW * 0.4, lotD * 0.36],
          [lotW * 0.4, lotD * 0.36],
        ];

  treeOffsets.forEach(([tx, tz]) => {
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.15, 0.95, 7), mats.trunkMat);
    trunk.position.set(tx, 0.58, tz);
    const canopy = new THREE.Mesh(new THREE.DodecahedronGeometry(0.68, 0), mats.foliageMat);
    canopy.position.set(tx, 1.38, tz);
    finishGroup.add(trunk, canopy);
  });

  if (projectType === 'park') {
    // Glowing fountain jet + benches
    const jet = new THREE.Mesh(new THREE.ConeGeometry(0.28, 1.35, 10), mats.glassEmerald);
    jet.position.y = 1.35;
    finishGroup.add(jet);
  } else {
    // Sovereign golden completion ring / entrance arch
    const lampPost = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 1.6, 6), mats.darkMetal);
    lampPost.position.set(0, 0.9, lotD * 0.43);
    const lampGlobe = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 8), mats.warmWindow);
    lampGlobe.position.set(0, 1.78, lotD * 0.43);
    finishGroup.add(lampPost, lampGlobe);
  }
  root.add(finishGroup);

  tagSiteTree(root, siteId);
  return {
    root,
    obsoleteMesh,
    dustGroup,
    craneJib,
    craneHook,
    prepGroup,
    framingGroup,
    wallsRoofGroup,
    finishGroup,
    beaconLights,
  };
}

function buildRoadMachineWorkRig(
  siteId: string,
  mats: SiteMats
): {
  root: THREE.Group;
  roadMachine: THREE.Group;
  roadBeacon: THREE.Object3D;
  roadRoller: THREE.Object3D;
  beaconLights: THREE.Mesh[];
} {
  const root = new THREE.Group();
  root.name = `SimsRoadWork_${siteId}`;
  const beaconLights: THREE.Mesh[] = [];

  // Safety traffic cones framing the active road repair zone
  const coneGeo = new THREE.ConeGeometry(0.16, 0.46, 8);
  for (const sx of [-1.25, 1.25]) {
    for (const sz of [-1.8, 1.8]) {
      const cone = new THREE.Mesh(coneGeo, mats.coneOrange);
      cone.position.set(sx, 0.24, sz);
      root.add(cone);
    }
  }

  // Sleek 3D Robotic Sovereign Road Grader & Paver Machine
  const roadMachine = new THREE.Group();
  const chassis = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.58, 1.95), mats.craneYellow);
  chassis.position.y = 0.62;
  const cab = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.56, 0.88), mats.darkMetal);
  cab.position.set(0, 1.15, -0.22);
  const visor = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.28, 0.92), mats.glassEmerald);
  visor.position.set(0, 1.18, -0.22);
  const graderBlade = new THREE.Mesh(new THREE.BoxGeometry(1.58, 0.28, 0.14), mats.steelMat);
  graderBlade.position.set(0, 0.24, 1.05);
  graderBlade.rotation.y = 0.18;

  const roadRoller = new THREE.Mesh(
    new THREE.CylinderGeometry(0.32, 0.32, 1.38, 14),
    mats.darkMetal
  );
  roadRoller.rotation.z = Math.PI / 2;
  roadRoller.position.set(0, 0.34, -0.92);

  const roadBeacon = new THREE.Mesh(new THREE.SphereGeometry(0.15, 10, 8), mats.beaconAmber);
  roadBeacon.position.set(0, 1.56, -0.22);
  beaconLights.push(roadBeacon);

  roadMachine.add(chassis, cab, visor, graderBlade, roadRoller, roadBeacon);
  root.add(roadMachine);

  tagSiteTree(root, siteId);
  return { root, roadMachine, roadBeacon, roadRoller, beaconLights };
}

export class SimsWorldSimulation {
  public readonly root: THREE.Group;
  public readonly activeSites: SimsActiveSite[] = [];
  public readonly completedAmenities: SimsCompletedAmenity[] = [];
  public completedSimulationCount = 0;

  private readonly worldId: string;
  private readonly isHubWorld: boolean;
  private readonly mats: SiteMats;
  private readonly streetNodes: { id: number; pos: THREE.Vector3 }[];
  private readonly isClearOfRoads: (x: number, z: number, r: number, isHub: boolean) => boolean;
  private readonly occupiedLots: { x: number; z: number; r: number }[] = [];
  private nextSiteSeq = 1;
  private auditCooldown = 4.0;

  constructor(
    worldId: string,
    isHubWorld: boolean,
    objects: PlacedObjectRecord[],
    streetNodes: { id: number; pos: THREE.Vector3 }[],
    isClearOfRoads: (x: number, z: number, r: number, isHub: boolean) => boolean
  ) {
    this.worldId = worldId;
    this.isHubWorld = isHubWorld;
    this.streetNodes = streetNodes;
    this.isClearOfRoads = isClearOfRoads;
    this.mats = createSharedMaterials();
    this.root = new THREE.Group();
    this.root.name = `SimsSimulation_${worldId}`;

    // Track existing placed object footprints so new lots NEVER collide with buildings or roads
    objects.forEach((o) => {
      if (o.visible && Math.abs(o.position[1]) < 4) {
        this.occupiedLots.push({ x: o.position[0], z: o.position[2], r: 4.5 });
      }
    });

    // Boot with 3 live visible Sims projects immediately underway:
    // 1. Fast demolition of an obsolete prototype, then a phased Sovereign Home build.
    this.spawnNeedDrivenSite('home', true, 0);
    // 2. Start the Community Park at 28% progress so framing is visible immediately.
    this.spawnNeedDrivenSite('park', false, BUILD_DURATION_SECONDS * 0.28);
    // 3. Active Road Pattern Grading & Paving Machine repairing a road segment!
    this.spawnRoadRepairSite();
  }

  private findClearParcel(minR: number, maxR: number, lotRadius: number): {
    pos: THREE.Vector3;
    roadNodeId: number;
  } | null {
    for (let attempt = 0; attempt < 90; attempt++) {
      const a = ((attempt * 137.508 + this.nextSiteSeq * 41) % 360) * (Math.PI / 180);
      const r = minR + ((attempt * 19.3) % Math.max(2, maxR - minR));
      const x = Math.cos(a) * r;
      const z = Math.sin(a) * r;

      if (!this.isClearOfRoads(x, z, lotRadius, this.isHubWorld)) continue;
      const overlaps = this.occupiedLots.some(
        (lot) => Math.hypot(lot.x - x, lot.z - z) < lot.r + lotRadius + 1.4
      );
      if (overlaps) continue;

      // Find nearest street node so citizens walk right up to the parcel by road!
      let nearestId = 0;
      let nearestD = Infinity;
      for (const sn of this.streetNodes) {
        const d = Math.hypot(sn.pos.x - x, sn.pos.z - z);
        if (d < nearestD) {
          nearestD = d;
          nearestId = sn.id;
        }
      }
      if (nearestD > 11) continue;

      this.occupiedLots.push({ x, z, r: lotRadius + 0.6 });
      return { pos: new THREE.Vector3(x, 0, z), roadNodeId: nearestId };
    }
    return null;
  }

  private spawnNeedDrivenSite(
    projectType: 'home' | 'park' | 'school',
    startWithFastDemolition: boolean,
    initialElapsedSeconds = 0
  ) {
    const minR = this.isHubWorld ? 35 : 15;
    const maxR = this.isHubWorld ? 53 : 32;
    const lotR = projectType === 'school' ? 3.2 : 2.9;
    const parcel = this.findClearParcel(minR, maxR, lotR);
    if (!parcel) return;

    const seq = this.nextSiteSeq++;
    const siteId = `sims-site-${this.worldId}-${seq}`;
    const title =
      projectType === 'park'
        ? `Emerald Community Park #${seq}`
        : projectType === 'school'
          ? `Sovereign Academy School #${seq}`
          : `Sovereign Residence Home #${seq}`;

    const triggerRule =
      projectType === 'park'
        ? 'Zero-LLM Civic Balance Audit: District green-space ratio below target — scheduling Community Park'
        : projectType === 'school'
          ? 'Zero-LLM Education Coverage Audit: Neighborhood lacks local academy — scheduling Sovereign School'
          : startWithFastDemolition
            ? 'Zero-LLM Orientation & Housing Audit: Misaligned obsolete prototype detected — fast teardown then 90-second Sovereign Home build'
            : 'Zero-LLM Housing Pressure Audit: Citizen population needs new residential quarters';

    const rig = buildConstructionSiteRig(siteId, projectType, this.mats, startWithFastDemolition);
    rig.root.position.copy(parcel.pos);
    this.root.add(rig.root);

    const fingerprint = computeSimulationFingerprint(`${this.worldId}:${siteId}:${projectType}:active`);
    const site: SimsActiveSite = {
      id: siteId,
      projectType,
      title,
      position: parcel.pos.clone(),
      roadNodeId: parcel.roadNodeId,
      phase: startWithFastDemolition ? 'demolition' : 'site_prep',
      elapsedSeconds: initialElapsedSeconds,
      demolitionDuration: startWithFastDemolition ? FAST_DEMOLITION_SECONDS : 0,
      buildDuration: BUILD_DURATION_SECONDS,
      triggerRule,
      fingerprint,
      assignedWorkerNames: new Set<string>(),
      root: rig.root,
      obsoleteMesh: rig.obsoleteMesh,
      dustGroup: rig.dustGroup,
      craneJib: rig.craneJib,
      craneHook: rig.craneHook,
      prepGroup: rig.prepGroup,
      framingGroup: rig.framingGroup,
      wallsRoofGroup: rig.wallsRoofGroup,
      finishGroup: rig.finishGroup,
      beaconLights: rig.beaconLights,
    };

    this.applySiteVisualProgress(site, 0);
    this.activeSites.push(site);
  }

  private spawnRoadRepairSite() {
    if (this.streetNodes.length < 6) return;
    // Pick a street node away from the center core
    const candidates = this.streetNodes.filter(
      (n) => Math.hypot(n.pos.x, n.pos.z) > (this.isHubWorld ? 18 : 12)
    );
    const chosen =
      candidates[(this.nextSiteSeq * 7) % Math.max(1, candidates.length)] ?? this.streetNodes[0];

    const seq = this.nextSiteSeq++;
    const siteId = `sims-road-${this.worldId}-${seq}`;
    const rig = buildRoadMachineWorkRig(siteId, this.mats);
    rig.root.position.copy(chosen.pos);
    this.root.add(rig.root);

    const site: SimsActiveSite = {
      id: siteId,
      projectType: 'road_repair',
      title: `Road Pattern Grading Sector #${seq}`,
      position: chosen.pos.clone(),
      roadNodeId: chosen.id,
      phase: 'site_prep',
      elapsedSeconds: 0,
      demolitionDuration: 0,
      buildDuration: ROAD_REPAIR_SECONDS,
      triggerRule:
        'Zero-LLM Road Connectivity Audit: Micro-kink & asphalt wear flagged — robotic grader & paving crew dispatched',
      fingerprint: computeSimulationFingerprint(`${this.worldId}:${siteId}:road`),
      assignedWorkerNames: new Set<string>(),
      root: rig.root,
      roadMachine: rig.roadMachine,
      roadBeacon: rig.roadBeacon,
      roadRoller: rig.roadRoller,
      beaconLights: rig.beaconLights,
    };

    this.activeSites.push(site);
  }

  private applySiteVisualProgress(site: SimsActiveSite, elapsed: number) {
    if (site.projectType === 'road_repair') {
      if (site.roadMachine) {
        site.roadMachine.position.z = Math.sin(elapsed * 0.9) * 1.15;
      }
      if (site.roadRoller) {
        site.roadRoller.rotation.x = elapsed * 3.4;
      }
      site.beaconLights.forEach((b) => {
        b.scale.setScalar(0.85 + Math.sin(elapsed * 7.0) * 0.35);
      });
      return;
    }

    const demoDur = site.demolitionDuration;
    const isDemolishing = demoDur > 0 && site.elapsedSeconds < demoDur;

    if (isDemolishing) {
      site.phase = 'demolition';
      const demoT = Math.min(1, site.elapsedSeconds / demoDur);
      if (site.obsoleteMesh) {
        site.obsoleteMesh.visible = true;
        site.obsoleteMesh.scale.set(1, Math.max(0.03, 1 - demoT), 1);
        site.obsoleteMesh.position.x = Math.sin(elapsed * 28) * 0.06 * (1 - demoT);
      }
      if (site.dustGroup) {
        site.dustGroup.visible = true;
        const puffScale = 0.65 + Math.sin(demoT * Math.PI) * 1.25;
        site.dustGroup.scale.set(puffScale, puffScale, puffScale);
        site.dustGroup.rotation.y = elapsed * 0.7;
      }
      if (site.prepGroup) site.prepGroup.visible = true;
      if (site.framingGroup) site.framingGroup.visible = false;
      if (site.wallsRoofGroup) site.wallsRoofGroup.visible = false;
      if (site.finishGroup) site.finishGroup.visible = false;
      return;
    }

    // Demolition finished — hide obsolete structure & dust!
    if (site.obsoleteMesh) site.obsoleteMesh.visible = false;
    if (site.dustGroup) site.dustGroup.visible = false;

    const buildElapsed = Math.max(0, site.elapsedSeconds - demoDur);
    const p = Math.min(1, buildElapsed / site.buildDuration);

    if (p < 0.2) site.phase = 'site_prep';
    else if (p < 0.5) site.phase = 'framing';
    else if (p < 0.82) site.phase = 'walls_roof';
    else if (p < 1.0) site.phase = 'finishing';
    else site.phase = 'completed';

    // Animate Construction Tower Crane while actively building
    if (site.prepGroup) site.prepGroup.visible = p < 1.0;
    if (site.craneJib && p < 1.0) {
      site.craneJib.rotation.y = Math.sin(elapsed * 0.35 + site.position.x) * 1.1;
    }
    if (site.craneHook && p < 1.0) {
      site.craneHook.position.y = -1.7 + Math.sin(elapsed * 0.9) * 0.55;
    }

    // Stage 2: Rising Structural Steel Framing (20% -> 50%)
    if (site.framingGroup) {
      if (p >= 0.18 && p < 0.86) {
        site.framingGroup.visible = true;
        const fT = Math.min(1, (p - 0.18) / 0.32);
        site.framingGroup.scale.set(1, Math.max(0.08, fT), 1);
      } else {
        site.framingGroup.visible = false;
      }
    }

    // Stage 3: Walls, Glazing & Roof Assembling Gradually (48% -> 84%)
    if (site.wallsRoofGroup) {
      if (p >= 0.48) {
        site.wallsRoofGroup.visible = true;
        const wT = Math.min(1, (p - 0.48) / 0.34);
        site.wallsRoofGroup.scale.set(1, Math.max(0.08, wT), 1);
      } else {
        site.wallsRoofGroup.visible = false;
      }
    }

    // Stage 4: Final Landscaping, Trees & Lighting (82% -> 100%)
    if (site.finishGroup) {
      if (p >= 0.82) {
        site.finishGroup.visible = true;
        const finT = Math.min(1, (p - 0.82) / 0.18);
        site.finishGroup.scale.set(finT, finT, finT);
      } else {
        site.finishGroup.visible = false;
      }
    }

    site.beaconLights.forEach((b) => {
      b.scale.setScalar(0.85 + Math.sin(elapsed * 5.2) * 0.28);
    });
  }

  public update(dt: number, elapsed: number) {
    // Advance all active sites (worker presence boosts construction & grading efficiency slightly!)
    for (let i = this.activeSites.length - 1; i >= 0; i--) {
      const site = this.activeSites[i];
      if (site.phase === 'completed') continue;

      const workerBoost = site.assignedWorkerNames.size > 0 ? 1.25 : 1;
      site.elapsedSeconds += dt * workerBoost;
      this.applySiteVisualProgress(site, elapsed);

      const totalRequired = site.demolitionDuration + site.buildDuration;
      if (site.elapsedSeconds >= totalRequired) {
        site.phase = 'completed';
        this.completedSimulationCount++;
        site.fingerprint = computeSimulationFingerprint(
          `${this.worldId}:${site.id}:VERIFIED:${this.completedSimulationCount}`
        );

        if (site.projectType === 'road_repair') {
          // Cleanly pack up road grader & schedule next road segment on next audit
          this.root.remove(site.root);
          disposeObjectTree(site.root);
          this.activeSites.splice(i, 1);
        } else {
          // Permanently register completed Home / Park / School for citizens to live in & visit!
          this.completedAmenities.push({
            id: site.id,
            type: site.projectType,
            title: site.title,
            position: site.position.clone(),
            roadNodeId: site.roadNodeId,
            fingerprint: site.fingerprint,
          });
        }
      }
    }

    // Zero-LLM Deterministic Self-Healing World Audit (runs every 3s, ZERO LLM calls!)
    this.auditCooldown -= dt;
    if (this.auditCooldown <= 0) {
      this.auditCooldown = 3.0;
      this.runZeroLlmWorldAudit();
    }
  }

  private runZeroLlmWorldAudit() {
    const activeBuilds = this.activeSites.filter(
      (s) => s.phase !== 'completed' && s.projectType !== 'road_repair'
    );
    const activeRoadJobs = this.activeSites.filter(
      (s) => s.phase !== 'completed' && s.projectType === 'road_repair'
    );

    if (activeRoadJobs.length === 0) {
      this.spawnRoadRepairSite();
    }

    // Maintain up to 3 simultaneous civic/residential projects driven strictly by real world deficits
    if (activeBuilds.length < 3) {
      const hasPark =
        this.completedAmenities.some((a) => a.type === 'park') ||
        activeBuilds.some((s) => s.projectType === 'park');
      const hasSchool =
        this.completedAmenities.some((a) => a.type === 'school') ||
        activeBuilds.some((s) => s.projectType === 'school');

      if (!hasPark) {
        this.spawnNeedDrivenSite('park', true, 0);
      } else if (!hasSchool) {
        this.spawnNeedDrivenSite('school', true, 0);
      } else if (this.completedAmenities.length < 8) {
        this.spawnNeedDrivenSite('home', true, 0);
      }
    }
  }

  public getSiteInspection(siteId: string): SimsSiteInspection | null {
    const site = this.activeSites.find((s) => s.id === siteId);
    if (!site) return null;

    const total = site.demolitionDuration + site.buildDuration;
    const isDemo = site.phase === 'demolition';
    const pct = isDemo
      ? Math.round((site.elapsedSeconds / Math.max(1, site.demolitionDuration)) * 100)
      : Math.min(
          100,
          Math.round(
            (Math.max(0, site.elapsedSeconds - site.demolitionDuration) /
              Math.max(1, site.buildDuration)) *
              100
          )
        );
    const remaining = Math.max(0, Math.round(total - site.elapsedSeconds));

    const phaseLabel =
      site.phase === 'demolition'
        ? 'Fast Demolition & Clearing (~10s)'
        : site.phase === 'site_prep'
          ? site.projectType === 'road_repair'
            ? 'Machine Grading & Surface Alignment'
            : 'Stage 1/4 — Site Prep & Excavation'
          : site.phase === 'framing'
            ? 'Stage 2/4 — Foundation & Structural Framing'
            : site.phase === 'walls_roof'
              ? 'Stage 3/4 — Walls, Glazing & Roof Assembly'
              : site.phase === 'finishing'
                ? 'Stage 4/4 — Interior Finish & Landscaping'
                : 'Completed (simulation checkpoint — not verified)';

    return {
      siteId: site.id,
      projectType: site.projectType,
      title: site.title,
      phase: site.phase,
      phaseLabel,
      progressPct: pct,
      remainingSeconds: remaining,
      totalBuildSeconds: site.buildDuration,
      triggerRule: site.triggerRule,
      engineStack: 'Local deterministic simulation · no verification authority (Zero-LLM)',
      assignedWorkers: Array.from(site.assignedWorkerNames),
      fingerprint: site.fingerprint,
      completedCheckpointCount: this.completedSimulationCount,
    };
  }

  public dispose() {
    disposeObjectTree(this.root);
    this.activeSites.length = 0;
  }
}
