import * as THREE from 'three';

export interface PbrTextureSet {
  map: THREE.CanvasTexture;
  roughnessMap?: THREE.CanvasTexture;
  bumpMap?: THREE.CanvasTexture;
  emissiveMap?: THREE.CanvasTexture;
}

class ProceduralTextureLibrary {
  private cache = new Map<string, PbrTextureSet>();
  private singleCache = new Map<string, THREE.CanvasTexture>();
  private maxAnisotropy = 8;

  setMaxAnisotropy(value: number) {
    this.maxAnisotropy = Math.min(Math.max(1, value), 16);
  }

  private configureTexture(
    canvas: HTMLCanvasElement,
    isColor: boolean,
    repeatX = 1,
    repeatY = 1
  ): THREE.CanvasTexture {
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeatX, repeatY);
    tex.anisotropy = this.maxAnisotropy;
    tex.needsUpdate = true;
    return tex;
  }

  getMotherboardPcb(repeat = 8): PbrTextureSet {
    const key = `pcb_${repeat}`;
    if (this.cache.has(key)) return this.cache.get(key)!;

    const size = 512;
    const colorCanvas = document.createElement('canvas');
    colorCanvas.width = size;
    colorCanvas.height = size;
    const ctx = colorCanvas.getContext('2d')!;

    const emissiveCanvas = document.createElement('canvas');
    emissiveCanvas.width = size;
    emissiveCanvas.height = size;
    const ectx = emissiveCanvas.getContext('2d')!;

    const roughCanvas = document.createElement('canvas');
    roughCanvas.width = size;
    roughCanvas.height = size;
    const rctx = roughCanvas.getContext('2d')!;

    // Deep emerald-obsidian motherboard solder mask base (matching approved LeeWay motherboard imagery)
    ctx.fillStyle = '#051510';
    ctx.fillRect(0, 0, size, size);

    ectx.fillStyle = '#000000';
    ectx.fillRect(0, 0, size, size);

    rctx.fillStyle = '#848484';
    rctx.fillRect(0, 0, size, size);

    // Subtle emerald micro-fiberglass weave
    ctx.strokeStyle = 'rgba(16, 110, 78, 0.28)';
    ctx.lineWidth = 1;
    for (let i = 0; i < size; i += 16) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i, size);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, i);
      ctx.lineTo(size, i);
      ctx.stroke();
    }

    // Copper, imperial gold & emerald routed circuit buses
    const traces = [
      [32, 0, 32, 160, 96, 224, 96, 512],
      [48, 0, 48, 152, 112, 216, 112, 512],
      [64, 0, 64, 144, 128, 208, 128, 512],
      [0, 320, 192, 320, 256, 256, 512, 256],
      [0, 336, 184, 336, 248, 272, 512, 272],
      [384, 0, 384, 192, 320, 256, 320, 512],
      [400, 0, 400, 200, 336, 264, 336, 512],
      [0, 96, 224, 96, 288, 160, 512, 160],
    ];

    traces.forEach((pts, idx) => {
      const isGold = idx % 2 === 0;
      ctx.strokeStyle = isGold ? '#d9a438' : '#10b981';
      ctx.lineWidth = isGold ? 3.2 : 2.2;
      ctx.beginPath();
      ctx.moveTo(pts[0], pts[1]);
      for (let p = 2; p < pts.length; p += 2) {
        ctx.lineTo(pts[p], pts[p + 1]);
      }
      ctx.stroke();

      // Glowing emerald & imperial-gold fiber bus lines
      if (idx === 1 || idx === 3 || idx === 5 || idx === 6) {
        ectx.strokeStyle = idx === 3 || idx === 6 ? '#f59e0b' : '#10b981';
        ectx.lineWidth = 2.4;
        ectx.beginPath();
        ectx.moveTo(pts[0], pts[1]);
        for (let p = 2; p < pts.length; p += 2) {
          ectx.lineTo(pts[p], pts[p + 1]);
        }
        ectx.stroke();
      }

      // Shiny low roughness over copper/gold
      rctx.strokeStyle = '#303030';
      rctx.lineWidth = 4;
      rctx.beginPath();
      rctx.moveTo(pts[0], pts[1]);
      for (let p = 2; p < pts.length; p += 2) {
        rctx.lineTo(pts[p], pts[p + 1]);
      }
      rctx.stroke();
    });

    // Gold plated via pads
    const vias = [
      [96, 224],
      [128, 208],
      [256, 256],
      [320, 256],
      [224, 96],
      [384, 192],
      [192, 320],
      [448, 416],
      [64, 432],
    ];
    for (const [vx, vy] of vias) {
      ctx.fillStyle = '#eab308';
      ctx.beginPath();
      ctx.arc(vx, vy, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#060c14';
      ctx.beginPath();
      ctx.arc(vx, vy, 3, 0, Math.PI * 2);
      ctx.fill();
      rctx.fillStyle = '#202020';
      rctx.beginPath();
      rctx.arc(vx, vy, 8, 0, Math.PI * 2);
      rctx.fill();
    }

    const set: PbrTextureSet = {
      map: this.configureTexture(colorCanvas, true, repeat, repeat),
      emissiveMap: this.configureTexture(emissiveCanvas, true, repeat, repeat),
      roughnessMap: this.configureTexture(roughCanvas, false, repeat, repeat),
      bumpMap: this.configureTexture(roughCanvas, false, repeat, repeat),
    };
    this.cache.set(key, set);
    return set;
  }

  getCpuIhsTexture(): PbrTextureSet {
    const key = 'leeway_cpu_ihs';
    if (this.cache.has(key)) return this.cache.get(key)!;

    const size = 512;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d')!;

    const emissive = document.createElement('canvas');
    emissive.width = size;
    emissive.height = size;
    const ectx = emissive.getContext('2d')!;

    // Deep obsidian-emerald & brushed gold sovereign IHS die (matching image_6af13174.png)
    const grad = ctx.createRadialGradient(size / 2, size / 2, 24, size / 2, size / 2, size * 0.65);
    grad.addColorStop(0, '#122921');
    grad.addColorStop(0.65, '#0b1815');
    grad.addColorStop(1, '#060c0b');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);

    // Brushed metallic hairline grain
    for (let y = 0; y < size; y += 2) {
      ctx.fillStyle = y % 4 === 0 ? 'rgba(255,235,180,0.03)' : 'rgba(0,0,0,0.05)';
      ctx.fillRect(0, y, size, 1);
    }

    // Double Sovereign Gold perimeter bezel
    ctx.strokeStyle = '#f5c352';
    ctx.lineWidth = 10;
    ctx.strokeRect(24, 24, size - 48, size - 48);

    ctx.strokeStyle = '#10b981';
    ctx.lineWidth = 3;
    ctx.strokeRect(42, 42, size - 84, size - 84);

    // Pin-1 alignment gold triangle
    ctx.fillStyle = '#fbbf24';
    ctx.beginPath();
    ctx.moveTo(42, size - 42);
    ctx.lineTo(86, size - 42);
    ctx.lineTo(42, size - 86);
    ctx.closePath();
    ctx.fill();

    // Sculpted Golden Sovereign Medallion & Crown Emblem at top center
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(size / 2, 148, 54, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = 'rgba(245, 158, 11, 0.22)';
    ctx.fill();

    // Crown silhouette inside medallion
    ctx.fillStyle = '#fcd34d';
    ctx.beginPath();
    ctx.moveTo(size / 2 - 30, 166);
    ctx.lineTo(size / 2 - 34, 134);
    ctx.lineTo(size / 2 - 14, 150);
    ctx.lineTo(size / 2, 122);
    ctx.lineTo(size / 2 + 14, 150);
    ctx.lineTo(size / 2 + 34, 134);
    ctx.lineTo(size / 2 + 30, 166);
    ctx.closePath();
    ctx.fill();

    // Authentic LEEWAY INDUSTRIES silicon branding
    ctx.fillStyle = '#fef3c7';
    ctx.font = '800 68px Outfit, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('LEEWAY', size / 2, 272);

    ctx.fillStyle = '#f5c352';
    ctx.font = '700 28px Outfit, sans-serif';
    ctx.fillText('INDUSTRIES®', size / 2, 326);

    ctx.fillStyle = '#34d399';
    ctx.font = '600 18px JetBrains Mono, monospace';
    ctx.fillText('∞  A WORLD IN WORLDS  ∞', size / 2, 384);

    // Emissive map for radiant gold & emerald lettering
    ectx.fillStyle = '#000000';
    ectx.fillRect(0, 0, size, size);
    ectx.strokeStyle = '#f59e0b';
    ectx.lineWidth = 5;
    ectx.strokeRect(24, 24, size - 48, size - 48);
    ectx.strokeStyle = '#10b981';
    ectx.lineWidth = 3;
    ectx.strokeRect(42, 42, size - 84, size - 84);
    ectx.strokeStyle = '#fbbf24';
    ectx.lineWidth = 5;
    ectx.beginPath();
    ectx.arc(size / 2, 148, 54, 0, Math.PI * 2);
    ectx.stroke();
    ectx.fillStyle = '#fbbf24';
    ectx.font = '800 68px Outfit, sans-serif';
    ectx.textAlign = 'center';
    ectx.textBaseline = 'middle';
    ectx.fillText('LEEWAY', size / 2, 272);
    ectx.fillStyle = '#10b981';
    ectx.font = '600 18px JetBrains Mono, monospace';
    ectx.fillText('∞  A WORLD IN WORLDS  ∞', size / 2, 384);

    const set: PbrTextureSet = {
      map: this.configureTexture(canvas, true, 1, 1),
      emissiveMap: this.configureTexture(emissive, true, 1, 1),
    };
    this.cache.set(key, set);
    return set;
  }

  getArchitecturalGlass(accentHex = '#38bdf8'): PbrTextureSet {
    const key = `arch_glass_${accentHex}`;
    if (this.cache.has(key)) return this.cache.get(key)!;

    const size = 512;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d')!;

    const emissive = document.createElement('canvas');
    emissive.width = size;
    emissive.height = size;
    const ectx = emissive.getContext('2d')!;

    const rough = document.createElement('canvas');
    rough.width = size;
    rough.height = size;
    const rctx = rough.getContext('2d')!;

    ctx.fillStyle = '#101b2b';
    ctx.fillRect(0, 0, size, size);
    ectx.fillStyle = '#000000';
    ectx.fillRect(0, 0, size, size);
    rctx.fillStyle = '#252525';
    rctx.fillRect(0, 0, size, size);

    const cols = 8;
    const rows = 12;
    const cw = size / cols;
    const rh = size / rows;

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const seed = (r * 31 + c * 17) % 11;
        const lit = seed < 5;
        const warm = seed % 3 === 0;
        const x = c * cw + 4;
        const y = r * rh + 4;
        const w = cw - 8;
        const h = rh - 8;

        // Window pane gradient
        const g = ctx.createLinearGradient(x, y, x, y + h);
        if (lit) {
          g.addColorStop(0, warm ? '#3b4a5e' : '#1d364f');
          g.addColorStop(1, warm ? '#6f5c43' : '#264b6b');
        } else {
          g.addColorStop(0, '#0f1c2e');
          g.addColorStop(1, '#192a40');
        }
        ctx.fillStyle = g;
        ctx.fillRect(x, y, w, h);

        if (lit) {
          ectx.fillStyle = warm ? '#b5884a' : accentHex;
          ectx.globalAlpha = warm ? 0.55 : 0.35;
          ectx.fillRect(x + 2, y + 3, w - 4, h - 6);
          ectx.globalAlpha = 1;
        }
      }
      // Structural floor spandrel beam
      ctx.fillStyle = '#1b2434';
      ctx.fillRect(0, r * rh, size, 5);
      rctx.fillStyle = '#b0b0b0';
      rctx.fillRect(0, r * rh, size, 5);
    }

    // Vertical aluminum mullions
    for (let c = 0; c <= cols; c++) {
      ctx.fillStyle = '#243044';
      ctx.fillRect(c * cw - 2, 0, 4, size);
      rctx.fillStyle = '#a0a0a0';
      rctx.fillRect(c * cw - 2, 0, 4, size);
    }

    const set: PbrTextureSet = {
      map: this.configureTexture(canvas, true, 1, 1),
      emissiveMap: this.configureTexture(emissive, true, 1, 1),
      roughnessMap: this.configureTexture(rough, false, 1, 1),
    };
    this.cache.set(key, set);
    return set;
  }

  getWoodCladding(): PbrTextureSet {
    const key = 'wood_cladding';
    if (this.cache.has(key)) return this.cache.get(key)!;

    const size = 256;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d')!;

    ctx.fillStyle = '#6f4c34';
    ctx.fillRect(0, 0, size, size);

    const planks = 12;
    const ph = size / planks;
    for (let i = 0; i < planks; i++) {
      const shade = ((i * 23) % 24) - 12;
      ctx.fillStyle = `rgb(${112 + shade}, ${76 + Math.floor(shade * 0.7)}, ${50 + Math.floor(shade * 0.5)})`;
      ctx.fillRect(0, i * ph + 1, size, ph - 2);
      ctx.fillStyle = 'rgba(20, 10, 4, 0.35)';
      ctx.fillRect(0, i * ph, size, 1.5);
    }

    const set: PbrTextureSet = {
      map: this.configureTexture(canvas, true, 2, 2),
      bumpMap: this.configureTexture(canvas, false, 2, 2),
    };
    this.cache.set(key, set);
    return set;
  }

  getConcreteStucco(): PbrTextureSet {
    const key = 'concrete_stucco';
    if (this.cache.has(key)) return this.cache.get(key)!;

    const size = 256;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d')!;

    ctx.fillStyle = '#535b66';
    ctx.fillRect(0, 0, size, size);

    for (let i = 0; i < 1800; i++) {
      const x = (i * 73) % size;
      const y = (i * 137) % size;
      const v = 70 + ((i * 29) % 36);
      ctx.fillStyle = `rgba(${v}, ${v + 4}, ${v + 10}, 0.25)`;
      ctx.fillRect(x, y, 2, 2);
    }
    ctx.strokeStyle = 'rgba(255,255,255,0.06)';
    ctx.lineWidth = 1;
    ctx.strokeRect(0, 0, size, size / 2);
    ctx.strokeRect(0, size / 2, size, size / 2);

    const set: PbrTextureSet = {
      map: this.configureTexture(canvas, true, 2, 2),
      bumpMap: this.configureTexture(canvas, false, 2, 2),
    };
    this.cache.set(key, set);
    return set;
  }

  getBrushedMetal(baseHex = '#4b5563'): PbrTextureSet {
    const key = `metal_${baseHex}`;
    if (this.cache.has(key)) return this.cache.get(key)!;

    const size = 256;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d')!;

    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, size, size);

    for (let y = 0; y < size; y++) {
      const alpha = ((y * 19) % 10) * 0.008;
      ctx.fillStyle = y % 2 === 0 ? `rgba(255,255,255,${alpha})` : `rgba(0,0,0,${alpha})`;
      ctx.fillRect(0, y, size, 1);
    }

    const set: PbrTextureSet = {
      map: this.configureTexture(canvas, true, 1, 1),
      bumpMap: this.configureTexture(canvas, false, 1, 1),
    };
    this.cache.set(key, set);
    return set;
  }

  getNaturalGround(): PbrTextureSet {
    const key = 'natural_ground';
    if (this.cache.has(key)) return this.cache.get(key)!;

    const size = 512;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d')!;

    ctx.fillStyle = '#1f2d27';
    ctx.fillRect(0, 0, size, size);

    for (let i = 0; i < 4000; i++) {
      const x = (i * 97) % size;
      const y = (i * 193) % size;
      const r = 24 + ((i * 13) % 24);
      const g = 42 + ((i * 29) % 34);
      const b = 30 + ((i * 17) % 18);
      ctx.fillStyle = `rgba(${r},${g},${b},0.45)`;
      ctx.fillRect(x, y, 4, 4);
    }

    const set: PbrTextureSet = {
      map: this.configureTexture(canvas, true, 10, 10),
      bumpMap: this.configureTexture(canvas, false, 10, 10),
    };
    this.cache.set(key, set);
    return set;
  }

  getBrickTexture(): PbrTextureSet {
    const key = 'architectural_brick';
    if (this.cache.has(key)) return this.cache.get(key)!;
    const size = 256;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d')!;
    ctx.fillStyle = '#4a3d38';
    ctx.fillRect(0, 0, size, size);
    const rows = 8;
    const cols = 4;
    const rh = size / rows;
    const cw = size / cols;
    for (let r = 0; r < rows; r++) {
      const offset = (r % 2) * (cw * 0.5);
      for (let c = -1; c <= cols; c++) {
        const shade = ((r * 19 + c * 31) % 24) - 12;
        ctx.fillStyle = `rgb(${132 + shade}, ${68 + Math.floor(shade * 0.6)}, ${52 + Math.floor(shade * 0.4)})`;
        ctx.fillRect(c * cw + offset + 2, r * rh + 2, cw - 4, rh - 4);
      }
    }
    const set: PbrTextureSet = {
      map: this.configureTexture(canvas, true, 2, 2),
      bumpMap: this.configureTexture(canvas, false, 2, 2),
    };
    this.cache.set(key, set);
    return set;
  }

  getWaterTexture(): PbrTextureSet {
    const key = 'emerald_water';
    if (this.cache.has(key)) return this.cache.get(key)!;
    const size = 256;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d')!;
    const grad = ctx.createLinearGradient(0, 0, size, size);
    grad.addColorStop(0, '#065f46');
    grad.addColorStop(0.5, '#0e7490');
    grad.addColorStop(1, '#047857');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
    ctx.strokeStyle = 'rgba(167, 243, 208, 0.35)';
    ctx.lineWidth = 2;
    for (let y = 12; y < size; y += 22) {
      ctx.beginPath();
      for (let x = 0; x <= size; x += 16) {
        const wy = y + Math.sin((x / size) * Math.PI * 4 + y) * 5;
        if (x === 0) ctx.moveTo(x, wy);
        else ctx.lineTo(x, wy);
      }
      ctx.stroke();
    }
    const set: PbrTextureSet = {
      map: this.configureTexture(canvas, true, 3, 3),
      bumpMap: this.configureTexture(canvas, false, 3, 3),
    };
    this.cache.set(key, set);
    return set;
  }

  getCarrierBadgeTexture(
    kind: 'pdf' | 'file' | 'folder' | 'image' | 'audio' | 'video' | 'archive' | 'app'
  ): THREE.CanvasTexture {
    const key = `carrier_badge_${kind}`;
    if (this.singleCache.has(key)) return this.singleCache.get(key)!;

    const size = 256;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d')!;

    if (kind === 'pdf') {
      ctx.fillStyle = '#1e1014';
      ctx.fillRect(0, 0, size, size);
      ctx.fillStyle = '#dc2626';
      ctx.fillRect(18, 22, size - 36, 76);
      ctx.fillStyle = '#ffffff';
      ctx.font = '700 46px Outfit, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('PDF', size / 2, 62);

      // Stylized document lines
      ctx.fillStyle = '#e2e8f0';
      for (let i = 0; i < 4; i++) {
        ctx.fillRect(34, 126 + i * 24, i === 3 ? 110 : size - 68, 9);
      }
    } else if (kind === 'file') {
      // Distinct Generic File Carrier identity (binary/text document bars — NEVER an image icon)
      ctx.fillStyle = '#0f1826';
      ctx.fillRect(0, 0, size, size);
      ctx.fillStyle = '#2563eb';
      ctx.fillRect(18, 22, size - 36, 66);
      ctx.fillStyle = '#f8fafc';
      ctx.font = '700 36px JetBrains Mono, monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('FILE', size / 2, 56);

      ctx.fillStyle = '#93c5fd';
      ctx.font = '600 18px JetBrains Mono, monospace';
      ctx.fillText('01001100 01010111', size / 2, 124);
      ctx.fillStyle = '#cbd5e1';
      for (let i = 0; i < 3; i++) {
        ctx.fillRect(34, 152 + i * 26, i === 2 ? 128 : size - 68, 8);
      }
    } else if (kind === 'folder') {
      ctx.fillStyle = '#1d160b';
      ctx.fillRect(0, 0, size, size);
      ctx.fillStyle = '#d97706';
      ctx.fillRect(20, 44, size - 40, size - 70);
      ctx.fillStyle = '#f59e0b';
      ctx.fillRect(20, 22, 108, 30);
      ctx.fillStyle = '#0f172a';
      ctx.font = '700 32px Outfit, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('DIR', size / 2, size / 2 + 12);
    } else if (kind === 'audio' || kind === 'video' || kind === 'archive' || kind === 'app') {
      const cfg = {
        audio: { bg: '#160d24', bar: '#a855f7', label: 'AUDIO', sub: '24-BIT PCM' },
        video: { bg: '#1e101c', bar: '#ec4899', label: 'VIDEO', sub: '4K STREAM' },
        archive: { bg: '#1b160c', bar: '#eab308', label: 'ZIP', sub: 'SHA-256 ARC' },
        app: { bg: '#081b15', bar: '#10b981', label: 'APP', sub: 'LEEWAY PKG' },
      }[kind];
      ctx.fillStyle = cfg.bg;
      ctx.fillRect(0, 0, size, size);
      ctx.fillStyle = cfg.bar;
      ctx.fillRect(18, 22, size - 36, 72);
      ctx.fillStyle = '#ffffff';
      ctx.font = '800 38px Outfit, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(cfg.label, size / 2, 58);
      ctx.fillStyle = '#cbd5e1';
      ctx.font = '600 20px JetBrains Mono, monospace';
      ctx.fillText(cfg.sub, size / 2, 146);
      ctx.strokeStyle = cfg.bar;
      ctx.lineWidth = 4;
      ctx.strokeRect(32, 182, size - 64, 34);
    } else {
      ctx.fillStyle = '#0a1c1b';
      ctx.fillRect(0, 0, size, size);
      ctx.strokeStyle = '#14b8a6';
      ctx.lineWidth = 8;
      ctx.strokeRect(20, 20, size - 40, size - 40);
      // Sun + mountain vector emblem
      ctx.fillStyle = '#5eead4';
      ctx.beginPath();
      ctx.arc(82, 82, 22, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#0d9488';
      ctx.beginPath();
      ctx.moveTo(34, 214);
      ctx.lineTo(110, 118);
      ctx.lineTo(164, 174);
      ctx.lineTo(192, 136);
      ctx.lineTo(222, 214);
      ctx.closePath();
      ctx.fill();
    }

    const tex = this.configureTexture(canvas, true, 1, 1);
    this.singleCache.set(key, tex);
    return tex;
  }

  getContactShadowTexture(): THREE.CanvasTexture {
    const key = 'contact_shadow';
    if (this.singleCache.has(key)) return this.singleCache.get(key)!;

    const size = 128;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d')!;

    const grad = ctx.createRadialGradient(size / 2, size / 2, 4, size / 2, size / 2, size / 2);
    grad.addColorStop(0, 'rgba(0, 0, 0, 0.58)');
    grad.addColorStop(0.55, 'rgba(0, 0, 0, 0.22)');
    grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);

    const tex = this.configureTexture(canvas, true, 1, 1);
    tex.wrapS = THREE.ClampToEdgeWrapping;
    tex.wrapT = THREE.ClampToEdgeWrapping;
    this.singleCache.set(key, tex);
    return tex;
  }

  disposeAll() {
    this.cache.forEach((set) => {
      set.map.dispose();
      set.roughnessMap?.dispose();
      set.bumpMap?.dispose();
      set.emissiveMap?.dispose();
    });
    this.cache.clear();
    this.singleCache.forEach((tex) => tex.dispose());
    this.singleCache.clear();
  }
}

export const textureLibrary = new ProceduralTextureLibrary();
