/*
LEEWAY HEADER — DO NOT REMOVE
REGION: LEEWAY.ECOSYSTEM.ASSET_LIBRARY
TAG: LEEWAY.ECOSYSTEM.ASSET_LIBRARY.PROCEDURAL_STARTER_KIT
5WH:
WHAT = Construct reusable local Three.js starter assets for LeeWay worlds.
WHY = Provide editable geometry without requiring a hosted Spline runtime.
WHO = LeeWay Sovereign Ecosystem application under Creator authority.
WHERE = src/world/assetCatalog.ts
WHEN = 2026-12-09
HOW = Build typed procedural groups keyed to the existing object register.
LICENSE = Original procedural source; no third-party mesh assets are included.
*/

import * as THREE from 'three';
import { createMovingFileAsset } from './entityBuilder';

export const LEEWAY_ASSET_SPECS = [
  { id: 'motherboard-hardware.cpu-substrate', name: 'Central CPU', category: 'Hardware', references: ['R01', 'R02', 'R03'] },
  { id: 'motherboard-hardware.memory-module', name: 'DDR memory module', category: 'Hardware', references: ['R01', 'R02', 'R03'] },
  { id: 'motherboard-hardware.capacitor-tower', name: 'Capacitor tower', category: 'Hardware', references: ['R01', 'R02', 'R03'] },
  { id: 'architecture.office-tower', name: 'Modular office building', category: 'Architecture', references: ['R03', 'R08', 'R12'] },
  { id: 'architecture.house', name: 'Residential house', category: 'Architecture', references: ['R03', 'R08', 'R12'] },
  { id: 'interior-furniture.office-workstation', name: 'Office workstation', category: 'Furniture', references: ['R26', 'R32'] },
  { id: 'interior-furniture.chair', name: 'Office chair', category: 'Furniture', references: ['R26', 'R32'] },
  { id: 'nature-terrain.conifer-tree', name: 'Conifer tree', category: 'Nature', references: ['S00'] },
  { id: 'nature-terrain.flower-cluster', name: 'Flower cluster', category: 'Nature', references: ['S00'] },
  { id: 'nature-terrain.mountain', name: 'Mountain terrain', category: 'Nature', references: ['S00'] },
  { id: 'cosmos-portals.portal-ring', name: 'Dimensional portal', category: 'World infrastructure', references: ['R44', 'R45'] },
  { id: 'digital-transport.pdf-carrier', name: 'PDF carrier', category: 'Digital transport', references: ['S04'] },
  { id: 'digital-transport.image-carrier', name: 'Image file carrier', category: 'Digital transport', references: ['S04'] },
  { id: 'digital-transport.folder-carrier', name: 'Folder carrier', category: 'Digital transport', references: ['S04'] },
  { id: 'entities-machines.agent-lee-signature-lightform', name: 'Hollow Lightform', category: 'Entities', references: ['R06', 'R34'] },
  { id: 'entities-machines.giant-language-model-machine', name: 'Model machine', category: 'Entities', references: ['R06', 'R34', 'R36'] },
  { id: 'digital-transport.data-transit-station', name: 'Data transit station', category: 'Digital transport', references: ['S04'] },
] as const;

export type LeeWayAssetId = (typeof LEEWAY_ASSET_SPECS)[number]['id'];

export const LEEWAY_ASSET_VERSION = '0.1.0-prototype' as const;

export interface WorldAssetVector3 {
  x: number;
  y: number;
  z: number;
}

export interface WorldAssetInstanceRecord {
  instanceId: string;
  worldId: string;
  assetId: LeeWayAssetId;
  assetVersion: typeof LEEWAY_ASSET_VERSION;
  displayName: string;
  parentInstanceId: string | null;
  position: WorldAssetVector3;
  rotation: WorldAssetVector3;
  scale: WorldAssetVector3;
  variation: { floors?: number } | null;
  materialOverrides: { tint: string } | null;
  interactionConfiguration: null;
  createdAt: string;
  updatedAt: string;
}

export interface WorldAssetPlacementOptions {
  position?: WorldAssetVector3;
  scale?: WorldAssetVector3;
  variation?: { floors?: number } | null;
  materialOverrides?: { tint: string } | null;
  displayName?: string;
}

export interface CreateLeeWayAssetOptions {
  floors?: number;
  tint?: string;
}

export interface ModularBuildingOptions {
  floors?: number;
  primaryColor?: number;
  accentColor?: number;
}

function createPart(
  group: THREE.Group,
  geometry: THREE.BufferGeometry,
  material: THREE.Material,
  name: string,
  position: THREE.Vector3,
): THREE.Mesh {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.name = name;
  mesh.position.copy(position);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  group.add(mesh);
  return mesh;
}

function box(
  group: THREE.Group,
  name: string,
  size: [number, number, number],
  position: [number, number, number],
  material: THREE.Material,
): THREE.Mesh {
  return createPart(
    group,
    new THREE.BoxGeometry(...size),
    material,
    name,
    new THREE.Vector3(...position),
  );
}

function cylinder(
  group: THREE.Group,
  name: string,
  radiusTop: number,
  radiusBottom: number,
  height: number,
  position: [number, number, number],
  material: THREE.Material,
  segments = 16,
): THREE.Mesh {
  return createPart(
    group,
    new THREE.CylinderGeometry(radiusTop, radiusBottom, height, segments),
    material,
    name,
    new THREE.Vector3(...position),
  );
}

function sphere(
  group: THREE.Group,
  name: string,
  radius: number,
  position: [number, number, number],
  material: THREE.Material,
  segments = 16,
): THREE.Mesh {
  return createPart(
    group,
    new THREE.SphereGeometry(radius, segments, Math.max(8, segments / 2)),
    material,
    name,
    new THREE.Vector3(...position),
  );
}

function torus(
  group: THREE.Group,
  name: string,
  radius: number,
  tube: number,
  position: [number, number, number],
  material: THREE.Material,
): THREE.Mesh {
  return createPart(
    group,
    new THREE.TorusGeometry(radius, tube, 10, 48),
    material,
    name,
    new THREE.Vector3(...position),
  );
}

function standard(
  color: number,
  roughness = 0.42,
  metalness = 0.45,
  emissive = 0,
): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({
    color,
    roughness,
    metalness,
    emissive,
    emissiveIntensity: emissive ? 0.45 : 0,
  });
}

function createCpu(): THREE.Group {
  const group = new THREE.Group();
  const ceramic = standard(0x263346, 0.3, 0.62);
  const copper = standard(0xc28b45, 0.25, 0.8);
  const dark = standard(0x0b1522, 0.22, 0.7);
  const lid = standard(0x84d8ce, 0.18, 0.42, 0x0c5d54);
  const pin = standard(0xe9bd70, 0.22, 0.82);

  box(group, 'cpu-socket', [5.4, 0.7, 5.4], [0, 0.35, 0], ceramic);
  box(group, 'cpu-gold-interposer', [4.8, 0.46, 4.8], [0, 0.91, 0], copper);
  box(group, 'cpu-package', [4.1, 0.88, 4.1], [0, 1.58, 0], dark);
  box(group, 'cpu-ceramic-lid', [3.15, 0.22, 3.15], [0, 2.13, 0], lid);
  box(group, 'cpu-silicon-window', [2.4, 0.035, 2.4], [0, 2.26, 0], standard(0xd8f5ed, 0.16, 0.2));

  for (let index = 0; index < 8; index++) {
    const offset = -1.75 + index * 0.5;
    for (const sign of [-1, 1]) {
      box(group, `cpu-pin-north-${index}`, [0.14, 0.18, 0.22], [offset, 0.12, sign * 2.82], pin);
      box(group, `cpu-pin-east-${index}`, [0.22, 0.18, 0.14], [sign * 2.82, 0.12, offset], pin);
    }
  }
  return group;
}

function createMemoryModule(): THREE.Group {
  const group = new THREE.Group();
  const pcb = standard(0x07503b, 0.42, 0.48);
  const mask = standard(0x08714c, 0.34, 0.42);
  const packageMaterial = standard(0x111a22, 0.3, 0.72);
  const silicon = standard(0x49636a, 0.2, 0.68);
  const contact = standard(0xe0b45e, 0.2, 0.84);

  box(group, 'memory-pcb', [4.8, 0.2, 0.72], [0, 0.2, 0], pcb);
  box(group, 'memory-solder-mask', [4.62, 0.035, 0.6], [0, 0.315, 0], mask);
  for (const z of [-0.24, 0.24]) {
    box(group, `memory-trace-${z}`, [4.1, 0.025, 0.025], [0, 0.342, z], contact);
  }
  box(group, 'memory-edge-connector', [4.42, 0.08, 0.16], [0, 0.075, 0.42], contact);
  for (let index = 0; index < 18; index++) {
    const x = -2.04 + index * 0.24;
    box(group, `memory-contact-${index + 1}`, [0.12, 0.035, 0.09], [x, 0.11, 0.48], contact);
  }
  for (let index = 0; index < 8; index++) {
    const x = -1.75 + index * 0.5;
    box(group, `memory-chip-${index + 1}`, [0.42, 0.16, 0.38], [x, 0.405, 0], packageMaterial);
    box(group, `memory-chip-lid-${index + 1}`, [0.31, 0.025, 0.26], [x, 0.498, 0], silicon);
  }
  return group;
}

function createCapacitorTower(): THREE.Group {
  const group = new THREE.Group();
  const sleeve = standard(0x15382f, 0.36, 0.58);
  const housing = standard(0x18202a, 0.3, 0.76);
  const cap = standard(0xb78a47, 0.2, 0.88);
  const insulator = standard(0x55616a, 0.3, 0.54);

  cylinder(group, 'capacitor-housing', 0.38, 0.42, 1.4, [0, 0.78, 0], housing, 24);
  cylinder(group, 'capacitor-sleeve', 0.39, 0.39, 1.08, [0, 0.72, 0], sleeve, 24);
  cylinder(group, 'capacitor-top-cap', 0.36, 0.36, 0.12, [0, 1.52, 0], cap, 24);
  cylinder(group, 'capacitor-top-insulator', 0.22, 0.22, 0.035, [0, 1.6, 0], insulator, 20);
  for (const x of [-0.16, 0.16]) {
    cylinder(group, `capacitor-contact-${x}`, 0.035, 0.035, 0.28, [x, 0.14, 0], cap, 8);
  }
  return group;
}

export function createModularOfficeBuilding(options: ModularBuildingOptions = {}): THREE.Group {
  const floors = Math.max(1, Math.min(12, Math.floor(options.floors ?? 4)));
  const group = new THREE.Group();
  const primary = standard(options.primaryColor ?? 0x26384b, 0.28, 0.55);
  const accent = standard(options.accentColor ?? 0x42c7b5, 0.2, 0.46, options.accentColor ?? 0x42c7b5);
  const glass = new THREE.MeshPhysicalMaterial({
    color: options.accentColor ?? 0x72d9d1,
    roughness: 0.12,
    metalness: 0.16,
    transparent: true,
    opacity: 0.55,
  });

  box(group, 'office-tower-plinth', [6.8, 0.45, 5.2], [0, 0.225, 0], standard(0x111a26, 0.3, 0.72));
  for (let floor = 0; floor < floors; floor++) {
    const y = 0.55 + floor * 1.45;
    box(group, `office-floor-${floor + 1}`, [5.8, 1.32, 4.3], [0, y + 0.66, 0], primary);
    for (const x of [-1.9, -0.65, 0.65, 1.9]) {
      box(group, `office-window-${floor + 1}-${x}`, [0.76, 0.74, 0.045], [x, y + 0.72, 2.17], glass);
      box(group, `office-window-side-${floor + 1}-${x}`, [0.045, 0.74, 0.7], [2.92, y + 0.72, x * 0.76], glass);
    }
    box(group, `office-floor-band-${floor + 1}`, [6.05, 0.08, 4.55], [0, y + 1.32, 0], accent);
  }
  box(group, 'office-roof-cap', [6.1, 0.32, 4.6], [0, 0.55 + floors * 1.45, 0], accent);
  group.userData.floorCount = floors;
  return group;
}

function createHouse(): THREE.Group {
  const group = new THREE.Group();
  const walls = standard(0xd6c9aa, 0.75, 0.08);
  const roof = standard(0x2a3948, 0.34, 0.5);
  const glass = standard(0x65c5d3, 0.16, 0.3, 0x0a515b);
  box(group, 'house-foundation', [5.6, 0.32, 4.8], [0, 0.16, 0], standard(0x3c4650, 0.8, 0.1));
  box(group, 'house-walls', [5.0, 2.8, 4.2], [0, 1.72, 0], walls);
  const roofMesh = createPart(
    group,
    new THREE.ConeGeometry(3.9, 2.1, 4),
    roof,
    'house-pitched-roof',
    new THREE.Vector3(0, 4.12, 0),
  );
  roofMesh.rotation.y = Math.PI / 4;
  box(group, 'house-door', [0.9, 1.8, 0.1], [0, 1.22, 2.12], standard(0x4a382c, 0.65, 0.1));
  box(group, 'house-front-window-left', [1.05, 0.95, 0.08], [-1.55, 2.1, 2.13], glass);
  box(group, 'house-front-window-right', [1.05, 0.95, 0.08], [1.55, 2.1, 2.13], glass);
  return group;
}

function createWorkstation(): THREE.Group {
  const group = new THREE.Group();
  const frame = standard(0x182535, 0.28, 0.7);
  const surface = standard(0x33485b, 0.4, 0.42);
  const screen = new THREE.MeshBasicMaterial({ color: 0x2ec4b6 });
  box(group, 'workstation-desk-top', [4.2, 0.2, 2.2], [0, 1.65, 0], surface);
  for (const x of [-1.7, 1.7]) {
    for (const z of [-0.8, 0.8]) {
      box(group, `workstation-leg-${x}-${z}`, [0.16, 1.5, 0.16], [x, 0.75, z], frame);
    }
  }
  box(group, 'workstation-monitor-frame', [2.15, 1.35, 0.16], [0, 2.55, -0.72], frame);
  box(group, 'workstation-monitor-display', [1.88, 1.08, 0.035], [0, 2.57, -0.62], screen);
  box(group, 'workstation-monitor-neck', [0.22, 0.52, 0.2], [0, 2.05, -0.7], frame);
  box(group, 'workstation-keyboard', [1.65, 0.08, 0.48], [0, 1.8, 0.55], frame);
  return group;
}

function createChair(): THREE.Group {
  const group = new THREE.Group();
  const upholstery = standard(0x276d68, 0.62, 0.18);
  const frame = standard(0x1d2b3a, 0.24, 0.78);
  box(group, 'chair-seat', [1.65, 0.28, 1.5], [0, 1.55, 0], upholstery);
  box(group, 'chair-back', [1.62, 1.7, 0.24], [0, 2.48, -0.63], upholstery);
  box(group, 'chair-back-frame', [1.8, 0.13, 0.28], [0, 3.34, -0.63], frame);
  cylinder(group, 'chair-post', 0.12, 0.15, 0.88, [0, 0.95, 0], frame, 12);
  for (let index = 0; index < 5; index++) {
    const angle = (index / 5) * Math.PI * 2;
    const x = Math.cos(angle) * 0.82;
    const z = Math.sin(angle) * 0.82;
    box(group, `chair-base-spoke-${index}`, [0.9, 0.12, 0.16], [x / 2, 0.38, z / 2], frame).rotation.y = angle;
    sphere(group, `chair-caster-${index}`, 0.17, [x, 0.18, z], frame, 12);
  }
  return group;
}

function createConifer(): THREE.Group {
  const group = new THREE.Group();
  const trunk = standard(0x63452f, 0.86, 0.04);
  const foliage = standard(0x167358, 0.76, 0.06);
  cylinder(group, 'tree-trunk', 0.24, 0.34, 2.2, [0, 1.1, 0], trunk, 10);
  for (let layer = 0; layer < 3; layer++) {
    const cone = createPart(
      group,
      new THREE.ConeGeometry(1.65 - layer * 0.3, 2.7, 9),
      foliage,
      `tree-crown-${layer + 1}`,
      new THREE.Vector3(0, 2.45 + layer * 1.15, 0),
    );
    cone.rotation.y = layer * 0.3;
  }
  return group;
}

function createFlowerCluster(): THREE.Group {
  const group = new THREE.Group();
  const stem = standard(0x248753, 0.72, 0.04);
  const petal = standard(0xd77bc1, 0.38, 0.08);
  const center = standard(0xf0c66e, 0.3, 0.25);
  for (let flower = 0; flower < 3; flower++) {
    const x = (flower - 1) * 0.9;
    const height = 1.45 + (flower % 2) * 0.35;
    cylinder(group, `flower-stem-${flower}`, 0.06, 0.08, height, [x, height / 2, 0], stem, 8);
    for (let leaf = 0; leaf < 2; leaf++) {
      const leafMesh = sphere(group, `flower-leaf-${flower}-${leaf}`, 0.32, [x + (leaf ? 0.22 : -0.22), height * 0.42, 0], stem, 10);
      leafMesh.scale.set(0.7, 0.22, 0.35);
      leafMesh.rotation.z = leaf ? 0.32 : -0.32;
    }
    const top = height + 0.1;
    for (let petalIndex = 0; petalIndex < 5; petalIndex++) {
      const angle = (petalIndex / 5) * Math.PI * 2;
      const mesh = sphere(group, `flower-petal-${flower}-${petalIndex}`, 0.28, [x + Math.cos(angle) * 0.27, top, Math.sin(angle) * 0.27], petal, 10);
      mesh.scale.set(0.8, 0.45, 1.15);
    }
    sphere(group, `flower-center-${flower}`, 0.18, [x, top, 0], center, 10);
  }
  return group;
}

function createMountain(): THREE.Group {
  const group = new THREE.Group();
  const ground = standard(0x315747, 0.9, 0.02);
  const rock = standard(0x50687a, 0.88, 0.04);
  const snow = standard(0xe1edf0, 0.76, 0.02);
  box(group, 'mountain-ground-tile', [10, 0.25, 8], [0, 0.125, 0], ground);
  const peak = createPart(group, new THREE.ConeGeometry(3.4, 5.8, 7), rock, 'mountain-peak', new THREE.Vector3(0, 3.0, 0));
  peak.rotation.y = 0.27;
  createPart(group, new THREE.ConeGeometry(1.42, 1.7, 7), snow, 'mountain-snow-cap', new THREE.Vector3(0, 5.04, 0));
  const shoulder = createPart(group, new THREE.ConeGeometry(2.2, 3.4, 7), rock, 'mountain-shoulder', new THREE.Vector3(-2.2, 1.82, 1.25));
  shoulder.rotation.z = -0.15;
  return group;
}

function createPortal(): THREE.Group {
  const group = new THREE.Group();
  const frame = standard(0xd6a653, 0.2, 0.82, 0x51300d);
  const energy = standard(0x48d9d0, 0.16, 0.16, 0x0a9690);
  torus(group, 'portal-outer-ring', 2.35, 0.24, [0, 3.0, 0], frame);
  torus(group, 'portal-inner-energy-rim', 1.88, 0.075, [0, 3.0, 0.05], energy);
  const field = createPart(
    group,
    new THREE.CircleGeometry(1.83, 48),
    new THREE.MeshBasicMaterial({ color: 0x1b8c91, transparent: true, opacity: 0.3, side: THREE.DoubleSide, depthWrite: false }),
    'portal-transit-field',
    new THREE.Vector3(0, 3.0, 0),
  );
  box(group, 'portal-threshold', [5.5, 0.26, 1.1], [0, 0.13, 0], standard(0x1a2836, 0.3, 0.72));
  for (const x of [-1, 1]) {
    box(group, `portal-pedestal-${x}`, [0.42, 0.8, 0.62], [x * 2.2, 0.62, 0], frame);
  }
  return group;
}

function createHollowLightform(): THREE.Group {
  const group = new THREE.Group();
  const materials = [
    new THREE.MeshBasicMaterial({ color: 0xf3c85b, transparent: true, opacity: 0.9 }),
    new THREE.MeshBasicMaterial({ color: 0x48d8c6, transparent: true, opacity: 0.82 }),
    new THREE.MeshBasicMaterial({ color: 0xb9a6f6, transparent: true, opacity: 0.76 }),
  ];
  for (let strand = 0; strand < 3; strand++) {
    const points: THREE.Vector3[] = [];
    for (let step = 0; step <= 28; step++) {
      const t = step / 28;
      const angle = t * Math.PI * 3 + strand * ((Math.PI * 2) / 3);
      const radius = 0.35 + Math.sin(t * Math.PI) * 0.78;
      points.push(new THREE.Vector3(Math.cos(angle) * radius, 0.35 + t * 3.7, Math.sin(angle) * radius));
    }
    const curve = new THREE.CatmullRomCurve3(points);
    createPart(group, new THREE.TubeGeometry(curve, 56, 0.035, 6, false), materials[strand], `lightform-filament-${strand + 1}`, new THREE.Vector3());
  }
  sphere(group, 'lightform-core', 0.16, [0, 2.2, 0], new THREE.MeshBasicMaterial({ color: 0xffffff }), 12);
  torus(group, 'lightform-ground-ripple', 0.7, 0.035, [0, 0.05, 0], materials[1]).rotation.x = -Math.PI / 2;
  group.userData.entityType = 'hollow-faceless-lightform';
  return group;
}

function createModelMachine(): THREE.Group {
  const group = new THREE.Group();
  const shell = standard(0x314457, 0.28, 0.76);
  const dark = standard(0x111a25, 0.24, 0.72);
  const signal = standard(0x54d8c2, 0.18, 0.45, 0x1e9d8d);
  const gold = standard(0xd4a955, 0.24, 0.72);
  box(group, 'machine-stabilizer-base', [4.6, 0.46, 3.5], [0, 0.23, 0], dark);
  box(group, 'machine-lower-chassis', [3.5, 0.9, 2.6], [0, 0.88, 0], shell);
  box(group, 'machine-core-casing', [2.7, 2.1, 2.0], [0, 2.25, 0], shell);
  box(group, 'machine-core-window', [1.6, 1.15, 0.08], [0, 2.35, 1.05], signal);
  box(group, 'machine-sensor-block', [1.55, 0.65, 1.15], [0, 3.72, 0], dark);
  box(group, 'machine-sensor-bar', [1.0, 0.08, 0.12], [0, 3.74, 0.6], gold);
  for (const side of [-1, 1]) {
    cylinder(group, `machine-shoulder-${side}`, 0.42, 0.48, 0.55, [side * 1.85, 2.85, 0], gold, 12).rotation.z = Math.PI / 2;
    box(group, `machine-upper-arm-${side}`, [0.62, 1.35, 0.68], [side * 2.15, 2.0, 0], shell).rotation.z = side * -0.12;
    box(group, `machine-tool-grip-${side}`, [0.8, 0.42, 0.56], [side * 2.25, 1.2, 0], dark);
  }
  group.userData.entityType = 'rigid-model-machine';
  return group;
}

function createInformationStation(): THREE.Group {
  const group = new THREE.Group();
  const shell = standard(0x24364a, 0.27, 0.68);
  const screen = new THREE.MeshBasicMaterial({ color: 0x4ad8c8 });
  const trim = standard(0xd6aa5d, 0.2, 0.76);
  box(group, 'station-foot', [3.4, 0.32, 2.8], [0, 0.16, 0], trim);
  box(group, 'station-pedestal', [2.2, 1.9, 1.8], [0, 1.25, 0], shell);
  box(group, 'station-display-frame', [2.7, 1.75, 0.2], [0, 3.0, 0.96], darkMaterial());
  box(group, 'station-display', [2.38, 1.4, 0.045], [0, 3.02, 1.075], screen);
  for (let button = 0; button < 3; button++) {
    sphere(group, `station-control-${button}`, 0.11, [-0.45 + button * 0.45, 2.0, 0.94], button === 1 ? trim : screen, 10);
  }
  return group;
}

function darkMaterial(): THREE.MeshStandardMaterial {
  return standard(0x101a27, 0.24, 0.72);
}

function applyMaterialTint(group: THREE.Group, tint: string): void {
  const tintColor = new THREE.Color(tint);
  const materialClones = new Map<THREE.Material, THREE.Material>();
  const cloneTintedMaterial = (material: THREE.Material): THREE.Material => {
    const existing = materialClones.get(material);
    if (existing) return existing;
    const clone = material.clone();
    if (clone instanceof THREE.MeshStandardMaterial || clone instanceof THREE.MeshBasicMaterial) {
      clone.color.lerp(tintColor, 0.18);
    }
    materialClones.set(material, clone);
    return clone;
  };
  group.traverse((object) => {
    if (!(object instanceof THREE.Mesh)) return;
    object.material = Array.isArray(object.material)
      ? object.material.map(cloneTintedMaterial)
      : cloneTintedMaterial(object.material);
  });
  for (const material of materialClones.keys()) material.dispose();
}

function markAsset(group: THREE.Group, id: LeeWayAssetId, name: string): THREE.Group {
  group.name = name;
  group.userData.catalogObjectId = id;
  group.userData.assetStatus = 'PROCEDURAL_RUNTIME_PROTOTYPE';
  group.userData.geometrySource = 'src/world/assetCatalog.ts';
  return group;
}

export function createLeeWayCatalogAsset(
  id: LeeWayAssetId,
  options: CreateLeeWayAssetOptions = {},
): THREE.Group {
  const spec = LEEWAY_ASSET_SPECS.find((entry) => entry.id === id);
  if (!spec) throw new Error(`Unknown LeeWay asset id: ${id}`);

  let group: THREE.Group;
  switch (id) {
    case 'motherboard-hardware.cpu-substrate':
      group = createCpu();
      break;
    case 'motherboard-hardware.memory-module':
      group = createMemoryModule();
      break;
    case 'motherboard-hardware.capacitor-tower':
      group = createCapacitorTower();
      break;
    case 'architecture.office-tower':
      group = createModularOfficeBuilding({ floors: options.floors });
      break;
    case 'architecture.house':
      group = createHouse();
      break;
    case 'interior-furniture.office-workstation':
      group = createWorkstation();
      break;
    case 'interior-furniture.chair':
      group = createChair();
      break;
    case 'nature-terrain.conifer-tree':
      group = createConifer();
      break;
    case 'nature-terrain.flower-cluster':
      group = createFlowerCluster();
      break;
    case 'nature-terrain.mountain':
      group = createMountain();
      break;
    case 'cosmos-portals.portal-ring':
      group = createPortal();
      break;
    case 'digital-transport.pdf-carrier':
      group = createMovingFileAsset('small', 0x38bdf8, 0x22d3ee, 1, 'pdf');
      break;
    case 'digital-transport.image-carrier':
      group = createMovingFileAsset('small', 0x34d399, 0x22d3ee, 1, 'image');
      break;
    case 'digital-transport.folder-carrier':
      group = createMovingFileAsset('large', 0x0ea5e9, 0x67e8f9);
      break;
    case 'entities-machines.agent-lee-signature-lightform':
      group = createHollowLightform();
      break;
    case 'entities-machines.giant-language-model-machine':
      group = createModelMachine();
      break;
    case 'digital-transport.data-transit-station':
      group = createInformationStation();
      break;
  }

  markAsset(group, id, spec.name);
  if (options.tint) applyMaterialTint(group, options.tint);
  return group;
}

export function createLeeWayAssetInstance(instance: WorldAssetInstanceRecord): THREE.Group {
  const group = createLeeWayCatalogAsset(instance.assetId, {
    floors: instance.variation?.floors,
    tint: instance.materialOverrides?.tint,
  });
  group.name = instance.displayName;
  group.position.set(instance.position.x, instance.position.y, instance.position.z);
  group.rotation.set(
    THREE.MathUtils.degToRad(instance.rotation.x),
    THREE.MathUtils.degToRad(instance.rotation.y),
    THREE.MathUtils.degToRad(instance.rotation.z),
  );
  group.scale.set(instance.scale.x, instance.scale.y, instance.scale.z);
  group.userData.instanceId = instance.instanceId;
  return group;
}
