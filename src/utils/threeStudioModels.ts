import * as THREE from 'three';

export type StudioProductId = 'glow-sign' | 'standee' | 'mug' | 'hoarding';
export type StudioFinish = 'gloss' | 'matte';
export type StudioLightingMode = 'night' | 'daylight';

export interface StudioArtworkConfig {
  title: string;
  subtitle: string;
  accentHex: string;
  uploadedImage: HTMLImageElement | null;
  lightingMode: StudioLightingMode;
  finish: StudioFinish;
}

export interface StudioModelBuildResult {
  group: THREE.Group;
  artworkMaterial: THREE.MeshPhysicalMaterial;
  emissiveMaterials: THREE.MeshStandardMaterial[];
  applyExplode: (t: number) => void;
  updateArtworkTexture: (
    cfg: StudioArtworkConfig,
    renderer: THREE.WebGLRenderer
  ) => THREE.CanvasTexture;
}

function wrapLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number
): string[] {
  const words = (text || '').trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return ['PRINT X PRESS'];
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (ctx.measureText(candidate).width <= maxWidth) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      current = word;
      if (lines.length >= maxLines - 1) break;
    }
  }
  if (current && lines.length < maxLines) {
    lines.push(current);
  }
  return lines;
}

/**
 * Procedural linear brushed-metal roughness/bump CanvasTexture (NoColorSpace).
 */
function createBrushedMetalTexture(renderer: THREE.WebGLRenderer): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#888888';
  ctx.fillRect(0, 0, 256, 256);

  for (let y = 0; y < 256; y++) {
    const shade = 110 + Math.floor(Math.sin(y * 0.7) * 18 + (Math.random() - 0.5) * 32);
    ctx.fillStyle = `rgb(${shade},${shade},${shade})`;
    ctx.fillRect(0, y, 256, 1);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  tex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  tex.needsUpdate = true;
  return tex;
}

/**
 * Procedural fine-weave vinyl/flex bump map (NoColorSpace).
 */
function createVinylWeaveBumpTexture(renderer: THREE.WebGLRenderer): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, 128, 128);

  ctx.fillStyle = '#9a9a9a';
  for (let y = 0; y < 128; y += 4) {
    ctx.fillRect(0, y, 128, 2);
  }
  ctx.fillStyle = '#6c6c6c';
  for (let x = 0; x < 128; x += 4) {
    ctx.fillRect(x, 0, 2, 128);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(16, 8);
  tex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  tex.needsUpdate = true;
  return tex;
}

/**
 * Procedural beveled rectangular frame/cabinet helper via ExtrudeGeometry.
 */
function createBeveledBoxGeometry(
  width: number,
  height: number,
  depth: number,
  radius: number,
  bevelSize = 0.015
): THREE.ExtrudeGeometry {
  const hw = width / 2 - bevelSize;
  const hh = height / 2 - bevelSize;
  const r = Math.min(radius, hw * 0.45, hh * 0.45);
  const shape = new THREE.Shape();

  shape.moveTo(-hw + r, -hh);
  shape.lineTo(hw - r, -hh);
  shape.quadraticCurveTo(hw, -hh, hw, -hh + r);
  shape.lineTo(hw, hh - r);
  shape.quadraticCurveTo(hw, hh, hw - r, hh);
  shape.lineTo(-hw + r, hh);
  shape.quadraticCurveTo(-hw, hh, -hw, hh - r);
  shape.lineTo(-hw, -hh + r);
  shape.quadraticCurveTo(-hw, -hh, -hw + r, -hh);

  const geom = new THREE.ExtrudeGeometry(shape, {
    depth: Math.max(0.01, depth - bevelSize * 2),
    bevelEnabled: true,
    bevelThickness: bevelSize,
    bevelSize,
    bevelSegments: 3,
    curveSegments: 8,
  });
  geom.center();
  return geom;
}

/**
 * Procedural open picture-frame bezel via ExtrudeGeometry with inner rectangular hole.
 */
function createHollowFrameBezelGeometry(
  outerW: number,
  outerH: number,
  rimThickness: number,
  depth: number
): THREE.ExtrudeGeometry {
  const hw = outerW / 2;
  const hh = outerH / 2;
  const outer = new THREE.Shape();
  outer.moveTo(-hw, -hh);
  outer.lineTo(hw, -hh);
  outer.lineTo(hw, hh);
  outer.lineTo(-hw, hh);
  outer.closePath();

  const ihw = hw - rimThickness;
  const ihh = hh - rimThickness;
  const hole = new THREE.Path();
  hole.moveTo(-ihw, -ihh);
  hole.lineTo(-ihw, ihh);
  hole.lineTo(ihw, ihh);
  hole.lineTo(ihw, -ihh);
  hole.closePath();
  outer.holes.push(hole);

  const geom = new THREE.ExtrudeGeometry(outer, {
    depth,
    bevelEnabled: true,
    bevelThickness: 0.012,
    bevelSize: 0.01,
    bevelSegments: 3,
  });
  geom.center();
  return geom;
}

export function createPrintArtworkTexture(
  productId: StudioProductId,
  cfg: StudioArtworkConfig,
  renderer: THREE.WebGLRenderer
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  const isTall = productId === 'standee';
  const isSquare = productId === 'mug';
  canvas.width = isTall ? 768 : 1024;
  canvas.height = isTall ? 1536 : isSquare ? 512 : 512;

  const ctx = canvas.getContext('2d')!;
  const w = canvas.width;
  const h = canvas.height;

  // Base gradient background
  const grad = ctx.createLinearGradient(0, 0, w, h);
  if (productId === 'mug') {
    grad.addColorStop(0, '#ffffff');
    grad.addColorStop(0.55, '#f4f4f5');
    grad.addColorStop(1, '#e4e4e7');
  } else if (cfg.lightingMode === 'night') {
    grad.addColorStop(0, '#09090b');
    grad.addColorStop(0.5, '#111827');
    grad.addColorStop(1, '#090d16');
  } else {
    grad.addColorStop(0, '#111827');
    grad.addColorStop(0.55, '#1f2937');
    grad.addColorStop(1, '#111827');
  }
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Architectural trim bands
  ctx.save();
  ctx.fillStyle = cfg.accentHex;
  if (isTall) {
    ctx.fillRect(0, 0, w, 26);
    ctx.fillRect(0, h - 92, w, 92);
  } else {
    ctx.fillRect(0, 0, w, 16);
    ctx.fillRect(0, h - 54, w, 54);
  }
  ctx.restore();

  // Swiss blueprint hairline grid + CMYK calibration corner swatches
  ctx.save();
  ctx.strokeStyle = productId === 'mug' ? 'rgba(17,24,39,0.06)' : 'rgba(255,255,255,0.08)';
  ctx.lineWidth = 1.5;
  const step = isTall ? 96 : 64;
  for (let x = step; x < w; x += step) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, h);
    ctx.stroke();
  }
  const cmyk = ['#06b6d4', '#e11d48', '#eab308', '#111827'];
  cmyk.forEach((col, i) => {
    ctx.fillStyle = col;
    ctx.fillRect(28 + i * 16, isTall ? 46 : 32, 12, 8);
  });
  ctx.restore();

  if (cfg.uploadedImage) {
    const img = cfg.uploadedImage;
    const padX = Math.round(w * 0.08);
    const padTop = Math.round(h * 0.1);
    const availW = w - padX * 2;
    const availH = h - padTop - (isTall ? 140 : 84);
    const scale = Math.min(availW / Math.max(1, img.width), availH / Math.max(1, img.height));
    const drawW = img.width * scale;
    const drawH = img.height * scale;
    const drawX = (w - drawW) / 2;
    const drawY = padTop + (availH - drawH) / 2;
    ctx.drawImage(img, drawX, drawY, drawW, drawH);
  } else {
    const isLightBg = productId === 'mug';
    const textPrimary = isLightBg ? '#111827' : '#ffffff';
    const textSecondary = isLightBg ? '#52525b' : '#d4d4d8';

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    ctx.fillStyle = cfg.accentHex;
    ctx.font = `700 ${isTall ? 32 : 22}px "Bricolage Grotesque", "DM Sans", sans-serif`;
    ctx.fillText('PRINT X PRESS · PATNA', w / 2, isTall ? 124 : 74);

    const titleFontSize = isTall ? 84 : 68;
    ctx.fillStyle = textPrimary;
    ctx.font = `800 ${titleFontSize}px "Bricolage Grotesque", "DM Sans", sans-serif`;
    const titleLines = wrapLines(ctx, cfg.title || 'YOUR BRAND HERE', w * 0.84, isTall ? 4 : 2);
    const lineHeight = titleFontSize * 1.14;
    const blockStartY =
      h * (isTall ? 0.36 : 0.41) - ((titleLines.length - 1) * lineHeight) / 2;

    titleLines.forEach((line, idx) => {
      if (!isLightBg && cfg.lightingMode === 'night') {
        ctx.shadowColor = cfg.accentHex;
        ctx.shadowBlur = 18;
      } else {
        ctx.shadowBlur = 0;
      }
      ctx.fillText(line.toUpperCase(), w / 2, blockStartY + idx * lineHeight);
    });
    ctx.shadowBlur = 0;

    ctx.fillStyle = textSecondary;
    ctx.font = `600 ${isTall ? 36 : 26}px "DM Sans", sans-serif`;
    const subY = blockStartY + titleLines.length * lineHeight + (isTall ? 48 : 30);
    ctx.fillText(
      (cfg.subtitle || '3D Acrylic · Flex · Eco-Solvent').slice(0, 44),
      w / 2,
      Math.min(subY, h - (isTall ? 210 : 108))
    );
  }

  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `700 ${isTall ? 30 : 20}px "DM Sans", sans-serif`;
  ctx.fillText(
    'KAZIPUR GALI, BHIKHANA PAHARI, PATNA  ·  +91 74810 68602',
    w / 2,
    h - (isTall ? 46 : 27)
  );

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  texture.needsUpdate = true;
  return texture;
}

export function createRadialShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(128, 128, 12, 128, 128, 124);
  grad.addColorStop(0, 'rgba(17, 24, 39, 0.56)');
  grad.addColorStop(0.55, 'rgba(17, 24, 39, 0.24)');
  grad.addColorStop(1, 'rgba(17, 24, 39, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);

  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

function registerExplodable(mesh: THREE.Object3D, offset: THREE.Vector3) {
  mesh.userData.basePos = mesh.position.clone();
  mesh.userData.explodeOffset = offset;
}

export function buildStudioProductModel(
  productId: StudioProductId,
  initialConfig: StudioArtworkConfig,
  renderer: THREE.WebGLRenderer
): StudioModelBuildResult {
  const group = new THREE.Group();
  const emissiveMaterials: THREE.MeshStandardMaterial[] = [];

  const isGloss = initialConfig.finish === 'gloss';
  let currentTex = createPrintArtworkTexture(productId, initialConfig, renderer);
  const brushedTex = createBrushedMetalTexture(renderer);
  const weaveTex = createVinylWeaveBumpTexture(renderer);

  const artworkMaterial = new THREE.MeshPhysicalMaterial({
    map: currentTex,
    bumpMap: productId === 'hoarding' || productId === 'standee' ? weaveTex : null,
    bumpScale: productId === 'hoarding' ? 0.008 : productId === 'standee' ? 0.004 : 0,
    roughness: isGloss ? 0.16 : 0.72,
    metalness: 0.04,
    clearcoat: isGloss ? 0.88 : 0.06,
    clearcoatRoughness: isGloss ? 0.1 : 0.55,
    emissive: new THREE.Color(
      productId === 'glow-sign' && initialConfig.lightingMode === 'night' ? '#ffffff' : '#000000'
    ),
    emissiveMap: productId === 'glow-sign' ? currentTex : null,
    emissiveIntensity:
      productId === 'glow-sign' ? (initialConfig.lightingMode === 'night' ? 0.55 : 0.18) : 0,
  });

  if (productId === 'glow-sign') {
    const boardW = 3.6;
    const boardH = 1.7;
    const cabinetD = 0.24;
    const mountY = 1.15;

    // 1. Matte powder-coated steel structural columns + beveled base foot plates (roughness 0.58 vs bezel 0.18)
    const steelMat = new THREE.MeshStandardMaterial({
      color: '#1f2937',
      metalness: 0.78,
      roughness: 0.54,
    });
    const postGeom = new THREE.CylinderGeometry(0.046, 0.052, mountY - boardH / 2 + 0.12, 20);
    [-1.35, 1.35].forEach((x, idx) => {
      const post = new THREE.Mesh(postGeom, steelMat);
      post.position.set(x, (mountY - boardH / 2 + 0.12) / 2, -0.05);
      post.castShadow = true;
      registerExplodable(post, new THREE.Vector3(idx === 0 ? -0.3 : 0.3, 0, -0.25));
      group.add(post);
    });

    const footGeom = createBeveledBoxGeometry(0.34, 0.045, 0.44, 0.06, 0.01);
    [-1.35, 1.35].forEach((x, i) => {
      const foot = new THREE.Mesh(footGeom, steelMat);
      foot.position.set(x, 0.022, -0.05);
      foot.rotation.x = Math.PI / 2;
      foot.castShadow = true;
      foot.receiveShadow = true;
      registerExplodable(foot, new THREE.Vector3(i === 0 ? -0.3 : 0.3, -0.05, -0.25));
      group.add(foot);
    });

    // 2. Beveled Rear Aluminum Cabinet Box (ExtrudeGeometry)
    const cabMat = new THREE.MeshPhysicalMaterial({
      color: '#111827',
      metalness: 0.82,
      roughness: 0.44,
      roughnessMap: brushedTex,
    });
    const cabinet = new THREE.Mesh(
      createBeveledBoxGeometry(boardW, boardH, cabinetD, 0.08, 0.018),
      cabMat
    );
    cabinet.position.set(0, mountY, -0.1);
    cabinet.castShadow = true;
    cabinet.receiveShadow = true;
    registerExplodable(cabinet, new THREE.Vector3(0, 0, -0.45));
    group.add(cabinet);

    // 3. Internal LED Light Strip Tray (emissive diffuser layer)
    const ledTrayMat = new THREE.MeshStandardMaterial({
      color: '#e0f2fe',
      emissive: new THREE.Color(initialConfig.accentHex),
      emissiveIntensity: initialConfig.lightingMode === 'night' ? 1.85 : 0.45,
      roughness: 0.35,
    });
    emissiveMaterials.push(ledTrayMat);
    const ledTray = new THREE.Mesh(
      new THREE.BoxGeometry(boardW - 0.16, boardH - 0.16, 0.055),
      ledTrayMat
    );
    ledTray.position.set(0, mountY, 0.05);
    registerExplodable(ledTray, new THREE.Vector3(0, 0, 0.0));
    group.add(ledTray);

    // 4. Anisotropic Brushed Aluminum Mitered Bezel Frame (ExtrudeGeometry with hollow opening)
    const bezelMat = new THREE.MeshPhysicalMaterial({
      color: '#cbd5e1',
      metalness: 0.94,
      roughness: 0.18,
      anisotropy: 0.8,
      roughnessMap: brushedTex,
    });
    const frameBezel = new THREE.Mesh(
      createHollowFrameBezelGeometry(boardW + 0.05, boardH + 0.05, 0.085, 0.13),
      bezelMat
    );
    frameBezel.position.set(0, mountY, 0.12);
    frameBezel.castShadow = true;
    registerExplodable(frameBezel, new THREE.Vector3(0, 0, 0.32));
    group.add(frameBezel);

    // 5. Instanced Corner Allen Screws (InstancedMesh > 20 items across perimeter)
    const screwGeom = new THREE.CylinderGeometry(0.014, 0.014, 0.018, 6);
    const screwMat = new THREE.MeshStandardMaterial({
      color: '#e11d48',
      metalness: 0.9,
      roughness: 0.25,
    });
    const screwCoords: [number, number][] = [];
    for (let x = -1.7; x <= 1.71; x += 0.34) {
      screwCoords.push([x, mountY + boardH / 2 - 0.02], [x, mountY - boardH / 2 + 0.02]);
    }
    const screws = new THREE.InstancedMesh(screwGeom, screwMat, screwCoords.length);
    const dummy = new THREE.Object3D();
    screwCoords.forEach(([sx, sy], i) => {
      dummy.position.set(sx, sy, 0.195);
      dummy.rotation.set(Math.PI / 2, 0, 0);
      dummy.updateMatrix();
      screws.setMatrixAt(i, dummy.matrix);
    });
    screws.instanceMatrix.needsUpdate = true;
    screws.computeBoundingSphere();
    registerExplodable(screws, new THREE.Vector3(0, 0, 0.42));
    group.add(screws);

    // 6. Front Printed Acrylic Faceplate (normalized 0..1 UV mapping)
    const face = new THREE.Mesh(
      new THREE.BoxGeometry(boardW - 0.16, boardH - 0.16, 0.04),
      artworkMaterial
    );
    face.position.set(0, mountY, 0.155);
    face.castShadow = true;
    registerExplodable(face, new THREE.Vector3(0, 0, 0.58));
    group.add(face);

    // 7. Raised 3D Acrylic Accent Trim
    const raisedBarMat = new THREE.MeshStandardMaterial({
      color: '#ffffff',
      emissive: new THREE.Color(initialConfig.accentHex),
      emissiveIntensity: initialConfig.lightingMode === 'night' ? 1.25 : 0.22,
      roughness: 0.14,
      metalness: 0.1,
    });
    emissiveMaterials.push(raisedBarMat);
    const accentBadge = new THREE.Mesh(
      createBeveledBoxGeometry(0.92, 0.055, 0.045, 0.02, 0.006),
      raisedBarMat
    );
    accentBadge.position.set(0, mountY + boardH / 2 - 0.26, 0.195);
    registerExplodable(accentBadge, new THREE.Vector3(0, 0.08, 0.88));
    group.add(accentBadge);
  } else if (productId === 'standee') {
    const aluMat = new THREE.MeshPhysicalMaterial({
      color: '#d4d4d8',
      metalness: 0.92,
      roughness: 0.2,
      anisotropy: 0.75,
      roughnessMap: brushedTex,
    });
    const darkTrimMat = new THREE.MeshStandardMaterial({
      color: '#18181b',
      metalness: 0.45,
      roughness: 0.58,
    });

    [-0.36, 0.36].forEach((x) => {
      const foot = new THREE.Mesh(
        createBeveledBoxGeometry(0.085, 0.48, 0.032, 0.02, 0.006),
        darkTrimMat
      );
      foot.rotation.x = Math.PI / 2;
      foot.position.set(x, 0.016, 0.02);
      foot.castShadow = true;
      foot.receiveShadow = true;
      registerExplodable(foot, new THREE.Vector3(0, -0.1, 0.22));
      group.add(foot);
    });

    const cassette = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.105, 1.18, 28), aluMat);
    cassette.rotation.z = Math.PI / 2;
    cassette.scale.set(0.82, 1, 1.18);
    cassette.position.set(0, 0.095, 0.02);
    cassette.castShadow = true;
    registerExplodable(cassette, new THREE.Vector3(0, -0.05, 0.15));
    group.add(cassette);

    [-0.6, 0.6].forEach((x, idx) => {
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.11, 0.035, 24), darkTrimMat);
      cap.rotation.z = Math.PI / 2;
      cap.position.set(x, 0.095, 0.02);
      registerExplodable(cap, new THREE.Vector3(idx === 0 ? -0.25 : 0.25, -0.05, 0.15));
      group.add(cap);
    });

    const lowerPole = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.024, 1.15, 16), aluMat);
    lowerPole.position.set(0, 0.72, -0.08);
    lowerPole.castShadow = true;
    registerExplodable(lowerPole, new THREE.Vector3(0, 0, -0.45));
    group.add(lowerPole);

    const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.07, 16), darkTrimMat);
    collar.position.set(0, 1.28, -0.08);
    registerExplodable(collar, new THREE.Vector3(0, 0.05, -0.45));
    group.add(collar);

    const upperPole = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.018, 1.12, 16), aluMat);
    upperPole.position.set(0, 1.84, -0.08);
    upperPole.castShadow = true;
    registerExplodable(upperPole, new THREE.Vector3(0, 0.15, -0.45));
    group.add(upperPole);

    artworkMaterial.side = THREE.DoubleSide;
    const banner = new THREE.Mesh(new THREE.BoxGeometry(1.1, 2.22, 0.012), artworkMaterial);
    banner.position.set(0, 1.26, 0.025);
    banner.castShadow = true;
    registerExplodable(banner, new THREE.Vector3(0, 0.05, 0.42));
    group.add(banner);

    const topRail = new THREE.Mesh(
      createBeveledBoxGeometry(1.16, 0.06, 0.046, 0.015, 0.008),
      aluMat
    );
    topRail.position.set(0, 2.38, 0.015);
    topRail.castShadow = true;
    registerExplodable(topRail, new THREE.Vector3(0, 0.28, 0.42));
    group.add(topRail);
  } else if (productId === 'mug') {
    const coasterMat = new THREE.MeshStandardMaterial({
      color: '#27272a',
      metalness: 0.1,
      roughness: 0.88,
      bumpMap: weaveTex,
      bumpScale: 0.005,
    });
    const coaster = new THREE.Mesh(new THREE.CylinderGeometry(0.92, 0.96, 0.08, 48), coasterMat);
    coaster.position.set(0, 0.04, 0);
    coaster.receiveShadow = true;
    coaster.castShadow = true;
    registerExplodable(coaster, new THREE.Vector3(0, -0.18, 0));
    group.add(coaster);

    const ceramicPoints: THREE.Vector2[] = [
      new THREE.Vector2(0, 0.08),
      new THREE.Vector2(0.56, 0.08),
      new THREE.Vector2(0.6, 0.14),
      new THREE.Vector2(0.61, 1.44),
      new THREE.Vector2(0.59, 1.52),
      new THREE.Vector2(0.54, 1.52),
      new THREE.Vector2(0.52, 1.44),
      new THREE.Vector2(0.51, 0.22),
      new THREE.Vector2(0, 0.22),
    ];
    const ceramicGeom = new THREE.LatheGeometry(ceramicPoints, 48);
    if (ceramicGeom.index && ceramicGeom.attributes.normal && ceramicGeom.attributes.uv) {
      ceramicGeom.computeTangents();
    }
    const ceramicMat = new THREE.MeshPhysicalMaterial({
      color: '#fafafa',
      roughness: 0.14,
      metalness: 0.02,
      clearcoat: 0.92,
      clearcoatRoughness: 0.08,
    });
    const ceramicBody = new THREE.Mesh(ceramicGeom, ceramicMat);
    ceramicBody.castShadow = true;
    ceramicBody.receiveShadow = true;
    registerExplodable(ceramicBody, new THREE.Vector3(0, 0.08, 0));
    group.add(ceramicBody);

    const coffeeMat = new THREE.MeshPhysicalMaterial({
      color: '#2b1810',
      roughness: 0.06,
      clearcoat: 1,
    });
    const coffee = new THREE.Mesh(new THREE.CylinderGeometry(0.505, 0.505, 0.03, 36), coffeeMat);
    coffee.position.set(0, 1.28, 0);
    registerExplodable(coffee, new THREE.Vector3(0, 0.35, 0));
    group.add(coffee);

    const wrapGeom = new THREE.CylinderGeometry(
      0.616,
      0.616,
      1.18,
      48,
      1,
      true,
      Math.PI * 0.22,
      Math.PI * 1.56
    );
    const wrap = new THREE.Mesh(wrapGeom, artworkMaterial);
    wrap.position.set(0, 0.81, 0);
    wrap.rotation.y = Math.PI * 0.5;
    registerExplodable(wrap, new THREE.Vector3(0, 0.08, 0.38));
    group.add(wrap);

    const handleCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.58, 1.24, 0),
      new THREE.Vector3(0.95, 1.22, 0),
      new THREE.Vector3(1.04, 0.84, 0),
      new THREE.Vector3(0.95, 0.44, 0),
      new THREE.Vector3(0.58, 0.38, 0),
    ]);
    const handleGeom = new THREE.TubeGeometry(handleCurve, 28, 0.075, 16, false);
    const handleMesh = new THREE.Mesh(handleGeom, ceramicMat);
    handleMesh.castShadow = true;
    registerExplodable(handleMesh, new THREE.Vector3(0.45, 0.08, 0));
    group.add(handleMesh);
  } else {
    const steelMat = new THREE.MeshPhysicalMaterial({
      color: '#3f3f46',
      metalness: 0.86,
      roughness: 0.34,
      roughnessMap: brushedTex,
    });
    const darkSteelMat = new THREE.MeshStandardMaterial({
      color: '#18181b',
      metalness: 0.5,
      roughness: 0.65,
    });

    [-1.4, 1.4].forEach((x, idx) => {
      const concrete = new THREE.Mesh(
        createBeveledBoxGeometry(0.44, 0.54, 0.14, 0.03, 0.012),
        darkSteelMat
      );
      concrete.rotation.x = Math.PI / 2;
      concrete.position.set(x, 0.07, -0.08);
      concrete.castShadow = true;
      concrete.receiveShadow = true;
      registerExplodable(concrete, new THREE.Vector3(idx === 0 ? -0.25 : 0.25, -0.1, -0.2));
      group.add(concrete);

      const post = new THREE.Mesh(new THREE.BoxGeometry(0.11, 2.35, 0.11), steelMat);
      post.position.set(x, 1.25, -0.08);
      post.castShadow = true;
      registerExplodable(post, new THREE.Vector3(idx === 0 ? -0.25 : 0.25, 0, -0.25));
      group.add(post);

      const brace = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.1, 0.06), steelMat);
      brace.position.set(x, 0.55, -0.34);
      brace.rotation.x = 0.52;
      registerExplodable(brace, new THREE.Vector3(idx === 0 ? -0.25 : 0.25, 0, -0.45));
      group.add(brace);
    });

    const backing = new THREE.Mesh(
      createBeveledBoxGeometry(3.86, 1.76, 0.09, 0.04, 0.012),
      darkSteelMat
    );
    backing.position.set(0, 1.62, 0.01);
    backing.castShadow = true;
    backing.receiveShadow = true;
    registerExplodable(backing, new THREE.Vector3(0, 0, -0.18));
    group.add(backing);

    const flexSheet = new THREE.Mesh(new THREE.BoxGeometry(3.72, 1.62, 0.025), artworkMaterial);
    flexSheet.position.set(0, 1.62, 0.07);
    flexSheet.castShadow = true;
    registerExplodable(flexSheet, new THREE.Vector3(0, 0, 0.4));
    group.add(flexSheet);

    const eyeletGeom = new THREE.TorusGeometry(0.026, 0.008, 8, 16);
    const eyeletMat = new THREE.MeshStandardMaterial({
      color: '#f59e0b',
      metalness: 0.92,
      roughness: 0.22,
    });
    const eyeletCoords: [number, number][] = [];
    for (let x = -1.75; x <= 1.76; x += 0.35) {
      eyeletCoords.push([x, 1.62 + 0.77], [x, 1.62 - 0.77]);
    }
    const eyelets = new THREE.InstancedMesh(eyeletGeom, eyeletMat, eyeletCoords.length);
    const dummy = new THREE.Object3D();
    eyeletCoords.forEach(([x, y], i) => {
      dummy.position.set(x, y, 0.09);
      dummy.updateMatrix();
      eyelets.setMatrixAt(i, dummy.matrix);
    });
    eyelets.instanceMatrix.needsUpdate = true;
    eyelets.computeBoundingSphere();
    registerExplodable(eyelets, new THREE.Vector3(0, 0, 0.65));
    group.add(eyelets);

    const bulbMat = new THREE.MeshStandardMaterial({
      color: '#fef3c7',
      emissive: new THREE.Color('#fde68a'),
      emissiveIntensity: initialConfig.lightingMode === 'night' ? 2.1 : 0.35,
    });
    emissiveMaterials.push(bulbMat);
    [-1.05, 1.05].forEach((x) => {
      const arm = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.04, 0.48), steelMat);
      arm.position.set(x, 2.53, 0.23);
      registerExplodable(arm, new THREE.Vector3(0, 0.28, 0.25));
      group.add(arm);

      const hood = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.1, 0.16), darkSteelMat);
      hood.position.set(x, 2.52, 0.45);
      hood.rotation.x = 0.45;
      registerExplodable(hood, new THREE.Vector3(0, 0.28, 0.25));
      group.add(hood);

      const bulb = new THREE.Mesh(new THREE.PlaneGeometry(0.18, 0.1), bulbMat);
      bulb.position.set(x, 2.47, 0.44);
      bulb.rotation.x = Math.PI / 2 + 0.45;
      registerExplodable(bulb, new THREE.Vector3(0, 0.28, 0.25));
      group.add(bulb);
    });
  }

  return {
    group,
    artworkMaterial,
    emissiveMaterials,
    applyExplode: (t: number) => {
      group.traverse((child) => {
        const basePos = child.userData.basePos as THREE.Vector3 | undefined;
        const offset = child.userData.explodeOffset as THREE.Vector3 | undefined;
        if (basePos && offset) {
          child.position.copy(basePos).addScaledVector(offset, t);
        }
      });
    },
    updateArtworkTexture: (cfg: StudioArtworkConfig, r: THREE.WebGLRenderer) => {
      const nextTex = createPrintArtworkTexture(productId, cfg, r);
      const prevTex = artworkMaterial.map;
      artworkMaterial.map = nextTex;
      if (productId === 'glow-sign') {
        artworkMaterial.emissiveMap = nextTex;
        artworkMaterial.emissive.set(cfg.lightingMode === 'night' ? '#ffffff' : '#000000');
        artworkMaterial.emissiveIntensity = cfg.lightingMode === 'night' ? 0.55 : 0.18;
      } else {
        artworkMaterial.emissiveMap = null;
        artworkMaterial.emissive.set('#000000');
        artworkMaterial.emissiveIntensity = 0;
      }

      const gloss = cfg.finish === 'gloss';
      artworkMaterial.roughness = gloss ? 0.16 : 0.72;
      artworkMaterial.clearcoat = gloss ? 0.88 : 0.06;
      artworkMaterial.clearcoatRoughness = gloss ? 0.1 : 0.55;
      artworkMaterial.needsUpdate = true;

      emissiveMaterials.forEach((mat) => {
        if (productId === 'glow-sign') {
          mat.emissive.set(cfg.accentHex);
          mat.emissiveIntensity = cfg.lightingMode === 'night' ? 1.55 : 0.3;
        } else {
          mat.emissiveIntensity = cfg.lightingMode === 'night' ? 2.1 : 0.35;
        }
      });

      if (prevTex && prevTex !== nextTex) {
        prevTex.dispose();
      }
      currentTex = nextTex;
      return currentTex;
    },
  };
}
