/*
LEEWAY HEADER — DO NOT REMOVE
REGION: LEEWAY.ECOSYSTEM.WORLD_RENDERING
TAG: LEEWAY.ECOSYSTEM.WORLD_RENDERING.APPLICATION_LANDMARKS
5WH:
WHAT = Build themed Three.js landmarks for registered applications.
WHY = Make each application world recognizable through its central 3D model.
WHO = LeeWay Sovereign Ecosystem application under Creator authority.
WHERE = src/world/applicationLandmarks.ts
WHEN = 2026-11-30
HOW = Compose typed geometry and materials into reusable Three.js groups.
LICENSE = No license declaration is present in this repository.
*/

import * as THREE from 'three';
import type { WorldArchTheme } from '../ecosystem/worldEngine';

type Vec3 = [number, number, number];

export function createApplicationLandmark(
  theme: WorldArchTheme,
  primaryColor: number,
  accentColor: number,
): THREE.Group {
  const group = new THREE.Group();
  group.name = `${theme} 3D application landmark`;
  group.userData.applicationTheme = theme;

  const primary = new THREE.MeshStandardMaterial({
    color: primaryColor,
    emissive: primaryColor,
    emissiveIntensity: 0.28,
    metalness: 0.48,
    roughness: 0.3,
  });
  const accent = new THREE.MeshStandardMaterial({
    color: accentColor,
    emissive: accentColor,
    emissiveIntensity: 0.62,
    metalness: 0.3,
    roughness: 0.22,
  });
  const bright = new THREE.MeshBasicMaterial({ color: 0xf8fafc });
  const dark = new THREE.MeshStandardMaterial({
    color: 0x0b1220,
    metalness: 0.76,
    roughness: 0.24,
  });
  const glass = new THREE.MeshPhysicalMaterial({
    color: accentColor,
    transparent: true,
    opacity: 0.28,
    roughness: 0.12,
    metalness: 0.14,
    depthWrite: false,
  });

  const add = (
    geometry: THREE.BufferGeometry,
    material: THREE.Material,
    name: string,
    position: Vec3,
    rotation: Vec3 = [0, 0, 0],
  ) => {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.name = name;
    mesh.position.set(...position);
    mesh.rotation.set(...rotation);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    group.add(mesh);
    return mesh;
  };

  const addBase = () =>
    add(new THREE.CylinderGeometry(5.5, 6.1, 0.9, 40), dark, 'application-core-plinth', [0, 0.45, 0]);

  const addControlDial = (index: number, x: number, z: number) => {
    const dial = add(
      new THREE.TorusGeometry(0.58, 0.13, 10, 28),
      accent,
      `voice-control-dial-${index}`,
      [x, 1.22, z],
      [Math.PI / 2, 0, 0],
    );
    add(
      new THREE.CylinderGeometry(0.11, 0.11, 0.18, 12),
      bright,
      `voice-control-knob-${index}`,
      [x, 1.28, z],
    );
    return dial;
  };

  const addLink = (name: string, start: THREE.Vector3, end: THREE.Vector3) => {
    const direction = end.clone().sub(start);
    const midpoint = start.clone().add(end).multiplyScalar(0.5);
    const link = add(
      new THREE.CylinderGeometry(0.065, 0.065, direction.length(), 8),
      accent,
      name,
      [midpoint.x, midpoint.y, midpoint.z],
    );
    link.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), direction.normalize());
    return link;
  };

  switch (theme) {
    case 'voice': {
      addBase();
      add(
        new THREE.SphereGeometry(2.55, 32, 24),
        glass,
        'voice-acoustic-sphere',
        [0, 5.1, 0],
      );
      add(
        new THREE.SphereGeometry(1.12, 24, 18),
        bright,
        'voice-resonance-core',
        [0, 5.1, 0],
      );
      for (let ring = 0; ring < 3; ring++) {
        add(
          new THREE.TorusGeometry(3.25 + ring * 0.7, 0.075, 10, 56),
          accent,
          `voice-acoustic-wave-${ring + 1}`,
          [0, 5.1, 0],
          [Math.PI / 2 + ring * 0.18, ring * 0.4, ring * 0.28],
        );
      }
      addControlDial(1, -3.1, 2.0);
      addControlDial(2, 3.1, 2.0);
      addControlDial(3, -3.1, -2.0);
      addControlDial(4, 3.1, -2.0);
      break;
    }

    case 'vision': {
      addBase();
      add(
        new THREE.CylinderGeometry(3.5, 3.9, 0.75, 40),
        primary,
        'vision-lens-platform',
        [0, 1.05, 0],
      );
      add(
        new THREE.SphereGeometry(2.65, 36, 24),
        glass,
        'vision-lens-glass',
        [0, 4.8, 0],
      );
      add(
        new THREE.SphereGeometry(1.18, 28, 20),
        dark,
        'vision-insight-pupil',
        [0, 4.8, 0],
      );
      add(
        new THREE.TorusGeometry(3.05, 0.34, 12, 48),
        accent,
        'vision-optical-iris',
        [0, 4.8, 0],
        [Math.PI / 2, 0, 0],
      );
      add(
        new THREE.TorusGeometry(1.55, 0.12, 10, 40),
        bright,
        'vision-focus-ring',
        [0, 4.8, 0],
        [Math.PI / 2, 0, 0],
      );
      for (let ray = 0; ray < 8; ray++) {
        const angle = (ray / 8) * Math.PI * 2;
        const x = Math.cos(angle) * 4.5;
        const z = Math.sin(angle) * 4.5;
        add(
          new THREE.CylinderGeometry(0.035, 0.16, 3.4, 6),
          glass,
          `vision-light-ray-${ray + 1}`,
          [x, 5.0, z],
          [0, -angle, Math.PI / 4],
        );
      }
      break;
    }

    case 'modelhub': {
      addBase();
      add(
        new THREE.CylinderGeometry(2.4, 3.1, 2.2, 12),
        primary,
        'modelhub-tensor-pedestal',
        [0, 1.8, 0],
      );
      add(
        new THREE.IcosahedronGeometry(2.1, 1),
        accent,
        'modelhub-tensor-core',
        [0, 5.0, 0],
      );
      for (let node = 0; node < 8; node++) {
        const angle = (node / 8) * Math.PI * 2;
        const radius = node % 2 === 0 ? 4.2 : 5.1;
        const point = new THREE.Vector3(
          Math.cos(angle) * radius,
          4.3 + (node % 3) * 0.8,
          Math.sin(angle) * radius,
        );
        addLink(`modelhub-tensor-link-${node + 1}`, new THREE.Vector3(0, 5, 0), point);
        add(
          new THREE.SphereGeometry(0.36, 12, 10),
          node % 2 === 0 ? bright : primary,
          `modelhub-inference-node-${node + 1}`,
          point.toArray() as Vec3,
        );
      }
      break;
    }

    case 'continuum': {
      addBase();
      add(
        new THREE.SphereGeometry(2.45, 36, 28),
        glass,
        'continuum-context-sphere',
        [0, 5.0, 0],
      );
      add(
        new THREE.SphereGeometry(0.75, 20, 16),
        bright,
        'continuum-lineage-core',
        [0, 5.0, 0],
      );
      for (let ring = 0; ring < 3; ring++) {
        add(
          new THREE.TorusGeometry(3.2 + ring * 0.66, 0.075, 10, 56),
          ring === 1 ? bright : accent,
          `continuum-lineage-orbit-${ring + 1}`,
          [0, 5.0, 0],
          [Math.PI / 2 + ring * 0.45, ring * 0.26, ring * 0.38],
        );
      }
      for (let record = 0; record < 6; record++) {
        const angle = (record / 6) * Math.PI * 2;
        add(
          new THREE.BoxGeometry(0.58, 0.78, 0.12),
          record % 2 === 0 ? bright : primary,
          `continuum-lineage-record-${record + 1}`,
          [Math.cos(angle) * 4.55, 5.0 + Math.sin(angle * 2) * 0.5, Math.sin(angle) * 4.55],
        );
      }
      break;
    }

    case 'diagnostics': {
      addBase();
      add(
        new THREE.BoxGeometry(10.2, 0.8, 4.8),
        dark,
        'leeway-gpu-card',
        [0, 1.45, 0],
      );
      add(
        new THREE.BoxGeometry(9.4, 0.22, 3.9),
        primary,
        'leeway-gpu-shroud',
        [0, 2.0, 0],
      );
      for (let fan = 0; fan < 3; fan++) {
        const x = (fan - 1) * 2.65;
        add(
          new THREE.TorusGeometry(0.88, 0.12, 10, 32),
          accent,
          `leeway-gpu-fan-ring-${fan + 1}`,
          [x, 2.42, 0],
        );
        add(
          new THREE.CylinderGeometry(0.14, 0.14, 0.18, 12),
          bright,
          `leeway-gpu-fan-hub-${fan + 1}`,
          [x, 2.44, 0],
        );
      }
      add(
        new THREE.BoxGeometry(8.8, 0.18, 0.55),
        accent,
        'leeway-gpu-pcie-connector',
        [0, 0.98, 2.42],
      );
      break;
    }

    case 'office': {
      addBase();
      for (let page = 0; page < 4; page++) {
        add(
          new THREE.BoxGeometry(4.4 - page * 0.2, 0.18, 5.3 - page * 0.16),
          page % 2 === 0 ? bright : primary,
          `office-document-stack-${page + 1}`,
          [0, 1.05 + page * 0.24, 0],
          [0, page * 0.035, 0],
        );
      }
      for (let line = 0; line < 4; line++) {
        add(
          new THREE.BoxGeometry(2.4 - line * 0.18, 0.06, 0.12),
          accent,
          `office-document-line-${line + 1}`,
          [0, 2.15, -1.35 + line * 0.62],
        );
      }
      break;
    }

    case 'ide': {
      addBase();
      add(
        new THREE.OctahedronGeometry(2.2, 0),
        accent,
        'ide-compiler-core',
        [0, 4.6, 0],
      );
      for (const [index, x] of [-1, 1].entries()) {
        add(
          new THREE.BoxGeometry(0.35, 4.8, 0.35),
          bright,
          `ide-code-bracket-${index + 1}-vertical`,
          [x * 3.6, 4.5, 0],
        );
        add(
          new THREE.BoxGeometry(1.35, 0.35, 0.35),
          bright,
          `ide-code-bracket-${index + 1}-top`,
          [x * 3.0, 6.7, 0],
        );
        add(
          new THREE.BoxGeometry(1.35, 0.35, 0.35),
          bright,
          `ide-code-bracket-${index + 1}-bottom`,
          [x * 3.0, 2.3, 0],
        );
      }
      break;
    }

    case 'foundry': {
      addBase();
      add(
        new THREE.CylinderGeometry(3.3, 4.2, 3.6, 12),
        dark,
        'foundry-forge-body',
        [0, 2.2, 0],
      );
      add(
        new THREE.ConeGeometry(2.05, 4.8, 8),
        accent,
        'foundry-forge-flame',
        [0, 6.2, 0],
      );
      add(
        new THREE.ConeGeometry(1.05, 3.0, 8),
        bright,
        'foundry-forge-hot-core',
        [0, 5.55, 0],
      );
      break;
    }

    case 'marketplace': {
      addBase();
      add(
        new THREE.BoxGeometry(8.0, 0.7, 5.5),
        accent,
        'marketplace-storefront-awning',
        [0, 6.0, 0],
      );
      add(
        new THREE.BoxGeometry(7.5, 3.7, 0.45),
        bright,
        'marketplace-showcase-sign',
        [0, 4.0, -2.4],
      );
      for (let column = 0; column < 4; column++) {
        add(
          new THREE.CylinderGeometry(0.24, 0.32, 5.0, 10),
          primary,
          `marketplace-storefront-column-${column + 1}`,
          [-3.1 + column * 2.05, 2.9, 1.85],
        );
      }
      break;
    }

    case 'vault': {
      addBase();
      for (let record = 0; record < 5; record++) {
        const angle = (record / 5) * Math.PI * 2;
        add(
          new THREE.BoxGeometry(1.15, 5.0 + (record % 2), 1.15),
          record % 2 === 0 ? primary : accent,
          `vault-artifact-monolith-${record + 1}`,
          [Math.cos(angle) * 3.4, 3.3, Math.sin(angle) * 3.4],
        );
      }
      add(
        new THREE.DodecahedronGeometry(1.65, 0),
        bright,
        'vault-provenance-core',
        [0, 4.6, 0],
      );
      break;
    }

    case 'crm': {
      addBase();
      const points: THREE.Vector3[] = [];
      for (let node = 0; node < 6; node++) {
        const angle = (node / 6) * Math.PI * 2;
        points.push(
          new THREE.Vector3(Math.cos(angle) * 4.0, 3.3 + (node % 2) * 1.1, Math.sin(angle) * 4.0),
        );
      }
      points.forEach((point, index) => {
        addLink(`crm-relationship-link-${index + 1}`, new THREE.Vector3(0, 4.2, 0), point);
        add(
          new THREE.SphereGeometry(0.52, 16, 12),
          index % 2 === 0 ? accent : bright,
          `crm-customer-resource-node-${index + 1}`,
          point.toArray() as Vec3,
        );
      });
      add(
        new THREE.IcosahedronGeometry(1.35, 1),
        primary,
        'crm-enterprise-core',
        [0, 4.2, 0],
      );
      break;
    }

    case 'logistics': {
      addBase();
      add(
        new THREE.TorusGeometry(3.4, 0.11, 10, 48),
        accent,
        'logistics-route-ring',
        [0, 2.4, 0],
        [Math.PI / 2, 0, 0],
      );
      add(
        new THREE.BoxGeometry(2.4, 2.4, 2.4),
        primary,
        'logistics-parcel-core',
        [0, 3.4, 0],
      );
      for (let route = 0; route < 4; route++) {
        const angle = (route / 4) * Math.PI * 2;
        const x = Math.cos(angle) * 4.8;
        const z = Math.sin(angle) * 4.8;
        add(
          new THREE.BoxGeometry(1.4, 0.16, 1.4),
          bright,
          `logistics-district-parcel-${route + 1}`,
          [x, 1.35, z],
        );
      }
      break;
    }

    case 'agent-roster': {
      addBase();
      add(
        new THREE.IcosahedronGeometry(1.65, 1),
        bright,
        'agent-roster-identity-star',
        [0, 5.0, 0],
      );
      add(
        new THREE.TorusGeometry(4.4, 0.1, 10, 48),
        accent,
        'agent-roster-constellation-orbit',
        [0, 5.0, 0],
        [Math.PI / 2, 0.28, 0.16],
      );
      for (let node = 0; node < 8; node++) {
        const angle = (node / 8) * Math.PI * 2;
        const point = new THREE.Vector3(
          Math.cos(angle) * 4.0,
          3.7 + (node % 3) * 0.8,
          Math.sin(angle) * 4.0,
        );
        addLink(`agent-roster-constellation-link-${node + 1}`, new THREE.Vector3(0, 5, 0), point);
        add(
          new THREE.SphereGeometry(0.38, 14, 10),
          node % 2 === 0 ? primary : accent,
          `agent-roster-sample-node-${node + 1}`,
          point.toArray() as Vec3,
        );
      }
      break;
    }

    case 'agent-skills': {
      addBase();
      add(
        new THREE.CylinderGeometry(3.0, 3.8, 1.0, 8),
        primary,
        'agent-skills-academy-platform',
        [0, 1.35, 0],
      );
      add(
        new THREE.DodecahedronGeometry(1.75, 0),
        accent,
        'agent-skills-learning-core',
        [0, 4.5, 0],
      );
      for (let station = 0; station < 3; station++) {
        const angle = (station / 3) * Math.PI * 2;
        const point = new THREE.Vector3(
          Math.cos(angle) * 4.8,
          1.45,
          Math.sin(angle) * 4.8,
        );
        add(
          new THREE.BoxGeometry(1.5, 1.0, 1.5),
          station === 1 ? bright : primary,
          `agent-skills-practice-podium-${station + 1}`,
          point.toArray() as Vec3,
        );
        add(
          new THREE.CylinderGeometry(0.12, 0.12, 2.4, 8),
          accent,
          `agent-skills-learning-beacon-${station + 1}`,
          [point.x, 3.1, point.z],
        );
      }
      break;
    }

    case 'employment': {
      addBase();
      add(
        new THREE.IcosahedronGeometry(2.2, 1),
        primary,
        'employment-lightform-beacon',
        [0, 4.4, 0],
      );
      for (let ring = 0; ring < 3; ring++) {
        add(
          new THREE.TorusGeometry(2.8 + ring * 0.62, 0.085, 10, 48),
          ring === 1 ? bright : accent,
          `employment-role-orbit-${ring + 1}`,
          [0, 4.4, 0],
          [Math.PI / 2 + ring * 0.36, ring * 0.23, ring * 0.31],
        );
      }
      break;
    }

    case 'core': {
      addBase();
      add(
        new THREE.IcosahedronGeometry(2.35, 2),
        primary,
        'core-digital-brain',
        [0, 5.0, 0],
      );
      for (let ring = 0; ring < 3; ring++) {
        add(
          new THREE.TorusGeometry(3.0 + ring * 0.7, 0.075, 10, 48),
          ring === 1 ? bright : accent,
          `core-governance-orbit-${ring + 1}`,
          [0, 5.0, 0],
          [Math.PI / 2 + ring * 0.44, ring * 0.24, ring * 0.34],
        );
      }
      break;
    }
  }

  return group;
}
