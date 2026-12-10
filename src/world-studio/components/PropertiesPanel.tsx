import React from 'react';
import {
  CheckCircle2,
  ChevronRight,
  Copy,
  Download,
  Eye,
  EyeOff,
  FileBox,
  Focus,
  FolderPlus,
  Layers,
  Loader2,
  RotateCcw,
  Save,
  Trash2,
} from 'lucide-react';
import * as THREE from 'three';
import {
  AnimationPreset,
  CatalogAssetSpec,
  DEFAULT_MATERIAL_OVERRIDE,
  GlbQualificationReport,
  InteractionType,
  MaterialOverride,
  PlacedObjectRecord,
  WorldRecord,
} from '../engine/types';

interface PropertiesPanelProps {
  isOpen: boolean;
  onClose: () => void;
  world: WorldRecord;
  allWorlds: WorldRecord[];
  selectedObject: PlacedObjectRecord | null;
  selectedSpec: CatalogAssetSpec | null;
  isDirty: boolean;
  isExportingGlb: boolean;
  glbReport: GlbQualificationReport | null;
  onUpdateObject: (instanceId: string, patch: Partial<PlacedObjectRecord>) => void;
  onDuplicateObject: (instanceId: string) => void;
  onDeleteObject: (instanceId: string) => void;
  onFocusSelected: () => void;
  onExportGlb: () => void;
  onSaveWorld: () => void;
  onReopenSavedWorld: () => void;
  onExportWorldJson: () => void;
  onResetWorldToCanonical: () => void;
  onOpenNewWorldModal: (nested: boolean) => void;
  onSwitchWorld: (worldId: string) => void;
}

const ANIMATION_OPTIONS: { value: AnimationPreset; label: string }[] = [
  { value: 'static', label: 'Static' },
  { value: 'hover', label: 'Gentle Hover' },
  { value: 'rotate', label: 'Continuous Rotate' },
  { value: 'pulse', label: 'Luminous Pulse' },
  { value: 'orbit', label: 'Orbital Motion' },
  { value: 'carrier_glide', label: 'Carrier Transit Glide' },
];

const TEXTURE_PRESETS: { value: MaterialOverride['texturePreset']; label: string }[] = [
  { value: 'default', label: 'Asset Native PBR' },
  { value: 'brushed_gold', label: 'Brushed Sovereign Gold' },
  { value: 'polished_copper', label: 'Polished Copper' },
  { value: 'dark_graphite', label: 'Dark Anodized Graphite' },
  { value: 'titanium', label: 'Brushed Titanium' },
  { value: 'circuit_pcb', label: 'Emerald-Gold Circuit PCB' },
  { value: 'architectural_glass', label: 'Curtain-Wall Architectural Glass' },
  { value: 'concrete', label: 'Architectural Concrete' },
  { value: 'stone', label: 'Limestone & Stone Masonry' },
  { value: 'brick', label: 'Architectural Brick' },
  { value: 'wood', label: 'Warm Timber & Walnut Wood' },
  { value: 'fabric', label: 'Woven Acoustic Fabric' },
  { value: 'leather', label: 'Cognac Executive Leather' },
  { value: 'soil', label: 'Natural Earth Soil' },
  { value: 'grass', label: 'Botanical Courtyard Grass' },
  { value: 'foliage', label: 'Organic Canopy Foliage' },
  { value: 'water', label: 'Luminous Turquoise Water' },
  { value: 'emissive_circuitry', label: 'Emissive Emerald Circuitry' },
  { value: 'digital_energy', label: 'Digital Light Energy' },
];

export const PropertiesPanel: React.FC<PropertiesPanelProps> = ({
  isOpen,
  onClose,
  world,
  allWorlds,
  selectedObject,
  selectedSpec,
  isDirty,
  isExportingGlb,
  glbReport,
  onUpdateObject,
  onDuplicateObject,
  onDeleteObject,
  onFocusSelected,
  onExportGlb,
  onSaveWorld,
  onReopenSavedWorld,
  onExportWorldJson,
  onResetWorldToCanonical,
  onOpenNewWorldModal,
  onSwitchWorld,
}) => {
  if (!isOpen) return null;

  const updateVector = (
    field: 'position' | 'rotation' | 'scale',
    index: 0 | 1 | 2,
    rawVal: string,
    isDegrees = false
  ) => {
    if (!selectedObject) return;
    const parsed = parseFloat(rawVal);
    if (Number.isNaN(parsed)) return;
    const next: [number, number, number] = [...selectedObject[field]];
    next[index] = isDegrees
      ? THREE.MathUtils.degToRad(parsed)
      : field === 'scale'
        ? Math.max(0.1, Math.min(20, parsed))
        : parsed;
    onUpdateObject(selectedObject.instanceId, { [field]: next });
  };

  const updateMaterial = (patch: Partial<MaterialOverride>) => {
    if (!selectedObject) return;
    onUpdateObject(selectedObject.instanceId, {
      materialOverride: {
        ...selectedObject.materialOverride,
        ...patch,
      },
    });
  };

  const computedDims: [string, string, string] | null =
    selectedObject && selectedSpec
      ? [
          (selectedSpec.dimensions[0] * selectedObject.scale[0]).toFixed(2),
          (selectedSpec.dimensions[1] * selectedObject.scale[1]).toFixed(2),
          (selectedSpec.dimensions[2] * selectedObject.scale[2]).toFixed(2),
        ]
      : null;

  return (
    <aside
      aria-label="Object Properties"
      className="pointer-events-auto flex flex-col w-[316px] max-w-[85vw] h-full studio-panel border-l text-slate-100 select-none"
    >
      {/* Panel Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-slate-700/35 shrink-0">
        <div>
          <h2 className="font-display text-sm font-semibold tracking-tight text-white">
            {selectedObject ? 'Object Properties' : 'World Inspector'}
          </h2>
          <p className="text-[11px] text-slate-400 font-mono-data">
            {selectedObject && selectedSpec
              ? `${selectedSpec.catalogCode} · v${selectedObject.assetVersion}`
              : `${world.name} · Rev ${world.revision}`}
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          title="Collapse Properties Panel"
          className="p-1.5 rounded-md text-slate-400 hover:text-white hover:bg-slate-800/70 transition-colors"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>

      {/* Scrollable Body */}
      <div className="flex-1 overflow-y-auto studio-scroll px-4 py-3 space-y-4">
        {selectedObject && selectedSpec ? (
          <>
            {/* Name & Quick Actions */}
            <div className="space-y-2">
              <label className="block text-[11px] font-medium text-slate-400">
                Instance Name
              </label>
              <input
                type="text"
                value={selectedObject.name}
                onChange={(e) =>
                  onUpdateObject(selectedObject.instanceId, { name: e.target.value })
                }
                className="w-full px-2.5 py-1.5 rounded-md text-xs bg-slate-900/80 border border-slate-700/50 text-white focus:outline-none focus:border-amber-500/60"
              />
              <div className="flex items-center justify-between text-[10px] text-slate-400 font-mono-data">
                <span>ID: {selectedObject.instanceId}</span>
                <span>{selectedSpec.category}</span>
              </div>

              <div className="grid grid-cols-4 gap-1.5 pt-1">
                <button
                  type="button"
                  onClick={onFocusSelected}
                  title="Focus Camera on Object"
                  className="flex flex-col items-center gap-0.5 py-1.5 rounded studio-surface border text-[10px] text-slate-200 hover:text-white hover:border-slate-500/60"
                >
                  <Focus className="w-3.5 h-3.5" />
                  <span>Focus</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onUpdateObject(selectedObject.instanceId, { visible: !selectedObject.visible })
                  }
                  title="Toggle Visibility"
                  className="flex flex-col items-center gap-0.5 py-1.5 rounded studio-surface border text-[10px] text-slate-200 hover:text-white hover:border-slate-500/60"
                >
                  {selectedObject.visible ? (
                    <Eye className="w-3.5 h-3.5" />
                  ) : (
                    <EyeOff className="w-3.5 h-3.5 text-amber-400" />
                  )}
                  <span>{selectedObject.visible ? 'Visible' : 'Hidden'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => onDuplicateObject(selectedObject.instanceId)}
                  title="Duplicate Object"
                  className="flex flex-col items-center gap-0.5 py-1.5 rounded studio-surface border text-[10px] text-slate-200 hover:text-white hover:border-slate-500/60"
                >
                  <Copy className="w-3.5 h-3.5" />
                  <span>Duplicate</span>
                </button>
                <button
                  type="button"
                  onClick={() => onDeleteObject(selectedObject.instanceId)}
                  title="Remove Object"
                  className="flex flex-col items-center gap-0.5 py-1.5 rounded bg-red-500/10 border border-red-500/30 text-[10px] text-red-300 hover:bg-red-500/20"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Remove</span>
                </button>
              </div>
            </div>

            {/* Transform Section */}
            <div className="pt-3 border-t border-slate-700/35 space-y-2.5">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-semibold text-slate-200">Transform & Dimensions</h3>
                {computedDims && (
                  <span className="text-[10px] text-slate-400 font-mono-data">
                    {computedDims[0]} × {computedDims[1]} × {computedDims[2]} m
                  </span>
                )}
              </div>

              {/* Position */}
              <div>
                <div className="text-[11px] text-slate-400 mb-1">Position (m)</div>
                <div className="grid grid-cols-3 gap-1.5">
                  {(['X', 'Y', 'Z'] as const).map((axis, idx) => (
                    <label key={`pos-${axis}`} className="flex items-center gap-1 bg-slate-900/80 border border-slate-700/50 rounded px-2 py-1">
                      <span className="text-[10px] font-mono-data text-slate-400">{axis}</span>
                      <input
                        type="number"
                        step="0.25"
                        value={Number(selectedObject.position[idx as 0 | 1 | 2].toFixed(2))}
                        onChange={(e) => updateVector('position', idx as 0 | 1 | 2, e.target.value)}
                        className="w-full bg-transparent text-xs font-mono-data text-white focus:outline-none"
                      />
                    </label>
                  ))}
                </div>
              </div>

              {/* Rotation (deg) */}
              <div>
                <div className="text-[11px] text-slate-400 mb-1">Rotation (°)</div>
                <div className="grid grid-cols-3 gap-1.5">
                  {(['X', 'Y', 'Z'] as const).map((axis, idx) => (
                    <label key={`rot-${axis}`} className="flex items-center gap-1 bg-slate-900/80 border border-slate-700/50 rounded px-2 py-1">
                      <span className="text-[10px] font-mono-data text-slate-400">{axis}</span>
                      <input
                        type="number"
                        step="15"
                        value={Math.round(THREE.MathUtils.radToDeg(selectedObject.rotation[idx as 0 | 1 | 2]))}
                        onChange={(e) =>
                          updateVector('rotation', idx as 0 | 1 | 2, e.target.value, true)
                        }
                        className="w-full bg-transparent text-xs font-mono-data text-white focus:outline-none"
                      />
                    </label>
                  ))}
                </div>
              </div>

              {/* Scale */}
              <div>
                <div className="text-[11px] text-slate-400 mb-1">Scale</div>
                <div className="grid grid-cols-3 gap-1.5">
                  {(['X', 'Y', 'Z'] as const).map((axis, idx) => (
                    <label key={`scl-${axis}`} className="flex items-center gap-1 bg-slate-900/80 border border-slate-700/50 rounded px-2 py-1">
                      <span className="text-[10px] font-mono-data text-slate-400">{axis}</span>
                      <input
                        type="number"
                        step="0.1"
                        min="0.1"
                        max="15"
                        value={Number(selectedObject.scale[idx as 0 | 1 | 2].toFixed(2))}
                        onChange={(e) => updateVector('scale', idx as 0 | 1 | 2, e.target.value)}
                        className="w-full bg-transparent text-xs font-mono-data text-white focus:outline-none"
                      />
                    </label>
                  ))}
                </div>
              </div>
            </div>

            {/* Materials & Finishes */}
            <div className="pt-3 border-t border-slate-700/35 space-y-2.5">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-semibold text-slate-200">Materials & Textures</h3>
                <button
                  type="button"
                  onClick={() =>
                    onUpdateObject(selectedObject.instanceId, {
                      materialOverride: { ...DEFAULT_MATERIAL_OVERRIDE },
                    })
                  }
                  className="text-[10px] text-slate-400 hover:text-amber-300 transition-colors"
                >
                  Reset PBR
                </button>
              </div>

              {/* Catalog Variants */}
              {selectedSpec.variants.length > 1 && (
                <div>
                  <div className="text-[11px] text-slate-400 mb-1">Asset Variant</div>
                  <div className="flex flex-wrap gap-1.5">
                    {selectedSpec.variants.map((v) => {
                      const active = (selectedObject.variantId ?? selectedSpec.variants[0].id) === v.id;
                      return (
                        <button
                          key={v.id}
                          type="button"
                          onClick={() =>
                            onUpdateObject(selectedObject.instanceId, { variantId: v.id })
                          }
                          className={`px-2 py-1 rounded text-[11px] border transition-colors ${
                            active
                              ? 'bg-amber-500/20 border-amber-500/60 text-amber-200'
                              : 'studio-surface text-slate-300 hover:text-white'
                          }`}
                        >
                          {v.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Tint Color */}
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] text-slate-400">Albedo Tint</span>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={selectedObject.materialOverride.tintColor ?? selectedSpec.accentHex}
                    onChange={(e) => updateMaterial({ tintColor: e.target.value })}
                    className="w-6 h-6 rounded bg-transparent border border-slate-600 cursor-pointer"
                  />
                  {selectedObject.materialOverride.tintColor && (
                    <button
                      type="button"
                      onClick={() => updateMaterial({ tintColor: null })}
                      className="text-[10px] text-slate-400 hover:text-white"
                    >
                      Clear
                    </button>
                  )}
                </div>
              </div>

              {/* Procedural Texture Override */}
              <div>
                <label className="block text-[11px] text-slate-400 mb-1">
                  Surface Texture Map
                </label>
                <select
                  value={selectedObject.materialOverride.texturePreset}
                  onChange={(e) =>
                    updateMaterial({
                      texturePreset: e.target.value as MaterialOverride['texturePreset'],
                    })
                  }
                  className="w-full px-2.5 py-1.5 rounded-md text-xs bg-slate-900/90 border border-slate-700/50 text-slate-100 focus:outline-none focus:border-amber-500/60"
                >
                  {TEXTURE_PRESETS.map((p) => (
                    <option key={p.value} value={p.value}>
                      {p.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Sliders */}
              <div className="space-y-2">
                <div>
                  <div className="flex justify-between text-[11px] mb-1">
                    <span className="text-slate-400">Metalness</span>
                    <span className="font-mono-data text-slate-200">
                      {selectedObject.materialOverride.metalness !== null
                        ? selectedObject.materialOverride.metalness.toFixed(2)
                        : 'Native'}
                    </span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.05"
                    value={selectedObject.materialOverride.metalness ?? 0.5}
                    onChange={(e) => updateMaterial({ metalness: parseFloat(e.target.value) })}
                    className="w-full studio-slider"
                  />
                </div>

                <div>
                  <div className="flex justify-between text-[11px] mb-1">
                    <span className="text-slate-400">Roughness</span>
                    <span className="font-mono-data text-slate-200">
                      {selectedObject.materialOverride.roughness !== null
                        ? selectedObject.materialOverride.roughness.toFixed(2)
                        : 'Native'}
                    </span>
                  </div>
                  <input
                    type="range"
                    min="0.05"
                    max="1"
                    step="0.05"
                    value={selectedObject.materialOverride.roughness ?? 0.35}
                    onChange={(e) => updateMaterial({ roughness: parseFloat(e.target.value) })}
                    className="w-full studio-slider"
                  />
                </div>

                <div>
                  <div className="flex justify-between text-[11px] mb-1">
                    <span className="text-slate-400">Emissive Glow</span>
                    <span className="font-mono-data text-slate-200">
                      {selectedObject.materialOverride.emissiveIntensity !== null
                        ? selectedObject.materialOverride.emissiveIntensity.toFixed(2)
                        : 'Native'}
                    </span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="3"
                    step="0.1"
                    value={selectedObject.materialOverride.emissiveIntensity ?? 1.0}
                    onChange={(e) =>
                      updateMaterial({ emissiveIntensity: parseFloat(e.target.value) })
                    }
                    className="w-full studio-slider"
                  />
                </div>
              </div>
            </div>

            {/* Physics, Animation & Interaction Bindings */}
            <div className="pt-3 border-t border-slate-700/35 space-y-2.5">
              <h3 className="text-xs font-semibold text-slate-200">Behavior & Interaction</h3>

              <label className="flex items-center justify-between text-xs text-slate-300 cursor-pointer">
                <span>Collision Boundary Active</span>
                <input
                  type="checkbox"
                  checked={selectedObject.collision}
                  onChange={(e) =>
                    onUpdateObject(selectedObject.instanceId, { collision: e.target.checked })
                  }
                  className="accent-amber-500 w-3.5 h-3.5"
                />
              </label>

              <div>
                <label className="block text-[11px] text-slate-400 mb-1">Runtime Animation</label>
                <select
                  value={selectedObject.animation}
                  onChange={(e) =>
                    onUpdateObject(selectedObject.instanceId, {
                      animation: e.target.value as AnimationPreset,
                    })
                  }
                  className="w-full px-2.5 py-1.5 rounded-md text-xs bg-slate-900/90 border border-slate-700/50 text-slate-100"
                >
                  {ANIMATION_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] text-slate-400 mb-1">Interaction Binding</label>
                <select
                  value={selectedObject.interaction.type}
                  onChange={(e) =>
                    onUpdateObject(selectedObject.instanceId, {
                      interaction: {
                        ...selectedObject.interaction,
                        type: e.target.value as InteractionType,
                      },
                    })
                  }
                  className="w-full px-2.5 py-1.5 rounded-md text-xs bg-slate-900/90 border border-slate-700/50 text-slate-100"
                >
                  <option value="none">None</option>
                  <option value="inspect">Inspect Asset Details</option>
                  <option value="enter_world">Enter Linked / Nested World</option>
                  <option value="launch_carrier">Dispatch Data Carrier</option>
                  <option value="guide">Open Agent Lee Guide</option>
                </select>
              </div>

              {selectedObject.interaction.type === 'enter_world' && (
                <div className="space-y-1.5">
                  <label className="block text-[11px] text-slate-400">Destination World</label>
                  <select
                    value={selectedObject.interaction.targetWorldId ?? ''}
                    onChange={(e) =>
                      onUpdateObject(selectedObject.instanceId, {
                        interaction: {
                          ...selectedObject.interaction,
                          targetWorldId: e.target.value || undefined,
                        },
                      })
                    }
                    className="w-full px-2.5 py-1.5 rounded-md text-xs bg-slate-900/90 border border-slate-700/50 text-slate-100"
                  >
                    <option value="">Select destination world...</option>
                    {allWorlds
                      .filter((w) => w.id !== world.id)
                      .map((w) => (
                        <option key={w.id} value={w.id}>
                          {w.name}
                        </option>
                      ))}
                  </select>
                  {selectedObject.interaction.targetWorldId && (
                    <button
                      type="button"
                      onClick={() => onSwitchWorld(selectedObject.interaction.targetWorldId!)}
                      className="w-full py-1.5 rounded text-xs font-medium bg-sky-500/15 text-sky-300 border border-sky-500/35 hover:bg-sky-500/25 transition-colors"
                    >
                      Enter Destination World
                    </button>
                  )}
                </div>
              )}
            </div>

            {/* Portable GLB Export & Round-Trip Qualification */}
            <div className="pt-3 border-t border-slate-700/35 space-y-2.5">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-semibold text-slate-200">Portable GLB Asset</h3>
                <span className="text-[10px] text-slate-400">{selectedSpec.license}</span>
              </div>
              <p className="text-[11px] text-slate-400 leading-relaxed">
                Export actual 3D mesh geometry to binary <span className="font-mono-data text-slate-300">.glb</span>, compute its binary SHA-256 hash, and qualify via standalone GLTFLoader round-trip import.
              </p>

              <button
                type="button"
                onClick={onExportGlb}
                disabled={isExportingGlb}
                className="w-full flex items-center justify-center gap-2 py-2 px-3 rounded-md text-xs font-medium bg-amber-500 text-slate-950 hover:bg-amber-400 disabled:opacity-60 transition-colors"
              >
                {isExportingGlb ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Exporting & Qualifying...</span>
                  </>
                ) : (
                  <>
                    <FileBox className="w-3.5 h-3.5" />
                    <span>Export & Qualify GLB</span>
                  </>
                )}
              </button>

              {glbReport && (
                <div className="p-2.5 rounded-md studio-surface border space-y-1.5 text-[11px]">
                  <div className="flex items-center justify-between text-emerald-300 font-medium">
                    <span className="flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Round-Trip Verified
                    </span>
                    <span className="font-mono-data text-slate-300">
                      {(glbReport.byteLength / 1024).toFixed(1)} KB
                    </span>
                  </div>
                  <div className="text-slate-400 font-mono-data text-[10px]">
                    {glbReport.meshCount} meshes · {glbReport.triangleCount.toLocaleString()} tris
                  </div>
                  <div className="text-slate-400 font-mono-data text-[10px] break-all">
                    SHA-256: {glbReport.sha256.slice(0, 28)}…
                  </div>
                  <a
                    href={glbReport.blobUrl}
                    download={glbReport.fileName}
                    className="mt-1 flex items-center justify-center gap-1.5 w-full py-1.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-100 text-[11px] font-medium transition-colors"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Download {glbReport.fileName}</span>
                  </a>
                </div>
              )}
            </div>
          </>
        ) : (
          /* World Inspector when no specific object is selected */
          <div className="space-y-4">
            <div className="space-y-1">
              <div className="text-xs font-semibold text-white">{world.name}</div>
              <p className="text-[11px] text-slate-400 leading-relaxed">{world.subtitle}</p>
            </div>

            <div className="grid grid-cols-2 gap-2 text-[11px] pt-2 border-t border-slate-700/35">
              <div>
                <div className="text-slate-400">Department</div>
                <div className="text-slate-200 font-medium mt-0.5">{world.department}</div>
              </div>
              <div>
                <div className="text-slate-400">Head Agent</div>
                <div className="text-slate-200 font-medium mt-0.5">{world.headAgent}</div>
              </div>
              <div>
                <div className="text-slate-400">Placed Objects</div>
                <div className="text-slate-100 font-mono-data mt-0.5">{world.objects.length}</div>
              </div>
              <div>
                <div className="text-slate-400">Saved Revision</div>
                <div className="text-slate-100 font-mono-data mt-0.5">
                  Rev {world.revision} {isDirty ? '(Unsaved edits)' : '(Synced)'}
                </div>
              </div>
            </div>

            {/* Persistence Transparency Note */}
            <div className="p-2.5 rounded-md studio-surface border text-[11px] text-slate-300 space-y-1">
              <div className="font-medium text-amber-300">Local Demonstration Persistence</div>
              <p className="text-slate-400 leading-relaxed">
                World placements, transforms, materials, and custom assets persist in browser local storage across reloads and world switches. Export JSON for portable backups.
              </p>
            </div>

            {/* Durable World Actions */}
            <div className="space-y-2 pt-2 border-t border-slate-700/35">
              <button
                type="button"
                onClick={onSaveWorld}
                className="w-full flex items-center justify-center gap-1.5 py-2 px-3 rounded-md text-xs font-semibold bg-amber-500 text-slate-950 hover:bg-amber-400 transition-colors"
              >
                <Save className="w-3.5 h-3.5" />
                <span>Save World Revision</span>
              </button>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={onReopenSavedWorld}
                  className="flex items-center justify-center gap-1.5 py-1.5 px-2.5 rounded-md text-xs studio-surface border text-slate-200 hover:text-white"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reopen Draft</span>
                </button>
                <button
                  type="button"
                  onClick={onExportWorldJson}
                  className="flex items-center justify-center gap-1.5 py-1.5 px-2.5 rounded-md text-xs studio-surface border text-slate-200 hover:text-white"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Export JSON</span>
                </button>
              </div>
            </div>

            {/* World & Nested World Architecture */}
            <div className="space-y-2 pt-3 border-t border-slate-700/35">
              <h3 className="text-xs font-semibold text-slate-200">World Architecture</h3>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => onOpenNewWorldModal(false)}
                  className="flex items-center justify-center gap-1.5 py-2 px-2.5 rounded-md text-xs studio-surface border text-slate-200 hover:border-amber-500/50 hover:text-white"
                >
                  <FolderPlus className="w-3.5 h-3.5" />
                  <span>New World</span>
                </button>
                <button
                  type="button"
                  onClick={() => onOpenNewWorldModal(true)}
                  className="flex items-center justify-center gap-1.5 py-2 px-2.5 rounded-md text-xs studio-surface border text-slate-200 hover:border-sky-500/50 hover:text-white"
                >
                  <Layers className="w-3.5 h-3.5" />
                  <span>Nested World</span>
                </button>
              </div>
              <button
                type="button"
                onClick={onResetWorldToCanonical}
                className="w-full py-1.5 rounded text-[11px] text-slate-400 hover:text-red-300 transition-colors"
              >
                Restore Canonical World Layout
              </button>
            </div>

            <div className="pt-2 border-t border-slate-700/35 text-[11px] text-slate-400 leading-relaxed">
              Click any 3D structure in the viewport to inspect its transform, PBR materials, animation, and portable GLB export. Double-click gateways to travel between worlds.
            </div>
          </div>
        )}
      </div>
    </aside>
  );
};
