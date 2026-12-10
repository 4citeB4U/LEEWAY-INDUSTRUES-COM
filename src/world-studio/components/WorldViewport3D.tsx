import React, {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
} from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { TransformControls } from 'three/addons/controls/TransformControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  CatalogAssetSpec,
  PlacedObjectRecord,
  TransformMode,
  WorldEnvironmentPreset,
} from '../engine/types';
import {
  applyMaterialOverride,
  createAssetGroup,
  disposeObjectTree,
} from '../engine/assetFactory';
import { textureLibrary } from '../engine/textures';
import { loadImportedGlbGroup } from '../engine/glbPipeline';
import { ORBITAL_SPHERE_WORLDS, SOVEREIGN_WORLD_RING } from '../engine/worldStore';
import {
  AutonomousActorInspection,
  AutonomousEcosystemEngine,
  isPointClearOfPlannedRoads,
} from '../engine/autonomousEcosystem';

export type CameraPresetName = 'overview' | 'cpu' | 'agent_lee' | 'isometric' | 'walk' | 'selected';

const _bbCamQuat = new THREE.Quaternion();
const _bbParentQuat = new THREE.Quaternion();

export interface WorldViewportHandle {
  focusCameraPreset: (preset: CameraPresetName) => void;
  frameActor: (actorId: string, shot?: 'full_body' | 'medium' | 'close_up' | 'over_shoulder') => boolean;
  applyCinematicKeyframe: (keyframe: {
    position: [number, number, number];
    target: [number, number, number];
    fieldOfView: number;
  }) => void;
  getObject3D: (instanceId: string) => THREE.Object3D | null;
  captureScreenshot: () => string | null;
}

interface WorldViewport3DProps {
  worldId: string;
  environment: WorldEnvironmentPreset;
  cameraInitialPos: [number, number, number];
  cameraInitialTarget: [number, number, number];
  objects: PlacedObjectRecord[];
  catalogMap: Map<string, CatalogAssetSpec>;
  selectedInstanceId: string | null;
  placementSpec: CatalogAssetSpec | null;
  placementVariantId?: string;
  transformMode: TransformMode;
  groundSnap: boolean;
  previewMode: boolean;
  showPortalLabels?: boolean;
  isHubWorld?: boolean;
  descentProgress?: number; // 0 = high deep space, 1 = arrived at motherboard
  dayNightAutoOrbit?: boolean;
  dayNightSpeed?: number;
  manualTimeOfDay?: number | null; // 0..1 (0 = dawn, 0.25 = noon, 0.5 = dusk, 0.75 = midnight)
  showFarOffGalaxies?: boolean;
  onTimeOfDayPhase?: (phase: 'dawn' | 'day' | 'dusk' | 'night', timeOfDay: number) => void;
  onSelectInstance: (instanceId: string | null) => void;
  onSelectAutonomousActor?: (actor: AutonomousActorInspection) => void;
  onEnterWorld?: (targetWorldId: string) => void;
  onTransformCommit: (
    instanceId: string,
    position: [number, number, number],
    rotation: [number, number, number],
    scale: [number, number, number]
  ) => void;
  onPlaceAtPoint: (position: [number, number, number]) => void;
  onDoubleClickInstance: (record: PlacedObjectRecord) => void;
}

const _vec3 = new THREE.Vector3();
const _hitPoint = new THREE.Vector3();
const _forward = new THREE.Vector3();
const _right = new THREE.Vector3();
const _moveDelta = new THREE.Vector3();
const _groundPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);

const SALES_ADS = [
  { title: 'LEEWAY GPU', detail: 'POWER YOUR WORLD', color: '#48d8ff' },
  { title: 'WATCH · WIN · SALE', detail: 'LIVE DEALS THIS WAY', color: '#ffc857' },
  { title: 'ADVERTISE HERE', detail: 'REACH EVERY LEEWAY WORLD', color: '#f472d0' },
  { title: 'EXPLORE WORLDS', detail: 'YOUR NEXT WORLD AWAITS', color: '#4be5bb' },
  { title: 'BUILD YOUR WORLD', detail: 'CREATOR TOOLS ON YOUR TABLET', color: '#a78bfa' },
] as const;
const SALES_AD_BUILDING_IDS = [
  'mb-ne-office',
  'mb-nw-sky',
  'mb-sw-pavilion',
  'mb-ne-midrise',
  'mb-se-office',
];
let cachedSalesAdTextures: THREE.CanvasTexture[] | null = null;

function getSalesAdTextures(): THREE.CanvasTexture[] {
  if (cachedSalesAdTextures) return cachedSalesAdTextures;
  cachedSalesAdTextures = SALES_ADS.map((ad) => {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 192;
    const context = canvas.getContext('2d');
    if (!context) throw new Error('Unable to create the LeeWay building-ad texture.');

    const background = context.createLinearGradient(0, 0, 512, 192);
    background.addColorStop(0, '#081713');
    background.addColorStop(1, '#101725');
    context.fillStyle = background;
    context.fillRect(0, 0, 512, 192);
    context.strokeStyle = ad.color;
    context.lineWidth = 7;
    context.strokeRect(8, 8, 496, 176);
    context.fillStyle = ad.color;
    context.fillRect(20, 25, 7, 142);
    context.textAlign = 'center';
    context.textBaseline = 'middle';
    context.fillStyle = '#f8fafc';
    context.font = '900 38px Arial, sans-serif';
    context.fillText(ad.title, 274, 76, 452);
    context.fillStyle = ad.color;
    context.font = '700 19px Arial, sans-serif';
    context.fillText(ad.detail, 274, 130, 452);

    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = 2;
    return texture;
  });
  return cachedSalesAdTextures;
}

function attachSalesBillboard(building: THREE.Group, index: number) {
  if (building.getObjectByName('LeeWay Rotating Sales Billboard')) return;
  building.updateWorldMatrix(true, true);
  const worldToLocal = building.matrixWorld.clone().invert();
  const localBounds = new THREE.Box3();
  building.traverse((child) => {
    if (!(child instanceof THREE.Mesh) || child.userData.isShadowDecal) return;
    localBounds.union(new THREE.Box3().setFromObject(child).applyMatrix4(worldToLocal));
  });
  if (localBounds.isEmpty()) return;

  const size = localBounds.getSize(new THREE.Vector3());
  const width = THREE.MathUtils.clamp(size.x * 0.52, 1.7, 3.2);
  const height = width * 0.4;
  const sign = new THREE.Group();
  sign.name = 'LeeWay Rotating Sales Billboard';
  sign.userData.animRole = 'salesBillboard';
  sign.userData.adOffset = index;
  sign.userData.lastAdIndex = -1;
  sign.position.set(
    localBounds.getCenter(new THREE.Vector3()).x,
    localBounds.min.y + size.y * 0.64,
    localBounds.max.z + 0.08
  );

  const frame = new THREE.Mesh(
    new THREE.BoxGeometry(width + 0.16, height + 0.16, 0.11),
    new THREE.MeshStandardMaterial({
      color: '#d8a943',
      emissive: '#8c5c13',
      emissiveIntensity: 0.42,
      metalness: 0.84,
      roughness: 0.22,
    })
  );
  const backing = new THREE.Mesh(
    new THREE.BoxGeometry(width, height, 0.07),
    new THREE.MeshStandardMaterial({ color: '#050b0a', metalness: 0.6, roughness: 0.34 })
  );
  backing.position.z = 0.075;
  const adTexture = getSalesAdTextures()[index % SALES_ADS.length];
  const face = new THREE.Mesh(
    new THREE.PlaneGeometry(width - 0.12, height - 0.12),
    new THREE.MeshStandardMaterial({
      color: '#ffffff',
      map: adTexture,
      emissive: '#ffffff',
      emissiveMap: adTexture,
      emissiveIntensity: 0.35,
      roughness: 0.38,
      metalness: 0.08,
      toneMapped: false,
    })
  );
  face.position.z = 0.12;
  sign.userData.faceMaterial = face.material;
  sign.add(frame, backing, face);

  const bracketMaterial = new THREE.MeshStandardMaterial({
    color: '#b67b2e',
    emissive: '#673e12',
    emissiveIntensity: 0.32,
    metalness: 0.88,
    roughness: 0.24,
  });
  for (const x of [-width * 0.32, width * 0.32]) {
    const bracket = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.34, 0.16), bracketMaterial);
    bracket.position.set(x, -height * 0.5 - 0.22, -0.02);
    sign.add(bracket);
  }
  building.add(sign);
}

function detectSoftwareWebGL(): boolean {
  try {
    const gl = document.createElement('canvas').getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

function createNebulaCanvasTexture(primaryHex: string, secondaryHex: string): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d')!;
  ctx.clearRect(0, 0, 512, 512);

  // Radial core glow
  const core = ctx.createRadialGradient(256, 256, 8, 256, 256, 240);
  core.addColorStop(0, '#ffffff');
  core.addColorStop(0.18, primaryHex);
  core.addColorStop(0.5, secondaryHex);
  core.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = core;
  ctx.fillRect(0, 0, 512, 512);

  // Spiral galaxy arms
  ctx.save();
  ctx.translate(256, 256);
  for (let arm = 0; arm < 3; arm++) {
    ctx.rotate((Math.PI * 2) / 3);
    ctx.beginPath();
    for (let i = 0; i < 60; i++) {
      const t = i / 60;
      const angle = t * Math.PI * 2.4;
      const r = 14 + t * 215;
      const x = Math.cos(angle) * r;
      const y = Math.sin(angle) * r * 0.68;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = 'rgba(251, 191, 36, 0.24)';
    ctx.lineWidth = 14;
    ctx.lineCap = 'round';
    ctx.stroke();

    ctx.strokeStyle = 'rgba(16, 185, 129, 0.34)';
    ctx.lineWidth = 5;
    ctx.stroke();
  }
  ctx.restore();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function addCosmicSkyElements(envGroup: THREE.Group, includeFloatingIslands: boolean) {
  // 1. Iconic Emerald-Cyan Ringed Cosmic Planet (upper-center-right sky matching image_6af13174.png)
  const planetGroup = new THREE.Group();
  planetGroup.name = 'CosmicEmeraldPlanet';
  planetGroup.position.set(6, 48, -98);

  const planetCanvas = document.createElement('canvas');
  planetCanvas.width = 256;
  planetCanvas.height = 128;
  const pctx = planetCanvas.getContext('2d')!;
  const pGrad = pctx.createLinearGradient(0, 0, 256, 128);
  pGrad.addColorStop(0, '#042f2e');
  pGrad.addColorStop(0.38, '#10b981');
  pGrad.addColorStop(0.72, '#0ea5e9');
  pGrad.addColorStop(1, '#022c22');
  pctx.fillStyle = pGrad;
  pctx.fillRect(0, 0, 256, 128);
  for (let y = 10; y < 120; y += 14) {
    pctx.fillStyle = y % 28 === 10 ? 'rgba(110, 231, 183, 0.28)' : 'rgba(251, 191, 36, 0.14)';
    pctx.fillRect(0, y, 256, 5);
  }
  const planetTex = new THREE.CanvasTexture(planetCanvas);
  planetTex.colorSpace = THREE.SRGBColorSpace;

  const planetMesh = new THREE.Mesh(
    new THREE.SphereGeometry(22, 32, 24),
    new THREE.MeshStandardMaterial({
      map: planetTex,
      emissive: '#065f46',
      emissiveIntensity: 0.78,
      roughness: 0.52,
      metalness: 0.15,
      fog: false,
    })
  );
  planetGroup.add(planetMesh);

  const atmo = new THREE.Mesh(
    new THREE.SphereGeometry(23.1, 24, 20),
    new THREE.MeshBasicMaterial({
      color: '#6ee7b7',
      transparent: true,
      opacity: 0.22,
      side: THREE.BackSide,
      fog: false,
    })
  );
  planetGroup.add(atmo);

  const ring1 = new THREE.Mesh(
    new THREE.RingGeometry(25.5, 34.5, 64),
    new THREE.MeshBasicMaterial({
      color: '#6ee7b7',
      transparent: true,
      opacity: 0.34,
      side: THREE.DoubleSide,
      fog: false,
    })
  );
  ring1.rotation.set(Math.PI * 0.45, 0.22, -0.25);
  planetGroup.add(ring1);
  envGroup.add(planetGroup);

  // 2. Multiple Deep-Space Spiral Galaxies & Nebulae across the 360° Cosmos
  const galaxyDefs: {
    name: string;
    primary: string;
    secondary: string;
    pos: [number, number, number];
    rot: [number, number, number];
    size: [number, number];
  }[] = [
    {
      name: 'CosmicNebula',
      primary: 'rgba(196, 181, 253, 0.88)',
      secondary: 'rgba(245, 158, 11, 0.36)',
      pos: [48, 44, -96],
      rot: [0.15, -0.35, 0.35],
      size: [52, 40],
    },
    {
      name: 'FarGalaxyWest',
      primary: 'rgba(52, 211, 153, 0.84)',
      secondary: 'rgba(14, 165, 233, 0.36)',
      pos: [-92, 52, -78],
      rot: [0.22, 0.65, -0.4],
      size: [60, 44],
    },
    {
      name: 'FarGalaxyNorth',
      primary: 'rgba(251, 113, 133, 0.78)',
      secondary: 'rgba(245, 195, 82, 0.32)',
      pos: [-34, 68, -124],
      rot: [0.35, 0.15, 0.2],
      size: [58, 42],
    },
    {
      name: 'FarGalaxyEast',
      primary: 'rgba(56, 189, 248, 0.82)',
      secondary: 'rgba(168, 85, 247, 0.36)',
      pos: [108, 46, -24],
      rot: [0.18, -1.2, 0.5],
      size: [56, 40],
    },
    {
      name: 'FarGalaxySouth',
      primary: 'rgba(253, 224, 71, 0.76)',
      secondary: 'rgba(16, 185, 129, 0.34)',
      pos: [28, 56, 112],
      rot: [-0.25, Math.PI - 0.25, -0.3],
      size: [54, 38],
    },
  ];

  galaxyDefs.forEach((gd) => {
    const tex = createNebulaCanvasTexture(gd.primary, gd.secondary);
    const mesh = new THREE.Mesh(
      new THREE.PlaneGeometry(gd.size[0], gd.size[1]),
      new THREE.MeshBasicMaterial({
        map: tex,
        transparent: true,
        opacity: 0.88,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide,
        fog: false,
      })
    );
    mesh.name = gd.name;
    mesh.position.set(...gd.pos);
    mesh.rotation.set(...gd.rot);
    envGroup.add(mesh);
  });

  // 2B. Distant Ringed Amber Exoplanet on West Horizon & Sapphire World on Far East
  const exoConfigs: { pos: [number, number, number]; r: number; col: string; em: string; ring: string }[] = [
    { pos: [-86, 36, -54], r: 10.5, col: '#d97706', em: '#78350f', ring: '#fde68a' },
    { pos: [96, 38, -48], r: 8.8, col: '#38bdf8', em: '#0c4a6e', ring: '#a5f3fc' },
  ];
  exoConfigs.forEach((exo, idx) => {
    const eg = new THREE.Group();
    eg.name = `FarExoplanet_${idx}`;
    eg.position.set(...exo.pos);
    eg.add(
      new THREE.Mesh(
        new THREE.SphereGeometry(exo.r, 24, 18),
        new THREE.MeshStandardMaterial({
          color: exo.col,
          emissive: exo.em,
          emissiveIntensity: 0.75,
          roughness: 0.48,
          metalness: 0.2,
          fog: false,
        })
      )
    );
    const eRing = new THREE.Mesh(
      new THREE.RingGeometry(exo.r * 1.28, exo.r * 1.72, 48),
      new THREE.MeshBasicMaterial({
        color: exo.ring,
        transparent: true,
        opacity: 0.34,
        side: THREE.DoubleSide,
        fog: false,
      })
    );
    eRing.rotation.set(Math.PI * 0.42, 0.35, -0.2);
    eg.add(eRing);
    envGroup.add(eg);
  });

  // 3. Floating Celestial City Islands hovering in upper-right sky (image_6af13174.png)
  if (includeFloatingIslands) {
    const rockMat = new THREE.MeshStandardMaterial({
      color: '#102922',
      metalness: 0.56,
      roughness: 0.6,
      fog: false,
    });
    const spireMat = new THREE.MeshStandardMaterial({
      color: '#f5c352',
      emissive: '#f59e0b',
      emissiveIntensity: 1.05,
      metalness: 0.8,
      roughness: 0.22,
      fog: false,
    });
    const goldRingMat = new THREE.MeshStandardMaterial({
      color: '#fde68a',
      emissive: '#f59e0b',
      emissiveIntensity: 1.35,
      metalness: 0.92,
      roughness: 0.18,
      fog: false,
    });

    const islandCoords: [number, number, number, number][] = [
      [16, 24, -64, 1.05],
      [38, 20, -56, 1.12],
      [-48, 23, -58, 0.95],
    ];

    islandCoords.forEach(([ix, iy, iz, scl], idx) => {
      const island = new THREE.Group();
      island.name = `FloatingSkyIsland_${idx}`;
      island.position.set(ix, iy, iz);
      island.scale.setScalar(scl);

      const crag = new THREE.Mesh(new THREE.ConeGeometry(5.6, 5.8, 7), rockMat);
      crag.rotation.x = Math.PI;
      crag.position.y = -2.9;
      island.add(crag);

      const deck = new THREE.Mesh(new THREE.CylinderGeometry(5.8, 5.4, 0.7, 16), rockMat);
      island.add(deck);

      const rim = new THREE.Mesh(new THREE.TorusGeometry(5.9, 0.14, 8, 32), goldRingMat);
      rim.rotation.x = Math.PI / 2;
      rim.position.y = 0.2;
      island.add(rim);

      const spires: [number, number, number, number][] = [
        [0, 4.2, 0, 1.3],
        [-2.1, 2.5, 1.1, 0.85],
        [2.2, 2.9, -0.8, 0.95],
        [-1.0, 2.0, -2.0, 0.75],
        [1.4, 2.2, 1.7, 0.8],
      ];
      spires.forEach(([sx, sh, sz, sw]) => {
        const sMesh = new THREE.Mesh(new THREE.BoxGeometry(sw, sh, sw), spireMat);
        sMesh.position.set(sx, 0.35 + sh / 2, sz);
        island.add(sMesh);
      });

      // Protective Translucent Celestial Sphere + Orbital Gimbal Ring enclosing EVERY floating off-Motherboard world!
      const islandSphere = new THREE.Mesh(
        new THREE.SphereGeometry(7.2, 28, 20),
        new THREE.MeshPhysicalMaterial({
          color: idx % 2 === 0 ? '#34d399' : '#38bdf8',
          emissive: idx % 2 === 0 ? '#10b981' : '#0284c7',
          emissiveIntensity: 0.38,
          roughness: 0.08,
          metalness: 0.14,
          transparent: true,
          opacity: 0.3,
          depthWrite: false,
          side: THREE.DoubleSide,
          fog: false,
        })
      );
      islandSphere.position.y = -0.35;
      island.add(islandSphere);

      const islandWire = new THREE.Mesh(
        new THREE.SphereGeometry(7.28, 14, 10),
        new THREE.MeshBasicMaterial({
          color: idx % 2 === 0 ? '#6ee7b7' : '#7dd3fc',
          wireframe: true,
          transparent: true,
          opacity: 0.16,
          depthWrite: false,
          fog: false,
        })
      );
      islandWire.position.y = -0.35;
      island.add(islandWire);

      const islandOrbitRing = new THREE.Mesh(
        new THREE.TorusGeometry(7.65, 0.12, 8, 48),
        goldRingMat
      );
      islandOrbitRing.rotation.set(Math.PI * 0.44, idx * 0.6, 0.25);
      islandOrbitRing.position.y = -0.35;
      island.add(islandOrbitRing);

      envGroup.add(island);
    });
  }
}

/**
 * Rich Illuminated 3D PCB Circuitry Network for BOTH the Main Motherboard AND Every Sub-World
 * Seated flush at y = 0.006..0.014 so circuit traces NEVER poke through elevated roads (y = 0.06+)!
 */
function addRichCircuitryNetwork(
  envGroup: THREE.Group,
  isHubWorld: boolean,
  trackNightEmissive?: (material: THREE.MeshStandardMaterial) => void
) {
  const circuitGroup = new THREE.Group();
  circuitGroup.name = 'RichMotherboardCircuitry';

  const goldTraceMat = new THREE.MeshStandardMaterial({
    color: '#f5c352',
    emissive: '#f59e0b',
    emissiveIntensity: 1.35,
    metalness: 0.9,
    roughness: 0.2,
  });
  const emeraldTraceMat = new THREE.MeshStandardMaterial({
    color: '#34d399',
    emissive: '#10b981',
    emissiveIntensity: 1.45,
    metalness: 0.78,
    roughness: 0.22,
  });
  const cyanTraceMat = new THREE.MeshStandardMaterial({
    color: '#38bdf8',
    emissive: '#0284c7',
    emissiveIntensity: 1.35,
    metalness: 0.78,
    roughness: 0.22,
  });
  const viaMat = new THREE.MeshStandardMaterial({
    color: '#fef08a',
    emissive: '#f59e0b',
    emissiveIntensity: 1.65,
    metalness: 0.92,
    roughness: 0.16,
  });
  trackNightEmissive?.(goldTraceMat);
  trackNightEmissive?.(emeraldTraceMat);
  trackNightEmissive?.(cyanTraceMat);
  trackNightEmissive?.(viaMat);

  // Flush Concentric Illuminated Circuit Bus Rings (strictly beneath road elevation)
  const ringRadii = isHubWorld ? [15.8, 23.4, 36.2, 49.4, 56.8] : [7.2, 14.4, 21.8, 30.2, 39.2];
  ringRadii.forEach((r, idx) => {
    const mat = idx % 3 === 0 ? goldTraceMat : idx % 3 === 1 ? emeraldTraceMat : cyanTraceMat;
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(r - (isHubWorld ? 0.11 : 0.08), r + (isHubWorld ? 0.11 : 0.08), 72),
      mat
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.011;
    circuitGroup.add(ring);
  });

  // Radial Multi-Lane PCB Copper Bus Traces & Flush Solder Vias (Instanced for 60fps!)
  const rayCount = isHubWorld ? 32 : 18;
  const maxR = isHubWorld ? 58.5 : 40.5;
  const startR = isHubWorld ? 7.8 : 4.6;
  const unitBox = new THREE.BoxGeometry(1, 1, 1);
  const traceCount = rayCount * 2;
  const traceInst = new THREE.InstancedMesh(unitBox, goldTraceMat, traceCount);
  const emTraceInst = new THREE.InstancedMesh(unitBox, emeraldTraceMat, rayCount);
  const viaGeo = new THREE.CylinderGeometry(0.24, 0.28, 0.016, 12);
  const viaInst = new THREE.InstancedMesh(viaGeo, viaMat, rayCount * 3);
  const dummy = new THREE.Object3D();

  let tIdx = 0;
  let vIdx = 0;
  for (let i = 0; i < rayCount; i++) {
    const a = (i / rayCount) * Math.PI * 2;
    const len = maxR - startR;
    const midR = (maxR + startR) * 0.5;

    // Parallel gold twin traces flush with PCB ground
    [-0.28, 0.28].forEach((offset) => {
      const px = Math.cos(a) * midR - Math.sin(a) * offset;
      const pz = Math.sin(a) * midR + Math.cos(a) * offset;
      dummy.position.set(px, 0.008, pz);
      dummy.rotation.set(0, -a + Math.PI / 2, 0);
      dummy.scale.set(0.095, 0.012, len);
      dummy.updateMatrix();
      traceInst.setMatrixAt(tIdx++, dummy.matrix);
    });

    // Emerald signal bus trace between gold rails
    dummy.position.set(Math.cos(a) * midR, 0.009, Math.sin(a) * midR);
    dummy.rotation.set(0, -a + Math.PI / 2, 0);
    dummy.scale.set(0.12, 0.013, len * 0.92);
    dummy.updateMatrix();
    emTraceInst.setMatrixAt(i, dummy.matrix);

    // 3 Flush Solder Via Nodes along every radial trace
    [0.24, 0.58, 0.88].forEach((frac) => {
      const vr = startR + len * frac;
      dummy.position.set(Math.cos(a) * vr, 0.012, Math.sin(a) * vr);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      viaInst.setMatrixAt(vIdx++, dummy.matrix);
    });
  }

  traceInst.instanceMatrix.needsUpdate = true;
  emTraceInst.instanceMatrix.needsUpdate = true;
  viaInst.instanceMatrix.needsUpdate = true;
  traceInst.computeBoundingSphere();
  emTraceInst.computeBoundingSphere();
  viaInst.computeBoundingSphere();
  circuitGroup.add(traceInst, emTraceInst, viaInst);

  // Motherboard Outer Perimeter Parallel Data Highway Bus (Flush PCB Edge Framing)
  if (isHubWorld) {
    const edgeCoords = [-57.4, -55.9, 55.9, 57.4];
    edgeCoords.forEach((coord, i) => {
      const mat = i % 2 === 0 ? goldTraceMat : emeraldTraceMat;
      const barX = new THREE.Mesh(new THREE.BoxGeometry(115, 0.018, 0.2), mat);
      barX.position.set(0, 0.011, coord);
      const barZ = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.018, 115), mat);
      barZ.position.set(coord, 0.011, 0);
      circuitGroup.add(barX, barZ);
    });
  }

  envGroup.add(circuitGroup);
}

/**
 * Multi-Layered Lush Grass Terrain, Sculpted Raised Lawns, 3D Meadow Tufts & Botanical Trees
 * Strictly checks planned roads so every park lawn & tree sits cleanly inside road-framed blocks!
 */
function addLayeredGrassAndBotanicalLandscaping(
  envGroup: THREE.Group,
  isHubWorld: boolean,
  isCampusOrSubWorld: boolean
) {
  const landGroup = new THREE.Group();
  landGroup.name = 'LayeredGrassAndBotanicalLandscaping';

  const naturalGroundTex = textureLibrary.getNaturalGround();

  // Layer 1: Deep Verdant Meadow Base Lawn Ring for Sub-Worlds (Replaces sterile grey grid!)
  if (isCampusOrSubWorld) {
    const meadowBaseMat = new THREE.MeshStandardMaterial({
      color: '#2c6e49',
      map: naturalGroundTex.map,
      bumpMap: naturalGroundTex.bumpMap,
      bumpScale: 0.06,
      roughness: 0.86,
      metalness: 0.04,
    });
    const meadowRing = new THREE.Mesh(new THREE.RingGeometry(11.4, 42.2, 64), meadowBaseMat);
    meadowRing.rotation.x = -Math.PI / 2;
    meadowRing.position.y = 0.015;
    meadowRing.receiveShadow = true;
    landGroup.add(meadowRing);

    // Layer 1B: Sunlit Inner Emerald Lawn Accent Band
    const sunlitLawnMat = new THREE.MeshStandardMaterial({
      color: '#3f8f5c',
      map: naturalGroundTex.map,
      roughness: 0.82,
      metalness: 0.04,
    });
    const innerBand = new THREE.Mesh(new THREE.RingGeometry(13.0, 21.2, 56), sunlitLawnMat);
    innerBand.rotation.x = -Math.PI / 2;
    innerBand.position.y = 0.018;
    innerBand.receiveShadow = true;
    landGroup.add(innerBand);
  }

  // Layer 2: Raised Sculpted Grass Terraces & Chamfered Stone-Bordered Park Islands
  const turfDeepMat = new THREE.MeshStandardMaterial({
    color: '#236843',
    map: naturalGroundTex.map,
    roughness: 0.85,
    metalness: 0.05,
  });
  const turfBrightMat = new THREE.MeshStandardMaterial({
    color: '#3da362',
    map: naturalGroundTex.map,
    roughness: 0.8,
    metalness: 0.05,
  });
  const planterCurbMat = new THREE.MeshStandardMaterial({
    color: '#cad8d0',
    roughness: 0.52,
    metalness: 0.18,
  });

  const lawnSpots: { x: number; z: number; rx: number; rz: number; h: number; bright: boolean }[] = [];
  const treeSpots: { x: number; z: number; scale: number; tintIdx: number }[] = [];
  const tuftSpots: { x: number; z: number; scale: number; rotY: number; tintIdx: number }[] = [];

  if (isHubWorld) {
    // Motherboard lush botanical terrace islands nestled cleanly between skyscraper blocks & parkways
    const hubRingRadii = [16.5, 27.6, 42.6, 49.4, 56.0];
    hubRingRadii.forEach((rad, rIdx) => {
      const slots = 16 + rIdx * 6;
      for (let i = 0; i < slots; i++) {
        const ang = (i / slots) * Math.PI * 2 + rIdx * 0.21;
        const x = Math.cos(ang) * rad;
        const z = Math.sin(ang) * rad;
        const rx = 2.0 + ((i + rIdx) % 3) * 0.65;
        const rz = 1.9 + ((i * 2 + rIdx) % 3) * 0.6;
        const footR = Math.max(rx, rz) + 0.9;
        if (!isPointClearOfPlannedRoads(x, z, footR, true)) continue;
        lawnSpots.push({ x, z, rx, rz, h: 0.14 + (i % 2) * 0.06, bright: (i + rIdx) % 2 === 0 });
        if ((i + rIdx) % 2 === 0) {
          treeSpots.push({
            x: x + Math.cos(ang) * 0.4,
            z: z + Math.sin(ang) * 0.4,
            scale: 0.82 + (i % 4) * 0.14,
            tintIdx: (i + rIdx) % 4,
          });
        }
        for (let t = 0; t < 4; t++) {
          const ta = ang + t * 1.55;
          const tr = 0.55 + (t % 2) * 0.65;
          tuftSpots.push({
            x: x + Math.cos(ta) * tr,
            z: z + Math.sin(ta) * tr,
            scale: 0.8 + ((i + t) % 3) * 0.22,
            rotY: ta,
            tintIdx: (i + t) % 4,
          });
        }
      }
    });
  } else {
    // Sub-worlds: Abundant multi-tiered grass berms, lush lawn clusters, trees & meadow grass tufts!
    const subRings = [14.2, 18.8, 29.2, 33.4, 40.4];
    subRings.forEach((rad, rIdx) => {
      const slots = 14 + rIdx * 4;
      for (let i = 0; i < slots; i++) {
        const ang = (i / slots) * Math.PI * 2 + rIdx * 0.31;
        const x = Math.cos(ang) * rad;
        const z = Math.sin(ang) * rad;
        const rx = 1.85 + (i % 3) * 0.55;
        const rz = 1.75 + ((i + 1) % 3) * 0.5;
        const footR = Math.max(rx, rz) + 0.7;
        if (!isPointClearOfPlannedRoads(x, z, footR, false)) continue;
        lawnSpots.push({ x, z, rx, rz, h: 0.14 + (i % 3) * 0.05, bright: (i + rIdx) % 2 === 0 });
        if (i % 2 === 0) {
          treeSpots.push({
            x: x + Math.cos(ang + 0.5) * 0.45,
            z: z + Math.sin(ang + 0.5) * 0.45,
            scale: 0.85 + (i % 4) * 0.16,
            tintIdx: (i + rIdx) % 4,
          });
        }
        for (let t = 0; t < 5; t++) {
          const ta = ang + t * 1.25;
          const tr = 0.45 + (t % 3) * 0.42;
          tuftSpots.push({
            x: x + Math.cos(ta) * tr,
            z: z + Math.sin(ta) * tr,
            scale: 0.85 + ((i + t) % 3) * 0.25,
            rotY: ta,
            tintIdx: (i + t) % 4,
          });
        }
      }
    });
  }

  // Build Instanced Raised Grass Lawns (Outer stone border + Deep turf tier + Bright top grass berm!)
  const discGeo = new THREE.CylinderGeometry(1, 1.06, 1, 10);
  const dummy = new THREE.Object3D();

  if (lawnSpots.length > 0) {
    const curbInst = new THREE.InstancedMesh(discGeo, planterCurbMat, lawnSpots.length);
    const turfBaseInst = new THREE.InstancedMesh(discGeo, turfDeepMat, lawnSpots.length);
    const turfTopInst = new THREE.InstancedMesh(discGeo, turfBrightMat, lawnSpots.length);
    lawnSpots.forEach((l, i) => {
      dummy.position.set(l.x, l.h * 0.35, l.z);
      dummy.rotation.set(0, (i * 0.7) % Math.PI, 0);
      dummy.scale.set(l.rx * 1.04, l.h * 0.7, l.rz * 1.04);
      dummy.updateMatrix();
      curbInst.setMatrixAt(i, dummy.matrix);

      dummy.position.set(l.x, l.h * 0.65, l.z);
      dummy.scale.set(l.rx * 0.96, l.h * 0.85, l.rz * 0.96);
      dummy.updateMatrix();
      turfBaseInst.setMatrixAt(i, dummy.matrix);

      dummy.position.set(l.x, l.h * 1.05, l.z);
      dummy.scale.set(l.rx * 0.72, l.h * 0.62, l.rz * 0.72);
      dummy.updateMatrix();
      turfTopInst.setMatrixAt(i, dummy.matrix);
    });
    curbInst.instanceMatrix.needsUpdate = true;
    turfBaseInst.instanceMatrix.needsUpdate = true;
    turfTopInst.instanceMatrix.needsUpdate = true;
    curbInst.computeBoundingSphere();
    turfBaseInst.computeBoundingSphere();
    turfTopInst.computeBoundingSphere();
    landGroup.add(curbInst, turfBaseInst, turfTopInst);
  }

  // Layer 3: Instanced 3D Grass Blade Tufts across every lawn & parkway!
  if (tuftSpots.length > 0) {
    const bladeGeo = new THREE.ConeGeometry(0.14, 0.42, 4);
    bladeGeo.translate(0, 0.21, 0);
    const bladeMat = new THREE.MeshStandardMaterial({
      color: '#ffffff',
      roughness: 0.78,
      metalness: 0.04,
    });
    const tuftPalette = [
      new THREE.Color('#22c55e'),
      new THREE.Color('#34d399'),
      new THREE.Color('#4ade80'),
      new THREE.Color('#84cc16'),
    ];
    const tuftInst = new THREE.InstancedMesh(bladeGeo, bladeMat, tuftSpots.length * 2);
    let bIdx = 0;
    tuftSpots.forEach((tf) => {
      for (let pair = 0; pair < 2; pair++) {
        dummy.position.set(
          tf.x + (pair === 0 ? 0 : 0.14),
          0.14,
          tf.z + (pair === 0 ? 0 : -0.1)
        );
        dummy.rotation.set(pair === 0 ? 0.14 : -0.16, tf.rotY + pair * 1.1, pair === 0 ? 0.1 : -0.12);
        dummy.scale.setScalar(tf.scale * (pair === 0 ? 1.0 : 0.78));
        dummy.updateMatrix();
        tuftInst.setMatrixAt(bIdx, dummy.matrix);
        tuftInst.setColorAt(bIdx, tuftPalette[(tf.tintIdx + pair) % tuftPalette.length]);
        bIdx++;
      }
    });
    tuftInst.instanceMatrix.needsUpdate = true;
    if (tuftInst.instanceColor) tuftInst.instanceColor.needsUpdate = true;
    tuftInst.computeBoundingSphere();
    landGroup.add(tuftInst);
  }

  // Layer 4: Multi-Part Sculpted Botanical Trees (Trunk + Dual-Tier Varied Emerald Foliage Canopies)
  if (treeSpots.length > 0) {
    const trunkGeo = new THREE.CylinderGeometry(0.11, 0.19, 1.55, 7);
    const trunkMat = new THREE.MeshStandardMaterial({ color: '#5c4033', roughness: 0.88, metalness: 0.04 });
    const canopyGeo = new THREE.DodecahedronGeometry(0.95, 1);
    const canopyMat = new THREE.MeshStandardMaterial({
      color: '#ffffff',
      emissive: '#064e3b',
      emissiveIntensity: 0.22,
      roughness: 0.72,
      metalness: 0.05,
    });
    const canopyColors = [
      new THREE.Color('#16a34a'),
      new THREE.Color('#10b981'),
      new THREE.Color('#22c55e'),
      new THREE.Color('#4ade80'),
    ];
    const trunkInst = new THREE.InstancedMesh(trunkGeo, trunkMat, treeSpots.length);
    const lowerCanopy = new THREE.InstancedMesh(canopyGeo, canopyMat, treeSpots.length);
    const upperCanopy = new THREE.InstancedMesh(canopyGeo, canopyMat, treeSpots.length);

    treeSpots.forEach((tr, i) => {
      const s = tr.scale;
      dummy.position.set(tr.x, 0.16 + 0.76 * s, tr.z);
      dummy.rotation.set(0, i * 1.1, 0);
      dummy.scale.set(s, s, s);
      dummy.updateMatrix();
      trunkInst.setMatrixAt(i, dummy.matrix);

      dummy.position.set(tr.x, 0.16 + 1.75 * s, tr.z);
      dummy.scale.set(1.05 * s, 0.84 * s, 1.05 * s);
      dummy.updateMatrix();
      lowerCanopy.setMatrixAt(i, dummy.matrix);
      lowerCanopy.setColorAt(i, canopyColors[tr.tintIdx % canopyColors.length]);

      dummy.position.set(tr.x + 0.12 * s, 0.16 + 2.45 * s, tr.z - 0.08 * s);
      dummy.scale.set(0.74 * s, 0.72 * s, 0.74 * s);
      dummy.updateMatrix();
      upperCanopy.setMatrixAt(i, dummy.matrix);
      upperCanopy.setColorAt(i, canopyColors[(tr.tintIdx + 2) % canopyColors.length]);
    });
    trunkInst.instanceMatrix.needsUpdate = true;
    lowerCanopy.instanceMatrix.needsUpdate = true;
    upperCanopy.instanceMatrix.needsUpdate = true;
    if (lowerCanopy.instanceColor) lowerCanopy.instanceColor.needsUpdate = true;
    if (upperCanopy.instanceColor) upperCanopy.instanceColor.needsUpdate = true;
    trunkInst.computeBoundingSphere();
    lowerCanopy.computeBoundingSphere();
    upperCanopy.computeBoundingSphere();
    landGroup.add(trunkInst, lowerCanopy, upperCanopy);
  }

  envGroup.add(landGroup);
}

/**
 * Visible Architectural City Buildings AND Sovereign Residential Homes Inside EVERY Sub-World
 * (plus Protective Celestial Sphere Enclosure when inside any Disconnected Orbital World!)
 */
function addSubWorldBuildingsAndHomes(
  envGroup: THREE.Group,
  isOrbitalSphereWorld: boolean,
  trackNightEmissive: (material: THREE.MeshStandardMaterial) => void
) {
  const districtGroup = new THREE.Group();
  districtGroup.name = 'SubWorldBuildingsAndHomes';

  const glassEmerald = textureLibrary.getArchitecturalGlass('#10b981');
  const glassGold = textureLibrary.getArchitecturalGlass('#f59e0b');
  const concrete = textureLibrary.getConcreteStucco();

  const towerEmeraldMat = new THREE.MeshStandardMaterial({
    color: '#bbf7d0',
    map: glassEmerald.map,
    emissive: '#ffffff',
    emissiveMap: glassEmerald.emissiveMap,
    emissiveIntensity: 1.05,
    roughness: 0.24,
    metalness: 0.72,
  });
  const towerGoldMat = new THREE.MeshStandardMaterial({
    color: '#fef3c7',
    map: glassGold.map,
    emissive: '#ffffff',
    emissiveMap: glassGold.emissiveMap,
    emissiveIntensity: 1.02,
    roughness: 0.25,
    metalness: 0.72,
  });
  const crownMat = new THREE.MeshStandardMaterial({
    color: '#0f1f1b',
    metalness: 0.85,
    roughness: 0.24,
  });
  const beaconMat = new THREE.MeshStandardMaterial({
    color: '#fbbf24',
    emissive: '#f59e0b',
    emissiveIntensity: 1.85,
  });

  // Warm Sovereign Residential Home Materials
  const homeWallMat = new THREE.MeshStandardMaterial({
    color: '#d8ebe3',
    map: concrete.map,
    roughness: 0.62,
    metalness: 0.1,
  });
  const homeRoofMat = new THREE.MeshStandardMaterial({
    color: '#1e3a34',
    metalness: 0.52,
    roughness: 0.38,
  });
  const homeTrimMat = new THREE.MeshStandardMaterial({
    color: '#f5c352',
    emissive: '#d97706',
    emissiveIntensity: 0.85,
    metalness: 0.84,
    roughness: 0.22,
  });
  const homeWindowMat = new THREE.MeshStandardMaterial({
    color: '#fef08a',
    emissive: '#f59e0b',
    emissiveIntensity: 1.45,
    roughness: 0.14,
  });
  trackNightEmissive(towerEmeraldMat);
  trackNightEmissive(towerGoldMat);
  trackNightEmissive(beaconMat);
  trackNightEmissive(homeWindowMat);

  const towers: { x: number; z: number; w: number; h: number; d: number; gold: boolean; rot: number }[] = [];
  const homes: { x: number; z: number; rot: number; scale: number }[] = [];

  // Ring 1 (radius 14..23m): Clustered Residential Sovereign Homes nestled cleanly inside blocks (ZERO road overlaps!)
  const homeSlots = 28;
  for (let i = 0; i < homeSlots; i++) {
    const a = (i / homeSlots) * Math.PI * 2 + 0.14;
    const r = 15.8 + (i % 3) * 2.4;
    const hx = Math.cos(a) * r;
    const hz = Math.sin(a) * r;
    if (!isPointClearOfPlannedRoads(hx, hz, 2.05, false)) continue;
    homes.push({
      x: hx,
      z: hz,
      rot: -a + Math.PI / 2,
      scale: 0.85 + (i % 3) * 0.12,
    });
  }

  // Ring 2 (radius 26..34.5m): Clustered Architectural Emerald & Gold City Buildings strictly between highways & local lanes!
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
    const h = 7.2 + ((i * 7) % 13);
    towers.push({
      x: tx,
      z: tz,
      w,
      h,
      d,
      gold: i % 2 === 1,
      rot: -a,
    });
  }

  const unitBox = new THREE.BoxGeometry(1, 1, 1);
  const dummy = new THREE.Object3D();

  // Instanced Emerald & Gold Buildings
  const buildTowerSet = (list: typeof towers, mat: THREE.Material) => {
    if (list.length === 0) return;
    const body = new THREE.InstancedMesh(unitBox, mat, list.length);
    const roof = new THREE.InstancedMesh(unitBox, crownMat, list.length);
    const spire = new THREE.InstancedMesh(unitBox, beaconMat, list.length);
    list.forEach((t, idx) => {
      dummy.position.set(t.x, t.h * 0.5, t.z);
      dummy.scale.set(t.w, t.h, t.d);
      dummy.rotation.set(0, t.rot, 0);
      dummy.updateMatrix();
      body.setMatrixAt(idx, dummy.matrix);

      dummy.position.set(t.x, t.h + 0.45, t.z);
      dummy.scale.set(t.w * 0.68, 0.9, t.d * 0.68);
      dummy.updateMatrix();
      roof.setMatrixAt(idx, dummy.matrix);

      dummy.position.set(t.x, t.h + 1.02, t.z);
      dummy.scale.set(t.w * 0.5, 0.16, t.d * 0.5);
      dummy.updateMatrix();
      spire.setMatrixAt(idx, dummy.matrix);
    });
    body.instanceMatrix.needsUpdate = true;
    roof.instanceMatrix.needsUpdate = true;
    spire.instanceMatrix.needsUpdate = true;
    body.computeBoundingSphere();
    roof.computeBoundingSphere();
    spire.computeBoundingSphere();
    districtGroup.add(body, roof, spire);
  };

  buildTowerSet(towers.filter((t) => !t.gold), towerEmeraldMat);
  buildTowerSet(towers.filter((t) => t.gold), towerGoldMat);

  // Multi-Part Sovereign Residential Homes (Patio Foundation + 2-Story Walls + Warm Glowing Windows + Sloped Roof + Gold Fascia)
  const roofPrismGeo = new THREE.ConeGeometry(2.65, 1.35, 4);
  homes.forEach((hm) => {
    const hg = new THREE.Group();
    hg.position.set(hm.x, 0, hm.z);
    hg.rotation.y = hm.rot;
    hg.scale.setScalar(hm.scale);

    const patio = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.24, 3.6), crownMat);
    patio.position.y = 0.12;
    const firstFloor = new THREE.Mesh(new THREE.BoxGeometry(3.4, 1.6, 2.8), homeWallMat);
    firstFloor.position.y = 1.04;
    const secondFloor = new THREE.Mesh(new THREE.BoxGeometry(2.8, 1.35, 2.3), homeWallMat);
    secondFloor.position.set(-0.2, 2.5, 0);
    const goldBand = new THREE.Mesh(new THREE.BoxGeometry(3.55, 0.12, 2.95), homeTrimMat);
    goldBand.position.y = 1.84;

    // Warm Illuminated Living & Bedroom Windows
    const winFront = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.72, 2.86), homeWindowMat);
    winFront.position.y = 1.08;
    const winUpper = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.62, 2.36), homeWindowMat);
    winUpper.position.set(-0.2, 2.52, 0);

    // Pitched Architectural Roof
    const roof = new THREE.Mesh(roofPrismGeo, homeRoofMat);
    roof.rotation.y = Math.PI / 4;
    roof.position.set(-0.2, 3.82, 0);

    hg.add(patio, firstFloor, secondFloor, goldBand, winFront, winUpper, roof);
    districtGroup.add(hg);
  });

  // If this world is one of the 8 Disconnected Outer-Space Orbital Worlds, enclose the entire world in a luminous Protective Celestial Sphere!
  if (isOrbitalSphereWorld) {
    const domeSphere = new THREE.Mesh(
      new THREE.SphereGeometry(64, 36, 24),
      new THREE.MeshPhysicalMaterial({
        color: '#38bdf8',
        emissive: '#0ea5e9',
        emissiveIntensity: 0.28,
        roughness: 0.08,
        metalness: 0.1,
        transparent: true,
        opacity: 0.16,
        depthWrite: false,
        side: THREE.BackSide,
        fog: false,
      })
    );
    domeSphere.position.y = 4;
    const domeLattice = new THREE.Mesh(
      new THREE.SphereGeometry(63.6, 20, 14),
      new THREE.MeshBasicMaterial({
        color: '#7dd3fc',
        wireframe: true,
        transparent: true,
        opacity: 0.1,
        depthWrite: false,
        fog: false,
      })
    );
    domeLattice.position.y = 4;
    const domeRing = new THREE.Mesh(
      new THREE.TorusGeometry(63.2, 0.35, 10, 80),
      new THREE.MeshStandardMaterial({
        color: '#f5c352',
        emissive: '#f59e0b',
        emissiveIntensity: 1.4,
        fog: false,
      })
    );
    domeRing.rotation.x = Math.PI / 2;
    domeRing.position.y = 12;
    districtGroup.add(domeSphere, domeLattice, domeRing);
  }

  envGroup.add(districtGroup);
}

function addMotherboardHorizonMirror(envGroup: THREE.Group) {
  // Seamless FLUSH Outer Emerald-PCB Horizon Ring & Grounded Skyline (ZERO sunken gap or floating cut-off buildings!)
  const pcbTex = textureLibrary.getMotherboardPcb(14);
  const horizonDisc = new THREE.Mesh(
    new THREE.RingGeometry(41.6, 114, 64),
    new THREE.MeshStandardMaterial({
      color: '#dffcf2',
      map: pcbTex.map,
      emissive: '#ffffff',
      emissiveMap: pcbTex.emissiveMap,
      emissiveIntensity: 0.58,
      roughness: 0.48,
      metalness: 0.36,
      side: THREE.DoubleSide,
    })
  );
  horizonDisc.rotation.x = -Math.PI / 2;
  horizonDisc.position.y = -0.04;
  horizonDisc.receiveShadow = true;
  envGroup.add(horizonDisc);

  // Flush Sovereign Gold Horizon Circuit Halo joining the city island seamlessly to the outer circuit plane
  const seamRing = new THREE.Mesh(
    new THREE.TorusGeometry(42.1, 0.24, 10, 72),
    new THREE.MeshStandardMaterial({
      color: '#f5c352',
      emissive: '#f59e0b',
      emissiveIntensity: 1.25,
      metalness: 0.9,
      roughness: 0.2,
    })
  );
  seamRing.rotation.x = Math.PI / 2;
  seamRing.position.y = 0.02;
  envGroup.add(seamRing);

  const outerRing = new THREE.Mesh(
    new THREE.TorusGeometry(62, 0.22, 8, 64),
    new THREE.MeshStandardMaterial({
      color: '#34d399',
      emissive: '#10b981',
      emissiveIntensity: 1.15,
      metalness: 0.85,
      roughness: 0.22,
    })
  );
  outerRing.rotation.x = Math.PI / 2;
  outerRing.position.y = -0.01;
  envGroup.add(outerRing);

  // Grounded Distant Emerald & Gold Skyline Towers sitting flush on y = -0.04 (NO floating gaps!)
  const towerCount = 44;
  const unitBox = new THREE.BoxGeometry(1, 1, 1);
  const glassTex = textureLibrary.getArchitecturalGlass('#10b981');
  const towerMat = new THREE.MeshStandardMaterial({
    color: '#c8f7e6',
    map: glassTex.map,
    emissive: '#ffffff',
    emissiveMap: glassTex.emissiveMap,
    emissiveIntensity: 1.0,
    roughness: 0.24,
    metalness: 0.68,
  });
  const inst = new THREE.InstancedMesh(unitBox, towerMat, towerCount);
  const dummy = new THREE.Object3D();
  for (let i = 0; i < towerCount; i++) {
    const ang = (i / towerCount) * Math.PI * 2;
    const rad = 54 + (i % 4) * 6.8;
    const h = 8.5 + ((i * 13) % 13);
    const w = 2.8 + (i % 3) * 1.05;
    dummy.position.set(Math.cos(ang) * rad, -0.04 + h * 0.5, Math.sin(ang) * rad);
    dummy.scale.set(w, h, w);
    dummy.rotation.set(0, -ang, 0);
    dummy.updateMatrix();
    inst.setMatrixAt(i, dummy.matrix);
  }
  inst.instanceMatrix.needsUpdate = true;
  inst.computeBoundingSphere();
  envGroup.add(inst);
}

export const WorldViewport3D = forwardRef<WorldViewportHandle, WorldViewport3DProps>(
  function WorldViewport3D(
    {
      worldId,
      environment,
      cameraInitialPos,
      cameraInitialTarget,
      objects,
      catalogMap,
      selectedInstanceId,
      placementSpec,
      placementVariantId,
      transformMode,
      groundSnap,
      previewMode,
      showPortalLabels = true,
      isHubWorld = false,
      descentProgress = 1,
      dayNightAutoOrbit = true,
      dayNightSpeed = 1,
      manualTimeOfDay = null,
      showFarOffGalaxies = true,
      onTimeOfDayPhase,
      onSelectInstance,
      onSelectAutonomousActor,
      onEnterWorld,
      onTransformCommit,
      onPlaceAtPoint,
      onDoubleClickInstance,
    },
    ref
  ) {
    const mountRef = useRef<HTMLDivElement | null>(null);
    const portalLabelRefs = useRef<Map<string, HTMLButtonElement>>(new Map());

    // Refs to Three.js core objects (never recreate canvas on React state changes)
    const sceneRef = useRef<THREE.Scene | null>(null);
    const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
    const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
    const orbitRef = useRef<OrbitControls | null>(null);
    const transformRef = useRef<TransformControls | null>(null);
    const envGroupRef = useRef<THREE.Group | null>(null);
    const worldObjectsGroupRef = useRef<THREE.Group | null>(null);
    const ecosystemRef = useRef<AutonomousEcosystemEngine | null>(null);
    const nightEmissiveMaterialsRef = useRef<THREE.MeshStandardMaterial[]>([]);
    const instanceMeshesRef = useRef<Map<string, THREE.Group>>(new Map());
    const instanceMetaRef = useRef<Map<string, PlacedObjectRecord>>(new Map());
    const ghostGroupRef = useRef<THREE.Group | null>(null);
    const selectionBoxRef = useRef<THREE.BoxHelper | null>(null);
    const cameraGoalRef = useRef<{ pos: THREE.Vector3; target: THREE.Vector3 } | null>(null);
    const isDraggingGizmoRef = useRef(false);
    const pressedKeysRef = useRef<Set<string>>(new Set());
    const dayTimeRef = useRef<number>(0.18); // Starts in radiant golden morning/day transitioning smoothly into dusk & moonlit night
    const lastPhaseEmitRef = useRef<number>(0);
    const hoverTooltipRef = useRef<HTMLDivElement | null>(null);
    const lastHoverCheckRef = useRef<number>(0);

    // Latest callbacks/state in refs for stable event listeners
    const callbacksRef = useRef({
      onSelectInstance,
      onSelectAutonomousActor,
      onTransformCommit,
      onPlaceAtPoint,
      onDoubleClickInstance,
      onTimeOfDayPhase,
    });
    callbacksRef.current = {
      onSelectInstance,
      onSelectAutonomousActor,
      onTransformCommit,
      onPlaceAtPoint,
      onDoubleClickInstance,
      onTimeOfDayPhase,
    };

    const interactionStateRef = useRef({
      placementSpec,
      groundSnap,
      previewMode,
      selectedInstanceId,
      isHubWorld,
      descentProgress,
      dayNightAutoOrbit,
      dayNightSpeed,
      manualTimeOfDay,
      environment,
    });
    interactionStateRef.current = {
      placementSpec,
      groundSnap,
      previewMode,
      selectedInstanceId,
      isHubWorld,
      descentProgress,
      dayNightAutoOrbit,
      dayNightSpeed,
      manualTimeOfDay,
      environment,
    };

    useImperativeHandle(ref, () => ({
      focusCameraPreset(preset) {
        const orbit = orbitRef.current;
        if (!orbit) return;
        if (preset === 'overview') {
          cameraGoalRef.current = {
            pos: new THREE.Vector3(...cameraInitialPos),
            target: new THREE.Vector3(...cameraInitialTarget),
          };
        } else if (preset === 'cpu') {
          cameraGoalRef.current = {
            pos: new THREE.Vector3(10.5, 8.2, 11.8),
            target: new THREE.Vector3(0, 1.4, 0),
          };
        } else if (preset === 'walk') {
          // Eye-level pedestrian exploration view (WASD / Arrow keys walk smoothly from here!)
          cameraGoalRef.current = {
            pos: new THREE.Vector3(0, 2.35, 16.5),
            target: new THREE.Vector3(0, 2.1, 0),
          };
        } else if (preset === 'agent_lee') {
          if (interactionStateRef.current.isHubWorld) {
            cameraGoalRef.current = {
              pos: new THREE.Vector3(0, 14.5, 24),
              target: new THREE.Vector3(0, 4.8, 0),
            };
          } else {
            const hoverY = 6.4;
            cameraGoalRef.current = {
              pos: new THREE.Vector3(0, hoverY + 2.8, 12.6),
              target: new THREE.Vector3(0, hoverY + 1.0, 0),
            };
          }
        } else if (preset === 'isometric') {
          cameraGoalRef.current = {
            pos: new THREE.Vector3(38, 30, 38),
            target: new THREE.Vector3(0, 2.2, 0),
          };
        } else if (preset === 'selected' && interactionStateRef.current.selectedInstanceId) {
          const mesh = instanceMeshesRef.current.get(interactionStateRef.current.selectedInstanceId);
          if (mesh) {
            const box = new THREE.Box3().setFromObject(mesh);
            const center = box.getCenter(new THREE.Vector3());
            const size = box.getSize(new THREE.Vector3());
            const dist = Math.max(4.5, Math.max(size.x, size.y, size.z) * 2.1);
            cameraGoalRef.current = {
              pos: new THREE.Vector3(center.x + dist * 0.8, center.y + dist * 0.55, center.z + dist * 0.8),
              target: center,
            };
          }
        }
      },
      frameActor(actorId, shot = 'medium') {
        const ecosystem = ecosystemRef.current;
        if (!ecosystem) return false;
        let found: THREE.Object3D | undefined;
        ecosystem.root.traverse((child) => {
          if (!found && child.userData?.autonomousActorId === actorId) found = child;
        });
        if (!found) return false;
        found.updateWorldMatrix(true, true);
        const box = new THREE.Box3().setFromObject(found);
        const center = box.getCenter(new THREE.Vector3());
        const size = box.getSize(new THREE.Vector3());
        const distanceByShot = {
          full_body: 8.5,
          medium: 5.2,
          close_up: 3.1,
          over_shoulder: 4.2,
        };
        const distance = distanceByShot[shot] * Math.max(1, Math.max(size.x, size.y, size.z) * 0.38);
        const target = center.clone();
        target.y += shot === 'close_up' ? 0.45 : 0.15;
        const radial = new THREE.Vector2(center.x, center.z);
        if (radial.lengthSq() < 0.25) radial.set(0, 1);
        radial.normalize();
        const pos = new THREE.Vector3(
          center.x + radial.x * distance,
          center.y + (shot === 'close_up' ? 1.15 : 2.2),
          center.z + radial.y * distance
        );
        if (shot === 'over_shoulder') pos.x -= distance * 0.28;
        cameraGoalRef.current = { pos, target };
        return true;
      },
      applyCinematicKeyframe(keyframe) {
        cameraGoalRef.current = {
          pos: new THREE.Vector3(...keyframe.position),
          target: new THREE.Vector3(...keyframe.target),
        };
        const camera = cameraRef.current;
        if (camera) {
          camera.fov = keyframe.fieldOfView;
          camera.updateProjectionMatrix();
        }
      },
      getObject3D(instanceId) {
        return instanceMeshesRef.current.get(instanceId) ?? null;
      },
      captureScreenshot() {
        const renderer = rendererRef.current;
        const scene = sceneRef.current;
        const camera = cameraRef.current;
        if (!renderer || !scene || !camera) return null;
        renderer.render(scene, camera);
        return renderer.domElement.toDataURL('image/png');
      },
    }));

    // 1. Initialize WebGLRenderer, Scene, RoomEnvironment, Lighting, Controls & Animation Loop ONCE
    useEffect(() => {
      const container = mountRef.current;
      if (!container) return;

      const isSoftwareGl = detectSoftwareWebGL();
      const width = container.clientWidth || window.innerWidth;
      const height = container.clientHeight || window.innerHeight;

      const scene = new THREE.Scene();
      scene.background = new THREE.Color('#030b09');
      scene.fog = null;
      sceneRef.current = scene;

      const camera = new THREE.PerspectiveCamera(46, width / height, 0.15, 560);
      camera.position.set(...cameraInitialPos);
      cameraRef.current = camera;

      const renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
      });
      renderer.setSize(width, height);
      renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.15;
      renderer.shadowMap.enabled = !isSoftwareGl;
      renderer.shadowMap.type = THREE.PCFShadowMap;
      rendererRef.current = renderer;

      textureLibrary.setMaxAnisotropy(renderer.capabilities.getMaxAnisotropy());
      container.innerHTML = '';
      container.appendChild(renderer.domElement);

      // Studio Environment Reflections (RoomEnvironment via PMREM)
      const pmrem = new THREE.PMREMGenerator(renderer);
      const roomEnv = new RoomEnvironment();
      const envRT = pmrem.fromScene(roomEnv, 0.04);
      scene.environment = envRT.texture;
      roomEnv.dispose();
      pmrem.dispose();

      // Balanced Emerald-Gold Dynamic Day/Night Architectural Lighting Rig
      const hemi = new THREE.HemisphereLight('#eaf4ff', '#17201d', 0.55);
      scene.add(hemi);

      const keyLight = new THREE.DirectionalLight('#fff2d6', 2.2);
      keyLight.position.set(22, 34, 18);
      keyLight.castShadow = !isSoftwareGl;
      keyLight.shadow.mapSize.set(2048, 2048);
      keyLight.shadow.camera.left = -46;
      keyLight.shadow.camera.right = 46;
      keyLight.shadow.camera.top = 46;
      keyLight.shadow.camera.bottom = -46;
      keyLight.shadow.camera.near = 2;
      keyLight.shadow.camera.far = 160;
      keyLight.shadow.bias = -0.0005;
      keyLight.shadow.normalBias = 0.025;
      scene.add(keyLight);

      const rimLight = new THREE.DirectionalLight('#b7d2ef', 0.28);
      rimLight.position.set(-24, 18, -22);
      scene.add(rimLight);

      // === ORBITING 3D SUN & MOON CELESTIAL DAY/NIGHT SYSTEM (Active on Motherboard & Every Attached World!) ===
      const celestialGroup = new THREE.Group();
      celestialGroup.name = 'CelestialSunMoonRig';

      // Radiant Golden Sun + Solar Corona Halo
      const sunGroup = new THREE.Group();
      const sunCore = new THREE.Mesh(
        new THREE.SphereGeometry(5.8, 28, 22),
        new THREE.MeshBasicMaterial({ color: '#fef08a', fog: false })
      );
      const sunHalo = new THREE.Mesh(
        new THREE.SphereGeometry(8.6, 24, 18),
        new THREE.MeshBasicMaterial({
          color: '#f59e0b',
          transparent: true,
          opacity: 0.32,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
          fog: false,
        })
      );
      const sunOuterGlow = new THREE.Mesh(
        new THREE.SphereGeometry(12.2, 20, 16),
        new THREE.MeshBasicMaterial({
          color: '#fbbf24',
          transparent: true,
          opacity: 0.14,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
          fog: false,
        })
      );
      sunGroup.add(sunCore, sunHalo, sunOuterGlow);
      celestialGroup.add(sunGroup);

      // Luminous Silver-Cyan Moon + Cratered Surface & Lunar Aura
      const moonCanvas = document.createElement('canvas');
      moonCanvas.width = 256;
      moonCanvas.height = 128;
      const mctx = moonCanvas.getContext('2d')!;
      mctx.fillStyle = '#cbd5e1';
      mctx.fillRect(0, 0, 256, 128);
      for (let i = 0; i < 28; i++) {
        const cx = ((i * 73) % 230) + 12;
        const cy = ((i * 41) % 104) + 12;
        const cr = 4 + (i % 5) * 3;
        mctx.fillStyle = i % 2 === 0 ? 'rgba(100,116,139,0.42)' : 'rgba(148,163,184,0.35)';
        mctx.beginPath();
        mctx.arc(cx, cy, cr, 0, Math.PI * 2);
        mctx.fill();
      }
      const moonTex = new THREE.CanvasTexture(moonCanvas);
      moonTex.colorSpace = THREE.SRGBColorSpace;

      const moonGroup = new THREE.Group();
      const moonCore = new THREE.Mesh(
        new THREE.SphereGeometry(4.4, 26, 20),
        new THREE.MeshStandardMaterial({
          map: moonTex,
          color: '#e2e8f0',
          emissive: '#93c5fd',
          emissiveIntensity: 0.9,
          roughness: 0.78,
          metalness: 0.08,
          fog: false,
        })
      );
      const moonHalo = new THREE.Mesh(
        new THREE.SphereGeometry(6.8, 22, 16),
        new THREE.MeshBasicMaterial({
          color: '#7dd3fc',
          transparent: true,
          opacity: 0.22,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
          fog: false,
        })
      );
      moonGroup.add(moonCore, moonHalo);
      celestialGroup.add(moonGroup);
      scene.add(celestialGroup);

      // Reusable Day/Night sky interpolation colors
      const colSunLight = new THREE.Color('#fff1cc');
      const colDuskLight = new THREE.Color('#f59e0b');
      const colMoonLight = new THREE.Color('#7dd3fc');
      const colWorkLight = new THREE.Color('#fff1cc');

      // Environment & World Object containers
      const envGroup = new THREE.Group();
      envGroup.name = 'EnvironmentBackdrop';
      scene.add(envGroup);
      envGroupRef.current = envGroup;

      const worldObjectsGroup = new THREE.Group();
      worldObjectsGroup.name = 'WorldPlacedObjects';
      scene.add(worldObjectsGroup);
      worldObjectsGroupRef.current = worldObjectsGroup;

      // Living Autonomous Ecosystem Container (populated per-world in effect below)
      ecosystemRef.current = null;

      // OrbitControls
      const orbit = new OrbitControls(camera, renderer.domElement);
      orbit.enableDamping = !isSoftwareGl;
      orbit.dampingFactor = 0.07;
      orbit.maxPolarAngle = Math.PI / 2 + 0.2;
      orbit.minDistance = 2.4;
      orbit.maxDistance = 260;
      orbit.target.set(...cameraInitialTarget);
      orbit.update();
      orbit.addEventListener('start', () => {
        cameraGoalRef.current = null;
      });
      orbitRef.current = orbit;

      // TransformControls (Three.js r187 uses getHelper())
      const transformControls = new TransformControls(camera, renderer.domElement);
      transformControls.setSize(0.85);
      const gizmoHelper = transformControls.getHelper();
      scene.add(gizmoHelper);
      transformRef.current = transformControls;

      transformControls.addEventListener('dragging-changed', (event) => {
        const dragging = Boolean(event.value);
        isDraggingGizmoRef.current = dragging;
        orbit.enabled = !dragging;
        if (!dragging && transformControls.object) {
          const obj = transformControls.object;
          const instanceId = obj.userData.instanceId as string | undefined;
          if (instanceId) {
            if (interactionStateRef.current.groundSnap && obj.position.y < 0) {
              obj.position.y = 0;
            }
            callbacksRef.current.onTransformCommit(
              instanceId,
              [
                Number(obj.position.x.toFixed(2)),
                Number(obj.position.y.toFixed(2)),
                Number(obj.position.z.toFixed(2)),
              ],
              [
                Number(obj.rotation.x.toFixed(3)),
                Number(obj.rotation.y.toFixed(3)),
                Number(obj.rotation.z.toFixed(3)),
              ],
              [
                Number(obj.scale.x.toFixed(2)),
                Number(obj.scale.y.toFixed(2)),
                Number(obj.scale.z.toFixed(2)),
              ]
            );
          }
        }
      });

      transformControls.addEventListener('objectChange', () => {
        if (selectionBoxRef.current) {
          selectionBoxRef.current.update();
        }
      });

      // WASD / Arrow Walkable Camera Keys
      const onWalkKeyDown = (e: KeyboardEvent) => {
        const tag = (e.target as HTMLElement | null)?.tagName;
        if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
        const k = e.key.toLowerCase();
        if (['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(k)) {
          if (!e.ctrlKey && !e.metaKey) {
            // Note: 's' without shift when an object isn't selected or arrows always walk cleanly
            if (k === 's' && interactionStateRef.current.selectedInstanceId && !interactionStateRef.current.previewMode) {
              return;
            }
            pressedKeysRef.current.add(k);
            cameraGoalRef.current = null;
          }
        }
      };
      const onWalkKeyUp = (e: KeyboardEvent) => {
        pressedKeysRef.current.delete(e.key.toLowerCase());
      };
      window.addEventListener('keydown', onWalkKeyDown);
      window.addEventListener('keyup', onWalkKeyUp);

      // Raycasting interaction
      const raycaster = new THREE.Raycaster();
      const pointer = new THREE.Vector2();
      let pointerDownPos = { x: 0, y: 0 };

      const updatePointer = (ev: PointerEvent | MouseEvent) => {
        const rect = renderer.domElement.getBoundingClientRect();
        pointer.x = ((ev.clientX - rect.left) / rect.width) * 2 - 1;
        pointer.y = -((ev.clientY - rect.top) / rect.height) * 2 + 1;
      };

      const findInstanceFromHit = (obj: THREE.Object3D | null): string | null => {
        let cur: THREE.Object3D | null = obj;
        while (cur) {
          if (cur.userData?.instanceId) return cur.userData.instanceId as string;
          cur = cur.parent;
        }
        return null;
      };

      const findAutonomousActorFromHit = (obj: THREE.Object3D | null): string | null => {
        let cur: THREE.Object3D | null = obj;
        while (cur) {
          if (cur.userData?.autonomousActorId) return cur.userData.autonomousActorId as string;
          cur = cur.parent;
        }
        return null;
      };

      const onPointerDown = (ev: PointerEvent) => {
        pointerDownPos = { x: ev.clientX, y: ev.clientY };
      };

      const hideHoverTooltip = () => {
        const el = hoverTooltipRef.current;
        if (el) el.style.opacity = '0';
      };

      const onPointerMove = (ev: PointerEvent) => {
        if (interactionStateRef.current.placementSpec && ghostGroupRef.current) {
          hideHoverTooltip();
          updatePointer(ev);
          raycaster.setFromCamera(pointer, camera);
          if (raycaster.ray.intersectPlane(_groundPlane, _hitPoint)) {
            const snap = interactionStateRef.current.groundSnap;
            const x = snap ? Math.round(_hitPoint.x * 2) / 2 : _hitPoint.x;
            const z = snap ? Math.round(_hitPoint.z * 2) / 2 : _hitPoint.z;
            ghostGroupRef.current.position.set(
              THREE.MathUtils.clamp(x, -52, 52),
              0,
              THREE.MathUtils.clamp(z, -52, 52)
            );
            ghostGroupRef.current.visible = true;
          }
          return;
        }

        // Lightweight throttled hover tooltip for world domes/spheres & roaming actors in Explore mode
        if (!interactionStateRef.current.previewMode || ev.buttons !== 0) {
          hideHoverTooltip();
          return;
        }
        const now = performance.now();
        if (now - lastHoverCheckRef.current < 45) return;
        lastHoverCheckRef.current = now;

        const tooltipEl = hoverTooltipRef.current;
        if (!tooltipEl) return;

        updatePointer(ev);
        raycaster.setFromCamera(pointer, camera);

        const rect = renderer.domElement.getBoundingClientRect();
        const tx = Math.min(rect.width - 210, Math.max(12, ev.clientX - rect.left + 14));
        const ty = Math.min(rect.height - 44, Math.max(12, ev.clientY - rect.top - 18));

        if (ecosystemRef.current) {
          const colliderHits = raycaster
            .intersectObject(ecosystemRef.current.root, true)
            .filter((hit) => String(hit.object.name || '').startsWith('SelectionCollider_'));
          for (const hit of colliderHits) {
            const actorId = findAutonomousActorFromHit(hit.object);
            if (actorId) {
              const info = ecosystemRef.current.getActorInspection(actorId);
              if (info) {
                tooltipEl.textContent = `${info.name} · ${info.role}`;
                tooltipEl.style.transform = `translate3d(${Math.round(tx)}px, ${Math.round(ty)}px, 0)`;
                tooltipEl.style.opacity = '1';
                return;
              }
            }
          }
          const autoHits = raycaster.intersectObject(ecosystemRef.current.root, true);
          for (const h of autoHits) {
            const actorId = findAutonomousActorFromHit(h.object);
            if (actorId) {
              const info = ecosystemRef.current.getActorInspection(actorId);
              if (info) {
                tooltipEl.textContent = `${info.name} · ${info.role}`;
                tooltipEl.style.transform = `translate3d(${Math.round(tx)}px, ${Math.round(ty)}px, 0)`;
                tooltipEl.style.opacity = '1';
                return;
              }
            }
          }
        }

        const targets = Array.from(instanceMeshesRef.current.values());
        const hits = raycaster.intersectObjects(targets, true);
        if (hits.length > 0) {
          const hitId = findInstanceFromHit(hits[0].object);
          if (hitId) {
            const rec = instanceMetaRef.current.get(hitId);
            if (rec) {
              if (rec.interaction.type === 'enter_world' && rec.interaction.targetWorldId) {
                tooltipEl.textContent = `${rec.interaction.label || rec.name} · Click to Enter`;
                tooltipEl.style.transform = `translate3d(${Math.round(tx)}px, ${Math.round(ty)}px, 0)`;
                tooltipEl.style.opacity = '1';
                return;
              }
              if (rec.interaction.type === 'inspect') {
                const label = rec.interaction.label || rec.name;
                const availability = rec.catalogAssetId.startsWith('motherboard-')
                  ? 'VISUAL_ONLY · Inspect'
                  : 'Inspect';
                tooltipEl.textContent = `${label} · ${availability}`;
                tooltipEl.style.transform = `translate3d(${Math.round(tx)}px, ${Math.round(ty)}px, 0)`;
                tooltipEl.style.opacity = '1';
                return;
              }
            }
          }
        }

        tooltipEl.style.opacity = '0';
      };

      const onPointerUp = (ev: PointerEvent) => {
        if (ev.button !== 0 || isDraggingGizmoRef.current) return;
        const dist = Math.hypot(ev.clientX - pointerDownPos.x, ev.clientY - pointerDownPos.y);
        if (dist > 6) return;

        updatePointer(ev);
        raycaster.setFromCamera(pointer, camera);

        if (interactionStateRef.current.placementSpec) {
          if (raycaster.ray.intersectPlane(_groundPlane, _hitPoint)) {
            const snap = interactionStateRef.current.groundSnap;
            const x = snap ? Math.round(_hitPoint.x * 2) / 2 : Number(_hitPoint.x.toFixed(2));
            const z = snap ? Math.round(_hitPoint.z * 2) / 2 : Number(_hitPoint.z.toFixed(2));
            callbacksRef.current.onPlaceAtPoint([
              THREE.MathUtils.clamp(x, -52, 52),
              0,
              THREE.MathUtils.clamp(z, -52, 52),
            ]);
          }
          return;
        }

        // First check interactive roaming citizens, bots, Agent Lee, data vehicles, and golden pills
        if (interactionStateRef.current.previewMode && ecosystemRef.current && callbacksRef.current.onSelectAutonomousActor) {
          const colliderHits = raycaster
            .intersectObject(ecosystemRef.current.root, true)
            .filter((hit) => String(hit.object.name || '').startsWith('SelectionCollider_'));
          for (const hit of colliderHits) {
            const actorId = findAutonomousActorFromHit(hit.object);
            if (actorId) {
              const info = ecosystemRef.current.getActorInspection(actorId);
              if (info) {
                callbacksRef.current.onSelectAutonomousActor(info);
                return;
              }
            }
          }
          const autoHits = raycaster.intersectObject(ecosystemRef.current.root, true);
          for (const h of autoHits) {
            const actorId = findAutonomousActorFromHit(h.object);
            if (actorId) {
              const info = ecosystemRef.current.getActorInspection(actorId);
              if (info) {
                callbacksRef.current.onSelectAutonomousActor(info);
                return;
              }
            }
          }
        }

        const targets = Array.from(instanceMeshesRef.current.values());
        const hits = raycaster.intersectObjects(targets, true);
        if (hits.length > 0) {
          const hitId = findInstanceFromHit(hits[0].object);
          callbacksRef.current.onSelectInstance(hitId);
        } else {
          callbacksRef.current.onSelectInstance(null);
        }
      };

      const onDoubleClick = (ev: MouseEvent) => {
        if (interactionStateRef.current.placementSpec) return;
        updatePointer(ev);
        raycaster.setFromCamera(pointer, camera);
        const targets = Array.from(instanceMeshesRef.current.values());
        const hits = raycaster.intersectObjects(targets, true);
        if (hits.length > 0) {
          const hitId = findInstanceFromHit(hits[0].object);
          if (hitId) {
            const rec = instanceMetaRef.current.get(hitId);
            if (rec) callbacksRef.current.onDoubleClickInstance(rec);
          }
        }
      };

      const dom = renderer.domElement;
      dom.tabIndex = 0;
      dom.setAttribute('aria-label', 'Interactive 3D LeeWay motherboard and worlds viewport');
      dom.setAttribute('role', 'application');
      dom.addEventListener('pointerdown', onPointerDown);
      dom.addEventListener('pointermove', onPointerMove);
      dom.addEventListener('pointerup', onPointerUp);
      dom.addEventListener('dblclick', onDoubleClick);

      const handleContextLost = (e: Event) => {
        e.preventDefault();
      };
      dom.addEventListener('webglcontextlost', handleContextLost);

      const resizeObserver = new ResizeObserver(() => {
        if (!container) return;
        const w = container.clientWidth || window.innerWidth;
        const h = container.clientHeight || window.innerHeight;
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
      });
      resizeObserver.observe(container);

      let disposed = false;
      let frameId = 0;
      const timer = new THREE.Timer();
      let metricsFrameCount = 0;
      let metricsSampleStartedAt = performance.now();

      function afterDraw(cb: () => void) {
        const gl = renderer.getContext() as WebGL2RenderingContext;
        if (!gl || typeof gl.fenceSync !== 'function') {
          frameId = window.setTimeout(cb, 80);
          return;
        }
        const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        gl.flush();
        const poll = () => {
          if (disposed) return;
          const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
          if (state === gl.UNSIGNALED) {
            frameId = window.setTimeout(poll, 5);
          } else {
            if (sync) gl.deleteSync(sync);
            frameId = window.setTimeout(cb, 80);
          }
        };
        frameId = window.setTimeout(poll, 5);
      }

      const tick = () => {
        if (disposed) return;
        timer.update();
        const delta = Math.min(timer.getDelta(), 0.08);
        const elapsed = timer.getElapsed();

        // === 1. SCROLL-DRIVEN DESCENDING SPACE-TO-MOTHERBOARD CAMERA ===
        const st = interactionStateRef.current;
        const isDescending = st.isHubWorld && st.descentProgress < 0.99;
        orbit.enabled = !isDraggingGizmoRef.current && !isDescending;

        if (isDescending) {
          const p = THREE.MathUtils.clamp(st.descentProgress, 0, 1);
          // Smooth S-curve easing along cinematic orbital descent spline
          const ease = p * p * (3 - 2 * p);
          const sweepX = Math.sin(p * Math.PI * 1.35) * 18 * (1 - ease);
          const camX = THREE.MathUtils.lerp(0, 0, ease) + sweepX;
          const camY = THREE.MathUtils.lerp(72, 21.5, ease);
          const camZ = THREE.MathUtils.lerp(116, 42.5, ease);
          const tgtY = THREE.MathUtils.lerp(14, 3.6, ease);
          const tgtZ = THREE.MathUtils.lerp(-18, -5.5, ease);

          const factor = 1 - Math.exp(-6.2 * delta);
          camera.position.lerp(_vec3.set(camX, camY, camZ), factor);
          orbit.target.lerp(_hitPoint.set(0, tgtY, tgtZ), factor);
        } else if (cameraGoalRef.current) {
          const factor = 1 - Math.exp(-5.5 * delta);
          camera.position.lerp(cameraGoalRef.current.pos, factor);
          orbit.target.lerp(cameraGoalRef.current.target, factor);
          if (
            camera.position.distanceTo(cameraGoalRef.current.pos) < 0.08 &&
            orbit.target.distanceTo(cameraGoalRef.current.target) < 0.08
          ) {
            cameraGoalRef.current = null;
          }
        }

        // === 2. ORBITING SUN & MOON DAY/NIGHT CYCLE (Motherboard & Every Attached World!) ===
        if (st.manualTimeOfDay !== null) {
          dayTimeRef.current = ((st.manualTimeOfDay % 1) + 1) % 1;
        } else if (st.dayNightAutoOrbit) {
          // Full 24h cycle in ~72 seconds at 1x speed
          dayTimeRef.current = (dayTimeRef.current + (delta * st.dayNightSpeed) / 72) % 1;
        }
        const tod = dayTimeRef.current;
        const orbitAngle = tod * Math.PI * 2;
        const orbitR = 96;
        const sunX = Math.cos(orbitAngle) * orbitR;
        const sunY = Math.sin(orbitAngle) * orbitR * 0.72;
        const sunZ = -34 + Math.sin(orbitAngle * 0.5) * 28;
        sunGroup.position.set(sunX, sunY, sunZ);
        moonGroup.position.set(-sunX, -sunY, -sunZ);
        sunGroup.visible = sunY > -18;
        moonGroup.visible = -sunY > -18;

        const sunElev = Math.sin(orbitAngle); // -1 midnight .. +1 high noon
        const dayFactor = THREE.MathUtils.smoothstep(sunElev, -0.22, 0.35);
        const twilightFactor = Math.max(0, 1 - Math.abs(sunElev) * 3.8);
        const nightGlow = 1 + (1 - dayFactor) * 0.6;
        nightEmissiveMaterialsRef.current.forEach((material) => {
          const baseIntensity = material.userData.dayNightBaseIntensity ?? material.emissiveIntensity;
          material.userData.dayNightBaseIntensity = baseIntensity;
          material.emissiveIntensity = baseIntensity * nightGlow;
        });

        if (sunElev >= -0.05) {
          keyLight.position.set(sunX * 0.45, Math.max(14, sunY * 0.58), sunZ * 0.45);
          colWorkLight.copy(colSunLight).lerp(colDuskLight, twilightFactor * 0.65);
          keyLight.color.copy(colWorkLight);
          keyLight.intensity = 0.22 + dayFactor * 3.78;
        } else {
          keyLight.position.set(-sunX * 0.45, Math.max(14, -sunY * 0.58), -sunZ * 0.45);
          keyLight.color.copy(colMoonLight);
          keyLight.intensity = 0.22 + dayFactor * 3.78;
        }
        hemi.intensity = 0.12 + dayFactor * 1.68;
        rimLight.intensity = 0.08 + dayFactor * 0.15;

        // Throttled phase update for HUD badge
        if (callbacksRef.current.onTimeOfDayPhase && elapsed - lastPhaseEmitRef.current > 0.75) {
          lastPhaseEmitRef.current = elapsed;
          const phase: 'dawn' | 'day' | 'dusk' | 'night' =
            tod < 0.12 || tod > 0.94
              ? 'dawn'
              : tod < 0.42
                ? 'day'
                : tod < 0.56
                  ? 'dusk'
                  : 'night';
          callbacksRef.current.onTimeOfDayPhase(phase, tod);
        }

        // Smooth WASD / Arrow walkable ground exploration
        const keys = pressedKeysRef.current;
        if (keys.size > 0 && !isDraggingGizmoRef.current && !isDescending) {
          camera.getWorldDirection(_forward);
          _forward.y = 0;
          if (_forward.lengthSq() > 0.0001) _forward.normalize();
          _right.crossVectors(_forward, camera.up).normalize();
          _moveDelta.set(0, 0, 0);
          const speed = 15 * delta;
          if (keys.has('w') || keys.has('arrowup')) _moveDelta.addScaledVector(_forward, speed);
          if (keys.has('s') || keys.has('arrowdown')) _moveDelta.addScaledVector(_forward, -speed);
          if (keys.has('d') || keys.has('arrowright')) _moveDelta.addScaledVector(_right, speed);
          if (keys.has('a') || keys.has('arrowleft')) _moveDelta.addScaledVector(_right, -speed);
          camera.position.add(_moveDelta);
          orbit.target.add(_moveDelta);
        }

        // === 3. FUNCTIONAL TRAFFIC SIGNAL CYCLE (Green 0-6s, Yellow 6-7.5s, Red 7.5-12s) ===
        const trafficCycle = elapsed % 12;
        const trafficPhase = trafficCycle < 6 ? 'green' : trafficCycle < 7.5 ? 'yellow' : 'red';
        const signalBrightness = 2.6 * (1 + (1 - dayFactor) * 0.5);
        const inactiveSignalBrightness = 0.12 + (1 - dayFactor) * 0.1;

        // Animate authored assets, GPU vortexes, traffic signals, and digital carriers.
        instanceMeshesRef.current.forEach((group, id) => {
          const meta = instanceMetaRef.current.get(id);
          if (!meta || !group.visible) return;
          const gpuNightGlow =
            meta.catalogAssetId === 'dual-integrated-gpu' ? 1 + (1 - dayFactor) * 2.1 : 1;
          const isBeingDragged =
            isDraggingGizmoRef.current && interactionStateRef.current.selectedInstanceId === id;

          group.traverse((child) => {
            const role = child.userData?.animRole;
            if (!role) return;
            if (role === 'spin') child.rotation.y += delta * 0.65;
            else if (role === 'counterSpin') child.rotation.y -= delta * 0.55;
            else if (role === 'spinZ') child.rotation.z += delta * 4.2;
            else if (role === 'spinZSlow') child.rotation.z -= delta * 1.15;
            else if (role === 'vortexSpin') child.rotation.z += delta * 2.7;
            else if (role === 'vortexCounterSpin') child.rotation.z -= delta * 1.65;
            else if (role === 'gpuVortexLight' && child instanceof THREE.PointLight) {
              const baseIntensity = child.userData.baseIntensity ?? 1;
              child.intensity =
                baseIntensity *
                (1 - dayFactor) *
                (0.72 + (Math.sin(elapsed * 4.2 + id.length) + 1) * 0.14);
            } else if (role === 'cpuPointLight' && child instanceof THREE.PointLight) {
              const baseIntensity = child.userData.baseIntensity ?? child.intensity;
              child.intensity = baseIntensity * (0.2 + dayFactor * 0.8);
            } else if (role === 'salesBillboard') {
              const textures = getSalesAdTextures();
              const offset = child.userData.adOffset ?? 0;
              const adIndex = (Math.floor(elapsed / 5.5) + offset) % textures.length;
              const faceMaterial = child.userData.faceMaterial;
              if (faceMaterial instanceof THREE.MeshStandardMaterial) {
                if (child.userData.lastAdIndex !== adIndex) {
                  faceMaterial.map = textures[adIndex];
                  faceMaterial.emissiveMap = textures[adIndex];
                  faceMaterial.needsUpdate = true;
                  child.userData.lastAdIndex = adIndex;
                }
                faceMaterial.emissiveIntensity =
                  0.35 + (1 - dayFactor) * (0.9 + Math.sin(elapsed * 2.4 + offset) * 0.12);
              }
            } else if (role === 'pulseScale') {
              if (!child.userData.baseScale) child.userData.baseScale = child.scale.x;
              const scale = child.userData.baseScale * (1 + Math.sin(elapsed * 2.2 + id.length) * 0.06);
              child.scale.setScalar(scale);
            } else if (role === 'pulseGlow' && child instanceof THREE.Mesh) {
              const materials = Array.isArray(child.material) ? child.material : [child.material];
              for (const material of materials) {
                if (!(material instanceof THREE.MeshStandardMaterial)) continue;
                const baseIntensity = child.userData.baseIntensity ?? material.emissiveIntensity;
                child.userData.baseIntensity = baseIntensity;
                material.emissiveIntensity =
                  baseIntensity *
                  (0.78 + (Math.sin(elapsed * 2.6 + id.length) + 1) * 0.16) *
                  gpuNightGlow;
              }
            } else if (role === 'vortexParticle' && child instanceof THREE.Mesh) {
              const phase =
                ((elapsed * 0.34 + (child.userData.baseAngle ?? 0) / (Math.PI * 4.4)) % 1 + 1) % 1;
              const angle = (child.userData.baseAngle ?? 0) + phase * Math.PI * 2;
              const radius = (child.userData.baseRadius ?? 0.1) * (1 - phase) + 0.035;
              child.position.set(
                Math.cos(angle) * radius,
                Math.sin(angle) * radius,
                -0.1 - (child.userData.baseDepth ?? 0) - phase * 0.24
              );
              const material = child.material;
              if (material instanceof THREE.MeshStandardMaterial) {
                material.emissiveIntensity =
                  (child.userData.baseIntensity ?? material.emissiveIntensity) *
                  (0.72 + (Math.sin(elapsed * 4.1 + id.length) + 1) * 0.16) *
                  gpuNightGlow;
              }
            } else if (role === 'billboardCamera') {
              // Keep the Fire Logo coin dead-center in the CPU and always upright facing the viewer from any angle
              camera.getWorldQuaternion(_bbCamQuat);
              if (child.parent) {
                child.parent.getWorldQuaternion(_bbParentQuat);
                child.quaternion.copy(_bbParentQuat).invert().multiply(_bbCamQuat);
              } else {
                child.quaternion.copy(_bbCamQuat);
              }
              if (child.userData.baseY === undefined) child.userData.baseY = child.position.y;
              child.position.y = child.userData.baseY + Math.sin(elapsed * 1.65) * 0.1;
            } else if (role === 'floatCore') {
              if (child.userData.baseY === undefined) child.userData.baseY = child.position.y;
              child.position.y = child.userData.baseY + Math.sin(elapsed * 2.1 + id.length) * 0.14;
            } else if (role === 'trafficRed' && child instanceof THREE.Mesh) {
              (child.material as THREE.MeshStandardMaterial).emissiveIntensity =
                trafficPhase === 'red' ? signalBrightness : inactiveSignalBrightness;
            } else if (role === 'trafficYellow' && child instanceof THREE.Mesh) {
              (child.material as THREE.MeshStandardMaterial).emissiveIntensity =
                trafficPhase === 'yellow' ? signalBrightness : inactiveSignalBrightness;
            } else if (role === 'trafficGreen' && child instanceof THREE.Mesh) {
              (child.material as THREE.MeshStandardMaterial).emissiveIntensity =
                trafficPhase === 'green' ? signalBrightness : inactiveSignalBrightness;
            }
          });

          if (!isBeingDragged) {
            if (meta.animation === 'hover') {
              group.position.y = meta.position[1] + Math.sin(elapsed * 1.8 + meta.position[0] * 0.25) * 0.22;
            } else if (meta.animation === 'carrier_glide') {
              group.position.y = meta.position[1] + Math.sin(elapsed * 2.6 + meta.position[0]) * 0.16;
              // Digital Data Carriers obey traffic lights: advance smoothly on green, yield at red!
              if (group.userData.carrierOffset === undefined) group.userData.carrierOffset = 0;
              if (trafficPhase !== 'red') {
                const spd = trafficPhase === 'yellow' ? 0.65 : 1.5;
                group.userData.carrierOffset = ((group.userData.carrierOffset as number) + delta * spd) % (Math.PI * 2);
              }
              group.position.z = meta.position[2] + Math.sin(group.userData.carrierOffset as number) * 2.2;
            } else if (meta.animation === 'rotate') {
              if (interactionStateRef.current.selectedInstanceId !== id) {
                group.rotation.y = meta.rotation[1] + elapsed * 0.18;
              }
            }
          }
        });

        // Advance living autonomous ecosystem with live time-of-day dynamic road traffic
        if (ecosystemRef.current) {
          ecosystemRef.current.update(delta, elapsed, trafficPhase, dayFactor, tod);
          const snapshotWindow = window as Window & {
            __LEEWAY_ACTOR_SNAPSHOT__?: {
              worldId: string;
              actorId: string;
              kind: string;
              name: string;
              visible: boolean;
              position: [number, number, number];
            }[];
          };
          snapshotWindow.__LEEWAY_ACTOR_SNAPSHOT__ = ecosystemRef.current.getActorSnapshot();
          const projectWindow = window as Window & {
            __LEEWAY_PROJECT_WORLD_POINT__?: (position: [number, number, number]) => { x: number; y: number; visible: boolean } | null;
          };
          projectWindow.__LEEWAY_PROJECT_WORLD_POINT__ = (position) => {
            const point = new THREE.Vector3(position[0], position[1], position[2]).project(camera);
            if (point.z < -1 || point.z > 1) return null;
            const rect = renderer.domElement.getBoundingClientRect();
            return {
              x: rect.left + (point.x * 0.5 + 0.5) * rect.width,
              y: rect.top + (-point.y * 0.5 + 0.5) * rect.height,
              visible: point.z >= -1 && point.z <= 1,
            };
          };
          const diagnosticWindow = window as Window & {
            __LEEWAY_ACTOR_RAY_DIAGNOSTICS__?: (actorId: string) => {
              screen: { x: number; y: number } | null;
              intersections: string[];
            } | null;
          };
          diagnosticWindow.__LEEWAY_ACTOR_RAY_DIAGNOSTICS__ = (actorId) => {
            let collider: THREE.Object3D | null = null;
            ecosystemRef.current?.root.traverse((child) => {
              if (!collider && child.userData?.autonomousActorId === actorId) collider = child;
            });
            if (!collider) return null;
            const box = new THREE.Box3().setFromObject(collider);
            const center = box.getCenter(new THREE.Vector3());
            center.project(camera);
            if (center.z < -1 || center.z > 1) return null;
            const rect = renderer.domElement.getBoundingClientRect();
            const screen = {
              x: rect.left + (center.x * 0.5 + 0.5) * rect.width,
              y: rect.top + (-center.y * 0.5 + 0.5) * rect.height,
            };
            const pointer = new THREE.Vector2(
              ((screen.x - rect.left) / rect.width) * 2 - 1,
              -((screen.y - rect.top) / rect.height) * 2 + 1
            );
            const raycaster = new THREE.Raycaster();
            raycaster.setFromCamera(pointer, camera);
            const hits = raycaster.intersectObject(ecosystemRef.current!.root, true);
            const intersections: string[] = [];
            for (const hit of hits) {
              let cur: THREE.Object3D | null = hit.object;
              while (cur) {
                if (cur.userData?.autonomousActorId) {
                  intersections.push(cur.userData.autonomousActorId as string);
                  break;
                }
                cur = cur.parent;
              }
            }
            return { screen, intersections: [...new Set(intersections)] };
          };
          const frameWindow = window as Window & {
            __LEEWAY_FRAME_ACTOR__?: (
              actorId: string,
              shot?: 'full_body' | 'medium' | 'close_up' | 'over_shoulder'
            ) => boolean;
          };
          frameWindow.__LEEWAY_FRAME_ACTOR__ = (actorId, shot = 'medium') => {
            let found: THREE.Object3D | undefined;
            ecosystemRef.current?.root.traverse((child) => {
              if (!found && child.userData?.autonomousActorId === actorId) found = child;
            });
            if (!found) return false;
            found.updateWorldMatrix(true, true);
            const box = new THREE.Box3().setFromObject(found);
            const center = box.getCenter(new THREE.Vector3());
            const size = box.getSize(new THREE.Vector3());
            const distanceByShot = {
              full_body: 8.5,
              medium: 5.2,
              close_up: 3.1,
              over_shoulder: 4.2,
            };
            const distance = distanceByShot[shot] * Math.max(1, Math.max(size.x, size.y, size.z) * 0.38);
            const target = center.clone();
            target.y += shot === 'close_up' ? 0.45 : 0.15;
            const radial = new THREE.Vector2(center.x, center.z);
            if (radial.lengthSq() < 0.25) radial.set(0, 1);
            radial.normalize();
            const pos = new THREE.Vector3(
              center.x + radial.x * distance,
              center.y + (shot === 'close_up' ? 1.15 : 2.2),
              center.z + radial.y * distance
            );
            if (shot === 'over_shoulder') pos.x -= distance * 0.28;
            cameraGoalRef.current = { pos, target };
            return true;
          };
          const cinematicWindow = window as Window & {
            __LEEWAY_APPLY_CINEMATIC_KEYFRAME__?: (frame: {
              position: [number, number, number];
              target: [number, number, number];
              fieldOfView: number;
            }) => void;
          };
          cinematicWindow.__LEEWAY_APPLY_CINEMATIC_KEYFRAME__ = (frame) => {
            cameraGoalRef.current = {
              pos: new THREE.Vector3(...frame.position),
              target: new THREE.Vector3(...frame.target),
            };
            camera.fov = frame.fieldOfView;
            camera.updateProjectionMatrix();
          };
        }

        // Slow cosmic sky motion & orbiting golden-cyan foreground light shuttles
        const stars = envGroup.getObjectByName('CosmicStarfield');
        if (stars) stars.rotation.y = elapsed * 0.01;
        const planet = envGroup.getObjectByName('CosmicEmeraldPlanet');
        if (planet) planet.rotation.y = elapsed * 0.025;
        const nebula = envGroup.getObjectByName('CosmicNebula');
        if (nebula) nebula.rotation.z = 0.35 + elapsed * 0.015;
        const shuttleRing = envGroup.getObjectByName('ForegroundLightShuttles');
        if (shuttleRing) shuttleRing.rotation.y = elapsed * 0.22;

        orbit.update();
        renderer.render(scene, camera);
        metricsFrameCount += 1;
        const metricsNow = performance.now();
        if (metricsNow - metricsSampleStartedAt >= 1000) {
          const fps = metricsFrameCount / Math.max(0.001, (metricsNow - metricsSampleStartedAt) / 1000);
          const metricsWindow = window as Window & {
            __LEEWAY_RENDERER_METRICS__?: {
              fps: number;
              drawCalls: number;
              triangles: number;
              geometries: number;
              textures: number;
              elapsedSeconds: number;
            };
          };
          metricsWindow.__LEEWAY_RENDERER_METRICS__ = {
            fps: Math.round(fps * 10) / 10,
            drawCalls: renderer.info.render.calls,
            triangles: renderer.info.render.triangles,
            geometries: renderer.info.memory.geometries,
            textures: renderer.info.memory.textures,
            elapsedSeconds: Math.round(elapsed * 10) / 10,
          };
          metricsFrameCount = 0;
          metricsSampleStartedAt = metricsNow;
        }

        // === 4. ZERO-OVERLAP 3D-TO-2D PORTAL LABEL PROJECTION ===
        const viewW = renderer.domElement.clientWidth || width;
        const viewH = renderer.domElement.clientHeight || height;
        const showLabelsNow = !st.isHubWorld || st.descentProgress >= 0.72;

        interface ProjectedPill {
          el: HTMLButtonElement;
          sx: number;
          sy: number;
          depth: number;
        }
        const visiblePills: ProjectedPill[] = [];

        portalLabelRefs.current.forEach((btnEl, instId) => {
          const objGroup = instanceMeshesRef.current.get(instId);
          const meta = instanceMetaRef.current.get(instId);
          if (!showLabelsNow || !objGroup || !meta || !objGroup.visible) {
            btnEl.style.opacity = '0';
            btnEl.style.pointerEvents = 'none';
            return;
          }
          const yLift =
            meta.catalogAssetId === 'orbital-sphere-world'
              ? 5.2
              : meta.catalogAssetId === 'sovereign-world-dome'
                ? 3.4
                : 4.6;
          _vec3.set(objGroup.position.x, objGroup.position.y + yLift, objGroup.position.z);
          _vec3.project(camera);
          const behindCamera = _vec3.z > 1 || _vec3.z < -1;
          const sx = (_vec3.x * 0.5 + 0.5) * viewW;
          const sy = (-_vec3.y * 0.5 + 0.5) * viewH;
          const outOfBounds = sx < 24 || sx > viewW - 24 || sy < 64 || sy > viewH - 68;
          if (behindCamera || outOfBounds) {
            btnEl.style.opacity = '0';
            btnEl.style.pointerEvents = 'none';
          } else {
            visiblePills.push({ el: btnEl, sx, sy, depth: _vec3.z });
          }
        });

        // Fast 2D screen-space vertical separation so pills never collide or cover each other
        visiblePills.sort((a, b) => a.sy - b.sy);
        for (let i = 1; i < visiblePills.length; i++) {
          for (let j = 0; j < i; j++) {
            const dx = Math.abs(visiblePills[i].sx - visiblePills[j].sx);
            const dy = visiblePills[i].sy - visiblePills[j].sy;
            if (dx < 118 && dy < 25) {
              visiblePills[i].sy = visiblePills[j].sy + 26;
            }
          }
        }
        visiblePills.forEach((p) => {
          const clampedY = Math.min(viewH - 66, Math.max(66, p.sy));
          p.el.style.opacity = '1';
          p.el.style.pointerEvents = 'auto';
          p.el.style.transform = `translate3d(${p.sx.toFixed(1)}px, ${clampedY.toFixed(1)}px, 0) translate(-50%, -100%)`;
        });

        if (isSoftwareGl) {
          afterDraw(tick);
        } else {
          frameId = requestAnimationFrame(tick);
        }
      };

      tick();

      return () => {
        disposed = true;
        cancelAnimationFrame(frameId);
        clearTimeout(frameId);
        resizeObserver.disconnect();
        window.removeEventListener('keydown', onWalkKeyDown);
        window.removeEventListener('keyup', onWalkKeyUp);
        dom.removeEventListener('pointerdown', onPointerDown);
        dom.removeEventListener('pointermove', onPointerMove);
        dom.removeEventListener('pointerup', onPointerUp);
        dom.removeEventListener('dblclick', onDoubleClick);
        dom.removeEventListener('webglcontextlost', handleContextLost);
        transformControls.dispose();
        orbit.dispose();
        envRT.dispose();
        ecosystemRef.current?.dispose();
        ecosystemRef.current = null;
        disposeObjectTree(scene);
        renderer.dispose();
      };
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    // 2. Rebuild Environment Backdrop & Ground Plane when world environment changes
    useEffect(() => {
      const scene = sceneRef.current;
      const envGroup = envGroupRef.current;
      if (!scene || !envGroup) return;

      while (envGroup.children.length > 0) {
        const c = envGroup.children[0];
        envGroup.remove(c);
        disposeObjectTree(c);
      }
      nightEmissiveMaterialsRef.current = [];
      const trackNightEmissive = (material: THREE.MeshStandardMaterial) => {
        material.userData.dayNightBaseIntensity = material.emissiveIntensity;
        nightEmissiveMaterialsRef.current.push(material);
      };

      if (environment === 'motherboard_cosmos') {
        scene.background = new THREE.Color('#030b09');
        scene.fog = null;

        // 1. Monumental Beveled Emerald-Gold Silicon Motherboard City Deck (132m × 132m)
        const pcbTex = textureLibrary.getMotherboardPcb(18);
        const deckMat = new THREE.MeshStandardMaterial({
          color: '#ffffff',
          map: pcbTex.map,
          emissive: '#ffffff',
          emissiveMap: pcbTex.emissiveMap,
          emissiveIntensity: 0.78,
          roughnessMap: pcbTex.roughnessMap,
          bumpMap: pcbTex.bumpMap,
          bumpScale: 0.04,
          roughness: 0.38,
          metalness: 0.56,
        });
        trackNightEmissive(deckMat);
        const edgeMat = new THREE.MeshStandardMaterial({
          color: '#06201a',
          metalness: 0.68,
          roughness: 0.32,
        });
        const boardDeck = new THREE.Mesh(
          new THREE.BoxGeometry(132, 1.4, 132),
          [edgeMat, edgeMat, deckMat, edgeMat, edgeMat, edgeMat]
        );
        boardDeck.position.y = -0.72;
        boardDeck.receiveShadow = true;
        envGroup.add(boardDeck);

        // Gold PCIe Edge Connector Pins framing the outer Motherboard City perimeter
        const goldPinMat = new THREE.MeshStandardMaterial({
          color: '#f5c352',
          emissive: '#92400e',
          emissiveIntensity: 0.38,
          metalness: 0.94,
          roughness: 0.16,
        });
        const pinsPerEdge = 44;
        const edgePinMesh = new THREE.InstancedMesh(
          new THREE.BoxGeometry(0.9, 0.22, 2.4),
          goldPinMat,
          pinsPerEdge * 4
        );
        const pinDummy = new THREE.Object3D();
        let pIdx = 0;
        for (let i = 0; i < pinsPerEdge; i++) {
          const t = -58 + (i / (pinsPerEdge - 1)) * 116;
          pinDummy.position.set(t, 0.02, 65.4);
          pinDummy.rotation.set(0, 0, 0);
          pinDummy.updateMatrix();
          edgePinMesh.setMatrixAt(pIdx++, pinDummy.matrix);

          pinDummy.position.set(t, 0.02, -65.4);
          pinDummy.rotation.set(0, 0, 0);
          pinDummy.updateMatrix();
          edgePinMesh.setMatrixAt(pIdx++, pinDummy.matrix);

          pinDummy.position.set(65.4, 0.02, t);
          pinDummy.rotation.set(0, Math.PI / 2, 0);
          pinDummy.updateMatrix();
          edgePinMesh.setMatrixAt(pIdx++, pinDummy.matrix);

          pinDummy.position.set(-65.4, 0.02, t);
          pinDummy.rotation.set(0, Math.PI / 2, 0);
          pinDummy.updateMatrix();
          edgePinMesh.setMatrixAt(pIdx++, pinDummy.matrix);
        }
        edgePinMesh.instanceMatrix.needsUpdate = true;
        edgePinMesh.computeBoundingSphere();
        envGroup.add(edgePinMesh);

        // Stacked Layered Gold Edge Busbars along all 4 beveled PCB sides (image_243e4ea8.png detail)
        const stackedGoldMat = new THREE.MeshStandardMaterial({
          color: '#f59e0b',
          emissive: '#d97706',
          emissiveIntensity: 0.78,
          metalness: 0.94,
          roughness: 0.16,
        });
        trackNightEmissive(stackedGoldMat);
        for (let layer = 0; layer < 4; layer++) {
          const ly = -0.18 - layer * 0.34;
          const span = 132.45 + layer * 0.14;
          const nBar = new THREE.Mesh(new THREE.BoxGeometry(span, 0.11, 0.22), stackedGoldMat);
          nBar.position.set(0, ly, -66.12);
          const sBar = new THREE.Mesh(new THREE.BoxGeometry(span, 0.11, 0.22), stackedGoldMat);
          sBar.position.set(0, ly, 66.12);
          const eBar = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.11, span), stackedGoldMat);
          eBar.position.set(66.12, ly, 0);
          const wBar = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.11, span), stackedGoldMat);
          wBar.position.set(-66.12, ly, 0);
          envGroup.add(nBar, sBar, eBar, wBar);
        }

        // Luminous Sovereign Gold & Emerald Arterial Circuit Bus Network
        const goldBusMat = new THREE.MeshStandardMaterial({
          color: '#f5c352',
          emissive: '#f59e0b',
          emissiveIntensity: 1.4,
          metalness: 0.8,
          roughness: 0.18,
        });
        const emeraldBusMat = new THREE.MeshStandardMaterial({
          color: '#34d399',
          emissive: '#10b981',
          emissiveIntensity: 1.35,
          metalness: 0.65,
          roughness: 0.2,
        });
        trackNightEmissive(goldBusMat);
        trackNightEmissive(emeraldBusMat);

        if (isHubWorld) {
          // Concentric Gold & Emerald Bus Rings connecting all 16 Sovereign World Domes
          for (const [ringRadius, tubeR, mat] of [
            [11.6, 0.13, goldBusMat],
            [26.2, 0.19, goldBusMat],
            [27.0, 0.09, emeraldBusMat],
            [31.2, 0.14, goldBusMat],
          ] as const) {
            const octRing = new THREE.Mesh(
              new THREE.TorusGeometry(ringRadius, tubeR, 8, 16),
              mat
            );
            octRing.rotation.x = Math.PI / 2;
            octRing.position.y = 0.04;
            envGroup.add(octRing);
          }

          // 16 Radiant Gold & World-Accent Circuit Spokes wiring the Central LeeWay CPU to every World Dome
          SOVEREIGN_WORLD_RING.forEach((spec) => {
            const rad = (spec.angleDeg * Math.PI) / 180;
            const spokeLen = spec.radius - 5.6;
            const midR = 5.6 + spokeLen * 0.5;
            const spoke = new THREE.Mesh(
              new THREE.BoxGeometry(0.22, 0.05, spokeLen),
              goldBusMat
            );
            spoke.position.set(Math.sin(rad) * midR, 0.035, -Math.cos(rad) * midR);
            spoke.rotation.y = -rad;
            envGroup.add(spoke);

            const accentMat = new THREE.MeshStandardMaterial({
              color: spec.accentColor,
              emissive: spec.accentColor,
              emissiveIntensity: 1.4,
            });
            const fiber = new THREE.Mesh(
              new THREE.BoxGeometry(0.08, 0.045, spokeLen * 0.92),
              accentMat
            );
            const perpX = Math.cos(rad) * 0.28;
            const perpZ = Math.sin(rad) * 0.28;
            fiber.position.set(Math.sin(rad) * midR + perpX, 0.04, -Math.cos(rad) * midR + perpZ);
            fiber.rotation.y = -rad;
            envGroup.add(fiber);
          });

          // Keep the CPU socket illuminated without washing out its center emblem.
          const cpuPointLight = new THREE.PointLight('#fbbf24', 3.5, 28, 2);
          cpuPointLight.position.set(0, 6.2, 0);
          cpuPointLight.userData.animRole = 'cpuPointLight';
          cpuPointLight.userData.baseIntensity = cpuPointLight.intensity;
          envGroup.add(cpuPointLight);

          // Parallel glowing golden bus-trace bars radiating from all 4 edges of the CPU
          for (let t = -3; t <= 3; t++) {
            const offset = t * 0.72;
            const barN = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.06, 7.2), goldBusMat);
            barN.position.set(offset, 0.045, -7.8);
            const barS = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.06, 7.2), goldBusMat);
            barS.position.set(offset, 0.045, 7.8);
            const barE = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.06, 0.18), goldBusMat);
            barE.position.set(7.8, 0.045, offset);
            const barW = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.06, 0.18), goldBusMat);
            barW.position.set(-7.8, 0.045, offset);
            envGroup.add(barN, barS, barE, barW);
          }

          // Two Sleek Orbiting Gold-and-Cyan Light Shuttles with curved energy trails (image_6af13174.png foreground)
          const shuttleRing = new THREE.Group();
          shuttleRing.name = 'ForegroundLightShuttles';
          const hullMat = new THREE.MeshStandardMaterial({
            color: '#d49a2a',
            emissive: '#92400e',
            emissiveIntensity: 0.45,
            metalness: 0.92,
            roughness: 0.18,
          });
          const thrusterMat = new THREE.MeshStandardMaterial({
            color: '#67e8f9',
            emissive: '#06b6d4',
            emissiveIntensity: 2.2,
          });
          for (let s = 0; s < 2; s++) {
            const ang = s * Math.PI + 0.55;
            const r = 30.8;
            const craft = new THREE.Group();
            const hull = new THREE.Mesh(new THREE.CapsuleGeometry(0.42, 2.2, 6, 12), hullMat);
            hull.rotation.x = Math.PI / 2;
            craft.add(hull);
            const canopy = new THREE.Mesh(new THREE.SphereGeometry(0.36, 12, 10), thrusterMat);
            canopy.scale.set(0.95, 0.55, 1.9);
            canopy.position.set(0, 0.22, 0.25);
            craft.add(canopy);
            const trail = new THREE.Mesh(
              new THREE.ConeGeometry(0.36, 4.8, 10),
              new THREE.MeshBasicMaterial({
                color: '#38bdf8',
                transparent: true,
                opacity: 0.35,
                blending: THREE.AdditiveBlending,
                depthWrite: false,
              })
            );
            trail.rotation.x = -Math.PI / 2;
            trail.position.set(0, 0, -3.4);
            craft.add(trail);
            craft.position.set(Math.sin(ang) * r, 3.8 + s * 1.4, Math.cos(ang) * r);
            craft.rotation.y = ang + Math.PI / 2;
            shuttleRing.add(craft);
          }
          envGroup.add(shuttleRing);

          // Keep the CPU emblem clear by starting the energy pillars above its face.
          const cpuBeam = new THREE.Mesh(
            new THREE.CylinderGeometry(0.65, 1.35, 36.8, 24, 1, true),
            new THREE.MeshBasicMaterial({
              color: '#fde68a',
              transparent: true,
              opacity: 0.045,
              blending: THREE.AdditiveBlending,
              side: THREE.DoubleSide,
              depthWrite: false,
            })
          );
          cpuBeam.position.set(0, 24.6, 0);
          envGroup.add(cpuBeam);

          const innerEmeraldBeam = new THREE.Mesh(
            new THREE.CylinderGeometry(0.28, 0.75, 30, 16, 1, true),
            new THREE.MeshBasicMaterial({
              color: '#10b981',
              transparent: true,
              opacity: 0.04,
              blending: THREE.AdditiveBlending,
              side: THREE.DoubleSide,
              depthWrite: false,
            })
          );
          innerEmeraldBeam.position.set(0, 22, 0);
          envGroup.add(innerEmeraldBeam);
        } else {
          // Concentric square avenues for nested motherboard-themed sub-worlds (IDE, Diagnostics, Foundry, Logistics)
          for (const [halfSpan, mat, width] of [
            [11.0, goldBusMat, 0.22],
            [26.5, emeraldBusMat, 0.26],
            [44.0, goldBusMat, 0.28],
          ] as const) {
            const hGeo = new THREE.BoxGeometry(halfSpan * 2, 0.04, width);
            const vGeo = new THREE.BoxGeometry(width, 0.04, halfSpan * 2);
            const n = new THREE.Mesh(hGeo, mat);
            n.position.set(0, 0.015, -halfSpan);
            const s = new THREE.Mesh(hGeo, mat);
            s.position.set(0, 0.015, halfSpan);
            const e = new THREE.Mesh(vGeo, mat);
            e.position.set(halfSpan, 0.015, 0);
            const w = new THREE.Mesh(vGeo, mat);
            w.position.set(-halfSpan, 0.015, 0);
            envGroup.add(n, s, e, w);
          }
        }

        // 2. Dense 360-Degree Emerald & Sovereign Gold Outer Motherboard City Skyline (radius 33..62m)
        const glassTexEmerald = textureLibrary.getArchitecturalGlass('#10b981');
        const glassTexGold = textureLibrary.getArchitecturalGlass('#f59e0b');
        const skyMatEmerald = new THREE.MeshStandardMaterial({
          color: '#b8f2e0',
          map: glassTexEmerald.map,
          emissive: '#ffffff',
          emissiveMap: glassTexEmerald.emissiveMap,
          emissiveIntensity: 1.12,
          roughness: 0.22,
          metalness: 0.74,
        });
        const skyMatGold = new THREE.MeshStandardMaterial({
          color: '#f7ebd4',
          map: glassTexGold.map,
          emissive: '#ffffff',
          emissiveMap: glassTexGold.emissiveMap,
          emissiveIntensity: 1.08,
          roughness: 0.24,
          metalness: 0.72,
        });
        const crownMat = new THREE.MeshStandardMaterial({
          color: '#0e1e1a',
          metalness: 0.85,
          roughness: 0.22,
        });
        const beaconMat = new THREE.MeshStandardMaterial({
          color: '#fbbf24',
          emissive: '#f59e0b',
          emissiveIntensity: 1.95,
        });
        trackNightEmissive(skyMatEmerald);
        trackNightEmissive(skyMatGold);
        trackNightEmissive(beaconMat);

        const emeraldTowers: { x: number; z: number; w: number; h: number; d: number }[] = [];
        const goldTowers: { x: number; z: number; w: number; h: number; d: number }[] = [];
        const smdBlocks: { x: number; z: number; w: number; h: number; d: number }[] = [];

        // Build intentional Architectural Building Clusters strictly inside road-framed city blocks!
        const step = 4.25;
        for (let gx = -56; gx <= 56; gx += step) {
          for (let gz = -56; gz <= 56; gz += step) {
            const rawDist = Math.hypot(gx, gz);
            if (rawDist < 34.5) continue;
            const hash = Math.abs(Math.sin(gx * 12.9898 + gz * 78.233) * 43758.5453) % 1;
            // Cluster density wave: some blocks pack dense skyscraper clusters, others leave open civic breathing plazas
            const clusterWave = Math.sin(gx * 0.14) * Math.cos(gz * 0.14);
            if (clusterWave < -0.35 && hash < 0.55) continue;
            if (hash < 0.16) continue;

            const jx = gx + (hash - 0.5) * 0.85;
            const jz = gz + (((hash * 7.3) % 1) - 0.5) * 0.85;
            const w = 2.0 + ((hash * 3.7) % 1) * 1.65;
            const d = 2.0 + ((hash * 5.1) % 1) * 1.65;
            const footR = Math.hypot(w, d) * 0.54;

            // Guarantee ZERO overlap with ANY highway, collector avenue, beltway, diagonal, or local cluster lane!
            if (!isPointClearOfPlannedRoads(jx, jz, footR, true)) continue;

            const dist = Math.hypot(jx, jz);
            const heightFactor = dist < 48 ? 1.08 : 0.72;
            const h = (5.0 + ((hash * 11.3) % 1) * 15.5) * heightFactor;

            if (hash > 0.84) {
              smdBlocks.push({ x: jx, z: jz, w: w * 1.05, h: 1.8 + ((hash * 4.1) % 2.4), d: d * 1.05 });
            } else if ((Math.floor(gx * 0.5 + gz * 0.5) & 1) === 0) {
              emeraldTowers.push({ x: jx, z: jz, w, h, d });
            } else {
              goldTowers.push({ x: jx, z: jz, w, h, d });
            }
          }
        }

        const unitBox = new THREE.BoxGeometry(1, 1, 1);
        const bDummy = new THREE.Object3D();

        const buildTowerInstanced = (
          list: { x: number; z: number; w: number; h: number; d: number }[],
          mat: THREE.Material
        ) => {
          if (list.length === 0) return;
          const mesh = new THREE.InstancedMesh(unitBox, mat, list.length);
          const roof = new THREE.InstancedMesh(unitBox, crownMat, list.length);
          const spire = new THREE.InstancedMesh(unitBox, beaconMat, list.length);
          list.forEach((t, i) => {
            bDummy.position.set(t.x, t.h * 0.5, t.z);
            bDummy.scale.set(t.w, t.h, t.d);
            bDummy.rotation.set(0, 0, 0);
            bDummy.updateMatrix();
            mesh.setMatrixAt(i, bDummy.matrix);

            bDummy.position.set(t.x, t.h + 0.45, t.z);
            bDummy.scale.set(t.w * 0.68, 0.9, t.d * 0.68);
            bDummy.updateMatrix();
            roof.setMatrixAt(i, bDummy.matrix);

            bDummy.position.set(t.x, t.h + 1.05, t.z);
            bDummy.scale.set(t.w * 0.52, 0.14, t.d * 0.52);
            bDummy.updateMatrix();
            spire.setMatrixAt(i, bDummy.matrix);
          });
          mesh.instanceMatrix.needsUpdate = true;
          roof.instanceMatrix.needsUpdate = true;
          spire.instanceMatrix.needsUpdate = true;
          mesh.computeBoundingSphere();
          roof.computeBoundingSphere();
          spire.computeBoundingSphere();
          envGroup.add(mesh, roof, spire);
        };

        buildTowerInstanced(emeraldTowers, skyMatEmerald);
        buildTowerInstanced(goldTowers, skyMatGold);

        if (smdBlocks.length > 0) {
          const icBody = new THREE.InstancedMesh(unitBox, crownMat, smdBlocks.length);
          const icTrim = new THREE.InstancedMesh(unitBox, goldPinMat, smdBlocks.length);
          smdBlocks.forEach((s, i) => {
            bDummy.position.set(s.x, s.h * 0.5, s.z);
            bDummy.scale.set(s.w, s.h, s.d);
            bDummy.rotation.set(0, 0, 0);
            bDummy.updateMatrix();
            icBody.setMatrixAt(i, bDummy.matrix);

            bDummy.position.set(s.x, 0.25, s.z);
            bDummy.scale.set(s.w + 0.35, 0.45, s.d + 0.35);
            bDummy.updateMatrix();
            icTrim.setMatrixAt(i, bDummy.matrix);
          });
          icBody.instanceMatrix.needsUpdate = true;
          icTrim.instanceMatrix.needsUpdate = true;
          icBody.computeBoundingSphere();
          icTrim.computeBoundingSphere();
          envGroup.add(icBody, icTrim);
        }

        // Rich PCB Circuitry + Lush Multi-Layered Grass & Botanical Terraces on Motherboard & Sub-Worlds
        addRichCircuitryNetwork(envGroup, isHubWorld, trackNightEmissive);
        addLayeredGrassAndBotanicalLandscaping(envGroup, isHubWorld, !isHubWorld);
        if (!isHubWorld) {
          addSubWorldBuildingsAndHomes(
            envGroup,
            ORBITAL_SPHERE_WORLDS.some((ow) => ow.id === worldId),
            trackNightEmissive
          );
        }

        // Cosmic emerald ringed planet, spiral nebula & sphere-encased floating sky islands
        addCosmicSkyElements(envGroup, true);
      } else if (environment === 'employment_campus') {
        scene.background = new THREE.Color('#09241e');
        scene.fog = new THREE.FogExp2('#09241e', 0.0044);

        const groundTex = textureLibrary.getNaturalGround();
        const groundMat = new THREE.MeshStandardMaterial({
          color: '#347d54',
          map: groundTex.map,
          bumpMap: groundTex.bumpMap,
          bumpScale: 0.05,
          roughness: 0.86,
          metalness: 0.04,
        });
        const ground = new THREE.Mesh(new THREE.CircleGeometry(43, 64), groundMat);
        ground.rotation.x = -Math.PI / 2;
        ground.position.y = -0.02;
        ground.receiveShadow = true;
        envGroup.add(ground);

        // Polished emerald-slate architectural plaza with sovereign gold perimeter ring
        const concrete = textureLibrary.getConcreteStucco();
        const plazaMat = new THREE.MeshStandardMaterial({
          color: '#2d4b45',
          map: concrete.map,
          roughness: 0.48,
          metalness: 0.2,
        });
        const plaza = new THREE.Mesh(new THREE.CircleGeometry(12.2, 48), plazaMat);
        plaza.rotation.x = -Math.PI / 2;
        plaza.position.y = 0.008;
        plaza.receiveShadow = true;
        envGroup.add(plaza);

        const plazaRing = new THREE.Mesh(
          new THREE.TorusGeometry(12.2, 0.14, 10, 64),
          new THREE.MeshStandardMaterial({
            color: '#f5c352',
            emissive: '#f59e0b',
            emissiveIntensity: 0.95,
            metalness: 0.9,
            roughness: 0.18,
          })
        );
        plazaRing.rotation.x = Math.PI / 2;
        plazaRing.position.y = 0.025;
        envGroup.add(plazaRing);

        // Flush ground circuitry, 4-layer lush grass, surrounding buildings & seamless horizon
        addRichCircuitryNetwork(envGroup, false, trackNightEmissive);
        addLayeredGrassAndBotanicalLandscaping(envGroup, false, true);
        addSubWorldBuildingsAndHomes(
          envGroup,
          ORBITAL_SPHERE_WORLDS.some((ow) => ow.id === worldId),
          trackNightEmissive
        );
        addMotherboardHorizonMirror(envGroup);
        addCosmicSkyElements(envGroup, true);
      } else {
        scene.background = new THREE.Color('#081f1b');
        scene.fog = new THREE.FogExp2('#081f1b', 0.0042);

        const naturalGround = textureLibrary.getNaturalGround();
        const discMat = new THREE.MeshStandardMaterial({
          color: '#286446',
          map: naturalGround.map,
          bumpMap: naturalGround.bumpMap,
          bumpScale: 0.05,
          metalness: 0.08,
          roughness: 0.84,
        });
        const disc = new THREE.Mesh(new THREE.CylinderGeometry(42.2, 41.2, 0.5, 64), discMat);
        disc.position.y = -0.26;
        disc.receiveShadow = true;
        envGroup.add(disc);

        // Crisp Emerald-Slate Central Sanctuary Plaza directly beneath hovering Agent Lee
        const concrete = textureLibrary.getConcreteStucco();
        const centerPlaza = new THREE.Mesh(
          new THREE.CircleGeometry(11.6, 48),
          new THREE.MeshStandardMaterial({
            color: '#25423d',
            map: concrete.map,
            roughness: 0.45,
            metalness: 0.24,
          })
        );
        centerPlaza.rotation.x = -Math.PI / 2;
        centerPlaza.position.y = 0.01;
        centerPlaza.receiveShadow = true;
        envGroup.add(centerPlaza);

        const haloMat = new THREE.MeshStandardMaterial({
          color: '#10b981',
          emissive: '#10b981',
          emissiveIntensity: 1.4,
        });
        const halo = new THREE.Mesh(new THREE.TorusGeometry(42.2, 0.16, 12, 64), haloMat);
        halo.rotation.x = Math.PI / 2;
        halo.position.y = 0.02;
        envGroup.add(halo);

        const goldHalo = new THREE.Mesh(
          new THREE.TorusGeometry(11.6, 0.12, 10, 64),
          new THREE.MeshStandardMaterial({
            color: '#f5c352',
            emissive: '#f59e0b',
            emissiveIntensity: 1.25,
          })
        );
        goldHalo.rotation.x = Math.PI / 2;
        goldHalo.position.y = 0.022;
        envGroup.add(goldHalo);

        // Flush ground circuitry, 4-layer lush grass, buildings & homes, protective sphere & seamless horizon
        addRichCircuitryNetwork(envGroup, false, trackNightEmissive);
        addLayeredGrassAndBotanicalLandscaping(envGroup, false, true);
        addSubWorldBuildingsAndHomes(
          envGroup,
          ORBITAL_SPHERE_WORLDS.some((ow) => ow.id === worldId),
          trackNightEmissive
        );
        addMotherboardHorizonMirror(envGroup);
        addCosmicSkyElements(envGroup, true);
      }

      // Ultra-subtle architectural construction reference grid (never obscures lush grass or roads)
      const grid = new THREE.GridHelper(
        64,
        64,
        environment === 'motherboard_cosmos' ? 0x105543 : 0x1d4d42,
        environment === 'motherboard_cosmos' ? 0x08261f : 0x0e2923
      );
      grid.position.y = 0.004;
      (grid.material as THREE.Material).transparent = true;
      (grid.material as THREE.Material).opacity = environment === 'motherboard_cosmos' ? 0.1 : 0.06;
      envGroup.add(grid);

      // Cosmic Starfield Dome (Rich Deep-Space 360° Stars)
      const starCount = showFarOffGalaxies ? 2200 : 800;
      const positions = new Float32Array(starCount * 3);
      for (let i = 0; i < starCount; i++) {
        const theta = Math.random() * Math.PI * 2;
        const cosPhi = Math.max(-1, Math.min(1, Math.random() * 1.25 - 0.25));
        const phi = Math.acos(cosPhi);
        const radius = 110 + Math.random() * 140;
        positions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
        positions[i * 3 + 1] = radius * Math.cos(phi) + 18;
        positions[i * 3 + 2] = radius * Math.sin(phi) * Math.sin(theta);
      }
      const starGeo = new THREE.BufferGeometry();
      starGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
      const starMat = new THREE.PointsMaterial({
        color: '#e2f9f0',
        size: 0.55,
        transparent: true,
        opacity: 0.88,
        sizeAttenuation: true,
        fog: false,
      });
      const stars = new THREE.Points(starGeo, starMat);
      stars.name = 'CosmicStarfield';
      envGroup.add(stars);

      if (!isHubWorld || interactionStateRef.current.descentProgress >= 0.99) {
        cameraGoalRef.current = {
          pos: new THREE.Vector3(...cameraInitialPos),
          target: new THREE.Vector3(...cameraInitialTarget),
        };
      }
    }, [worldId, environment, isHubWorld, cameraInitialPos, cameraInitialTarget, showFarOffGalaxies]);

    // 2B. Rebuild Organic Streets, Volumetric Clouds, Roaming Agent Lee, Citizens, Bots, Data Vehicles & Flying Golden Pills per World
    const objectLayoutSignature = objects
      .map((o) => `${o.instanceId}:${Math.round(o.position[0])},${Math.round(o.position[2])}`)
      .join('|');

    useEffect(() => {
      const scene = sceneRef.current;
      if (!scene) return;
      if (ecosystemRef.current) {
        scene.remove(ecosystemRef.current.root);
        ecosystemRef.current.dispose();
        ecosystemRef.current = null;
      }
      const nextEcosystem = new AutonomousEcosystemEngine(
        worldId,
        isHubWorld,
        environment,
        objects
      );
      scene.add(nextEcosystem.root);
      ecosystemRef.current = nextEcosystem;
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [worldId, isHubWorld, environment, objectLayoutSignature]);

    // 3. Synchronize PlacedObjectRecords with live Three.js Scene Graph
    useEffect(() => {
      const worldGroup = worldObjectsGroupRef.current;
      if (!worldGroup) return;

      const currentMap = instanceMeshesRef.current;
      const nextIds = new Set(objects.map((o) => o.instanceId));

      currentMap.forEach((meshGroup, id) => {
        if (!nextIds.has(id)) {
          if (transformRef.current?.object === meshGroup) {
            transformRef.current.detach();
          }
          worldGroup.remove(meshGroup);
          disposeObjectTree(meshGroup);
          currentMap.delete(id);
          instanceMetaRef.current.delete(id);
        }
      });

      objects.forEach((rec) => {
        const prevMeta = instanceMetaRef.current.get(rec.instanceId);
        let meshGroup = currentMap.get(rec.instanceId);
        const needsRebuild =
          !meshGroup ||
          prevMeta?.catalogAssetId !== rec.catalogAssetId ||
          prevMeta?.variantId !== rec.variantId;

        if (needsRebuild) {
          if (meshGroup) {
            if (transformRef.current?.object === meshGroup) {
              transformRef.current.detach();
            }
            worldGroup.remove(meshGroup);
            disposeObjectTree(meshGroup);
          }

          const spec = catalogMap.get(rec.catalogAssetId);
          if (spec?.status === 'Imported GLB') {
            meshGroup = new THREE.Group();
            meshGroup.userData.instanceId = rec.instanceId;
            worldGroup.add(meshGroup);
            currentMap.set(rec.instanceId, meshGroup);
            const targetHolder = meshGroup;
            loadImportedGlbGroup(spec.id, spec.importedGlbBase64)
              .then((glbGroup) => {
                if (currentMap.get(rec.instanceId) === targetHolder) {
                  targetHolder.add(glbGroup);
                  applyMaterialOverride(targetHolder, rec.materialOverride);
                }
              })
              .catch(() => {
                const fallback = new THREE.Mesh(
                  new THREE.BoxGeometry(1.5, 1.5, 1.5),
                  new THREE.MeshStandardMaterial({ color: '#64748b', metalness: 0.4, roughness: 0.5 })
                );
                fallback.position.y = 0.75;
                targetHolder.add(fallback);
              });
          } else {
            meshGroup = spec
              ? createAssetGroup(spec, rec.variantId)
              : new THREE.Group();
            meshGroup.userData.instanceId = rec.instanceId;
            worldGroup.add(meshGroup);
            currentMap.set(rec.instanceId, meshGroup);
          }
        }

        if (meshGroup) {
          meshGroup.name = rec.name;
          // Static digital-light-being, agent-lee-entity & mechanical-android-model records are brought to LIFE
          // as moving glowing citizens, walking android bots & the ONE unique hovering Agent Lee! (No frozen statues!)
          const isConvertedToLivingActor =
            rec.catalogAssetId === 'digital-light-being' ||
            rec.catalogAssetId === 'agent-lee-entity' ||
            rec.catalogAssetId === 'mechanical-android-model';
          meshGroup.visible =
            rec.visible &&
            (!isConvertedToLivingActor || (!previewMode && selectedInstanceId === rec.instanceId));
          meshGroup.position.set(rec.position[0], rec.position[1], rec.position[2]);
          meshGroup.rotation.set(rec.rotation[0], rec.rotation[1], rec.rotation[2]);
          meshGroup.scale.set(rec.scale[0], rec.scale[1], rec.scale[2]);
          applyMaterialOverride(meshGroup, rec.materialOverride);
          const billboardIndex = SALES_AD_BUILDING_IDS.indexOf(rec.instanceId);
          if (isHubWorld && rec.visible && billboardIndex >= 0) {
            attachSalesBillboard(meshGroup, billboardIndex);
          }
        }

        instanceMetaRef.current.set(rec.instanceId, rec);
      });

      if (selectionBoxRef.current) {
        selectionBoxRef.current.update();
      }
    }, [objects, catalogMap, previewMode, selectedInstanceId]);

    // 4. Synchronize Selection Highlight & TransformControls Gizmo
    useEffect(() => {
      const scene = sceneRef.current;
      const transformControls = transformRef.current;
      if (!scene || !transformControls) return;

      if (selectionBoxRef.current) {
        scene.remove(selectionBoxRef.current);
        selectionBoxRef.current.dispose();
        selectionBoxRef.current = null;
      }

      if (previewMode || !selectedInstanceId || placementSpec) {
        transformControls.detach();
        return;
      }

      const targetObj = instanceMeshesRef.current.get(selectedInstanceId);
      if (targetObj && targetObj.visible) {
        transformControls.attach(targetObj);
        transformControls.setMode(transformMode);
        transformControls.setTranslationSnap(groundSnap ? 0.5 : null);
        transformControls.setRotationSnap(groundSnap ? THREE.MathUtils.degToRad(15) : null);

        const helper = new THREE.BoxHelper(targetObj, 0xf5c352);
        helper.userData.isSelectionHelper = true;
        scene.add(helper);
        selectionBoxRef.current = helper;
      } else {
        transformControls.detach();
      }
    }, [selectedInstanceId, transformMode, groundSnap, previewMode, placementSpec, objects]);

    // 5. Placement Preview Ghost Object
    useEffect(() => {
      const scene = sceneRef.current;
      if (!scene) return;

      if (ghostGroupRef.current) {
        scene.remove(ghostGroupRef.current);
        disposeObjectTree(ghostGroupRef.current);
        ghostGroupRef.current = null;
      }

      if (!placementSpec) return;

      const ghost = createAssetGroup(placementSpec, placementVariantId);
      ghost.traverse((child) => {
        if (child instanceof THREE.Mesh) {
          child.castShadow = false;
          child.receiveShadow = false;
          const ghostMat = new THREE.MeshStandardMaterial({
            color: '#f5c352',
            emissive: '#f59e0b',
            emissiveIntensity: 0.72,
            transparent: true,
            opacity: 0.45,
            depthWrite: false,
          });
          child.material = ghostMat;
        }
      });
      ghost.visible = false;
      ghostGroupRef.current = ghost;
      scene.add(ghost);

      return () => {
        if (ghostGroupRef.current === ghost) {
          scene.remove(ghost);
          disposeObjectTree(ghost);
          ghostGroupRef.current = null;
        }
      };
    }, [placementSpec, placementVariantId]);

    const portalRecords = showPortalLabels
      ? objects.filter((o) => o.visible && o.interaction.type === 'enter_world' && o.interaction.targetWorldId)
      : [];

    return (
      <div className="relative w-full h-full overflow-hidden">
        <div
          ref={mountRef}
          className={`w-full h-full select-none ${
            placementSpec ? 'cursor-crosshair' : 'cursor-grab active:cursor-grabbing'
          }`}
          aria-label="Interactive 3D LeeWay World Viewport"
        />

        {/* Sleek Single-Line Icon World Portal Pills (Non-Overlapping + Sphere World Badges) */}
        {showPortalLabels && portalRecords.length > 0 && (
          <div className="pointer-events-none absolute inset-0 overflow-hidden">
            {portalRecords.map((rec) => {
              const accent = rec.interaction.accentColor || '#10b981';
              const badge = rec.interaction.badgeText || 'ENTER WORLD';
              const label = rec.interaction.label || rec.name;
              const isCreatorOnly = badge.toUpperCase().includes('CREATOR');
              const isExit = badge.toUpperCase().includes('EXIT');
              const isOrbitalSphere = rec.catalogAssetId === 'orbital-sphere-world' || badge.toUpperCase().includes('ORBITAL');
              const borderHex = isCreatorOnly ? '#f5c352' : accent;
              return (
                <button
                  key={rec.instanceId}
                  ref={(el) => {
                    if (el) portalLabelRefs.current.set(rec.instanceId, el);
                    else portalLabelRefs.current.delete(rec.instanceId);
                  }}
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    if (rec.interaction.targetWorldId && onEnterWorld) {
                      onEnterWorld(rec.interaction.targetWorldId);
                    }
                  }}
                  style={{
                    borderColor: `${borderHex}cc`,
                    boxShadow: `0 0 14px ${borderHex}44, inset 0 1px 0 rgba(255,255,255,0.12)`,
                    opacity: 0,
                  }}
                  className={`pointer-events-auto absolute top-0 left-0 px-2 py-1 ${
                    isOrbitalSphere ? 'rounded-full' : 'rounded-lg'
                  } bg-[#051410]/90 border flex items-center gap-1.5 transition-colors hover:bg-[#0a261e] group cursor-pointer whitespace-nowrap`}
                >
                  <span
                    style={{ color: borderHex }}
                    className="w-3.5 h-3.5 rounded flex items-center justify-center shrink-0"
                  >
                    <svg viewBox="0 0 16 16" className="w-3 h-3" fill="none" stroke="currentColor" strokeWidth="1.6">
                      {isExit ? (
                        <path d="M10 3L5 8l5 5" strokeLinecap="round" strokeLinejoin="round" />
                      ) : isCreatorOnly ? (
                        <path d="M3 12h10M4 12V6l4-3 4 3v6M7 12V9h2v3" strokeLinecap="round" strokeLinejoin="round" />
                      ) : isOrbitalSphere ? (
                        <>
                          <circle cx="8" cy="8" r="4.6" />
                          <ellipse cx="8" cy="8" rx="7" ry="2.4" transform="rotate(-22 8 8)" />
                        </>
                      ) : (
                        <>
                          <circle cx="8" cy="8" r="5.5" />
                          <path d="M2.8 8h10.4M8 2.5c1.8 2 1.8 9 0 11M8 2.5c-1.8 2-1.8 9 0 11" />
                        </>
                      )}
                    </svg>
                  </span>
                  <span className="font-display text-[10.5px] font-semibold tracking-tight text-white leading-none group-hover:text-amber-200">
                    {label}
                  </span>
                </button>
              );
            })}
          </div>
        )}

        {/* Single Sleek Hover Tooltip for 3D World Portals & Autonomous Actors (Zero Screen Clutter) */}
        <div
          ref={hoverTooltipRef}
          style={{ opacity: 0, transform: 'translate3d(0, 0, 0)' }}
          className="pointer-events-none absolute top-0 left-0 z-20 px-2.5 py-1 rounded-lg bg-[#041410]/95 border border-amber-300/55 text-[11px] font-medium text-emerald-50 shadow-xl whitespace-nowrap transition-opacity duration-150"
        />
      </div>
    );
  }
);
