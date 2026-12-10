import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import {
  CatalogAssetSpec,
  CustomBlueprintPart,
  MaterialOverride,
} from './types';
import { textureLibrary } from './textures';

const pbrMaterialCache = new Map<string, THREE.MeshStandardMaterial>();

function makePbr(params: THREE.MeshStandardMaterialParameters): THREE.MeshStandardMaterial {
  const canReuse =
    !params.map &&
    !params.normalMap &&
    !params.roughnessMap &&
    !params.emissiveMap &&
    !params.alphaMap &&
    !params.metalnessMap &&
    !params.aoMap &&
    !params.bumpMap &&
    !params.displacementMap;
  if (!canReuse) return new THREE.MeshStandardMaterial(params);
  const key = JSON.stringify({
    color: params.color,
    metalness: params.metalness,
    roughness: params.roughness,
    emissive: params.emissive,
    emissiveIntensity: params.emissiveIntensity,
    transparent: params.transparent,
    opacity: params.opacity,
    side: params.side,
    depthWrite: params.depthWrite,
  });
  const existing = pbrMaterialCache.get(key);
  if (existing) return existing;
  const material = new THREE.MeshStandardMaterial(params);
  pbrMaterialCache.set(key, material);
  return material;
}

let cachedFireLogoTexture: THREE.Texture | null = null;
function getSharedFireLogoTexture(): THREE.Texture {
  if (!cachedFireLogoTexture) {
    const loader = new THREE.TextureLoader();
    cachedFireLogoTexture = loader.load('./assets/aistudio/fire-logo_c89f5487.webp');
    cachedFireLogoTexture.colorSpace = THREE.SRGBColorSpace;
    cachedFireLogoTexture.anisotropy = 8;
    cachedFireLogoTexture.minFilter = THREE.LinearMipmapLinearFilter;
    cachedFireLogoTexture.magFilter = THREE.LinearFilter;
  }
  return cachedFireLogoTexture;
}

function addContactShadow(group: THREE.Group, radiusX: number, radiusZ: number) {
  const mat = new THREE.MeshBasicMaterial({
    map: textureLibrary.getContactShadowTexture(),
    transparent: true,
    depthWrite: false,
    opacity: 0.48,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });
  const plane = new THREE.Mesh(new THREE.PlaneGeometry(radiusX * 2.2, radiusZ * 2.2), mat);
  plane.rotation.x = -Math.PI / 2;
  plane.position.y = 0.015;
  plane.userData.isShadowDecal = true;
  plane.receiveShadow = false;
  plane.castShadow = false;
  group.add(plane);
}

function addMesh(
  parent: THREE.Object3D,
  geo: THREE.BufferGeometry,
  mat: THREE.Material | THREE.Material[],
  pos: [number, number, number] = [0, 0, 0],
  rot: [number, number, number] = [0, 0, 0],
  castShadow = true,
  receiveShadow = true
): THREE.Mesh {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(pos[0], pos[1], pos[2]);
  m.rotation.set(rot[0], rot[1], rot[2]);
  m.castShadow = castShadow;
  m.receiveShadow = receiveShadow;
  parent.add(m);
  return m;
}

function resolveColors(spec: CatalogAssetSpec, variantId?: string): { primary: string; accent: string } {
  const variant = spec.variants.find((v) => v.id === variantId) ?? spec.variants[0];
  return {
    primary: variant?.primaryColor ?? '#334155',
    accent: variant?.accentColor ?? spec.accentHex ?? '#38bdf8',
  };
}

// 1. FUTURISTIC OFFICE BUILDING
function buildFuturisticOfficeTower(primary: string, accent: string): THREE.Group {
  const g = new THREE.Group();
  const glassTex = textureLibrary.getArchitecturalGlass(accent);
  const metalTex = textureLibrary.getBrushedMetal(primary);

  const plinthMat = makePbr({ color: '#1b2230', metalness: 0.55, roughness: 0.35, map: metalTex.map });
  const glassMat = makePbr({
    color: '#ffffff',
    map: glassTex.map,
    emissive: '#ffffff',
    emissiveMap: glassTex.emissiveMap,
    emissiveIntensity: 0.9,
    roughnessMap: glassTex.roughnessMap,
    roughness: 0.22,
    metalness: 0.72,
  });
  const frameMat = makePbr({ color: primary, metalness: 0.85, roughness: 0.22, map: metalTex.map });
  const glowMat = makePbr({
    color: accent,
    emissive: accent,
    emissiveIntensity: 1.5,
    roughness: 0.2,
    metalness: 0.4,
  });

  // Stepped entry podium
  addMesh(g, new THREE.BoxGeometry(4.4, 0.5, 4.4), plinthMat, [0, 0.25, 0]);
  addMesh(g, new THREE.BoxGeometry(3.8, 1.0, 3.8), glassMat, [0, 1.0, 0]);
  // Entrance canopy
  addMesh(g, new THREE.BoxGeometry(2.2, 0.14, 1.0), frameMat, [0, 1.35, 2.15]);
  addMesh(g, new THREE.BoxGeometry(2.0, 0.06, 0.8), glowMat, [0, 1.28, 2.12], [0, 0, 0], false, false);

  // Primary shaft
  addMesh(g, new THREE.BoxGeometry(3.3, 5.2, 3.3), glassMat, [0, 4.1, 0]);
  // Corner structural exo-columns
  const offsets: [number, number][] = [
    [-1.65, -1.65],
    [1.65, -1.65],
    [-1.65, 1.65],
    [1.65, 1.65],
  ];
  for (const [cx, cz] of offsets) {
    addMesh(g, new THREE.BoxGeometry(0.32, 6.8, 0.32), frameMat, [cx, 3.6, cz]);
  }
  // Luminous sky-lobby bands
  addMesh(g, new THREE.BoxGeometry(3.52, 0.14, 3.52), glowMat, [0, 3.2, 0], [0, 0, 0], false, false);
  addMesh(g, new THREE.BoxGeometry(3.52, 0.14, 3.52), glowMat, [0, 6.45, 0], [0, 0, 0], false, false);

  // Upper setback executive penthouse
  addMesh(g, new THREE.BoxGeometry(2.4, 2.0, 2.4), glassMat, [0, 7.7, 0]);
  addMesh(g, new THREE.BoxGeometry(2.65, 0.22, 2.65), frameMat, [0, 8.75, 0]);
  // Tapered comms spire
  addMesh(g, new THREE.CylinderGeometry(0.05, 0.16, 1.35, 12), frameMat, [0, 9.5, 0]);
  addMesh(g, new THREE.SphereGeometry(0.11, 12, 12), glowMat, [0, 10.18, 0], [0, 0, 0], false, false);

  addContactShadow(g, 2.4, 2.4);
  return g;
}

// 2. MODULAR SKYSCRAPER
function buildModularSkyscraper(primary: string, accent: string): THREE.Group {
  const g = new THREE.Group();
  const glassTex = textureLibrary.getArchitecturalGlass(accent);
  const metalTex = textureLibrary.getBrushedMetal(primary);

  const glassMat = makePbr({
    color: '#ffffff',
    map: glassTex.map,
    emissive: '#ffffff',
    emissiveMap: glassTex.emissiveMap,
    emissiveIntensity: 0.95,
    roughness: 0.18,
    metalness: 0.78,
  });
  const frameMat = makePbr({ color: primary, metalness: 0.88, roughness: 0.24, map: metalTex.map });
  const accentMat = makePbr({ color: accent, emissive: accent, emissiveIntensity: 1.4, roughness: 0.25, metalness: 0.4 });

  // Base podium
  addMesh(g, new THREE.BoxGeometry(4.6, 0.8, 4.6), frameMat, [0, 0.4, 0]);
  // Three offset interlocking modular cores
  addMesh(g, new THREE.BoxGeometry(3.4, 4.5, 3.4), glassMat, [0, 3.05, 0]);
  addMesh(g, new THREE.BoxGeometry(2.9, 4.2, 2.9), glassMat, [0.35, 7.2, -0.25]);
  addMesh(g, new THREE.BoxGeometry(2.2, 3.4, 2.2), glassMat, [-0.25, 10.8, 0.2]);

  // Cantilevered sky decks
  addMesh(g, new THREE.BoxGeometry(4.1, 0.24, 4.1), frameMat, [0, 5.25, 0]);
  addMesh(g, new THREE.BoxGeometry(3.5, 0.22, 3.5), frameMat, [0.25, 9.25, -0.15]);
  addMesh(g, new THREE.BoxGeometry(2.6, 0.25, 2.6), frameMat, [-0.25, 12.55, 0.2]);

  // Accent cornice strips
  addMesh(g, new THREE.BoxGeometry(4.16, 0.08, 4.16), accentMat, [0, 5.38, 0], [0, 0, 0], false, false);
  addMesh(g, new THREE.BoxGeometry(3.56, 0.08, 3.56), accentMat, [0.25, 9.38, -0.15], [0, 0, 0], false, false);

  // Structural side ribs
  for (let i = -1; i <= 1; i += 2) {
    addMesh(g, new THREE.BoxGeometry(0.24, 12.0, 0.45), frameMat, [i * 1.78, 6.2, 0]);
    addMesh(g, new THREE.BoxGeometry(0.45, 9.0, 0.24), frameMat, [0, 4.7, i * 1.78]);
  }
  // Crown twin masts
  addMesh(g, new THREE.CylinderGeometry(0.05, 0.1, 1.6, 8), frameMat, [-0.6, 13.4, 0.2]);
  addMesh(g, new THREE.CylinderGeometry(0.04, 0.08, 1.2, 8), frameMat, [0.1, 13.2, 0.2]);

  addContactShadow(g, 2.6, 2.6);
  return g;
}

// 3. ENTERABLE OFFICE PAVILION
function buildEnterableOfficePavilion(primary: string, accent: string): THREE.Group {
  const g = new THREE.Group();
  const concrete = textureLibrary.getConcreteStucco();
  const wood = textureLibrary.getWoodCladding();

  const floorMat = makePbr({ color: '#334155', map: concrete.map, roughness: 0.55, metalness: 0.15 });
  const frameMat = makePbr({ color: primary, metalness: 0.82, roughness: 0.26 });
  const woodMat = makePbr({ color: '#8a5a3b', map: wood.map, roughness: 0.62, metalness: 0.08 });
  const clearGlass = makePbr({
    color: '#bae6fd',
    transparent: true,
    opacity: 0.28,
    roughness: 0.1,
    metalness: 0.4,
    depthWrite: false,
  });
  const lightStrip = makePbr({ color: '#f8fafc', emissive: accent, emissiveIntensity: 1.5, roughness: 0.2 });

  // Architectural slab floor & cantilevered roof
  addMesh(g, new THREE.BoxGeometry(5.4, 0.24, 4.4), floorMat, [0, 0.12, 0]);
  addMesh(g, new THREE.BoxGeometry(5.8, 0.28, 4.8), frameMat, [0, 3.26, 0]);
  // Wood acoustic ceiling liner
  addMesh(g, new THREE.BoxGeometry(5.2, 0.08, 4.2), woodMat, [0, 3.08, 0]);
  // Linear ceiling luminaires
  addMesh(g, new THREE.BoxGeometry(3.8, 0.06, 0.16), lightStrip, [0, 3.01, -0.7], [0, 0, 0], false, false);
  addMesh(g, new THREE.BoxGeometry(3.8, 0.06, 0.16), lightStrip, [0, 3.01, 0.7], [0, 0, 0], false, false);

  // Back solid feature wall + side glass curtain walls (front open for walk-in entry!)
  addMesh(g, new THREE.BoxGeometry(5.2, 2.9, 0.22), woodMat, [0, 1.65, -2.05]);
  addMesh(g, new THREE.BoxGeometry(0.1, 2.9, 4.1), clearGlass, [-2.55, 1.65, 0], [0, 0, 0], false, false);
  addMesh(g, new THREE.BoxGeometry(0.1, 2.9, 4.1), clearGlass, [2.55, 1.65, 0], [0, 0, 0], false, false);
  // Corner structural columns
  for (const sx of [-2.55, 2.55]) {
    for (const sz of [-2.05, 2.05]) {
      addMesh(g, new THREE.BoxGeometry(0.24, 3.0, 0.24), frameMat, [sx, 1.65, sz]);
    }
  }
  // Interior desk & chair centerpiece visible inside
  const deskMat = makePbr({ color: '#1e293b', roughness: 0.4, metalness: 0.4 });
  addMesh(g, new THREE.BoxGeometry(2.1, 0.09, 0.95), woodMat, [0, 0.92, -0.6]);
  addMesh(g, new THREE.BoxGeometry(0.1, 0.72, 0.85), deskMat, [-0.92, 0.56, -0.6]);
  addMesh(g, new THREE.BoxGeometry(0.1, 0.72, 0.85), deskMat, [0.92, 0.56, -0.6]);
  // Monitor on interior desk
  addMesh(g, new THREE.BoxGeometry(0.9, 0.46, 0.06), lightStrip, [0, 1.28, -0.82]);

  addContactShadow(g, 3.0, 2.5);
  return g;
}

// 4. MODERN TWO-STORY LUXURY POOL VILLA (Matches Creator Reference image_87d46595.png!)
function buildModernTwoStoryHouse(primary: string, accent: string): THREE.Group {
  const g = new THREE.Group();
  const concrete = textureLibrary.getConcreteStucco();
  const wood = textureLibrary.getWoodCladding();
  const water = textureLibrary.getWaterTexture();

  const stoneMat = makePbr({ color: '#cbd5e1', map: concrete.map, bumpMap: concrete.bumpMap, bumpScale: 0.03, roughness: 0.64, metalness: 0.08 });
  const wallMat = makePbr({ color: primary, map: concrete.map, bumpMap: concrete.bumpMap, bumpScale: 0.025, roughness: 0.68, metalness: 0.1 });
  const roofMat = makePbr({ color: '#142338', roughness: 0.34, metalness: 0.52 });
  const darkFrameMat = makePbr({ color: '#11161f', roughness: 0.35, metalness: 0.72 });
  const grassMat = makePbr({ color: '#1f5e24', roughness: 0.88, metalness: 0.02 });
  const gravelMat = makePbr({ color: '#94a3b8', roughness: 0.85, metalness: 0.04 });
  const cedarMat = makePbr({ color: '#8a5a38', map: wood.map, roughness: 0.56, metalness: 0.05 });
  const warmWindowMat = makePbr({
    color: '#fef3c7',
    emissive: accent,
    emissiveIntensity: 1.45,
    roughness: 0.14,
    metalness: 0.25,
  });
  const poolMat = makePbr({
    color: '#38bdf8',
    map: water.map,
    emissive: '#0ea5e9',
    emissiveIntensity: 0.85,
    roughness: 0.1,
    metalness: 0.22,
  });

  // Landscaped border slab, manicured turf & stone patio
  addMesh(g, new THREE.BoxGeometry(6.8, 0.12, 5.8), gravelMat, [0.1, 0.06, 0.1]);
  addMesh(g, new THREE.BoxGeometry(6.3, 0.15, 5.3), grassMat, [0.1, 0.085, 0.1]);
  // Stone entry terrace & side carport apron
  addMesh(g, new THREE.BoxGeometry(2.6, 0.19, 2.2), stoneMat, [2.1, 0.1, 1.5]);
  addMesh(g, new THREE.BoxGeometry(2.2, 0.19, 1.4), stoneMat, [0.3, 0.1, 2.1]);

  // Illuminated Turquoise Swimming Pool Wing (left rear, matching reference!)
  addMesh(g, new THREE.BoxGeometry(2.2, 0.16, 1.65), stoneMat, [-3.35, 0.09, -0.75]);
  addMesh(g, new THREE.BoxGeometry(1.85, 0.18, 1.3), poolMat, [-3.35, 0.11, -0.75], [0, 0, 0], false, false);

  // Ground-floor cross-plan stone & timber architecture
  addMesh(g, new THREE.BoxGeometry(4.9, 1.95, 3.85), wallMat, [-0.15, 1.08, -0.15]);
  addMesh(g, new THREE.BoxGeometry(2.2, 1.85, 2.5), stoneMat, [-1.95, 1.03, 0.6]);
  // Double-height corner architectural glass stairwell tower
  addMesh(g, new THREE.BoxGeometry(1.35, 3.65, 1.35), warmWindowMat, [-0.25, 1.95, 1.6]);
  addMesh(g, new THREE.BoxGeometry(1.45, 0.12, 1.45), darkFrameMat, [-0.25, 2.0, 1.6]);
  addMesh(g, new THREE.BoxGeometry(0.12, 3.68, 1.45), darkFrameMat, [-0.25, 1.95, 1.6]);

  // Upper second-story volume + recessed warm balconies
  addMesh(g, new THREE.BoxGeometry(4.65, 1.85, 3.7), wallMat, [-0.15, 2.95, -0.15]);
  addMesh(g, new THREE.BoxGeometry(1.6, 1.25, 0.14), warmWindowMat, [1.45, 2.95, 1.72]);
  addMesh(g, new THREE.BoxGeometry(1.6, 1.25, 0.14), warmWindowMat, [1.45, 1.1, 1.72]);
  addMesh(g, new THREE.BoxGeometry(0.14, 1.3, 1.5), warmWindowMat, [-2.5, 1.1, 0.65]);
  addMesh(g, new THREE.BoxGeometry(1.5, 1.75, 0.18), cedarMat, [-0.95, 1.1, 1.75]);

  // Limestone corner pilasters & front porch + right carport columns with warm sconces
  const pillars: [number, number, number][] = [
    [-1.65, 1.6, 2.1],
    [0.65, 2.45, 1.95],
    [1.75, 2.45, 1.95],
    [3.15, 1.25, 1.95],
    [3.15, 2.35, 1.95],
  ];
  for (const [px, pz, ph] of pillars) {
    addMesh(g, new THREE.BoxGeometry(0.36, ph, 0.36), stoneMat, [px, ph * 0.5 + 0.12, pz]);
  }
  // Warm exterior architectural sconces
  addMesh(g, new THREE.BoxGeometry(0.12, 0.24, 0.12), warmWindowMat, [-1.65, 1.4, 1.82], [0, 0, 0], false, false);
  addMesh(g, new THREE.BoxGeometry(0.12, 0.24, 0.12), warmWindowMat, [2.25, 1.4, 1.82], [0, 0, 0], false, false);

  // Iconic Multi-Layered Deep Navy-Charcoal Hip Roofs (matching image_87d46595.png!)
  // Main upper hip roof
  addMesh(g, new THREE.ConeGeometry(3.85, 1.25, 4), roofMat, [-0.15, 4.48, -0.15], [0, Math.PI / 4, 0]);
  addMesh(g, new THREE.BoxGeometry(5.55, 0.16, 4.55), roofMat, [-0.15, 3.88, -0.15]);
  // Lower left pool-side hip roof wing
  addMesh(g, new THREE.ConeGeometry(2.1, 0.72, 4), roofMat, [-2.15, 2.35, 0.65], [0, Math.PI / 4, 0]);
  // Front entry portico hip roof
  addMesh(g, new THREE.ConeGeometry(1.75, 0.64, 4), roofMat, [1.15, 2.35, 2.15], [0, Math.PI / 4, 0]);
  // Right carport hip roof
  addMesh(g, new THREE.ConeGeometry(1.85, 0.68, 4), roofMat, [2.6, 2.32, 1.45], [0, Math.PI / 4, 0]);
  // Architectural roof chimneys
  addMesh(g, new THREE.BoxGeometry(0.34, 0.58, 0.34), darkFrameMat, [0.6, 4.85, -0.65]);
  addMesh(g, new THREE.BoxGeometry(0.3, 0.48, 0.3), darkFrameMat, [-1.1, 4.7, 0.35]);

  addContactShadow(g, 4.2, 3.6);
  return g;
}

// 5. ERGONOMIC OFFICE CHAIR (5-star caster base, gas lift, contoured mesh back, armrests, headrest)
function buildErgonomicOfficeChair(primary: string, accent: string): THREE.Group {
  const g = new THREE.Group();
  const chromeMat = makePbr({ color: '#cbd5e1', metalness: 0.92, roughness: 0.16 });
  const darkMetal = makePbr({ color: '#1e2430', metalness: 0.72, roughness: 0.3 });
  const fabricMat = makePbr({ color: primary, roughness: 0.82, metalness: 0.06 });
  const accentTrim = makePbr({ color: accent, metalness: 0.6, roughness: 0.3 });

  // 5-star radial aluminum base with dual caster wheels
  addMesh(g, new THREE.CylinderGeometry(0.08, 0.1, 0.1, 16), darkMetal, [0, 0.14, 0]);
  for (let i = 0; i < 5; i++) {
    const angle = (i * Math.PI * 2) / 5;
    const arm = new THREE.Group();
    arm.rotation.y = angle;
    addMesh(arm, new THREE.BoxGeometry(0.055, 0.045, 0.38), chromeMat, [0, 0.12, 0.19]);
    // Caster wheel
    addMesh(arm, new THREE.CylinderGeometry(0.042, 0.042, 0.045, 12), darkMetal, [0, 0.045, 0.36], [0, 0, Math.PI / 2]);
    g.add(arm);
  }

  // Pneumatic gas-lift cylinder
  addMesh(g, new THREE.CylinderGeometry(0.038, 0.045, 0.38, 16), chromeMat, [0, 0.34, 0]);
  // Under-seat tilt tension mechanism housing
  addMesh(g, new THREE.BoxGeometry(0.24, 0.09, 0.28), darkMetal, [0, 0.54, -0.02]);
  // Adjustment lever
  addMesh(g, new THREE.CylinderGeometry(0.01, 0.01, 0.22, 8), darkMetal, [0.18, 0.52, 0.04], [0, 0, Math.PI / 2]);

  // Sculpted seat cushion
  addMesh(g, new THREE.BoxGeometry(0.56, 0.1, 0.54), fabricMat, [0, 0.62, 0.02]);
  addMesh(g, new THREE.CylinderGeometry(0.05, 0.05, 0.56, 12), fabricMat, [0, 0.62, 0.29], [0, 0, Math.PI / 2]);

  // Curved spine frame & lumbar support
  addMesh(g, new THREE.BoxGeometry(0.1, 0.55, 0.05), chromeMat, [0, 0.86, -0.27], [-0.14, 0, 0]);
  addMesh(g, new THREE.BoxGeometry(0.42, 0.12, 0.05), accentTrim, [0, 0.88, -0.23], [-0.12, 0, 0]);

  // Contoured mesh backrest frame
  addMesh(g, new THREE.BoxGeometry(0.5, 0.62, 0.06), fabricMat, [0, 1.02, -0.24], [-0.12, 0, 0]);
  addMesh(g, new THREE.BoxGeometry(0.54, 0.05, 0.07), darkMetal, [0, 1.33, -0.28], [-0.12, 0, 0]);
  addMesh(g, new THREE.BoxGeometry(0.05, 0.64, 0.07), darkMetal, [-0.25, 1.02, -0.24], [-0.12, 0, 0]);
  addMesh(g, new THREE.BoxGeometry(0.05, 0.64, 0.07), darkMetal, [0.25, 1.02, -0.24], [-0.12, 0, 0]);

  // Ergonomic headrest
  addMesh(g, new THREE.BoxGeometry(0.07, 0.14, 0.04), chromeMat, [0, 1.38, -0.29]);
  addMesh(g, new THREE.BoxGeometry(0.32, 0.14, 0.07), fabricMat, [0, 1.48, -0.28], [0.1, 0, 0]);

  // Twin sculpted T-armrests
  for (const side of [-1, 1]) {
    addMesh(g, new THREE.BoxGeometry(0.045, 0.26, 0.05), darkMetal, [side * 0.31, 0.72, 0.0]);
    addMesh(g, new THREE.BoxGeometry(0.09, 0.04, 0.32), darkMetal, [side * 0.31, 0.86, 0.03]);
  }

  addContactShadow(g, 0.48, 0.48);
  return g;
}

// 6. OFFICE WORKSTATION
function buildOfficeWorkstation(primary: string, accent: string): THREE.Group {
  const g = new THREE.Group();
  const wood = textureLibrary.getWoodCladding();
  const topMat = makePbr({ color: primary, map: wood.map, roughness: 0.42, metalness: 0.12 });
  const legMat = makePbr({ color: '#1e2430', metalness: 0.8, roughness: 0.25 });
  const screenMat = makePbr({ color: '#0f172a', emissive: accent, emissiveIntensity: 0.85, roughness: 0.12, metalness: 0.5 });

  // Main desktop + return wing
  addMesh(g, new THREE.BoxGeometry(2.1, 0.07, 0.95), topMat, [0, 0.76, 0]);
  addMesh(g, new THREE.BoxGeometry(0.75, 0.07, 0.75), topMat, [0.68, 0.76, 0.85]);

  // Steel A-frame legs & modesty panel
  for (const sx of [-0.95, 0.95]) {
    addMesh(g, new THREE.BoxGeometry(0.06, 0.74, 0.06), legMat, [sx, 0.37, -0.38]);
    addMesh(g, new THREE.BoxGeometry(0.06, 0.74, 0.06), legMat, [sx, 0.37, 0.38]);
    addMesh(g, new THREE.BoxGeometry(0.06, 0.06, 0.82), legMat, [sx, 0.05, 0]);
  }
  addMesh(g, new THREE.BoxGeometry(0.06, 0.74, 0.65), legMat, [0.95, 0.37, 0.85]);
  addMesh(g, new THREE.BoxGeometry(1.85, 0.36, 0.04), legMat, [0, 0.52, -0.38]);

  // Dual curved-angle monitors on stands
  for (const [mx, ry] of [
    [-0.42, 0.16],
    [0.42, -0.16],
  ]) {
    const mon = new THREE.Group();
    mon.position.set(mx, 0.8, -0.22);
    mon.rotation.y = ry;
    addMesh(mon, new THREE.BoxGeometry(0.18, 0.02, 0.16), legMat, [0, 0.01, 0]);
    addMesh(mon, new THREE.CylinderGeometry(0.025, 0.03, 0.24, 10), legMat, [0, 0.13, -0.02]);
    addMesh(mon, new THREE.BoxGeometry(0.78, 0.44, 0.04), legMat, [0, 0.38, 0]);
    addMesh(mon, new THREE.BoxGeometry(0.74, 0.4, 0.02), screenMat, [0, 0.38, 0.022], [0, 0, 0], false, false);
    g.add(mon);
  }

  // Keyboard, mouse, and workstation tower
  addMesh(g, new THREE.BoxGeometry(0.46, 0.022, 0.16), legMat, [0, 0.805, 0.18]);
  addMesh(g, new THREE.BoxGeometry(0.08, 0.024, 0.12), legMat, [0.34, 0.805, 0.18]);
  addMesh(g, new THREE.BoxGeometry(0.26, 0.52, 0.48), legMat, [0.76, 0.28, 0.82]);
  addMesh(g, new THREE.BoxGeometry(0.22, 0.46, 0.03), screenMat, [0.76, 0.28, 1.07], [0, 0, 0], false, false);

  addContactShadow(g, 1.25, 0.9);
  return g;
}

// 7. DETAILED CANOPY TREE
function buildDetailedTree(primary: string, accent: string): THREE.Group {
  const g = new THREE.Group();
  const barkMat = makePbr({ color: '#4a3525', roughness: 0.92, metalness: 0.02 });
  const leafMain = makePbr({ color: primary, roughness: 0.72, metalness: 0.04 });
  const leafHighlight = makePbr({ color: accent, roughness: 0.66, metalness: 0.05 });

  // Flared root buttresses
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2 + 0.3;
    addMesh(
      g,
      new THREE.CylinderGeometry(0.12, 0.26, 0.8, 7),
      barkMat,
      [Math.cos(a) * 0.26, 0.3, Math.sin(a) * 0.26],
      [Math.sin(a) * 0.4, 0, -Math.cos(a) * 0.4]
    );
  }
  // Main tapered trunk
  addMesh(g, new THREE.CylinderGeometry(0.22, 0.38, 2.35, 10), barkMat, [0, 1.15, 0]);
  // Primary limbs
  addMesh(g, new THREE.CylinderGeometry(0.11, 0.19, 1.4, 8), barkMat, [-0.45, 2.45, 0.2], [0.22, 0, 0.58]);
  addMesh(g, new THREE.CylinderGeometry(0.11, 0.18, 1.35, 8), barkMat, [0.46, 2.5, -0.18], [-0.18, 0, -0.52]);
  addMesh(g, new THREE.CylinderGeometry(0.1, 0.16, 1.25, 8), barkMat, [0.05, 2.6, 0.42], [0.48, 0, -0.1]);

  // Layered sculpted foliage crown clusters (icosahedron detail 1 for stylized realism)
  const canopySpecs: [number, number, number, number, boolean][] = [
    [0, 3.85, 0, 1.25, false],
    [-0.95, 3.25, 0.35, 0.95, false],
    [0.92, 3.35, -0.32, 0.98, true],
    [0.18, 3.4, 0.88, 0.88, true],
    [-0.35, 3.45, -0.82, 0.92, false],
    [0.35, 4.45, 0.15, 0.76, true],
    [-0.45, 4.25, -0.15, 0.72, false],
  ];
  for (const [cx, cy, cz, r, isLight] of canopySpecs) {
    const cluster = addMesh(
      g,
      new THREE.IcosahedronGeometry(r, 1),
      isLight ? leafHighlight : leafMain,
      [cx, cy, cz],
      [cx * 0.5, cy * 0.4, cz * 0.5]
    );
    cluster.scale.set(1.1, 0.84, 1.05);
  }

  addContactShadow(g, 1.7, 1.7);
  return g;
}

// 8. BOTANICAL FLOWER CLUSTER
function buildFlowerCluster(primary: string, accent: string): THREE.Group {
  const g = new THREE.Group();
  const mossMat = makePbr({ color: '#1e3a29', roughness: 0.9, metalness: 0.02 });
  const stemMat = makePbr({ color: '#2f6f47', roughness: 0.7, metalness: 0.04 });
  const petalMat = makePbr({ color: primary, roughness: 0.45, metalness: 0.08 });
  const coreMat = makePbr({ color: accent, emissive: accent, emissiveIntensity: 1.4, roughness: 0.25 });

  // Natural mossy mound
  const mound = addMesh(g, new THREE.SphereGeometry(0.68, 14, 10), mossMat, [0, 0.1, 0]);
  mound.scale.set(1.1, 0.32, 1.1);

  const blossoms: [number, number, number, number][] = [
    [0, 0.72, 0, 1.0],
    [-0.38, 0.56, 0.28, 0.78],
    [0.42, 0.62, 0.22, 0.85],
    [-0.25, 0.58, -0.36, 0.8],
    [0.32, 0.52, -0.32, 0.72],
  ];

  for (const [bx, by, bz, sc] of blossoms) {
    const stem = addMesh(g, new THREE.CylinderGeometry(0.025, 0.035, by, 7), stemMat, [bx * 0.85, by * 0.5, bz * 0.85]);
    stem.rotation.z = -bx * 0.32;
    stem.rotation.x = bz * 0.32;

    const head = new THREE.Group();
    head.position.set(bx, by + 0.08, bz);
    head.scale.setScalar(sc);
    for (let p = 0; p < 6; p++) {
      const a = (p * Math.PI * 2) / 6;
      const petal = addMesh(
        head,
        new THREE.SphereGeometry(0.11, 8, 8),
        petalMat,
        [Math.cos(a) * 0.14, 0, Math.sin(a) * 0.14]
      );
      petal.scale.set(1.3, 0.35, 0.75);
      petal.rotation.y = -a;
    }
    const core = addMesh(head, new THREE.SphereGeometry(0.075, 10, 10), coreMat, [0, 0.03, 0], [0, 0, 0], false, false);
    core.userData.animRole = 'pulse';
    g.add(head);
  }

  addContactShadow(g, 0.85, 0.85);
  return g;
}

// 9. MOUNTAIN TERRAIN PEAK
function buildMountainPeak(primary: string, accent: string): THREE.Group {
  const g = new THREE.Group();
  const rockMat = makePbr({ color: primary, roughness: 0.88, metalness: 0.08, flatShading: true });
  const darkRock = makePbr({ color: '#2b3441', roughness: 0.92, metalness: 0.06, flatShading: true });
  const snowMat = makePbr({ color: accent, roughness: 0.42, metalness: 0.05, flatShading: true });

  // Main jagged peak
  addMesh(g, new THREE.ConeGeometry(4.2, 6.4, 7), rockMat, [0, 3.2, 0]);
  // Snow summit cap
  addMesh(g, new THREE.ConeGeometry(1.52, 2.25, 7), snowMat, [0, 5.32, 0]);
  // Secondary shoulder ridges
  addMesh(g, new THREE.ConeGeometry(2.8, 3.9, 6), darkRock, [-2.3, 1.95, 1.1], [0, 0.6, 0.08]);
  addMesh(g, new THREE.ConeGeometry(2.5, 3.4, 6), darkRock, [2.2, 1.7, -1.0], [0, 1.1, -0.06]);
  addMesh(g, new THREE.ConeGeometry(2.1, 2.5, 5), rockMat, [1.5, 1.25, 2.2], [0.06, 0.3, 0]);
  addMesh(g, new THREE.ConeGeometry(1.9, 2.3, 5), rockMat, [-1.8, 1.15, -2.0]);

  return g;
}

// 10. BASALT ROCK OUTCROP
function buildBoulderOutcrop(primary: string, accent: string): THREE.Group {
  const g = new THREE.Group();
  const rockMat = makePbr({ color: primary, roughness: 0.86, metalness: 0.1, flatShading: true });
  const mossMat = makePbr({ color: accent, roughness: 0.9, metalness: 0.02, flatShading: true });

  const b1 = addMesh(g, new THREE.DodecahedronGeometry(0.95, 0), rockMat, [0, 0.65, 0], [0.2, 0.4, 0.1]);
  b1.scale.set(1.25, 0.85, 1.0);
  const b2 = addMesh(g, new THREE.DodecahedronGeometry(0.68, 0), rockMat, [-0.92, 0.42, 0.38], [0.4, 0.2, 0.5]);
  b2.scale.set(1.1, 0.72, 0.95);
  const b3 = addMesh(g, new THREE.DodecahedronGeometry(0.55, 0), rockMat, [0.88, 0.36, -0.32], [0.1, 0.9, 0.3]);
  b3.scale.set(1.15, 0.68, 0.9);
  const cap = addMesh(g, new THREE.CylinderGeometry(0.55, 0.72, 0.12, 7), mossMat, [0, 1.24, 0]);
  cap.scale.set(1.1, 1, 0.85);

  addContactShadow(g, 1.5, 1.3);
  return g;
}

// 11-18. DIGITAL DATA CARRIERS (distinct PDF, Generic File, Folder, Image, Audio, Video, Archive, App!)
function buildDocumentCarrier(
  kind: 'pdf' | 'file' | 'folder' | 'image' | 'audio' | 'video' | 'archive' | 'app',
  primary: string,
  accent: string
): THREE.Group {
  const g = new THREE.Group();
  const chassisMat = makePbr({ color: primary, metalness: 0.68, roughness: 0.26 });
  const metalMat = makePbr({ color: '#1e293b', metalness: 0.85, roughness: 0.22 });
  const glowMat = makePbr({ color: accent, emissive: accent, emissiveIntensity: 1.8, roughness: 0.2 });
  const badgeTex = textureLibrary.getCarrierBadgeTexture(kind);
  const badgeMat = makePbr({
    color: '#ffffff',
    map: badgeTex,
    emissive: '#ffffff',
    emissiveMap: badgeTex,
    emissiveIntensity: 0.38,
    roughness: 0.22,
    metalness: 0.25,
  });

  // Anti-gravity magnetic induction hover ring base
  const hoverRing = addMesh(g, new THREE.TorusGeometry(0.62, 0.055, 12, 28), metalMat, [0, 0.24, 0], [Math.PI / 2, 0, 0]);
  hoverRing.userData.animRole = 'spin';
  addMesh(g, new THREE.TorusGeometry(0.46, 0.03, 10, 24), glowMat, [0, 0.22, 0], [Math.PI / 2, 0, 0], false, false);

  if (kind === 'folder') {
    // Architectural tabbed folder silhouette with interior glowing wafers
    addMesh(g, new THREE.BoxGeometry(1.55, 1.0, 0.44), chassisMat, [0, 0.92, 0]);
    // Folder top-left index tab
    addMesh(g, new THREE.BoxGeometry(0.68, 0.24, 0.4), chassisMat, [-0.42, 1.48, -0.02]);
    // Glowing data sheets peeking inside
    addMesh(g, new THREE.BoxGeometry(1.36, 0.85, 0.1), glowMat, [0, 1.05, 0.04], [0, 0, 0], false, false);
    // Front label badge
    addMesh(g, new THREE.PlaneGeometry(1.22, 0.78), badgeMat, [0, 0.9, 0.23], [0, 0, 0], false, false);
    addMesh(g, new THREE.PlaneGeometry(1.22, 0.78), badgeMat, [0, 0.9, -0.23], [0, Math.PI, 0], false, false);
  } else if (kind === 'image') {
    // Framed landscape media carrier with optical lens relief
    addMesh(g, new THREE.BoxGeometry(1.52, 1.14, 0.32), metalMat, [0, 0.98, 0]);
    addMesh(g, new THREE.BoxGeometry(1.38, 1.0, 0.36), chassisMat, [0, 0.98, 0]);
    addMesh(g, new THREE.PlaneGeometry(1.24, 0.88), badgeMat, [0, 0.98, 0.19], [0, 0, 0], false, false);
    addMesh(g, new THREE.PlaneGeometry(1.24, 0.88), badgeMat, [0, 0.98, -0.19], [0, Math.PI, 0], false, false);
    // Side media rail stabilizers
    addMesh(g, new THREE.BoxGeometry(0.12, 0.82, 0.44), glowMat, [-0.78, 0.98, 0], [0, 0, 0], false, false);
    addMesh(g, new THREE.BoxGeometry(0.12, 0.82, 0.44), glowMat, [0.78, 0.98, 0], [0, 0, 0], false, false);
  } else {
    // PDF or Generic File: upright chamfered page chassis with folded top-right dog-ear
    const pageShape = new THREE.Shape();
    pageShape.moveTo(-0.56, 0);
    pageShape.lineTo(0.56, 0);
    pageShape.lineTo(0.56, 1.12);
    pageShape.lineTo(0.24, 1.44);
    pageShape.lineTo(-0.56, 1.44);
    pageShape.closePath();

    const extrudeGeo = new THREE.ExtrudeGeometry(pageShape, {
      depth: 0.28,
      bevelEnabled: true,
      bevelSegments: 2,
      steps: 1,
      bevelSize: 0.04,
      bevelThickness: 0.04,
    });
    extrudeGeo.center();
    addMesh(g, extrudeGeo, chassisMat, [0, 1.14, 0]);

    // Folded corner metallic tab
    addMesh(g, new THREE.BoxGeometry(0.32, 0.32, 0.38), metalMat, [0.36, 1.68, 0], [0, 0, Math.PI / 4]);
    // Front & back crisp emblem plates
    addMesh(g, new THREE.PlaneGeometry(0.92, 1.12), badgeMat, [0, 1.08, 0.19], [0, 0, 0], false, false);
    addMesh(g, new THREE.PlaneGeometry(0.92, 1.12), badgeMat, [0, 1.08, -0.19], [0, Math.PI, 0], false, false);
    // Side induction fins (extra distinctive silhouette for Generic File vs PDF)
    if (kind === 'file') {
      addMesh(g, new THREE.BoxGeometry(1.32, 0.1, 0.18), glowMat, [0, 0.62, 0], [0, 0, 0], false, false);
      addMesh(g, new THREE.BoxGeometry(0.1, 0.55, 0.36), metalMat, [-0.64, 1.05, 0]);
      addMesh(g, new THREE.BoxGeometry(0.1, 0.55, 0.36), metalMat, [0.64, 1.05, 0]);
    } else {
      addMesh(g, new THREE.BoxGeometry(1.26, 0.12, 0.16), glowMat, [0, 1.56, 0], [0, 0, 0], false, false);
    }
  }

  addContactShadow(g, 0.85, 0.85);
  return g;
}

// 15. DATA TRANSPORTATION STATION
function buildDataTransportStation(primary: string, accent: string): THREE.Group {
  const g = new THREE.Group();
  const metalTex = textureLibrary.getBrushedMetal(primary);
  const deckMat = makePbr({ color: primary, map: metalTex.map, metalness: 0.78, roughness: 0.28 });
  const trimMat = makePbr({ color: '#0f172a', metalness: 0.85, roughness: 0.22 });
  const glowMat = makePbr({ color: accent, emissive: accent, emissiveIntensity: 1.7, roughness: 0.2 });

  // Stepped boarding platform
  addMesh(g, new THREE.BoxGeometry(5.2, 0.36, 3.4), trimMat, [0, 0.18, 0]);
  addMesh(g, new THREE.BoxGeometry(4.6, 0.16, 2.8), deckMat, [0, 0.44, 0]);
  // Luminous guide rails
  addMesh(g, new THREE.BoxGeometry(4.4, 0.06, 0.12), glowMat, [0, 0.54, -1.1], [0, 0, 0], false, false);
  addMesh(g, new THREE.BoxGeometry(4.4, 0.06, 0.12), glowMat, [0, 0.54, 1.1], [0, 0, 0], false, false);

  // Twin overhead gantry arches
  for (const gx of [-1.7, 1.7]) {
    addMesh(g, new THREE.BoxGeometry(0.32, 3.1, 0.36), deckMat, [gx, 1.9, -1.42]);
    addMesh(g, new THREE.BoxGeometry(0.32, 3.1, 0.36), deckMat, [gx, 1.9, 1.42]);
    addMesh(g, new THREE.BoxGeometry(0.42, 0.28, 3.25), trimMat, [gx, 3.45, 0]);
    addMesh(g, new THREE.BoxGeometry(0.16, 0.1, 2.8), glowMat, [gx, 3.28, 0], [0, 0, 0], false, false);
  }
  // Central overhead canopy spine
  addMesh(g, new THREE.BoxGeometry(4.2, 0.18, 1.2), deckMat, [0, 3.55, 0]);
  // Magnetic docking pad disc
  const pad = addMesh(g, new THREE.TorusGeometry(0.95, 0.06, 10, 28), glowMat, [0, 0.56, 0], [Math.PI / 2, 0, 0], false, false);
  pad.userData.animRole = 'pulse';

  addContactShadow(g, 2.8, 1.9);
  return g;
}

// 16. LEEWAY CENTRAL CPU (with authentic LEEWAY lid & 64+ individual gold contact pins via InstancedMesh!)
function buildLeewayCentralCpu(primary: string, accent: string): THREE.Group {
  const g = new THREE.Group();
  const pcbTex = textureLibrary.getMotherboardPcb(2);

  const socketMat = makePbr({ color: '#111622', metalness: 0.7, roughness: 0.35 });
  const substrateMat = makePbr({
    color: '#0e2824',
    map: pcbTex.map,
    emissive: '#ffffff',
    emissiveMap: pcbTex.emissiveMap,
    emissiveIntensity: 0.55,
    metalness: 0.45,
    roughness: 0.4,
  });
  const goldMat = makePbr({ color: '#eab308', metalness: 0.96, roughness: 0.14 });
  const ihsSideMat = makePbr({ color: primary, metalness: 0.88, roughness: 0.22 });
  const ihsTopMat = new THREE.MeshStandardMaterial({
    color: '#000000',
    emissive: '#000000',
    emissiveIntensity: 0,
    metalness: 0.04,
    roughness: 0.94,
  });
  const pureBlackWellMat = new THREE.MeshBasicMaterial({
    color: '#000000',
  });
  const glowMat = makePbr({ color: accent, emissive: accent, emissiveIntensity: 1.6, roughness: 0.2 });

  // Gleaming Brushed-Gold Octagonal Motherboard Trace Pad
  addMesh(g, new THREE.CylinderGeometry(5.85, 6.05, 0.09, 8), goldMat, [0, 0.045, 0], [0, Math.PI / 8, 0]);
  addMesh(g, new THREE.CylinderGeometry(5.1, 5.25, 0.14, 8), socketMat, [0, 0.12, 0], [0, Math.PI / 8, 0]);

  // Heavy anodized socket base frame
  addMesh(g, new THREE.BoxGeometry(7.6, 0.34, 7.6), socketMat, [0, 0.24, 0]);
  // Multi-layer silicon carrier PCB substrate
  addMesh(g, new THREE.BoxGeometry(6.6, 0.28, 6.6), substrateMat, [0, 0.54, 0]);

  // 80 individual gold processor contact pins arranged around all 4 perimeter banks (InstancedMesh)
  const pinsPerSide = 20;
  const totalPins = pinsPerSide * 4;
  const pinGeo = new THREE.BoxGeometry(0.11, 0.24, 0.42);
  const pinsMesh = new THREE.InstancedMesh(pinGeo, goldMat, totalPins);
  const dummy = new THREE.Object3D();
  let idx = 0;
  for (let i = 0; i < pinsPerSide; i++) {
    const offset = -2.85 + (i / (pinsPerSide - 1)) * 5.7;
    // South edge
    dummy.position.set(offset, 0.36, 3.45);
    dummy.rotation.set(0, 0, 0);
    dummy.updateMatrix();
    pinsMesh.setMatrixAt(idx++, dummy.matrix);
    // North edge
    dummy.position.set(offset, 0.36, -3.45);
    dummy.rotation.set(0, 0, 0);
    dummy.updateMatrix();
    pinsMesh.setMatrixAt(idx++, dummy.matrix);
    // East edge
    dummy.position.set(3.45, 0.36, offset);
    dummy.rotation.set(0, Math.PI / 2, 0);
    dummy.updateMatrix();
    pinsMesh.setMatrixAt(idx++, dummy.matrix);
    // West edge
    dummy.position.set(-3.45, 0.36, offset);
    dummy.rotation.set(0, Math.PI / 2, 0);
    dummy.updateMatrix();
    pinsMesh.setMatrixAt(idx++, dummy.matrix);
  }
  pinsMesh.instanceMatrix.needsUpdate = true;
  pinsMesh.computeBoundingSphere();
  pinsMesh.castShadow = true;
  g.add(pinsMesh);

  // Corner retention latches & brushed chrome clasps
  for (const sx of [-3.35, 3.35]) {
    for (const sz of [-3.35, 3.35]) {
      addMesh(g, new THREE.BoxGeometry(0.62, 0.56, 0.62), ihsSideMat, [sx, 0.52, sz]);
      addMesh(g, new THREE.CylinderGeometry(0.12, 0.12, 0.62, 10), goldMat, [sx, 0.55, sz]);
    }
  }

  // Radiant core seam beneath IHS lid
  const seam = addMesh(g, new THREE.BoxGeometry(5.15, 0.16, 5.15), glowMat, [0, 0.7, 0], [0, 0, 0], false, false);
  seam.userData.animRole = 'pulse';

  // Stepped brushed Integrated Heat Spreader (IHS) with COMPLETELY PURE BLACK top center (+Y = index 2)
  const ihsGeo = new THREE.BoxGeometry(4.9, 0.68, 4.9);
  addMesh(g, ihsGeo, [ihsSideMat, ihsSideMat, ihsTopMat, ihsSideMat, ihsSideMat, ihsSideMat], [0, 1.18, 0]);
  // Chamfered top perimeter collar
  addMesh(g, new THREE.BoxGeometry(5.25, 0.14, 5.25), ihsSideMat, [0, 0.9, 0]);

  // Completely pure black recessed CPU center chamber (no rotating ring, no cluttered markings)
  addMesh(g, new THREE.CylinderGeometry(2.26, 2.26, 0.06, 48), pureBlackWellMat, [0, 1.54, 0], [0, 0, 0], false, false);
  // Crisp thin stationary brushed-gold rim framing the outer black CPU well (strictly flat, zero tumble)
  addMesh(g, new THREE.TorusGeometry(2.3, 0.06, 12, 48), goldMat, [0, 1.56, 0], [Math.PI / 2, 0, 0]);

  // === ABSOLUTE CENTER FIRE LOGO COIN (Dead center of pure-black CPU, always faces viewer cleanly) ===
  const fireCoinTexture = getSharedFireLogoTexture();
  const fireFaceMat = new THREE.MeshBasicMaterial({
    color: '#a98762',
    map: fireCoinTexture,
  });
  const fireOuterGlowMat = new THREE.MeshStandardMaterial({
    color: '#ff8c1a',
    emissive: '#ff5e00',
    emissiveIntensity: 2.3,
    roughness: 0.15,
    metalness: 0.2,
    transparent: true,
    opacity: 0.9,
  });

  const fireCoinGroup = new THREE.Group();
  fireCoinGroup.position.set(0, 3.65, 0);
  fireCoinGroup.userData.animRole = 'billboardCamera';
  fireCoinGroup.userData.baseY = 3.65;

  // Sculpted 3D thick brushed-gold coin rim & radiant fire halo
  addMesh(fireCoinGroup, new THREE.CylinderGeometry(2.06, 2.06, 0.22, 48), goldMat, [0, 0, 0], [Math.PI / 2, 0, 0]);
  addMesh(fireCoinGroup, new THREE.TorusGeometry(2.07, 0.1, 14, 48), goldMat, [0, 0, 0], [0, 0, 0]);
  addMesh(fireCoinGroup, new THREE.TorusGeometry(2.2, 0.05, 10, 48), fireOuterGlowMat, [0, 0, 0], [0, 0, 0], false, false);

  // Front & back high-resolution circular Fire Logo faces (+Z faces camera via billboardCamera)
  const coinFaceGeo = new THREE.CircleGeometry(1.98, 48);
  const frontFace = new THREE.Mesh(coinFaceGeo, fireFaceMat);
  frontFace.position.z = 0.125;
  fireCoinGroup.add(frontFace);

  const backFace = new THREE.Mesh(coinFaceGeo, fireFaceMat);
  backFace.position.z = -0.125;
  backFace.rotation.y = Math.PI;
  fireCoinGroup.add(backFace);

  g.add(fireCoinGroup);

  addContactShadow(g, 5.8, 5.8);
  return g;
}

// 17. MEMORY DIMM MODULE BANK
function buildMemoryDimmBank(primary: string, accent: string): THREE.Group {
  const g = new THREE.Group();
  const socketMat = makePbr({ color: '#131926', metalness: 0.65, roughness: 0.35 });
  const spreaderMat = makePbr({ color: primary, metalness: 0.88, roughness: 0.22 });
  const goldMat = makePbr({ color: '#eab308', metalness: 0.95, roughness: 0.15 });
  const lightbarMat = makePbr({ color: accent, emissive: accent, emissiveIntensity: 1.6, roughness: 0.18 });

  // Base retention bus plinth
  addMesh(g, new THREE.BoxGeometry(5.4, 0.24, 1.6), socketMat, [0, 0.12, 0]);

  // 4 high-bandwidth DDR modules with side retention clips & glowing top lightbars
  for (let i = 0; i < 4; i++) {
    const z = -0.54 + i * 0.36;
    // Slot rails
    addMesh(g, new THREE.BoxGeometry(5.05, 0.28, 0.22), socketMat, [0, 0.34, z]);
    // Gold edge fingers strip
    addMesh(g, new THREE.BoxGeometry(4.65, 0.12, 0.14), goldMat, [0, 0.48, z]);
    // Anodized finned heatspreader body
    addMesh(g, new THREE.BoxGeometry(4.8, 1.38, 0.14), spreaderMat, [0, 1.2, z]);
    // Side latch clips
    addMesh(g, new THREE.BoxGeometry(0.18, 0.52, 0.24), goldMat, [-2.52, 0.46, z]);
    addMesh(g, new THREE.BoxGeometry(0.18, 0.52, 0.24), goldMat, [2.52, 0.46, z]);
    // Top LED diffuser bar
    const led = addMesh(g, new THREE.BoxGeometry(4.76, 0.14, 0.12), lightbarMat, [0, 1.96, z], [0, 0, 0], false, false);
    led.userData.animRole = 'pulse';
  }

  addContactShadow(g, 2.8, 1.0);
  return g;
}

// 18. CAPACITOR TOWER ARRAY
function buildCapacitorTower(primary: string, accent: string): THREE.Group {
  const g = new THREE.Group();
  const metalTex = textureLibrary.getBrushedMetal(primary);
  const canMat = makePbr({ color: primary, map: metalTex.map, metalness: 0.9, roughness: 0.2 });
  const baseMat = makePbr({ color: '#141a26', metalness: 0.72, roughness: 0.34 });
  const copperMat = makePbr({ color: accent, metalness: 0.92, roughness: 0.18 });

  // Heavy busbar plinth
  addMesh(g, new THREE.BoxGeometry(2.6, 0.26, 2.6), baseMat, [0, 0.13, 0]);
  addMesh(g, new THREE.BoxGeometry(2.2, 0.1, 0.3), copperMat, [0, 0.29, 0]);
  addMesh(g, new THREE.BoxGeometry(0.3, 0.1, 2.2), copperMat, [0, 0.29, 0]);

  const coords: [number, number, number, number][] = [
    [-0.62, -0.62, 0.48, 2.65],
    [0.62, -0.62, 0.48, 2.35],
    [-0.62, 0.62, 0.48, 2.35],
    [0.62, 0.62, 0.48, 2.8],
  ];

  for (const [cx, cz, r, h] of coords) {
    // Base grommet ring
    addMesh(g, new THREE.CylinderGeometry(r * 1.08, r * 1.12, 0.2, 20), baseMat, [cx, 0.36, cz]);
    // Main aluminum electrolytic can
    addMesh(g, new THREE.CylinderGeometry(r, r, h, 24), canMat, [cx, 0.36 + h / 2, cz]);
    // Gold polarity collar ring near top
    addMesh(g, new THREE.CylinderGeometry(r * 1.02, r * 1.02, 0.14, 24), copperMat, [cx, 0.36 + h - 0.3, cz]);
    // Scored top vent cross
    addMesh(g, new THREE.BoxGeometry(r * 1.4, 0.04, 0.07), baseMat, [cx, 0.38 + h, cz]);
    addMesh(g, new THREE.BoxGeometry(0.07, 0.04, r * 1.4), baseMat, [cx, 0.38 + h, cz]);
  }

  addContactShadow(g, 1.5, 1.5);
  return g;
}

// 19. STAGE II SUPPORTING TECHNOLOGY MODULES
function buildStageIiTechnologyModule(
  primary: string,
  accent: string,
  kind: 'microcontroller' | 'power' | 'network' | 'wireless' | 'sensor' | 'storage' | 'pcie' | 'heatsink'
): THREE.Group {
  const g = new THREE.Group();
  const baseMat = makePbr({ color: '#0d1718', metalness: 0.78, roughness: 0.30 });
  const packageMat = makePbr({ color: primary, metalness: 0.68, roughness: 0.28 });
  const goldMat = makePbr({ color: '#d8ad45', metalness: 0.94, roughness: 0.14 });
  const activeMat = makePbr({ color: accent, emissive: accent, emissiveIntensity: 1.25, roughness: 0.18 });
  const darkMat = makePbr({ color: '#080c12', metalness: 0.48, roughness: 0.36 });

  const width = kind === 'pcie' ? 3.2 : kind === 'storage' ? 2.8 : 2.5;
  const depth = kind === 'pcie' ? 1.4 : kind === 'storage' ? 1.8 : 2.0;
  addMesh(g, new THREE.BoxGeometry(width, 0.16, depth), baseMat, [0, 0.08, 0]);

  if (kind === 'heatsink') {
    addMesh(g, new THREE.BoxGeometry(2.25, 0.16, 1.7), darkMat, [0, 0.18, 0]);
    for (let i = -5; i <= 5; i++) {
      addMesh(g, new THREE.BoxGeometry(0.10, 1.18, 1.62), packageMat, [i * 0.20, 0.78, 0]);
    }
    addMesh(g, new THREE.BoxGeometry(2.42, 0.08, 0.10), activeMat, [0, 1.32, 0], [0, 0, 0], false, false);
  } else if (kind === 'pcie') {
    addMesh(g, new THREE.BoxGeometry(2.72, 0.12, 1.08), darkMat, [-0.10, 0.22, 0]);
    addMesh(g, new THREE.BoxGeometry(0.34, 0.24, 1.16), goldMat, [-1.52, 0.24, 0]);
    for (let i = 0; i < 18; i++) {
      addMesh(g, new THREE.BoxGeometry(0.07, 0.09, 0.76), i % 2 ? goldMat : activeMat, [-1.10 + i * 0.12, 0.34, 0], [0, 0, 0], false, false);
    }
  } else if (kind === 'wireless') {
    addMesh(g, new THREE.BoxGeometry(1.62, 0.34, 1.46), packageMat, [0, 0.34, 0]);
    addMesh(g, new THREE.CylinderGeometry(0.58, 0.58, 0.06, 24), darkMat, [0.72, 0.56, 0.48]);
    for (let i = 0; i < 3; i++) {
      const ring = addMesh(g, new THREE.TorusGeometry(0.30 + i * 0.18, 0.018, 8, 28), activeMat, [-0.38, 0.56 + i * 0.025, -0.48], [Math.PI / 2, 0, 0], false, false);
      ring.userData.animRole = 'pulse';
    }
  } else if (kind === 'power') {
    addMesh(g, new THREE.BoxGeometry(1.68, 0.34, 1.44), packageMat, [0, 0.36, 0]);
    addMesh(g, new THREE.CylinderGeometry(0.22, 0.22, 0.44, 16), darkMat, [-0.78, 0.56, 0.58]);
    addMesh(g, new THREE.CylinderGeometry(0.22, 0.22, 0.44, 16), darkMat, [0.78, 0.56, -0.58]);
    addMesh(g, new THREE.BoxGeometry(1.90, 0.08, 0.10), activeMat, [0, 0.62, 0], [0, 0, 0], false, false);
  } else if (kind === 'storage') {
    addMesh(g, new THREE.BoxGeometry(2.22, 0.32, 1.34), packageMat, [0, 0.32, 0]);
    for (const sx of [-0.72, 0.72]) {
      addMesh(g, new THREE.BoxGeometry(0.48, 0.18, 0.92), darkMat, [sx, 0.56, 0]);
    }
  } else {
    addMesh(g, new THREE.BoxGeometry(1.58, 0.36, 1.42), packageMat, [0, 0.34, 0]);
    addMesh(g, new THREE.BoxGeometry(1.18, 0.08, 0.10), goldMat, [0, 0.56, -0.52]);
  }

  const pinCount = 32;
  const pinGeo = new THREE.BoxGeometry(kind === 'pcie' ? 0.08 : 0.05, 0.10, kind === 'pcie' ? 0.28 : 0.18);
  const pins = new THREE.InstancedMesh(pinGeo, goldMat, pinCount);
  const dummy = new THREE.Object3D();
  let index = 0;
  for (let i = 0; i < 8; i++) {
    const offset = -0.84 + i * 0.24;
    for (const z of [-0.82, 0.82]) {
      dummy.position.set(offset, 0.34, z);
      dummy.updateMatrix();
      pins.setMatrixAt(index++, dummy.matrix);
    }
  }
  for (let i = 0; i < 8; i++) {
    const offset = -0.84 + i * 0.24;
    for (const x of [-1.05, 1.05]) {
      dummy.position.set(x, 0.34, offset);
      dummy.rotation.set(0, Math.PI / 2, 0);
      dummy.updateMatrix();
      pins.setMatrixAt(index++, dummy.matrix);
    }
  }
  pins.instanceMatrix.needsUpdate = true;
  pins.castShadow = true;
  g.add(pins);

  const led = addMesh(g, new THREE.BoxGeometry(kind === 'pcie' ? 0.18 : 0.12, 0.06, 0.12), activeMat, [-width * 0.34, kind === 'heatsink' ? 0.70 : 0.58, -depth * 0.30], [0, 0, 0], false, false);
  led.userData.animRole = 'pulse';

  addContactShadow(g, width * 0.60, depth * 0.60);
  return g;
}

// 20. DISCREET MOTHERBOARD TECHNOLOGY MODULES
function buildMotherboardTechnologyModule(primary: string, accent: string, kind: 'neural' | 'vision' | 'robotics' | 'communications' | 'engineering' | 'diagnostics'): THREE.Group {
  const g = new THREE.Group();
  const baseMat = makePbr({ color: '#101722', metalness: 0.82, roughness: 0.28 });
  const frameMat = makePbr({ color: primary, metalness: 0.72, roughness: 0.32 });
  const goldMat = makePbr({ color: '#d9a62e', metalness: 0.92, roughness: 0.16 });
  const activeMat = makePbr({ color: accent, emissive: accent, emissiveIntensity: 1.45, roughness: 0.18 });
  const darkMat = makePbr({ color: '#070b12', metalness: 0.5, roughness: 0.38 });

  addMesh(g, new THREE.BoxGeometry(3.55, 0.18, 2.95), baseMat, [0, 0.09, 0]);
  addMesh(g, new THREE.BoxGeometry(3.25, 0.34, 2.62), frameMat, [0, 0.29, 0]);
  addMesh(g, new THREE.BoxGeometry(2.12, 0.42, 1.58), darkMat, [0, 0.61, 0]);
  addMesh(g, new THREE.BoxGeometry(2.28, 0.06, 0.08), goldMat, [0, 0.85, -0.62]);

  for (const sx of [-1.42, 1.42]) {
    addMesh(g, new THREE.BoxGeometry(0.16, 0.18, 2.36), goldMat, [sx, 0.52, 0]);
  }
  for (let i = -2; i <= 2; i++) {
    addMesh(g, new THREE.BoxGeometry(0.09, 0.05, 0.62), activeMat, [i * 0.38, 0.86, 0.18], [0, 0, 0], false, false);
  }

  if (kind === 'vision') {
    addMesh(g, new THREE.CylinderGeometry(0.52, 0.52, 0.12, 24), darkMat, [0, 0.96, 0]);
    addMesh(g, new THREE.TorusGeometry(0.42, 0.08, 12, 24), activeMat, [0, 1.02, 0], [Math.PI / 2, 0, 0], false, false);
  } else if (kind === 'communications') {
    for (let i = 0; i < 3; i++) {
      const ring = addMesh(g, new THREE.TorusGeometry(0.38 + i * 0.22, 0.025, 8, 32), activeMat, [0, 0.98 + i * 0.04, 0], [Math.PI / 2, 0, 0], false, false);
      ring.userData.animRole = 'pulse';
    }
  } else if (kind === 'robotics') {
    for (const sx of [-0.58, 0.58]) {
      addMesh(g, new THREE.CylinderGeometry(0.24, 0.24, 0.44, 16), goldMat, [sx, 1.02, 0]);
      addMesh(g, new THREE.SphereGeometry(0.13, 12, 12), activeMat, [sx, 1.29, 0], [0, 0, 0], false, false);
    }
  } else if (kind === 'engineering') {
    for (let i = 0; i < 4; i++) {
      addMesh(g, new THREE.BoxGeometry(0.28, 0.12, 0.28), i % 2 ? goldMat : activeMat, [-0.48 + i * 0.32, 0.91, -0.18]);
    }
  } else if (kind === 'diagnostics') {
    for (let i = 0; i < 5; i++) {
      const led = addMesh(g, new THREE.BoxGeometry(0.22, 0.08, 0.12), i === 4 ? goldMat : activeMat, [-0.44 + i * 0.22, 0.9, -0.48], [0, 0, 0], false, false);
      led.userData.animRole = 'pulse';
    }
  } else {
    for (const sx of [-0.58, 0.58]) {
      for (const sz of [-0.38, 0.38]) {
        addMesh(g, new THREE.BoxGeometry(0.42, 0.26, 0.42), activeMat, [sx, 0.96, sz], [0, 0, 0], false, false);
      }
    }
  }

  addContactShadow(g, 2.0, 1.7);
  return g;
}

// 20. CIRCUIT-TRACE HIGHWAY
function buildCircuitTraceRoad(primary: string, accent: string): THREE.Group {
  const g = new THREE.Group();
  const pcb = textureLibrary.getMotherboardPcb(2);
  const deckMat = makePbr({
    color: primary,
    map: pcb.map,
    metalness: 0.55,
    roughness: 0.32,
  });
  const curbMat = makePbr({ color: '#263143', metalness: 0.85, roughness: 0.25 });
  const traceMat = makePbr({ color: accent, emissive: accent, emissiveIntensity: 1.5, roughness: 0.2 });

  addMesh(g, new THREE.BoxGeometry(3.2, 0.14, 8.0), deckMat, [0, 0.07, 0]);
  // Raised conduit curbs
  addMesh(g, new THREE.BoxGeometry(0.24, 0.22, 8.0), curbMat, [-1.52, 0.11, 0]);
  addMesh(g, new THREE.BoxGeometry(0.24, 0.22, 8.0), curbMat, [1.52, 0.11, 0]);
  // Dual glowing data lanes
  addMesh(g, new THREE.BoxGeometry(0.14, 0.04, 7.9), traceMat, [-0.55, 0.15, 0], [0, 0, 0], false, false);
  addMesh(g, new THREE.BoxGeometry(0.14, 0.04, 7.9), traceMat, [0.55, 0.15, 0], [0, 0, 0], false, false);
  addMesh(g, new THREE.BoxGeometry(0.08, 0.04, 7.9), traceMat, [0, 0.15, 0], [0, 0, 0], false, false);
  return g;
}

// 20. DIMENSIONAL PORTAL RING
function buildDimensionalPortalRing(primary: string, accent: string): THREE.Group {
  const g = new THREE.Group();
  const frameMat = makePbr({ color: primary, metalness: 0.88, roughness: 0.2 });
  const goldMat = makePbr({ color: '#eab308', metalness: 0.94, roughness: 0.16 });
  const glowMat = makePbr({ color: accent, emissive: accent, emissiveIntensity: 1.9, roughness: 0.15 });
  const membraneMat = makePbr({
    color: accent,
    emissive: accent,
    emissiveIntensity: 0.95,
    transparent: true,
    opacity: 0.34,
    side: THREE.DoubleSide,
    depthWrite: false,
  });

  // Base pedestal
  addMesh(g, new THREE.BoxGeometry(3.8, 0.38, 1.5), frameMat, [0, 0.19, 0]);
  // Stabilizer side pylons
  addMesh(g, new THREE.BoxGeometry(0.42, 1.4, 0.9), frameMat, [-1.75, 0.85, 0], [0, 0, -0.22]);
  addMesh(g, new THREE.BoxGeometry(0.42, 1.4, 0.9), frameMat, [1.75, 0.85, 0], [0, 0, 0.22]);

  // Outer machined portal ring
  addMesh(g, new THREE.TorusGeometry(1.95, 0.22, 18, 42), frameMat, [0, 2.55, 0]);
  // Gold chevron inlays around ring
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI * 2) / 8;
    addMesh(
      g,
      new THREE.BoxGeometry(0.28, 0.32, 0.48),
      goldMat,
      [Math.cos(a) * 1.95, 2.55 + Math.sin(a) * 1.95, 0],
      [0, 0, a]
    );
  }
  // Counter-rotating inner energy gimbal
  const innerRing = addMesh(g, new THREE.TorusGeometry(1.56, 0.06, 12, 36), glowMat, [0, 2.55, 0], [0, 0, 0], false, false);
  innerRing.userData.animRole = 'spinZ';
  // Dimensional vortex disc
  const vortex = addMesh(g, new THREE.CircleGeometry(1.52, 36), membraneMat, [0, 2.55, 0], [0, 0, 0], false, false);
  vortex.userData.animRole = 'pulse';

  addContactShadow(g, 2.2, 1.1);
  return g;
}

// 21. DIMENSIONAL GATEWAY ARCH
function buildDimensionalGatewayArch(primary: string, accent: string): THREE.Group {
  const g = new THREE.Group();
  const stoneMat = makePbr({ color: primary, metalness: 0.72, roughness: 0.3 });
  const glowMat = makePbr({ color: accent, emissive: accent, emissiveIntensity: 1.8, roughness: 0.2 });
  const veilMat = makePbr({
    color: accent,
    emissive: accent,
    emissiveIntensity: 0.85,
    transparent: true,
    opacity: 0.3,
    side: THREE.DoubleSide,
    depthWrite: false,
  });

  // Stepped approach plinth
  addMesh(g, new THREE.BoxGeometry(5.6, 0.32, 2.6), stoneMat, [0, 0.16, 0]);
  addMesh(g, new THREE.BoxGeometry(4.8, 0.24, 2.0), stoneMat, [0, 0.44, 0]);

  // Twin monumental obelisk pillars
  for (const side of [-1, 1]) {
    addMesh(g, new THREE.BoxGeometry(0.95, 5.2, 1.2), stoneMat, [side * 2.05, 3.1, 0]);
    addMesh(g, new THREE.BoxGeometry(0.14, 4.6, 1.26), glowMat, [side * 1.56, 3.05, 0], [0, 0, 0], false, false);
    addMesh(g, new THREE.ConeGeometry(0.62, 0.9, 4), stoneMat, [side * 2.05, 6.1, 0], [0, Math.PI / 4, 0]);
  }
  // Overhead bridge lintel + glowing keystone
  addMesh(g, new THREE.BoxGeometry(5.2, 0.72, 1.35), stoneMat, [0, 5.5, 0]);
  const keystone = addMesh(g, new THREE.OctahedronGeometry(0.45, 0), glowMat, [0, 5.5, 0.55], [0, 0, 0], false, false);
  keystone.userData.animRole = 'spin';

  // Threshold shimmer curtain
  addMesh(g, new THREE.PlaneGeometry(3.05, 4.55), veilMat, [0, 2.85, 0], [0, 0, 0], false, false);

  addContactShadow(g, 3.0, 1.5);
  return g;
}

// 22. NESTED-WORLD ENTRANCE
function buildNestedWorldEntrance(primary: string, accent: string): THREE.Group {
  const g = new THREE.Group();
  const baseMat = makePbr({ color: primary, metalness: 0.78, roughness: 0.26 });
  const glowMat = makePbr({ color: accent, emissive: accent, emissiveIntensity: 1.75, roughness: 0.2 });

  // Octagonal sanctuary steps
  addMesh(g, new THREE.CylinderGeometry(2.3, 2.55, 0.26, 8), baseMat, [0, 0.13, 0]);
  addMesh(g, new THREE.CylinderGeometry(1.85, 2.05, 0.24, 8), baseMat, [0, 0.38, 0]);

  // Three curved tri-ribs forming a sanctuary dome frame
  for (let i = 0; i < 3; i++) {
    const a = (i * Math.PI * 2) / 3;
    const rib = new THREE.Group();
    rib.rotation.y = a;
    addMesh(rib, new THREE.BoxGeometry(0.32, 3.6, 0.42), baseMat, [1.55, 2.2, 0], [0, 0, 0.28]);
    addMesh(rib, new THREE.BoxGeometry(0.1, 3.3, 0.12), glowMat, [1.34, 2.2, 0], [0, 0, 0.28], false, false);
    g.add(rib);
  }
  // Floating nested-world orb & orbital ring
  const orb = addMesh(g, new THREE.IcosahedronGeometry(0.52, 1), glowMat, [0, 2.55, 0], [0, 0, 0], false, false);
  orb.userData.animRole = 'floatCore';
  const orbitRing = addMesh(g, new THREE.TorusGeometry(1.05, 0.055, 10, 32), glowMat, [0, 2.55, 0], [Math.PI / 3, 0.4, 0], false, false);
  orbitRing.userData.animRole = 'spin';

  addContactShadow(g, 2.6, 2.6);
  return g;
}

// 23. CELESTIAL ORRERY STRUCTURE
function buildCelestialOrrery(primary: string, accent: string): THREE.Group {
  const g = new THREE.Group();
  const brassMat = makePbr({ color: primary, metalness: 0.92, roughness: 0.18 });
  const darkMat = makePbr({ color: '#141925', metalness: 0.78, roughness: 0.3 });
  const coreMat = makePbr({ color: accent, emissive: accent, emissiveIntensity: 2.0, roughness: 0.15 });

  addMesh(g, new THREE.CylinderGeometry(1.5, 1.85, 0.42, 12), darkMat, [0, 0.21, 0]);
  addMesh(g, new THREE.CylinderGeometry(0.22, 0.42, 2.2, 12), brassMat, [0, 1.45, 0]);

  const gimbals = new THREE.Group();
  gimbals.position.set(0, 3.6, 0);
  gimbals.userData.animRole = 'spin';
  addMesh(gimbals, new THREE.TorusGeometry(1.65, 0.07, 12, 36), brassMat, [0, 0, 0], [Math.PI / 2, 0, 0]);
  addMesh(gimbals, new THREE.TorusGeometry(1.32, 0.06, 12, 32), brassMat, [0, 0, 0], [0.45, 0.3, 0]);
  addMesh(gimbals, new THREE.TorusGeometry(0.96, 0.05, 10, 28), brassMat, [0, 0, 0], [-0.5, 0.8, 0]);
  addMesh(gimbals, new THREE.SphereGeometry(0.22, 16, 16), coreMat, [1.65, 0, 0], [0, 0, 0], false, false);
  addMesh(gimbals, new THREE.SphereGeometry(0.16, 14, 14), brassMat, [-1.32, 0, 0]);
  g.add(gimbals);

  const sun = addMesh(g, new THREE.SphereGeometry(0.45, 20, 20), coreMat, [0, 3.6, 0], [0, 0, 0], false, false);
  sun.userData.animRole = 'pulse';

  addContactShadow(g, 1.9, 1.9);
  return g;
}

// 24. HOLLOW, FACELESS DIGITAL LIGHT BEING (Matches LeeWay Digital Light Beings Source Sheet!)
function buildAgentLeeEntity(primary: string, accent: string, isAgentLee: boolean): THREE.Group {
  const g = new THREE.Group();
  const shellMat = makePbr({
    color: primary,
    emissive: accent,
    emissiveIntensity: isAgentLee ? 1.55 : 1.3,
    transparent: true,
    opacity: 0.44,
    roughness: 0.12,
    metalness: 0.2,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const filamentMat = makePbr({
    color: accent,
    emissive: accent,
    emissiveIntensity: isAgentLee ? 2.6 : 2.35,
    roughness: 0.1,
    metalness: 0.35,
  });
  const secondaryRibbonMat = makePbr({
    color: primary,
    emissive: isAgentLee ? '#34d399' : primary,
    emissiveIntensity: 2.1,
    transparent: true,
    opacity: 0.85,
    roughness: 0.14,
    depthWrite: false,
  });

  // Ground hover energy rings
  const baseRing = addMesh(g, new THREE.TorusGeometry(0.56, 0.024, 10, 32), filamentMat, [0, 0.12, 0], [Math.PI / 2, 0, 0], false, false);
  baseRing.userData.animRole = 'spin';
  addMesh(g, new THREE.TorusGeometry(0.34, 0.015, 8, 24), secondaryRibbonMat, [0, 0.06, 0], [Math.PI / 2, 0, 0], false, false);

  const bodyGroup = new THREE.Group();
  bodyGroup.userData.animRole = 'floatCore';

  // Hollow sculpted translucent torso silhouette (completely open inside)
  const cloakPoints = [
    new THREE.Vector2(0.18, 0.24),
    new THREE.Vector2(0.32, 0.72),
    new THREE.Vector2(0.22, 1.24),
    new THREE.Vector2(0.36, 1.66),
    new THREE.Vector2(0.19, 1.84),
  ];
  addMesh(bodyGroup, new THREE.LatheGeometry(cloakPoints, 24), shellMat, [0, 0, 0], [0, 0, 0], false, false);

  // Flowing helical luminous light filaments weaving the hollow body (Source Sheet Core Design Language!)
  for (let s = 0; s < 5; s++) {
    const phase = (s * Math.PI * 2) / 5;
    const pts: THREE.Vector3[] = [];
    for (let k = 0; k <= 16; k++) {
      const t = k / 16;
      const y = 0.22 + t * 1.66;
      const profileR =
        t < 0.35
          ? 0.2 + t * 0.42
          : t < 0.65
            ? 0.34 - (t - 0.35) * 0.42
            : 0.22 + Math.sin((t - 0.65) * Math.PI * 2.5) * 0.16;
      const angle = phase + t * Math.PI * 3.2;
      pts.push(new THREE.Vector3(Math.cos(angle) * profileR, y, Math.sin(angle) * profileR));
    }
    const curve = new THREE.CatmullRomCurve3(pts);
    const tubeGeo = new THREE.TubeGeometry(curve, 24, 0.017, 6, false);
    addMesh(bodyGroup, tubeGeo, s % 2 === 0 ? filamentMat : secondaryRibbonMat, [0, 0, 0], [0, 0, 0], false, false);
  }

  // Flowing outer energy drapes & sweeping light ribbons
  for (const side of [-1, 1]) {
    const drapeCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(side * 0.26, 1.68, 0),
      new THREE.Vector3(side * 0.56, 1.38, -0.08),
      new THREE.Vector3(side * 0.48, 0.88, 0.14),
      new THREE.Vector3(side * 0.64, 0.38, -0.22),
    ]);
    addMesh(
      bodyGroup,
      new THREE.TubeGeometry(drapeCurve, 18, 0.022, 6, false),
      secondaryRibbonMat,
      [0, 0, 0],
      [0, 0, 0],
      false,
      false
    );
  }

  // Smooth, completely faceless hollow head silhouette (no eyes, nose, or mouth)
  addMesh(bodyGroup, new THREE.SphereGeometry(0.19, 20, 18), shellMat, [0, 2.1, 0], [0, 0, 0], false, false);
  // Luminous head filament outline ring
  addMesh(bodyGroup, new THREE.TorusGeometry(0.195, 0.014, 8, 28), filamentMat, [0, 2.1, 0], [0, 0, 0], false, false);
  // Orbital energy loop & signature crest halo
  const orbitalLoop = addMesh(
    bodyGroup,
    new THREE.TorusGeometry(isAgentLee ? 0.52 : 0.44, 0.018, 10, 32),
    filamentMat,
    [0, 1.48, 0],
    [Math.PI / 2 - 0.35, 0.25, 0],
    false,
    false
  );
  orbitalLoop.userData.animRole = 'spin';

  const crownHalo = addMesh(
    bodyGroup,
    new THREE.TorusGeometry(isAgentLee ? 0.38 : 0.3, 0.018, 10, 32),
    isAgentLee ? filamentMat : secondaryRibbonMat,
    [0, 2.14, -0.05],
    [0.2, 0, 0],
    false,
    false
  );
  crownHalo.userData.animRole = 'spinZ';

  g.add(bodyGroup);
  addContactShadow(g, 0.72, 0.72);
  return g;
}

// 25. GIANT MECHANICAL LLM MODEL MACHINE
function buildMechanicalLlmMachine(primary: string, accent: string): THREE.Group {
  const g = new THREE.Group();
  const metalTex = textureLibrary.getBrushedMetal(primary);
  const hullMat = makePbr({ color: primary, map: metalTex.map, metalness: 0.85, roughness: 0.28 });
  const copperMat = makePbr({ color: '#c27838', metalness: 0.92, roughness: 0.2 });
  const glowMat = makePbr({ color: accent, emissive: accent, emissiveIntensity: 1.8, roughness: 0.18 });

  // Heavy octagonal reactor plinth
  addMesh(g, new THREE.CylinderGeometry(3.1, 3.4, 0.72, 8), hullMat, [0, 0.36, 0]);
  addMesh(g, new THREE.CylinderGeometry(2.65, 2.85, 0.4, 8), copperMat, [0, 0.92, 0]);

  // Central neural core column
  addMesh(g, new THREE.CylinderGeometry(1.15, 1.15, 6.2, 20), hullMat, [0, 4.1, 0]);
  addMesh(g, new THREE.CylinderGeometry(0.72, 0.72, 6.5, 16), glowMat, [0, 4.2, 0], [0, 0, 0], false, false);

  // Three counter-rotating mechanical tensor inference drums
  const drumHeights = [2.35, 4.15, 5.95];
  drumHeights.forEach((h, i) => {
    const drum = new THREE.Group();
    drum.position.set(0, h, 0);
    drum.userData.animRole = i % 2 === 0 ? 'spin' : 'counterSpin';

    addMesh(drum, new THREE.TorusGeometry(1.85 - i * 0.16, 0.24, 14, 28), hullMat, [0, 0, 0], [Math.PI / 2, 0, 0]);
    addMesh(drum, new THREE.TorusGeometry(1.55 - i * 0.14, 0.06, 10, 28), glowMat, [0, 0, 0], [Math.PI / 2, 0, 0], false, false);

    // Radial mechanical compute blades around each drum
    for (let b = 0; b < 8; b++) {
      const a = (b * Math.PI * 2) / 8;
      const r = 1.85 - i * 0.16;
      addMesh(
        drum,
        new THREE.BoxGeometry(0.32, 0.68, 0.18),
        b % 2 === 0 ? copperMat : hullMat,
        [Math.cos(a) * r, 0, Math.sin(a) * r],
        [0, -a, 0]
      );
    }
    g.add(drum);
  });

  // Four external structural buttress legs + copper cooling pipelines
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2 + Math.PI / 4;
    const arm = new THREE.Group();
    arm.rotation.y = a;
    addMesh(arm, new THREE.BoxGeometry(0.45, 6.6, 0.65), hullMat, [2.5, 3.55, 0], [0, 0, 0.14]);
    addMesh(arm, new THREE.CylinderGeometry(0.11, 0.11, 5.8, 10), copperMat, [2.15, 3.6, 0.28], [0, 0, 0.12]);
    addMesh(arm, new THREE.CylinderGeometry(0.11, 0.11, 5.8, 10), copperMat, [2.15, 3.6, -0.28], [0, 0, 0.12]);
    g.add(arm);
  }

  // Crown zenith collector dish
  addMesh(g, new THREE.CylinderGeometry(1.75, 1.25, 0.52, 8), hullMat, [0, 7.35, 0]);
  addMesh(g, new THREE.TorusGeometry(1.1, 0.08, 10, 24), glowMat, [0, 7.72, 0], [Math.PI / 2, 0, 0], false, false);

  addContactShadow(g, 3.6, 3.6);
  return g;
}

// 26. HEATSINK FIN MEGATOWER (Iconic Motherboard City Skyscraper)
function buildHeatsinkSkyscraper(primary: string, accent: string): THREE.Group {
  const g = new THREE.Group();
  const glassTex = textureLibrary.getArchitecturalGlass(accent);
  const metalTex = textureLibrary.getBrushedMetal(primary);

  const finMat = makePbr({ color: primary, map: metalTex.map, metalness: 0.88, roughness: 0.24 });
  const copperMat = makePbr({ color: '#c9823c', metalness: 0.94, roughness: 0.18 });
  const glassMat = makePbr({
    color: '#ffffff',
    map: glassTex.map,
    emissive: '#ffffff',
    emissiveMap: glassTex.emissiveMap,
    emissiveIntensity: 1.0,
    roughness: 0.18,
    metalness: 0.72,
  });
  const glowMat = makePbr({ color: accent, emissive: accent, emissiveIntensity: 1.75, roughness: 0.2 });

  // Heavy gold-trimmed motherboard socket podium
  addMesh(g, new THREE.BoxGeometry(5.0, 0.85, 5.0), finMat, [0, 0.425, 0]);
  addMesh(g, new THREE.BoxGeometry(5.15, 0.12, 5.15), copperMat, [0, 0.88, 0]);

  // Illuminated glass skyscraper core
  addMesh(g, new THREE.BoxGeometry(3.2, 12.6, 3.2), glassMat, [0, 7.15, 0]);
  // Vertical glowing energy spine on all 4 facades
  addMesh(g, new THREE.BoxGeometry(0.24, 12.2, 3.38), glowMat, [0, 7.15, 0], [0, 0, 0], false, false);
  addMesh(g, new THREE.BoxGeometry(3.38, 12.2, 0.24), glowMat, [0, 7.15, 0], [0, 0, 0], false, false);

  // Stacked anodized aluminum radiator fins wrapping the tower
  const finCount = 11;
  for (let i = 0; i < finCount; i++) {
    const y = 1.65 + i * 1.05;
    const taper = 1 - i * 0.025;
    addMesh(g, new THREE.BoxGeometry(4.45 * taper, 0.14, 4.45 * taper), finMat, [0, y, 0]);
  }

  // Four vertical external copper thermal heatpipes on corners
  for (const sx of [-1.85, 1.85]) {
    for (const sz of [-1.85, 1.85]) {
      addMesh(g, new THREE.CylinderGeometry(0.14, 0.16, 12.8, 12), copperMat, [sx, 7.1, sz]);
    }
  }

  // Crown condenser ring + twin spire beacons
  addMesh(g, new THREE.BoxGeometry(2.6, 0.9, 2.6), finMat, [0, 13.7, 0]);
  addMesh(g, new THREE.TorusGeometry(1.1, 0.08, 10, 24), glowMat, [0, 14.3, 0], [Math.PI / 2, 0, 0], false, false);
  addMesh(g, new THREE.CylinderGeometry(0.05, 0.12, 1.5, 8), copperMat, [0, 14.8, 0]);

  addContactShadow(g, 2.8, 2.8);
  return g;
}

// 27. SILICON MID-RISE COMPLEX
function buildSiliconMidriseBlock(primary: string, accent: string): THREE.Group {
  const g = new THREE.Group();
  const glassTex = textureLibrary.getArchitecturalGlass(accent);
  const metalTex = textureLibrary.getBrushedMetal(primary);

  const frameMat = makePbr({ color: primary, map: metalTex.map, metalness: 0.8, roughness: 0.28 });
  const glassMat = makePbr({
    color: '#ffffff',
    map: glassTex.map,
    emissive: '#ffffff',
    emissiveMap: glassTex.emissiveMap,
    emissiveIntensity: 0.95,
    roughness: 0.2,
    metalness: 0.68,
  });
  const glowMat = makePbr({ color: accent, emissive: accent, emissiveIntensity: 1.5, roughness: 0.2 });

  // Ground arcade podium
  addMesh(g, new THREE.BoxGeometry(5.2, 0.55, 4.4), frameMat, [0, 0.275, 0]);
  // Main 4-story glass complex
  addMesh(g, new THREE.BoxGeometry(4.6, 3.6, 3.8), glassMat, [0, 2.35, 0]);
  // Stepped upper terraced wing
  addMesh(g, new THREE.BoxGeometry(3.1, 2.0, 2.8), glassMat, [-0.6, 5.15, -0.3]);
  // Horizontal floorplate ledges & glowing cornice strips
  addMesh(g, new THREE.BoxGeometry(4.95, 0.18, 4.15), frameMat, [0, 4.18, 0]);
  addMesh(g, new THREE.BoxGeometry(4.98, 0.07, 4.18), glowMat, [0, 4.3, 0], [0, 0, 0], false, false);
  addMesh(g, new THREE.BoxGeometry(3.35, 0.18, 3.05), frameMat, [-0.6, 6.2, -0.3]);
  // Rooftop HVAC & data relay pods
  addMesh(g, new THREE.BoxGeometry(1.1, 0.48, 1.0), frameMat, [1.3, 4.5, 0.8]);
  addMesh(g, new THREE.CylinderGeometry(0.05, 0.08, 1.1, 8), frameMat, [-1.4, 6.8, -0.8]);

  addContactShadow(g, 2.8, 2.4);
  return g;
}

// 28. CIRCUIT SKYBRIDGE OVERPASS
function buildCircuitSkybridge(primary: string, accent: string): THREE.Group {
  const g = new THREE.Group();
  const metalTex = textureLibrary.getBrushedMetal(primary);
  const frameMat = makePbr({ color: primary, map: metalTex.map, metalness: 0.84, roughness: 0.24 });
  const glassMat = makePbr({
    color: '#bae6fd',
    transparent: true,
    opacity: 0.34,
    roughness: 0.12,
    metalness: 0.5,
    depthWrite: false,
  });
  const glowMat = makePbr({ color: accent, emissive: accent, emissiveIntensity: 1.7, roughness: 0.2 });

  // Twin structural avenue pylons
  for (const sx of [-3.6, 3.6]) {
    addMesh(g, new THREE.BoxGeometry(0.9, 0.35, 2.2), frameMat, [sx, 0.175, 0]);
    addMesh(g, new THREE.BoxGeometry(0.65, 3.8, 1.6), frameMat, [sx, 2.05, 0]);
    addMesh(g, new THREE.BoxGeometry(0.12, 3.4, 1.66), glowMat, [sx > 0 ? sx - 0.34 : sx + 0.34, 2.05, 0], [0, 0, 0], false, false);
  }
  // Elevated enclosed transit deck spanning the road
  addMesh(g, new THREE.BoxGeometry(8.2, 0.32, 2.1), frameMat, [0, 3.15, 0]);
  addMesh(g, new THREE.BoxGeometry(7.8, 0.1, 1.6), glowMat, [0, 2.96, 0], [0, 0, 0], false, false);
  addMesh(g, new THREE.BoxGeometry(7.6, 1.15, 1.85), glassMat, [0, 3.88, 0], [0, 0, 0], false, false);
  addMesh(g, new THREE.BoxGeometry(8.3, 0.24, 2.2), frameMat, [0, 4.55, 0]);

  return g;
}

// 29. CIRCUIT AVENUE STREETLIGHT
function buildCircuitStreetLamp(primary: string, accent: string): THREE.Group {
  const g = new THREE.Group();
  const mastMat = makePbr({ color: primary, metalness: 0.85, roughness: 0.25 });
  const goldMat = makePbr({ color: '#eab308', metalness: 0.92, roughness: 0.18 });
  const bulbMat = makePbr({ color: accent, emissive: accent, emissiveIntensity: 2.2, roughness: 0.15 });

  addMesh(g, new THREE.CylinderGeometry(0.18, 0.26, 0.36, 8), mastMat, [0, 0.18, 0]);
  addMesh(g, new THREE.CylinderGeometry(0.14, 0.16, 0.12, 8), goldMat, [0, 0.4, 0]);
  addMesh(g, new THREE.CylinderGeometry(0.06, 0.1, 3.1, 8), mastMat, [0, 1.95, 0]);
  // Twin cantilevered modern luminaire arms
  addMesh(g, new THREE.BoxGeometry(1.35, 0.08, 0.14), mastMat, [0, 3.5, 0]);
  addMesh(g, new THREE.BoxGeometry(0.42, 0.06, 0.18), bulbMat, [-0.46, 3.44, 0], [0, 0, 0], false, false);
  addMesh(g, new THREE.BoxGeometry(0.42, 0.06, 0.18), bulbMat, [0.46, 3.44, 0], [0, 0, 0], false, false);

  addContactShadow(g, 0.4, 0.4);
  return g;
}

// 30. SOVEREIGN WORLD-IN-WORLD PORTAL DOME (Socketed Miniature World Diorama on the Motherboard)
function buildSovereignWorldDome(primary: string, accent: string): THREE.Group {
  const g = new THREE.Group();
  const socketMat = makePbr({ color: '#111827', metalness: 0.84, roughness: 0.25 });
  const goldMat = makePbr({ color: '#eab308', metalness: 0.95, roughness: 0.16 });
  const terrainMat = makePbr({ color: primary, metalness: 0.42, roughness: 0.46 });
  const glowMat = makePbr({
    color: accent,
    emissive: accent,
    emissiveIntensity: 1.95,
    roughness: 0.16,
    metalness: 0.45,
  });
  const glassDomeMat = makePbr({
    color: accent,
    emissive: accent,
    emissiveIntensity: 0.32,
    transparent: true,
    opacity: 0.24,
    roughness: 0.08,
    metalness: 0.35,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const miniTowerMat = makePbr({ color: '#1e293b', metalness: 0.78, roughness: 0.26 });

  // Socketed motherboard plinth & gold bus flange
  addMesh(g, new THREE.CylinderGeometry(2.75, 2.95, 0.22, 32), socketMat, [0, 0.11, 0]);
  addMesh(g, new THREE.CylinderGeometry(2.58, 2.68, 0.14, 32), goldMat, [0, 0.26, 0]);

  // Vibrant glowing world boundary ring (Signature Image 2 color-coded world pad)
  addMesh(
    g,
    new THREE.TorusGeometry(2.52, 0.11, 14, 48),
    glowMat,
    [0, 0.38, 0],
    [Math.PI / 2, 0, 0],
    false,
    false
  );

  // Miniature world ground disc inside the portal pad
  addMesh(g, new THREE.CylinderGeometry(2.38, 2.38, 0.12, 32), terrainMat, [0, 0.36, 0]);

  // Miniature 3D World Skyline Diorama inside the dome (so every orb visibly holds a world within!)
  const miniGroup = new THREE.Group();
  miniGroup.position.y = 0.42;
  // Central glowing spire
  addMesh(miniGroup, new THREE.BoxGeometry(0.46, 1.45, 0.46), miniTowerMat, [0, 0.725, 0]);
  addMesh(miniGroup, new THREE.BoxGeometry(0.14, 1.5, 0.5), glowMat, [0, 0.75, 0], [0, 0, 0], false, false);
  addMesh(miniGroup, new THREE.OctahedronGeometry(0.24, 0), glowMat, [0, 1.78, 0], [0, 0, 0], false, false);

  // Surrounding miniature district towers
  const miniSpots: [number, number, number, number, number][] = [
    [-0.95, -0.45, 0.42, 0.95, 0.42],
    [0.92, -0.52, 0.38, 1.12, 0.38],
    [-0.78, 0.85, 0.44, 0.72, 0.38],
    [0.86, 0.76, 0.4, 0.88, 0.4],
    [0.05, -1.18, 0.5, 0.65, 0.36],
    [-1.22, 0.22, 0.34, 0.62, 0.34],
    [1.24, 0.16, 0.34, 0.78, 0.34],
  ];
  for (const [mx, mz, mw, mh, md] of miniSpots) {
    addMesh(miniGroup, new THREE.BoxGeometry(mw, mh, md), miniTowerMat, [mx, mh * 0.5, mz]);
    addMesh(
      miniGroup,
      new THREE.BoxGeometry(mw * 1.04, 0.06, md * 1.04),
      glowMat,
      [mx, mh + 0.03, mz],
      [0, 0, 0],
      false,
      false
    );
  }
  g.add(miniGroup);

  // Rotating orbital telemetry ring hovering around the dome
  const gyro = addMesh(
    g,
    new THREE.TorusGeometry(2.15, 0.045, 10, 42),
    goldMat,
    [0, 1.45, 0],
    [Math.PI / 2 - 0.18, 0, 0],
    false,
    false
  );
  gyro.userData.animRole = 'spin';

  // Translucent crystal hemisphere enclosing the miniature world
  addMesh(
    g,
    new THREE.SphereGeometry(2.38, 28, 16, 0, Math.PI * 2, 0, Math.PI * 0.5),
    glassDomeMat,
    [0, 0.38, 0],
    [0, 0, 0],
    false,
    false
  );

  // 4 cardinal circuit anchor terminals locking the world dome to motherboard bus traces
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2;
    addMesh(
      g,
      new THREE.BoxGeometry(0.42, 0.26, 0.55),
      goldMat,
      [Math.cos(a) * 2.72, 0.22, Math.sin(a) * 2.72],
      [0, -a, 0]
    );
  }

  addContactShadow(g, 3.1, 3.1);
  return g;
}

// 31. CONIFER CYPRESS & SHRUB PACK (Matches Vegetation Pack image_809f6d46.png)
function buildConiferCypressTree(primary: string, accent: string): THREE.Group {
  const g = new THREE.Group();
  const barkMat = makePbr({ color: '#473021', roughness: 0.9, metalness: 0.02 });
  const leafDark = makePbr({ color: primary, roughness: 0.82, metalness: 0.04 });
  const leafLight = makePbr({ color: accent, roughness: 0.78, metalness: 0.04 });

  addMesh(g, new THREE.CylinderGeometry(0.14, 0.24, 1.1, 10), barkMat, [0, 0.55, 0]);
  // Layered tapered evergreen cypress spire
  for (let i = 0; i < 6; i++) {
    const r = 0.86 - i * 0.11;
    const h = 1.25 - i * 0.06;
    const y = 1.25 + i * 0.65;
    addMesh(g, new THREE.ConeGeometry(r, h, 9), i % 2 === 0 ? leafDark : leafLight, [0, y, 0], [0, i * 0.4, 0]);
  }
  // Companion manicured flowering shrubs at base
  addMesh(g, new THREE.DodecahedronGeometry(0.42, 1), leafLight, [0.72, 0.36, 0.48]);
  addMesh(g, new THREE.DodecahedronGeometry(0.36, 1), leafDark, [-0.68, 0.32, 0.55]);
  addContactShadow(g, 1.35, 1.35);
  return g;
}

// 32. EMERALD WATERFALL TERRACE (Signature Waterfall Plaza across LeeWay World Imagery)
function buildEmeraldWaterfallPlaza(primary: string, accent: string): THREE.Group {
  const g = new THREE.Group();
  const stoneMat = makePbr({ color: '#27313d', roughness: 0.72, metalness: 0.15 });
  const goldMat = makePbr({ color: '#eab308', metalness: 0.92, roughness: 0.18 });
  const waterTex = textureLibrary.getWaterTexture();
  const poolMat = makePbr({
    color: accent,
    map: waterTex.map,
    emissive: accent,
    emissiveIntensity: 0.65,
    roughness: 0.1,
    metalness: 0.24,
  });
  const fallMat = makePbr({
    color: '#a7f3d0',
    emissive: accent,
    emissiveIntensity: 1.3,
    transparent: true,
    opacity: 0.78,
    roughness: 0.1,
    depthWrite: false,
  });
  const shrubMat = makePbr({ color: primary, roughness: 0.82, metalness: 0.04 });

  // Lower curved reflective basin with gold coping rim
  addMesh(g, new THREE.BoxGeometry(7.6, 0.45, 5.2), stoneMat, [0, 0.225, 0.2]);
  addMesh(g, new THREE.BoxGeometry(7.72, 0.08, 5.32), goldMat, [0, 0.48, 0.2]);
  addMesh(g, new THREE.BoxGeometry(7.0, 0.12, 4.6), poolMat, [0, 0.44, 0.2], [0, 0, 0], false, false);

  // Upper rock & architectural retaining terrace
  addMesh(g, new THREE.BoxGeometry(6.8, 2.3, 1.85), stoneMat, [0, 1.35, -1.55]);
  addMesh(g, new THREE.BoxGeometry(6.95, 0.1, 1.95), goldMat, [0, 2.54, -1.55]);
  addMesh(g, new THREE.BoxGeometry(5.6, 0.12, 1.4), poolMat, [0, 2.52, -1.55], [0, 0, 0], false, false);

  // Cascading glowing waterfall curtains
  addMesh(g, new THREE.BoxGeometry(2.1, 2.15, 0.18), fallMat, [-1.25, 1.48, -0.58], [0.06, 0, 0], false, false);
  addMesh(g, new THREE.BoxGeometry(2.1, 2.15, 0.18), fallMat, [1.25, 1.48, -0.58], [0.06, 0, 0], false, false);
  // Whitewater mist bars at splash line
  addMesh(g, new THREE.BoxGeometry(4.9, 0.14, 0.42), fallMat, [0, 0.52, -0.42], [0, 0, 0], false, false);

  // Flanking botanical planters
  for (const sx of [-3.1, 3.1]) {
    addMesh(g, new THREE.DodecahedronGeometry(0.62, 1), shrubMat, [sx, 2.85, -1.4]);
    addMesh(g, new THREE.DodecahedronGeometry(0.45, 1), shrubMat, [sx * 0.95, 0.85, 1.9]);
  }
  addContactShadow(g, 4.2, 3.0);
  return g;
}

// 33. HOLOGRAPHIC COMMAND CONSOLE / TABLE (Matches IDE, Office Suites & Content Foundry Imagery)
function buildHolographicCommandStation(primary: string, accent: string): THREE.Group {
  const g = new THREE.Group();
  const baseMat = makePbr({ color: primary, metalness: 0.78, roughness: 0.25 });
  const goldMat = makePbr({ color: '#f59e0b', metalness: 0.94, roughness: 0.16 });
  const holoMat = makePbr({
    color: accent,
    emissive: accent,
    emissiveIntensity: 1.85,
    transparent: true,
    opacity: 0.52,
    roughness: 0.1,
    depthWrite: false,
  });

  // Circular gold-trimmed command plinth & cantilevered console table
  addMesh(g, new THREE.CylinderGeometry(1.45, 1.65, 0.24, 24), baseMat, [0, 0.12, 0]);
  addMesh(g, new THREE.CylinderGeometry(0.85, 1.05, 0.72, 16), baseMat, [0, 0.58, 0]);
  addMesh(g, new THREE.CylinderGeometry(1.38, 1.3, 0.16, 24), baseMat, [0, 0.98, 0]);
  addMesh(g, new THREE.TorusGeometry(1.36, 0.055, 10, 32), goldMat, [0, 1.05, 0], [Math.PI / 2, 0, 0]);
  addMesh(g, new THREE.TorusGeometry(1.02, 0.035, 10, 28), holoMat, [0, 1.1, 0], [Math.PI / 2, 0, 0], false, false);

  // Floating holographic miniature city / wireframe projection above table
  const holoGroup = new THREE.Group();
  holoGroup.position.y = 1.15;
  holoGroup.userData.animRole = 'spin';
  addMesh(holoGroup, new THREE.BoxGeometry(0.32, 0.88, 0.32), holoMat, [0, 0.44, 0], [0, 0, 0], false, false);
  addMesh(holoGroup, new THREE.BoxGeometry(0.24, 0.56, 0.24), holoMat, [-0.46, 0.28, 0.22], [0, 0, 0], false, false);
  addMesh(holoGroup, new THREE.BoxGeometry(0.24, 0.64, 0.24), holoMat, [0.44, 0.32, -0.2], [0, 0, 0], false, false);
  addMesh(holoGroup, new THREE.BoxGeometry(0.22, 0.45, 0.22), holoMat, [0.16, 0.225, 0.48], [0, 0, 0], false, false);
  addMesh(holoGroup, new THREE.TorusGeometry(0.76, 0.025, 8, 28), holoMat, [0, 0.52, 0], [Math.PI / 2, 0, 0], false, false);
  g.add(holoGroup);

  addContactShadow(g, 1.8, 1.8);
  return g;
}

// 34. CONTINUUM TREE OF LIGHT (Matches light-beigns_677aea06.jpg)
function buildContinuumLightTree(primary: string, accent: string): THREE.Group {
  const g = new THREE.Group();
  const plinthMat = makePbr({ color: '#0f1c24', metalness: 0.78, roughness: 0.28 });
  const trunkMat = makePbr({
    color: '#fef3c7',
    emissive: primary,
    emissiveIntensity: 1.8,
    roughness: 0.15,
  });
  const canopyMat = makePbr({
    color: '#e0f2fe',
    emissive: accent,
    emissiveIntensity: 1.45,
    transparent: true,
    opacity: 0.68,
    roughness: 0.15,
    depthWrite: false,
  });

  // Illuminated nexus platform
  addMesh(g, new THREE.BoxGeometry(4.6, 0.42, 4.6), plinthMat, [0, 0.21, 0]);
  addMesh(g, new THREE.TorusGeometry(2.6, 0.08, 10, 32), trunkMat, [0, 0.48, 0], [Math.PI / 2, 0, 0], false, false);

  // Radiant light trunk + branching energy boughs
  addMesh(g, new THREE.CylinderGeometry(0.38, 0.82, 5.2, 16), trunkMat, [0, 2.8, 0], [0, 0, 0], false, false);
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI * 2) / 6;
    const branch = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 4.2, 0),
      new THREE.Vector3(Math.cos(a) * 1.4, 6.2, Math.sin(a) * 1.4),
      new THREE.Vector3(Math.cos(a) * 2.8, 7.6 + (i % 2) * 0.7, Math.sin(a) * 2.8),
    ]);
    addMesh(g, new THREE.TubeGeometry(branch, 16, 0.14, 8, false), trunkMat, [0, 0, 0], [0, 0, 0], false, false);
    addMesh(
      g,
      new THREE.IcosahedronGeometry(1.45, 1),
      canopyMat,
      [Math.cos(a) * 2.4, 7.9 + (i % 2) * 0.6, Math.sin(a) * 2.4],
      [0, 0, 0],
      false,
      false
    );
  }
  addMesh(g, new THREE.IcosahedronGeometry(2.1, 1), canopyMat, [0, 8.8, 0], [0, 0, 0], false, false);

  // Orbiting holographic archive panes
  const paneRing = new THREE.Group();
  paneRing.position.y = 6.2;
  paneRing.userData.animRole = 'spin';
  for (let i = 0; i < 5; i++) {
    const a = (i * Math.PI * 2) / 5;
    addMesh(
      paneRing,
      new THREE.PlaneGeometry(1.35, 0.88),
      canopyMat,
      [Math.cos(a) * 4.2, (i % 2) * 0.8 - 0.3, Math.sin(a) * 4.2],
      [0, -a + Math.PI / 2, 0],
      false,
      false
    );
  }
  g.add(paneRing);

  addContactShadow(g, 3.6, 3.6);
  return g;
}

let cachedGpuLabelTexture: THREE.CanvasTexture | null = null;

function getGpuLabelTexture(): THREE.CanvasTexture {
  if (cachedGpuLabelTexture) return cachedGpuLabelTexture;
  const canvas = document.createElement('canvas');
  canvas.width = 1200;
  canvas.height = 180;
  const context = canvas.getContext('2d');
  if (!context) throw new Error('Unable to create the LeeWay GPU nameplate.');

  context.clearRect(0, 0, canvas.width, canvas.height);
  context.fillStyle = '#f2c56b';
  context.font = '900 76px Arial, sans-serif';
  context.textAlign = 'center';
  context.textBaseline = 'middle';
  context.fillText('LEEWAY GPU', canvas.width / 2, 72);
  context.fillStyle = '#d1c5a6';
  context.font = '600 23px Arial, sans-serif';
  context.fillText('ADVANCED DIGITAL POWER  |  INTELLIGENCE  |  COMPUTE', canvas.width / 2, 141);
  cachedGpuLabelTexture = new THREE.CanvasTexture(canvas);
  cachedGpuLabelTexture.colorSpace = THREE.SRGBColorSpace;
  cachedGpuLabelTexture.anisotropy = 4;
  return cachedGpuLabelTexture;
}

function buildDualIntegratedGpu(primary: string, accent: string): THREE.Group {
  const root = new THREE.Group();
  root.name = 'LeeWay Advanced Digital GPU';
  root.userData.operationalState = 'standby';
  root.userData.telemetryVerified = false;
  root.userData.telemetryNote = 'Visualization only; runtime telemetry is not connected.';

  const black = makePbr({
    color: '#080b12',
    map: textureLibrary.getBrushedMetal('#161b24').map,
    metalness: 0.9,
    roughness: 0.28,
  });
  const armor = makePbr({ color: '#151923', metalness: 0.94, roughness: 0.22 });
  const dark = makePbr({ color: '#03050a', metalness: 0.5, roughness: 0.46 });
  const gold = makePbr({ color: '#d9a83b', metalness: 0.96, roughness: 0.2 });
  const copper = makePbr({
    color: '#b96532',
    emissive: '#4d1f0c',
    emissiveIntensity: 0.28,
    metalness: 0.94,
    roughness: 0.2,
  });
  const copperBright = makePbr({
    color: '#df8a45',
    emissive: '#71310f',
    emissiveIntensity: 0.42,
    metalness: 0.94,
    roughness: 0.17,
  });
  const goldEnergy = makePbr({
    color: '#e8b94f',
    emissive: '#a96712',
    emissiveIntensity: 0.75,
    metalness: 0.78,
    roughness: 0.2,
  });
  const nucleusMat = makePbr({
    color: '#ffd36b',
    emissive: '#f0a51e',
    emissiveIntensity: 1.15,
    metalness: 0.55,
    roughness: 0.2,
  });
  const energyMats = [
    makePbr({ color: '#32baff', emissive: '#0879dc', emissiveIntensity: 0.85, roughness: 0.22 }),
    makePbr({ color: '#9a68ff', emissive: '#5725dc', emissiveIntensity: 0.9, roughness: 0.2 }),
    makePbr({ color: '#ec52dd', emissive: '#b41ca1', emissiveIntensity: 0.8, roughness: 0.22 }),
    goldEnergy,
  ];

  const addTube = (
    parent: THREE.Object3D,
    points: THREE.Vector3[],
    radius: number,
    material: THREE.Material,
    tubularSegments = 72,
    radialSegments = 8
  ) => {
    const curve = new THREE.CatmullRomCurve3(points);
    const tube = new THREE.Mesh(
      new THREE.TubeGeometry(curve, tubularSegments, radius, radialSegments, false),
      material
    );
    tube.castShadow = true;
    tube.receiveShadow = true;
    parent.add(tube);
    return tube;
  };

  const addHorizontalRing = (parent: THREE.Object3D, radius: number, tube: number, y: number, material: THREE.Material) =>
    addMesh(parent, new THREE.TorusGeometry(radius, tube, 10, 64), material, [0, y, 0], [Math.PI / 2, 0, 0]);

  const addPulse = (parent: THREE.Object3D, position: [number, number, number], radius: number, material: THREE.Material) => {
    const pulse = addMesh(parent, new THREE.SphereGeometry(radius, 10, 8), material, position, [0, 0, 0], false, false);
    pulse.userData.animRole = 'pulseGlow';
    pulse.userData.baseIntensity =
      material instanceof THREE.MeshStandardMaterial ? material.emissiveIntensity : 0.5;
    return pulse;
  };

  // Heavy black-and-gold foundation and armored GPU housing.
  addMesh(root, new THREE.BoxGeometry(15.5, 0.46, 8.8), black, [0, 0.23, 0]);
  addMesh(root, new THREE.BoxGeometry(15.8, 0.12, 9.05), gold, [0, 0.05, 0]);
  addMesh(root, new THREE.BoxGeometry(15.1, 4.0, 6.65), black, [0, 2.38, -0.75]);
  addMesh(root, new THREE.BoxGeometry(15.3, 0.22, 8.55), armor, [0, 4.39, 0]);
  addMesh(root, new THREE.BoxGeometry(14.1, 0.42, 0.34), armor, [0, 4.18, 3.98]);
  addMesh(root, new THREE.BoxGeometry(14.1, 0.34, 0.34), armor, [0, 0.5, 3.98]);
  for (const x of [-2.125, 2.125]) {
    addMesh(root, new THREE.BoxGeometry(0.18, 2.65, 0.34), armor, [x, 2.65, 3.98]);
  }

  for (const x of [-7.15, 7.15]) {
    for (const z of [-3.75, 3.75]) {
      addMesh(root, new THREE.BoxGeometry(0.9, 4.2, 0.9), armor, [x, 2.35, z]);
      addMesh(root, new THREE.BoxGeometry(1.08, 0.18, 1.08), gold, [x, 0.22, z]);
      addMesh(root, new THREE.BoxGeometry(1.08, 0.18, 1.08), gold, [x, 4.48, z]);
      addMesh(root, new THREE.BoxGeometry(0.18, 3.1, 0.12), goldEnergy, [x, 2.45, z > 0 ? 4.22 : -4.22], [0, 0, 0], false, false);
    }
  }

  // Longitudinal armored top heatsink ribs, batched to keep the large structure efficient.
  const ribGeometry = new THREE.BoxGeometry(0.28, 0.82, 7.25);
  const ribTrimGeometry = new THREE.BoxGeometry(0.055, 0.88, 7.3);
  const ribCount = 31;
  const ribs = new THREE.InstancedMesh(ribGeometry, armor, ribCount);
  const ribTrims = new THREE.InstancedMesh(ribTrimGeometry, gold, ribCount);
  const dummy = new THREE.Object3D();
  for (let i = 0; i < ribCount; i++) {
    const x = -6.45 + i * 0.43;
    dummy.position.set(x, 4.92, 0);
    dummy.updateMatrix();
    ribs.setMatrixAt(i, dummy.matrix);
    dummy.position.set(x + 0.15, 4.92, 0);
    dummy.updateMatrix();
    ribTrims.setMatrixAt(i, dummy.matrix);
  }
  ribs.instanceMatrix.needsUpdate = true;
  ribTrims.instanceMatrix.needsUpdate = true;
  root.add(ribs, ribTrims);

  // Three deep, blade-free quantum vortex chambers in the front armor.
  const vortexCenters = [-4.25, 0, 4.25];
  const spiralPalette = ['#21baff', '#8e55ff', '#e34bd7', '#f7bd4c'];
  const spiralMaterials = spiralPalette.map((color, index) =>
    makePbr({
      color,
      emissive: color,
      emissiveIntensity: index === 3 ? 0.9 : 0.72,
      metalness: 0.38,
      roughness: 0.2,
    })
  );
  const spiralSphere = new THREE.SphereGeometry(0.045, 8, 6);
  const particleMat = makePbr({
    color: '#ffe2a0',
    emissive: '#d88719',
    emissiveIntensity: 0.85,
    metalness: 0.35,
    roughness: 0.24,
  });
  for (let chamber = 0; chamber < vortexCenters.length; chamber++) {
    const cx = vortexCenters[chamber];
    addMesh(root, new THREE.CircleGeometry(1.35, 48), dark, [cx, 2.63, 2.78], [0, 0, 0], false, false);
    addMesh(root, new THREE.TorusGeometry(1.47, 0.13, 14, 72), gold, [cx, 2.63, 4.12]);
    addMesh(root, new THREE.TorusGeometry(1.32, 0.045, 10, 72), goldEnergy, [cx, 2.63, 4.23], [0, 0, 0], false, false);
    addMesh(root, new THREE.TorusGeometry(1.12, 0.035, 8, 64), armor, [cx, 2.63, 4.25], [0, 0, 0], false, false);

    const vortex = new THREE.Group();
    vortex.position.set(cx, 2.63, 4.22);
    vortex.userData.animRole = chamber % 2 === 0 ? 'vortexSpin' : 'vortexCounterSpin';
    for (let layer = 0; layer < 4; layer++) {
      const points: THREE.Vector3[] = [];
      const phase = layer * 0.75;
      for (let step = 0; step <= 112; step++) {
        const t = step / 112;
        const angle = t * Math.PI * 4.4 + phase;
        const radius = 1.07 * (1 - t) + 0.035;
        points.push(
          new THREE.Vector3(
            Math.cos(angle) * radius,
            Math.sin(angle) * radius,
            -0.08 - t * (1.3 + layer * 0.08)
          )
        );
      }
      const spiral = addTube(vortex, points, 0.033 + layer * 0.004, spiralMaterials[layer], 112, 6);
      spiral.userData.animRole = 'pulseGlow';
      spiral.userData.baseIntensity = spiralMaterials[layer].emissiveIntensity;
    }
    const innerCore = addMesh(vortex, new THREE.SphereGeometry(0.19, 20, 16), nucleusMat, [0, 0, -1.2], [0, 0, 0], false, false);
    innerCore.userData.animRole = 'pulseScale';
    const vortexLight = new THREE.PointLight(spiralPalette[chamber], 0, 7, 1.7);
    vortexLight.position.set(0, 0, -0.55);
    vortexLight.userData.animRole = 'gpuVortexLight';
    vortexLight.userData.baseIntensity = 1.35;
    vortex.add(vortexLight);
    for (let particle = 0; particle < 16; particle++) {
      const t = (particle + chamber * 3) / 18;
      const angle = t * Math.PI * 4.4;
      const radius = 1.0 * (1 - t) + 0.05;
      const bead = new THREE.Mesh(spiralSphere, particleMat);
      bead.position.set(Math.cos(angle) * radius, Math.sin(angle) * radius, -0.1 - t * 1.38);
      bead.userData.animRole = 'vortexParticle';
      bead.userData.baseIntensity = 0.85;
      bead.userData.baseAngle = angle;
      bead.userData.baseRadius = radius;
      bead.userData.baseDepth = t * 1.38;
      vortex.add(bead);
    }
    root.add(vortex);

    for (let tick = 0; tick < 24; tick++) {
      const angle = (tick / 24) * Math.PI * 2;
      const marker = addMesh(
        root,
        new THREE.BoxGeometry(0.11, 0.035, 0.04),
        tick % 3 === 0 ? goldEnergy : gold,
        [cx + Math.cos(angle) * 1.57, 2.63 + Math.sin(angle) * 1.57, 4.32],
        [0, 0, angle],
        false,
        false
      );
      marker.userData.animRole = 'pulseGlow';
      marker.userData.baseIntensity = 0.75;
    }
  }

  // Shared golden synchronization channel across all three vortex nuclei.
  addTube(
    root,
    [new THREE.Vector3(-5.65, 4.42, 3.9), new THREE.Vector3(-2.1, 4.42, 3.9), new THREE.Vector3(2.1, 4.42, 3.9), new THREE.Vector3(5.65, 4.42, 3.9)],
    0.045,
    goldEnergy,
    64,
    8
  );
  for (const x of [-2.12, 0, 2.12]) addPulse(root, [x, 4.42, 3.9], 0.095, nucleusMat);

  // Visible top-mounted intelligence processor; illumination is deliberately restrained.
  addMesh(root, new THREE.BoxGeometry(4.5, 0.32, 3.35), armor, [0, 5.46, 0]);
  addMesh(root, new THREE.BoxGeometry(4.15, 0.12, 3.0), gold, [0, 5.68, 0]);
  addMesh(root, new THREE.BoxGeometry(3.55, 0.16, 2.4), dark, [0, 5.82, 0]);
  addMesh(root, new THREE.BoxGeometry(3.2, 0.06, 2.1), goldEnergy, [0, 5.93, 0], [0, 0, 0], false, false);
  const coreRingA = addMesh(root, new THREE.TorusGeometry(1.06, 0.055, 10, 48), goldEnergy, [0, 6.06, 0], [Math.PI / 2, 0, 0], false, false);
  coreRingA.userData.animRole = 'vortexSpin';
  const coreRingB = addMesh(root, new THREE.TorusGeometry(0.78, 0.04, 10, 48), energyMats[0], [0, 6.08, 0], [Math.PI / 2, 0, 0], false, false);
  coreRingB.userData.animRole = 'vortexCounterSpin';
  const intelligenceCore = addMesh(root, new THREE.SphereGeometry(0.5, 24, 18), nucleusMat, [0, 6.18, 0], [0, 0, 0], false, false);
  intelligenceCore.userData.animRole = 'pulseScale';
  addMesh(root, new THREE.CylinderGeometry(0.055, 0.16, 1.2, 16), goldEnergy, [0, 6.96, 0], [0, 0, 0], false, false);
  for (const x of [-1.25, 1.25]) {
    addTube(root, [new THREE.Vector3(x, 5.9, 0), new THREE.Vector3(x * 0.7, 6.4, 0), new THREE.Vector3(0, 6.75, 0)], 0.035, energyMats[x < 0 ? 1 : 0], 24, 6);
  }
  addPulse(root, [0, 7.62, 0], 0.12, nucleusMat);

  // Low-glare, legible nameplate on the camera-facing housing.
  const nameplateBacking = makePbr({ color: '#05070a', metalness: 0.78, roughness: 0.34 });
  addMesh(root, new THREE.BoxGeometry(9.7, 1.22, 0.16), nameplateBacking, [0, 0.98, 4.22]);
  addMesh(root, new THREE.BoxGeometry(9.9, 0.07, 0.2), gold, [0, 1.61, 4.22]);
  addMesh(root, new THREE.BoxGeometry(9.9, 0.07, 0.2), gold, [0, 0.35, 4.22]);
  const label = addMesh(
    root,
    new THREE.PlaneGeometry(9.25, 1.05),
    new THREE.MeshBasicMaterial({
      map: getGpuLabelTexture(),
      transparent: true,
      side: THREE.DoubleSide,
      toneMapped: false,
    }),
    [0, 0.98, 4.32],
    [0, 0, 0],
    false,
    false
  );
  label.name = 'LeeWay GPU nameplate';

  // Copper return loop and suspended quantum assembly remain below the motherboard plane.
  addMesh(root, new THREE.CylinderGeometry(4.25, 4.45, 0.2, 48), armor, [0, -0.34, 0]);
  addHorizontalRing(root, 4.3, 0.11, -0.43, gold);
  const stages = [
    { y: -1.05, radius: 3.75 },
    { y: -2.05, radius: 3.1 },
    { y: -3.08, radius: 2.55 },
    { y: -4.12, radius: 1.95 },
    { y: -5.08, radius: 1.32 },
  ];
  stages.forEach(({ y, radius }, index) => {
    addMesh(
      root,
      new THREE.CylinderGeometry(radius, radius * 1.06, 0.16, 48),
      index % 2 === 0 ? armor : copper,
      [0, y, 0]
    );
    addHorizontalRing(root, radius * 0.98, 0.075, y - 0.08, index % 2 === 0 ? gold : copperBright);
    addHorizontalRing(root, radius * 0.72, 0.028, y + 0.1, energyMats[index % 3],);
  });

  const supportGeometry = new THREE.CylinderGeometry(0.055, 0.055, 3.35, 8);
  const supports = new THREE.InstancedMesh(supportGeometry, gold, 16);
  for (let i = 0; i < 16; i++) {
    const angle = (i / 16) * Math.PI * 2;
    dummy.position.set(Math.cos(angle) * 3.42, -2.68, Math.sin(angle) * 3.42);
    dummy.rotation.set(0, 0, 0);
    dummy.updateMatrix();
    supports.setMatrixAt(i, dummy.matrix);
  }
  supports.instanceMatrix.needsUpdate = true;
  root.add(supports);

  // Dense but instanced precision leads between the dilution-style reactor plates.
  const leadGeometry = new THREE.CylinderGeometry(0.025, 0.025, 2.55, 6);
  const leads = new THREE.InstancedMesh(leadGeometry, copperBright, 40);
  for (let i = 0; i < 40; i++) {
    const angle = (i / 20) * Math.PI * 2;
    const radius = i < 20 ? 2.72 : 1.72;
    dummy.position.set(Math.cos(angle) * radius, -2.62, Math.sin(angle) * radius);
    dummy.updateMatrix();
    leads.setMatrixAt(i, dummy.matrix);
  }
  leads.instanceMatrix.needsUpdate = true;
  root.add(leads);

  const reactorColumn = addMesh(root, new THREE.CylinderGeometry(0.22, 0.34, 5.5, 20), goldEnergy, [0, -3.12, 0], [0, 0, 0], false, false);
  reactorColumn.userData.animRole = 'pulseGlow';
  reactorColumn.userData.baseIntensity = 0.75;
  addMesh(root, new THREE.SphereGeometry(0.62, 24, 18), nucleusMat, [0, -5.92, 0], [0, 0, 0], false, false)
    .userData.animRole = 'pulseScale';
  for (const radius of [1.0, 1.45, 2.0, 2.55]) {
    const fieldRing = addHorizontalRing(root, radius, 0.035, -6.0, radius < 1.5 ? energyMats[1] : energyMats[0]);
    fieldRing.userData.animRole = radius % 2 === 0 ? 'vortexSpin' : 'vortexCounterSpin';
  }

  for (const z of [-2.15, 2.15]) {
    const pipePoints = [
      [-6.35, -0.24, z],
      [-6.35, -1.45, z],
      [-6.18, -2.05, z],
      [-5.55, -2.55, z],
      [-4.75, -2.72, z],
      [-4.0, -3.25, z],
      [-3.2, -4.12, z],
      [-2.1, -4.5, z],
      [0, -4.54, z],
      [2.1, -4.5, z],
      [3.2, -4.12, z],
      [4.0, -3.25, z],
      [4.75, -2.72, z],
      [5.55, -2.55, z],
      [6.18, -2.05, z],
      [6.35, -1.45, z],
      [6.35, -0.24, z],
    ].map(([x, y, depth]) => new THREE.Vector3(x, y, depth));
    addTube(root, pipePoints, 0.2, copperBright, 96, 10);
    addTube(
      root,
      pipePoints.map((point) => new THREE.Vector3(point.x, point.y - 0.28, point.z + (z > 0 ? -0.38 : 0.38))),
      0.075,
      copper,
      96,
      8
    );

    for (const side of [-1, 1]) {
      for (const y of [-0.62, -1.9]) {
        const collar = addMesh(
          root,
          new THREE.TorusGeometry(0.27, 0.055, 10, 24),
          gold,
          [side * 6.35, y, z],
          [Math.PI / 2, 0, 0]
        );
        collar.userData.animRole = 'pulseGlow';
        collar.userData.baseIntensity = 0.45;
      }
      addPulse(root, [side * 6.35, -0.55, z], 0.11, nucleusMat);
    }
  }
  for (const x of [-6.35, 6.35]) {
    addTube(
      root,
      [new THREE.Vector3(x, -0.24, -2.15), new THREE.Vector3(x, -0.35, -0.8), new THREE.Vector3(x, -0.24, 2.15)],
      0.2,
      copperBright,
      24,
      10
    );
  }

  addContactShadow(root, 8.2, 4.8);
  return root;
}

// 36. MOTHERBOARD USB & I/O PORT BACKPLANE ARRAY (USB-A 3.2, USB-C Thunderbolt, Ethernet, DisplayPort)
function buildUsbIoBackplane(primary: string, accent: string): THREE.Group {
  const g = new THREE.Group();
  const metalTex = textureLibrary.getBrushedMetal('#7c8b9c');
  const shieldMat = makePbr({
    color: primary,
    map: metalTex.map,
    metalness: 0.9,
    roughness: 0.22,
  });
  const darkCavityMat = makePbr({
    color: '#060c10',
    metalness: 0.4,
    roughness: 0.6,
  });
  const goldMat = makePbr({
    color: '#f5c352',
    metalness: 0.95,
    roughness: 0.16,
  });
  const usbBlueTongue = makePbr({
    color: '#0ea5e9',
    emissive: '#0284c7',
    emissiveIntensity: 0.95,
    roughness: 0.25,
  });
  const usbEmeraldTongue = makePbr({
    color: '#10b981',
    emissive: '#059669',
    emissiveIntensity: 1.15,
    roughness: 0.25,
  });
  const ledMat = makePbr({
    color: accent,
    emissive: accent,
    emissiveIntensity: 2.1,
  });

  // Heavy Brushed-Titanium Motherboard I/O Tower Housing
  addMesh(g, new THREE.BoxGeometry(10.6, 2.6, 2.8), shieldMat, [0, 1.3, 0]);
  addMesh(g, new THREE.BoxGeometry(10.8, 0.16, 3.0), goldMat, [0, 0.08, 0]);
  addMesh(g, new THREE.BoxGeometry(10.75, 0.16, 2.95), goldMat, [0, 2.64, 0]);

  // 4 Stacked Dual-Deck USB-A 3.2 SuperSpeed Ports (8 total USB-A ports with recessed metal shells & glowing tongues)
  for (let col = 0; col < 4; col++) {
    const px = -3.85 + col * 1.45;
    for (const py of [0.82, 1.78]) {
      // Metallic beveled frame
      addMesh(g, new THREE.BoxGeometry(1.12, 0.56, 0.34), goldMat, [px, py, 1.36]);
      // Deep dark port cavity
      addMesh(g, new THREE.BoxGeometry(0.96, 0.4, 0.28), darkCavityMat, [px, py, 1.44]);
      // Iconic SuperSpeed USB contact tongue inside port
      addMesh(
        g,
        new THREE.BoxGeometry(0.84, 0.12, 0.24),
        col % 2 === 0 ? usbBlueTongue : usbEmeraldTongue,
        [px, py + 0.08, 1.48]
      );
      // 4 microscopic gold contact pins visible on tongue
      for (let pin = -1.5; pin <= 1.5; pin += 1) {
        addMesh(g, new THREE.BoxGeometry(0.08, 0.05, 0.2), goldMat, [px + pin * 0.18, py + 0.02, 1.52]);
      }
      // Status link LED above port
      addMesh(g, new THREE.SphereGeometry(0.06, 8, 8), ledMat, [px + 0.44, py + 0.34, 1.42], [0, 0, 0], false, false);
    }
  }

  // 3 High-Speed USB-C / Thunderbolt Sovereign Oval Ports
  for (let c = 0; c < 3; c++) {
    const cx = 2.0 + c * 1.05;
    for (const cy of [0.85, 1.75]) {
      addMesh(g, new THREE.BoxGeometry(0.76, 0.34, 0.3), goldMat, [cx, cy, 1.38]);
      addMesh(g, new THREE.BoxGeometry(0.62, 0.2, 0.26), darkCavityMat, [cx, cy, 1.45]);
      addMesh(g, new THREE.BoxGeometry(0.46, 0.06, 0.22), ledMat, [cx, cy, 1.49], [0, 0, 0], false, false);
    }
  }

  // Rear PCB Gold Bus Traces & Shielding Capacitors
  for (let i = -4; i <= 4; i++) {
    addMesh(g, new THREE.BoxGeometry(0.18, 0.08, 1.2), goldMat, [i * 1.05, 0.12, -1.85]);
  }
  addContactShadow(g, 5.6, 1.8);
  return g;
}

// 37. ORBITAL CELESTIAL SPHERE WORLD (Disconnected Outer-Space World Encased in Protective Luminous Sphere)
function buildOrbitalSphereWorld(primary: string, accent: string): THREE.Group {
  const g = new THREE.Group();
  const goldMat = makePbr({
    color: '#f5c352',
    emissive: '#b45309',
    emissiveIntensity: 0.65,
    metalness: 0.94,
    roughness: 0.16,
  });
  const islandMat = makePbr({
    color: primary,
    metalness: 0.45,
    roughness: 0.55,
  });
  const energyMat = makePbr({
    color: accent,
    emissive: accent,
    emissiveIntensity: 1.9,
    roughness: 0.1,
  });
  const sphereShellMat = new THREE.MeshPhysicalMaterial({
    color: accent,
    emissive: accent,
    emissiveIntensity: 0.44,
    metalness: 0.14,
    roughness: 0.08,
    transparent: true,
    opacity: 0.34,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const sphereWireMat = new THREE.MeshBasicMaterial({
    color: accent,
    wireframe: true,
    transparent: true,
    opacity: 0.18,
    depthWrite: false,
  });

  // Floating inner crystalline biosphere landmass inside the sphere
  addMesh(g, new THREE.CylinderGeometry(2.55, 1.65, 0.8, 16), islandMat, [0, -0.45, 0]);
  addMesh(g, new THREE.ConeGeometry(1.65, 1.5, 10), islandMat, [0, -1.55, 0], [Math.PI, 0, 0]);
  addMesh(g, new THREE.TorusGeometry(2.6, 0.08, 8, 32), goldMat, [0, -0.05, 0], [Math.PI / 2, 0, 0]);

  // Miniature illuminated skyline & sovereign spire inside the protective sphere
  const innerTowers: [number, number, number, number][] = [
    [0, 2.35, 0, 0.72],
    [-1.1, 1.45, 0.6, 0.5],
    [1.15, 1.6, -0.5, 0.54],
    [-0.55, 1.15, -1.05, 0.45],
    [0.8, 1.25, 0.95, 0.48],
  ];
  innerTowers.forEach(([tx, th, tz, tw]) => {
    addMesh(g, new THREE.BoxGeometry(tw, th, tw), goldMat, [tx, th * 0.5 - 0.05, tz]);
    addMesh(g, new THREE.BoxGeometry(tw * 0.55, 0.16, tw * 0.55), energyMat, [tx, th + 0.06, tz], [0, 0, 0], false, false);
  });

  // Full 360-degree Translucent Protective Celestial Sphere + Subtle Meridian Lattice enclosing the disconnected world
  addMesh(g, new THREE.SphereGeometry(3.92, 32, 24), sphereShellMat, [0, 0.2, 0], [0, 0, 0], false, false);
  addMesh(g, new THREE.SphereGeometry(3.96, 16, 12), sphereWireMat, [0, 0.2, 0], [0, 0, 0], false, false);

  // Counter-rotating Equatorial & Meridian Energy Gimbal Rings around the Sphere
  const ringA = new THREE.Group();
  ringA.position.y = 0.2;
  ringA.userData.animRole = 'spin';
  addMesh(ringA, new THREE.TorusGeometry(4.18, 0.08, 10, 48), goldMat, [0, 0, 0], [Math.PI / 2 + 0.24, 0, 0]);
  addMesh(ringA, new THREE.TorusGeometry(4.04, 0.045, 8, 48), energyMat, [0, 0, 0], [Math.PI / 2 - 0.18, 0.25, 0], false, false);
  g.add(ringA);

  const ringB = new THREE.Group();
  ringB.position.y = 0.2;
  ringB.userData.animRole = 'counterSpin';
  addMesh(ringB, new THREE.TorusGeometry(4.36, 0.06, 8, 48), energyMat, [0, 0, 0], [0.42, 0.6, 0], false, false);
  g.add(ringB);

  return g;
}

// 38. MECHANICAL COMPUTATIONAL ANDROID (Permanent Entity Standard — Distinct Metallic AI Model Representation!)
function buildMechanicalAndroidModel(primary: string, accent: string): THREE.Group {
  const g = new THREE.Group();
  const metalTex = textureLibrary.getBrushedMetal('#475569');
  const armorMat = makePbr({
    color: primary,
    map: metalTex.map,
    metalness: 0.88,
    roughness: 0.24,
  });
  const titaniumMat = makePbr({
    color: '#94a3b8',
    map: metalTex.map,
    metalness: 0.92,
    roughness: 0.2,
  });
  const goldJointMat = makePbr({
    color: '#eab308',
    metalness: 0.94,
    roughness: 0.18,
  });
  const coreMat = makePbr({
    color: accent,
    emissive: accent,
    emissiveIntensity: 2.2,
    roughness: 0.1,
  });

  // Heavy Mechanical Pedestal Ring
  addMesh(g, new THREE.CylinderGeometry(0.75, 0.88, 0.14, 16), armorMat, [0, 0.07, 0]);
  addMesh(g, new THREE.TorusGeometry(0.78, 0.035, 8, 28), coreMat, [0, 0.15, 0], [Math.PI / 2, 0, 0], false, false);

  // Articulated Mechanical Legs & Hydraulic Pistons
  for (const sx of [-0.26, 0.26]) {
    addMesh(g, new THREE.BoxGeometry(0.24, 0.14, 0.42), titaniumMat, [sx, 0.2, 0.05]);
    addMesh(g, new THREE.CylinderGeometry(0.11, 0.13, 0.56, 10), armorMat, [sx, 0.54, 0]);
    addMesh(g, new THREE.SphereGeometry(0.11, 10, 8), goldJointMat, [sx, 0.86, 0.02]);
    addMesh(g, new THREE.CylinderGeometry(0.13, 0.11, 0.56, 10), titaniumMat, [sx, 1.16, 0]);
  }

  // Pelvis & Articulated Spine Core
  addMesh(g, new THREE.BoxGeometry(0.68, 0.24, 0.4), armorMat, [0, 1.46, 0]);
  addMesh(g, new THREE.CylinderGeometry(0.18, 0.2, 0.34, 12), titaniumMat, [0, 1.66, 0]);

  // Sculpted Armored Chassis Torso with Glowing Computational Chest Core
  addMesh(g, new THREE.BoxGeometry(0.92, 0.64, 0.48), armorMat, [0, 2.02, 0]);
  addMesh(g, new THREE.BoxGeometry(0.98, 0.14, 0.52), titaniumMat, [0, 2.34, 0]);
  addMesh(g, new THREE.CylinderGeometry(0.17, 0.17, 0.12, 16), goldJointMat, [0, 2.04, 0.22], [Math.PI / 2, 0, 0]);
  addMesh(g, new THREE.CylinderGeometry(0.12, 0.12, 0.14, 16), coreMat, [0, 2.04, 0.24], [Math.PI / 2, 0, 0], false, false);

  // Articulated Mechanical Arms & Pauldrons
  for (const sx of [-0.62, 0.62]) {
    addMesh(g, new THREE.SphereGeometry(0.18, 12, 10), titaniumMat, [sx, 2.24, 0]);
    addMesh(g, new THREE.CylinderGeometry(0.1, 0.09, 0.48, 10), armorMat, [sx * 1.06, 1.9, 0]);
    addMesh(g, new THREE.SphereGeometry(0.095, 10, 8), goldJointMat, [sx * 1.08, 1.64, 0.02]);
    addMesh(g, new THREE.CylinderGeometry(0.095, 0.08, 0.46, 10), titaniumMat, [sx * 1.08, 1.38, 0.1], [0.22, 0, 0]);
  }

  // Sleek Robotic Cranium with Glowing Optical Sensor Visor & Telemetry Antennae
  addMesh(g, new THREE.CylinderGeometry(0.11, 0.14, 0.18, 10), goldJointMat, [0, 2.46, 0]);
  addMesh(g, new THREE.BoxGeometry(0.36, 0.38, 0.4), titaniumMat, [0, 2.72, 0]);
  addMesh(g, new THREE.BoxGeometry(0.38, 0.1, 0.12), coreMat, [0, 2.74, 0.18], [0, 0, 0], false, false);
  for (const ax of [-0.21, 0.21]) {
    addMesh(g, new THREE.CylinderGeometry(0.018, 0.024, 0.32, 6), goldJointMat, [ax, 2.92, -0.04], [-0.2, 0, ax > 0 ? -0.15 : 0.15]);
  }

  // Spinning Holographic Compute Ring behind shoulders
  const halo = new THREE.Group();
  halo.position.set(0, 2.15, -0.34);
  halo.userData.animRole = 'spinZ';
  addMesh(halo, new THREE.TorusGeometry(0.56, 0.028, 8, 28), coreMat, [0, 0, 0], [0, 0, 0], false, false);
  g.add(halo);

  addContactShadow(g, 0.95, 0.95);
  return g;
}

// 39. CONNECTED CIVIC STREET AVENUE (Real Asphalt Roadway, Sidewalks, Curbs & Crosswalks)
function buildCivicStreetAvenue(primary: string, accent: string): THREE.Group {
  const g = new THREE.Group();
  const concrete = textureLibrary.getConcreteStucco();
  const asphaltMat = makePbr({
    color: primary,
    map: concrete.map,
    roughness: 0.88,
    metalness: 0.08,
  });
  const sidewalkMat = makePbr({
    color: '#475569',
    map: concrete.map,
    roughness: 0.78,
    metalness: 0.1,
  });
  const laneMat = makePbr({
    color: accent,
    emissive: accent,
    emissiveIntensity: 0.55,
    roughness: 0.35,
  });
  const crosswalkMat = makePbr({
    color: '#e2e8f0',
    emissive: '#94a3b8',
    emissiveIntensity: 0.22,
    roughness: 0.5,
  });

  // Main Asphalt Roadway Bed (3.8m wide, 12m long)
  addMesh(g, new THREE.BoxGeometry(3.8, 0.12, 12.0), asphaltMat, [0, 0.06, 0], [0, 0, 0], false, true);

  // Raised Pedestrian Sidewalks & Stone Curbs on both sides
  for (const sx of [-2.35, 2.35]) {
    addMesh(g, new THREE.BoxGeometry(0.92, 0.22, 12.0), sidewalkMat, [sx, 0.11, 0], [0, 0, 0], true, true);
  }

  // Dashed Center Divider Markings
  for (let z = -4.6; z <= 4.6; z += 1.85) {
    addMesh(g, new THREE.BoxGeometry(0.11, 0.02, 0.95), laneMat, [0, 0.13, z], [0, 0, 0], false, false);
  }

  // White Zebra Pedestrian Crosswalks at both ends of the avenue segment
  for (const cz of [-5.25, 5.25]) {
    for (let cx = -1.35; cx <= 1.35; cx += 0.54) {
      addMesh(g, new THREE.BoxGeometry(0.28, 0.02, 1.1), crosswalkMat, [cx, 0.13, cz], [0, 0, 0], false, false);
    }
  }

  return g;
}

// 40. FUNCTIONAL 3D TRAFFIC SIGNAL GANTRY (Cycles Live Red / Yellow / Green Phases!)
function buildTrafficSignalPost(primary: string, accent: string): THREE.Group {
  const g = new THREE.Group();
  const poleMat = makePbr({ color: primary, metalness: 0.82, roughness: 0.28 });
  const trimMat = makePbr({ color: '#eab308', metalness: 0.92, roughness: 0.2 });

  // Vertical Mast & Cantilevered Signal Arm
  addMesh(g, new THREE.CylinderGeometry(0.18, 0.24, 0.35, 10), trimMat, [0, 0.175, 0]);
  addMesh(g, new THREE.CylinderGeometry(0.09, 0.12, 4.2, 10), poleMat, [0, 2.2, 0]);
  addMesh(g, new THREE.BoxGeometry(2.4, 0.14, 0.14), poleMat, [1.15, 4.05, 0]);

  // Traffic Signal Head Housing
  addMesh(g, new THREE.BoxGeometry(0.46, 1.18, 0.42), poleMat, [1.85, 3.65, 0]);

  const redLight = addMesh(
    g,
    new THREE.SphereGeometry(0.13, 12, 10),
    makePbr({ color: '#ef4444', emissive: '#ef4444', emissiveIntensity: 0.25 }),
    [1.85, 4.0, 0.21],
    [0, 0, 0],
    false,
    false
  );
  redLight.userData.animRole = 'trafficRed';

  const yellowLight = addMesh(
    g,
    new THREE.SphereGeometry(0.13, 12, 10),
    makePbr({ color: '#f59e0b', emissive: '#f59e0b', emissiveIntensity: 0.25 }),
    [1.85, 3.65, 0.21],
    [0, 0, 0],
    false,
    false
  );
  yellowLight.userData.animRole = 'trafficYellow';

  const greenLight = addMesh(
    g,
    new THREE.SphereGeometry(0.13, 12, 10),
    makePbr({ color: accent, emissive: '#10b981', emissiveIntensity: 2.2 }),
    [1.85, 3.3, 0.21],
    [0, 0, 0],
    false,
    false
  );
  greenLight.userData.animRole = 'trafficGreen';

  addContactShadow(g, 0.65, 0.65);
  return g;
}

// CUSTOM BLUEPRINT BUILDER (Image-to-3D Reconstructed Assets!)
export function buildFromCustomBlueprint(parts: CustomBlueprintPart[]): THREE.Group {
  const g = new THREE.Group();

  for (const part of parts) {
    let geo: THREE.BufferGeometry;
    const sx = Math.max(0.05, Math.abs(part.scale[0] ?? 1));
    const sy = Math.max(0.05, Math.abs(part.scale[1] ?? 1));
    const sz = Math.max(0.05, Math.abs(part.scale[2] ?? 1));

    switch (part.shape) {
      case 'cylinder':
        geo = new THREE.CylinderGeometry(sx * 0.5, sx * 0.5, sy, 18);
        break;
      case 'sphere':
        geo = new THREE.SphereGeometry(0.5, 18, 14);
        geo.scale(sx, sy, sz);
        break;
      case 'cone':
        geo = new THREE.ConeGeometry(sx * 0.5, sy, 12);
        break;
      case 'torus':
        geo = new THREE.TorusGeometry(sx * 0.45, Math.max(0.04, sy * 0.18), 12, 28);
        break;
      case 'oct_prism':
        geo = new THREE.CylinderGeometry(sx * 0.5, sx * 0.5, sy, 8);
        break;
      case 'box':
      default:
        geo = new THREE.BoxGeometry(sx, sy, sz);
        break;
    }

    let map: THREE.Texture | undefined;
    if (part.surfaceFinish === 'wood') map = textureLibrary.getWoodCladding().map;
    else if (part.surfaceFinish === 'concrete' || part.surfaceFinish === 'stone')
      map = textureLibrary.getConcreteStucco().map;
    else if (part.surfaceFinish === 'circuit') map = textureLibrary.getMotherboardPcb(1).map;
    else if (part.surfaceFinish === 'metal') map = textureLibrary.getBrushedMetal(part.color).map;
    else if (part.surfaceFinish === 'glass') map = textureLibrary.getArchitecturalGlass(part.color).map;

    const isTransparent = (part.opacity ?? 1) < 0.98 || part.surfaceFinish === 'glass';
    const mat = makePbr({
      color: part.color || '#64748b',
      map,
      metalness: THREE.MathUtils.clamp(part.metalness ?? 0.35, 0, 1),
      roughness: THREE.MathUtils.clamp(part.roughness ?? 0.45, 0.05, 1),
      emissive: part.emissive ? new THREE.Color(part.emissive) : new THREE.Color('#000000'),
      emissiveIntensity: part.emissive ? (part.emissiveIntensity ?? 1.0) : 0,
      transparent: isTransparent,
      opacity: part.opacity ?? (part.surfaceFinish === 'glass' ? 0.55 : 1),
    });

    const mesh = addMesh(
      g,
      geo,
      mat,
      [part.position[0] ?? 0, part.position[1] ?? sy * 0.5, part.position[2] ?? 0],
      [part.rotation[0] ?? 0, part.rotation[1] ?? 0, part.rotation[2] ?? 0]
    );
    mesh.name = part.label || 'reconstructed_part';
  }

  // Guarantee bottom-center grounding at Y = 0
  const box = new THREE.Box3().setFromObject(g);
  if (!box.isEmpty()) {
    const center = box.getCenter(new THREE.Vector3());
    const minY = box.min.y;
    g.children.forEach((child) => {
      child.position.x -= center.x;
      child.position.z -= center.z;
      child.position.y -= minY;
    });
    const size = box.getSize(new THREE.Vector3());
    addContactShadow(g, Math.max(0.6, size.x * 0.55), Math.max(0.6, size.z * 0.55));
  }

  return g;
}

function batchStaticDirectMeshes(group: THREE.Group): void {
  const candidates = group.children.filter(
    (child): child is THREE.Mesh =>
      child instanceof THREE.Mesh &&
      !child.userData.animRole &&
      !child.userData.isShadowDecal &&
      !Array.isArray(child.material)
  );
  const batches = new Map<string, THREE.Mesh[]>();
  for (const mesh of candidates) {
    if (Array.isArray(mesh.material)) continue;
    const key = `${mesh.material.uuid}:${mesh.castShadow}:${mesh.receiveShadow}`;
    const batch = batches.get(key);
    if (batch) batch.push(mesh);
    else batches.set(key, [mesh]);
  }

  for (const meshes of batches.values()) {
    if (meshes.length < 3) continue;
    const geometries: THREE.BufferGeometry[] = [];
    for (const mesh of meshes) {
      const geometry = mesh.geometry.index ? mesh.geometry.toNonIndexed() : mesh.geometry.clone();
      geometry.applyMatrix4(mesh.matrix);
      if (!geometry.getAttribute('normal')) geometry.computeVertexNormals();
      geometries.push(geometry);
    }
    const merged = mergeGeometries(geometries, false);
    geometries.forEach((geometry) => geometry.dispose());
    if (!merged) continue;
    const first = meshes[0];
    const batched = new THREE.Mesh(merged, first.material);
    batched.castShadow = first.castShadow;
    batched.receiveShadow = first.receiveShadow;
    group.add(batched);
    meshes.forEach((mesh) => {
      group.remove(mesh);
      mesh.geometry.dispose();
    });
  }
}

export function createAssetGroup(spec: CatalogAssetSpec, variantId?: string): THREE.Group {
  const { primary, accent } = resolveColors(spec, variantId);
  let group: THREE.Group;

  if (spec.customBlueprint && spec.customBlueprint.parts.length > 0) {
    group = buildFromCustomBlueprint(spec.customBlueprint.parts);
  } else {
    switch (spec.id) {
      case 'futuristic-office-tower':
        group = buildFuturisticOfficeTower(primary, accent);
        break;
      case 'modular-skyscraper':
        group = buildModularSkyscraper(primary, accent);
        break;
      case 'enterable-office-pavilion':
        group = buildEnterableOfficePavilion(primary, accent);
        break;
      case 'heatsink-skyscraper':
        group = buildHeatsinkSkyscraper(primary, accent);
        break;
      case 'silicon-midrise-block':
        group = buildSiliconMidriseBlock(primary, accent);
        break;
      case 'circuit-skybridge':
        group = buildCircuitSkybridge(primary, accent);
        break;
      case 'circuit-street-lamp':
        group = buildCircuitStreetLamp(primary, accent);
        break;
      case 'modern-two-story-house':
        group = buildModernTwoStoryHouse(primary, accent);
        break;
      case 'ergonomic-office-chair':
        group = buildErgonomicOfficeChair(primary, accent);
        break;
      case 'office-workstation':
        group = buildOfficeWorkstation(primary, accent);
        break;
      case 'holographic-command-station':
        group = buildHolographicCommandStation(primary, accent);
        break;
      case 'detailed-oak-tree':
        group = buildDetailedTree(primary, accent);
        break;
      case 'conifer-cypress-tree':
        group = buildConiferCypressTree(primary, accent);
        break;
      case 'luminous-flower-cluster':
        group = buildFlowerCluster(primary, accent);
        break;
      case 'mountain-terrain-peak':
        group = buildMountainPeak(primary, accent);
        break;
      case 'boulder-outcrop':
        group = buildBoulderOutcrop(primary, accent);
        break;
      case 'emerald-waterfall-plaza':
        group = buildEmeraldWaterfallPlaza(primary, accent);
        break;
      case 'carrier-pdf':
        group = buildDocumentCarrier('pdf', primary, accent);
        break;
      case 'carrier-generic-file':
        group = buildDocumentCarrier('file', primary, accent);
        break;
      case 'carrier-folder':
        group = buildDocumentCarrier('folder', primary, accent);
        break;
      case 'carrier-image':
        group = buildDocumentCarrier('image', primary, accent);
        break;
      case 'carrier-audio':
        group = buildDocumentCarrier('audio', primary, accent);
        break;
      case 'carrier-video':
        group = buildDocumentCarrier('video', primary, accent);
        break;
      case 'carrier-archive':
        group = buildDocumentCarrier('archive', primary, accent);
        break;
      case 'carrier-app':
        group = buildDocumentCarrier('app', primary, accent);
        break;
      case 'data-transport-station':
        group = buildDataTransportStation(primary, accent);
        break;
      case 'leeway-central-cpu':
        group = buildLeewayCentralCpu(primary, accent);
        break;
      case 'memory-dimm-bank':
        group = buildMemoryDimmBank(primary, accent);
        break;
      case 'capacitor-tower':
        group = buildCapacitorTower(primary, accent);
        break;
      case 'circuit-trace-road':
        group = buildCircuitTraceRoad(primary, accent);
        break;
      case 'motherboard-neural-accelerator':
        group = buildMotherboardTechnologyModule(primary, accent, 'neural');
        break;
      case 'motherboard-machine-vision':
        group = buildMotherboardTechnologyModule(primary, accent, 'vision');
        break;
      case 'motherboard-robotics-controller':
        group = buildMotherboardTechnologyModule(primary, accent, 'robotics');
        break;
      case 'motherboard-communications':
        group = buildMotherboardTechnologyModule(primary, accent, 'communications');
        break;
      case 'motherboard-engineering':
        group = buildMotherboardTechnologyModule(primary, accent, 'engineering');
        break;
      case 'motherboard-diagnostics':
        group = buildMotherboardTechnologyModule(primary, accent, 'diagnostics');
        break;
      case 'motherboard-microcontroller-array':
        group = buildStageIiTechnologyModule(primary, accent, 'microcontroller');
        break;
      case 'motherboard-voltage-regulator':
        group = buildStageIiTechnologyModule(primary, accent, 'power');
        break;
      case 'motherboard-network-controller':
        group = buildStageIiTechnologyModule(primary, accent, 'network');
        break;
      case 'motherboard-wireless-chip':
        group = buildStageIiTechnologyModule(primary, accent, 'wireless');
        break;
      case 'motherboard-sensor-controller':
        group = buildStageIiTechnologyModule(primary, accent, 'sensor');
        break;
      case 'motherboard-storage-module':
        group = buildStageIiTechnologyModule(primary, accent, 'storage');
        break;
      case 'motherboard-pcie-interface':
        group = buildStageIiTechnologyModule(primary, accent, 'pcie');
        break;
      case 'motherboard-heatsink-assembly':
        group = buildStageIiTechnologyModule(primary, accent, 'heatsink');
        break;
      case 'dual-integrated-gpu':
        group = buildDualIntegratedGpu(primary, accent);
        break;
      case 'usb-io-backplane':
        group = buildUsbIoBackplane(primary, accent);
        break;
      case 'orbital-sphere-world':
        group = buildOrbitalSphereWorld(primary, accent);
        break;
      case 'mechanical-android-model':
        group = buildMechanicalAndroidModel(primary, accent);
        break;
      case 'civic-street-avenue':
        group = buildCivicStreetAvenue(primary, accent);
        break;
      case 'traffic-signal-post':
        group = buildTrafficSignalPost(primary, accent);
        break;
      case 'dimensional-portal-ring':
        group = buildDimensionalPortalRing(primary, accent);
        break;
      case 'dimensional-gateway-arch':
        group = buildDimensionalGatewayArch(primary, accent);
        break;
      case 'nested-world-entrance':
        group = buildNestedWorldEntrance(primary, accent);
        break;
      case 'celestial-orrery-spire':
        group = buildCelestialOrrery(primary, accent);
        break;
      case 'sovereign-world-dome':
        group = buildSovereignWorldDome(primary, accent);
        break;
      case 'continuum-light-tree':
        group = buildContinuumLightTree(primary, accent);
        break;
      case 'agent-lee-entity':
        group = buildAgentLeeEntity(primary, accent, true);
        break;
      case 'digital-light-being':
        group = buildAgentLeeEntity(primary, accent, false);
        break;
      case 'mechanical-llm-machine':
        group = buildMechanicalLlmMachine(primary, accent);
        break;
      default:
        group = buildFuturisticOfficeTower(primary, accent);
        break;
    }
  }

  group.name = spec.name;
  group.userData.catalogAssetId = spec.id;
  group.userData.catalogCode = spec.catalogCode;
  if (spec.category === 'Electronics') batchStaticDirectMeshes(group);
  return group;
}

const MATERIAL_PRESET_SPECS: Record<
  string,
  { color?: string; metalness?: number; roughness?: number; emissive?: string; emissiveIntensity?: number; opacity?: number; map?: () => THREE.Texture }
> = {
  brushed_gold: { color: '#eab308', metalness: 0.94, roughness: 0.18, map: () => textureLibrary.getBrushedMetal('#d4a13e').map },
  polished_copper: { color: '#c97b3e', metalness: 0.94, roughness: 0.16, map: () => textureLibrary.getBrushedMetal('#b86b35').map },
  dark_graphite: { color: '#1f242d', metalness: 0.62, roughness: 0.42, map: () => textureLibrary.getBrushedMetal('#232934').map },
  circuit_pcb: { color: '#ffffff', metalness: 0.5, roughness: 0.35, map: () => textureLibrary.getMotherboardPcb(2).map },
  circuit_gold: { color: '#ffffff', metalness: 0.55, roughness: 0.32, map: () => textureLibrary.getMotherboardPcb(2).map },
  titanium: { color: '#94a3b8', metalness: 0.9, roughness: 0.22, map: () => textureLibrary.getBrushedMetal('#7c8a9e').map },
  brushed_metal: { color: '#94a3b8', metalness: 0.88, roughness: 0.24, map: () => textureLibrary.getBrushedMetal('#64748b').map },
  architectural_glass: { color: '#d1fae5', metalness: 0.72, roughness: 0.15, map: () => textureLibrary.getArchitecturalGlass('#10b981').map },
  concrete: { color: '#8e96a0', metalness: 0.08, roughness: 0.82, map: () => textureLibrary.getConcreteStucco().map },
  stone: { color: '#78716c', metalness: 0.06, roughness: 0.86, map: () => textureLibrary.getConcreteStucco().map },
  natural_stone: { color: '#78716c', metalness: 0.06, roughness: 0.86, map: () => textureLibrary.getConcreteStucco().map },
  brick: { color: '#b4624c', metalness: 0.04, roughness: 0.88, map: () => textureLibrary.getBrickTexture().map },
  wood: { color: '#a86b42', metalness: 0.05, roughness: 0.64, map: () => textureLibrary.getWoodCladding().map },
  warm_timber: { color: '#a86b42', metalness: 0.05, roughness: 0.64, map: () => textureLibrary.getWoodCladding().map },
  fabric: { color: '#475569', metalness: 0.02, roughness: 0.94 },
  leather: { color: '#6b3a24', metalness: 0.08, roughness: 0.48 },
  soil: { color: '#4a3728', metalness: 0.02, roughness: 0.95, map: () => textureLibrary.getNaturalGround().map },
  grass: { color: '#2d6a4f', metalness: 0.03, roughness: 0.9, map: () => textureLibrary.getNaturalGround().map },
  foliage: { color: '#15803d', metalness: 0.04, roughness: 0.82 },
  water: { color: '#10b981', metalness: 0.22, roughness: 0.1, emissive: '#065f46', emissiveIntensity: 0.45, map: () => textureLibrary.getWaterTexture().map },
  emissive_circuitry: { color: '#10b981', metalness: 0.55, roughness: 0.22, emissive: '#10b981', emissiveIntensity: 1.5, map: () => textureLibrary.getMotherboardPcb(2).map },
  digital_energy: { color: '#34d399', metalness: 0.2, roughness: 0.12, emissive: '#10b981', emissiveIntensity: 1.65, opacity: 0.55 },
};

export function applyMaterialOverride(group: THREE.Group, override: MaterialOverride) {
  const presetSpec =
    override.texturePreset && override.texturePreset !== 'default'
      ? MATERIAL_PRESET_SPECS[override.texturePreset]
      : undefined;
  const overrideMap = presetSpec?.map ? presetSpec.map() : null;

  group.traverse((obj) => {
    if (!(obj instanceof THREE.Mesh) || obj.userData.isShadowDecal) return;
    const materials = Array.isArray(obj.material) ? obj.material : [obj.material];
    for (const mat of materials) {
      if (!(mat instanceof THREE.MeshStandardMaterial)) continue;

      if (mat.userData.origColor === undefined) mat.userData.origColor = mat.color.getHex();
      if (mat.userData.origMetalness === undefined) mat.userData.origMetalness = mat.metalness;
      if (mat.userData.origRoughness === undefined) mat.userData.origRoughness = mat.roughness;
      if (mat.userData.origEmissiveIntensity === undefined) mat.userData.origEmissiveIntensity = mat.emissiveIntensity;
      if (mat.userData.origMap === undefined) mat.userData.origMap = mat.map;

      if (override.tintColor) mat.color.set(override.tintColor);
      else if (presetSpec?.color) mat.color.set(presetSpec.color);
      else mat.color.setHex(mat.userData.origColor);

      if (override.metalness !== null) mat.metalness = override.metalness;
      else if (presetSpec?.metalness !== undefined) mat.metalness = presetSpec.metalness;
      else mat.metalness = mat.userData.origMetalness;

      if (override.roughness !== null) mat.roughness = override.roughness;
      else if (presetSpec?.roughness !== undefined) mat.roughness = presetSpec.roughness;
      else mat.roughness = mat.userData.origRoughness;

      if (override.emissiveIntensity !== null) mat.emissiveIntensity = override.emissiveIntensity;
      else if (presetSpec?.emissiveIntensity !== undefined) {
        if (presetSpec.emissive) mat.emissive.set(presetSpec.emissive);
        mat.emissiveIntensity = presetSpec.emissiveIntensity;
      } else {
        mat.emissiveIntensity = mat.userData.origEmissiveIntensity;
      }

      if (presetSpec?.opacity !== undefined) {
        mat.transparent = true;
        mat.opacity = presetSpec.opacity;
      }

      if (overrideMap) {
        mat.map = overrideMap;
        mat.needsUpdate = true;
      } else {
        mat.map = mat.userData.origMap;
        mat.needsUpdate = true;
      }
    }
  });
}

export function disposeObjectTree(root: THREE.Object3D) {
  root.traverse((obj) => {
    if (obj instanceof THREE.Mesh) {
      obj.geometry?.dispose();
      const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
      mats.forEach((m) => m?.dispose());
    }
  });
}
