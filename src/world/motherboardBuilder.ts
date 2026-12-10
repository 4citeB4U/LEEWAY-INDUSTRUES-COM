/*
LEEWAY HEADER — DO NOT REMOVE
REGION: LEEWAY.ECOSYSTEM.MOTHERBOARD
TAG: LEEWAY.ECOSYSTEM.MOTHERBOARD.SCENE_BUILDER
5WH:
WHAT = Build the central motherboard, CPU emblem, gateway domes, and scene entities.
WHY = Visualize the canonical LeeWay application ecosystem in one interactive overview.
WHO = LeeWay Sovereign Ecosystem application under Creator authority.
WHERE = src/world/motherboardBuilder.ts
WHEN = 2026-11-30
HOW = Assemble governed world data into typed Three.js geometry and interaction targets.
LICENSE = No license declaration is present in this repository.
*/

import * as THREE from 'three';
import { SyntheticLightform } from '../ecosystem/lightformEngine';
import { WorldDefinition } from '../ecosystem/worldEngine';
import { COMPONENT_SPECS, ComponentCategory, ComponentSpec } from './componentSpecs';
import {
  AnimatedLightformEntity,
  createMovingFileAsset,
  createSyntheticLightformGroup,
  disposeGroupResources,
} from './entityBuilder';

export interface MotherboardHandle {
  group: THREE.Group;
  clickableMeshes: THREE.Object3D[];
  clickableDomeMeshes: THREE.Object3D[];
  clickableLightformMeshes: THREE.Object3D[];
  resolveComponent: (obj: THREE.Object3D) => ComponentSpec | null;
  resolveWorldGateway: (obj: THREE.Object3D) => WorldDefinition | null;
  resolveLightform: (obj: THREE.Object3D) => SyntheticLightform | null;
  syncDynamicEcosystem: (
    worlds: WorldDefinition[],
    lightforms: SyntheticLightform[],
    isCreator: boolean,
  ) => void;
  setExplode: (amount: number) => void;
  setGlowIntensity: (high: boolean) => void;
  setPulseEnabled: (enabled: boolean) => void;
  update: (delta: number, elapsed: number) => void;
  dispose: () => void;
}

const BOARD_W = 68;
const BOARD_D = 56;
const HALF_W = BOARD_W / 2;
const HALF_D = BOARD_D / 2;

function createOctagonShape(
  hw: number,
  hd: number,
  frontChamfer: number,
  backChamfer: number,
): THREE.Shape {
  const s = new THREE.Shape();
  s.moveTo(-hw + frontChamfer, hd);
  s.lineTo(hw - frontChamfer, hd);
  s.lineTo(hw, hd - frontChamfer);
  s.lineTo(hw, -hd + backChamfer);
  s.lineTo(hw - backChamfer, -hd);
  s.lineTo(-hw + backChamfer, -hd);
  s.lineTo(-hw, -hd + backChamfer);
  s.lineTo(-hw, hd - frontChamfer);
  s.closePath();
  return s;
}

function createDensePcbTexture(
  maxAnisotropy: number,
  worlds: WorldDefinition[],
): THREE.CanvasTexture {
  const w = 2048;
  const h = 1680;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  const toPxX = (wx: number) => ((wx + HALF_W) / BOARD_W) * w;
  const toPxZ = (wz: number) => ((wz + HALF_D) / BOARD_D) * h;

  // Deep saturated emerald motherboard substrate
  const bgGrad = ctx.createRadialGradient(w * 0.5, h * 0.5, 40, w * 0.5, h * 0.5, w * 0.62);
  bgGrad.addColorStop(0, '#094318');
  bgGrad.addColorStop(0.55, '#063311');
  bgGrad.addColorStop(1, '#04220b');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, w, h);

  // Subtle fiberglass PCB weave
  ctx.strokeStyle = 'rgba(22, 163, 74, 0.14)';
  ctx.lineWidth = 1.5;
  for (let x = 0; x < w; x += 20) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, h);
    ctx.stroke();
  }
  for (let y = 0; y < h; y += 20) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
    ctx.stroke();
  }

  const drawPath = (
    pts: Array<[number, number]>,
    color: string,
    width: number,
    dash: number[] = [],
    glow = false,
    glowBlur = 12,
  ) => {
    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.setLineDash(dash);
    if (glow) {
      ctx.shadowColor = color;
      ctx.shadowBlur = glowBlur;
    }
    ctx.beginPath();
    pts.forEach(([wx, wz], i) => {
      const px = toPxX(wx);
      const pz = toPxZ(wz);
      if (i === 0) ctx.moveTo(px, pz);
      else ctx.lineTo(px, pz);
    });
    ctx.stroke();
    ctx.restore();
  };

  // Concentric Polygonal Rings + 12 Radial Starburst Avenues (matching reference image_776a75c1.png)
  const SPOKE_COUNT = 12;
  const RINGS: Array<{ rx: number; rz: number; roadW: number }> = [
    { rx: 6.4, rz: 6.2, roadW: 16 },
    { rx: 14.8, rz: 12.6, roadW: 18 },
    { rx: 24.6, rz: 20.4, roadW: 18 },
    { rx: 31.8, rz: 25.8, roadW: 14 },
  ];

  const getRingPt = (ringIdx: number, spokeIdx: number): [number, number] => {
    const r = RINGS[ringIdx];
    const ang = (spokeIdx / SPOKE_COUNT) * Math.PI * 2;
    return [Math.cos(ang) * r.rx, Math.sin(ang) * r.rz];
  };

  // 1. Fine radial fan-out copper micro-traces inside every sector wedge
  for (let s = 0; s < SPOKE_COUNT; s++) {
    const a0 = (s / SPOKE_COUNT) * Math.PI * 2;
    const a1 = ((s + 1) / SPOKE_COUNT) * Math.PI * 2;

    // Fine gold circuit fan-out lines radiating from inner ring outward
    for (let sub = 1; sub <= 5; sub++) {
      const ang = a0 + ((a1 - a0) * sub) / 6;
      const pStart: [number, number] = [Math.cos(ang) * 4.8, Math.sin(ang) * 4.6];
      const pMid: [number, number] = [Math.cos(ang) * 14.2, Math.sin(ang) * 12.0];
      const angBent = ang + (sub % 2 === 0 ? 0.04 : -0.04);
      const pEnd: [number, number] = [Math.cos(angBent) * 30.8, Math.sin(angBent) * 24.8];
      drawPath([pStart, pMid, pEnd], 'rgba(217, 119, 6, 0.55)', 2.4);
      drawPath([pStart, pMid, pEnd], 'rgba(253, 224, 71, 0.42)', 1.0);
    }

    // Cyan under-lit silicon IC footprints & L-shaped signal traces tucked inside each wedge
    const midAng = (a0 + a1) * 0.5;
    for (const radFrac of [0.36, 0.65, 0.88]) {
      const rx = 31 * radFrac;
      const rz = 25 * radFrac;
      const cx = Math.cos(midAng) * rx;
      const cz = Math.sin(midAng) * rz;
      const px = toPxX(cx);
      const pz = toPxZ(cz);

      // Subtle cyan L-trace
      const lEnd: [number, number] = [
        Math.cos(midAng + 0.12) * (rx + 1.8),
        Math.sin(midAng + 0.12) * (rz + 1.5),
      ];
      drawPath([[cx, cz], lEnd], '#22d3ee', 2.4, [], true, 9);

      // Dark IC footprint with cyan underglow & gold gull-wing solder pins
      ctx.save();
      ctx.translate(px, pz);
      ctx.rotate(midAng);
      ctx.shadowColor = '#22d3ee';
      ctx.shadowBlur = 12;
      ctx.fillStyle = '#07131a';
      ctx.fillRect(-16, -12, 32, 24);
      ctx.shadowBlur = 0;
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 1.6;
      ctx.strokeRect(-16, -12, 32, 24);
      // Gold SMD pins flanking the IC
      ctx.fillStyle = '#fbbf24';
      for (let p = -12; p <= 12; p += 6) {
        ctx.fillRect(p - 1.5, -17, 3, 5);
        ctx.fillRect(p - 1.5, 12, 3, 5);
      }
      ctx.restore();
    }
  }

  // 2. Helper to draw a double-gold-railed motherboard boulevard
  const drawGoldBoulevard = (pts: Array<[number, number]>, roadW: number) => {
    // Outer warm amber glow
    drawPath(pts, 'rgba(245, 158, 11, 0.45)', roadW + 10, [], true, 16);
    // Bright gold outer edges
    drawPath(pts, '#f59e0b', roadW + 4, [], true, 10);
    // Dark asphalt/emerald PCB median channel
    drawPath(pts, '#07170e', roadW - 4, [], false);
    // Crisp twin/center glowing golden energy core line
    drawPath(pts, '#fef08a', 2.8, [], true, 8);
  };

  // Draw Concentric Rings (from outer to inner)
  for (let ri = RINGS.length - 1; ri >= 0; ri--) {
    const ringPts: Array<[number, number]> = [];
    for (let s = 0; s <= SPOKE_COUNT; s++) {
      ringPts.push(getRingPt(ri, s % SPOKE_COUNT));
    }
    drawGoldBoulevard(ringPts, RINGS[ri].roadW);
  }

  // Draw 12 Radial Spokes connecting Central CPU Ring outward through every concentric ring
  for (let s = 0; s < SPOKE_COUNT; s++) {
    const spokePts: Array<[number, number]> = [
      getRingPt(0, s),
      getRingPt(1, s),
      getRingPt(2, s),
      getRingPt(3, s),
    ];
    drawGoldBoulevard(spokePts, 17);
  }

  // 3. Glowing Golden Intersection Junction Nodes where Radial Spokes meet Concentric Rings
  for (let ri = 0; ri < RINGS.length; ri++) {
    for (let s = 0; s < SPOKE_COUNT; s++) {
      const [wx, wz] = getRingPt(ri, s);
      const px = toPxX(wx);
      const pz = toPxZ(wz);
      ctx.save();
      ctx.shadowColor = '#fde047';
      ctx.shadowBlur = 16;
      ctx.fillStyle = '#fef9c3';
      ctx.beginPath();
      ctx.arc(px, pz, 7.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  // Central circular copper & gold CPU halo ring
  ctx.save();
  ctx.strokeStyle = '#facc15';
  ctx.lineWidth = 4;
  ctx.shadowColor = '#f59e0b';
  ctx.shadowBlur = 14;
  ctx.beginPath();
  ctx.arc(toPxX(0), toPxZ(0), (4.6 / BOARD_W) * w, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  // Dense copper SMD capacitor pads scattered cleanly along sector edges
  ctx.fillStyle = '#eab308';
  for (let s = 0; s < SPOKE_COUNT; s++) {
    const ang = ((s + 0.5) / SPOKE_COUNT) * Math.PI * 2;
    for (const r of [9.5, 19.2, 28.0]) {
      const px = toPxX(Math.cos(ang + 0.09) * r);
      const pz = toPxZ(Math.sin(ang + 0.09) * (r * 0.84));
      ctx.fillRect(px - 3, pz - 5, 6, 10);
      ctx.fillRect(px + 6, pz - 5, 6, 10);
    }
  }

  // Crisp subtle PCB Perimeter Border
  ctx.strokeStyle = '#16a34a';
  ctx.lineWidth = 10;
  ctx.strokeRect(18, 18, w - 36, h - 36);

  // Clean Gateway Dome Landing Pads (No colored lines connecting domes)
  for (const world of worlds) {
    const cx = toPxX(world.gatewayCoords.wx);
    const cz = toPxZ(world.gatewayCoords.wz);
    const r = (4.15 / BOARD_W) * w;

    ctx.fillStyle = '#07131d';
    ctx.beginPath();
    ctx.arc(cx, cz, r, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.arc(cx, cz, r, 0, Math.PI * 2);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function createCentralCpuSealCanvas(maxAnisotropy: number): {
  tex: THREE.CanvasTexture;
  loadAuthenticImage: () => void;
} {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const cx = size / 2;
  const cy = size / 2;

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;

  const drawFrame = (logoImg?: HTMLImageElement) => {
    const bgGrad = ctx.createRadialGradient(cx, cy, 18, cx, cy, size * 0.49);
    bgGrad.addColorStop(0, '#0ea5e9');
    bgGrad.addColorStop(0.45, '#0369a1');
    bgGrad.addColorStop(0.82, '#0c2348');
    bgGrad.addColorStop(1, '#061124');
    ctx.fillStyle = bgGrad;
    ctx.beginPath();
    ctx.arc(cx, cy, size * 0.49, 0, Math.PI * 2);
    ctx.fill();

    if (logoImg) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, size * 0.455, 0, Math.PI * 2);
      ctx.clip();
      ctx.drawImage(logoImg, cx - size * 0.455, cy - size * 0.455, size * 0.91, size * 0.91);
      ctx.restore();
    } else {
      ctx.fillStyle = '#e0f2fe';
      ctx.font = '700 34px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('LEEWAY CORE', cx, cy + 12);
    }

    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.arc(cx, cy, size * 0.475, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = '#f59e0b';
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.arc(cx, cy, size * 0.455, 0, Math.PI * 2);
    ctx.stroke();

    tex.needsUpdate = true;
  };

  drawFrame();

  const loadAuthenticImage = () => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => drawFrame(img);
    img.src = './assets/leeway-watch-win-sale-creator.webp';
  };

  return { tex, loadAuthenticImage };
}

function createGatewayLabelTexture(
  title: string,
  accentHex: string,
  locked: boolean,
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 192;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = 'rgba(3, 8, 14, 0.98)';
  ctx.strokeStyle = locked ? '#f59e0b' : accentHex;
  ctx.lineWidth = 8;
  ctx.shadowColor = locked ? 'rgba(245, 158, 11, 0.8)' : accentHex;
  ctx.shadowBlur = 18;
  ctx.beginPath();
  ctx.roundRect(12, 12, 1000, 168, 30);
  ctx.fill();
  ctx.stroke();
  ctx.shadowBlur = 0;

  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  ctx.font = '700 76px Arial, sans-serif';
  const measuredTitleWidth = ctx.measureText(title).width;
  const titleFontSize = 76 * Math.min(1, 960 / measuredTitleWidth);
  ctx.font = `700 ${titleFontSize}px Arial, sans-serif`;
  ctx.fillText(title, 512, 82);

  ctx.fillStyle = locked ? '#fde68a' : '#a5f3fc';
  ctx.font = '700 56px Arial, sans-serif';
  ctx.fillText(locked ? 'CREATOR ONLY' : 'ENTER WORLD', 512, 158);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createMotherboard(
  maxAnisotropy: number,
  initialWorlds: WorldDefinition[],
  initialLightforms: SyntheticLightform[],
  initialIsCreator: boolean,
): MotherboardHandle {
  const group = new THREE.Group();
  const baseLayer = new THREE.Group();
  const chipLayer = new THREE.Group();
  const towerLayer = new THREE.Group();
  const dynamicGatewaysGroup = new THREE.Group();
  const dynamicLightformsGroup = new THREE.Group();

  towerLayer.add(dynamicGatewaysGroup);
  chipLayer.add(dynamicLightformsGroup);
  group.add(baseLayer, chipLayer, towerLayer);

  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];
  const textures: THREE.Texture[] = [];
  const gatewayTextures: THREE.Texture[] = [];
  const clickableMeshes: THREE.Object3D[] = [];
  let clickableDomeMeshes: THREE.Object3D[] = [];
  let clickableLightformMeshes: THREE.Object3D[] = [];

  const componentLookup = new Map<THREE.Object3D, ComponentCategory>();
  const domeLookup = new Map<THREE.Object3D, WorldDefinition>();
  const lightformLookup = new Map<THREE.Object3D, SyntheticLightform>();

  const registerClickable = (obj: THREE.Object3D, comp: ComponentCategory) => {
    obj.layers.enable(1);
    clickableMeshes.push(obj);
    componentLookup.set(obj, comp);
  };

  // 1. Octagonal Emerald Motherboard Slab
  const octShape = createOctagonShape(HALF_W, HALF_D, 10, 7);
  const slabGeo = new THREE.ExtrudeGeometry(octShape, {
    depth: 1.0,
    bevelEnabled: true,
    bevelThickness: 0.35,
    bevelSize: 0.4,
    bevelSegments: 3,
  });
  slabGeo.rotateX(Math.PI / 2);
  const slabMat = new THREE.MeshStandardMaterial({
    color: 0x05280d,
    roughness: 0.65,
    metalness: 0.12,
  });
  const slabMesh = new THREE.Mesh(slabGeo, slabMat);
  slabMesh.receiveShadow = true;
  slabMesh.castShadow = true;
  baseLayer.add(slabMesh);
  registerClickable(slabMesh, 'pcb');
  geometries.push(slabGeo);
  materials.push(slabMat);

  // Top Street-Map + PCB Deck
  let pcbTex = createDensePcbTexture(maxAnisotropy, initialWorlds);
  const deckGeo = new THREE.ShapeGeometry(octShape);
  deckGeo.rotateX(-Math.PI / 2);
  const posAttr = deckGeo.attributes.position;
  const uvArr = new Float32Array(posAttr.count * 2);
  for (let i = 0; i < posAttr.count; i++) {
    const x = posAttr.getX(i);
    const z = posAttr.getZ(i);
    uvArr[i * 2] = (x + HALF_W) / BOARD_W;
    uvArr[i * 2 + 1] = 1 - (z + HALF_D) / BOARD_D;
  }
  deckGeo.setAttribute('uv', new THREE.BufferAttribute(uvArr, 2));

  const deckMat = new THREE.MeshStandardMaterial({
    map: pcbTex,
    roughness: 0.72,
    metalness: 0.08,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });
  const deckMesh = new THREE.Mesh(deckGeo, deckMat);
  deckMesh.position.y = 0.37;
  deckMesh.receiveShadow = true;
  baseLayer.add(deckMesh);
  registerClickable(deckMesh, 'pcb');
  geometries.push(deckGeo);
  materials.push(deckMat);

  // Shared PBR Hardware Materials
  const siliconMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.42, metalness: 0.25 });
  const darkTitaniumMat = new THREE.MeshPhysicalMaterial({
    color: 0x1e293b,
    roughness: 0.28,
    metalness: 0.85,
    clearcoat: 0.3,
  });
  const copperMat = new THREE.MeshPhysicalMaterial({
    color: 0xd97706,
    roughness: 0.24,
    metalness: 0.92,
    clearcoat: 0.35,
  });
  const goldMat = new THREE.MeshPhysicalMaterial({
    color: 0xf59e0b,
    roughness: 0.22,
    metalness: 0.92,
    clearcoat: 0.3,
  });
  const metalMat = new THREE.MeshPhysicalMaterial({
    color: 0x94a3b8,
    roughness: 0.22,
    metalness: 0.92,
    clearcoat: 0.25,
  });
  const cyanMat = new THREE.MeshStandardMaterial({
    color: 0x083344,
    emissive: 0x22d3ee,
    emissiveIntensity: 0.95,
    roughness: 0.25,
  });
  const goldGlowMat = new THREE.MeshStandardMaterial({
    color: 0x451a03,
    emissive: 0xf59e0b,
    emissiveIntensity: 0.85,
    roughness: 0.25,
  });
  materials.push(siliconMat, darkTitaniumMat, copperMat, goldMat, metalMat, cyanMat, goldGlowMat);

  // 2. Central CPU Socket with Enlarged Authentic LeeWay Logo Seal
  const cpuGroup = new THREE.Group();
  const cpuBaseGeo = new THREE.BoxGeometry(7.8, 0.62, 7.8);
  const cpuBase = new THREE.Mesh(cpuBaseGeo, siliconMat);
  cpuBase.position.set(0, 0.62, 0);
  cpuBase.castShadow = true;
  cpuGroup.add(cpuBase);
  registerClickable(cpuBase, 'central-cpu');

  // Machined processor lid: graphite, gold, and a layered inlaid center.
  const cpuLidGeo = new THREE.BoxGeometry(7.18, 0.12, 7.18);
  const cpuLid = new THREE.Mesh(cpuLidGeo, darkTitaniumMat);
  cpuLid.position.set(0, 1.04, 0);
  cpuLid.castShadow = true;
  cpuGroup.add(cpuLid);
  registerClickable(cpuLid, 'central-cpu');

  for (const side of [-1, 1]) {
    for (let pin = -3; pin <= 3; pin++) {
      const pinGeo = new THREE.BoxGeometry(0.22, 0.16, 0.62);
      const xPin = new THREE.Mesh(pinGeo, goldMat);
      xPin.position.set(pin * 0.82, 0.24, side * 4.18);
      cpuGroup.add(xPin);
      const zPin = new THREE.Mesh(pinGeo, goldMat);
      zPin.position.set(side * 4.18, 0.24, pin * 0.82);
      zPin.rotation.y = Math.PI / 2;
      cpuGroup.add(zPin);
      geometries.push(pinGeo);
    }
  }

  const frameOuter = new THREE.Shape();
  const frameHole = new THREE.Path();
  for (let i = 0; i < 6; i++) {
    const outerAngle = (i * Math.PI) / 3;
    const innerAngle = -outerAngle;
    const outerX = Math.cos(outerAngle + Math.PI / 6) * 4.05;
    const outerY = Math.sin(outerAngle + Math.PI / 6) * 4.05;
    const innerX = Math.cos(innerAngle + Math.PI / 6) * 3.65;
    const innerY = Math.sin(innerAngle + Math.PI / 6) * 3.65;
    if (i === 0) {
      frameOuter.moveTo(outerX, outerY);
      frameHole.moveTo(innerX, innerY);
    } else {
      frameOuter.lineTo(outerX, outerY);
      frameHole.lineTo(innerX, innerY);
    }
  }
  frameOuter.closePath();
  frameHole.closePath();
  frameOuter.holes.push(frameHole);

  const frameGeo = new THREE.ExtrudeGeometry(frameOuter, {
    depth: 0.25,
    bevelEnabled: true,
    bevelThickness: 0.06,
    bevelSize: 0.06,
    bevelSegments: 2,
  });
  frameGeo.rotateX(-Math.PI / 2);
  const frameMesh = new THREE.Mesh(frameGeo, goldMat);
  frameMesh.rotation.y = Math.PI / 6;
  frameMesh.position.set(0, 0.88, 0);
  cpuGroup.add(frameMesh);
  registerClickable(frameMesh, 'central-cpu');

  const { tex: sealTex, loadAuthenticImage } = createCentralCpuSealCanvas(maxAnisotropy);
  loadAuthenticImage();
  textures.push(sealTex);
  const sealMat = new THREE.SpriteMaterial({
    map: sealTex,
    transparent: true,
    depthTest: false,
    depthWrite: false,
    toneMapped: false,
  });
  const sealSprite = new THREE.Sprite(sealMat);
  sealSprite.position.set(0, 1.15, 0);
  sealSprite.scale.set(6.64, 6.64, 1);
  sealSprite.renderOrder = 5;
  cpuGroup.add(sealSprite);
  materials.push(sealMat);

  baseLayer.add(cpuGroup);
  geometries.push(cpuBaseGeo, frameGeo);

  // 3. Exclusive LeeWay GPU Triple-Fan Accelerator
  const gpuGroup = new THREE.Group();
  gpuGroup.position.set(0, 0.4, 9.2);
  const pcieSlotGeo = new THREE.BoxGeometry(8.8, 0.34, 0.75);
  const pcieSlot = new THREE.Mesh(pcieSlotGeo, goldMat);
  pcieSlot.position.set(0, 0.17, 0);
  gpuGroup.add(pcieSlot);
  registerClickable(pcieSlot, 'gpu');

  const gpuShroudGeo = new THREE.BoxGeometry(10.6, 1.35, 3.2);
  const gpuShroud = new THREE.Mesh(gpuShroudGeo, darkTitaniumMat);
  gpuShroud.position.set(0, 1.0, 0);
  gpuShroud.castShadow = true;
  gpuGroup.add(gpuShroud);
  registerClickable(gpuShroud, 'gpu');

  const gpuTopPlateGeo = new THREE.BoxGeometry(10.2, 0.14, 2.9);
  const gpuTopPlate = new THREE.Mesh(gpuTopPlateGeo, metalMat);
  gpuTopPlate.position.set(0, 1.72, 0);
  gpuGroup.add(gpuTopPlate);
  registerClickable(gpuTopPlate, 'gpu');

  const gpuBarGeo = new THREE.BoxGeometry(6.8, 0.18, 0.12);
  const gpuBar = new THREE.Mesh(gpuBarGeo, cyanMat);
  gpuBar.position.set(0, 1.35, 1.62);
  gpuGroup.add(gpuBar);

  const pipeGeo = new THREE.CylinderGeometry(0.11, 0.11, 9.8, 12);
  pipeGeo.rotateZ(Math.PI / 2);
  for (const pz of [-1.45, 1.45]) {
    const pipe = new THREE.Mesh(pipeGeo, copperMat);
    pipe.position.set(0, 0.85, pz);
    gpuGroup.add(pipe);
  }

  const fanRotors: THREE.Group[] = [];
  const fanRingGeo = new THREE.TorusGeometry(0.95, 0.08, 10, 28);
  fanRingGeo.rotateX(Math.PI / 2);
  const fanHubGeo = new THREE.CylinderGeometry(0.28, 0.28, 0.12, 16);
  const bladeGeo = new THREE.BoxGeometry(0.16, 0.03, 0.72);
  for (const fx of [-3.1, 0, 3.1]) {
    const ring = new THREE.Mesh(fanRingGeo, goldMat);
    ring.position.set(fx, 1.79, 0);
    gpuGroup.add(ring);

    const rotor = new THREE.Group();
    rotor.position.set(fx, 1.78, 0);
    rotor.add(new THREE.Mesh(fanHubGeo, cyanMat));
    for (let b = 0; b < 7; b++) {
      const ba = (b / 7) * Math.PI * 2;
      const blade = new THREE.Mesh(bladeGeo, metalMat);
      blade.position.set(Math.cos(ba) * 0.48, 0, Math.sin(ba) * 0.48);
      blade.rotation.y = -ba + 0.35;
      blade.rotation.x = 0.22;
      rotor.add(blade);
    }
    gpuGroup.add(rotor);
    fanRotors.push(rotor);
  }

  towerLayer.add(gpuGroup);
  geometries.push(pcieSlotGeo, gpuShroudGeo, gpuTopPlateGeo, gpuBarGeo, pipeGeo, fanRingGeo, fanHubGeo, bladeGeo);

  // 4. Multi-CPU Co-Processors, VRM, NVMe, DDR5, Heatsinks, Capacitors & I/O
  const chokeGeo = new THREE.BoxGeometry(0.95, 0.55, 0.95);
  const toroidGeo = new THREE.TorusGeometry(0.36, 0.13, 10, 20);
  toroidGeo.rotateX(Math.PI / 2);
  geometries.push(chokeGeo, toroidGeo);
  for (let i = -3; i <= 3; i++) {
    if (i === 0) continue;
    const x = i * 1.35;
    const choke = new THREE.Mesh(chokeGeo, darkTitaniumMat);
    choke.position.set(x, 0.65, -4.6);
    choke.castShadow = true;
    chipLayer.add(choke);
    registerClickable(choke, 'vrm-choke');
    const toroid = new THREE.Mesh(toroidGeo, copperMat);
    toroid.position.set(x, 0.96, -4.6);
    chipLayer.add(toroid);
    registerClickable(toroid, 'vrm-choke');
  }

  const nvmeBaseGeo = new THREE.BoxGeometry(5.4, 0.38, 1.55);
  const nvmeFinGeo = new THREE.BoxGeometry(5.1, 0.14, 0.22);
  geometries.push(nvmeBaseGeo, nvmeFinGeo);
  for (const [nx, nz] of [
    [-8.5, -4.2],
    [8.5, -4.2],
  ] as const) {
    const nvme = new THREE.Mesh(nvmeBaseGeo, darkTitaniumMat);
    nvme.position.set(nx, 0.58, nz);
    chipLayer.add(nvme);
    registerClickable(nvme, 'nvme');
    for (let f = -1; f <= 1; f++) {
      const ridge = new THREE.Mesh(nvmeFinGeo, metalMat);
      ridge.position.set(nx, 0.83, nz + f * 0.42);
      chipLayer.add(ridge);
    }
  }

  // Multi-CPU Processing Nodes
  const qfpGeo = new THREE.BoxGeometry(3.4, 0.45, 3.4);
  const qfpCoreGeo = new THREE.RingGeometry(0.6, 1.0, 4);
  geometries.push(qfpGeo, qfpCoreGeo);
  for (const [qx, qz, comp] of [
    [-13.5, -5.5, 'qfp-outer'],
    [13.5, -5.5, 'qfp-outer'],
    [-13.5, 5.5, 'qfp-front'],
    [13.5, 5.5, 'qfp-front'],
  ] as Array<[number, number, ComponentCategory]>) {
    const qBody = new THREE.Mesh(qfpGeo, siliconMat);
    qBody.position.set(qx, 0.6, qz);
    chipLayer.add(qBody);
    registerClickable(qBody, comp);
    const qCore = new THREE.Mesh(qfpCoreGeo, cyanMat);
    qCore.rotation.x = -Math.PI / 2;
    qCore.rotation.z = Math.PI / 4;
    qCore.position.set(qx, 0.84, qz);
    chipLayer.add(qCore);
  }

  // DDR5 Memory Banks
  const dimmGeo = new THREE.BoxGeometry(0.55, 1.45, 5.2);
  const dimmBarGeo = new THREE.BoxGeometry(0.28, 0.1, 5.0);
  geometries.push(dimmGeo, dimmBarGeo);
  for (const bankX of [-7.5, 7.5]) {
    for (const off of [-1.1, -0.35, 0.35, 1.1]) {
      const dimm = new THREE.Mesh(dimmGeo, darkTitaniumMat);
      dimm.position.set(bankX + off, 1.1, 0);
      chipLayer.add(dimm);
      registerClickable(dimm, 'memory-bank');
      const bar = new THREE.Mesh(dimmBarGeo, cyanMat);
      bar.position.set(bankX + off, 1.86, 0);
      chipLayer.add(bar);
    }
  }

  // Finned Heatsinks & Capacitors
  const finGeo = new THREE.BoxGeometry(0.22, 1.65, 3.4);
  const hsBaseGeo = new THREE.BoxGeometry(2.7, 0.28, 3.6);
  geometries.push(finGeo, hsBaseGeo);
  for (const [hx, hz] of [
    [-8.2, -9.2],
    [8.2, -9.2],
    [-8.2, 10.5],
    [8.2, 10.5],
  ] as const) {
    const hsGroup = new THREE.Group();
    hsGroup.position.set(hx, 0.45, hz);
    const base = new THREE.Mesh(hsBaseGeo, goldMat);
    base.position.y = 0.14;
    hsGroup.add(base);
    registerClickable(base, 'heatsink');
    for (let f = -2; f <= 2; f++) {
      const fin = new THREE.Mesh(finGeo, metalMat);
      fin.position.set(f * 0.52, 0.96, 0);
      hsGroup.add(fin);
      registerClickable(fin, 'heatsink');
    }
    towerLayer.add(hsGroup);
  }

  const capGeo = new THREE.CylinderGeometry(0.65, 0.65, 1.4, 20);
  const capTopGeo = new THREE.CylinderGeometry(0.38, 0.38, 0.08, 20);
  geometries.push(capGeo, capTopGeo);
  for (const [cx, cz] of [
    [-12.2, 0],
    [12.2, 0],
    [-3.5, -11.5],
    [3.5, -11.5],
    [-30.2, -8],
    [30.2, -8],
    [-30.2, 8],
    [30.2, 8],
  ] as const) {
    const cap = new THREE.Mesh(capGeo, metalMat);
    cap.position.set(cx, 1.08, cz);
    towerLayer.add(cap);
    registerClickable(cap, 'capacitor');
    const top = new THREE.Mesh(capTopGeo, cyanMat);
    top.position.set(cx, 1.8, cz);
    towerLayer.add(top);
  }

  // Rear I/O + Gold Edge Connectors
  const ioBlockGeo = new THREE.BoxGeometry(2.6, 1.35, 1.8);
  geometries.push(ioBlockGeo);
  for (const ix of [-14.2, -10.8, 10.8, 14.2]) {
    const io = new THREE.Mesh(ioBlockGeo, metalMat);
    io.position.set(ix, 1.04, -HALF_D + 1.4);
    towerLayer.add(io);
    registerClickable(io, 'io-hub');
  }

  const toothGeo = new THREE.BoxGeometry(0.55, 0.25, 0.9);
  const toothPositions: Array<[number, number, number]> = [];
  for (let x = -21; x <= 21; x += 1.4) {
    if (Math.abs(x) < 2) continue;
    toothPositions.push([x, HALF_D + 0.15, 0]);
    toothPositions.push([x, -HALF_D - 0.15, 0]);
  }
  const toothMesh = new THREE.InstancedMesh(toothGeo, goldMat, toothPositions.length);
  const dummy = new THREE.Object3D();
  toothPositions.forEach(([tx, tz, ry], idx) => {
    dummy.position.set(tx, 0.2, tz);
    dummy.rotation.set(0, ry, 0);
    dummy.updateMatrix();
    toothMesh.setMatrixAt(idx, dummy.matrix);
  });
  toothMesh.instanceMatrix.needsUpdate = true;
  toothMesh.computeBoundingSphere();
  baseLayer.add(toothMesh);
  registerClickable(toothMesh, 'edge-connector');
  geometries.push(toothGeo);

  // 5. Dynamic Gateway Domes, Inter-World Conduits & Motherboard Lightforms
  const animatedEntities: AnimatedLightformEntity[] = [];

  const rebuildDynamicEcosystem = (
    worlds: WorldDefinition[],
    lightforms: SyntheticLightform[],
    isCreator: boolean,
  ) => {
    // Clear previous gateways, conduits & lightforms
    gatewayTextures.forEach((texture) => texture.dispose());
    gatewayTextures.length = 0;
    clickableDomeMeshes = [];
    clickableLightformMeshes = [];
    domeLookup.clear();
    lightformLookup.clear();
    animatedEntities.length = 0;

    while (dynamicGatewaysGroup.children.length > 0) {
      const child = dynamicGatewaysGroup.children[0];
      dynamicGatewaysGroup.remove(child);
      disposeGroupResources(child);
    }
    while (dynamicLightformsGroup.children.length > 0) {
      const child = dynamicLightformsGroup.children[0];
      dynamicLightformsGroup.remove(child);
      disposeGroupResources(child);
    }

    // Refresh PCB deck texture so newly provisioned world landing pads appear on the board
    const nextPcbTex = createDensePcbTexture(maxAnisotropy, worlds);
    deckMat.map = nextPcbTex;
    deckMat.needsUpdate = true;
    pcbTex.dispose();
    pcbTex = nextPcbTex;

    // External Gateway Domes (each representing an authorized Master Tablet application world)
    const domeGeo = new THREE.SphereGeometry(3.85, 28, 16, 0, Math.PI * 2, 0, Math.PI * 0.5);
    const ringGeo = new THREE.TorusGeometry(3.92, 0.14, 10, 36);
    ringGeo.rotateX(Math.PI / 2);
    const beaconGeo = new THREE.OctahedronGeometry(0.75, 0);

    for (const w of worlds) {
      const locked = w.accessControl === 'creator' && !isCreator;
      const g = new THREE.Group();
      g.position.set(w.gatewayCoords.wx, 0.39, w.gatewayCoords.wz);

      const pedestalMat = new THREE.MeshStandardMaterial({
        color: w.visualIdentity.terrainPrimary,
        roughness: 0.6,
        metalness: 0.2,
      });
      const pedestal = new THREE.Mesh(new THREE.CylinderGeometry(3.75, 4.05, 0.28, 28), pedestalMat);
      pedestal.position.y = 0.14;
      g.add(pedestal);

      // Distinctive inner miniature landmark inside gateway
      const spireMat = new THREE.MeshStandardMaterial({
        color: w.visualIdentity.accentColor,
        emissive: w.visualIdentity.accentColor,
        emissiveIntensity: locked ? 0.25 : 0.7,
        roughness: 0.3,
        metalness: 0.6,
      });
      const miniSpire = new THREE.Mesh(beaconGeo, spireMat);
      miniSpire.position.y = 1.6;
      g.add(miniSpire);

      const ringMat = new THREE.MeshBasicMaterial({
        color: locked ? 0xf59e0b : w.visualIdentity.accentColor,
      });
      const baseRing = new THREE.Mesh(ringGeo, ringMat);
      baseRing.position.y = 0.22;
      g.add(baseRing);

      const glassMat = new THREE.MeshPhysicalMaterial({
        color: locked ? 0x92400e : w.visualIdentity.domeTint,
        transparent: true,
        opacity: locked ? 0.52 : 0.36,
        roughness: 0.14,
        metalness: 0.08,
        depthWrite: false,
      });
      const glassDome = new THREE.Mesh(domeGeo, glassMat);
      glassDome.layers.enable(1);
      glassDome.renderOrder = 4;
      g.add(glassDome);

      const logoTexture = new THREE.TextureLoader().load(w.authenticLogoPath);
      logoTexture.colorSpace = THREE.SRGBColorSpace;
      gatewayTextures.push(logoTexture);
      const logoMaterial = new THREE.SpriteMaterial({
        map: logoTexture,
        transparent: true,
        opacity: locked ? 0.58 : 0.96,
        depthWrite: false,
      });
      const logoSprite = new THREE.Sprite(logoMaterial);
      logoSprite.position.set(0, 2.25, 0);
      logoSprite.scale.set(2.7, 2.7, 1);
      logoSprite.renderOrder = 5;
      g.add(logoSprite);

      // Crisp floating Sprite nameplate identifying the Application World above each Gateway
      const labelTex = createGatewayLabelTexture(
        w.worldDesignation,
        w.visualIdentity.accentHex,
        locked,
      );
      const spriteMat = new THREE.SpriteMaterial({
        map: labelTex,
        transparent: true,
        depthWrite: false,
        depthTest: false,
      });
      gatewayTextures.push(labelTex);
      const labelSprite = new THREE.Sprite(spriteMat);
      const gatewayLength = Math.hypot(w.gatewayCoords.wx, w.gatewayCoords.wz);
      labelSprite.position.set(
        (w.gatewayCoords.wx / gatewayLength) * 6.3,
        6.8,
        (w.gatewayCoords.wz / gatewayLength) * 6.3,
      );
      labelSprite.scale.set(14.4, 4.8, 1);
      labelSprite.renderOrder = 10;
      g.add(labelSprite);

      clickableDomeMeshes.push(glassDome);
      domeLookup.set(glassDome, w);
      dynamicGatewaysGroup.add(g);
    }
    domeGeo.dispose();
    ringGeo.dispose();
    beaconGeo.dispose();

    // Motherboard Synthetic Lightforms (Agent Lee orbits CPU as color-shifting sphere; workers cycle Job Duties <-> Agent Lee)
    const worldById = new Map(worlds.map((w) => [w.worldId, w]));
    const hardwareDutyPool: Array<Array<{ x: number; z: number; label: string }>> = [
      [
        { x: -13.5, z: -2.8, label: 'QFP Outer Array' },
        { x: -7.5, z: 3.2, label: 'DDR5 Bank West' },
      ],
      [
        { x: -3.2, z: 11.4, label: 'LeeWay GPU Rail' },
        { x: 13.5, z: -2.8, label: 'Model Inference QFP' },
      ],
      [
        { x: 8.5, z: -6.4, label: 'NVMe Storage Array' },
        { x: 7.5, z: 3.4, label: 'DDR5 Bank East' },
      ],
      [
        { x: 13.5, z: 8.2, label: 'Compiler QFP Core' },
        { x: 8.2, z: -11.4, label: 'Thermal Fin Stack' },
      ],
      [
        { x: 3.2, z: 11.4, label: 'Storefront Compute Bus' },
        { x: 12.2, z: 2.2, label: 'Power Capacitor East' },
      ],
      [
        { x: -13.5, z: 8.2, label: 'Foundry Render Node' },
        { x: -8.2, z: 13.2, label: 'Heatsink Bay West' },
      ],
      [
        { x: -8.5, z: -6.4, label: 'Vault NVMe Storage' },
        { x: -12.2, z: -2.2, label: 'Capacitor Bank West' },
      ],
      [
        { x: 0.0, z: 11.8, label: 'LeeWay GPU Triple-Fan' },
        { x: 2.8, z: -6.6, label: 'VRM Copper Toroids' },
      ],
      [
        { x: 10.8, z: -24.2, label: 'Rear I/O Hub East' },
        { x: 8.2, z: 13.2, label: 'Enterprise Thermal Bay' },
      ],
      [
        { x: -10.8, z: -24.2, label: 'Rear I/O Hub West' },
        { x: -2.8, z: -6.6, label: 'VRM Logistics Rail' },
      ],
      [
        { x: -8.2, z: -11.4, label: 'Acoustic Array North' },
        { x: 0.0, z: -11.5, label: 'P2P Signal Bridge' },
      ],
    ];

    lightforms.forEach((lf, idx) => {
      const built = createSyntheticLightformGroup(lf, 1.75);
      const { group: entGroup, hitProxy, core, rings, particles, isAgentLee, dynamicMaterials, workHalo } = built;

      const assignedWorld = worldById.get(lf.currentWorldId);
      const basePool = hardwareDutyPool[idx % hardwareDutyPool.length];
      const dutyStations: Array<{ x: number; z: number; label: string }> = [
        ...(assignedWorld
          ? [
              {
                x: assignedWorld.gatewayCoords.wx * 0.78,
                z: assignedWorld.gatewayCoords.wz * 0.78,
                label: assignedWorld.worldDesignation,
              },
            ]
          : []),
        ...basePool,
      ];

      if (isAgentLee) {
        entGroup.position.set(5.2, 0.42, 0);
      } else {
        const startStation = dutyStations[0];
        entGroup.position.set(startStation.x, 0.42, startStation.z);
      }

      dynamicLightformsGroup.add(entGroup);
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
        baseY: 0.42,
        phase: idx * 1.15,
        harmonicSpeed: 1.5 + (lf.visualDna.harmonicHz % 120) / 100,
        workState: isAgentLee
          ? 'patrol-cpu'
          : idx % 3 === 0
            ? 'performing-work'
            : idx % 3 === 1
              ? 'working-transit'
              : 'returning-to-lee',
        dutyIndex: idx % dutyStations.length,
        stateTimer: 2.5 + (idx % 4) * 1.2,
        targetX: dutyStations[0].x,
        targetZ: dutyStations[0].z,
        dutyStations,
      });
    });
  };

  rebuildDynamicEcosystem(initialWorlds, initialLightforms, initialIsCreator);

  // 6. Animated signal pulses and moving directory/file markers on board roads.
  const pulsePaths: Array<{ a: [number, number]; b: [number, number]; cyan: boolean }> = [];
  for (let s = 0; s < 12; s++) {
    const ang = (s / 12) * Math.PI * 2;
    pulsePaths.push({
      a: [Math.cos(ang) * 6.4, Math.sin(ang) * 6.2],
      b: [Math.cos(ang) * 31.8, Math.sin(ang) * 25.8],
      cyan: s % 3 === 0,
    });
  }
  const pulsesPerPath = 4;
  const pulseGeo = new THREE.SphereGeometry(0.24, 10, 8);
  const pulseMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const pulseMesh = new THREE.InstancedMesh(pulseGeo, pulseMat, pulsePaths.length * pulsesPerPath);
  pulseMesh.frustumCulled = false;

  const pulseState: Array<{ pathIdx: number; t: number; speed: number }> = [];
  const col = new THREE.Color();
  let pi = 0;
  pulsePaths.forEach((p, pathIdx) => {
    for (let k = 0; k < pulsesPerPath; k++) {
      pulseState.push({ pathIdx, t: k / pulsesPerPath, speed: p.cyan ? 0.22 : 0.19 });
      col.setHex(p.cyan ? 0x67e8f9 : 0xfef08a);
      pulseMesh.setColorAt(pi++, col);
    }
  });
  if (pulseMesh.instanceColor) pulseMesh.instanceColor.needsUpdate = true;
  chipLayer.add(pulseMesh);
  geometries.push(pulseGeo);
  materials.push(pulseMat);

  // Connected Concentric + Radial Street Graph (Rings 1..3 × 12 Spokes = 36 Intersections)
  interface RoadNode {
    id: number;
    x: number;
    z: number;
    neighbors: number[];
  }
  const ROAD_RINGS = [
    { rx: 14.8, rz: 12.6 },
    { rx: 24.6, rz: 20.4 },
    { rx: 31.8, rz: 25.8 },
  ];
  const ROAD_NODES: RoadNode[] = [];
  for (let ri = 0; ri < ROAD_RINGS.length; ri++) {
    for (let s = 0; s < 12; s++) {
      const id = ri * 12 + s;
      const ang = (s / 12) * Math.PI * 2;
      const neighbors = [
        ri * 12 + ((s + 1) % 12),
        ri * 12 + ((s + 11) % 12),
      ];
      if (ri > 0) neighbors.push((ri - 1) * 12 + s);
      if (ri < ROAD_RINGS.length - 1) neighbors.push((ri + 1) * 12 + s);
      ROAD_NODES.push({
        id,
        x: Math.cos(ang) * ROAD_RINGS[ri].rx,
        z: Math.sin(ang) * ROAD_RINGS[ri].rz,
        neighbors,
      });
    }
  }

  interface BoardFileAsset {
    mesh: THREE.Group;
    prevNode: number;
    fromNode: number;
    toNode: number;
    t: number;
    worldSpeed: number;
  }
  const pickRandomNextNode = (current: number, avoid: number): number => {
    const nbrs = ROAD_NODES[current].neighbors;
    const filtered = nbrs.filter((n) => n !== avoid);
    const pool = filtered.length > 0 ? filtered : nbrs;
    return pool[Math.floor(Math.random() * pool.length)];
  };

  const boardMovingAssets: BoardFileAsset[] = [];
  for (let i = 0; i < 4; i++) {
    const startNode = ((i * 3) % 12) + 12; // Mid concentric ring
    const nextNode = pickRandomNextNode(startNode, -1);
    const fileGroup = createMovingFileAsset(
      'large',
      i % 2 === 0 ? 0x0ea5e9 : 0xf59e0b,
      i % 2 === 0 ? 0x67e8f9 : 0xfde047,
      2.0,
    );
    chipLayer.add(fileGroup);
    boardMovingAssets.push({
      mesh: fileGroup,
      prevNode: startNode,
      fromNode: startNode,
      toNode: nextNode,
      t: (i * 0.23) % 1,
      worldSpeed: 4.2 + (i % 2) * 0.8,
    });
  }
  for (let i = 0; i < 8; i++) {
    const ringOffset = (i % 3) * 12;
    const startNode = ringOffset + ((i * 2) % 12);
    const nextNode = pickRandomNextNode(startNode, -1);
    const fileGroup = createMovingFileAsset(
      'small',
      i % 2 === 0 ? 0x38bdf8 : 0x34d399,
      0x22d3ee,
      1.9,
      i % 2 === 0 ? 'pdf' : 'image',
    );
    chipLayer.add(fileGroup);
    boardMovingAssets.push({
      mesh: fileGroup,
      prevNode: startNode,
      fromNode: startNode,
      toNode: nextNode,
      t: (i * 0.19) % 1,
      worldSpeed: 6.2 + (i % 3) * 0.9,
    });
  }

  let pulseEnabled = true;

  return {
    group,
    get clickableMeshes() {
      return clickableMeshes;
    },
    get clickableDomeMeshes() {
      return clickableDomeMeshes;
    },
    get clickableLightformMeshes() {
      return clickableLightformMeshes;
    },
    resolveComponent(obj: THREE.Object3D): ComponentSpec | null {
      const cat = componentLookup.get(obj);
      return cat ? COMPONENT_SPECS[cat] ?? null : null;
    },
    resolveWorldGateway(obj: THREE.Object3D): WorldDefinition | null {
      return domeLookup.get(obj) ?? null;
    },
    resolveLightform(obj: THREE.Object3D): SyntheticLightform | null {
      return lightformLookup.get(obj) ?? null;
    },
    syncDynamicEcosystem: rebuildDynamicEcosystem,
    setExplode(amount: number) {
      chipLayer.position.y = amount * 2.4;
      towerLayer.position.y = amount * 5.2;
    },
    setGlowIntensity(high: boolean) {
      cyanMat.emissiveIntensity = high ? 1.4 : 0.95;
      goldGlowMat.emissiveIntensity = high ? 1.25 : 0.85;
    },
    setPulseEnabled(enabled: boolean) {
      pulseEnabled = enabled;
      pulseMesh.visible = enabled;
    },
    update(delta: number, elapsed: number) {
      for (const rotor of fanRotors) {
        rotor.rotation.y += delta * 10.5;
      }

      // 1. Update Agent Lee (walks smoothly around the Central CPU as a color-shifting floating sphere)
      let leeX = 5.2;
      let leeZ = 0;
      const leeEntity = animatedEntities.find((e) => e.isAgentLee);
      if (leeEntity) {
        const leeAngle = elapsed * 0.42;
        leeX = Math.cos(leeAngle) * 5.25;
        leeZ = Math.sin(leeAngle) * 5.15;
        leeEntity.group.position.set(
          leeX,
          leeEntity.baseY + 0.16 + Math.sin(elapsed * 2.4) * 0.14,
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

      // 2. Update Worker Lightforms (Perform job duties at workstations <-> Return to Agent Lee for new task)
      let workerIdx = 0;
      for (const ent of animatedEntities) {
        if (ent.isAgentLee) continue;
        workerIdx++;

        const currentStation = ent.dutyStations[ent.dutyIndex % ent.dutyStations.length];
        if (ent.workState === 'working-transit') {
          const dx = currentStation.x - ent.group.position.x;
          const dz = currentStation.z - ent.group.position.z;
          const dist = Math.hypot(dx, dz);
          if (dist < 0.4) {
            ent.workState = 'performing-work';
            ent.stateTimer = 4.5 + (workerIdx % 3) * 1.2;
          } else {
            const step = Math.min(dist, 3.8 * delta);
            ent.group.position.x += (dx / dist) * step;
            ent.group.position.z += (dz / dist) * step;
            ent.group.rotation.y = Math.atan2(dx, dz);
          }
          if (ent.workHalo) {
            (ent.workHalo.material as THREE.MeshBasicMaterial).opacity = 0.0;
          }
        } else if (ent.workState === 'performing-work') {
          ent.stateTimer -= delta;
          ent.group.rotation.y += delta * 1.6;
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
          // Approach a distinct slot on Agent Lee's outer CPU ring so entities don't collide
          const fanAngle = Math.atan2(leeZ, leeX) + ((workerIdx % 5) - 2) * 0.22;
          const meetX = Math.cos(fanAngle) * 7.25;
          const meetZ = Math.sin(fanAngle) * 7.15;
          const dx = meetX - ent.group.position.x;
          const dz = meetZ - ent.group.position.z;
          const dist = Math.hypot(dx, dz);
          if (dist < 0.75) {
            ent.workState = 'receiving-task';
            ent.stateTimer = 1.85;
          } else {
            const step = Math.min(dist, 4.1 * delta);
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
        ent.group.position.y =
          ent.baseY + 0.14 + Math.sin(elapsed * ent.harmonicSpeed * speedMult + ent.phase) * 0.12;
        ent.core.rotation.y += delta * 1.4 * speedMult;
        ent.rings.forEach((ring, ri) => {
          ring.rotation.z += delta * (1.8 + ri * 0.65) * speedMult * (ri % 2 === 0 ? 1 : -1);
        });
        if (ent.particles) ent.particles.rotation.y -= delta * 0.9 * speedMult;
      }

      // 3. Random Road-Graph Traversal ONLY for Large & Small Vehicles
      for (const v of boardMovingAssets) {
        const a = ROAD_NODES[v.fromNode];
        const b = ROAD_NODES[v.toNode];
        const segLen = Math.max(0.5, Math.hypot(b.x - a.x, b.z - a.z));
        v.t += (delta * v.worldSpeed) / segLen;
        if (v.t >= 1) {
          v.t -= 1;
          const prev = v.fromNode;
          v.fromNode = v.toNode;
          v.prevNode = prev;
          v.toNode = pickRandomNextNode(v.fromNode, v.prevNode);
        }
        const na = ROAD_NODES[v.fromNode];
        const nb = ROAD_NODES[v.toNode];
        v.mesh.position.set(
          na.x + (nb.x - na.x) * v.t,
          0.39,
          na.z + (nb.z - na.z) * v.t,
        );
        v.mesh.rotation.y = Math.atan2(nb.x - na.x, nb.z - na.z);
      }

      if (pulseEnabled) {
        for (let i = 0; i < pulseState.length; i++) {
          const st = pulseState[i];
          st.t = (st.t + delta * st.speed) % 1;
          const path = pulsePaths[st.pathIdx];
          dummy.position.set(
            path.a[0] + (path.b[0] - path.a[0]) * st.t,
            0.45,
            path.a[1] + (path.b[1] - path.a[1]) * st.t,
          );
          dummy.rotation.set(0, 0, 0);
          dummy.updateMatrix();
          pulseMesh.setMatrixAt(i, dummy.matrix);
        }
        pulseMesh.instanceMatrix.needsUpdate = true;
      }
    },
    dispose() {
      pcbTex.dispose();
      for (const texture of gatewayTextures) texture.dispose();
      for (const t of textures) t.dispose();
      for (const g of geometries) g.dispose();
      for (const m of materials) m.dispose();
      for (const asset of boardMovingAssets) disposeGroupResources(asset.mesh);
      while (dynamicGatewaysGroup.children.length > 0) {
        const c = dynamicGatewaysGroup.children[0];
        dynamicGatewaysGroup.remove(c);
        disposeGroupResources(c);
      }
      while (dynamicLightformsGroup.children.length > 0) {
        const c = dynamicLightformsGroup.children[0];
        dynamicLightformsGroup.remove(c);
        disposeGroupResources(c);
      }
    },
  };
}
