export type CatalogCategory =
  | 'Buildings'
  | 'Houses'
  | 'Furniture'
  | 'Vegetation'
  | 'Landscapes'
  | 'Data Carriers'
  | 'Electronics'
  | 'Gateways'
  | 'Light Beings';

export const CATALOG_CATEGORIES: CatalogCategory[] = [
  'Buildings',
  'Houses',
  'Furniture',
  'Vegetation',
  'Landscapes',
  'Data Carriers',
  'Electronics',
  'Gateways',
  'Light Beings',
];

export type AssetStatus = 'Production' | 'Upgraded' | 'Reconstructed' | 'Imported GLB';

export type AnimationPreset = 'static' | 'hover' | 'rotate' | 'pulse' | 'orbit' | 'carrier_glide';

export type InteractionType = 'none' | 'inspect' | 'enter_world' | 'launch_carrier' | 'guide';

export type TransformMode = 'translate' | 'rotate' | 'scale';

export type WorldEnvironmentPreset = 'motherboard_cosmos' | 'employment_campus' | 'celestial_void';

export interface AssetVariant {
  id: string;
  label: string;
  primaryColor: string;
  accentColor: string;
  metalness?: number;
  roughness?: number;
}

export interface CustomBlueprintPart {
  label: string;
  shape: 'box' | 'cylinder' | 'sphere' | 'cone' | 'torus' | 'oct_prism';
  position: [number, number, number];
  rotation: [number, number, number];
  scale: [number, number, number];
  color: string;
  metalness: number;
  roughness: number;
  emissive?: string;
  emissiveIntensity?: number;
  opacity?: number;
  surfaceFinish?:
    | 'metal'
    | 'glass'
    | 'concrete'
    | 'wood'
    | 'circuit'
    | 'fabric'
    | 'foliage'
    | 'stone'
    | 'emissive';
}

export interface CustomAssetBlueprint {
  inferredGeometrySummary: string;
  provider: string;
  parts: CustomBlueprintPart[];
  referenceThumbnailDataUrl?: string;
}

export interface CatalogAssetSpec {
  id: string;
  catalogCode: string;
  name: string;
  category: CatalogCategory;
  status: AssetStatus;
  version: string;
  description: string;
  dimensions: [number, number, number]; // width, height, depth in meters
  defaultAnimation: AnimationPreset;
  defaultInteraction: InteractionType;
  collisionDefault: boolean;
  provenance: string;
  license: string;
  accentHex: string;
  variants: AssetVariant[];
  customBlueprint?: CustomAssetBlueprint;
  importedGlbBase64?: string;
  glbSha256?: string;
}

export type MaterialPresetId =
  | 'default'
  | 'brushed_gold'
  | 'polished_copper'
  | 'dark_graphite'
  | 'circuit_pcb'
  | 'titanium'
  | 'architectural_glass'
  | 'concrete'
  | 'stone'
  | 'brick'
  | 'wood'
  | 'fabric'
  | 'leather'
  | 'soil'
  | 'grass'
  | 'foliage'
  | 'water'
  | 'emissive_circuitry'
  | 'digital_energy'
  | 'brushed_metal'
  | 'circuit_gold'
  | 'natural_stone'
  | 'warm_timber';

export interface MaterialOverride {
  tintColor: string | null;
  metalness: number | null;
  roughness: number | null;
  emissiveIntensity: number | null;
  texturePreset: MaterialPresetId;
}

export interface InteractionConfig {
  type: InteractionType;
  targetWorldId?: string;
  label?: string;
  badgeText?: string;
  accentColor?: string;
}

export interface PlacedObjectRecord {
  instanceId: string;
  catalogAssetId: string;
  assetVersion: string;
  variantId?: string;
  worldId: string;
  parentId: string | null;
  name: string;
  position: [number, number, number];
  rotation: [number, number, number]; // radians
  scale: [number, number, number];
  materialOverride: MaterialOverride;
  collision: boolean;
  interaction: InteractionConfig;
  animation: AnimationPreset;
  visible: boolean;
}

export interface WorldRecord {
  id: string;
  name: string;
  subtitle: string;
  department: string;
  headAgent: string;
  environment: WorldEnvironmentPreset;
  parentWorldId: string | null;
  accentColor?: string;
  badgeText?: string;
  referenceImage?: string;
  secondaryReferenceImage?: string;
  educationalMission?: string;
  productInfo?: string;
  revision: number;
  savedAt: string;
  cameraPosition: [number, number, number];
  cameraTarget: [number, number, number];
  objects: PlacedObjectRecord[];
}

export interface GlbQualificationReport {
  assetName: string;
  fileName: string;
  byteLength: number;
  sha256: string;
  roundTripPassed: boolean;
  meshCount: number;
  triangleCount: number;
  boundingBox: [number, number, number];
  exportedAt: string;
  blobUrl: string;
}

export const DEFAULT_MATERIAL_OVERRIDE: MaterialOverride = {
  tintColor: null,
  metalness: null,
  roughness: null,
  emissiveIntensity: null,
  texturePreset: 'default',
};
