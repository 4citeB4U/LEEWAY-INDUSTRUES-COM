/*
LEEWAY HEADER — DO NOT REMOVE
REGION: LEEWAY.ECOSYSTEM.WORLD_RENDERING
TAG: LEEWAY.ECOSYSTEM.WORLD_RENDERING.INDEPENDENT_WORLD_BUILDER
5WH:
WHAT = Build interactive Three.js environments for independent application worlds.
WHY = Give each registered application a navigable 3D environment with facilities.
WHO = LeeWay Sovereign Ecosystem application under Creator authority.
WHERE = src/world/independentWorldBuilder.ts
WHEN = 2026-11-30
HOW = Compose typed world definitions, Three.js objects, and interaction handlers.
LICENSE = No license declaration is present in this repository.
*/

import * as THREE from 'three';
import { SyntheticLightform } from '../ecosystem/lightformEngine';
import { WorldArchTheme, WorldBuildingDef, WorldDefinition } from '../ecosystem/worldEngine';
import {
  AnimatedLightformEntity,
  createMovingFileAsset,
  createSyntheticLightformGroup,
  disposeGroupResources,
} from './entityBuilder';
import { createApplicationLandmark } from './applicationLandmarks';
import { ObstacleBox, buildObstacleBoxes, terrainHeightAt } from './navigationPhysics';

export interface WorldFacilityHit {
  world: WorldDefinition;
  building: WorldBuildingDef;
}

export interface IndependentWorldHandle {
  group: THREE.Group;
  obstacles: ObstacleBox[];
  clickableFacilityMeshes: THREE.Object3D[];
  clickableLightformMeshes: THREE.Object3D[];
  resolveFacility: (obj: THREE.Object3D) => WorldFacilityHit | null;
  resolveLightform: (obj: THREE.Object3D) => SyntheticLightform | null;
  update: (delta: number, elapsed: number) => void;
  dispose: () => void;
}

interface WorldRoadNode {
  id: number;
  x: number;
  z: number;
  neighbors: number[];
}

const ROAD_LANES = [-104, -74, -44, 44, 74, 104];

function buildWorldRoadNetwork(playableRadius: number): WorldRoadNode[] {
  const nodes: WorldRoadNode[] = [];
  const byPosition = new Map<string, WorldRoadNode>();
  const nodeAt = (x: number, z: number) => byPosition.get(`${x},${z}`);

  for (const x of ROAD_LANES) {
    for (const z of ROAD_LANES) {
      if (Math.hypot(x, z) > playableRadius - 4) continue;
      const node = { id: nodes.length, x, z, neighbors: [] as number[] };
      nodes.push(node);
      byPosition.set(`${x},${z}`, node);
    }
  }

  const connect = (a: WorldRoadNode | undefined, b: WorldRoadNode | undefined) => {
    if (!a || !b || a.neighbors.includes(b.id)) return;
    a.neighbors.push(b.id);
    b.neighbors.push(a.id);
  };

  for (const node of nodes) {
    connect(node, nodeAt(node.x + 30, node.z));
    connect(node, nodeAt(node.x, node.z + 30));
  }

  for (const lane of [-44, 44]) {
    connect(nodeAt(-44, lane), nodeAt(44, lane));
    connect(nodeAt(lane, -44), nodeAt(lane, 44));
  }

  return nodes;
}

function riverCenterZAt(world: WorldDefinition, x: number): number {
  const seed = world.terrainConfig.elevationSeed * 1.37;
  const sx = x + seed * 7;
  if (world.terrainConfig.mode === 'canyon') {
    return -56 + Math.sin(sx / 24 + seed) * 13 + Math.cos(sx / 41 - seed) * 8;
  }
  return -68 + Math.sin(sx / 31 + seed) * 18 + Math.cos(sx / 53 - seed) * 11;
}

function buildRiverRibbonGeometry(world: WorldDefinition): THREE.BufferGeometry {
  const segments = 144;
  const halfWidth = 3.2;
  const positions: number[] = [];
  const indices: number[] = [];

  for (let i = 0; i <= segments; i++) {
    const x = -108 + (216 * i) / segments;
    const z = riverCenterZAt(world, x);
    const dz = riverCenterZAt(world, Math.min(108, x + 0.5)) - riverCenterZAt(world, Math.max(-108, x - 0.5));
    const tangentLength = Math.hypot(1, dz) || 1;
    const sideX = -dz / tangentLength;
    const sideZ = 1 / tangentLength;

    for (const side of [-1, 1]) {
      const waterX = x + sideX * halfWidth * side;
      const waterZ = z + sideZ * halfWidth * side;
      positions.push(
        waterX,
        terrainHeightAt(waterX, waterZ, world.terrainConfig) + 0.16,
        waterZ,
      );
    }

    if (i < segments) {
      const base = i * 2;
      indices.push(base, base + 1, base + 2, base + 1, base + 3, base + 2);
    }
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

function createSignTexture(title: string, subtitle: string, accentHex: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = 'rgba(5, 13, 22, 0.92)';
  ctx.strokeStyle = accentHex;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.roundRect(6, 6, 500, 116, 20);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#f8fafc';
  ctx.font = '700 26px "Plus Jakarta Sans", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(title.slice(0, 30), 256, 52);

  ctx.fillStyle = accentHex;
  ctx.font = '600 18px "JetBrains Mono", monospace';
  ctx.fillText(subtitle.slice(0, 38), 256, 92);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createWorldCloudTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 128;
  const context = canvas.getContext('2d')!;

  const puffs = [
    [42, 76, 42, 28],
    [83, 53, 47, 42],
    [127, 69, 54, 35],
    [177, 80, 42, 26],
    [216, 88, 31, 20],
  ];
  for (const [x, y, radiusX, radiusY] of puffs) {
    const gradient = context.createRadialGradient(x, y, 2, x, y, radiusX);
    gradient.addColorStop(0, 'rgba(255,255,255,0.72)');
    gradient.addColorStop(0.58, 'rgba(235,244,255,0.38)');
    gradient.addColorStop(1, 'rgba(220,235,255,0)');
    context.fillStyle = gradient;
    context.beginPath();
    context.ellipse(x, y, radiusX, radiusY, 0, 0, Math.PI * 2);
    context.fill();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function addWorldArchitectureSignature(
  parent: THREE.Group,
  theme: WorldArchTheme,
  building: WorldBuildingDef,
  wallMaterial: THREE.Material,
  roofMaterial: THREE.Material,
  accentMaterial: THREE.Material,
  geometries: THREE.BufferGeometry[],
  animatedSpinners: THREE.Object3D[],
): void {
  const signature = new THREE.Group();
  signature.name = `${theme}-${building.id}-architecture`;
  signature.position.y = Math.max(3, building.height * 0.68);
  const scale = Math.min(1, Math.min(building.footprintW, building.footprintD) / 16);
  const add = (
    geometry: THREE.BufferGeometry,
    material: THREE.Material,
    name: string,
    x: number,
    y: number,
    z: number,
    rotation: [number, number, number] = [0, 0, 0],
  ) => {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.name = `${theme}-${building.id}-${name}`;
    mesh.position.set(x, y, z);
    mesh.rotation.set(...rotation);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    signature.add(mesh);
    geometries.push(geometry);
    return mesh;
  };
  const pillar = (x: number, z: number, height: number, material = wallMaterial) =>
    add(
      new THREE.CylinderGeometry(0.48 * scale, 0.7 * scale, height, 8),
      material,
      'signature-pillar',
      x,
      height / 2,
      z,
    );

  switch (theme) {
    case 'employment':
      pillar(-2.8 * scale, 0, 4.2 * scale);
      pillar(2.8 * scale, 0, 4.2 * scale);
      add(new THREE.BoxGeometry(7.2 * scale, 0.55 * scale, 0.9 * scale), roofMaterial, 'campus-lintel', 0, 4.1 * scale, 0);
      break;
    case 'agent-roster': {
      const orbit = add(
        new THREE.TorusGeometry(3.6 * scale, 0.13 * scale, 8, 28),
        accentMaterial,
        'constellation-orbit',
        0,
        1.4 * scale,
        0,
        [Math.PI / 2, 0, 0],
      );
      animatedSpinners.push(orbit);
      for (let node = 0; node < 4; node++) {
        const angle = (node / 4) * Math.PI * 2;
        add(
          new THREE.SphereGeometry(0.42 * scale, 12, 8),
          node % 2 === 0 ? wallMaterial : roofMaterial,
          `constellation-node-${node + 1}`,
          Math.cos(angle) * 3.6 * scale,
          1.4 * scale,
          Math.sin(angle) * 3.6 * scale,
        );
      }
      break;
    }
    case 'agent-skills':
      for (let station = 0; station < 3; station++) {
        const x = (station - 1) * 2.5 * scale;
        const height = (2.4 + station * 0.65) * scale;
        pillar(x, 0, height, station === 1 ? accentMaterial : wallMaterial);
        add(
          new THREE.OctahedronGeometry(0.65 * scale, 0),
          roofMaterial,
          `practice-beacon-${station + 1}`,
          x,
          height + 0.45 * scale,
          0,
        );
      }
      break;
    case 'modelhub':
      for (let crystal = 0; crystal < 3; crystal++) {
        const x = (crystal - 1) * 2.2 * scale;
        add(
          new THREE.OctahedronGeometry((1.1 + (crystal % 2) * 0.3) * scale, 0),
          crystal === 1 ? accentMaterial : roofMaterial,
          `tensor-crystal-${crystal + 1}`,
          x,
          1.3 * scale,
          0,
          [0, crystal * 0.45, 0.18 * crystal],
        );
      }
      break;
    case 'office':
      for (let level = 0; level < 3; level++) {
        const width = (7.5 - level * 1.6) * scale;
        add(
          new THREE.BoxGeometry(width, 0.55 * scale, width * 0.68),
          level === 2 ? accentMaterial : roofMaterial,
          `terraced-library-roof-${level + 1}`,
          0,
          level * 0.75 * scale,
          0,
        );
      }
      break;
    case 'ide':
      for (let block = 0; block < 3; block++) {
        const width = (2.5 + (block % 2) * 0.7) * scale;
        add(
          new THREE.BoxGeometry(width, 2.2 * scale, 2.2 * scale),
          block === 1 ? accentMaterial : roofMaterial,
          `compiler-block-${block + 1}`,
          (block - 1) * 1.65 * scale,
          (block % 2) * 1.3 * scale,
          0,
          [0, block * 0.22, 0],
        );
      }
      break;
    case 'foundry':
      for (const x of [-2.7, 2.7]) {
        pillar(x * scale, 0, 5.2 * scale, roofMaterial);
        add(
          new THREE.TorusGeometry(0.72 * scale, 0.14 * scale, 8, 16),
          accentMaterial,
          'furnace-stack-rim',
          x * scale,
          5.1 * scale,
          0,
          [Math.PI / 2, 0, 0],
        );
      }
      break;
    case 'marketplace':
      pillar(-3.2 * scale, 0, 3.2 * scale, roofMaterial);
      pillar(3.2 * scale, 0, 3.2 * scale, roofMaterial);
      add(
        new THREE.BoxGeometry(7.8 * scale, 2.3 * scale, 0.45 * scale),
        accentMaterial,
        'storefront-marquee',
        0,
        3.4 * scale,
        -0.5 * scale,
      );
      break;
    case 'vault': {
      const arch = add(
        new THREE.TorusGeometry(3.0 * scale, 0.26 * scale, 8, 28, Math.PI),
        roofMaterial,
        'archive-entry-arch',
        0,
        1.6 * scale,
        0,
        [0, 0, 0],
      );
      arch.scale.y = 1.25;
      add(
        new THREE.OctahedronGeometry(0.85 * scale, 0),
        accentMaterial,
        'archive-seal-emblem',
        0,
        1.8 * scale,
        0,
      );
      break;
    }
    case 'diagnostics': {
      for (let ring = 0; ring < 3; ring++) {
        const instrument = add(
          new THREE.TorusGeometry((2.3 + ring * 0.75) * scale, 0.12 * scale, 8, 28),
          ring % 2 === 0 ? accentMaterial : roofMaterial,
          `instrument-ring-${ring + 1}`,
          0,
          ring * 0.75 * scale,
          0,
          [Math.PI / 2 + ring * 0.38, ring * 0.28, 0],
        );
        animatedSpinners.push(instrument);
      }
      break;
    }
    case 'crm':
      for (let tower = 0; tower < 3; tower++) {
        const x = (tower - 1) * 2.8 * scale;
        const height = (2.8 + (tower === 1 ? 2 : 0)) * scale;
        add(
          new THREE.BoxGeometry(1.8 * scale, height, 1.8 * scale),
          tower === 1 ? accentMaterial : wallMaterial,
          `commerce-tower-${tower + 1}`,
          x,
          height / 2,
          0,
        );
      }
      break;
    case 'logistics':
      pillar(-3.3 * scale, 0, 4.4 * scale, roofMaterial);
      pillar(3.3 * scale, 0, 4.4 * scale, roofMaterial);
      add(
        new THREE.BoxGeometry(8.2 * scale, 0.65 * scale, 0.8 * scale),
        accentMaterial,
        'dispatch-gantry-beam',
        0,
        4.4 * scale,
        0,
      );
      break;
    case 'voice':
      pillar(-1.7 * scale, 0, 4.8 * scale, accentMaterial);
      pillar(1.7 * scale, 0, 4.8 * scale, accentMaterial);
      add(
        new THREE.BoxGeometry(4.0 * scale, 0.6 * scale, 0.65 * scale),
        roofMaterial,
        'acoustic-tuning-fork',
        0,
        4.6 * scale,
        0,
      );
      break;
    case 'vision': {
      const lens = add(
        new THREE.TorusGeometry(2.8 * scale, 0.28 * scale, 10, 32),
        accentMaterial,
        'optical-observatory-lens',
        0,
        1.5 * scale,
        0,
      );
      animatedSpinners.push(lens);
      add(
        new THREE.SphereGeometry(0.9 * scale, 16, 12),
        wallMaterial,
        'optical-focus-core',
        0,
        1.5 * scale,
        0,
      );
      break;
    }
    case 'continuum':
      pillar(0, 0, 4.8 * scale, roofMaterial);
      for (const side of [-1, 1]) {
        const branch = add(
          new THREE.CylinderGeometry(0.22 * scale, 0.42 * scale, 3.5 * scale, 7),
          accentMaterial,
          'lineage-branch',
          side * 1.1 * scale,
          4.1 * scale,
          0,
          [0, 0, -side * 0.55],
        );
        branch.castShadow = true;
      }
      break;
    case 'core': {
      add(
        new THREE.DodecahedronGeometry(1.5 * scale, 0),
        accentMaterial,
        'core-command-node',
        0,
        1.5 * scale,
        0,
      );
      const orbit = add(
        new THREE.TorusGeometry(3.2 * scale, 0.14 * scale, 8, 28),
        roofMaterial,
        'core-command-orbit',
        0,
        1.5 * scale,
        0,
        [Math.PI / 2, 0.4, 0],
      );
      animatedSpinners.push(orbit);
      break;
    }
  }

  parent.add(signature);
}

function createWorldGroundTexture(
  world: WorldDefinition,
  maxAniso: number,
  roadNodes: WorldRoadNode[],
): THREE.CanvasTexture {
  const size = 1024;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const half = world.navigationBounds.vistaRadius;

  const toPx = (v: number) => ((v + half) / (half * 2)) * size;
  const { visualIdentity } = world;

  ctx.fillStyle = `#${visualIdentity.terrainPrimary.toString(16).padStart(6, '0')}`;
  ctx.fillRect(0, 0, size, size);

  let noiseState = world.terrainConfig.elevationSeed >>> 0;
  for (let i = 0; i < 5200; i++) {
    noiseState = (noiseState * 1664525 + 1013904223) >>> 0;
    const px = (noiseState / 0x100000000) * size;
    noiseState = (noiseState * 1664525 + 1013904223) >>> 0;
    const py = (noiseState / 0x100000000) * size;
    const shade = i % 2 === 0 ? 255 : 0;
    ctx.fillStyle = `rgba(${shade}, ${shade}, ${shade}, 0.035)`;
    ctx.beginPath();
    ctx.arc(px, py, i % 5 === 0 ? 2 : 1, 0, Math.PI * 2);
    ctx.fill();
  }

  // Keep the central civic plaza clear for the application landmark.
  ctx.fillStyle = `#${visualIdentity.roadColor.toString(16).padStart(6, '0')}`;
  ctx.beginPath();
  ctx.arc(toPx(0), toPx(0), (22 / (half * 2)) * size, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = visualIdentity.accentHex;
  ctx.lineWidth = 3;
  ctx.stroke();

  const drawnEdges = new Set<string>();
  for (const node of roadNodes) {
    for (const neighborId of node.neighbors) {
      const edgeKey = [node.id, neighborId].sort((a, b) => a - b).join(':');
      if (drawnEdges.has(edgeKey)) continue;
      drawnEdges.add(edgeKey);
      const neighbor = roadNodes[neighborId];

      ctx.strokeStyle = `#${visualIdentity.roadColor.toString(16).padStart(6, '0')}`;
      ctx.lineWidth = 20;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(toPx(node.x), toPx(node.z));
      ctx.lineTo(toPx(neighbor.x), toPx(neighbor.z));
      ctx.stroke();

      ctx.strokeStyle = visualIdentity.accentHex;
      ctx.lineWidth = 2;
      ctx.setLineDash([12, 10]);
      ctx.beginPath();
      ctx.moveTo(toPx(node.x), toPx(node.z));
      ctx.lineTo(toPx(neighbor.x), toPx(neighbor.z));
      ctx.stroke();
      ctx.setLineDash([]);
    }
  }

  if (world.terrainConfig.hasWaterChannels && world.terrainConfig.mode !== 'atoll') {
    ctx.strokeStyle = `#${visualIdentity.waterColor.toString(16).padStart(6, '0')}`;
    ctx.lineWidth = 15;
    ctx.beginPath();
    for (let i = 0; i <= 144; i++) {
      const x = -108 + (216 * i) / 144;
      const px = toPx(x);
      const py = toPx(riverCenterZAt(world, x));
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();
  } else if (world.terrainConfig.hasWaterChannels) {
    ctx.strokeStyle = `#${visualIdentity.waterColor.toString(16).padStart(6, '0')}`;
    ctx.lineWidth = 19;
    ctx.beginPath();
    ctx.arc(toPx(0), toPx(0), (33.25 / (half * 2)) * size, 0, Math.PI * 2);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;
  return tex;
}

function buildTerrainMesh(
  world: WorldDefinition,
  groundTex: THREE.CanvasTexture,
): { mesh: THREE.Mesh; geo: THREE.BufferGeometry; mat: THREE.Material } {
  const span = world.navigationBounds.vistaRadius * 2;
  const segs = 76;
  const geo = new THREE.PlaneGeometry(span, span, segs, segs);
  geo.rotateX(-Math.PI / 2);

  const pos = geo.attributes.position;
  const colors = new Float32Array(pos.count * 3);
  const cBase = new THREE.Color(world.visualIdentity.terrainPrimary);
  const cMid = new THREE.Color(world.visualIdentity.terrainSecondary);
  const cPeak = new THREE.Color(world.visualIdentity.terrainPeak);
  const tmp = new THREE.Color();

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const z = pos.getZ(i);
    const h = terrainHeightAt(x, z, world.terrainConfig);
    pos.setY(i, h);

    if (h < 0.5) {
      tmp.setHex(0xffffff);
    } else if (h < 4.5) {
      tmp.copy(cBase).lerp(cMid, h / 4.5);
    } else {
      tmp.copy(cMid).lerp(cPeak, Math.min(1, (h - 4.5) / 6));
    }
    colors[i * 3] = tmp.r;
    colors[i * 3 + 1] = tmp.g;
    colors[i * 3 + 2] = tmp.b;
  }

  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  geo.computeVertexNormals();

  const mat = new THREE.MeshStandardMaterial({
    map: groundTex,
    vertexColors: true,
    roughness: 0.84,
    metalness: 0.08,
  });

  const mesh = new THREE.Mesh(geo, mat);
  mesh.receiveShadow = true;
  return { mesh, geo, mat };
}

export function createIndependentWorld(
  world: WorldDefinition,
  lightforms: SyntheticLightform[],
  maxAniso: number,
  isSoftwareGl: boolean,
): IndependentWorldHandle {
  const group = new THREE.Group();
  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];
  const textures: THREE.Texture[] = [];

  const clickableFacilityMeshes: THREE.Object3D[] = [];
  const clickableLightformMeshes: THREE.Object3D[] = [];
  const facilityLookup = new Map<THREE.Object3D, WorldFacilityHit>();
  const lightformLookup = new Map<THREE.Object3D, SyntheticLightform>();
  const settlementObstacles: ObstacleBox[] = [];

  const { visualIdentity } = world;

  // 1. Massive Sculpted World Terrain + Horizon Vista
  const worldRoadNodes = buildWorldRoadNetwork(world.navigationBounds.playableRadius);
  const groundTex = createWorldGroundTexture(world, maxAniso, worldRoadNodes);
  textures.push(groundTex);
  const { mesh: terrainMesh, geo: terrainGeo, mat: terrainMat } = buildTerrainMesh(world, groundTex);
  group.add(terrainMesh);
  geometries.push(terrainGeo);
  materials.push(terrainMat);

  // Water / Energy Moat Channel if biome uses waterways
  if (world.terrainConfig.hasWaterChannels) {
    const isAtoll = world.terrainConfig.mode === 'atoll';
    const waterGeo = isAtoll
      ? new THREE.RingGeometry(31, 35.5, 96)
      : buildRiverRibbonGeometry(world);
    const waterMat = new THREE.MeshBasicMaterial({
      color: visualIdentity.waterColor,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.72,
    });
    const waterRing = new THREE.Mesh(waterGeo, waterMat);
    if (isAtoll) {
      waterRing.rotation.x = -Math.PI / 2;
      waterRing.position.y = 0.08;
    }
    group.add(waterRing);
    geometries.push(waterGeo);
    materials.push(waterMat);

    const bridgeGeo = new THREE.BoxGeometry(10, 0.55, 7.2);
    const bridgeMat = new THREE.MeshStandardMaterial({
      color: visualIdentity.buildingWall,
      roughness: 0.5,
      metalness: 0.25,
    });
    if (isAtoll) {
      for (let b = 0; b < 4; b++) {
        const ang = (b * Math.PI) / 2;
        const br = new THREE.Mesh(bridgeGeo, bridgeMat);
        br.position.set(Math.cos(ang) * 33.2, 0.3, Math.sin(ang) * 33.2);
        br.rotation.y = -ang;
        group.add(br);
      }
    } else {
      for (const x of [-74, -44, 44, 74]) {
        const z = riverCenterZAt(world, x);
        const slope = riverCenterZAt(world, x + 0.5) - riverCenterZAt(world, x - 0.5);
        const bridge = new THREE.Mesh(bridgeGeo, bridgeMat);
        bridge.position.set(x, terrainHeightAt(x, z, world.terrainConfig) + 0.42, z);
        bridge.rotation.y = -Math.atan2(slope, 1);
        group.add(bridge);
      }
    }
    geometries.push(bridgeGeo);
    materials.push(bridgeMat);
  }

  // Playable Boundary Energy Pylons around r = playableRadius (visual frontier)
  const pylonGeo = new THREE.CylinderGeometry(0.35, 0.55, 8.5, 8);
  const pylonMat = new THREE.MeshStandardMaterial({
    color: 0x0f172a,
    emissive: visualIdentity.accentColor,
    emissiveIntensity: 0.55,
    roughness: 0.3,
    metalness: 0.7,
  });
  const pylonInst = new THREE.InstancedMesh(pylonGeo, pylonMat, 24);
  const dummy = new THREE.Object3D();
  for (let i = 0; i < 24; i++) {
    const ang = (i / 24) * Math.PI * 2;
    const px = Math.cos(ang) * (world.navigationBounds.playableRadius + 1.5);
    const pz = Math.sin(ang) * (world.navigationBounds.playableRadius + 1.5);
    const py = terrainHeightAt(px, pz, world.terrainConfig);
    dummy.position.set(px, py + 4.0, pz);
    dummy.updateMatrix();
    pylonInst.setMatrixAt(i, dummy.matrix);
  }
  pylonInst.instanceMatrix.needsUpdate = true;
  pylonInst.computeBoundingSphere();
  group.add(pylonInst);
  geometries.push(pylonGeo);
  materials.push(pylonMat);

  // 2. Shared Architectural PBR Materials
  const wallMat = new THREE.MeshStandardMaterial({
    color: visualIdentity.buildingWall,
    roughness: 0.52,
    metalness: 0.2,
  });
  const roofMat = new THREE.MeshStandardMaterial({
    color: visualIdentity.buildingRoof,
    roughness: 0.35,
    metalness: 0.55,
  });
  const darkMetalMat = new THREE.MeshStandardMaterial({
    color: 0x0f172a,
    roughness: 0.3,
    metalness: 0.8,
  });
  const glowMat = new THREE.MeshBasicMaterial({
    color: visualIdentity.accentColor,
  });
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: visualIdentity.accentColor,
    transparent: true,
    opacity: 0.32,
    roughness: 0.1,
    metalness: 0.1,
    depthWrite: false,
  });
  materials.push(wallMat, roofMat, darkMetalMat, glowMat, glassMat);

  const cloudTexture = createWorldCloudTexture();
  const cloudTint = new THREE.Color(0xf8fafc).lerp(
    new THREE.Color(visualIdentity.accentColor),
    0.12,
  );
  const cloudMaterial = new THREE.SpriteMaterial({
    map: cloudTexture,
    color: cloudTint,
    transparent: true,
    opacity: 0.78,
    depthWrite: false,
    fog: false,
  });
  const cloudDeck = new THREE.Group();
  cloudDeck.name = `${visualIdentity.theme}-upper-cloud-deck`;
  const tallestFacility = world.buildings.reduce(
    (height, building) => Math.max(height, building.height),
    0,
  );
  const cloudAltitude = Math.max(36, tallestFacility + 8);
  const cloudRingRadius = world.navigationBounds.playableRadius * 0.9;
  for (let bank = 0; bank < 8; bank++) {
    const angle =
      (bank / 8) * Math.PI * 2 + world.terrainConfig.elevationSeed * 0.11;
    const centerX = Math.cos(angle) * cloudRingRadius;
    const centerZ = Math.sin(angle) * cloudRingRadius;
    const tangentX = -Math.sin(angle);
    const tangentZ = Math.cos(angle);
    for (let puff = 0; puff < 3; puff++) {
      const offset = (puff - 1) * 13;
      const cloud = new THREE.Sprite(cloudMaterial);
      cloud.name = `${visualIdentity.theme}-high-cloud-${bank + 1}-${puff + 1}`;
      cloud.position.set(
        centerX + tangentX * offset,
        cloudAltitude + (puff === 1 ? 2 : 0),
        centerZ + tangentZ * offset,
      );
      cloud.scale.set(54 + ((bank + puff) % 3) * 4, 24 + (puff % 2) * 3, 1);
      cloudDeck.add(cloud);
    }
  }
  group.add(cloudDeck);
  textures.push(cloudTexture);
  materials.push(cloudMaterial);

  let settlementBodyGeo: THREE.BufferGeometry;
  let settlementRoofGeo: THREE.BufferGeometry | null = null;
  let settlementBodyHeight = 5;
  let settlementRoofHeight = 1.3;
  if (world.terrainConfig.mode === 'crystalline') {
    settlementBodyGeo = new THREE.OctahedronGeometry(3.3, 0);
    settlementBodyHeight = 6.6;
  } else if (world.terrainConfig.mode === 'atoll') {
    settlementBodyGeo = new THREE.CylinderGeometry(2.5, 2.9, 4.5, 8);
    settlementRoofGeo = new THREE.ConeGeometry(3.4, 2.5, 8);
    settlementBodyHeight = 4.5;
    settlementRoofHeight = 1.25;
  } else if (world.terrainConfig.mode === 'basin') {
    settlementBodyGeo = new THREE.CylinderGeometry(2.8, 3.2, 5, 6);
    settlementRoofGeo = new THREE.ConeGeometry(3.8, 2.8, 6);
    settlementRoofHeight = 1.4;
  } else if (world.terrainConfig.mode === 'grid-plaza') {
    settlementBodyGeo = new THREE.BoxGeometry(5.2, 6.2, 5.2);
    settlementRoofGeo = new THREE.BoxGeometry(5.8, 1, 5.8);
    settlementBodyHeight = 6.2;
    settlementRoofHeight = 0.5;
  } else {
    settlementBodyGeo = new THREE.BoxGeometry(5, 5, 5);
    settlementRoofGeo = new THREE.ConeGeometry(3.8, 2.6, 4);
  }

  const settlementCount = 32;
  const settlementBodies = new THREE.InstancedMesh(
    settlementBodyGeo,
    wallMat,
    settlementCount,
  );
  const settlementRoofs = settlementRoofGeo
    ? new THREE.InstancedMesh(settlementRoofGeo, roofMat, settlementCount)
    : null;
  const settlementTransform = new THREE.Object3D();
  let settlementIndex = 0;
  for (let district = 0; district < 8; district++) {
    const angle =
      (district / 8) * Math.PI * 2 + world.terrainConfig.elevationSeed * 0.19;
    const radialX = Math.cos(angle);
    const radialZ = Math.sin(angle);
    const tangentX = -radialZ;
    const tangentZ = radialX;
    for (const radialOffset of [-5, 5]) {
      for (const tangentOffset of [-6, 6]) {
        const x = radialX * (90 + radialOffset) + tangentX * tangentOffset;
        const z = radialZ * (90 + radialOffset) + tangentZ * tangentOffset;
        const groundY = terrainHeightAt(x, z, world.terrainConfig);
        const bodyScale = 0.82 + ((district + settlementIndex) % 4) * 0.12;
        settlementTransform.position.set(
          x,
          groundY + settlementBodyHeight * bodyScale * 0.5,
          z,
        );
        settlementTransform.rotation.set(0, angle + tangentOffset * 0.02, 0);
        settlementTransform.scale.set(1, bodyScale, 1);
        settlementTransform.updateMatrix();
        settlementBodies.setMatrixAt(settlementIndex, settlementTransform.matrix);

        if (settlementRoofs && settlementRoofGeo) {
          settlementTransform.position.y =
            groundY + settlementBodyHeight * bodyScale + settlementRoofHeight;
          settlementTransform.scale.set(1, 1, 1);
          settlementTransform.updateMatrix();
          settlementRoofs.setMatrixAt(settlementIndex, settlementTransform.matrix);
        }

        settlementObstacles.push({
          id: `${world.worldId}-town-${settlementIndex}`,
          minX: x - 3.4,
          maxX: x + 3.4,
          minZ: z - 3.4,
          maxZ: z + 3.4,
        });
        settlementIndex++;
      }
    }
  }
  settlementBodies.instanceMatrix.needsUpdate = true;
  settlementBodies.castShadow = !isSoftwareGl;
  settlementBodies.receiveShadow = true;
  group.add(settlementBodies);
  if (settlementRoofs) {
    settlementRoofs.instanceMatrix.needsUpdate = true;
    settlementRoofs.castShadow = !isSoftwareGl;
    group.add(settlementRoofs);
  }
  geometries.push(settlementBodyGeo);
  if (settlementRoofGeo) geometries.push(settlementRoofGeo);

  // Load authentic Master Tablet app icon texture for the Holographic Tablet Kiosk
  const tabletIconTex = new THREE.TextureLoader().load(world.authenticLogoPath);
  tabletIconTex.colorSpace = THREE.SRGBColorSpace;
  textures.push(tabletIconTex);
  const tabletScreenMat = new THREE.MeshBasicMaterial({ map: tabletIconTex });
  materials.push(tabletScreenMat);

  const animatedSpinners: THREE.Object3D[] = [];
  const animatedLandmarks: THREE.Group[] = [];

  // 3. Build Purpose-Built Distinct Facilities & Walk-In Interiors
  for (const b of world.buildings) {
    const bg = new THREE.Group();
    bg.position.set(b.x, 0, b.z);

    if (b.shape === 'application-core') {
      const landmark = createApplicationLandmark(
        visualIdentity.theme,
        visualIdentity.buildingRoof,
        visualIdentity.accentColor,
      );
      bg.add(landmark);
      animatedLandmarks.push(landmark);

      const signTex = createSignTexture(b.name, b.operationLabel, visualIdentity.accentHex);
      textures.push(signTex);
      const signMat = new THREE.SpriteMaterial({ map: signTex, transparent: true, depthWrite: false });
      materials.push(signMat);
      const sign = new THREE.Sprite(signMat);
      sign.position.set(0, b.height + 4.2, 0);
      sign.scale.set(18, 3.6, 1);
      bg.add(sign);

      const hitGeo = new THREE.CylinderGeometry(
        Math.max(b.footprintW, b.footprintD) * 0.48,
        Math.max(b.footprintW, b.footprintD) * 0.48,
        b.height + 2,
        24,
      );
      const hitMat = new THREE.MeshBasicMaterial({ visible: false });
      const hitMesh = new THREE.Mesh(hitGeo, hitMat);
      hitMesh.position.y = b.height * 0.5;
      hitMesh.layers.enable(1);
      bg.add(hitMesh);
      geometries.push(hitGeo);
      materials.push(hitMat);
      clickableFacilityMeshes.push(hitMesh);
      facilityLookup.set(hitMesh, { world, building: b });
      group.add(bg);
      continue;
    }

    if (b.shape === 'tablet-kiosk') {
      // Virtual Master Tablet Explainer Kiosk right in the arrival plaza
      const plinth = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 3.6, 0.5, 16), darkMetalMat);
      plinth.position.y = 0.25;
      bg.add(plinth);

      // Slanted Holographic Master Tablet Frame
      const tabletFrame = new THREE.Mesh(new THREE.BoxGeometry(4.4, 3.0, 0.28), darkMetalMat);
      tabletFrame.position.set(0, 3.2, 0);
      tabletFrame.rotation.x = -0.2;
      bg.add(tabletFrame);

      const screenPlane = new THREE.Mesh(new THREE.PlaneGeometry(2.3, 2.3), tabletScreenMat);
      screenPlane.position.set(0, 3.2, 0.16);
      screenPlane.rotation.x = -0.2;
      bg.add(screenPlane);

      const halo = new THREE.Mesh(new THREE.TorusGeometry(2.7, 0.08, 8, 28), glowMat);
      halo.position.set(0, 3.2, 0);
      bg.add(halo);
      animatedSpinners.push(halo);
    } else if (b.shape === 'pavilion' || b.shape === 'atrium') {
      // Walk-In Colonnaded Pavilion / Atrium with Open Floor & Interior Holographic Desks
      const floor = new THREE.Mesh(
        new THREE.BoxGeometry(b.footprintW, 0.35, b.footprintD),
        darkMetalMat,
      );
      floor.position.y = 0.175;
      bg.add(floor);

      const colGeo = new THREE.CylinderGeometry(0.42, 0.48, b.height * 0.68, 12);
      const halfW = b.footprintW * 0.44;
      const halfD = b.footprintD * 0.44;
      for (const [cx, cz] of [
        [-halfW, -halfD],
        [halfW, -halfD],
        [-halfW, halfD],
        [halfW, halfD],
        [0, -halfD],
      ]) {
        const col = new THREE.Mesh(colGeo, wallMat);
        col.position.set(cx, b.height * 0.34, cz);
        col.castShadow = !isSoftwareGl;
        bg.add(col);
      }
      geometries.push(colGeo);

      const canopy = new THREE.Mesh(
        new THREE.BoxGeometry(b.footprintW + 1.4, 0.75, b.footprintD + 1.4),
        roofMat,
      );
      canopy.position.y = b.height * 0.69;
      bg.add(canopy);

      const glassRoof = new THREE.Mesh(
        new THREE.ConeGeometry(Math.min(b.footprintW, b.footprintD) * 0.5, b.height * 0.3, 6),
        glassMat,
      );
      glassRoof.position.y = b.height * 0.88;
      bg.add(glassRoof);

      // Interior interactive display tables / product pedestals
      const deskCount = world.visualIdentity.theme === 'marketplace' ? 4 : 2;
      for (let d = 0; d < deskCount; d++) {
        const dx = (d - (deskCount - 1) / 2) * 4.2;
        const ped = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.9, 1.3, 12), darkMetalMat);
        ped.position.set(dx, 0.85, 0);
        bg.add(ped);
        const orb = new THREE.Mesh(new THREE.OctahedronGeometry(0.55, 0), glowMat);
        orb.position.set(dx, 2.15, 0);
        bg.add(orb);
        animatedSpinners.push(orb);
      }

      if (world.visualIdentity.theme === 'marketplace') {
        const logoTexture = new THREE.TextureLoader().load('./assets/leeway-watch-win-sale-creator.webp');
        logoTexture.colorSpace = THREE.SRGBColorSpace;
        const logoMaterial = new THREE.SpriteMaterial({
          map: logoTexture,
          transparent: true,
          depthWrite: false,
        });
        const logo = new THREE.Sprite(logoMaterial);
        logo.name = 'Watch-Win-Sale Central Creator Emblem';
        logo.position.set(0, 4.8, 0);
        logo.scale.set(5.2, 5.2, 1);
        bg.add(logo);
      }
    } else if (b.shape === 'reactor') {
      const base = new THREE.Mesh(new THREE.CylinderGeometry(b.footprintW * 0.48, b.footprintW * 0.54, 2.2, 16), darkMetalMat);
      base.position.y = 1.1;
      bg.add(base);

      const core = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 3.2, b.height * 0.78, 12), wallMat);
      core.position.y = b.height * 0.42;
      core.castShadow = !isSoftwareGl;
      bg.add(core);

      for (let r = 0; r < 3; r++) {
        const ring = new THREE.Mesh(new THREE.TorusGeometry(4.6 + r * 0.8, 0.25, 10, 28), glowMat);
        ring.position.y = 5.5 + r * 4.2;
        ring.rotation.x = Math.PI / 2.2 + r * 0.35;
        bg.add(ring);
        animatedSpinners.push(ring);
      }
    } else if (b.shape === 'studio' || b.shape === 'hangar') {
      const floor = new THREE.Mesh(new THREE.BoxGeometry(b.footprintW, 0.3, b.footprintD), darkMetalMat);
      floor.position.y = 0.15;
      bg.add(floor);

      // Open front/back arched hangar ribs so players can walk inside
      const ribGeo = new THREE.TorusGeometry(b.footprintW * 0.48, 0.48, 8, 20, Math.PI);
      for (let z = -b.footprintD * 0.38; z <= b.footprintD * 0.38; z += b.footprintD * 0.25) {
        const rib = new THREE.Mesh(ribGeo, roofMat);
        rib.position.set(0, 0.3, z);
        bg.add(rib);
      }
      geometries.push(ribGeo);

      const screen = new THREE.Mesh(new THREE.BoxGeometry(b.footprintW * 0.6, 4.5, 0.3), glowMat);
      screen.position.set(0, 4.0, -b.footprintD * 0.42);
      bg.add(screen);
    } else if (b.shape === 'amphitheater') {
      for (let step = 0; step < 4; step++) {
        const r = b.footprintW * (0.5 - step * 0.09);
        const tier = new THREE.Mesh(new THREE.CylinderGeometry(r, r + 0.4, 1.4, 24), step % 2 === 0 ? wallMat : roofMat);
        tier.position.y = 0.7 + step * 1.4;
        bg.add(tier);
      }
      const beacon = new THREE.Mesh(new THREE.OctahedronGeometry(1.4, 0), glowMat);
      beacon.position.y = 7.8;
      bg.add(beacon);
      animatedSpinners.push(beacon);
    } else if (b.shape === 'monolith') {
      const mono = new THREE.Mesh(new THREE.BoxGeometry(b.footprintW * 0.55, b.height, b.footprintD * 0.55), darkMetalMat);
      mono.position.y = b.height * 0.5;
      mono.castShadow = !isSoftwareGl;
      bg.add(mono);

      const band = new THREE.Mesh(new THREE.BoxGeometry(b.footprintW * 0.58, 0.9, b.footprintD * 0.58), glowMat);
      band.position.y = b.height * 0.72;
      bg.add(band);
    } else {
      // citadel / exchange
      const podium = new THREE.Mesh(new THREE.BoxGeometry(b.footprintW, 2.0, b.footprintD), darkMetalMat);
      podium.position.y = 1.0;
      bg.add(podium);

      const tower = new THREE.Mesh(new THREE.CylinderGeometry(b.footprintW * 0.32, b.footprintW * 0.44, b.height - 4, 8), wallMat);
      tower.position.y = 2 + (b.height - 4) * 0.5;
      tower.castShadow = !isSoftwareGl;
      bg.add(tower);

      const crown = new THREE.Mesh(new THREE.ConeGeometry(b.footprintW * 0.38, 4.2, 8), roofMat);
      crown.position.y = b.height;
      bg.add(crown);

      const tip = new THREE.Mesh(new THREE.OctahedronGeometry(1.1, 0), glowMat);
      tip.position.y = b.height + 2.8;
      bg.add(tip);
      animatedSpinners.push(tip);
    }

    if (b.shape !== 'tablet-kiosk') {
      addWorldArchitectureSignature(
        bg,
        visualIdentity.theme,
        b,
        wallMat,
        roofMat,
        glowMat,
        geometries,
        animatedSpinners,
      );
    }

    // Floating Facility Nameplate
    const signTex = createSignTexture(b.name, b.operationLabel, visualIdentity.accentHex);
    textures.push(signTex);
    const signMat = new THREE.SpriteMaterial({ map: signTex, transparent: true, depthWrite: false });
    materials.push(signMat);
    const sprite = new THREE.Sprite(signMat);
    sprite.position.set(0, b.height + 3.8, 0);
    sprite.scale.set(13.5, 3.4, 1);
    bg.add(sprite);

    // Layer-1 Clickable Hit Volume for this Facility
    const hitGeo = new THREE.BoxGeometry(b.footprintW + 1.5, Math.max(6, b.height), b.footprintD + 1.5);
    const hitMat = new THREE.MeshBasicMaterial({ visible: false });
    const hitMesh = new THREE.Mesh(hitGeo, hitMat);
    hitMesh.position.y = Math.max(3, b.height * 0.5);
    hitMesh.layers.enable(1);
    bg.add(hitMesh);
    geometries.push(hitGeo);
    materials.push(hitMat);

    clickableFacilityMeshes.push(hitMesh);
    facilityLookup.set(hitMesh, { world, building: b });

    group.add(bg);
  }

  // 4. Clean open horizon without inter-world colored arch lines

  // 5. Moving folder and file markers follow the existing world road network.
  const pickWorldNextNode = (current: number, avoid: number): number => {
    const nbrs = worldRoadNodes[current].neighbors;
    const filtered = nbrs.filter((n) => n !== avoid);
    const pool = filtered.length > 0 ? filtered : nbrs;
    return pool[Math.floor(Math.random() * pool.length)];
  };

  interface WorldMovingAsset {
    mesh: THREE.Group;
    prevNode: number;
    fromNode: number;
    toNode: number;
    t: number;
    worldSpeed: number;
  }
  const movingFileAssets: WorldMovingAsset[] = [];
  for (let i = 0; i < 4; i++) {
    const startNode = worldRoadNodes[(i * 7 + 4) % worldRoadNodes.length].id;
    const nextNode = pickWorldNextNode(startNode, -1);
    const folder = createMovingFileAsset('large', visualIdentity.buildingRoof, visualIdentity.accentColor, 3.2);
    group.add(folder);
    movingFileAssets.push({
      mesh: folder,
      prevNode: startNode,
      fromNode: startNode,
      toNode: nextNode,
      t: (i * 0.24) % 1,
      worldSpeed: 8.5 + (i % 2) * 1.4,
    });
  }
  for (let i = 0; i < 6; i++) {
    const startNode = worldRoadNodes[(i * 5 + 2) % worldRoadNodes.length].id;
    const nextNode = pickWorldNextNode(startNode, -1);
    const file = createMovingFileAsset(
      'small',
      visualIdentity.accentColor,
      0xfef08a,
      2.8,
      i % 2 === 0 ? 'pdf' : 'image',
    );
    group.add(file);
    movingFileAssets.push({
      mesh: file,
      prevNode: startNode,
      fromNode: startNode,
      toNode: nextNode,
      t: (i * 0.17) % 1,
      worldSpeed: 12.0 + (i % 3) * 1.6,
    });
  }

  interface WorldDataCarrierRoute {
    mesh: THREE.Group;
    fromNode: number;
    toNode: number;
    previousNode: number;
    t: number;
    speed: number;
  }
  const dataCarriers: WorldDataCarrierRoute[] = [];
  for (let i = 0; i < 4; i++) {
    const startNode = worldRoadNodes[(i * 8 + 1) % worldRoadNodes.length];
    const toNode = pickWorldNextNode(startNode.id, -1);
    const carrier = createMovingFileAsset(
      'small',
      [visualIdentity.buildingRoof, visualIdentity.accentColor, visualIdentity.conduitColor, 0xf8fafc][i],
      0xfef08a,
      2.8,
      i % 2 === 0 ? 'pdf' : 'image',
    );
    carrier.name = `Digital ${i % 2 === 0 ? 'PDF' : 'image'} data carrier ${i + 1}`;
    carrier.position.set(
      startNode.x,
      terrainHeightAt(startNode.x, startNode.z, world.terrainConfig),
      startNode.z,
    );
    group.add(carrier);
    dataCarriers.push({
      mesh: carrier,
      fromNode: startNode.id,
      toNode,
      previousNode: -1,
      t: i * 0.23,
      speed: 10 + i * 1.2,
    });
  }

  // 6. Clickable Synthetic Lightform previews inside this world.
  const localLightforms = lightforms.filter((lf) => lf.currentWorldId === world.worldId);
  const renderedLightforms = localLightforms.length > 0 ? localLightforms : [lightforms[0]].filter(Boolean);
  const animatedEntities: AnimatedLightformEntity[] = [];

  const kioskBuilding = world.buildings.find((b) => b.shape === 'tablet-kiosk');
  const dispatchAnchorX = kioskBuilding ? kioskBuilding.x : 0;
  const dispatchAnchorZ = kioskBuilding ? kioskBuilding.z : 18;

  const worldDutyStations = world.buildings
    .filter((b) => b.shape !== 'tablet-kiosk')
    .map((b) => {
      const offsetZ = Math.max(5.5, b.footprintD * 0.56);
      return {
        x: b.x,
        z: b.z + (b.z > 0 ? -offsetZ : offsetZ),
        label: b.operationLabel,
      };
    });
  if (worldDutyStations.length === 0) {
    worldDutyStations.push({ x: 0, z: -6, label: 'Execute World Task' });
  }

  renderedLightforms.forEach((lf, idx) => {
    const {
      group: entGroup,
      hitProxy,
      core,
      rings,
      particles,
      isAgentLee,
      dynamicMaterials,
      workHalo,
    } = createSyntheticLightformGroup(lf, 2.35);

    const dutyStations = worldDutyStations.map(
      (_, sIdx) => worldDutyStations[(idx + sIdx) % worldDutyStations.length],
    );
    const startStation = dutyStations[0];
    const ang = idx * 1.85 + 0.5;
    const lx = isAgentLee
      ? dispatchAnchorX + 6.4
      : idx === 0 && lf.worldCoords
        ? lf.worldCoords[0]
        : startStation.x + Math.cos(ang) * 2.5;
    const lz = isAgentLee
      ? dispatchAnchorZ
      : idx === 0 && lf.worldCoords
        ? lf.worldCoords[1]
        : startStation.z + Math.sin(ang) * 2.5;
    const groundY = terrainHeightAt(lx, lz, world.terrainConfig);
    entGroup.position.set(lx, groundY + 0.2, lz);

    const isIllustrativeRoster = ['agent-roster', 'agent-skills'].includes(
      world.visualIdentity.theme,
    );
    const nameTex = createSignTexture(
      isIllustrativeRoster ? `Sample Synthetic Agent ${idx + 1}` : lf.designation,
      isIllustrativeRoster
        ? 'ILLUSTRATIVE · NOT LIVE DATA'
        : `${lf.lightformId} · CLICK TO INSPECT`,
      lf.visualDna.primaryColor,
    );
    textures.push(nameTex);
    const nameMat = new THREE.SpriteMaterial({ map: nameTex, transparent: true, depthWrite: false });
    materials.push(nameMat);
    const label = new THREE.Sprite(nameMat);
    label.position.set(0, 4.1, 0);
    label.scale.set(8.4, 2.1, 1);
    entGroup.add(label);

    group.add(entGroup);
    clickableLightformMeshes.push(hitProxy);
    lightformLookup.set(hitProxy, lf);
    animatedEntities.push({
      lightform: lf,
      group: entGroup,
      core,
      rings,
      particles,
      isAgentLee,
      dynamicMaterials,
      workHalo,
      baseY: groundY + 0.2,
      phase: idx * 1.4,
      harmonicSpeed: 1.6,
      workState: isAgentLee ? 'patrol-cpu' : 'working-transit',
      dutyIndex: 0,
      stateTimer: 3.5 + (idx % 3) * 1.4,
      targetX: startStation.x,
      targetZ: startStation.z,
      dutyStations,
    });
  });

  const obstacles = [...buildObstacleBoxes(world.buildings), ...settlementObstacles];

  return {
    group,
    obstacles,
    clickableFacilityMeshes,
    clickableLightformMeshes,
    resolveFacility(obj: THREE.Object3D): WorldFacilityHit | null {
      return facilityLookup.get(obj) ?? null;
    },
    resolveLightform(obj: THREE.Object3D): SyntheticLightform | null {
      return lightformLookup.get(obj) ?? null;
    },
    update(delta: number, elapsed: number) {
      for (const s of animatedSpinners) {
        s.rotation.y += delta * 1.25;
      }
      for (const landmark of animatedLandmarks) {
        landmark.rotation.y += delta * 0.12;
      }

      // 1. File and folder carriers travel between digital transit intersections.
      for (const v of movingFileAssets) {
        const a = worldRoadNodes[v.fromNode];
        const b = worldRoadNodes[v.toNode];
        const segLen = Math.max(1, Math.hypot(b.x - a.x, b.z - a.z));

        v.t += (delta * v.worldSpeed) / segLen;
        if (v.t >= 1) {
          v.t -= 1;
          const prev = v.fromNode;
          v.fromNode = v.toNode;
          v.prevNode = prev;
          v.toNode = pickWorldNextNode(v.fromNode, v.prevNode);
        }

        const na = worldRoadNodes[v.fromNode];
        const nb = worldRoadNodes[v.toNode];
        const vx = na.x + (nb.x - na.x) * v.t;
        const vz = na.z + (nb.z - na.z) * v.t;
        const yaw = Math.atan2(nb.x - na.x, nb.z - na.z);
        const vy = terrainHeightAt(vx, vz, world.terrainConfig) + 0.16;
        v.mesh.position.set(vx, vy, vz);
        v.mesh.rotation.y = yaw;
      }

      for (const carrier of dataCarriers) {
        const from = worldRoadNodes[carrier.fromNode];
        const to = worldRoadNodes[carrier.toNode];
        const distance = Math.max(1, Math.hypot(to.x - from.x, to.z - from.z));
        carrier.t += (delta * carrier.speed) / distance;
        if (carrier.t >= 1) {
          carrier.t -= 1;
          carrier.previousNode = carrier.fromNode;
          carrier.fromNode = carrier.toNode;
          carrier.toNode = pickWorldNextNode(carrier.fromNode, carrier.previousNode);
        }

        const a = worldRoadNodes[carrier.fromNode];
        const b = worldRoadNodes[carrier.toNode];
        const x = a.x + (b.x - a.x) * carrier.t;
        const z = a.z + (b.z - a.z) * carrier.t;
        carrier.mesh.position.set(x, terrainHeightAt(x, z, world.terrainConfig), z);
        carrier.mesh.rotation.y = Math.atan2(b.x - a.x, b.z - a.z);
      }

      // 2. Agent Lee Color-Shifting Sphere Patrol + Worker Lightform Duty <-> Task Dispatch Cycle
      let leeX = dispatchAnchorX;
      let leeZ = dispatchAnchorZ;
      const leeEntity = animatedEntities.find((e) => e.isAgentLee);
      if (leeEntity) {
        const leeAngle = elapsed * 0.48;
        leeX = dispatchAnchorX + Math.cos(leeAngle) * 6.4;
        leeZ = dispatchAnchorZ + Math.sin(leeAngle) * 6.4;
        const leeGroundY = terrainHeightAt(leeX, leeZ, world.terrainConfig);
        leeEntity.group.position.set(
          leeX,
          leeGroundY + 0.2 + Math.sin(elapsed * 2.4) * 0.18,
          leeZ,
        );
        leeEntity.group.rotation.y = Math.atan2(-Math.sin(leeAngle), Math.cos(leeAngle));
        leeEntity.core.rotation.y += delta * 1.1;
        leeEntity.rings.forEach((ring, ri) => {
          ring.rotation.z += delta * (1.6 + ri * 0.5) * (ri % 2 === 0 ? 1 : -1);
        });
        if (leeEntity.particles) leeEntity.particles.rotation.y -= delta * 0.9;

        if (leeEntity.dynamicMaterials) {
          const hue = (elapsed * 0.16) % 1;
          leeEntity.dynamicMaterials.coreMat.color.setHSL(hue, 0.85, 0.58);
          leeEntity.dynamicMaterials.coreMat.emissive.setHSL(hue, 0.92, 0.5);
          leeEntity.dynamicMaterials.ringMat.color.setHSL((hue + 0.14) % 1, 0.9, 0.68);
          leeEntity.dynamicMaterials.padMat.color.setHSL(hue, 0.9, 0.56);
        }
      }

      let workerIdx = 0;
      for (const ent of animatedEntities) {
        if (ent.isAgentLee) continue;
        workerIdx++;

        const station = ent.dutyStations[ent.dutyIndex % ent.dutyStations.length];
        if (ent.workState === 'working-transit') {
          const dx = station.x - ent.group.position.x;
          const dz = station.z - ent.group.position.z;
          const dist = Math.hypot(dx, dz);
          if (dist < 0.75) {
            ent.workState = 'performing-work';
            ent.stateTimer = 4.6 + (workerIdx % 3) * 1.1;
          } else {
            const step = Math.min(dist, 6.8 * delta);
            ent.group.position.x += (dx / dist) * step;
            ent.group.position.z += (dz / dist) * step;
            ent.group.rotation.y = Math.atan2(dx, dz);
          }
          if (ent.workHalo) {
            (ent.workHalo.material as THREE.MeshBasicMaterial).opacity = 0.0;
          }
        } else if (ent.workState === 'performing-work') {
          ent.stateTimer -= delta;
          ent.group.rotation.y += delta * 1.5;
          if (ent.workHalo) {
            const mat = ent.workHalo.material as THREE.MeshBasicMaterial;
            mat.color.setHex(0x22d3ee);
            mat.opacity = 0.45 + Math.sin(elapsed * 7.5 + ent.phase) * 0.3;
            const pulseScale = 1.0 + Math.sin(elapsed * 5.0 + ent.phase) * 0.22;
            ent.workHalo.scale.set(pulseScale, pulseScale, 1);
          }
          if (ent.stateTimer <= 0) {
            ent.workState = 'returning-to-lee';
          }
        } else if (ent.workState === 'returning-to-lee') {
          const slotAngle = ((workerIdx % 6) / 6) * Math.PI * 2 + 0.3;
          const meetX = leeX + Math.cos(slotAngle) * 4.2;
          const meetZ = leeZ + Math.sin(slotAngle) * 4.2;
          const dx = meetX - ent.group.position.x;
          const dz = meetZ - ent.group.position.z;
          const dist = Math.hypot(dx, dz);
          if (dist < 1.1) {
            ent.workState = 'receiving-task';
            ent.stateTimer = 1.9;
          } else {
            const step = Math.min(dist, 7.2 * delta);
            ent.group.position.x += (dx / dist) * step;
            ent.group.position.z += (dz / dist) * step;
            ent.group.rotation.y = Math.atan2(dx, dz);
          }
          if (ent.workHalo) {
            (ent.workHalo.material as THREE.MeshBasicMaterial).opacity = 0.0;
          }
        } else if (ent.workState === 'receiving-task') {
          ent.stateTimer -= delta;
          ent.group.rotation.y = Math.atan2(
            leeX - ent.group.position.x,
            leeZ - ent.group.position.z,
          );
          if (ent.workHalo) {
            const mat = ent.workHalo.material as THREE.MeshBasicMaterial;
            mat.color.setHex(0xfef08a);
            mat.opacity = 0.65 + Math.sin(elapsed * 9.0) * 0.25;
            ent.workHalo.scale.set(1.15, 1.15, 1);
          }
          if (ent.stateTimer <= 0) {
            ent.dutyIndex = (ent.dutyIndex + 1) % ent.dutyStations.length;
            ent.workState = 'working-transit';
          }
        }

        const speedMult = ent.workState === 'performing-work' ? 2.4 : 1.0;
        const groundY = terrainHeightAt(
          ent.group.position.x,
          ent.group.position.z,
          world.terrainConfig,
        );
        ent.group.position.y =
          groundY + 0.22 + Math.sin(elapsed * ent.harmonicSpeed * speedMult + ent.phase) * 0.16;
        ent.core.rotation.y += delta * 1.5 * speedMult;
        ent.rings.forEach((ring, ri) => {
          ring.rotation.z += delta * (1.8 + ri * 0.7) * speedMult * (ri % 2 === 0 ? 1 : -1);
        });
        if (ent.particles) ent.particles.rotation.y -= delta * 0.9 * speedMult;
      }
    },
    dispose() {
      for (const t of textures) t.dispose();
      for (const g of geometries) g.dispose();
      for (const m of materials) m.dispose();
      for (const asset of movingFileAssets) disposeGroupResources(asset.mesh);
      for (const landmark of animatedLandmarks) disposeGroupResources(landmark);
      for (const ent of animatedEntities) disposeGroupResources(ent.group);
      for (const carrier of dataCarriers) disposeGroupResources(carrier.mesh);
    },
  };
}
