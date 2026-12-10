import * as THREE from 'three';
import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { GlbQualificationReport } from './types';

async function computeSha256Hex(buffer: ArrayBuffer): Promise<string> {
  const digest = await crypto.subtle.digest('SHA-256', buffer);
  const bytes = new Uint8Array(digest);
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

function cloneForCleanExport(source: THREE.Object3D): THREE.Group {
  const clean = new THREE.Group();
  clean.name = source.name || 'LeeWayAsset';
  source.updateMatrixWorld(true);

  const cloned = source.clone(true);
  cloned.position.set(0, 0, 0);
  cloned.rotation.set(0, 0, 0);
  cloned.scale.set(1, 1, 1);

  // Strip temporary shadow decals so the exported portable GLB contains clean 3D mesh geometry
  const toRemove: THREE.Object3D[] = [];
  cloned.traverse((obj) => {
    if (obj.userData?.isShadowDecal || obj.userData?.isSelectionHelper) {
      toRemove.push(obj);
    }
  });
  toRemove.forEach((obj) => obj.parent?.remove(obj));
  clean.add(cloned);
  return clean;
}

export async function exportAndQualifyGlb(
  object: THREE.Object3D,
  assetName: string
): Promise<GlbQualificationReport> {
  const exporter = new GLTFExporter();
  const exportRoot = cloneForCleanExport(object);

  const arrayBuffer = await new Promise<ArrayBuffer>((resolve, reject) => {
    exporter.parse(
      exportRoot,
      (result) => {
        if (result instanceof ArrayBuffer) {
          resolve(result);
        } else {
          const encoded = new TextEncoder().encode(JSON.stringify(result));
          resolve(encoded.buffer);
        }
      },
      (err) => reject(err),
      { binary: true }
    );
  });

  // Compute genuine SHA-256 hash of the exported binary GLB buffer (not generator source code!)
  const sha256 = await computeSha256Hex(arrayBuffer);

  // Round-trip qualification: parse exported GLB back into Three.js without any external session
  const loader = new GLTFLoader();
  const parsed = await new Promise<{
    meshCount: number;
    triangleCount: number;
    boundingBox: [number, number, number];
  }>((resolve, reject) => {
    loader.parse(
      arrayBuffer.slice(0),
      '',
      (gltf) => {
        let meshCount = 0;
        let triangleCount = 0;
        gltf.scene.traverse((child) => {
          if (child instanceof THREE.Mesh) {
            meshCount++;
            const geo = child.geometry;
            if (geo.index) {
              triangleCount += Math.floor(geo.index.count / 3);
            } else if (geo.attributes.position) {
              triangleCount += Math.floor(geo.attributes.position.count / 3);
            }
          }
        });
        const box = new THREE.Box3().setFromObject(gltf.scene);
        const size = box.getSize(new THREE.Vector3());
        resolve({
          meshCount,
          triangleCount,
          boundingBox: [
            Number(size.x.toFixed(2)),
            Number(size.y.toFixed(2)),
            Number(size.z.toFixed(2)),
          ],
        });
      },
      (err) => reject(err)
    );
  });

  const safeFile =
    assetName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || 'leeway-asset';
  const blob = new Blob([arrayBuffer], { type: 'model/gltf-binary' });
  const blobUrl = URL.createObjectURL(blob);

  return {
    assetName,
    fileName: `${safeFile}.glb`,
    byteLength: arrayBuffer.byteLength,
    sha256,
    roundTripPassed: parsed.meshCount > 0 && parsed.triangleCount > 0,
    meshCount: parsed.meshCount,
    triangleCount: parsed.triangleCount,
    boundingBox: parsed.boundingBox,
    exportedAt: new Date().toISOString(),
    blobUrl,
  };
}

const importedGlbCache = new Map<string, ArrayBuffer>();

export function registerImportedGlbBuffer(assetId: string, buffer: ArrayBuffer) {
  importedGlbCache.set(assetId, buffer.slice(0));
}

export async function loadImportedGlbGroup(assetId: string, base64Fallback?: string): Promise<THREE.Group> {
  let buffer = importedGlbCache.get(assetId);
  if (!buffer && base64Fallback) {
    const binaryString = atob(base64Fallback);
    const bytes = new Uint8Array(binaryString.length);
    for (let i = 0; i < binaryString.length; i++) {
      bytes[i] = binaryString.charCodeAt(i);
    }
    buffer = bytes.buffer;
    importedGlbCache.set(assetId, buffer);
  }
  if (!buffer) {
    throw new Error('Imported GLB binary buffer is not available.');
  }

  const loader = new GLTFLoader();
  return new Promise<THREE.Group>((resolve, reject) => {
    loader.parse(
      buffer!.slice(0),
      '',
      (gltf) => {
        const root = new THREE.Group();
        root.add(gltf.scene);
        // Normalize bottom-center pivot to Y = 0
        const box = new THREE.Box3().setFromObject(root);
        if (!box.isEmpty()) {
          const center = box.getCenter(new THREE.Vector3());
          const size = box.getSize(new THREE.Vector3());
          const maxDim = Math.max(size.x, size.y, size.z, 0.001);
          const scaleFactor = maxDim > 8 ? 4 / maxDim : maxDim < 0.4 ? 1.5 / maxDim : 1;
          gltf.scene.scale.multiplyScalar(scaleFactor);
          gltf.scene.position.set(
            -center.x * scaleFactor,
            -box.min.y * scaleFactor,
            -center.z * scaleFactor
          );
        }
        resolve(root);
      },
      (err) => reject(err)
    );
  });
}

export async function inspectUploadedGlbFile(file: File): Promise<{
  buffer: ArrayBuffer;
  sha256: string;
  meshCount: number;
  dimensions: [number, number, number];
  base64?: string;
}> {
  const buffer = await file.arrayBuffer();
  const sha256 = await computeSha256Hex(buffer);
  const loader = new GLTFLoader();

  const stats = await new Promise<{ meshCount: number; dimensions: [number, number, number] }>(
    (resolve, reject) => {
      loader.parse(
        buffer.slice(0),
        '',
        (gltf) => {
          let meshCount = 0;
          gltf.scene.traverse((c) => {
            if (c instanceof THREE.Mesh) meshCount++;
          });
          const box = new THREE.Box3().setFromObject(gltf.scene);
          const size = box.getSize(new THREE.Vector3());
          resolve({
            meshCount,
            dimensions: [
              Number(Math.max(0.5, size.x).toFixed(2)),
              Number(Math.max(0.5, size.y).toFixed(2)),
              Number(Math.max(0.5, size.z).toFixed(2)),
            ],
          });
        },
        (err) => reject(err)
      );
    }
  );

  // Store base64 in localStorage only if compact (<= 1.2 MB)
  let base64: string | undefined;
  if (buffer.byteLength <= 1_200_000) {
    const bytes = new Uint8Array(buffer);
    let str = '';
    for (let i = 0; i < bytes.length; i++) {
      str += String.fromCharCode(bytes[i]);
    }
    base64 = btoa(str);
  }

  return {
    buffer,
    sha256,
    meshCount: stats.meshCount,
    dimensions: stats.dimensions,
    base64,
  };
}
