import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  Check,
  Cpu,
  ImagePlus,
  Layers,
  Loader2,
  Sliders,
  Upload,
  X,
} from 'lucide-react';
import {
  CATALOG_CATEGORIES,
  CatalogAssetSpec,
  CatalogCategory,
  CustomBlueprintPart,
} from '../engine/types';
import { buildFromCustomBlueprint, disposeObjectTree } from '../engine/assetFactory';
import {
  createSampleReferenceImage,
  reconstructLocallyFromImage,
} from '../engine/localImageReconstructor';

interface ImageTo3DModalProps {
  isOpen: boolean;
  onClose: () => void;
  onRegisterAsset: (spec: CatalogAssetSpec) => void;
}

type CameraAngle = 'orbit' | 'front' | 'side' | 'rear' | 'elevated';

const CREATOR_REFERENCE_PRESETS: {
  id: string;
  label: string;
  url: string;
  mode: 'architectural' | 'product' | 'organic';
  notes: string;
}[] = [
  {
    id: 'luxury_villa',
    label: 'Luxury Pool Villa',
    url: './assets/aistudio/image_87d46595.png',
    mode: 'architectural',
    notes: 'Two-story contemporary luxury villa with dark charcoal hip roofs, limestone pillars, full-height glass stairwell, warm facade sconces, and glowing turquoise swimming pool.',
  },
  {
    id: 'motherboard_macro',
    label: 'Motherboard Core',
    url: './assets/aistudio/image_243e4ea8.png',
    mode: 'architectural',
    notes: 'Central beveled CPU die on octagonal brushed gold traces surrounded by parallel-fin titanium heatsinks, capacitor banks, and stacked gold edge busbars.',
  },
  {
    id: 'city_block',
    label: 'City Block',
    url: './assets/aistudio/image_c9f35888.png',
    mode: 'architectural',
    notes: 'Mid-rise architectural commercial and residential block with layered window bays and rooftop trim.',
  },
  {
    id: 'office_furniture',
    label: 'Office Suite',
    url: './assets/aistudio/image_5aa36cf6.png',
    mode: 'product',
    notes: 'Executive office furniture pack with ergonomic chair, walnut desk, and multi-monitor workstation.',
  },
  {
    id: 'vegetation_pack',
    label: 'Trees & Rocks',
    url: './assets/aistudio/image_809f6d46.png',
    mode: 'organic',
    notes: 'Layered conifer cypress trees, oak canopy foliage, and faceted natural basalt rock outcrops.',
  },
];

export const ImageTo3DModal: React.FC<ImageTo3DModalProps> = ({
  isOpen,
  onClose,
  onRegisterAsset,
}) => {
  const [referenceDataUrl, setReferenceDataUrl] = useState<string | null>(null);
  const [referenceMime, setReferenceMime] = useState<string>('image/png');
  const [mode, setMode] = useState<'architectural' | 'product' | 'organic'>('architectural');
  const [detailLevel, setDetailLevel] = useState<'standard' | 'medium' | 'high'>('high');
  const [notes, setNotes] = useState('');

  const [isReconstructing, setIsReconstructing] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [providerUsed, setProviderUsed] = useState<string | null>(null);

  // Reconstructed editable state
  const [assetName, setAssetName] = useState('Reconstructed Architectural Asset');
  const [category, setCategory] = useState<CatalogCategory>('Buildings');
  const [description, setDescription] = useState('');
  const [inferredSummary, setInferredSummary] = useState('');
  const [rawParts, setRawParts] = useState<CustomBlueprintPart[]>([]);

  // Refinement controls
  const [depthScale, setDepthScale] = useState(1.0);
  const [overallScale, setOverallScale] = useState(1.0);
  const [metalnessShift, setMetalnessShift] = useState(0);
  const [roughnessShift, setRoughnessShift] = useState(0);
  const [activeAngle, setActiveAngle] = useState<CameraAngle>('elevated');

  // Mini 3D preview refs
  const previewMountRef = useRef<HTMLDivElement | null>(null);
  const previewSceneRef = useRef<THREE.Scene | null>(null);
  const previewCameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const previewOrbitRef = useRef<OrbitControls | null>(null);
  const previewModelHolderRef = useRef<THREE.Group | null>(null);

  const refinedParts = useMemo<CustomBlueprintPart[]>(() => {
    return rawParts.map((p) => ({
      ...p,
      position: [
        Number((p.position[0] * overallScale).toFixed(3)),
        Number((p.position[1] * overallScale).toFixed(3)),
        Number((p.position[2] * overallScale * depthScale).toFixed(3)),
      ],
      scale: [
        Number((p.scale[0] * overallScale).toFixed(3)),
        Number((p.scale[1] * overallScale).toFixed(3)),
        Number((p.scale[2] * overallScale * depthScale).toFixed(3)),
      ],
      metalness: THREE.MathUtils.clamp(p.metalness + metalnessShift, 0, 1),
      roughness: THREE.MathUtils.clamp(p.roughness + roughnessShift, 0.05, 1),
    }));
  }, [rawParts, overallScale, depthScale, metalnessShift, roughnessShift]);

  const loadReferenceAsset = async (
    url: string,
    targetMode: 'architectural' | 'product' | 'organic',
    presetNotes: string
  ) => {
    setMode(targetMode);
    setNotes(presetNotes);
    setErrorMsg(null);
    try {
      const res = await fetch(url);
      if (!res.ok) throw new Error('Could not fetch reference');
      const blob = await res.blob();
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          setReferenceDataUrl(reader.result);
          setReferenceMime(blob.type || 'image/png');
        }
      };
      reader.readAsDataURL(blob);
    } catch {
      setReferenceDataUrl(createSampleReferenceImage('modern_villa'));
      setReferenceMime('image/png');
    }
  };

  // Initialize Creator Luxury Pool Villa reference on first open
  useEffect(() => {
    if (isOpen && !referenceDataUrl) {
      const first = CREATOR_REFERENCE_PRESETS[0];
      void loadReferenceAsset(first.url, first.mode, first.notes);
    }
  }, [isOpen, referenceDataUrl]);

  // Mount dedicated 3D preview viewport when modal is open
  useEffect(() => {
    if (!isOpen) return;
    const container = previewMountRef.current;
    if (!container) return;

    const width = container.clientWidth || 440;
    const height = container.clientHeight || 360;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#090f1d');
    previewSceneRef.current = scene;

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    camera.position.set(5.5, 4.2, 6.2);
    previewCameraRef.current = camera;

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const env = new RoomEnvironment();
    const envRT = pmrem.fromScene(env, 0.04);
    scene.environment = envRT.texture;
    env.dispose();
    pmrem.dispose();

    scene.add(new THREE.HemisphereLight('#a5c8ff', '#1e2433', 0.85));
    const key = new THREE.DirectionalLight('#fff3dd', 1.85);
    key.position.set(6, 10, 8);
    scene.add(key);
    const rim = new THREE.DirectionalLight('#38bdf8', 0.75);
    rim.position.set(-7, 6, -6);
    scene.add(rim);

    const grid = new THREE.GridHelper(12, 12, 0x334155, 0x1e293b);
    scene.add(grid);

    const holder = new THREE.Group();
    scene.add(holder);
    previewModelHolderRef.current = holder;

    const orbit = new OrbitControls(camera, renderer.domElement);
    orbit.enableDamping = true;
    orbit.target.set(0, 1.4, 0);
    orbit.update();
    previewOrbitRef.current = orbit;

    let stopped = false;
    let rafId = 0;
    const renderLoop = () => {
      if (stopped) return;
      orbit.update();
      renderer.render(scene, camera);
      rafId = requestAnimationFrame(renderLoop);
    };
    renderLoop();

    const ro = new ResizeObserver(() => {
      const w = container.clientWidth || 440;
      const h = container.clientHeight || 360;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    ro.observe(container);

    return () => {
      stopped = true;
      cancelAnimationFrame(rafId);
      ro.disconnect();
      orbit.dispose();
      envRT.dispose();
      disposeObjectTree(scene);
      renderer.dispose();
    };
  }, [isOpen]);

  // Rebuild 3D preview geometry whenever refinedParts change
  useEffect(() => {
    const holder = previewModelHolderRef.current;
    if (!holder) return;
    while (holder.children.length > 0) {
      const c = holder.children[0];
      holder.remove(c);
      disposeObjectTree(c);
    }
    if (refinedParts.length === 0) return;

    const built = buildFromCustomBlueprint(refinedParts);
    holder.add(built);

    // Frame camera smoothly to object height
    const box = new THREE.Box3().setFromObject(built);
    if (!box.isEmpty() && previewOrbitRef.current) {
      const center = box.getCenter(new THREE.Vector3());
      previewOrbitRef.current.target.copy(center);
      previewOrbitRef.current.update();
    }
  }, [refinedParts]);

  // Apply orthographic-like Front / Side / Rear / Elevated / Orbit camera views
  const setCameraView = (angle: CameraAngle) => {
    setActiveAngle(angle);
    const cam = previewCameraRef.current;
    const orbit = previewOrbitRef.current;
    if (!cam || !orbit) return;
    const t = orbit.target.clone();
    const dist = 6.8;
    if (angle === 'front') cam.position.set(t.x, t.y + 0.4, t.z + dist);
    else if (angle === 'side') cam.position.set(t.x + dist, t.y + 0.4, t.z);
    else if (angle === 'rear') cam.position.set(t.x, t.y + 0.4, t.z - dist);
    else if (angle === 'elevated') cam.position.set(t.x + 4.8, t.y + 4.2, t.z + 5.2);
    else cam.position.set(t.x + 5.5, t.y + 2.6, t.z + 5.5);
    orbit.update();
  };

  const handleFileUpload = (file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setReferenceDataUrl(reader.result);
        setReferenceMime(file.type || 'image/png');
        setErrorMsg(null);
      }
    };
    reader.readAsDataURL(file);
  };

  const runGeminiReconstruction = async () => {
    if (!referenceDataUrl) return;
    setIsReconstructing(true);
    setErrorMsg(null);

    try {
      const base64 = referenceDataUrl.includes(',')
        ? referenceDataUrl.split(',')[1]
        : referenceDataUrl;

      const resp = await fetch('/api/reconstruct-3d', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          imageBase64: base64,
          mimeType: referenceMime,
          reconstructionMode: mode,
          detailLevel,
          notes,
        }),
      });
      const payload = await resp.json();
      if (!resp.ok) {
        throw new Error(payload?.error || 'Gemini Vision reconstruction failed.');
      }

      const bp = payload.blueprint;
      if (!bp || !Array.isArray(bp.parts) || bp.parts.length === 0) {
        throw new Error('Blueprint did not contain valid 3D geometry parts.');
      }

      const validCat = CATALOG_CATEGORIES.includes(bp.category)
        ? (bp.category as CatalogCategory)
        : mode === 'organic'
          ? 'Vegetation'
          : mode === 'product'
            ? 'Furniture'
            : 'Buildings';

      setAssetName(bp.suggestedName || 'Reconstructed 3D Asset');
      setCategory(validCat);
      setDescription(bp.description || 'Multi-part 3D asset reconstructed from Creator reference.');
      setInferredSummary(
        bp.inferredGeometrySummary ||
          'Inferred architectural proportions, depth symmetry, and PBR finish contrast.'
      );
      setRawParts(bp.parts);
      setProviderUsed(payload.provider || 'gemini-4-hydrogen');
      setDepthScale(1.0);
      setOverallScale(1.0);
      setMetalnessShift(0);
      setRoughnessShift(0);
    } catch (err: unknown) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : 'Could not reach Gemini reconstruction endpoint. You can also run Local Pixel-Depth Reconstruction.'
      );
    } finally {
      setIsReconstructing(false);
    }
  };

  const runLocalReconstruction = async () => {
    if (!referenceDataUrl) return;
    setIsReconstructing(true);
    setErrorMsg(null);
    try {
      const res = await reconstructLocallyFromImage(referenceDataUrl, mode, depthScale);
      setAssetName(res.suggestedName);
      setCategory(res.category);
      setDescription(res.description);
      setInferredSummary(res.inferredGeometrySummary);
      setRawParts(res.parts);
      setProviderUsed('LeeWay Local Pixel-Depth Sculptor');
      setOverallScale(1.0);
      setMetalnessShift(0);
      setRoughnessShift(0);
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : 'Local reconstruction failed.');
    } finally {
      setIsReconstructing(false);
    }
  };

  const handleApproveAndRegister = () => {
    if (refinedParts.length === 0) return;

    const preview = buildFromCustomBlueprint(refinedParts);
    const box = new THREE.Box3().setFromObject(preview);
    const size = box.getSize(new THREE.Vector3());
    disposeObjectTree(preview);

    const id = `custom-${Date.now().toString(36)}`;
    const codeSuffix = String(Math.floor(100 + Math.random() * 899));
    const accent = refinedParts[0]?.color || '#f59e0b';

    const newSpec: CatalogAssetSpec = {
      id,
      catalogCode: `LW-REC-${codeSuffix}`,
      name: assetName.trim() || 'Reconstructed 3D Asset',
      category,
      status: 'Reconstructed',
      version: '1.0.0',
      description:
        description || 'Creator-approved multi-part 3D asset reconstructed from reference imagery.',
      dimensions: [
        Number(Math.max(0.5, size.x).toFixed(2)),
        Number(Math.max(0.5, size.y).toFixed(2)),
        Number(Math.max(0.5, size.z).toFixed(2)),
      ],
      defaultAnimation: 'static',
      defaultInteraction: 'inspect',
      collisionDefault: true,
      provenance: providerUsed || 'LeeWay Image-to-3D Studio',
      license: 'Creator Owned',
      accentHex: accent,
      variants: [
        {
          id: 'default',
          label: 'Reconstructed',
          primaryColor: accent,
          accentColor: '#f59e0b',
        },
      ],
      customBlueprint: {
        inferredGeometrySummary: inferredSummary,
        provider: providerUsed || 'Image-to-3D',
        parts: refinedParts,
        referenceThumbnailDataUrl: referenceDataUrl ?? undefined,
      },
    };

    onRegisterAsset(newSpec);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Image-to-3D Reconstruction Studio"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
    >
      <div className="w-full max-w-[1060px] max-h-[92vh] studio-panel-strong border rounded-xl overflow-hidden flex flex-col text-slate-100 shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-700/40 shrink-0">
          <div>
            <h2 className="font-display text-base font-semibold text-white">
              Image-to-3D Reconstruction Studio
            </h2>
            <p className="text-xs text-slate-400">
              Upload reference → Inspect & reconstruct multi-part 3D geometry → Review Front/Side/Rear/Elevated views → Register to Catalog
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-md text-slate-400 hover:text-white hover:bg-slate-800"
            aria-label="Close Image-to-3D Studio"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Two-column Workspace */}
        <div className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-12 overflow-y-auto studio-scroll">
          {/* Left Column: Reference Input & Generation Controls */}
          <div className="lg:col-span-5 p-5 border-b lg:border-b-0 lg:border-r border-slate-700/40 space-y-4">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-200">1. Reference Image</span>
                <label className="inline-flex items-center gap-1.5 text-xs font-medium text-amber-300 hover:text-amber-200 cursor-pointer">
                  <Upload className="w-3.5 h-3.5" />
                  <span>Upload PNG / JPG</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) handleFileUpload(f);
                    }}
                  />
                </label>
              </div>

              <div className="relative h-44 rounded-lg border border-slate-700/50 bg-slate-950/90 overflow-hidden flex items-center justify-center">
                {referenceDataUrl ? (
                  <img
                    src={referenceDataUrl}
                    alt="Uploaded 3D reconstruction reference"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-contain"
                  />
                ) : (
                  <div className="text-xs text-slate-500 flex flex-col items-center gap-2">
                    <ImagePlus className="w-6 h-6" />
                    <span>Upload an image or pick a studio test reference</span>
                  </div>
                )}
              </div>

              {/* Creator Approved Reference Presets */}
              <div className="space-y-1.5 text-[11px]">
                <div className="text-emerald-300/80 font-medium">Creator Reference Images:</div>
                <div className="flex flex-wrap items-center gap-1.5">
                  {CREATOR_REFERENCE_PRESETS.map((preset) => (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => void loadReferenceAsset(preset.url, preset.mode, preset.notes)}
                      className="px-2 py-1 rounded studio-surface border text-emerald-100 hover:text-amber-200 hover:border-amber-400/55 transition-colors"
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Reconstruction Mode */}
            <div className="space-y-2 pt-2 border-t border-slate-700/35">
              <div className="text-xs font-semibold text-slate-200">2. Reconstruction Method</div>
              <div className="grid grid-cols-3 gap-1.5">
                {(
                  [
                    ['architectural', 'Architectural'],
                    ['product', 'Furniture / Prop'],
                    ['organic', 'Organic'],
                  ] as const
                ).map(([val, label]) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => setMode(val)}
                    className={`py-1.5 px-2 rounded text-xs font-medium border transition-colors ${
                      mode === val
                        ? 'bg-amber-500/20 border-amber-500/60 text-amber-200'
                        : 'studio-surface text-slate-300 hover:text-white'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[11px] text-slate-400 mb-1">Geometry Detail</label>
                  <select
                    value={detailLevel}
                    onChange={(e) =>
                      setDetailLevel(e.target.value as 'standard' | 'medium' | 'high')
                    }
                    className="w-full px-2.5 py-1.5 rounded-md text-xs bg-slate-900/90 border border-slate-700/50 text-slate-100"
                  >
                    <option value="standard">Standard (6–9 parts)</option>
                    <option value="medium">Detailed (8–12 parts)</option>
                    <option value="high">Production (12–18 parts)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] text-slate-400 mb-1">Catalog Category</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as CatalogCategory)}
                    className="w-full px-2.5 py-1.5 rounded-md text-xs bg-slate-900/90 border border-slate-700/50 text-slate-100"
                  >
                    {CATALOG_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[11px] text-slate-400 mb-1">
                  Architectural / Material Notes (Optional)
                </label>
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="e.g. cantilevered timber soffit, glowing atrium windows"
                  className="w-full px-2.5 py-1.5 rounded-md text-xs bg-slate-900/90 border border-slate-700/50 text-white placeholder:text-slate-500"
                />
              </div>

              {/* Trigger Buttons */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                <button
                  type="button"
                  disabled={!referenceDataUrl || isReconstructing}
                  onClick={runGeminiReconstruction}
                  className="flex items-center justify-center gap-1.5 py-2 px-3 rounded-md text-xs font-semibold bg-amber-500 text-slate-950 hover:bg-amber-400 disabled:opacity-50 transition-colors"
                >
                  {isReconstructing ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Cpu className="w-3.5 h-3.5" />
                  )}
                  <span>Gemini 3D Blueprint</span>
                </button>
                <button
                  type="button"
                  disabled={!referenceDataUrl || isReconstructing}
                  onClick={runLocalReconstruction}
                  className="flex items-center justify-center gap-1.5 py-2 px-3 rounded-md text-xs font-medium studio-surface border text-slate-100 hover:border-sky-400/60 disabled:opacity-50 transition-colors"
                >
                  <Layers className="w-3.5 h-3.5" />
                  <span>Local Depth Sculpt</span>
                </button>
              </div>

              {errorMsg && (
                <div className="p-2.5 rounded-md bg-red-500/12 border border-red-500/35 text-[11px] text-red-200 leading-relaxed">
                  {errorMsg}
                </div>
              )}
            </div>

            {/* Inferred Geometry Documentation */}
            {inferredSummary && (
              <div className="p-3 rounded-md studio-surface border space-y-1">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="font-semibold text-amber-300">Inferred Geometry Report</span>
                  <span className="font-mono-data text-slate-400">
                    {refinedParts.length} 3D parts
                  </span>
                </div>
                <p className="text-[11px] text-slate-300 leading-relaxed">{inferredSummary}</p>
                {providerUsed && (
                  <div className="text-[10px] text-slate-400 font-mono-data pt-1">
                    Engine: {providerUsed}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Right Column: Live 3D Multi-View Inspection & Refinement */}
          <div className="lg:col-span-7 p-5 flex flex-col gap-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-semibold text-slate-200">
                3. Multi-View 3D Geometry Preview
              </span>
              <div className="flex items-center gap-1 p-0.5 rounded-md bg-slate-900/90 border border-slate-700/50">
                {(
                  [
                    ['front', 'Front'],
                    ['side', 'Side'],
                    ['rear', 'Rear'],
                    ['elevated', 'Elevated'],
                    ['orbit', '3D Orbit'],
                  ] as const
                ).map(([ang, label]) => (
                  <button
                    key={ang}
                    type="button"
                    onClick={() => setCameraView(ang)}
                    className={`px-2 py-1 rounded text-[11px] font-medium transition-colors ${
                      activeAngle === ang
                        ? 'bg-amber-500 text-slate-950 font-semibold'
                        : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            {/* Interactive 3D Canvas */}
            <div className="relative h-[300px] rounded-lg border border-slate-700/50 bg-[#090f1d] overflow-hidden">
              <div ref={previewMountRef} className="w-full h-full" />
              {refinedParts.length === 0 && (
                <div className="pointer-events-none absolute inset-0 flex items-center justify-center text-center p-6">
                  <div className="max-w-xs space-y-1.5">
                    <div className="text-xs font-medium text-slate-200">
                      Ready to reconstruct volumetric 3D geometry
                    </div>
                    <p className="text-[11px] text-slate-400">
                      Click <span className="text-amber-300">Gemini 3D Blueprint</span> or{' '}
                      <span className="text-sky-300">Local Depth Sculpt</span> to generate an actual multi-part 3D model you can inspect from every angle.
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* 4. Refinement Sliders & Catalog Registration */}
            <div className="space-y-3 pt-1">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-200">
                <Sliders className="w-3.5 h-3.5 text-amber-400" />
                <span>4. Refine & Approve for Permanent Catalog</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] text-slate-400 mb-1">Catalog Asset Name</label>
                  <input
                    type="text"
                    value={assetName}
                    onChange={(e) => setAssetName(e.target.value)}
                    className="w-full px-2.5 py-1.5 rounded-md text-xs bg-slate-900/90 border border-slate-700/50 text-white"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <div className="flex justify-between text-[11px] text-slate-400 mb-1">
                      <span>Depth Ratio</span>
                      <span className="font-mono-data text-slate-200">{depthScale.toFixed(2)}×</span>
                    </div>
                    <input
                      type="range"
                      min="0.5"
                      max="1.8"
                      step="0.05"
                      value={depthScale}
                      onChange={(e) => setDepthScale(parseFloat(e.target.value))}
                      className="w-full studio-slider"
                    />
                  </div>
                  <div>
                    <div className="flex justify-between text-[11px] text-slate-400 mb-1">
                      <span>Scale</span>
                      <span className="font-mono-data text-slate-200">{overallScale.toFixed(2)}×</span>
                    </div>
                    <input
                      type="range"
                      min="0.5"
                      max="2.0"
                      step="0.05"
                      value={overallScale}
                      onChange={(e) => setOverallScale(parseFloat(e.target.value))}
                      className="w-full studio-slider"
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <div className="flex justify-between text-[11px] text-slate-400 mb-1">
                    <span>Metalness Trim</span>
                    <span className="font-mono-data text-slate-200">
                      {metalnessShift >= 0 ? `+${metalnessShift.toFixed(2)}` : metalnessShift.toFixed(2)}
                    </span>
                  </div>
                  <input
                    type="range"
                    min="-0.5"
                    max="0.5"
                    step="0.05"
                    value={metalnessShift}
                    onChange={(e) => setMetalnessShift(parseFloat(e.target.value))}
                    className="w-full studio-slider"
                  />
                </div>
                <div>
                  <div className="flex justify-between text-[11px] text-slate-400 mb-1">
                    <span>Roughness Trim</span>
                    <span className="font-mono-data text-slate-200">
                      {roughnessShift >= 0 ? `+${roughnessShift.toFixed(2)}` : roughnessShift.toFixed(2)}
                    </span>
                  </div>
                  <input
                    type="range"
                    min="-0.4"
                    max="0.4"
                    step="0.05"
                    value={roughnessShift}
                    onChange={(e) => setRoughnessShift(parseFloat(e.target.value))}
                    className="w-full studio-slider"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between px-5 py-3 border-t border-slate-700/40 shrink-0">
          <span className="text-[11px] text-slate-400">
            Approved assets enter your reusable Object Catalog and can be exported as portable GLB.
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-3.5 py-2 rounded-md text-xs font-medium text-slate-300 hover:text-white hover:bg-slate-800"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={refinedParts.length === 0}
              onClick={handleApproveAndRegister}
              className="flex items-center gap-1.5 px-4 py-2 rounded-md text-xs font-semibold bg-amber-500 text-slate-950 hover:bg-amber-400 disabled:opacity-40 transition-colors"
            >
              <Check className="w-3.5 h-3.5" />
              <span>Approve & Register Asset</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
