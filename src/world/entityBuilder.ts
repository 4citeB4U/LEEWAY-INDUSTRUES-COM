/*
LEEWAY HEADER — DO NOT REMOVE
REGION: LEEWAY.ECOSYSTEM.ENTITIES
TAG: LEEWAY.ECOSYSTEM.ENTITIES.LIGHTFORMS_AND_FILE_ASSETS
5WH:
WHAT = Build reusable Three.js models for synthetic lightforms, application landmarks, and moving files.
WHY = Represent world inhabitants, app identities, and file transport with consistent scene assets.
WHO = LeeWay Sovereign Ecosystem application under Creator authority.
WHERE = src/world/entityBuilder.ts
WHEN = 2026-11-30
HOW = Construct typed geometry, materials, animation parts, and disposal routines.
LICENSE = No license declaration is present in this repository.
*/

import * as THREE from 'three';
import { SyntheticLightform } from '../ecosystem/lightformEngine';

export type LightformWorkPhase =
  | 'patrol-cpu'
  | 'working-transit'
  | 'performing-work'
  | 'returning-to-lee'
  | 'receiving-task';

export interface AnimatedLightformEntity {
  lightform: SyntheticLightform;
  group: THREE.Group;
  core: THREE.Mesh;
  rings: THREE.Mesh[];
  particles?: THREE.Points;
  isAgentLee: boolean;
  dynamicMaterials?: {
    coreMat: THREE.MeshStandardMaterial;
    ringMat: THREE.MeshBasicMaterial;
    padMat: THREE.MeshBasicMaterial;
  };
  workHalo?: THREE.Mesh;
  baseY: number;
  phase: number;
  harmonicSpeed: number;
  workState: LightformWorkPhase;
  dutyIndex: number;
  stateTimer: number;
  targetX: number;
  targetZ: number;
  dutyStations: Array<{ x: number; z: number; label: string }>;
}

export function createSyntheticLightformGroup(
  lightform: SyntheticLightform,
  scale = 1,
): {
  group: THREE.Group;
  hitProxy: THREE.Mesh;
  core: THREE.Mesh;
  rings: THREE.Mesh[];
  particles: THREE.Points;
  isAgentLee: boolean;
  dynamicMaterials: {
    coreMat: THREE.MeshStandardMaterial;
    ringMat: THREE.MeshBasicMaterial;
    padMat: THREE.MeshBasicMaterial;
  };
  workHalo: THREE.Mesh;
} {
  const group = new THREE.Group();
  const { visualDna } = lightform;
  const isAgentLee = lightform.lightformId === 'LW-LF-0001-APEX';

  const primaryHex = new THREE.Color(visualDna.primaryColor).getHex();
  const secondaryHex = new THREE.Color(visualDna.secondaryColor).getHex();

  const crystalMat = new THREE.MeshStandardMaterial({
    color: primaryHex,
    emissive: primaryHex,
    emissiveIntensity: isAgentLee ? 1.15 : 0.95,
    roughness: isAgentLee ? 0.08 : 0.14,
    metalness: isAgentLee ? 0.2 : 0.35,
    transparent: true,
    opacity: 0.94,
  });

  const innerCoreMat = new THREE.MeshBasicMaterial({
    color: 0xffffff,
  });

  const ringMat = new THREE.MeshBasicMaterial({
    color: secondaryHex,
    side: THREE.DoubleSide,
    transparent: true,
    opacity: 0.85,
  });

  let core: THREE.Mesh;
  const rings: THREE.Mesh[] = [];

  if (isAgentLee) {
    // Agent Lee: Radiant floating sphere matching the same size footprint as the other Lightforms,
    // whose color shifts continuously while walking/gliding around the Central CPU.
    const sphereGeo = new THREE.SphereGeometry(0.44 * scale, 28, 22);
    core = new THREE.Mesh(sphereGeo, crystalMat);
    core.position.y = 0.96 * scale;
    group.add(core);

    const heartGeo = new THREE.SphereGeometry(0.18 * scale, 16, 14);
    const heart = new THREE.Mesh(heartGeo, innerCoreMat);
    heart.position.y = 0.96 * scale;
    group.add(heart);

    for (let r = 0; r < 2; r++) {
      const rGeo = new THREE.TorusGeometry((0.56 + r * 0.09) * scale, 0.018 * scale, 8, 32);
      const rMesh = new THREE.Mesh(rGeo, ringMat);
      rMesh.position.y = 0.96 * scale;
      rMesh.rotation.x = Math.PI / 2.6 + r * 0.7;
      rMesh.rotation.y = r * 0.85;
      group.add(rMesh);
      rings.push(rMesh);
    }
  } else {
    // 1. Floating Harmonic Energy Base Column (crystalline inverted pyramid, zero human limbs)
    const baseConeGeo = new THREE.ConeGeometry(0.18 * scale, 0.54 * scale, 6);
    baseConeGeo.rotateX(Math.PI);
    const baseCone = new THREE.Mesh(baseConeGeo, crystalMat);
    baseCone.position.y = 0.42 * scale;
    group.add(baseCone);

    // 2. Primary Crystalline Core driven by VisualDNA coreGeometry
    let coreGeo: THREE.BufferGeometry;
    if (visualDna.coreGeometry === 'icosahedron') {
      coreGeo = new THREE.IcosahedronGeometry(0.22 * scale, 0);
    } else if (visualDna.coreGeometry === 'dodecahedron') {
      coreGeo = new THREE.DodecahedronGeometry(0.21 * scale, 0);
    } else if (visualDna.coreGeometry === 'prism') {
      coreGeo = new THREE.CylinderGeometry(0.16 * scale, 0.16 * scale, 0.42 * scale, 6);
    } else if (visualDna.coreGeometry === 'stellated') {
      coreGeo = new THREE.OctahedronGeometry(0.25 * scale, 1);
    } else {
      coreGeo = new THREE.OctahedronGeometry(0.23 * scale, 0);
    }

    core = new THREE.Mesh(coreGeo, crystalMat);
    core.position.y = 0.96 * scale;
    group.add(core);

    const heartGeo = new THREE.OctahedronGeometry(0.1 * scale, 0);
    const heart = new THREE.Mesh(heartGeo, innerCoreMat);
    heart.position.y = 0.96 * scale;
    group.add(heart);

    // 3. Crystalline Energy Wing Shards
    const shardGeo = new THREE.ConeGeometry(0.055 * scale, 0.38 * scale * visualDna.wingSpan, 4);
    for (const dir of [-1, 1]) {
      const upperShard = new THREE.Mesh(shardGeo, crystalMat);
      upperShard.position.set(dir * 0.28 * scale * visualDna.wingSpan, 1.02 * scale, 0);
      upperShard.rotation.z = dir * -0.78;
      group.add(upperShard);

      const lowerShard = new THREE.Mesh(shardGeo, ringMat);
      lowerShard.scale.set(0.75, 0.75, 0.75);
      lowerShard.position.set(dir * 0.22 * scale * visualDna.wingSpan, 0.72 * scale, 0);
      lowerShard.rotation.z = dir * -1.15;
      group.add(lowerShard);
    }

    // 4. Multi-Ring Orbital Gyroscopes
    for (let r = 0; r < visualDna.orbitalRings; r++) {
      const rRadius = (0.31 + r * 0.085) * scale;
      const rGeo = new THREE.TorusGeometry(rRadius, 0.016 * scale, 8, 28);
      const rMesh = new THREE.Mesh(rGeo, ringMat);
      rMesh.position.y = 0.96 * scale;
      rMesh.rotation.x = Math.PI / 2.5 + r * 0.55;
      rMesh.rotation.y = r * 0.8;
      group.add(rMesh);
      rings.push(rMesh);
    }
  }

  // 5. Particle Cloud Signature
  const pCount = visualDna.particleDensity;
  const pPos = new Float32Array(pCount * 3);
  for (let i = 0; i < pCount; i++) {
    const ang = (i / pCount) * Math.PI * 2;
    const rad = (isAgentLee ? 0.54 : 0.28 + (i % 3) * 0.1) * scale;
    pPos[i * 3] = Math.cos(ang) * rad;
    pPos[i * 3 + 1] = (0.55 + ((i * 0.13) % 0.85)) * scale;
    pPos[i * 3 + 2] = Math.sin(ang) * rad;
  }
  const pGeo = new THREE.BufferGeometry();
  pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
  const pMat = new THREE.PointsMaterial({
    color: secondaryHex,
    size: 0.08 * scale,
    transparent: true,
    opacity: 0.92,
  });
  const particles = new THREE.Points(pGeo, pMat);
  group.add(particles);

  // 6. Ground Energy Pad & Active Work Pulse Halo
  const padGeo = new THREE.RingGeometry(0.26 * scale, 0.38 * scale, 24);
  const padMat = new THREE.MeshBasicMaterial({
    color: primaryHex,
    side: THREE.DoubleSide,
    transparent: true,
    opacity: 0.78,
  });
  const pad = new THREE.Mesh(padGeo, padMat);
  pad.rotation.x = -Math.PI / 2;
  pad.position.y = 0.02;
  group.add(pad);

  const workHaloGeo = new THREE.RingGeometry(0.42 * scale, 0.52 * scale, 24);
  const workHaloMat = new THREE.MeshBasicMaterial({
    color: 0xfef08a,
    side: THREE.DoubleSide,
    transparent: true,
    opacity: 0.0,
  });
  const workHalo = new THREE.Mesh(workHaloGeo, workHaloMat);
  workHalo.rotation.x = -Math.PI / 2;
  workHalo.position.y = 0.03;
  group.add(workHalo);

  // 7. Generous Invisible Layer-1 Raycast Hit Proxy
  const hitGeo = new THREE.CylinderGeometry(0.9 * scale, 0.9 * scale, 2.0 * scale, 10);
  const hitMat = new THREE.MeshBasicMaterial({ visible: false });
  const hitProxy = new THREE.Mesh(hitGeo, hitMat);
  hitProxy.position.y = 0.95 * scale;
  hitProxy.layers.enable(1);
  group.add(hitProxy);

  return {
    group,
    hitProxy,
    core,
    rings,
    particles,
    isAgentLee,
    dynamicMaterials: { coreMat: crystalMat, ringMat, padMat },
    workHalo,
  };
}

export function createMovingFileAsset(
  size: 'large' | 'small',
  primaryColor: number,
  accentColor: number,
  scale = 1,
  fileType: 'pdf' | 'image' = 'pdf',
): THREE.Group {
  const g = new THREE.Group();
  g.name = size === 'large' ? 'Moving directory folder' : `Moving ${fileType.toUpperCase()} file`;
  g.userData.assetKind = size === 'large' ? 'directory' : 'file';
  g.userData.fileType = size === 'large' ? 'folder' : fileType;

  if (size === 'large') {
    const folderMat = new THREE.MeshStandardMaterial({
      color: primaryColor,
      roughness: 0.62,
      metalness: 0.12,
    });
    const pocketMat = new THREE.MeshStandardMaterial({
      color: accentColor,
      roughness: 0.58,
      metalness: 0.08,
    });
    const paperMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.82 });
    const markMat = new THREE.MeshBasicMaterial({ color: 0x475569 });
    const labelMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });

    const body = new THREE.Mesh(
      new THREE.BoxGeometry(0.78 * scale, 0.07 * scale, 0.64 * scale),
      folderMat,
    );
    body.name = 'directory-body';
    body.position.y = 0.075 * scale;
    g.add(body);

    const tab = new THREE.Mesh(
      new THREE.BoxGeometry(0.3 * scale, 0.07 * scale, 0.16 * scale),
      pocketMat,
    );
    tab.name = 'directory-tab';
    tab.position.set(-0.2 * scale, 0.075 * scale, -0.34 * scale);
    g.add(tab);

    for (let i = 0; i < 2; i++) {
      const sheet = new THREE.Mesh(
        new THREE.BoxGeometry((0.55 - i * 0.04) * scale, 0.018 * scale, (0.44 - i * 0.04) * scale),
        paperMat,
      );
      sheet.name = `directory-paper-${i + 1}`;
      sheet.position.set(i * 0.025 * scale, (0.12 + i * 0.02) * scale, -0.075 * scale);
      g.add(sheet);
    }

    const pocket = new THREE.Mesh(
      new THREE.BoxGeometry(0.76 * scale, 0.05 * scale, 0.3 * scale),
      pocketMat,
    );
    pocket.name = 'directory-pocket';
    pocket.position.set(0, 0.17 * scale, 0.16 * scale);
    g.add(pocket);

    const label = new THREE.Mesh(
      new THREE.BoxGeometry(0.2 * scale, 0.012 * scale, 0.04 * scale),
      labelMat,
    );
    label.name = 'directory-label';
    label.position.set(-0.16 * scale, 0.201 * scale, 0.15 * scale);
    g.add(label);

    for (let i = 0; i < 3; i++) {
      const mark = new THREE.Mesh(
        new THREE.BoxGeometry((0.25 - i * 0.03) * scale, 0.008 * scale, 0.016 * scale),
        markMat,
      );
      mark.name = `directory-index-line-${i + 1}`;
      mark.position.set(0, 0.16 * scale, (-0.22 + i * 0.055) * scale);
      g.add(mark);
    }
  } else {
    const paperMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.8 });
    const foldMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.76 });
    const lineMat = new THREE.MeshBasicMaterial({ color: primaryColor });
    const pdfMat = new THREE.MeshBasicMaterial({ color: 0xdc2626 });

    const sheet = new THREE.Mesh(
      new THREE.BoxGeometry(0.46 * scale, 0.035 * scale, 0.62 * scale),
      paperMat,
    );
    sheet.name = 'file-sheet';
    sheet.position.y = 0.06 * scale;
    g.add(sheet);

    const foldShape = new THREE.Shape();
    foldShape.moveTo(0, 0);
    foldShape.lineTo(0.1 * scale, 0);
    foldShape.lineTo(0.1 * scale, 0.1 * scale);
    foldShape.closePath();
    const fold = new THREE.Mesh(new THREE.ShapeGeometry(foldShape), foldMat);
    fold.name = 'file-folded-corner';
    fold.rotation.x = -Math.PI / 2;
    fold.position.set(0.11 * scale, 0.082 * scale, -0.2 * scale);
    g.add(fold);

    if (fileType === 'pdf') {
      const badge = new THREE.Mesh(
        new THREE.BoxGeometry(0.2 * scale, 0.012 * scale, 0.09 * scale),
        pdfMat,
      );
      badge.name = 'pdf-file-badge';
      badge.position.set(0, 0.086 * scale, -0.19 * scale);
      g.add(badge);

      for (let i = 0; i < 3; i++) {
        const line = new THREE.Mesh(
          new THREE.BoxGeometry((0.32 - i * 0.035) * scale, 0.008 * scale, 0.018 * scale),
          lineMat,
        );
        line.name = `pdf-text-line-${i + 1}`;
        line.position.set(0, 0.086 * scale, (0.015 + i * 0.075) * scale);
        g.add(line);
      }
    } else {
      const thumbnail = new THREE.Mesh(
        new THREE.BoxGeometry(0.32 * scale, 0.012 * scale, 0.27 * scale),
        new THREE.MeshBasicMaterial({ color: 0x0f172a }),
      );
      thumbnail.name = 'image-thumbnail';
      thumbnail.position.set(0, 0.085 * scale, -0.035 * scale);
      g.add(thumbnail);

      const addMountain = (
        name: string,
        x: number,
        z: number,
        width: number,
        depth: number,
        color: number,
      ) => {
        const shape = new THREE.Shape();
        shape.moveTo(0, 0);
        shape.lineTo(width * scale, 0);
        shape.lineTo(0, depth * scale);
        shape.closePath();
        const mountain = new THREE.Mesh(
          new THREE.ShapeGeometry(shape),
          new THREE.MeshBasicMaterial({ color }),
        );
        mountain.name = name;
        mountain.rotation.x = -Math.PI / 2;
        mountain.position.set(x * scale, 0.094 * scale, z * scale);
        g.add(mountain);
      };

      addMountain('image-mountain-far', -0.12, 0.08, 0.17, 0.18, 0x34d399);
      addMountain('image-mountain-near', -0.015, 0.065, 0.16, 0.13, 0x38bdf8);

      const sun = new THREE.Mesh(
        new THREE.SphereGeometry(0.027 * scale, 8, 6),
        new THREE.MeshBasicMaterial({ color: 0xfde047 }),
      );
      sun.name = 'image-sun';
      sun.position.set(0.095 * scale, 0.108 * scale, -0.115 * scale);
      g.add(sun);

      for (let i = 0; i < 2; i++) {
        const line = new THREE.Mesh(
          new THREE.BoxGeometry((0.31 - i * 0.05) * scale, 0.008 * scale, 0.018 * scale),
          lineMat,
        );
        line.name = `image-file-line-${i + 1}`;
        line.position.set(0, 0.086 * scale, (0.17 + i * 0.065) * scale);
        g.add(line);
      }
    }
  }

  return g;
}

export function createWorldVehicle(color: number): THREE.Group {
  const vehicle = new THREE.Group();
  vehicle.name = 'World road vehicle';
  vehicle.userData.assetKind = 'vehicle';

  const bodyMat = new THREE.MeshStandardMaterial({ color, roughness: 0.42, metalness: 0.45 });
  const cabinMat = new THREE.MeshStandardMaterial({
    color: 0x9bdcf5,
    roughness: 0.18,
    metalness: 0.2,
    transparent: true,
    opacity: 0.72,
  });
  const tireMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.9 });
  const lampMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });
  const body = new THREE.Mesh(new THREE.BoxGeometry(1.65, 0.62, 3.2), bodyMat);
  body.name = 'vehicle-chassis';
  body.position.y = 0.68;
  vehicle.add(body);

  const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.68, 1.55), cabinMat);
  cabin.name = 'vehicle-cabin';
  cabin.position.set(0, 1.28, -0.15);
  vehicle.add(cabin);

  const wheelGeo = new THREE.CylinderGeometry(0.34, 0.34, 0.22, 12);
  wheelGeo.rotateZ(Math.PI / 2);
  for (const x of [-0.82, 0.82]) {
    for (const z of [-1.0, 1.0]) {
      const wheel = new THREE.Mesh(wheelGeo, tireMat);
      wheel.name = 'vehicle-wheel';
      wheel.position.set(x, 0.34, z);
      vehicle.add(wheel);
    }
  }

  const lampGeo = new THREE.BoxGeometry(0.24, 0.12, 0.08);
  for (const x of [-0.48, 0.48]) {
    const lamp = new THREE.Mesh(lampGeo, lampMat);
    lamp.name = 'vehicle-headlight';
    lamp.position.set(x, 0.76, 1.62);
    vehicle.add(lamp);
  }

  return vehicle;
}

export function disposeGroupResources(root: THREE.Object3D): void {
  root.traverse((child) => {
    if (
      child instanceof THREE.Mesh ||
      child instanceof THREE.LineSegments ||
      child instanceof THREE.Points
    ) {
      child.geometry.dispose();
      if (Array.isArray(child.material)) {
        child.material.forEach((m) => m.dispose());
      } else {
        child.material.dispose();
      }
    }
  });
}
