/*
LEEWAY HEADER — DO NOT REMOVE
REGION: LEEWAY.ECOSYSTEM.VISUALS
TAG: LEEWAY.ECOSYSTEM.VISUALS.COSMIC_BACKDROP
5WH:
WHAT = Create and animate the ecosystem's galaxy, star, comet, sun, and moon backdrop.
WHY = Establish the shared celestial environment behind the Motherboard and worlds.
WHO = LeeWay Sovereign Ecosystem application under Creator authority.
WHERE = src/voxel/cosmicBackdrop.ts
WHEN = 2026-11-30
HOW = Build image-textured 3D galaxy volumes, depth stars, and animated celestial objects.
LICENSE = No license declaration is present in this repository.
*/

import * as THREE from 'three';

export interface CosmicBackdropHandle {
  group: THREE.Group;
  sunWorldPos: THREE.Vector3;
  moonWorldPos: THREE.Vector3;
  update: (delta: number, elapsed: number, rotateDistantLayers: boolean) => void;
  dispose: () => void;
}

// Negative local-Z rotation appears counterclockwise when viewed from outside each galaxy.
export const GALAXY_SPIN_RATES = [-0.075, -0.09, -0.06, -0.08, -0.07, -0.085, -0.055, -0.065] as const;
export const COSMIC_LAYER_ROTATION_DISTANCE = 58;
export const CELESTIAL_ORBIT_RADIUS = 280;
export const COMET_ORBIT_RADIUS = 390;
export const GALAXY_SHELL_RADIUS = 520;

export function shouldRotateCosmicLayers(cameraDistance: number, inWorld: boolean): boolean {
  return (
    !inWorld &&
    Number.isFinite(cameraDistance) &&
    cameraDistance >= COSMIC_LAYER_ROTATION_DISTANCE
  );
}

export function createGalaxyShellPositions(shellRadius: number): THREE.Vector3[] {
  if (!Number.isFinite(shellRadius) || shellRadius <= 0) {
    throw new RangeError('Galaxy shell radius must be a positive finite number.');
  }

  const count = 8;
  const goldenAngle = Math.PI * (3 - Math.sqrt(5));
  const overviewAlignment = new THREE.Quaternion().setFromEuler(
    new THREE.Euler((-13 * Math.PI) / 180, (41 * Math.PI) / 180, (-11 * Math.PI) / 180),
  );
  return Array.from({ length: count }, (_, index) => {
    const vertical = 1 - (2 * (index + 0.5)) / count;
    const horizontal = Math.sqrt(1 - vertical * vertical);
    const angle = index * goldenAngle + Math.PI / 8;
    return new THREE.Vector3(
      Math.cos(angle) * horizontal * shellRadius,
      vertical * shellRadius,
      Math.sin(angle) * horizontal * shellRadius,
    ).applyQuaternion(overviewAlignment);
  });
}

function createStarSpriteTexture(): THREE.CanvasTexture {
  const size = 64;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
  grad.addColorStop(0.28, 'rgba(255, 255, 255, 0.72)');
  grad.addColorStop(0.65, 'rgba(255, 255, 255, 0.14)');
  grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const ray = ctx.createLinearGradient(0, size / 2, size, size / 2);
  ray.addColorStop(0, 'rgba(255, 255, 255, 0)');
  ray.addColorStop(0.48, 'rgba(255, 255, 255, 0.7)');
  ray.addColorStop(0.52, 'rgba(255, 255, 255, 0.7)');
  ray.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = ray;
  ctx.fillRect(0, size / 2 - 1, size, 2);
  ctx.save();
  ctx.translate(size / 2, size / 2);
  ctx.rotate(Math.PI / 2);
  ctx.translate(-size / 2, -size / 2);
  ctx.fillStyle = ray;
  ctx.fillRect(0, size / 2 - 1, size, 2);
  ctx.restore();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createGalaxyTexture(path: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 768;
  canvas.height = 960;
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;

  const image = new Image();
  image.onload = () => {
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      console.error(`Unable to create a canvas context for galaxy image ${path}`);
      return;
    }

    ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
    const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height);
    for (let i = 0; i < pixels.data.length; i += 4) {
      const luminance =
        pixels.data[i] * 0.2126 + pixels.data[i + 1] * 0.7152 + pixels.data[i + 2] * 0.0722;
      const x = ((i / 4) % canvas.width) / (canvas.width - 1) * 2 - 1;
      const y = Math.floor(i / 4 / canvas.width) / (canvas.height - 1) * 2 - 1;
      const radius = Math.hypot(x, y);
      const edgeT = Math.max(0, Math.min(1, (radius - 0.76) / (1.38 - 0.76)));
      const edgeFade = 1 - edgeT * edgeT * (3 - 2 * edgeT);
      const lightAlpha = Math.max(0, Math.min(1, (luminance - 7) / 38));
      pixels.data[i + 3] = Math.round(pixels.data[i + 3] * lightAlpha * edgeFade);
    }
    ctx.putImageData(pixels, 0, 0);
    texture.needsUpdate = true;
  };
  image.onerror = (error) => console.error(`Failed to load galaxy image ${path}`, error);
  image.src = path;

  return texture;
}

function createGalaxyDepthStars(
  size: readonly [number, number],
  thickness: number,
  seed: number,
  paletteColors: readonly number[],
  petalCount: number,
  spriteTexture: THREE.Texture,
): THREE.Points<THREE.BufferGeometry, THREE.PointsMaterial> {
  const starCount = 1200;
  const positions = new Float32Array(starCount * 3);
  const starColors = new Float32Array(starCount * 3);
  const white = new THREE.Color(0xffffff);
  const palette = paletteColors.map((color) => new THREE.Color(color));
  let state = 1103 + seed * 947;
  const rand = () => {
    state = (state * 16807) % 2147483647;
    return (state - 1) / 2147483646;
  };

  for (let i = 0; i < starCount; i++) {
    const arm = i % petalCount;
    const t = rand();
    const angle = (arm / petalCount) * Math.PI * 2 + t * Math.PI * 2.4 + (rand() - 0.5) * 0.18;
    const petal = 0.78 + 0.22 * Math.cos(petalCount * (angle - (arm / petalCount) * Math.PI * 2));
    const radius = (0.04 + t * 0.48) * size[0] * petal;
    positions[i * 3] = Math.cos(angle) * radius;
    positions[i * 3 + 1] = Math.sin(angle) * radius * (size[1] / size[0]);
    positions[i * 3 + 2] =
      (rand() - 0.5) * thickness * (0.18 + (1 - t) * 0.6);

    const starColor = palette[Math.floor(rand() * palette.length)]
      .clone()
      .lerp(white, 0.15 + rand() * 0.55);
    starColors[i * 3] = starColor.r;
    starColors[i * 3 + 1] = starColor.g;
    starColors[i * 3 + 2] = starColor.b;
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute('color', new THREE.BufferAttribute(starColors, 3));
  const material = new THREE.PointsMaterial({
    map: spriteTexture,
    size: 1.2,
    vertexColors: true,
    transparent: true,
    opacity: 0.84,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    sizeAttenuation: true,
    toneMapped: false,
  });
  return new THREE.Points(geometry, material);
}

function createDeepStarField(
  spriteTexture: THREE.Texture,
): THREE.Points<THREE.BufferGeometry, THREE.PointsMaterial> {
  const starCount = 4200;
  const positions = new Float32Array(starCount * 3);
  const colors = new Float32Array(starCount * 3);
  const palette = [0x64748b, 0x93c5fd, 0xfef3c7, 0xc4b5fd].map((color) => new THREE.Color(color));
  let state = 76543;
  const rand = () => {
    state = (state * 16807) % 2147483647;
    return (state - 1) / 2147483646;
  };

  for (let i = 0; i < starCount; i++) {
    const radius = 260 + rand() * 70;
    const vertical = rand() * 2 - 1;
    const horizontal = Math.sqrt(1 - vertical * vertical);
    const angle = rand() * Math.PI * 2;
    positions[i * 3] = Math.cos(angle) * horizontal * radius;
    positions[i * 3 + 1] = vertical * radius;
    positions[i * 3 + 2] = Math.sin(angle) * horizontal * radius;

    const color = palette[Math.floor(rand() * palette.length)].clone().multiplyScalar(0.45 + rand() * 0.55);
    colors[i * 3] = color.r;
    colors[i * 3 + 1] = color.g;
    colors[i * 3 + 2] = color.b;
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  const material = new THREE.PointsMaterial({
    map: spriteTexture,
    size: 2,
    sizeAttenuation: false,
    vertexColors: true,
    transparent: true,
    opacity: 0.58,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    toneMapped: false,
    fog: false,
  });
  return new THREE.Points(geometry, material);
}

function createSunTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createRadialGradient(size / 2, size / 2, 10, size / 2, size / 2, size * 0.52);
  grad.addColorStop(0, '#fffbeb');
  grad.addColorStop(0.45, '#fde047');
  grad.addColorStop(0.85, '#f59e0b');
  grad.addColorStop(1, '#ea580c');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  // Subtle solar plasma granulation cells
  let s = 1091;
  const rand = () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
  for (let i = 0; i < 160; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const r = 4 + rand() * 14;
    ctx.fillStyle = rand() > 0.45 ? 'rgba(255, 251, 235, 0.16)' : 'rgba(217, 119, 6, 0.18)';
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createMoonTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#cbd5e1';
  ctx.fillRect(0, 0, size, size);

  // Maria (dark basalt plains)
  const maria = [
    [90, 95, 42, 'rgba(71, 85, 105, 0.48)'],
    [155, 125, 36, 'rgba(71, 85, 105, 0.44)'],
    [118, 165, 30, 'rgba(51, 65, 85, 0.36)'],
    [68, 152, 24, 'rgba(71, 85, 105, 0.32)'],
  ] as const;
  for (const [mx, my, mr, col] of maria) {
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.arc(mx, my, mr, 0, Math.PI * 2);
    ctx.fill();
  }

  // Craters with sunlit rims
  let s = 3371;
  const rand = () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
  for (let i = 0; i < 55; i++) {
    const cx = rand() * size;
    const cy = rand() * size;
    const cr = 3 + rand() * 12;
    ctx.fillStyle = 'rgba(51, 65, 85, 0.34)';
    ctx.beginPath();
    ctx.arc(cx, cy, cr, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = 'rgba(241, 245, 249, 0.45)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(cx, cy, cr, -Math.PI * 0.85, Math.PI * 0.15);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createCosmicBackdrop(): CosmicBackdropHandle {
  const group = new THREE.Group();
  const spriteTex = createStarSpriteTexture();
  const sunTex = createSunTexture();
  const moonTex = createMoonTexture();
  const textures: THREE.Texture[] = [spriteTex, sunTex, moonTex];
  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];

  // Independently twinkling stars are distributed through the space between the board and galaxies.
  const starTemps = [
    0xbfdbfe,
    0xf8fafc,
    0xfef08a,
    0xfdba74,
    0x67e8f9,
  ];

  let seed = 4242;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  const sparkles: Array<{
    sprite: THREE.Sprite;
    material: THREE.SpriteMaterial;
    baseSize: number;
    phase: number;
    speed: number;
  }> = [];
  const addSparkle = (
    parent: THREE.Object3D,
    position: THREE.Vector3,
    color: number,
    size: number,
  ) => {
    const material = new THREE.SpriteMaterial({
      map: spriteTex,
      color,
      transparent: true,
      opacity: 0.8,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const sprite = new THREE.Sprite(material);
    sprite.position.copy(position);
    sprite.scale.setScalar(size);
    parent.add(sprite);
    sparkles.push({ sprite, material, baseSize: size, phase: rand() * Math.PI * 2, speed: 0.8 + rand() * 1.4 });
    materials.push(material);
  };

  for (let i = 0; i < 52; i++) {
    const angle = rand() * Math.PI * 2;
    const vertical = rand() * 2 - 1;
    const horizontal = Math.sqrt(1 - vertical * vertical);
    const radius = 300 + rand() * 60;
    const position = new THREE.Vector3(
      Math.cos(angle) * horizontal * radius,
      vertical * radius,
      Math.sin(angle) * horizontal * radius,
    );
    addSparkle(group, position, starTemps[Math.floor(rand() * starTemps.length)], 1.5 + rand() * 2);
  }

  const deepStarField = createDeepStarField(spriteTex);
  group.add(deepStarField);
  geometries.push(deepStarField.geometry);
  materials.push(deepStarField.material);

  const clusterCenters = [
    new THREE.Vector3(1, 0.4, 0.6),
    new THREE.Vector3(-0.7, 0.65, 0.3),
    new THREE.Vector3(0.25, -0.8, -0.55),
    new THREE.Vector3(-0.45, -0.3, -0.85),
  ].map((direction) => direction.normalize().multiplyScalar(330));
  const clusterStarCount = clusterCenters.length * 180;
  const clusterPositions = new Float32Array(clusterStarCount * 3);
  const clusterColors = new Float32Array(clusterStarCount * 3);
  const clusterPalette = [0x93c5fd, 0xfef3c7, 0xc4b5fd, 0x67e8f9].map(
    (color) => new THREE.Color(color),
  );
  let clusterStarIndex = 0;
  for (const center of clusterCenters) {
    for (let star = 0; star < 180; star++, clusterStarIndex++) {
      clusterPositions[clusterStarIndex * 3] = center.x + (rand() - 0.5) * 28;
      clusterPositions[clusterStarIndex * 3 + 1] = center.y + (rand() - 0.5) * 28;
      clusterPositions[clusterStarIndex * 3 + 2] = center.z + (rand() - 0.5) * 28;
      const color = clusterPalette[Math.floor(rand() * clusterPalette.length)]
        .clone()
        .multiplyScalar(0.65 + rand() * 0.35);
      clusterColors[clusterStarIndex * 3] = color.r;
      clusterColors[clusterStarIndex * 3 + 1] = color.g;
      clusterColors[clusterStarIndex * 3 + 2] = color.b;
    }

    for (let star = 0; star < 8; star++) {
      addSparkle(
        group,
        center.clone().add(
          new THREE.Vector3((rand() - 0.5) * 26, (rand() - 0.5) * 26, (rand() - 0.5) * 26),
        ),
        starTemps[Math.floor(rand() * starTemps.length)],
        1.4 + rand() * 1.8,
      );
    }
  }
  const clusterGeometry = new THREE.BufferGeometry();
  clusterGeometry.setAttribute('position', new THREE.BufferAttribute(clusterPositions, 3));
  clusterGeometry.setAttribute('color', new THREE.BufferAttribute(clusterColors, 3));
  const clusterMaterial = new THREE.PointsMaterial({
    map: spriteTex,
    size: 2.7,
    sizeAttenuation: false,
    vertexColors: true,
    transparent: true,
    opacity: 0.86,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    toneMapped: false,
    fog: false,
  });
  group.add(new THREE.Points(clusterGeometry, clusterMaterial));
  geometries.push(clusterGeometry);
  materials.push(clusterMaterial);

  // Spiral galaxies are evenly distributed over a spherical shell around the motherboard.
  const galaxySpecs = [
    {
      image: './assets/galaxies/galaxy-01.png',
      size: [50, 58] as const,
      thickness: 2,
      petals: 3,
      palette: [0xff4ce0, 0x4ab6ff, 0xd78fff],
      rotation: -0.35,
      sparkleColor: 0xffc7fa,
    },
    {
      image: './assets/galaxies/galaxy-02.png',
      size: [48, 57] as const,
      thickness: 1.9,
      petals: 4,
      palette: [0x55e6d4, 0x9867ff, 0xffdb79],
      rotation: 0.6,
      sparkleColor: 0x9fe8ff,
    },
    {
      image: './assets/galaxies/galaxy-03.png',
      size: [52, 60] as const,
      thickness: 2,
      petals: 6,
      palette: [0x428cff, 0xe646ff, 0x7ceeff],
      rotation: -0.6,
      sparkleColor: 0xf0a7ff,
    },
    {
      image: './assets/galaxies/galaxy-04.png',
      size: [49, 58] as const,
      thickness: 2.1,
      petals: 8,
      palette: [0xff6fae, 0x8c79ff, 0xffdc77],
      rotation: 0.25,
      sparkleColor: 0xffdc9e,
    },
    {
      image: './assets/galaxies/galaxy-05.png',
      size: [51, 60] as const,
      thickness: 2,
      petals: 4,
      palette: [0xffaa4c, 0x58a8ff, 0xffd66e],
      rotation: 0.75,
      sparkleColor: 0xf7b7ff,
    },
    {
      image: './assets/galaxies/galaxy-06.png',
      size: [49, 58] as const,
      thickness: 2,
      petals: 6,
      palette: [0x42ebbf, 0x9b69f5, 0xa9d7ff],
      rotation: -0.45,
      sparkleColor: 0x9ef0c2,
    },
    {
      image: './assets/galaxies/galaxy-07.png',
      size: [53, 61] as const,
      thickness: 2.1,
      petals: 3,
      palette: [0xff6c5a, 0xf6b95e, 0x8f6cff],
      rotation: -0.3,
      sparkleColor: 0xfda4af,
    },
    {
      image: './assets/galaxies/galaxy-08.png',
      size: [50, 59] as const,
      thickness: 2.1,
      petals: 8,
      palette: [0x55e9e9, 0x8d6cff, 0xdffcff],
      rotation: 0.8,
      sparkleColor: 0xb9a7ff,
    },
  ];

  const galaxies: Array<{
    group: THREE.Group;
    speed: number;
    position: THREE.Vector3;
  }> = [];
  const galaxyShellRadius = GALAXY_SHELL_RADIUS;
  const galaxyShellPositions = createGalaxyShellPositions(galaxyShellRadius);
  for (const [index, spec] of galaxySpecs.entries()) {
    const texture = createGalaxyTexture(spec.image);
    textures.push(texture);

    const position = galaxyShellPositions[index];
    const g = new THREE.Group();
    g.position.copy(position);
    g.lookAt(0, 0, 0);
    g.rotateZ(spec.rotation);
    const material = new THREE.SpriteMaterial({
      map: texture,
      transparent: true,
      opacity: 0.9,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      toneMapped: false,
      fog: false,
    });
    const imagePlane = new THREE.Sprite(material);
    imagePlane.scale.set(spec.size[0], spec.size[1], 1);
    g.add(imagePlane);

    const depthStars = createGalaxyDepthStars(
      spec.size,
      spec.thickness,
      galaxies.length + 1,
      spec.palette,
      spec.petals,
      spriteTex,
    );
    g.add(depthStars);
    geometries.push(depthStars.geometry);
    materials.push(material, depthStars.material);
    group.add(g);
    galaxies.push({
      group: g,
      speed: GALAXY_SPIN_RATES[index],
      position,
    });

    for (let i = 0; i < 24; i++) {
      const arm = i % spec.petals;
      const t = 0.12 + rand() * 0.78;
      const angle =
        (arm / spec.petals) * Math.PI * 2 + t * Math.PI * 2.4 + (rand() - 0.5) * 0.14;
      const radius = t * spec.size[0] * 0.48;
      addSparkle(
        g,
        new THREE.Vector3(
          Math.cos(angle) * radius,
          Math.sin(angle) * radius * (spec.size[1] / spec.size[0]),
          (rand() - 0.5) * spec.thickness * 0.5,
        ),
        spec.sparkleColor,
        1.0 + rand() * 1.8,
      );
    }
    addSparkle(g, new THREE.Vector3(0, 0, 0), spec.palette[0], 4.5);

    for (let arm = 0; arm < spec.petals; arm++) {
      const points: THREE.Vector3[] = [];
      for (let step = 0; step <= 48; step++) {
        const t = step / 48;
        const angle =
          (arm / spec.petals) * Math.PI * 2 +
          t * Math.PI * 2.4 +
          Math.sin(t * Math.PI) * (Math.PI / spec.petals);
        const petalRadius = (0.08 + t * 0.44) * spec.size[0];
        points.push(
          new THREE.Vector3(
            Math.cos(angle) * petalRadius,
            Math.sin(angle) * petalRadius * (spec.size[1] / spec.size[0]),
            0,
          ),
        );
      }
      const armGeometry = new THREE.BufferGeometry().setFromPoints(points);
      const armMaterial = new THREE.LineBasicMaterial({
        color: spec.palette[arm % spec.palette.length],
        transparent: true,
        opacity: 0.3,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        toneMapped: false,
      });
      g.add(new THREE.Line(armGeometry, armMaterial));
      geometries.push(armGeometry);
      materials.push(armMaterial);
    }
  }

  // Slow rocky comets travel between distant galaxies with a trail of moon dust.
  const cometPaths = [
    [0, 2, 4, 6],
    [1, 3, 5, 7],
    [0, 3, 6, 1],
  ].map((route) => {
    const points = [...route, route[0]].map((index) =>
      galaxies[index].position.clone().setLength(COMET_ORBIT_RADIUS),
    );
    return new THREE.CatmullRomCurve3(points, true, 'centripetal');
  });
  const comets = cometPaths.map((curve, cometIndex) => {
    const cometGroup = new THREE.Group();
    const rockGeo = new THREE.IcosahedronGeometry(1.7 + cometIndex * 0.25, 1);
    const rockPositions = rockGeo.getAttribute('position');
    let rockSeed = 8301 + cometIndex * 271;
    for (let i = 0; i < rockPositions.count; i++) {
      rockSeed = (rockSeed * 16807) % 2147483647;
      const roughness = 0.78 + (rockSeed - 1) / 2147483646 * 0.42;
      rockPositions.setXYZ(
        i,
        rockPositions.getX(i) * roughness,
        rockPositions.getY(i) * roughness,
        rockPositions.getZ(i) * roughness,
      );
    }
    rockGeo.computeVertexNormals();
    const rockMat = new THREE.MeshStandardMaterial({
      color: cometIndex % 2 === 0 ? 0x8b8178 : 0x6b7280,
      roughness: 0.95,
      metalness: 0.08,
    });
    const rock = new THREE.Mesh(rockGeo, rockMat);
    cometGroup.add(rock);

    const dustCount = 64;
    const dustPositions = new Float32Array(dustCount * 3);
    const dustSpeeds = new Float32Array(dustCount);
    for (let i = 0; i < dustCount; i++) {
      dustPositions[i * 3] = (rand() - 0.5) * 1.4;
      dustPositions[i * 3 + 1] = (rand() - 0.5) * 1.4;
      dustPositions[i * 3 + 2] = -rand() * 8;
      dustSpeeds[i] = 0.8 + rand() * 1.8;
    }
    const dustGeo = new THREE.BufferGeometry();
    dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPositions, 3));
    const dustMat = new THREE.PointsMaterial({
      color: cometIndex % 2 === 0 ? 0xfde68a : 0xcbd5e1,
      size: 0.62,
      transparent: true,
      opacity: 0.62,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    cometGroup.add(new THREE.Points(dustGeo, dustMat));
    group.add(cometGroup);
    geometries.push(rockGeo, dustGeo);
    materials.push(rockMat, dustMat);
    return {
      curve,
      group: cometGroup,
      rock,
      dustPositions,
      dustSpeeds,
      dustAttribute: dustGeo.getAttribute('position') as THREE.BufferAttribute,
      speed: 0.00042 + cometIndex * 0.0001,
      phase: cometIndex / cometPaths.length,
    };
  });

  // 3. Radiant Celestial Sun (Photosphere + Dual Atmospheric Corona Shells + Solar Halo Sprite)
  const celestialOrbitRadius = CELESTIAL_ORBIT_RADIUS;
  const celestialAltitude = 160;
  const celestialHorizontalRadius = Math.sqrt(celestialOrbitRadius ** 2 - celestialAltitude ** 2);
  const celestialStartAngle = -Math.PI / 2;
  const initialCelestialHeight = celestialAltitude + Math.sin(celestialStartAngle * 0.6) * 5;
  const sunGroup = new THREE.Group();
  const sunWorldPos = new THREE.Vector3(
    Math.cos(celestialStartAngle) * celestialHorizontalRadius,
    initialCelestialHeight,
    Math.sin(celestialStartAngle) * celestialHorizontalRadius,
  );
  sunGroup.position.copy(sunWorldPos);

  const sunCoreGeo = new THREE.SphereGeometry(12, 36, 28);
  const sunCoreMat = new THREE.MeshBasicMaterial({ map: sunTex, fog: false });
  const sunCore = new THREE.Mesh(sunCoreGeo, sunCoreMat);
  sunGroup.add(sunCore);

  const sunCoronaGeo = new THREE.SphereGeometry(14.5, 28, 22);
  const sunCoronaMat = new THREE.MeshBasicMaterial({
    color: 0xf59e0b,
    transparent: true,
    opacity: 0.28,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    fog: false,
  });
  const sunCorona = new THREE.Mesh(sunCoronaGeo, sunCoronaMat);
  sunGroup.add(sunCorona);

  const sunSpriteMat = new THREE.SpriteMaterial({
    map: spriteTex,
    color: 0xfde047,
    transparent: true,
    opacity: 0.65,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    fog: false,
  });
  const sunHalo = new THREE.Sprite(sunSpriteMat);
  sunHalo.scale.set(48, 48, 1);
  sunGroup.add(sunHalo);

  group.add(sunGroup);
  geometries.push(sunCoreGeo, sunCoronaGeo);
  materials.push(sunCoreMat, sunCoronaMat, sunSpriteMat);

  // 4. Cratered Silver-Blue Moon (Lunar Sphere + Atmospheric Silver Rim Glow)
  const moonGroup = new THREE.Group();
  const moonWorldPos = new THREE.Vector3(-sunWorldPos.x, initialCelestialHeight, -sunWorldPos.z);
  moonGroup.position.copy(moonWorldPos);

  const moonGeo = new THREE.SphereGeometry(7.5, 36, 28);
  const moonMat = new THREE.MeshStandardMaterial({
    map: moonTex,
    roughness: 0.85,
    metalness: 0.05,
    emissive: 0x93c5fd,
    emissiveMap: moonTex,
    emissiveIntensity: 0.9,
    fog: false,
  });
  const moonMesh = new THREE.Mesh(moonGeo, moonMat);
  moonGroup.add(moonMesh);

  const moonGlowMat = new THREE.SpriteMaterial({
    map: spriteTex,
    color: 0xbae6fd,
    transparent: true,
    opacity: 0.7,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    fog: false,
  });
  const moonGlow = new THREE.Sprite(moonGlowMat);
  moonGlow.scale.set(36, 36, 1);
  moonGroup.add(moonGlow);

  group.add(moonGroup);
  geometries.push(moonGeo);
  materials.push(moonMat, moonGlowMat);

  return {
    group,
    sunWorldPos,
    moonWorldPos,
    update(delta: number, elapsed: number, rotateDistantLayers: boolean) {
      if (rotateDistantLayers) {
        for (const galaxy of galaxies) {
          galaxy.group.rotation.z += delta * galaxy.speed;
        }
      }

      for (const sparkle of sparkles) {
        const pulse = (Math.sin(elapsed * sparkle.speed + sparkle.phase) + 1) / 2;
        sparkle.sprite.scale.setScalar(sparkle.baseSize * (0.65 + pulse * 0.7));
        sparkle.material.opacity = 0.35 + pulse * 0.6;
      }
      if (rotateDistantLayers) {
        for (const comet of comets) {
          const t = (elapsed * comet.speed + comet.phase) % 1;
          const position = comet.curve.getPointAt(t);
          const tangent = comet.curve.getTangentAt(t);
          comet.group.position.copy(position);
          comet.group.lookAt(position.clone().add(tangent));
          comet.rock.rotation.x += delta * 0.12;
          comet.rock.rotation.y += delta * 0.18;
          for (let i = 0; i < comet.dustSpeeds.length; i++) {
            const index = i * 3 + 2;
            comet.dustPositions[index] -= delta * comet.dustSpeeds[i];
            if (comet.dustPositions[index] < -8) {
              comet.dustPositions[index] = 0;
              comet.dustPositions[i * 3] = (rand() - 0.5) * 1.4;
              comet.dustPositions[i * 3 + 1] = (rand() - 0.5) * 1.4;
            }
          }
          comet.dustAttribute.needsUpdate = true;
        }

        const sunAngle = celestialStartAngle + elapsed * 0.012;
        const celestialHeight = celestialAltitude + Math.sin(sunAngle * 0.6) * 5;
        sunWorldPos.set(
          Math.cos(sunAngle) * celestialHorizontalRadius,
          celestialHeight,
          Math.sin(sunAngle) * celestialHorizontalRadius,
        );
        sunGroup.position.copy(sunWorldPos);
        sunCore.rotation.y += delta * 0.04;
        const haloScale = 27 + Math.sin(elapsed * 1.4) * 1.8;
        sunHalo.scale.set(haloScale, haloScale, 1);

        const moonAngle = sunAngle + Math.PI;
        moonWorldPos.set(
          Math.cos(moonAngle) * celestialHorizontalRadius,
          celestialHeight,
          Math.sin(moonAngle) * celestialHorizontalRadius,
        );
        moonGroup.position.copy(moonWorldPos);
        moonMesh.rotation.y += delta * 0.025;
      }
    },
    dispose() {
      for (const t of textures) t.dispose();
      for (const g of geometries) g.dispose();
      for (const m of materials) m.dispose();
    },
  };
}
