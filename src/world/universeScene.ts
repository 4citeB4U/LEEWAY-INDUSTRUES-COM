/*
LEEWAY HEADER — DO NOT REMOVE
REGION: LEEWAY.ECOSYSTEM.SCENE
TAG: LEEWAY.ECOSYSTEM.SCENE.UNIVERSE_CONTROLLER
5WH:
WHAT = Control the Three.js camera, Motherboard overview, and independent world lifecycle.
WHY = Provide consistent navigation and scene transitions across the ecosystem.
WHO = LeeWay Sovereign Ecosystem application under Creator authority.
WHERE = src/world/universeScene.ts
WHEN = 2026-11-30
HOW = Coordinate typed camera, renderer, controls, world builders, and callbacks.
LICENSE = No license declaration is present in this repository.
*/

import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { SyntheticLightform } from '../ecosystem/lightformEngine';
import { WorldDefinition, WorldRecoveryPoint } from '../ecosystem/worldEngine';
import { createCosmicBackdrop, shouldRotateCosmicLayers } from '../voxel/cosmicBackdrop';
import { ComponentSpec } from './componentSpecs';
import {
  createLeeWayAssetInstance,
  createLeeWayCatalogAsset,
  LEEWAY_ASSET_SPECS,
  LEEWAY_ASSET_VERSION,
  LeeWayAssetId,
  WorldAssetInstanceRecord,
  WorldAssetPlacementOptions,
} from './assetCatalog';
import { disposeGroupResources } from './entityBuilder';
import {
  IndependentWorldHandle,
  WorldFacilityHit,
  createIndependentWorld,
} from './independentWorldBuilder';
import { createMotherboard } from './motherboardBuilder';
import {
  clampPositionToWorld,
  resolveObstacleCollision,
  terrainHeightAt,
} from './navigationPhysics';

export type CameraPresetId = 'hero' | 'isometric' | 'top' | 'macro';

export interface UniverseCallbacks {
  onEnterWorld?: (world: WorldDefinition | null) => void;
  onManualNavigation?: () => void;
  onGatewayDenied?: (world: WorldDefinition, reason: string) => void;
  onHoverGateway?: (world: WorldDefinition | null) => void;
  onSelectFacility?: (hit: WorldFacilityHit | null) => void;
  onHoverFacility?: (hit: WorldFacilityHit | null) => void;
  onSelectComponent?: (spec: ComponentSpec | null) => void;
  onHoverComponent?: (spec: ComponentSpec | null) => void;
  onSelectLightform?: (lf: SyntheticLightform | null) => void;
  onHoverLightform?: (lf: SyntheticLightform | null) => void;
  onFlightModeChange?: (flying: boolean) => void;
  onSaveRecovery?: (worldId: string, point: WorldRecoveryPoint) => void;
  onContextLost?: (lost: boolean) => void;
}

export interface UniverseSceneController {
  setCameraPreset: (preset: CameraPresetId) => void;
  focusWorld: (appId: string) => void;
  clearWorldFocus: () => void;
  enterWorld: (world: WorldDefinition, recoveryPoint?: WorldRecoveryPoint) => void;
  exitToOverworld: () => void;
  syncEcosystem: (
    worlds: WorldDefinition[],
    lightforms: SyntheticLightform[],
    isCreator: boolean,
  ) => void;
  toggleFlightMode: () => boolean;
  setExplode: (amount: number) => void;
  setPulseEnabled: (enabled: boolean) => void;
  setGlowIntensity: (high: boolean) => void;
  setAutoRotate: (enabled: boolean) => void;
  placeAsset: (
    assetId: LeeWayAssetId,
    rotationDegrees: number,
    options?: WorldAssetPlacementOptions,
  ) => WorldAssetInstanceRecord | null;
  addWorldAssetInstance: (instance: WorldAssetInstanceRecord) => boolean;
  loadWorldAssetInstances: (instances: WorldAssetInstanceRecord[]) => void;
  updateWorldAssetInstance: (
    instance: WorldAssetInstanceRecord,
  ) => WorldAssetInstanceRecord | null;
  removeWorldAssetInstance: (instanceId: string) => WorldAssetInstanceRecord | null;
  undoLastPlacedAsset: () => WorldAssetInstanceRecord | null;
  captureSnapshot: () => string | null;
  dispose: () => void;
}

// Pre-allocated math helpers
const _raycaster = new THREE.Raycaster();
const _mouse = new THREE.Vector2();
const _targetCamPos = new THREE.Vector3();
const _targetCtrlTarget = new THREE.Vector3();
const _forward = new THREE.Vector3();
const _right = new THREE.Vector3();
const _moveDelta = new THREE.Vector3();
const _camOffset = new THREE.Vector3();
const OVERWORLD_CAMERA_FOV = 110;
const WORLD_CAMERA_FOV = 80;

const CAMERA_PRESETS: Record<
  CameraPresetId,
  { pos: [number, number, number]; target: [number, number, number] }
> = {
  hero: { pos: [0, 32, 50], target: [0, 0.5, -1] },
  isometric: { pos: [44, 38, 44], target: [0, 1, 0] },
  top: { pos: [286, 478, 478], target: [0, 0, 0] },
  macro: { pos: [12, 10, 18], target: [0, 1.2, 0] },
};

function detectSoftwareWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

export function createUniverseScene(
  container: HTMLElement,
  initialWorlds: WorldDefinition[],
  initialLightforms: SyntheticLightform[],
  initialIsCreator: boolean,
  callbacks: UniverseCallbacks = {},
): UniverseSceneController {
  const isSoftwareGl = detectSoftwareWebGL();
  const width = container.clientWidth || window.innerWidth;
  const height = container.clientHeight || window.innerHeight;

  const scene = new THREE.Scene();
  const overworldBg = new THREE.Color(0x020408);
  scene.background = overworldBg.clone();
  scene.fog = new THREE.FogExp2(0x020408, 0.0014);

  const aspect = width / height;
  const initialCameraScale =
    aspect < 1.15 ? Math.min(1.8, 1.15 / Math.max(aspect, 0.5)) : 1;
  const camera = new THREE.PerspectiveCamera(OVERWORLD_CAMERA_FOV, aspect, 0.25, 1800);
  camera.position.set(
    CAMERA_PRESETS.hero.pos[0] * initialCameraScale,
    CAMERA_PRESETS.hero.pos[1] * initialCameraScale,
    CAMERA_PRESETS.hero.pos[2] * initialCameraScale,
  );

  const renderer = new THREE.WebGLRenderer({
    antialias: !isSoftwareGl,
    powerPreference: 'high-performance',
  });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.92;
  renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
  renderer.setSize(width, height);
  renderer.shadowMap.enabled = !isSoftwareGl;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  container.appendChild(renderer.domElement);

  const pmremGenerator = new THREE.PMREMGenerator(renderer);
  const roomEnv = new RoomEnvironment();
  const envRT = pmremGenerator.fromScene(roomEnv, 0.04);
  scene.environment = envRT.texture;
  scene.environmentIntensity = 0.32;
  roomEnv.dispose();
  pmremGenerator.dispose();

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = !isSoftwareGl;
  controls.dampingFactor = 0.08;
  controls.target.set(...CAMERA_PRESETS.hero.target);
  controls.minDistance = 8;
  controls.maxDistance = 1200;
  controls.maxPolarAngle = Math.PI * 0.49;
  controls.minPolarAngle = 0.005;

  // Calibrated Lighting Rig
  const ambientLight = new THREE.AmbientLight(0x557755, 0.52);
  scene.add(ambientLight);

  const hemiLight = new THREE.HemisphereLight(0x93c5fd, 0x052e16, 0.35);
  scene.add(hemiLight);

  const keyLight = new THREE.DirectionalLight(0xfffbeb, 0.88);
  keyLight.position.set(24, 48, 28);
  keyLight.castShadow = !isSoftwareGl;
  keyLight.shadow.mapSize.set(2048, 2048);
  keyLight.shadow.camera.near = 5;
  keyLight.shadow.camera.far = 185;
  keyLight.shadow.camera.left = -58;
  keyLight.shadow.camera.right = 58;
  keyLight.shadow.camera.top = 58;
  keyLight.shadow.camera.bottom = -58;
  keyLight.shadow.bias = -0.0005;
  keyLight.shadow.normalBias = 0.02;
  scene.add(keyLight);

  const moonFillLight = new THREE.DirectionalLight(0x93c5fd, 0.3);
  moonFillLight.position.set(-40, 32, -45);
  scene.add(moonFillLight);

  const pcbTopLight = new THREE.DirectionalLight(0x22c55e, 0.28);
  pcbTopLight.position.set(0, 50, 0);
  scene.add(pcbTopLight);

  const underGlow = new THREE.PointLight(0x10b981, 0.85, 60, 1.5);
  underGlow.position.set(0, -10, 0);
  scene.add(underGlow);

  // Persistent Cosmic Backdrop (Sun, Moon, Starfields) & Motherboard
  const cosmic = createCosmicBackdrop();
  scene.add(cosmic.group);

  const maxAniso = renderer.capabilities.getMaxAnisotropy();
  let currentWorlds = initialWorlds;
  let currentLightforms = initialLightforms;
  let currentIsCreator = initialIsCreator;

  const motherboard = createMotherboard(
    maxAniso,
    currentWorlds,
    currentLightforms,
    currentIsCreator,
  );
  scene.add(motherboard.group);

  const clearWorldFocus = () => {
    for (const mesh of motherboard.clickableDomeMeshes) {
      if (
        !(mesh instanceof THREE.Mesh) ||
        !(mesh.material instanceof THREE.MeshPhysicalMaterial)
      ) {
        continue;
      }
      const material = mesh.material;
      material.emissive.setHex(0x000000);
      material.emissiveIntensity = 0;
    }
  };

  // Explorer Avatar Beacon shown inside independent 3D worlds
  const explorerGroup = new THREE.Group();
  const explorerCoreGeo = new THREE.OctahedronGeometry(0.55, 0);
  const explorerCoreMat = new THREE.MeshStandardMaterial({
    color: 0x22d3ee,
    emissive: 0x22d3ee,
    emissiveIntensity: 0.9,
    roughness: 0.2,
    metalness: 0.5,
  });
  const explorerCore = new THREE.Mesh(explorerCoreGeo, explorerCoreMat);
  explorerCore.position.y = 1.1;
  const explorerRingGeo = new THREE.TorusGeometry(0.75, 0.07, 8, 24);
  explorerRingGeo.rotateX(Math.PI / 2);
  const explorerRingMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });
  const explorerRing = new THREE.Mesh(explorerRingGeo, explorerRingMat);
  explorerRing.position.y = 0.22;
  explorerGroup.add(explorerCore, explorerRing);
  explorerGroup.visible = false;
  scene.add(explorerGroup);

  // Post-Processing Composer
  let composer: EffectComposer | null = null;
  let bloomPass: UnrealBloomPass | null = null;
  let useBloomComposer = false;
  if (!isSoftwareGl) {
    composer = new EffectComposer(renderer);
    composer.addPass(new RenderPass(scene, camera));
    bloomPass = new UnrealBloomPass(new THREE.Vector2(width, height), 0.16, 0.22, 1.12);
    composer.addPass(bloomPass);
    composer.addPass(new OutputPass());
    renderer.compile(scene, camera);
  }

  // Dual Scene Mode State ('motherboard' vs active independent 'world')
  let activeWorld: WorldDefinition | null = null;
  let activeWorldHandle: IndependentWorldHandle | null = null;
  let isFlying = false;
  const playerPos = new THREE.Vector3(0, 2.2, 36);
  let lastSavedRecoveryTime = 0;
  const placedAssets: Array<{ group: THREE.Group; record: WorldAssetInstanceRecord }> = [];

  let targetExplode = 0;
  let currentExplode = 0;
  let autoRotate = false;
  let isTransitioningCamera = false;
  let frameId = 0;
  let disposed = false;

  const keysPressed = new Set<string>();

  const persistRecoveryNow = () => {
    if (!activeWorld) return;
    callbacks.onSaveRecovery?.(activeWorld.worldId, {
      x: Number(playerPos.x.toFixed(2)),
      y: Number(playerPos.y.toFixed(2)),
      z: Number(playerPos.z.toFixed(2)),
      yaw: Number(explorerGroup.rotation.y.toFixed(3)),
    });
  };

  const clearPlacedAssets = () => {
    for (const placed of placedAssets) {
      placed.group.parent?.remove(placed.group);
      disposeGroupResources(placed.group);
    }
    placedAssets.length = 0;
  };

  const unmountActiveWorld = () => {
    if (activeWorld) {
      persistRecoveryNow();
    }
    clearPlacedAssets();
    if (activeWorldHandle) {
      scene.remove(activeWorldHandle.group);
      activeWorldHandle.dispose();
      activeWorldHandle = null;
    }
    activeWorld = null;
    explorerGroup.visible = false;
    motherboard.group.visible = true;
    pcbTopLight.visible = true;
    underGlow.visible = true;

    scene.background = overworldBg.clone();
    scene.fog = new THREE.FogExp2(0x020408, 0.0014);
    ambientLight.color.setHex(0x557755);
    ambientLight.intensity = 0.52;
    hemiLight.color.setHex(0x93c5fd);
    hemiLight.groundColor.setHex(0x052e16);
    hemiLight.intensity = 0.35;

    controls.minDistance = 8;
    controls.maxDistance = 1200;
    controls.maxPolarAngle = Math.PI * 0.49;

    if (isFlying) {
      isFlying = false;
      callbacks.onFlightModeChange?.(false);
    }
  };

  const enterWorldInternal = (
    world: WorldDefinition,
    recoveryPoint?: WorldRecoveryPoint,
  ) => {
    if (world.accessControl === 'creator' && !currentIsCreator) {
      callbacks.onGatewayDenied?.(
        world,
        `Authorization Denied: ${world.worldDesignation} requires an active Creator session.`,
      );
      return;
    }
    if (world.status === 'archived') {
      callbacks.onGatewayDenied?.(world, `${world.worldDesignation} is currently archived.`);
      return;
    }

    // Tear down any previous independent world scene cleanly
    if (activeWorldHandle) {
      if (activeWorld) persistRecoveryNow();
      clearPlacedAssets();
      scene.remove(activeWorldHandle.group);
      activeWorldHandle.dispose();
      activeWorldHandle = null;
    }

    // Switch completely out of Motherboard overview into the independent World scene
    motherboard.group.visible = false;
    pcbTopLight.visible = false;
    underGlow.visible = false;

    activeWorld = world;
    activeWorldHandle = createIndependentWorld(
      world,
      currentLightforms,
      maxAniso,
      isSoftwareGl,
    );
    scene.add(activeWorldHandle.group);
    camera.fov = WORLD_CAMERA_FOV;
    camera.updateProjectionMatrix();

    // Apply dedicated world atmosphere & horizon fog
    const { visualIdentity, navigationBounds, terrainConfig } = world;
    scene.background = new THREE.Color(visualIdentity.skyTopColor);
    scene.fog = new THREE.FogExp2(visualIdentity.fogColor, visualIdentity.fogDensity);
    ambientLight.color.setHex(0xcbd5e1);
    ambientLight.intensity = 0.65;
    hemiLight.color.setHex(visualIdentity.skyHorizonColor);
    hemiLight.groundColor.setHex(visualIdentity.terrainPrimary);
    hemiLight.intensity = 0.62;

    // Resolve starting / recovered explorer coordinates safely inside terrain + bounds
    const startPt = recoveryPoint ?? world.entranceLocation;
    const colSafe = resolveObstacleCollision(
      startPt.x,
      startPt.z,
      startPt.y,
      activeWorldHandle.obstacles,
    );
    const clampedStart = clampPositionToWorld(
      colSafe.x,
      startPt.y,
      colSafe.z,
      navigationBounds,
      terrainConfig,
    );
    playerPos.set(clampedStart.x, clampedStart.y, clampedStart.z);
    explorerGroup.position.set(
      playerPos.x,
      Math.max(0.15, terrainHeightAt(playerPos.x, playerPos.z, terrainConfig)),
      playerPos.z,
    );
    if (clampedStart.y > terrainHeightAt(playerPos.x, playerPos.z, terrainConfig) + 3.2) {
      isFlying = true;
      callbacks.onFlightModeChange?.(true);
    } else {
      isFlying = false;
      callbacks.onFlightModeChange?.(false);
    }
    explorerCoreMat.color.setHex(visualIdentity.accentColor);
    explorerCoreMat.emissive.setHex(visualIdentity.accentColor);
    explorerGroup.rotation.y = startPt.yaw ?? 0;
    explorerGroup.visible = true;

    controls.minDistance = navigationBounds.minZoomDistance;
    controls.maxDistance = navigationBounds.maxZoomDistance;
    controls.maxPolarAngle = Math.PI * 0.47;

    controls.target.set(playerPos.x, playerPos.y + 1.4, playerPos.z);
    const camClamped = clampPositionToWorld(
      playerPos.x,
      playerPos.y + 3.5,
      playerPos.z + 18,
      navigationBounds,
      terrainConfig,
    );
    camera.position.set(camClamped.x, camClamped.y, camClamped.z);
    controls.update();
    isTransitioningCamera = false;

    callbacks.onSelectComponent?.(null);
    callbacks.onSelectFacility?.(null);
    callbacks.onSelectLightform?.(null);
    callbacks.onEnterWorld?.(world);
  };

  const onControlsStart = () => {
    isTransitioningCamera = false;
    callbacks.onManualNavigation?.();
  };
  controls.addEventListener('start', onControlsStart);

  const onKeyDown = (e: KeyboardEvent) => {
    if (
      document.activeElement instanceof HTMLInputElement ||
      document.activeElement instanceof HTMLTextAreaElement ||
      document.activeElement instanceof HTMLSelectElement
    ) {
      return;
    }

    if (e.code === 'KeyF' && !e.repeat && activeWorld) {
      isFlying = !isFlying;
      callbacks.onFlightModeChange?.(isFlying);
      return;
    }

    keysPressed.add(e.code);
    if (
      ['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(
        e.code,
      )
    ) {
      isTransitioningCamera = false;
      callbacks.onManualNavigation?.();
    }
  };

  const onKeyUp = (e: KeyboardEvent) => {
    keysPressed.delete(e.code);
  };

  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);

  // Raycasting
  let lastRaycastTime = 0;
  let pointerDownPos = { x: 0, y: 0 };

  interface HitResult {
    lightform: SyntheticLightform | null;
    facility: WorldFacilityHit | null;
    gateway: WorldDefinition | null;
    component: ComponentSpec | null;
  }

  const resolveHit = (clientX: number, clientY: number): HitResult => {
    const rect = renderer.domElement.getBoundingClientRect();
    _mouse.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    _mouse.y = -((clientY - rect.top) / rect.height) * 2 + 1;

    _raycaster.layers.set(1);
    _raycaster.setFromCamera(_mouse, camera);

    if (activeWorld && activeWorldHandle) {
      // Inside an independent World: Motherboard is completely inactive
      const lfHits = _raycaster.intersectObjects(activeWorldHandle.clickableLightformMeshes, false);
      if (lfHits.length > 0) {
        const lf = activeWorldHandle.resolveLightform(lfHits[0].object);
        if (lf) return { lightform: lf, facility: null, gateway: null, component: null };
      }

      const facHits = _raycaster.intersectObjects(activeWorldHandle.clickableFacilityMeshes, false);
      if (facHits.length > 0) {
        const hit = activeWorldHandle.resolveFacility(facHits[0].object);
        if (hit) return { lightform: null, facility: hit, gateway: null, component: null };
      }

      return { lightform: null, facility: null, gateway: null, component: null };
    }

    // Overworld Motherboard mode: prioritize Lightforms -> Gateway Domes -> Hardware Components
    const boardLfHits = _raycaster.intersectObjects(motherboard.clickableLightformMeshes, false);
    if (boardLfHits.length > 0) {
      const lf = motherboard.resolveLightform(boardLfHits[0].object);
      if (lf) return { lightform: lf, facility: null, gateway: null, component: null };
    }

    const domeHits = _raycaster.intersectObjects(motherboard.clickableDomeMeshes, false);
    if (domeHits.length > 0) {
      const gw = motherboard.resolveWorldGateway(domeHits[0].object);
      if (gw) return { lightform: null, facility: null, gateway: gw, component: null };
    }

    const compHits = _raycaster.intersectObjects(motherboard.clickableMeshes, false);
    if (compHits.length > 0) {
      const comp = motherboard.resolveComponent(compHits[0].object);
      if (comp) return { lightform: null, facility: null, gateway: null, component: comp };
    }

    return { lightform: null, facility: null, gateway: null, component: null };
  };

  const onPointerDown = (e: PointerEvent) => {
    pointerDownPos = { x: e.clientX, y: e.clientY };
  };

  const onPointerUp = (e: PointerEvent) => {
    const dx = e.clientX - pointerDownPos.x;
    const dy = e.clientY - pointerDownPos.y;
    if (dx * dx + dy * dy > 64) return;

    const res = resolveHit(e.clientX, e.clientY);
    if (res.lightform) {
      callbacks.onSelectLightform?.(res.lightform);
    } else if (res.facility) {
      callbacks.onSelectFacility?.(res.facility);
    } else if (res.gateway) {
      enterWorldInternal(res.gateway);
    } else if (res.component) {
      callbacks.onSelectComponent?.(res.component);
    }
  };

  const onPointerMove = (e: PointerEvent) => {
    const now = performance.now();
    if (now - lastRaycastTime < 55) return;
    lastRaycastTime = now;

    const res = resolveHit(e.clientX, e.clientY);
    renderer.domElement.style.cursor =
      res.lightform || res.facility || res.gateway || res.component ? 'pointer' : 'grab';
    callbacks.onHoverLightform?.(res.lightform);
    callbacks.onHoverFacility?.(res.facility);
    callbacks.onHoverGateway?.(res.gateway);
    callbacks.onHoverComponent?.(res.component);
  };

  renderer.domElement.addEventListener('pointerdown', onPointerDown);
  renderer.domElement.addEventListener('pointerup', onPointerUp);
  renderer.domElement.addEventListener('pointermove', onPointerMove);

  const onContextLost = (e: Event) => {
    e.preventDefault();
    callbacks.onContextLost?.(true);
  };
  const onContextRestored = () => {
    callbacks.onContextLost?.(false);
  };
  renderer.domElement.addEventListener('webglcontextlost', onContextLost);
  renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);

  const onResize = () => {
    if (disposed) return;
    const w = container.clientWidth || window.innerWidth;
    const h = container.clientHeight || window.innerHeight;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
    if (composer) composer.setSize(w, h);
    if (bloomPass) bloomPass.resolution.set(w, h);
  };
  window.addEventListener('resize', onResize);

  function afterDraw(cb: () => void) {
    if (disposed) return;
    const gl = renderer.getContext() as WebGL2RenderingContext;
    const sync = gl.fenceSync ? gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0) : null;
    if (!sync) {
      frameId = window.setTimeout(cb, 80);
      return;
    }
    gl.flush();
    const poll = () => {
      if (disposed) {
        gl.deleteSync(sync);
        return;
      }
      const state = gl.getSyncParameter(sync, gl.SYNC_STATUS);
      if (state === gl.UNSIGNALED) {
        frameId = window.setTimeout(poll, 5);
      } else {
        gl.deleteSync(sync);
        frameId = window.setTimeout(cb, 80);
      }
    };
    frameId = window.setTimeout(poll, 5);
  }

  const clock = new THREE.Clock();

  function tick() {
    if (disposed) return;
    const delta = Math.min(clock.getDelta(), 0.1);
    const elapsed = clock.elapsedTime;

    if (activeWorld && activeWorldHandle) {
      activeWorldHandle.update(delta, elapsed);
      explorerCore.rotation.y += delta * 2.1;
      explorerRing.rotation.z += delta * 1.6;

      // Full World Navigation: Walking (WASD/Arrows), Running (Shift), Flight (F + Space/E/C/Q)
      const isRunning = keysPressed.has('ShiftLeft') || keysPressed.has('ShiftRight');
      const moveSpeed = (isFlying ? 24 : isRunning ? 16 : 9.5) * delta;

      camera.getWorldDirection(_forward);
      _forward.y = 0;
      if (_forward.lengthSq() > 0.0001) _forward.normalize();
      _right.crossVectors(_forward, camera.up).normalize();
      _moveDelta.set(0, 0, 0);

      if (keysPressed.has('KeyW') || keysPressed.has('ArrowUp'))
        _moveDelta.addScaledVector(_forward, moveSpeed);
      if (keysPressed.has('KeyS') || keysPressed.has('ArrowDown'))
        _moveDelta.addScaledVector(_forward, -moveSpeed);
      if (keysPressed.has('KeyD') || keysPressed.has('ArrowRight'))
        _moveDelta.addScaledVector(_right, moveSpeed);
      if (keysPressed.has('KeyA') || keysPressed.has('ArrowLeft'))
        _moveDelta.addScaledVector(_right, -moveSpeed);

      if (isFlying) {
        if (keysPressed.has('Space') || keysPressed.has('KeyE')) _moveDelta.y += moveSpeed * 0.75;
        if (keysPressed.has('KeyC') || keysPressed.has('KeyQ')) _moveDelta.y -= moveSpeed * 0.75;
      }

      if (_moveDelta.lengthSq() > 0) {
        const nextX = playerPos.x + _moveDelta.x;
        const nextZ = playerPos.z + _moveDelta.z;
        const groundY = terrainHeightAt(nextX, nextZ, activeWorld.terrainConfig);
        const nextY = isFlying ? playerPos.y + _moveDelta.y : groundY + 1.85;

        const collided = resolveObstacleCollision(
          nextX,
          nextZ,
          nextY,
          activeWorldHandle.obstacles,
        );
        const clamped = clampPositionToWorld(
          collided.x,
          nextY,
          collided.z,
          activeWorld.navigationBounds,
          activeWorld.terrainConfig,
        );

        const actualDx = clamped.x - playerPos.x;
        const actualDy = clamped.y - playerPos.y;
        const actualDz = clamped.z - playerPos.z;

        playerPos.set(clamped.x, clamped.y, clamped.z);
        controls.target.set(playerPos.x, playerPos.y + 1.2, playerPos.z);
        camera.position.x += actualDx;
        camera.position.y += actualDy;
        camera.position.z += actualDz;

        if (Math.hypot(actualDx, actualDz) > 0.001) {
          explorerGroup.rotation.y = Math.atan2(actualDx, actualDz);
        }
        explorerGroup.position.set(
          playerPos.x,
          isFlying
            ? playerPos.y - 1.1
            : terrainHeightAt(playerPos.x, playerPos.z, activeWorld.terrainConfig) + 0.15,
          playerPos.z,
        );

        if (elapsed - lastSavedRecoveryTime > 1.5) {
          lastSavedRecoveryTime = elapsed;
          persistRecoveryNow();
        }
      }

      controls.autoRotate = !isSoftwareGl && autoRotate;
      controls.autoRotateSpeed = -0.5;
      controls.update();

      // Strict Camera & Target Boundary Clamping so Scroll/Zoom/Orbit never escape world bounds
      const clampedTarget = clampPositionToWorld(
        controls.target.x,
        controls.target.y,
        controls.target.z,
        activeWorld.navigationBounds,
        activeWorld.terrainConfig,
      );
      controls.target.set(clampedTarget.x, clampedTarget.y, clampedTarget.z);

      const clampedCam = clampPositionToWorld(
        camera.position.x,
        camera.position.y,
        camera.position.z,
        activeWorld.navigationBounds,
        activeWorld.terrainConfig,
      );
      camera.position.set(clampedCam.x, clampedCam.y, clampedCam.z);
    } else {
      // Overworld Motherboard mode
      motherboard.update(delta, elapsed);

      if (keysPressed.size > 0) {
        const speed = 22 * delta;
        camera.getWorldDirection(_forward);
        _forward.y = 0;
        if (_forward.lengthSq() > 0.0001) _forward.normalize();
        _right.crossVectors(_forward, camera.up).normalize();
        _moveDelta.set(0, 0, 0);

        if (keysPressed.has('KeyW') || keysPressed.has('ArrowUp'))
          _moveDelta.addScaledVector(_forward, speed);
        if (keysPressed.has('KeyS') || keysPressed.has('ArrowDown'))
          _moveDelta.addScaledVector(_forward, -speed);
        if (keysPressed.has('KeyD') || keysPressed.has('ArrowRight'))
          _moveDelta.addScaledVector(_right, speed);
        if (keysPressed.has('KeyA') || keysPressed.has('ArrowLeft'))
          _moveDelta.addScaledVector(_right, -speed);
        if (keysPressed.has('KeyE') || keysPressed.has('Space')) _moveDelta.y += speed * 0.6;
        if (keysPressed.has('KeyQ') || keysPressed.has('KeyC')) _moveDelta.y -= speed * 0.6;

        if (_moveDelta.lengthSq() > 0) {
          camera.position.add(_moveDelta);
          controls.target.add(_moveDelta);
          camera.position.y = Math.max(1.5, Math.min(130, camera.position.y));
          // Keep overworld camera within generous outer orbital envelope
          const camDist = Math.hypot(camera.position.x, camera.position.z);
          if (camDist > 125) {
            const s = 125 / camDist;
            camera.position.x *= s;
            camera.position.z *= s;
            controls.target.x *= s;
            controls.target.z *= s;
          }
        }
      }

      if (isTransitioningCamera) {
        camera.position.x = THREE.MathUtils.damp(camera.position.x, _targetCamPos.x, 5.2, delta);
        camera.position.y = THREE.MathUtils.damp(camera.position.y, _targetCamPos.y, 5.2, delta);
        camera.position.z = THREE.MathUtils.damp(camera.position.z, _targetCamPos.z, 5.2, delta);

        controls.target.x = THREE.MathUtils.damp(controls.target.x, _targetCtrlTarget.x, 5.2, delta);
        controls.target.y = THREE.MathUtils.damp(controls.target.y, _targetCtrlTarget.y, 5.2, delta);
        controls.target.z = THREE.MathUtils.damp(controls.target.z, _targetCtrlTarget.z, 5.2, delta);

        if (
          camera.position.distanceToSquared(_targetCamPos) < 0.008 &&
          controls.target.distanceToSquared(_targetCtrlTarget) < 0.008
        ) {
          camera.position.copy(_targetCamPos);
          controls.target.copy(_targetCtrlTarget);
          isTransitioningCamera = false;
        }
      }

      if (Math.abs(currentExplode - targetExplode) > 0.0005) {
        currentExplode = THREE.MathUtils.damp(currentExplode, targetExplode, 7.5, delta);
        if (Math.abs(currentExplode - targetExplode) <= 0.0005) {
          currentExplode = targetExplode;
        }
        motherboard.setExplode(currentExplode);
      }

      controls.autoRotate = !isSoftwareGl && autoRotate && !isTransitioningCamera;
      controls.autoRotateSpeed = -0.75;
      controls.update();
    }

    const cameraDistance = camera.position.distanceTo(controls.target);
    const rotateDistantLayers =
      autoRotate && shouldRotateCosmicLayers(cameraDistance, activeWorld !== null);
    cosmic.update(delta, elapsed, rotateDistantLayers);
    keyLight.position.copy(cosmic.sunWorldPos).multiplyScalar(0.65);
    keyLight.position.y = Math.max(28, keyLight.position.y);
    moonFillLight.position.copy(cosmic.moonWorldPos).multiplyScalar(0.65);

    // Unused variable guard kept clean
    void _camOffset;

    if (useBloomComposer && composer && !isSoftwareGl) {
      composer.render();
    } else {
      renderer.render(scene, camera);
    }

    if (isSoftwareGl) {
      afterDraw(tick);
    } else {
      frameId = requestAnimationFrame(tick);
    }
  }

  tick();

  return {
    setCameraPreset(preset: CameraPresetId) {
      unmountActiveWorld();
      callbacks.onEnterWorld?.(null);
      clearWorldFocus();

      const cfg = CAMERA_PRESETS[preset];
      camera.fov = OVERWORLD_CAMERA_FOV;
      camera.updateProjectionMatrix();
      const curAspect =
        (container.clientWidth || window.innerWidth) /
        (container.clientHeight || window.innerHeight);
      const distScale =
        preset !== 'macro' && preset !== 'top' && curAspect < 1.15
          ? Math.min(1.8, 1.15 / Math.max(curAspect, 0.5))
          : 1;
      _targetCamPos.set(
        cfg.pos[0] * distScale,
        cfg.pos[1] * distScale,
        cfg.pos[2] * distScale,
      );
      _targetCtrlTarget.set(...cfg.target);
      isTransitioningCamera = true;
    },

    focusWorld(appId: string) {
      clearWorldFocus();
      const world = currentWorlds.find((candidate) => candidate.appId === appId);
      if (!world) return;

      const mesh = motherboard.clickableDomeMeshes.find(
        (candidate) => motherboard.resolveWorldGateway(candidate)?.appId === appId,
      );
      if (
        mesh instanceof THREE.Mesh &&
        mesh.material instanceof THREE.MeshPhysicalMaterial
      ) {
        const material = mesh.material;
        material.emissive.setHex(world.visualIdentity.accentColor);
        material.emissiveIntensity = 0.9;
      }

      if (
        activeWorld ||
        (typeof window !== 'undefined' &&
          window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)
      ) {
        return;
      }

      const focusTarget = new THREE.Vector3(world.gatewayCoords.wx, 0, world.gatewayCoords.wz);
      _camOffset.copy(camera.position).sub(controls.target);
      _targetCtrlTarget.copy(focusTarget);
      _targetCamPos.copy(focusTarget).add(_camOffset);
      isTransitioningCamera = true;
    },

    clearWorldFocus,

    enterWorld(world: WorldDefinition, recoveryPoint?: WorldRecoveryPoint) {
      enterWorldInternal(world, recoveryPoint);
    },

    exitToOverworld() {
      this.setCameraPreset('hero');
    },

    syncEcosystem(
      worlds: WorldDefinition[],
      lightforms: SyntheticLightform[],
      isCreator: boolean,
    ) {
      currentWorlds = worlds;
      currentLightforms = lightforms;
      currentIsCreator = isCreator;
      motherboard.syncDynamicEcosystem(worlds, lightforms, isCreator);

      if (activeWorld) {
        const updatedWorld = worlds.find((w) => w.worldId === activeWorld?.worldId);
        if (!updatedWorld || updatedWorld.status === 'archived') {
          this.exitToOverworld();
          return;
        }
        if (updatedWorld.accessControl === 'creator' && !isCreator) {
          this.exitToOverworld();
          return;
        }
        // Remount active world quietly at current explorer coordinates so newly transferred Lightforms appear live!
        const curPt: WorldRecoveryPoint = {
          x: playerPos.x,
          y: playerPos.y,
          z: playerPos.z,
          yaw: explorerGroup.rotation.y,
        };
        const savedPlacements = placedAssets.map((placed) => placed.record);
        clearPlacedAssets();
        if (activeWorldHandle) {
          scene.remove(activeWorldHandle.group);
          activeWorldHandle.dispose();
        }
        activeWorld = updatedWorld;
        activeWorldHandle = createIndependentWorld(
          updatedWorld,
          lightforms,
          maxAniso,
          isSoftwareGl,
        );
        scene.add(activeWorldHandle.group);
        for (const saved of savedPlacements) {
          const group = createLeeWayAssetInstance(saved);
          activeWorldHandle.group.add(group);
          placedAssets.push({ group, record: saved });
        }
        void curPt;
      }
    },

    toggleFlightMode(): boolean {
      if (!activeWorld) return false;
      isFlying = !isFlying;
      if (!isFlying) {
        const groundY = terrainHeightAt(playerPos.x, playerPos.z, activeWorld.terrainConfig);
        playerPos.y = groundY + 1.85;
        controls.target.y = playerPos.y + 1.2;
      }
      callbacks.onFlightModeChange?.(isFlying);
      return isFlying;
    },

    setExplode(amount: number) {
      targetExplode = THREE.MathUtils.clamp(amount, 0, 1);
    },

    setPulseEnabled(enabled: boolean) {
      motherboard.setPulseEnabled(enabled);
    },

    setGlowIntensity(high: boolean) {
      useBloomComposer = high;
      motherboard.setGlowIntensity(high);
      if (bloomPass) {
        bloomPass.strength = high ? 0.16 : 0.0;
      }
    },

    setAutoRotate(enabled: boolean) {
      autoRotate = enabled;
    },

    placeAsset(assetId, rotationDegrees, options = {}) {
      if (!activeWorld || !activeWorldHandle) return null;

      const variation = options.variation ?? null;
      const materialOverrides = options.materialOverrides ?? null;
      const group = createLeeWayCatalogAsset(assetId, {
        floors: variation?.floors,
        tint: materialOverrides?.tint,
      });
      const placementIndex = placedAssets.length;
      const row = Math.floor(placementIndex / 3);
      const column = (placementIndex % 3) - 1;
      const bounds = new THREE.Box3().setFromObject(group);
      const size = bounds.getSize(new THREE.Vector3()).multiply(
        new THREE.Vector3(
          options.scale?.x ?? 1,
          options.scale?.y ?? 1,
          options.scale?.z ?? 1,
        ),
      );
      const spacing = Math.max(size.x, size.z, 3) + 1;
      camera.getWorldDirection(_forward);
      _forward.y = 0;
      _forward.normalize();
      _right.crossVectors(_forward, camera.up).normalize();

      const targetX = options.position?.x ??
        playerPos.x + _forward.x * (6 + row * spacing) + _right.x * column * spacing;
      const targetZ = options.position?.z ??
        playerPos.z + _forward.z * (6 + row * spacing) + _right.z * column * spacing;
      const groundY = terrainHeightAt(targetX, targetZ, activeWorld.terrainConfig);
      const collided = resolveObstacleCollision(
        targetX,
        targetZ,
        groundY,
        activeWorldHandle.obstacles,
      );
      const clamped = clampPositionToWorld(
        collided.x,
        groundY,
        collided.z,
        activeWorld.navigationBounds,
        activeWorld.terrainConfig,
      );
      const finalGroundY = terrainHeightAt(clamped.x, clamped.z, activeWorld.terrainConfig);

      const position = {
        x: clamped.x,
        y: Math.max(options.position?.y ?? finalGroundY, finalGroundY),
        z: clamped.z,
      };
      const now = new Date().toISOString();
      const record: WorldAssetInstanceRecord = {
        instanceId: crypto.randomUUID(),
        worldId: activeWorld.worldId,
        assetId,
        assetVersion: LEEWAY_ASSET_VERSION,
        displayName: options.displayName ?? LEEWAY_ASSET_SPECS.find((spec) => spec.id === assetId)!.name,
        parentInstanceId: null,
        position,
        rotation: { x: 0, y: rotationDegrees, z: 0 },
        scale: {
          x: options.scale?.x ?? 1,
          y: options.scale?.y ?? 1,
          z: options.scale?.z ?? 1,
        },
        variation,
        materialOverrides,
        interactionConfiguration: null,
        createdAt: now,
        updatedAt: now,
      };
      group.name = record.displayName;
      group.position.set(position.x, position.y, position.z);
      group.rotation.y = THREE.MathUtils.degToRad(rotationDegrees);
      group.scale.set(record.scale.x, record.scale.y, record.scale.z);
      group.userData.instanceId = record.instanceId;
      activeWorldHandle.group.add(group);
      placedAssets.push({ group, record });
      return record;
    },

    addWorldAssetInstance(instance) {
      if (!activeWorld || !activeWorldHandle || instance.worldId !== activeWorld.worldId) return false;
      if (placedAssets.some((placed) => placed.record.instanceId === instance.instanceId)) return false;
      const group = createLeeWayAssetInstance(instance);
      activeWorldHandle.group.add(group);
      placedAssets.push({ group, record: instance });
      return true;
    },

    loadWorldAssetInstances(instances) {
      if (!activeWorld || !activeWorldHandle) return;
      clearPlacedAssets();
      for (const instance of instances) {
        if (instance.worldId !== activeWorld.worldId) continue;
        const group = createLeeWayAssetInstance(instance);
        activeWorldHandle.group.add(group);
        placedAssets.push({ group, record: instance });
      }
    },

    updateWorldAssetInstance(instance) {
      if (!activeWorld || !activeWorldHandle || instance.worldId !== activeWorld.worldId) return null;
      const index = placedAssets.findIndex((placed) => placed.record.instanceId === instance.instanceId);
      if (index < 0) return null;
      const groundY = terrainHeightAt(instance.position.x, instance.position.z, activeWorld.terrainConfig);
      const clamped = clampPositionToWorld(
        instance.position.x,
        Math.max(instance.position.y, groundY),
        instance.position.z,
        activeWorld.navigationBounds,
        activeWorld.terrainConfig,
      );
      const finalGroundY = terrainHeightAt(clamped.x, clamped.z, activeWorld.terrainConfig);
      const updated = {
        ...instance,
        position: { x: clamped.x, y: Math.max(instance.position.y, finalGroundY), z: clamped.z },
        updatedAt: new Date().toISOString(),
      };
      const group = createLeeWayAssetInstance(updated);
      const previous = placedAssets[index];
      previous.group.parent?.remove(previous.group);
      disposeGroupResources(previous.group);
      activeWorldHandle.group.add(group);
      placedAssets[index] = { group, record: updated };
      return updated;
    },

    removeWorldAssetInstance(instanceId) {
      const index = placedAssets.findIndex((placed) => placed.record.instanceId === instanceId);
      if (index < 0) return null;
      const [placed] = placedAssets.splice(index, 1);
      placed.group.parent?.remove(placed.group);
      disposeGroupResources(placed.group);
      return placed.record;
    },

    undoLastPlacedAsset() {
      const placed = placedAssets.pop();
      if (!placed) return null;
      placed.group.parent?.remove(placed.group);
      disposeGroupResources(placed.group);
      return placed.record;
    },

    captureSnapshot(): string | null {
      try {
        if (useBloomComposer && composer && !isSoftwareGl) {
          composer.render();
        } else {
          renderer.render(scene, camera);
        }
        return renderer.domElement.toDataURL('image/png');
      } catch {
        return null;
      }
    },

    dispose() {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);

      window.removeEventListener('resize', onResize);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      controls.removeEventListener('start', onControlsStart);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);

      controls.dispose();
      cosmic.dispose();
      motherboard.dispose();
      clearPlacedAssets();
      if (activeWorldHandle) activeWorldHandle.dispose();
      explorerCoreGeo.dispose();
      explorerCoreMat.dispose();
      explorerRingGeo.dispose();
      explorerRingMat.dispose();

      envRT.dispose();
      if (composer) composer.dispose();
      renderer.dispose();

      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    },
  };
}
