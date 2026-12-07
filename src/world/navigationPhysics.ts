import { WorldBuildingDef, WorldNavigationBounds, WorldTerrainConfig } from '../ecosystem/worldEngine';

export interface ObstacleBox {
  id: string;
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
  walkableInterior?: boolean;
}

function smoothstep(edge0: number, edge1: number, value: number): number {
  const t = Math.max(0, Math.min(1, (value - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

export function terrainHeightAt(x: number, z: number, config: WorldTerrainConfig): number {
  const r = Math.hypot(x, z);
  const a = Math.atan2(z, x);
  const seed = config.elevationSeed * 1.37;

  const terrainBlend = smoothstep(42, 68, r);
  if (terrainBlend === 0) return 0;

  const sx = x + seed * 7;
  const sz = z - seed * 5;
  const amplitude = config.reliefAmplitude;
  const riverZ =
    config.mode === 'canyon'
      ? -56 + Math.sin(sx / 24 + seed) * 13 + Math.cos(sx / 41 - seed) * 8
      : -68 + Math.sin(sx / 31 + seed) * 18 + Math.cos(sx / 53 - seed) * 11;
  const riverCut =
    config.hasWaterChannels && config.mode !== 'atoll'
      ? Math.exp(-Math.pow((z - riverZ) / 5, 2)) *
        terrainBlend *
        Math.min(amplitude * 0.4, 3.5)
      : 0;

  switch (config.mode) {
    case 'terraced': {
      const ridge =
        0.48 +
        0.25 * Math.sin(sx / 21) +
        0.17 * Math.cos(sz / 27) +
        0.1 * Math.sin((sx + sz) / 15 + seed);
      const terrace = Math.floor(Math.max(0, ridge) * amplitude * 0.6) / 0.6;
      return Math.max(0, terrainBlend * terrace - riverCut);
    }
    case 'canyon': {
      const riverZ = -56 + Math.sin(sx / 24 + seed) * 13 + Math.cos(sx / 41 - seed) * 8;
      const cliff = smoothstep(8, 36, Math.abs(z - riverZ));
      const ridge = 0.68 + 0.32 * Math.abs(Math.sin(sx / 18 + sz / 31));
      return Math.max(0, terrainBlend * amplitude * (0.12 + cliff * 0.88) * ridge - riverCut);
    }
    case 'crystalline': {
      const folds =
        0.18 +
        0.82 *
          Math.max(
            Math.abs(Math.sin((sx + sz * 0.42) / 17)),
            Math.abs(Math.cos((sz - sx * 0.35) / 19)),
          );
      return Math.max(0, terrainBlend * amplitude * folds - riverCut);
    }
    case 'basin': {
      const basinRim = Math.exp(-Math.pow((r - 88) / 15, 2));
      const outerRise = smoothstep(54, 104, r);
      return Math.max(
        0,
        terrainBlend * amplitude * (0.12 + outerRise * 0.38 + basinRim * 0.7) - riverCut,
      );
    }
    case 'atoll': {
      const islandRim = Math.exp(-Math.pow((r - 84) / 14, 2));
      const reefBands = 0.5 + 0.5 * Math.sin(r / 12 + seed);
      return terrainBlend * amplitude * (0.08 + islandRim * 0.82 + reefBands * 0.1);
    }
    case 'grid-plaza': {
      const blocks = 0.5 * Math.abs(Math.sin(sx / 19)) + 0.5 * Math.abs(Math.sin(sz / 19));
      const terrace = Math.floor(blocks * amplitude * 0.7) / 0.7;
      return Math.max(0, terrainBlend * terrace - riverCut);
    }
    case 'crater': {
      const craterRim = Math.exp(-Math.pow((r - 86) / 8, 2));
      const craterSlope = smoothstep(64, 112, r) * 0.2;
      const angularRidges = 0.12 * Math.abs(Math.sin(a * 4 + seed));
      return Math.max(
        0,
        terrainBlend * amplitude * (0.1 + craterSlope + craterRim * 0.8 + angularRidges) -
          riverCut,
      );
    }
  }
}

export function buildObstacleBoxes(buildings: WorldBuildingDef[]): ObstacleBox[] {
  return buildings
    .filter((b) => !b.walkableInterior)
    .map((b) => ({
      id: b.id,
      minX: b.x - b.footprintW * 0.5 - 0.85,
      maxX: b.x + b.footprintW * 0.5 + 0.85,
      minZ: b.z - b.footprintD * 0.5 - 0.85,
      maxZ: b.z + b.footprintD * 0.5 + 0.85,
      walkableInterior: b.walkableInterior,
    }));
}

export function resolveObstacleCollision(
  x: number,
  z: number,
  y: number,
  obstacles: ObstacleBox[],
): { x: number; z: number } {
  // If flying high above buildings, skip ground-footprint push-out
  if (y > 16) return { x, z };

  let rx = x;
  let rz = z;
  for (const box of obstacles) {
    if (rx > box.minX && rx < box.maxX && rz > box.minZ && rz < box.maxZ) {
      const dLeft = Math.abs(rx - box.minX);
      const dRight = Math.abs(box.maxX - rx);
      const dTop = Math.abs(rz - box.minZ);
      const dBot = Math.abs(box.maxZ - rz);
      const m = Math.min(dLeft, dRight, dTop, dBot);
      if (m === dLeft) rx = box.minX;
      else if (m === dRight) rx = box.maxX;
      else if (m === dTop) rz = box.minZ;
      else rz = box.maxZ;
    }
  }
  return { x: rx, z: rz };
}

export function clampPositionToWorld(
  x: number,
  y: number,
  z: number,
  bounds: WorldNavigationBounds,
  terrain: WorldTerrainConfig,
): { x: number; y: number; z: number } {
  const dist = Math.hypot(x, z);
  let cx = x;
  let cz = z;
  if (dist > bounds.playableRadius) {
    const ratio = bounds.playableRadius / dist;
    cx *= ratio;
    cz *= ratio;
  }
  const groundY = terrainHeightAt(cx, cz, terrain);
  const minAllowedY = Math.max(bounds.minY, groundY + 1.4);
  const cy = Math.min(bounds.maxY, Math.max(minAllowedY, y));
  return { x: cx, y: cy, z: cz };
}
