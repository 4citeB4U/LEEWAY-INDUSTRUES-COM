import assert from 'node:assert/strict';
import test from 'node:test';
import * as THREE from 'three';
import {
  createLeeWayAssetInstance,
  createLeeWayCatalogAsset,
  createModularOfficeBuilding,
  LEEWAY_ASSET_VERSION,
  LEEWAY_ASSET_SPECS,
} from '../src/world/assetCatalog';
import { disposeGroupResources } from '../src/world/entityBuilder';

test('every starter object-register entry builds inspectable Three.js geometry', () => {
  assert.equal(LEEWAY_ASSET_SPECS.length, 17);

  for (const spec of LEEWAY_ASSET_SPECS) {
    const asset = createLeeWayCatalogAsset(spec.id);
    asset.updateMatrixWorld(true);
    const bounds = new THREE.Box3().setFromObject(asset);
    const size = bounds.getSize(new THREE.Vector3());
    let meshCount = 0;

    asset.traverse((object) => {
      if (!(object instanceof THREE.Mesh)) return;
      meshCount += 1;
      assert.ok(object.geometry.getAttribute('position').count > 0, `${spec.id} has geometry`);
    });

    assert.equal(asset.userData.catalogObjectId, spec.id);
    assert.equal(asset.userData.assetStatus, 'PROCEDURAL_RUNTIME_PROTOTYPE');
    assert.ok(meshCount > 0, `${spec.id} contains a mesh`);
    assert.ok(size.x > 0 && size.y > 0 && size.z > 0, `${spec.id} has non-zero bounds`);
    assert.ok([size.x, size.y, size.z].every(Number.isFinite), `${spec.id} has finite bounds`);
    assert.equal(asset.getObjectByName('vehicle-chassis'), undefined);

    if (spec.id === 'entities-machines.agent-lee-signature-lightform') {
      assert.equal(asset.userData.entityType, 'hollow-faceless-lightform');
      assert.equal(asset.getObjectByName('face'), undefined);
      assert.ok(asset.getObjectByName('lightform-filament-1'));
    }

    if (spec.id === 'digital-transport.data-transit-station') {
      assert.equal(asset.userData.interactive, undefined);
    }

    disposeGroupResources(asset);
  }
});

test('hardware add-ons include distinct PCB chips and capacitor contacts', () => {
  const memory = createLeeWayCatalogAsset('motherboard-hardware.memory-module');
  const capacitor = createLeeWayCatalogAsset('motherboard-hardware.capacitor-tower');

  assert.ok(memory.getObjectByName('memory-chip-8'));
  assert.ok(memory.getObjectByName('memory-edge-connector'));
  assert.ok(capacitor.getObjectByName('capacitor-top-cap'));
  assert.ok(capacitor.getObjectByName('capacitor-contact-0.16'));

  disposeGroupResources(memory);
  disposeGroupResources(capacitor);
});

test('persisted instance transforms use degree-based rotation and isolated material tint', () => {
  const instance = {
    instanceId: 'factory-test-instance',
    worldId: 'world-test',
    assetId: 'architecture.house',
    assetVersion: LEEWAY_ASSET_VERSION,
    displayName: 'Test house',
    parentInstanceId: null,
    position: { x: 4, y: 2, z: -6 },
    rotation: { x: 0, y: 90, z: 0 },
    scale: { x: 2, y: 1.5, z: 0.75 },
    variation: null,
    materialOverrides: { tint: '#d34a2c' },
    interactionConfiguration: null,
    createdAt: '2026-12-10T00:00:00.000Z',
    updatedAt: '2026-12-10T00:00:00.000Z',
  } as const;
  const instanceGroup = createLeeWayAssetInstance(instance);
  const defaultAsset = createLeeWayCatalogAsset('architecture.house');
  const tintedAsset = createLeeWayCatalogAsset('architecture.house', { tint: '#d34a2c' });
  const defaultWalls = defaultAsset.getObjectByName('house-walls');
  const tintedWalls = tintedAsset.getObjectByName('house-walls');

  assert.deepEqual(instanceGroup.position.toArray(), [4, 2, -6]);
  assert.equal(instanceGroup.rotation.y, Math.PI / 2);
  assert.deepEqual(instanceGroup.scale.toArray(), [2, 1.5, 0.75]);
  assert.ok(defaultWalls instanceof THREE.Mesh);
  assert.ok(tintedWalls instanceof THREE.Mesh);
  assert.ok(defaultWalls.material instanceof THREE.MeshStandardMaterial);
  assert.ok(tintedWalls.material instanceof THREE.MeshStandardMaterial);
  assert.notEqual(defaultWalls.material, tintedWalls.material);
  assert.notEqual(
    defaultWalls.material.color.getHex(),
    tintedWalls.material.color.getHex(),
  );

  disposeGroupResources(instanceGroup);
  disposeGroupResources(defaultAsset);
  disposeGroupResources(tintedAsset);
});

test('modular office building produces the requested floor variation', () => {
  const lowRise = createModularOfficeBuilding({ floors: 2 });
  const highRise = createModularOfficeBuilding({ floors: 6 });
  const lowRiseBounds = new THREE.Box3().setFromObject(lowRise);
  const highRiseBounds = new THREE.Box3().setFromObject(highRise);

  assert.equal(lowRise.userData.floorCount, 2);
  assert.equal(highRise.userData.floorCount, 6);
  assert.ok(highRiseBounds.getSize(new THREE.Vector3()).y > lowRiseBounds.getSize(new THREE.Vector3()).y);

  disposeGroupResources(lowRise);
  disposeGroupResources(highRise);
});
