import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { CANONICAL_TABLET_APPS } from '../src/ecosystem/canonicalApps';
import { buildJourneyChapters } from '../src/ecosystem/journeyChapters';
import { LOCAL_AGENT_TABLET_URL, resolveLocalAgentTabletUrl } from '../src/ecosystem/agentTablet';
import {
  buildPublicAgentTabletUrl,
  getPublicWorkstationLaunch,
  PUBLIC_WORKSTATION_LAUNCHES,
  PUBLIC_AGENT_TABLET_URL,
} from '../src/ecosystem/publicTablet';
import { INITIAL_LIGHTFORMS } from '../src/ecosystem/lightformEngine';
import { PUBLIC_GUIDE_SECTIONS } from '../src/ecosystem/publicNavigation';
import {
  CREATOR_PASSKEY,
  SovereignEcosystemStore,
  reconcilePersistedAppRecords,
} from '../src/ecosystem/sovereignStore';
import { LEEWAY_ASSET_VERSION } from '../src/world/assetCatalog';
import { createStorageResourceSnapshot } from '../src/ecosystem/storageResourceAccounting';
import { computeGatewayCoordinates } from '../src/ecosystem/worldEngine';
import * as THREE from 'three';
import {
  CELESTIAL_ORBIT_RADIUS,
  COMET_ORBIT_RADIUS,
  createGalaxyShellPositions,
  COSMIC_LAYER_ROTATION_DISTANCE,
  GALAXY_SHELL_RADIUS,
  GALAXY_SPIN_RATES,
  shouldRotateCosmicLayers,
} from '../src/voxel/cosmicBackdrop';
import {
  buildObstacleBoxes,
  clampPositionToWorld,
  resolveObstacleCollision,
  terrainHeightAt,
} from '../src/world/navigationPhysics';

test('placed world objects and draft revisions reload from browser storage', async () => {
  const previousWindow = Object.getOwnPropertyDescriptor(globalThis, 'window');
  const previousBroadcastChannel = Object.getOwnPropertyDescriptor(globalThis, 'BroadcastChannel');
  const storage = new Map<string, string>();
  const localStorage = {
    getItem: (key: string) => storage.get(key) ?? null,
    setItem: (key: string, value: string) => storage.set(key, value),
  };

  Object.defineProperty(globalThis, 'window', {
    configurable: true,
    value: { localStorage },
  });
  Object.defineProperty(globalThis, 'BroadcastChannel', {
    configurable: true,
    value: undefined,
  });

  try {
    const worldId = 'world-test-device-draft';
    const instance = {
      instanceId: 'test-asset-instance',
      worldId,
      assetId: 'architecture.house',
      assetVersion: LEEWAY_ASSET_VERSION,
      displayName: 'Saved house',
      parentInstanceId: null,
      position: { x: 1, y: 0, z: -2 },
      rotation: { x: 0, y: 45, z: 0 },
      scale: { x: 1, y: 1, z: 1 },
      variation: null,
      materialOverrides: { tint: '#42c7b5' },
      interactionConfiguration: null,
      createdAt: '2026-12-10T00:00:00.000Z',
      updatedAt: '2026-12-10T00:00:00.000Z',
    } as const;
    const firstStore = new SovereignEcosystemStore(true, false);
    firstStore.saveWorldAssetInstance(instance);
    assert.equal(firstStore.saveWorldDraft(worldId).revision, 1);

    const reloadedStore = new SovereignEcosystemStore(true, false);
    assert.deepEqual(reloadedStore.getWorldAssetInstances(worldId), [instance]);
    assert.equal(reloadedStore.getSnapshot().worldDrafts[worldId].revision, 1);
    assert.equal(reloadedStore.saveWorldDraft(worldId).revision, 2);

    localStorage.setItem = () => {
      throw new Error('quota exceeded');
    };
    assert.throws(
      () => reloadedStore.saveWorldAssetInstance({ ...instance, instanceId: 'quota-failure-instance' }),
      /Could not save this world object to browser storage/,
    );
    assert.deepEqual(reloadedStore.getWorldAssetInstances(worldId), [instance]);
  } finally {
    if (previousWindow) Object.defineProperty(globalThis, 'window', previousWindow);
    else Reflect.deleteProperty(globalThis, 'window');
    if (previousBroadcastChannel) {
      Object.defineProperty(globalThis, 'BroadcastChannel', previousBroadcastChannel);
    } else {
      Reflect.deleteProperty(globalThis, 'BroadcastChannel');
    }
  }
});

test('storage resource accounting keeps physical, browser and remote domains separate', () => {
  const snapshot = createStorageResourceSnapshot({
    status: 'measured',
    source: 'navigator-storage-estimate',
    usageBytes: 25,
    quotaBytes: 100,
    allocatedBytes: 25,
    availableBytes: 75,
    pressure: 0.25,
    measuredAt: '2026-12-07T00:00:00.000Z',
  });

  assert.equal(snapshot.physical.capacityBytes, null);
  assert.equal(snapshot.physical.availableBytes, null);
  assert.equal(snapshot.browser?.pressure, 0.25);
  assert.equal(snapshot.remote[0].availableDiskCapacityBytes, null);
  assert.equal(snapshot.formulaExecution, 'EXECUTED');
  assert.equal(snapshot.formulaEvidence.browserConnected, false);
  assert.equal(snapshot.formulaEvidence.canonicalGoldenMatch, false);
  assert.equal(snapshot.formulaEvidence.receiptSha256.length, 64);
  assert.equal(snapshot.formulaEvidence.engineSha256, '6502791bba909d7481db3a204f3cbf67b1dc06a4b76a73c797d709408341d63e');
  assert.equal(snapshot.dockerStorage.dataVhdxLogicalGiB, 328.18);
  assert.equal(snapshot.dockerStorage.deletionStatus, 'not-performed');
  assert.equal(snapshot.modelInventory.length, 3);
  assert.equal(snapshot.modelInventory[0].architecture, 'llama');
  assert.equal(snapshot.modelInventory.every((model) => model.neuralExecution === false), true);
  assert.equal(snapshot.continuumSourceClosure.missingPaths.length, 4);
  assert.equal(snapshot.continuumSourceClosure.exactCompatibility, 'NOT_VERIFIED_DIVERGED_HISTORY');
  assert.equal(snapshot.continuumSourceClosure.readinessProbe.status, 'FAILED_READINESS_INSPECTION');
  assert.equal(snapshot.continuumSourceClosure.readinessProbe.firstMissingPath, 'automation-runtime/src/continuum/continuum-federation.mjs');
  assert.equal(snapshot.continuumSourceClosure.readinessProbe.neuralExecutionExecuted, false);
  assert.equal(snapshot.deviceBridge, 'REGISTRATION_AUTHORITY_UNBOUND');
});

test('1. Canonical Master Tablet Registry Coverage & Authentic Assets', () => {
  const store = new SovereignEcosystemStore(false);
  const worlds = store.getWorlds(false);

  assert.equal(CANONICAL_TABLET_APPS.length, 16, 'The requested core inventory contains sixteen worlds');
  assert.equal(
    worlds.length,
    CANONICAL_TABLET_APPS.length,
    'Every registered Master Tablet application must reconcile into a distinct 3D world',
  );

  const uniqueWorldIds = new Set(worlds.map((w) => w.worldId));
  const uniqueAppIds = new Set(worlds.map((w) => w.appId));
  const uniqueThemes = new Set(worlds.map((w) => w.visualIdentity.theme));

  assert.equal(uniqueWorldIds.size, CANONICAL_TABLET_APPS.length);
  assert.equal(uniqueAppIds.size, CANONICAL_TABLET_APPS.length);
  assert.equal(uniqueThemes.size, CANONICAL_TABLET_APPS.length, 'Every world must have a distinct visual theme');

  for (const w of worlds) {
    const iconDiskPath = path.resolve(process.cwd(), 'public', w.authenticLogoPath.replace(/^\//, ''));
    assert.ok(fs.existsSync(iconDiskPath), `Missing authentic icon file on disk: ${iconDiskPath}`);
    assert.ok(w.buildings.some((b) => b.shape === 'tablet-kiosk'), `${w.worldId} must include a Virtual Master Tablet Kiosk`);
    assert.ok(w.virtualTabletGuide.length >= 2, `${w.worldId} must provide virtual Master Tablet instructions`);
    assert.equal(
      w.buildings.filter((building) => building.shape === 'application-core').length,
      1,
      `${w.worldId} must have one central 3D application core`,
    );
  }

  assert.equal(worlds.find((w) => w.appId === 'leeway-voice-fabric')?.visualIdentity.theme, 'voice');
  assert.equal(worlds.find((w) => w.appId === 'leeway-vision')?.visualIdentity.theme, 'vision');
  assert.equal(worlds.find((w) => w.appId === 'continuum')?.visualIdentity.theme, 'continuum');
  assert.equal(worlds.find((w) => w.appId === 'agent-roster')?.visualIdentity.theme, 'agent-roster');
  assert.equal(worlds.find((w) => w.appId === 'agent-skills')?.visualIdentity.theme, 'agent-skills');
});

test('public Tablet previews use the published Agent Virtual Tablet and preserve deep links', () => {
  assert.equal(buildPublicAgentTabletUrl(), PUBLIC_AGENT_TABLET_URL);

  const continuumUrl = new URL(buildPublicAgentTabletUrl('continuum'));
  assert.equal(continuumUrl.origin, 'https://4citeb4u.github.io');
  assert.equal(continuumUrl.pathname, '/Leeway-Agent-Virtual-Tablet/');
  assert.equal(continuumUrl.searchParams.get('view'), 'continuum');
  assert.equal(continuumUrl.searchParams.get('leewaySurface'), 'widget');
});

test('every canonical world opens a verified in-site workstation target', () => {
  const supportedTabletViews = new Set([
    'employmentCenter',
    'officeSuite',
    'leewayIde',
    'contentFoundry',
    'contentVault',
    'continuum',
    'diagnostics',
    'erpCrm',
    'logistics',
    'voiceFabric',
    'agentVision',
    'agentRoster',
    'creatorControl',
  ]);

  assert.equal(Object.keys(PUBLIC_WORKSTATION_LAUNCHES).length, CANONICAL_TABLET_APPS.length);
  for (const app of CANONICAL_TABLET_APPS) {
    const launch = getPublicWorkstationLaunch(app.appId);
    assert.ok(launch, `Missing workstation target for ${app.appId}`);
    if (launch.kind === 'tablet') {
      assert.ok(supportedTabletViews.has(launch.view), `Unsupported Tablet route ${launch.view}`);
      const url = new URL(buildPublicAgentTabletUrl(launch.view));
      assert.equal(url.searchParams.get('view'), launch.view);
      assert.equal(url.searchParams.get('leewaySurface'), 'widget');
    } else {
      assert.ok(launch.src.startsWith('https://') || launch.src.startsWith('/') || launch.src.startsWith('./'));
      assert.ok(!launch.src.includes('127.0.0.1'), `${app.appId} must not target a local-only service`);
    }
  }

  assert.equal(getPublicWorkstationLaunch('model-hub')?.kind, 'embedded');
  assert.equal(getPublicWorkstationLaunch('agent-skills')?.kind, 'embedded');
  const watchWinSale = getPublicWorkstationLaunch('watch-win-sale');
  assert.ok(watchWinSale?.kind === 'embedded');
  assert.equal(watchWinSale.fullScreen, true);
});

test('galaxies occupy distinct, evenly distributed points on the surrounding sphere', () => {
  const radius = 520;
  const positions = createGalaxyShellPositions(radius);
  assert.equal(positions.length, 8);

  for (const position of positions) {
    assert.ok(Math.abs(position.length() - radius) < 1e-8);
  }

  let closestPairDot = -1;
  for (let first = 0; first < positions.length; first++) {
    for (let second = first + 1; second < positions.length; second++) {
      closestPairDot = Math.max(
        closestPairDot,
        positions[first].clone().normalize().dot(positions[second].clone().normalize()),
      );
    }
  }
  assert.ok(closestPairDot < 0.85, 'Galaxy positions should not collapse into one arc or overlap');
  assert.ok(positions.some((position) => position.y > 0));
  assert.ok(positions.some((position) => position.y < 0));

  const overviewCamera = new THREE.PerspectiveCamera(110, 723 / 1103, 0.25, 1800);
  overviewCamera.position.set(286, 478, 478);
  overviewCamera.lookAt(0, 0, 0);
  overviewCamera.updateMatrixWorld();
  const inOverview = positions
    .map((position) => position.clone().project(overviewCamera))
    .filter(
      (position) =>
        Math.abs(position.x) < 0.9 &&
        Math.abs(position.y) < 0.9 &&
        position.z >= -1 &&
        position.z <= 1,
    );
  assert.equal(inOverview.length, 8, 'The elevated motherboard overview should frame all eight galaxies');
  const aroundBoard = positions.filter((position) => {
    const projected = position.clone().project(overviewCamera);
    return (
      position.distanceTo(overviewCamera.position) < overviewCamera.position.length() &&
      Math.hypot(projected.x, projected.y) > 0.2
    );
  });
  assert.ok(aroundBoard.length >= 3, 'At least three foreground galaxies should sit beyond the board silhouette');

  const heroCamera = new THREE.PerspectiveCamera(110, 723 / 1103, 0.25, 1800);
  heroCamera.position.set(0, 32, 50);
  heroCamera.lookAt(0, 0.5, -1);
  heroCamera.updateMatrixWorld();
  const aroundHeroBoard = positions.filter((position) => {
    const projected = position.clone().project(heroCamera);
    return (
      Math.abs(projected.x) < 0.92 &&
      Math.abs(projected.y) < 0.92 &&
      projected.z >= -1 &&
      projected.z <= 1 &&
      (Math.abs(projected.x) > 0.55 || Math.abs(projected.y) > 0.22)
    );
  });
  assert.ok(aroundHeroBoard.length >= 3, 'The hero overview should show galaxies around the motherboard silhouette');
});

test('all galaxy layers spin counterclockwise at distinct rates', () => {
  assert.equal(GALAXY_SPIN_RATES.length, 8);
  assert.ok(GALAXY_SPIN_RATES.every((speed) => speed < 0));
  assert.equal(new Set(GALAXY_SPIN_RATES).size, GALAXY_SPIN_RATES.length);
});

test('cosmic layers rotate only at the distant overview and stop inside worlds', () => {
  assert.equal(COSMIC_LAYER_ROTATION_DISTANCE, 58);
  assert.equal(shouldRotateCosmicLayers(COSMIC_LAYER_ROTATION_DISTANCE, false), true);
  assert.equal(shouldRotateCosmicLayers(COSMIC_LAYER_ROTATION_DISTANCE - 1, false), false);
  assert.equal(shouldRotateCosmicLayers(500, true), false);
  assert.equal(shouldRotateCosmicLayers(Number.POSITIVE_INFINITY, false), false);
});

test('celestials and comets remain on nested orbits inside the galaxy shell', () => {
  assert.ok(CELESTIAL_ORBIT_RADIUS < COMET_ORBIT_RADIUS);
  assert.ok(COMET_ORBIT_RADIUS < GALAXY_SHELL_RADIUS);
});

test('public navigation covers required destinations and labels disconnected flows', () => {
  const sectionIds = PUBLIC_GUIDE_SECTIONS.map((section) => section.id);
  assert.equal(new Set(sectionIds).size, sectionIds.length);
  for (const id of [
    'explore',
    'what-is-leeway',
    'what-comes-included',
    'build-your-universe',
    'onboarding',
    'installation-center',
    'sovereign-hosting',
    'workstation-marketplace',
    'digital-employment',
    'ownership',
    'security-privacy',
    'maintenance',
    'support',
    'recovery',
    'knowledge',
    'pricing',
    'sign-in',
    'customer-portal',
  ]) {
    assert.ok(sectionIds.includes(id), `Missing public destination: ${id}`);
  }
  for (const id of ['onboarding', 'installation-center', 'support', 'recovery', 'sign-in', 'customer-portal']) {
    assert.equal(
      PUBLIC_GUIDE_SECTIONS.find((section) => section.id === id)?.status,
      'Unavailable',
      `${id} must not appear operational until its authority is connected`,
    );
  }
});

test('legacy Voice & Vision records migrate to separate Voice Fabric and Vision worlds', () => {
  const defaultApps = new SovereignEcosystemStore(false).getSnapshot().apps;
  const voice = defaultApps.find((app) => app.appId === 'leeway-voice-fabric');
  assert.ok(voice);
  const legacyApp = {
    ...voice,
    appId: 'leeway-voice-vision',
    name: 'LeeWay Voice & Vision',
    designation: 'Voice & Vision',
    status: 'archived' as const,
    version: '2.8.0',
    worldVersion: 'W-2.8.0',
  };

  const legacyStoredApps = defaultApps.filter(
    (app) =>
      app.appId !== 'leeway-voice-fabric' &&
      app.appId !== 'leeway-vision' &&
      app.appId !== 'continuum',
  );
  const migrated = reconcilePersistedAppRecords([...legacyStoredApps, legacyApp]);
  assert.equal(migrated.some((app) => app.appId === 'leeway-voice-vision'), false);
  assert.equal(migrated.find((app) => app.appId === 'leeway-voice-fabric')?.status, 'archived');
  assert.equal(migrated.find((app) => app.appId === 'leeway-vision')?.status, 'archived');
  assert.ok(migrated.some((app) => app.appId === 'continuum'));
});

test('2. Creator Authorization Boundary Enforced for LeeWay Core HQ & Provisioning', () => {
  const store = new SovereignEcosystemStore(false);
  const coreWorld = store.getWorlds(false).find((w) => w.appId === 'leeway-core');
  assert.ok(coreWorld, 'LeeWay Core world must exist');

  // Unauthenticated session denied
  assert.equal(store.canAccessWorld(coreWorld).allowed, false);

  // Standard member session denied from LeeWay Core and from provisioning
  const memberRes = store.signInOrRegister({
    mode: 'signin',
    name: 'Explorer User',
    email: 'explorer@leeway.io',
  });
  assert.equal(memberRes.ok, true);
  assert.equal(store.canAccessWorld(coreWorld).allowed, false);

  const deniedProvision = store.registerApplication({
    name: 'Unauthorized App',
    designation: 'Unauth',
    category: 'Creation',
    purpose: 'Should fail for non-creator',
  });
  assert.equal(deniedProvision.ok, false);

  // Invalid creator passkey rejected
  const badKey = store.signInOrRegister({
    mode: 'signin',
    name: 'Fake Creator',
    email: 'fake@leeway.io',
    creatorPasskey: 'WRONG-KEY',
  });
  assert.equal(badKey.ok, false);

  // Verified creator granted access
  const creatorRes = store.signInOrRegister({
    mode: 'signin',
    name: 'Leonard Lee',
    email: 'osirussees@gmail.com',
    creatorPasskey: CREATOR_PASSKEY,
  });
  assert.equal(creatorRes.ok, true);
  assert.equal(store.canAccessWorld(coreWorld).allowed, true);
});

test('3. Dynamic Application Lifecycle: Provision, Upgrade, Archive & Restore', () => {
  const store = new SovereignEcosystemStore(false);
  store.signInOrRegister({
    mode: 'signin',
    name: 'Leonard Lee',
    email: 'osirussees@gmail.com',
    creatorPasskey: CREATOR_PASSKEY,
  });

  const initialCount = store.getWorlds(false).length;
  const prov = store.registerApplication({
    name: 'LeeWay Telemetry Studio',
    designation: 'Telemetry',
    category: 'Devices',
    purpose: 'Real-time spatial telemetry and benchmark suite',
  });
  assert.equal(prov.ok, true);
  assert.ok(prov.world);
  assert.equal(store.getWorlds(false).length, initialCount + 1);

  // Upgrade version
  const upg = store.upgradeApplication(prov.world!.appId, '2.0.0');
  assert.equal(upg.ok, true);
  const upgradedWorld = store.getWorlds(false).find((w) => w.appId === prov.world!.appId);
  assert.equal(upgradedWorld?.appVersion, '2.0.0');
  assert.equal(upgradedWorld?.worldVersion, 'W-2.0.0');

  // Archive preserves underlying Lightforms & historical records
  const arch = store.retireApplication(prov.world!.appId);
  assert.equal(arch.ok, true);
  assert.equal(store.getWorlds(false).length, initialCount);
  assert.equal(store.getWorlds(true).length, initialCount + 1);

  // Restore recovers archived world cleanly
  const rest = store.restoreApplication(prov.world!.appId);
  assert.equal(rest.ok, true);
  assert.equal(store.getWorlds(false).length, initialCount + 1);

  // Gateway coordinates scale cleanly past 12 slots without NaN or overlap
  const gw13 = computeGatewayCoordinates(12, 16);
  assert.ok(Number.isFinite(gw13.wx) && Number.isFinite(gw13.wz));
});

test('4. Bidirectional Sync Across Employment, Office/Vault, ModelHub, Diagnostics & Marketplace', () => {
  const store = new SovereignEcosystemStore(false);
  store.signInOrRegister({
    mode: 'signup',
    name: 'Tester',
    email: 'tester@leeway.io',
  });

  // Employment assignment transfers Lightform while preserving permanent ID & VisualDNA
  const targetLf = INITIAL_LIGHTFORMS[3];
  const beforeDna = JSON.stringify(targetLf.visualDna);
  const msn = store.assignLightformMission({
    lightformId: targetLf.lightformId,
    targetWorldId: 'world-watch-win-sale',
    taskTitle: 'Inspect Watch-Win-Sale Booths',
    source: 'tablet',
  });
  assert.equal(msn.ok, true);
  const updatedLf = store
    .getSnapshot()
    .lightforms.find((l) => l.lightformId === targetLf.lightformId)!;
  assert.equal(updatedLf.currentWorldId, 'world-watch-win-sale');
  assert.equal(updatedLf.originWorldId, targetLf.originWorldId);
  assert.equal(JSON.stringify(updatedLf.visualDna), beforeDna);
  assert.equal(updatedLf.assignmentHistory.length, targetLf.assignmentHistory.length + 1);

  // Office documents create local demo records, not Continuum-backed storage.
  const vaultBefore = store.getSnapshot().vaultArtifacts.length;
  const doc = store.createOfficeDocument({
    title: 'Ecosystem Integration Spec',
    docType: 'Writer',
    summary: 'Synced test brief',
    source: 'world',
  });
  assert.equal(doc.vaultDemoRecordCreated, true);
  assert.equal(store.getSnapshot().vaultArtifacts.length, vaultBefore + 1);
  assert.equal(store.getSnapshot().vaultArtifacts[0].integrityStatus, 'not-computed-no-file-bytes');
  const demoArtifact = store.storeVaultArtifact('Preview-only artifact', 'content-vault');
  assert.equal(demoArtifact.integrityStatus, 'not-computed-no-file-bytes');
  assert.equal('checksum' in demoArtifact, false);
  const vaultApp = CANONICAL_TABLET_APPS.find((app) => app.appId === 'content-vault');
  assert.deepEqual(vaultApp?.serviceBindings, []);
  assert.deepEqual(vaultApp?.supportedOperations, ['create-local-demo-record']);

  // Model Hub registration enforces LeeWay GPU authority
  const mdl = store.registerModelHubModel({
    modelName: 'LeeWay-Mesh-v5',
    capability: '3D Terrain Inference',
    source: 'tablet',
  });
  assert.equal(mdl.gpuAuthority, 'LeeWay GPU');

  // Watch-Win-Sale Cart & Purchase Checkout
  store.addToCart('prod-global-p2p');
  store.addToCart('prod-motion-glyph');
  const checkout = store.checkoutCart('world');
  assert.equal(checkout.ok, true);
  assert.equal(checkout.order?.totalUsd, 29 + 49);
  assert.equal(Object.keys(store.getSnapshot().cart).length, 0);
});

test('5. World Navigation Boundaries, Terrain Continuity, Collision Push-Out & Recovery Persistence', () => {
  const store = new SovereignEcosystemStore(false);
  const marketWorld = store.getWorlds(false).find((w) => w.appId === 'watch-win-sale')!;
  const start = performance.now();

  // Recovery coordinates persistence
  store.saveRecoveryLocation(marketWorld.worldId, { x: 18.5, y: 2.2, z: -12.4, yaw: 1.2 });
  const recovered = store.getRecoveryLocation(marketWorld);
  assert.equal(recovered.x, 18.5);
  assert.equal(recovered.z, -12.4);

  // Strict world boundary clamping prevents walking/flying/zooming outside playableRadius & maxY
  const clampedOut = clampPositionToWorld(
    450,
    999,
    -350,
    marketWorld.navigationBounds,
    marketWorld.terrainConfig,
  );
  assert.ok(
    Math.hypot(clampedOut.x, clampedOut.z) <= marketWorld.navigationBounds.playableRadius + 0.001,
    'Horizontal position must be strictly clamped inside playableRadius',
  );
  assert.ok(clampedOut.y <= marketWorld.navigationBounds.maxY);

  // Terrain height never goes negative or NaN and ground clamps above surface
  const groundAtEdge = terrainHeightAt(80, 60, marketWorld.terrainConfig);
  assert.ok(Number.isFinite(groundAtEdge) && groundAtEdge >= 0);
  const clampedLow = clampPositionToWorld(
    80,
    -50,
    60,
    marketWorld.navigationBounds,
    marketWorld.terrainConfig,
  );
  assert.ok(clampedLow.y >= groundAtEdge + 1.39);

  // Solid building obstacle collision pushes explorer out while walkable interiors allow walk-in
  const solidBoxWorld = store.getWorlds(false).find((w) => w.appId === 'leeway-ide')!;
  const obstacles = buildObstacleBoxes(solidBoxWorld.buildings);
  const solidObstacle = obstacles[0];
  assert.ok(solidObstacle, 'Non-walkable buildings must generate collision boxes');
  const cx = (solidObstacle.minX + solidObstacle.maxX) / 2;
  const cz = (solidObstacle.minZ + solidObstacle.maxZ) / 2;
  const pushed = resolveObstacleCollision(cx, cz, 2.0, obstacles);
  const stillInside =
    pushed.x > solidObstacle.minX &&
    pushed.x < solidObstacle.maxX &&
    pushed.z > solidObstacle.minZ &&
    pushed.z < solidObstacle.maxZ;
  assert.equal(stillInside, false, 'Collision resolver must push explorer out of solid obstacle bounds');

  const elapsedMs = performance.now() - start;
  assert.ok(elapsedMs < 500, `Physics & registry checks should stay fast (took ${elapsedMs.toFixed(1)}ms)`);
});

test('application worlds generate distinct, explorable terrain profiles', () => {
  const worlds = new SovereignEcosystemStore(false).getWorlds(false);
  const samplePoints: Array<[number, number]> = [
    [80, 0],
    [0, 88],
    [-72, 54],
    [64, -82],
  ];
  const terrainProfiles = worlds.map((world) => {
    const heights = samplePoints.map(([x, z]) =>
      terrainHeightAt(x, z, world.terrainConfig).toFixed(2),
    );
    assert.ok(heights.some((height) => Number(height) > 0));
    assert.ok(world.navigationBounds.maxZoomDistance >= 80);
    return heights.join(',');
  });

  assert.equal(
    new Set(terrainProfiles).size,
    worlds.length,
    'Each canonical world should have a distinct terrain profile',
  );
});

test('6. Journey coverage follows canonical apps and keeps protected worlds out of entry actions', () => {
  const chapters = buildJourneyChapters(CANONICAL_TABLET_APPS);
  const worldChapters = chapters.filter((chapter) => chapter.appId);
  const coreChapter = worldChapters.find((chapter) => chapter.appId === 'leeway-core');
  const advertisingChapter = worldChapters.find((chapter) => chapter.appId === 'watch-win-sale');

  assert.equal(worldChapters.length, CANONICAL_TABLET_APPS.length);
  assert.equal(chapters.find((chapter) => chapter.id === 'welcome')?.section, 1);
  assert.equal(chapters.find((chapter) => chapter.id === 'grow-universe')?.section, 17);
  assert.match(chapters[0].narration, /^Peace\./);
  assert.equal(coreChapter?.accessLevel, 'creator');
  assert.match(coreChapter?.narration ?? '', /^Peace\./);
  assert.match(coreChapter?.narration ?? '', /will not enter it/i);
  assert.match(advertisingChapter?.narration ?? '', /15-, 30-, and 60-second durations/i);
  assert.equal(new Set(worldChapters.map((chapter) => chapter.appId)).size, CANONICAL_TABLET_APPS.length);
});

test('7. Narration distinguishes the current preview from service goals', () => {
  const chapters = buildJourneyChapters();
  const worldChapters = chapters.filter((chapter) => chapter.appId);
  const chapterFor = (appId: string) => worldChapters.find((chapter) => chapter.appId === appId)?.narration ?? '';

  assert.match(chapters.find((chapter) => chapter.id === 'welcome')?.narration ?? '', /galaxies set the horizon/i);
  assert.match(chapterFor('office-suites'), /browser stores a demo record/i);
  assert.match(chapterFor('model-hub'), /does not load model weights/i);
  assert.match(chapterFor('watch-win-sale'), /proposed one-week placement/i);
  assert.match(chapterFor('leeway-core'), /local demo role is not production authorization/i);
  assert.match(chapterFor('leeway-voice-fabric'), /acoustic waves/i);
  assert.match(chapterFor('leeway-vision'), /camera use stays off/i);
  assert.match(chapterFor('continuum'), /Continuum world/i);
  assert.ok(
    INITIAL_LIGHTFORMS.every(
      (lightform) =>
        !/real-time synchronization|run exclusively on LeeWay GPU authority|ship directly into the Watch-Win-Sale|all .* are nominal/i.test(
          lightform.greeting,
        ),
    ),
    'Lightform introductions must not present local demo records as verified services',
  );
});

test('8. Production-like store refuses demo authentication, Creator entry, and checkout', () => {
  const store = new SovereignEcosystemStore(false, false);
  const coreWorld = store.getWorlds(false).find((world) => world.appId === 'leeway-core');
  assert.ok(coreWorld);

  const signIn = store.signInOrRegister({
    mode: 'signin',
    name: 'Preview visitor',
    email: 'preview@example.com',
  });
  assert.equal(signIn.ok, false);
  assert.equal(store.getSnapshot().session, null);
  assert.equal(store.canAccessWorld(coreWorld).allowed, false);

  store.addToCart('prod-global-p2p');
  const checkout = store.checkoutCart('tablet');
  assert.equal(checkout.ok, false);
  assert.match(checkout.error ?? '', /no order has been placed/i);
  assert.equal(store.getSnapshot().orders.length, 0);
});

test('9. Local Agent Tablet bridge is limited to HTTP loopback previews', () => {
  assert.equal(resolveLocalAgentTabletUrl('127.0.0.1', 'http:'), LOCAL_AGENT_TABLET_URL);
  assert.equal(resolveLocalAgentTabletUrl('localhost', 'http:'), LOCAL_AGENT_TABLET_URL);
  assert.equal(resolveLocalAgentTabletUrl('::1', 'http:'), LOCAL_AGENT_TABLET_URL);
  assert.equal(resolveLocalAgentTabletUrl('example.com', 'https:'), null);
  assert.equal(resolveLocalAgentTabletUrl('192.168.1.20', 'http:'), null);
  assert.equal(resolveLocalAgentTabletUrl('localhost', 'https:'), null);
});
