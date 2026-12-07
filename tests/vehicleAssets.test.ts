import assert from 'node:assert/strict';
import test from 'node:test';
import * as THREE from 'three';
import { createMovingFileAsset, createWorldVehicle } from '../src/world/entityBuilder';

function assertNamedMesh(group: THREE.Group, name: string): THREE.Mesh {
  const object = group.getObjectByName(name);
  assert.ok(object instanceof THREE.Mesh, `Expected ${name} to be a mesh`);
  return object;
}

test('large moving assets are directory folders rather than vehicle models', () => {
  const folder = createMovingFileAsset('large', 0x0ea5e9, 0x67e8f9);
  const pdfFile = createMovingFileAsset('small', 0x38bdf8, 0x22d3ee);
  const folderSize = new THREE.Box3().setFromObject(folder).getSize(new THREE.Vector3());
  const fileSize = new THREE.Box3().setFromObject(pdfFile).getSize(new THREE.Vector3());

  assert.equal(folder.name, 'Moving directory folder');
  assert.equal(folder.userData.assetKind, 'directory');
  assert.equal(folder.userData.fileType, 'folder');
  assertNamedMesh(folder, 'directory-tab');
  assertNamedMesh(folder, 'directory-pocket');
  assert.ok(folderSize.x > fileSize.x && folderSize.z > fileSize.z);
  assert.equal(folder.getObjectByName('vehicle-chassis'), undefined);
});

test('small moving assets have distinct PDF and image-file markers', () => {
  const pdf = createMovingFileAsset('small', 0x38bdf8, 0x22d3ee, 1, 'pdf');
  const image = createMovingFileAsset('small', 0x34d399, 0x22d3ee, 1, 'image');

  assert.equal(pdf.userData.assetKind, 'file');
  assert.equal(pdf.userData.fileType, 'pdf');
  assertNamedMesh(pdf, 'pdf-file-badge');
  assertNamedMesh(pdf, 'file-sheet');

  assert.equal(image.userData.assetKind, 'file');
  assert.equal(image.userData.fileType, 'image');
  assertNamedMesh(image, 'image-thumbnail');
  assertNamedMesh(image, 'image-mountain-near');
});

test('world traffic uses a distinct car model', () => {
  const car = createWorldVehicle(0x0ea5e9);
  assert.equal(car.userData.assetKind, 'vehicle');
  assertNamedMesh(car, 'vehicle-chassis');
  assertNamedMesh(car, 'vehicle-cabin');
  assert.equal(car.children.filter((child) => child.name === 'vehicle-wheel').length, 4);
});
