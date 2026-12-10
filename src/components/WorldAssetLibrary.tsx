import { useEffect, useMemo, useRef, useState } from 'react';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import * as THREE from 'three';
import { Copy, Redo2, Rotate3D, Save, Search, Trash2, Undo2, X } from 'lucide-react';
import {
  createLeeWayCatalogAsset,
  LeeWayAssetId,
  LEEWAY_ASSET_SPECS,
  WorldAssetInstanceRecord,
  WorldAssetPlacementOptions,
} from '../world/assetCatalog';
import { disposeGroupResources } from '../world/entityBuilder';
import { WorldDefinition } from '../ecosystem/worldEngine';

interface WorldDraft {
  revision: number;
  savedAt: string;
}

interface HistoryEntry {
  before: WorldAssetInstanceRecord | null;
  after: WorldAssetInstanceRecord | null;
}

interface WorldAssetLibraryProps {
  open: boolean;
  activeWorldName?: string;
  worlds: WorldDefinition[];
  placedInstances: WorldAssetInstanceRecord[];
  draft?: WorldDraft;
  onClose: () => void;
  onEnterWorld: (world: WorldDefinition) => void;
  onPlace: (
    assetId: LeeWayAssetId,
    rotationDegrees: number,
    options?: WorldAssetPlacementOptions,
  ) => WorldAssetInstanceRecord | null;
  onUpdate: (instance: WorldAssetInstanceRecord) => WorldAssetInstanceRecord | null;
  onRemove: (instanceId: string) => WorldAssetInstanceRecord | null;
  onRestore: (instance: WorldAssetInstanceRecord) => WorldAssetInstanceRecord | null;
  onSave: () => WorldDraft;
}

const EMPTY_WORLD_OPTIONS: WorldDefinition[] = [];

export const WorldAssetLibrary = ({
  open,
  activeWorldName,
  worlds = EMPTY_WORLD_OPTIONS,
  placedInstances,
  draft,
  onClose,
  onEnterWorld,
  onPlace,
  onUpdate,
  onRemove,
  onRestore,
  onSave,
}: WorldAssetLibraryProps) => {
  const viewportRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const previewRef = useRef<THREE.Group | null>(null);
  const [selectedId, setSelectedId] = useState<LeeWayAssetId>(LEEWAY_ASSET_SPECS[0].id);
  const [selectedInstanceId, setSelectedInstanceId] = useState<string | null>(null);
  const [targetWorldId, setTargetWorldId] = useState(worlds[0]?.worldId ?? '');
  const [rotationDegrees, setRotationDegrees] = useState(0);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');
  const [positionFields, setPositionFields] = useState(['0', '0', '0']);
  const [rotationFields, setRotationFields] = useState(['0', '0', '0']);
  const [scaleFields, setScaleFields] = useState(['1', '1', '1']);
  const [tintField, setTintField] = useState('#42c7b5');
  const [floorField, setFloorField] = useState('4');
  const [undoStack, setUndoStack] = useState<HistoryEntry[]>([]);
  const [redoStack, setRedoStack] = useState<HistoryEntry[]>([]);
  const [status, setStatus] = useState('');
  const selectedInstance = placedInstances.find((instance) => instance.instanceId === selectedInstanceId) ?? null;
  const categories = useMemo(
    () => ['All', ...new Set(LEEWAY_ASSET_SPECS.map((asset) => asset.category))],
    [],
  );
  const filteredAssets = useMemo(
    () =>
      LEEWAY_ASSET_SPECS.filter((asset) => {
        const matchesCategory = category === 'All' || asset.category === category;
        const matchesQuery =
          !query ||
          `${asset.name} ${asset.category} ${asset.id}`.toLowerCase().includes(query.toLowerCase());
        return matchesCategory && matchesQuery;
      }),
    [category, query],
  );

  useEffect(() => {
    if (!worlds.some((world) => world.worldId === targetWorldId)) {
      setTargetWorldId(worlds[0]?.worldId ?? '');
    }
  }, [targetWorldId, worlds]);

  useEffect(() => {
    setSelectedInstanceId(null);
    setUndoStack([]);
    setRedoStack([]);
  }, [activeWorldName]);

  useEffect(() => {
    if (!open || !viewportRef.current) return;

    const mount = viewportRef.current;
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 120);
    camera.position.set(8, 6, 10);
    scene.add(new THREE.HemisphereLight(0xbde9e4, 0x18202b, 2.1));

    const keyLight = new THREE.DirectionalLight(0xfff0d2, 3.2);
    keyLight.position.set(6, 10, 7);
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0x6ab8d5, 1.2);
    fillLight.position.set(-7, 4, -5);
    scene.add(fillLight);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setClearColor(0x000000, 0);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    mount.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.minDistance = 2.5;
    controls.maxDistance = 40;
    controls.target.set(0, 0, 0);

    const resize = () => {
      const width = Math.max(1, mount.clientWidth);
      const height = Math.max(1, mount.clientHeight);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
    };
    const observer = new ResizeObserver(resize);
    observer.observe(mount);
    resize();

    sceneRef.current = scene;
    cameraRef.current = camera;
    controlsRef.current = controls;
    rendererRef.current = renderer;

    let frameId = 0;
    const renderFrame = () => {
      controls.update();
      renderer.render(scene, camera);
      frameId = window.requestAnimationFrame(renderFrame);
    };
    frameId = window.requestAnimationFrame(renderFrame);

    return () => {
      window.cancelAnimationFrame(frameId);
      observer.disconnect();
      if (previewRef.current) {
        scene.remove(previewRef.current);
        disposeGroupResources(previewRef.current);
        previewRef.current = null;
      }
      controls.dispose();
      renderer.dispose();
      mount.removeChild(renderer.domElement);
      sceneRef.current = null;
      cameraRef.current = null;
      controlsRef.current = null;
      rendererRef.current = null;
    };
  }, [open]);

  useEffect(() => {
    const scene = sceneRef.current;
    const camera = cameraRef.current;
    const controls = controlsRef.current;
    if (!open || !scene || !camera || !controls) return;

    if (previewRef.current) {
      scene.remove(previewRef.current);
      disposeGroupResources(previewRef.current);
    }

    const preview = createLeeWayCatalogAsset(selectedId, {
      floors: selectedInstance?.variation?.floors,
      tint: selectedInstance?.materialOverrides?.tint,
    });
    const bounds = new THREE.Box3().setFromObject(preview);
    const size = bounds.getSize(new THREE.Vector3());
    const center = bounds.getCenter(new THREE.Vector3());
    preview.position.sub(center);
    preview.rotation.y = THREE.MathUtils.degToRad(selectedInstance?.rotation.y ?? rotationDegrees);
    scene.add(preview);
    previewRef.current = preview;

    const maxDimension = Math.max(size.x, size.y, size.z, 1);
    camera.position.set(maxDimension * 1.45, maxDimension * 0.95, maxDimension * 1.7);
    controls.target.set(0, 0, 0);
    controls.minDistance = maxDimension * 0.55;
    controls.maxDistance = maxDimension * 5;
    controls.update();
    setStatus('');
  }, [open, selectedId, selectedInstance?.instanceId, selectedInstance?.updatedAt]);

  useEffect(() => {
    if (selectedInstance) {
      setPositionFields([
        String(selectedInstance.position.x),
        String(selectedInstance.position.y),
        String(selectedInstance.position.z),
      ]);
      setRotationFields([
        String(selectedInstance.rotation.x),
        String(selectedInstance.rotation.y),
        String(selectedInstance.rotation.z),
      ]);
      setScaleFields([
        String(selectedInstance.scale.x),
        String(selectedInstance.scale.y),
        String(selectedInstance.scale.z),
      ]);
      setTintField(selectedInstance.materialOverrides?.tint ?? '#42c7b5');
      setFloorField(String(selectedInstance.variation?.floors ?? 4));
    }
  }, [selectedInstance?.instanceId, selectedInstance?.updatedAt]);

  useEffect(() => {
    if (!selectedInstance && previewRef.current) {
      previewRef.current.rotation.y = THREE.MathUtils.degToRad(rotationDegrees);
    }
  }, [rotationDegrees, selectedId, selectedInstance, open]);

  if (!open) return null;

  const selected = LEEWAY_ASSET_SPECS.find((asset) => asset.id === selectedId) ?? LEEWAY_ASSET_SPECS[0];
  const targetWorld = worlds.find((world) => world.worldId === targetWorldId);
  const showError = (error: unknown) =>
    setStatus(error instanceof Error ? error.message : 'The world edit could not be saved.');
  const remember = (entry: HistoryEntry) => {
    setUndoStack((history) => [...history, entry]);
    setRedoStack([]);
  };
  const placeSelected = () => {
    if (
      selectedId === 'architecture.office-tower' &&
      (!Number.isInteger(Number(floorField)) || Number(floorField) < 1 || Number(floorField) > 12)
    ) {
      setStatus('Choose an integer floor count between 1 and 12.');
      return;
    }
    try {
      const instance = onPlace(selectedId, rotationDegrees, {
        variation: selectedId === 'architecture.office-tower' ? { floors: Number(floorField) } : null,
        materialOverrides: tintField.toLowerCase() === '#ffffff' ? null : { tint: tintField },
      });
      if (!instance) {
        setStatus('Enter a world before placing an object.');
        return;
      }
      remember({ before: null, after: instance });
      setSelectedInstanceId(instance.instanceId);
      setStatus(`${instance.displayName} added to this device’s saved world draft.`);
    } catch (error) {
      showError(error);
    }
  };
  const applyInspectorChanges = () => {
    if (!selectedInstance) return;
    const position = positionFields.map(Number);
    const rotation = rotationFields.map(Number);
    const scale = scaleFields.map(Number);
    if ([...position, ...rotation, ...scale].some((value) => !Number.isFinite(value))) {
      setStatus('Enter finite position, rotation, and scale values.');
      return;
    }
    if (scale.some((value) => value < 0.01 || value > 20)) {
      setStatus('Scale values must be between 0.01 and 20.');
      return;
    }
    if (
      selectedInstance.assetId === 'architecture.office-tower' &&
      (!Number.isInteger(Number(floorField)) || Number(floorField) < 1 || Number(floorField) > 12)
    ) {
      setStatus('Choose an integer floor count between 1 and 12.');
      return;
    }
    try {
      const updated = onUpdate({
        ...selectedInstance,
        position: { x: position[0], y: position[1], z: position[2] },
        rotation: { x: rotation[0], y: rotation[1], z: rotation[2] },
        scale: { x: scale[0], y: scale[1], z: scale[2] },
        variation:
          selectedInstance.assetId === 'architecture.office-tower'
            ? { floors: Number(floorField) }
            : null,
        materialOverrides: tintField.toLowerCase() === '#ffffff' ? null : { tint: tintField },
      });
      if (!updated) {
        setStatus('The selected object is no longer in the active world.');
        return;
      }
      remember({ before: selectedInstance, after: updated });
      setStatus('Object changes saved to this device.');
    } catch (error) {
      showError(error);
    }
  };
  const duplicateSelected = () => {
    if (!selectedInstance) return;
    try {
      const duplicate = onPlace(selectedInstance.assetId, selectedInstance.rotation.y, {
        scale: selectedInstance.scale,
        variation: selectedInstance.variation,
        materialOverrides: selectedInstance.materialOverrides,
        displayName: `${selectedInstance.displayName} copy`,
      });
      if (!duplicate) {
        setStatus('The object could not be duplicated outside an active world.');
        return;
      }
      remember({ before: null, after: duplicate });
      setSelectedInstanceId(duplicate.instanceId);
      setStatus('Object duplicated in the active world.');
    } catch (error) {
      showError(error);
    }
  };
  const deleteSelected = () => {
    if (!selectedInstance) return;
    try {
      const removed = onRemove(selectedInstance.instanceId);
      if (!removed) {
        setStatus('The selected object is no longer in the active world.');
        return;
      }
      remember({ before: removed, after: null });
      setSelectedInstanceId(null);
      setStatus(`${removed.displayName} removed.`);
    } catch (error) {
      showError(error);
    }
  };
  const replayHistory = (direction: 'undo' | 'redo') => {
    const source = direction === 'undo' ? undoStack : redoStack;
    const entry = source[source.length - 1];
    if (!entry) return;
    try {
      let result: WorldAssetInstanceRecord | null;
      if (direction === 'undo') {
        if (entry.before && entry.after) result = onUpdate(entry.before);
        else if (entry.before) result = onRestore(entry.before);
        else result = entry.after ? onRemove(entry.after.instanceId) : null;
      } else {
        if (entry.before && entry.after) result = onUpdate(entry.after);
        else if (entry.after) result = onRestore(entry.after);
        else result = entry.before ? onRemove(entry.before.instanceId) : null;
      }
      if (!result) throw new Error(`Could not ${direction} this world edit.`);
      if (direction === 'undo') {
        setUndoStack((history) => history.slice(0, -1));
        setRedoStack((history) => [...history, entry]);
      } else {
        setRedoStack((history) => history.slice(0, -1));
        setUndoStack((history) => [...history, entry]);
      }
      setSelectedInstanceId(
        direction === 'undo' ? entry.before?.instanceId ?? null : entry.after?.instanceId ?? null,
      );
      setStatus(`${direction === 'undo' ? 'Undid' : 'Redid'} world edit.`);
    } catch (error) {
      showError(error);
    }
  };
  const saveDraft = () => {
    try {
      const saved = onSave();
      setStatus(`Saved local draft revision ${saved.revision}.`);
    } catch (error) {
      showError(error);
    }
  };
  const vectorFields = (
    label: string,
    values: string[],
    setValues: (values: string[]) => void,
    step: string,
  ) => (
    <fieldset className="mt-3">
      <legend className="mb-1 text-[9px] font-semibold uppercase tracking-[0.14em] text-slate-400">{label}</legend>
      <div className="grid grid-cols-3 gap-1.5">
        {values.map((value, index) => (
          <label key={`${label}-${index}`} className="text-[9px] text-slate-400">
            {['X', 'Y', 'Z'][index]}
            <input
              type="number"
              step={step}
              value={value}
              onChange={(event) =>
                setValues(values.map((current, currentIndex) => (currentIndex === index ? event.target.value : current)))
              }
              className="mt-1 w-full rounded-md border border-white/10 bg-[#071019]/75 px-2 py-1.5 text-xs text-white"
            />
          </label>
        ))}
      </div>
    </fieldset>
  );

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="world-asset-library-title"
      className="fixed inset-0 z-[75] flex bg-[#020608]/35 p-2 backdrop-blur-[2px] sm:p-4"
    >
      <section className="flex min-h-0 w-full flex-col overflow-hidden rounded-2xl border border-cyan-200/25 bg-[#071019]/35 shadow-2xl">
        <header className="flex items-center justify-between gap-4 border-b border-white/10 bg-[#071019]/65 px-4 py-3 backdrop-blur-xl sm:px-6">
          <div>
            <h1 id="world-asset-library-title" className="flex items-center gap-2 text-sm font-bold text-white sm:text-base">
              <Rotate3D className="h-4 w-4 text-cyan-200" />
              LeeWay Creator Studio
            </h1>
            <p className="mt-1 text-[10px] text-slate-400">
              Local-device draft · {placedInstances.length} placed · {draft ? `revision ${draft.revision}` : 'not yet saved'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Creator Studio"
            className="rounded-lg border border-white/10 p-2 text-slate-300 hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300"
          >
            <X className="h-4 w-4" />
          </button>
        </header>

        <div className="grid min-h-0 flex-1 grid-cols-1 gap-2 overflow-y-auto p-2 xl:grid-cols-[250px_minmax(0,1fr)_300px] xl:overflow-hidden">
          <nav aria-label="Object catalog and placed objects" className="min-h-0 overflow-y-auto rounded-xl border border-white/10 bg-[#071019]/70 p-3 backdrop-blur-xl">
            <h2 className="mb-2 text-[10px] font-bold uppercase tracking-[0.16em] text-cyan-100">Asset catalog</h2>
            <label className="relative block">
              <Search className="absolute left-2 top-2 h-3.5 w-3.5 text-slate-500" />
              <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search objects"
                aria-label="Search objects"
                className="w-full rounded-lg border border-white/10 bg-black/25 py-1.5 pl-7 pr-2 text-xs text-white placeholder:text-slate-500"
              />
            </label>
            <label className="mt-2 block text-[9px] text-slate-400">
              Category
              <select
                value={category}
                onChange={(event) => setCategory(event.target.value)}
                className="mt-1 w-full rounded-lg border border-white/10 bg-[#0b1621] px-2 py-1.5 text-xs text-white"
              >
                {categories.map((item) => <option key={item}>{item}</option>)}
              </select>
            </label>
            <div className="mt-2 grid grid-cols-1 gap-1.5">
              {filteredAssets.map((asset) => (
                <button
                  type="button"
                  key={asset.id}
                  aria-pressed={asset.id === selectedId && !selectedInstance}
                  onClick={() => {
                    setSelectedId(asset.id);
                    setSelectedInstanceId(null);
                    setRotationDegrees(0);
                  }}
                  className={`rounded-xl border px-3 py-2 text-left transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300 ${
                    asset.id === selectedId && !selectedInstance
                      ? 'border-cyan-300/45 bg-cyan-400/10'
                      : 'border-white/10 bg-white/[0.02] hover:bg-white/[0.06]'
                  }`}
                >
                  <span className="block text-xs font-semibold text-white">{asset.name}</span>
                  <span className="mt-0.5 block text-[9px] text-slate-400">{asset.category}</span>
                </button>
              ))}
            </div>
            <h2 className="mb-2 mt-5 border-t border-white/10 pt-3 text-[10px] font-bold uppercase tracking-[0.16em] text-cyan-100">
              Placed in {activeWorldName ?? 'no active world'}
            </h2>
            <div className="grid gap-1.5">
              {placedInstances.map((instance) => (
                <button
                  type="button"
                  key={instance.instanceId}
                  aria-pressed={instance.instanceId === selectedInstanceId}
                  onClick={() => {
                    setSelectedId(instance.assetId);
                    setSelectedInstanceId(instance.instanceId);
                  }}
                  className={`truncate rounded-lg border px-2.5 py-2 text-left text-xs ${
                    instance.instanceId === selectedInstanceId
                      ? 'border-cyan-300/45 bg-cyan-400/10 text-white'
                      : 'border-white/10 text-slate-300 hover:bg-white/[0.06]'
                  }`}
                >
                  {instance.displayName}
                </button>
              ))}
              {placedInstances.length === 0 && (
                <p className="text-[10px] leading-relaxed text-slate-500">Objects you place in this world will appear here.</p>
              )}
            </div>
          </nav>

          <main className="flex min-h-[360px] min-w-0 flex-col rounded-xl border border-white/10 bg-[#071019]/35 p-3 backdrop-blur-[2px] sm:p-5">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="text-[9px] font-bold uppercase tracking-[0.18em] text-cyan-200">{selected.category}</p>
                <h2 className="mt-1 text-xl font-bold text-white">{selectedInstance?.displayName ?? selected.name}</h2>
                <p className="mt-1 text-[10px] text-slate-300">
                  {activeWorldName ? `Editing ${activeWorldName}` : 'Choose a world to begin editing'}
                </p>
              </div>
              <p className="max-w-md text-right text-[10px] leading-relaxed text-slate-300">
                Live world remains visible beneath this translucent workspace. Prototype geometry · references: {selected.references.join(', ')}.
              </p>
            </div>

            <div
              ref={viewportRef}
              aria-label={`${selected.name} interactive 3D preview. Drag to orbit and use the wheel to zoom.`}
              className="relative mt-3 min-h-48 flex-1 overflow-hidden rounded-xl border border-white/10 bg-[#071019]/20 sm:min-h-64"
            >
              <span className="pointer-events-none absolute bottom-3 left-3 z-10 rounded-full border border-white/10 bg-black/50 px-3 py-1 text-[9px] text-slate-200">
                Drag to orbit · scroll to zoom
              </span>
              {!activeWorldName && (
                <span className="pointer-events-none absolute right-3 top-3 rounded-full border border-amber-200/30 bg-black/45 px-3 py-1 text-[9px] text-amber-100">
                  World preview is not active
                </span>
              )}
            </div>

            <div className="mt-3 flex flex-wrap items-center gap-2">
              {!activeWorldName && (
                <>
                  <label className="sr-only" htmlFor="asset-target-world">Choose a world for object placement</label>
                  <select
                    id="asset-target-world"
                    value={targetWorldId}
                    onChange={(event) => setTargetWorldId(event.target.value)}
                    className="max-w-56 rounded-lg border border-white/15 bg-[#0b1621] px-3 py-2 text-xs text-slate-100"
                  >
                    {worlds.map((world) => <option key={world.worldId} value={world.worldId}>{world.worldDesignation}</option>)}
                  </select>
                  <button
                    type="button"
                    disabled={!targetWorld}
                    onClick={() => targetWorld && onEnterWorld(targetWorld)}
                    className="rounded-lg border border-emerald-200/30 bg-emerald-400/10 px-3 py-2 text-xs font-semibold text-emerald-50 hover:bg-emerald-400/20 disabled:opacity-40"
                  >
                    Enter selected world
                  </button>
                </>
              )}
              <button
                type="button"
                onClick={() => setRotationDegrees((degrees) => (degrees + 45) % 360)}
                className="rounded-lg border border-white/15 px-3 py-2 text-xs font-semibold text-slate-100 hover:bg-white/10"
              >
                Rotate new object 45°
              </button>
              <button
                type="button"
                disabled={!activeWorldName}
                onClick={placeSelected}
                className="rounded-lg border border-cyan-200/35 bg-cyan-400/10 px-3 py-2 text-xs font-semibold text-cyan-50 hover:bg-cyan-400/20 disabled:opacity-40"
              >
                Place in current world
              </button>
            </div>
            <p role="status" aria-live="polite" className="mt-2 min-h-4 text-[10px] text-cyan-100">
              {status || 'Edits are stored on this device; this is not cloud sync.'}
            </p>
          </main>

          <aside aria-label="Object inspector" className="min-h-0 overflow-y-auto rounded-xl border border-white/10 bg-[#071019]/70 p-3 backdrop-blur-xl">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-[10px] font-bold uppercase tracking-[0.16em] text-cyan-100">Inspector</h2>
              <div className="flex gap-1">
                <button type="button" aria-label="Undo" title="Undo" disabled={!undoStack.length} onClick={() => replayHistory('undo')} className="rounded-md border border-white/10 p-1.5 text-slate-200 disabled:opacity-30"><Undo2 className="h-3.5 w-3.5" /></button>
                <button type="button" aria-label="Redo" title="Redo" disabled={!redoStack.length} onClick={() => replayHistory('redo')} className="rounded-md border border-white/10 p-1.5 text-slate-200 disabled:opacity-30"><Redo2 className="h-3.5 w-3.5" /></button>
              </div>
            </div>
            <p className="mt-2 truncate text-xs font-semibold text-white">{selectedInstance?.displayName ?? selected.name}</p>
            {selectedInstance ? (
              <>
                {vectorFields('Position', positionFields, setPositionFields, '0.1')}
                {vectorFields('Rotation · degrees', rotationFields, setRotationFields, '1')}
                {vectorFields('Scale', scaleFields, setScaleFields, '0.1')}
              </>
            ) : (
              <p className="mt-2 text-[10px] leading-relaxed text-slate-400">Select an object in the placed list to edit its transform.</p>
            )}
            {selectedId === 'architecture.office-tower' && (
              <label className="mt-3 block text-[9px] text-slate-400">
                Floors
                <input type="number" min="1" max="12" value={floorField} onChange={(event) => setFloorField(event.target.value)} className="mt-1 w-full rounded-md border border-white/10 bg-[#071019]/75 px-2 py-1.5 text-xs text-white" />
              </label>
            )}
            <label className="mt-3 block text-[9px] text-slate-400">
              Material tint
              <input type="color" value={tintField} onChange={(event) => setTintField(event.target.value)} className="mt-1 h-8 w-full rounded-md border border-white/10 bg-[#071019]/75 p-1" />
            </label>
            {selectedInstance && (
              <>
                <button type="button" onClick={applyInspectorChanges} className="mt-3 w-full rounded-lg border border-cyan-200/35 bg-cyan-400/10 px-3 py-2 text-xs font-semibold text-cyan-50 hover:bg-cyan-400/20">Apply object changes</button>
                <div className="mt-2 grid grid-cols-2 gap-2">
                  <button type="button" onClick={duplicateSelected} className="flex items-center justify-center gap-1 rounded-lg border border-white/15 px-2 py-2 text-[10px] text-slate-100 hover:bg-white/10"><Copy className="h-3 w-3" /> Duplicate</button>
                  <button type="button" onClick={deleteSelected} className="flex items-center justify-center gap-1 rounded-lg border border-rose-200/20 px-2 py-2 text-[10px] text-rose-100 hover:bg-rose-400/10"><Trash2 className="h-3 w-3" /> Delete</button>
                </div>
              </>
            )}
            <button type="button" disabled={!activeWorldName} onClick={saveDraft} className="mt-4 flex w-full items-center justify-center gap-2 rounded-lg border border-emerald-200/30 bg-emerald-400/10 px-3 py-2 text-xs font-semibold text-emerald-50 hover:bg-emerald-400/20 disabled:opacity-40"><Save className="h-3.5 w-3.5" /> Save local draft</button>
            <p className="mt-2 text-[9px] leading-relaxed text-slate-400">{draft ? `Last saved ${new Date(draft.savedAt).toLocaleString()}` : 'Objects autosave locally; Save records a draft revision.'}</p>
          </aside>
        </div>
      </section>
    </div>
  );
};
