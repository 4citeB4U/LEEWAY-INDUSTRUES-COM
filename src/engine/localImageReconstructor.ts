import { CatalogCategory, CustomBlueprintPart } from './types';

function rgbToHex(r: number, g: number, b: number): string {
  const toHex = (n: number) =>
    Math.max(0, Math.min(255, Math.round(n)))
      .toString(16)
      .padStart(2, '0');
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

/**
 * Deterministic client-side pixel-silhouette & luminance depth reconstructor.
 * Analyzes an uploaded image on an offscreen 2D canvas, segments foreground rows
 * from border background tone, extracts dominant colors per elevation band, and
 * synthesizes an authentic multi-part 3D volumetric model (never a flat image plane).
 */
export async function reconstructLocallyFromImage(
  imageDataUrl: string,
  mode: 'architectural' | 'product' | 'organic',
  depthMultiplier = 1.0
): Promise<{
  suggestedName: string;
  category: CatalogCategory;
  description: string;
  inferredGeometrySummary: string;
  parts: CustomBlueprintPart[];
}> {
  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const el = new Image();
    el.crossOrigin = 'anonymous';
    el.onload = () => resolve(el);
    el.onerror = () => reject(new Error('Could not decode reference image for local analysis.'));
    el.src = imageDataUrl;
  });

  const sampleSize = 48;
  const canvas = document.createElement('canvas');
  canvas.width = sampleSize;
  canvas.height = sampleSize;
  const ctx = canvas.getContext('2d')!;
  ctx.drawImage(img, 0, 0, sampleSize, sampleSize);
  const data = ctx.getImageData(0, 0, sampleSize, sampleSize).data;

  // Estimate background color from the four corners
  const corners = [
    0,
    (sampleSize - 1) * 4,
    (sampleSize - 1) * sampleSize * 4,
    ((sampleSize - 1) * sampleSize + (sampleSize - 1)) * 4,
  ];
  let bgR = 0;
  let bgG = 0;
  let bgB = 0;
  corners.forEach((idx) => {
    bgR += data[idx];
    bgG += data[idx + 1];
    bgB += data[idx + 2];
  });
  bgR /= 4;
  bgG /= 4;
  bgB /= 4;

  // Divide height into horizontal elevation bands from bottom to top
  const bandCount = mode === 'architectural' ? 7 : mode === 'organic' ? 8 : 6;
  const parts: CustomBlueprintPart[] = [];
  const totalHeight = mode === 'architectural' ? 4.4 : mode === 'organic' ? 3.4 : 2.6;
  const bandHeight = totalHeight / bandCount;

  let avgWarmth = 0;
  let activeBandCount = 0;

  for (let b = 0; b < bandCount; b++) {
    // b = 0 is bottom band
    const yStart = Math.floor(((bandCount - 1 - b) / bandCount) * sampleSize);
    const yEnd = Math.floor(((bandCount - b) / bandCount) * sampleSize);

    let minX = sampleSize;
    let maxX = -1;
    let sumR = 0;
    let sumG = 0;
    let sumB = 0;
    let count = 0;

    for (let y = yStart; y < yEnd; y++) {
      for (let x = 0; x < sampleSize; x++) {
        const i = (y * sampleSize + x) * 4;
        const r = data[i];
        const g = data[i + 1];
        const bl = data[i + 2];
        const a = data[i + 3];
        const diff = Math.abs(r - bgR) + Math.abs(g - bgG) + Math.abs(bl - bgB);
        if (a > 40 && diff > 42) {
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          sumR += r;
          sumG += g;
          sumB += bl;
          count++;
        }
      }
    }

    if (count < 4 || maxX <= minX) {
      // Fallback structural mass if band is sparse
      const fallbackWidth = Math.max(0.6, (1 - b / (bandCount + 2)) * 2.1);
      parts.push({
        label: `Tier ${b + 1} Structural Core`,
        shape: mode === 'organic' ? 'sphere' : 'box',
        position: [0, b * bandHeight + bandHeight * 0.5, 0],
        rotation: [0, 0, 0],
        scale: [fallbackWidth, bandHeight * 0.96, fallbackWidth * 0.72 * depthMultiplier],
        color: b === 0 ? '#334155' : '#475569',
        metalness: mode === 'architectural' ? 0.55 : 0.2,
        roughness: mode === 'architectural' ? 0.35 : 0.7,
        surfaceFinish: mode === 'architectural' ? 'concrete' : 'stone',
      });
      continue;
    }

    activeBandCount++;
    const r = sumR / count;
    const g = sumG / count;
    const bl = sumB / count;
    avgWarmth += r - bl;

    const widthRatio = (maxX - minX + 1) / sampleSize;
    const centerRatio = ((minX + maxX) / 2 / sampleSize - 0.5) * 2.4;
    const width = Math.max(0.45, widthRatio * 3.4);
    const depth = Math.max(0.45, width * (mode === 'architectural' ? 0.78 : 0.85) * depthMultiplier);
    const hex = rgbToHex(r, g, bl);
    const luma = (0.299 * r + 0.587 * g + 0.114 * bl) / 255;

    const shape: CustomBlueprintPart['shape'] =
      mode === 'organic'
        ? b <= 1
          ? 'cylinder'
          : 'sphere'
        : mode === 'product' && b === 0
          ? 'cylinder'
          : 'box';

    parts.push({
      label: `Elevation Tier ${b + 1}`,
      shape,
      position: [Number(centerRatio.toFixed(2)), Number((b * bandHeight + bandHeight * 0.5).toFixed(2)), 0],
      rotation: [0, 0, 0],
      scale: [Number(width.toFixed(2)), Number((bandHeight * 1.02).toFixed(2)), Number(depth.toFixed(2))],
      color: hex,
      metalness: mode === 'architectural' ? (luma > 0.65 ? 0.75 : 0.35) : mode === 'product' ? 0.55 : 0.08,
      roughness: mode === 'organic' ? 0.78 : luma > 0.65 ? 0.22 : 0.52,
      emissive: luma > 0.82 ? hex : undefined,
      emissiveIntensity: luma > 0.82 ? 0.6 : 0,
      surfaceFinish:
        mode === 'architectural'
          ? luma > 0.65
            ? 'glass'
            : 'concrete'
          : mode === 'organic'
            ? b <= 1
              ? 'wood'
              : 'foliage'
            : 'metal',
    });

    // Add secondary architectural trim / side wings for structural depth
    if (mode === 'architectural' && b % 2 === 1 && width > 1.2) {
      parts.push({
        label: `Tier ${b + 1} Facade Rib`,
        shape: 'box',
        position: [Number(centerRatio.toFixed(2)), Number((b * bandHeight + bandHeight).toFixed(2)), 0],
        rotation: [0, 0, 0],
        scale: [Number((width + 0.22).toFixed(2)), 0.11, Number((depth + 0.22).toFixed(2))],
        color: '#1e293b',
        metalness: 0.82,
        roughness: 0.25,
        surfaceFinish: 'metal',
      });
    }
  }

  // Add base plinth for architectural & product objects
  if (mode !== 'organic') {
    parts.unshift({
      label: 'Foundation Plinth',
      shape: mode === 'product' ? 'cylinder' : 'box',
      position: [0, 0.12, 0],
      rotation: [0, 0, 0],
      scale: [2.8, 0.24, 2.2 * depthMultiplier],
      color: '#18202f',
      metalness: 0.75,
      roughness: 0.3,
      surfaceFinish: 'metal',
    });
  }

  const category: CatalogCategory =
    mode === 'architectural'
      ? avgWarmth > 20
        ? 'Houses'
        : 'Buildings'
      : mode === 'organic'
        ? 'Vegetation'
        : 'Furniture';

  return {
    suggestedName:
      mode === 'architectural'
        ? 'Reconstructed Architectural Structure'
        : mode === 'organic'
          ? 'Reconstructed Organic Asset'
          : 'Reconstructed Studio Object',
    category,
    description: `Volumetric 3D reconstruction extracted from ${activeBandCount} foreground silhouette elevation bands with inferred depth symmetry.`,
    inferredGeometrySummary: `Segmented ${activeBandCount} foreground elevation slices against border background; inferred rear/side symmetry at ${Math.round(depthMultiplier * 100)}% depth ratio with PBR roughness/metalness contrast across ${parts.length} structural parts.`,
    parts,
  };
}

/**
 * Generates crisp built-in procedural reference image data URLs so the Creator can
 * test the Image-to-3D workflow immediately without needing an external file URL.
 */
export function createSampleReferenceImage(preset: 'modern_villa' | 'cyber_tower' | 'studio_chair'): string {
  const c = document.createElement('canvas');
  c.width = 480;
  c.height = 360;
  const ctx = c.getContext('2d')!;

  // Clean studio gradient background
  const bg = ctx.createLinearGradient(0, 0, 0, 360);
  bg.addColorStop(0, '#0d1320');
  bg.addColorStop(1, '#182235');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 480, 360);

  if (preset === 'modern_villa') {
    // Ground plinth
    ctx.fillStyle = '#252e3d';
    ctx.fillRect(85, 276, 310, 24);
    // Lower concrete volume
    ctx.fillStyle = '#525b68';
    ctx.fillRect(105, 186, 270, 90);
    // Cedar entrance wall
    ctx.fillStyle = '#9c6239';
    ctx.fillRect(118, 194, 88, 82);
    // Warm lit window wall
    ctx.fillStyle = '#f5b841';
    ctx.fillRect(222, 200, 134, 66);
    // Upper cantilevered volume
    ctx.fillStyle = '#6b7280';
    ctx.fillRect(82, 102, 300, 84);
    // Cedar overhang soffit
    ctx.fillStyle = '#b06d3d';
    ctx.fillRect(82, 180, 300, 10);
    // Upper panoramic glass
    ctx.fillStyle = '#fde68a';
    ctx.fillRect(108, 120, 240, 48);
    // Flat architectural roofline
    ctx.fillStyle = '#1e2430';
    ctx.fillRect(70, 86, 330, 18);
  } else if (preset === 'cyber_tower') {
    ctx.fillStyle = '#1f2937';
    ctx.fillRect(140, 285, 200, 30);
    ctx.fillStyle = '#243b55';
    ctx.fillRect(160, 140, 160, 145);
    ctx.fillStyle = '#38bdf8';
    for (let y = 152; y < 275; y += 18) {
      ctx.fillRect(172, y, 136, 6);
    }
    ctx.fillStyle = '#334155';
    ctx.fillRect(188, 72, 104, 68);
    ctx.fillStyle = '#f59e0b';
    ctx.fillRect(198, 92, 84, 10);
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(236, 30, 8, 44);
  } else {
    // Studio ergonomic chair silhouette
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(175, 286, 130, 12);
    ctx.fillRect(232, 218, 16, 70);
    ctx.fillStyle = '#334155';
    ctx.fillRect(168, 200, 144, 24);
    ctx.fillStyle = '#1e3a5f';
    ctx.fillRect(182, 92, 116, 108);
    ctx.fillStyle = '#60a5fa';
    ctx.fillRect(198, 112, 84, 68);
    ctx.fillStyle = '#1f2937';
    ctx.fillRect(202, 60, 76, 26);
  }

  return c.toDataURL('image/png');
}
