import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RectAreaLightUniformsLib } from 'three/examples/jsm/lights/RectAreaLightUniformsLib.js';

function detectSoftwareGl(): boolean {
  try {
    const probeCanvas = document.createElement('canvas');
    const gl = probeCanvas.getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const renderer = ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : '';
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(String(renderer || ''));
  } catch {
    return true;
  }
}

/**
 * Custom photographic studio softbox environment for realistic specular highlights
 * on gold, clearcoat acrylic, and chamfered mineral terrazzo.
 */
function createStudioEnvironment(renderer: THREE.WebGLRenderer): THREE.Texture {
  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();

  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color('#DCE0EE');

  // Overhead warm main studio softbox
  const keyPanel = new THREE.Mesh(
    new THREE.PlaneGeometry(18, 12),
    new THREE.MeshBasicMaterial({ color: new THREE.Color(2.4, 2.32, 2.2), side: THREE.DoubleSide })
  );
  keyPanel.position.set(7, 11, -3);
  keyPanel.lookAt(0, 0, 0);
  envScene.add(keyPanel);

  // Cool porcelain fill softbox (left-front)
  const fillPanel = new THREE.Mesh(
    new THREE.PlaneGeometry(20, 14),
    new THREE.MeshBasicMaterial({ color: new THREE.Color(1.45, 1.5, 1.72), side: THREE.DoubleSide })
  );
  fillPanel.position.set(-11, 7, 7);
  fillPanel.lookAt(0, 0, 0);
  envScene.add(fillPanel);

  // Crisp edge rim strip for metallic gold reflections
  const rimStrip = new THREE.Mesh(
    new THREE.PlaneGeometry(16, 4),
    new THREE.MeshBasicMaterial({ color: new THREE.Color(2.8, 2.75, 2.6), side: THREE.DoubleSide })
  );
  rimStrip.position.set(-2, 6, -12);
  rimStrip.lookAt(0, 0, 0);
  envScene.add(rimStrip);

  // Lower violet-magenta architectural bounce reflector
  const bouncePanel = new THREE.Mesh(
    new THREE.PlaneGeometry(12, 10),
    new THREE.MeshBasicMaterial({ color: new THREE.Color(1.85, 0.72, 1.95), side: THREE.DoubleSide })
  );
  bouncePanel.position.set(3, -5, 4);
  bouncePanel.lookAt(0, 0, 0);
  envScene.add(bouncePanel);

  const rt = pmrem.fromScene(envScene, 0.045);

  keyPanel.geometry.dispose();
  (keyPanel.material as THREE.Material).dispose();
  fillPanel.geometry.dispose();
  (fillPanel.material as THREE.Material).dispose();
  rimStrip.geometry.dispose();
  (rimStrip.material as THREE.Material).dispose();
  bouncePanel.geometry.dispose();
  (bouncePanel.material as THREE.Material).dispose();
  pmrem.dispose();

  return rt.texture;
}

interface TerrazzoMaps {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
}

function createTerrazzoSurfaceMaps(size = 1024): TerrazzoMaps {
  const albedoCanvas = document.createElement('canvas');
  albedoCanvas.width = size;
  albedoCanvas.height = size;
  const ctx = albedoCanvas.getContext('2d')!;

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bCtx = bumpCanvas.getContext('2d')!;

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = size;
  roughCanvas.height = size;
  const rCtx = roughCanvas.getContext('2d')!;

  // Fine mineral cream-porcelain base gradient
  const grad = ctx.createLinearGradient(0, 0, size, size);
  grad.addColorStop(0, '#EAECF5');
  grad.addColorStop(0.5, '#F2F3FA');
  grad.addColorStop(1, '#E6E8F3');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  bCtx.fillStyle = '#D4D4D4';
  bCtx.fillRect(0, 0, size, size);

  rCtx.fillStyle = '#ADADAD';
  rCtx.fillRect(0, 0, size, size);

  // Micro mineral grain noise across entire stone
  let seed = 9187;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  for (let i = 0; i < 4200; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const s = 0.6 + rand() * 1.1;
    const v = 225 + Math.floor(rand() * 24);
    ctx.fillStyle = `rgba(${v - 4}, ${v - 2}, ${v + 4}, 0.25)`;
    ctx.fillRect(x, y, s, s);
  }

  // Architectural beveled tile grout seams (2x2 tiles per UV repeat)
  const step = size / 2;
  for (let i = 0; i <= 2; i++) {
    const p = i * step;

    ctx.strokeStyle = 'rgba(110, 118, 160, 0.28)';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(p, 0);
    ctx.lineTo(p, size);
    ctx.moveTo(0, p);
    ctx.lineTo(size, p);
    ctx.stroke();

    // Subtle sunlit highlight lip beside seam
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(p + 2, 0);
    ctx.lineTo(p + 2, size);
    ctx.moveTo(0, p + 2);
    ctx.lineTo(size, p + 2);
    ctx.stroke();

    bCtx.strokeStyle = '#404040';
    bCtx.lineWidth = 4;
    bCtx.beginPath();
    bCtx.moveTo(p, 0);
    bCtx.lineTo(p, size);
    bCtx.moveTo(0, p);
    bCtx.lineTo(size, p);
    bCtx.stroke();

    rCtx.strokeStyle = '#F2F2F2';
    rCtx.lineWidth = 4;
    rCtx.beginPath();
    rCtx.moveTo(p, 0);
    rCtx.lineTo(p, size);
    rCtx.moveTo(0, p);
    rCtx.lineTo(size, p);
    rCtx.stroke();
  }

  // Crushed quartz, cobalt, violet & rose mineral aggregate flecks
  const flecks = [
    'rgba(67, 56, 202, 0.58)',
    'rgba(109, 40, 217, 0.45)',
    'rgba(100, 116, 139, 0.42)',
    'rgba(219, 39, 119, 0.35)',
    'rgba(15, 23, 42, 0.38)',
    'rgba(255, 255, 255, 0.72)',
  ];

  for (let i = 0; i < 950; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const rx = 0.6 + rand() * 2.2;
    const ry = rx * (0.45 + rand() * 0.65);
    const angle = rand() * Math.PI;

    ctx.fillStyle = flecks[i % flecks.length];
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, angle, 0, Math.PI * 2);
    ctx.fill();

    // Polished aggregate flecks catch subtle micro-glints
    rCtx.fillStyle = '#525252';
    rCtx.beginPath();
    rCtx.ellipse(x, y, rx, ry, angle, 0, Math.PI * 2);
    rCtx.fill();

    bCtx.fillStyle = '#EAEAEA';
    bCtx.beginPath();
    bCtx.ellipse(x, y, rx, ry, angle, 0, Math.PI * 2);
    bCtx.fill();
  }

  const map = new THREE.CanvasTexture(albedoCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(3.6, 3.6);
  map.anisotropy = 8;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(3.6, 3.6);

  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  roughnessMap.wrapS = THREE.RepeatWrapping;
  roughnessMap.wrapT = THREE.RepeatWrapping;
  roughnessMap.repeat.set(3.6, 3.6);

  return { map, bumpMap, roughnessMap };
}

function createCoinFaceTextures(size = 1024): {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
} {
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;

  const b = document.createElement('canvas');
  b.width = size;
  b.height = size;
  const bCtx = b.getContext('2d')!;

  const r = document.createElement('canvas');
  r.width = size;
  r.height = size;
  const rCtx = r.getContext('2d')!;

  const cx = size / 2;
  const cy = size / 2;

  // Brushed 24k warm gold radial shading
  const grad = ctx.createRadialGradient(cx * 0.84, cy * 0.82, size * 0.03, cx, cy, size * 0.5);
  grad.addColorStop(0, '#FFF1B8');
  grad.addColorStop(0.42, '#F6C445');
  grad.addColorStop(0.85, '#D99B16');
  grad.addColorStop(1, '#A16207');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  bCtx.fillStyle = '#707070';
  bCtx.fillRect(0, 0, size, size);

  rCtx.fillStyle = '#424242';
  rCtx.fillRect(0, 0, size, size);

  // Subtle spun concentric lathe lines for real minted metal texture
  for (let rad = size * 0.04; rad < size * 0.48; rad += 3) {
    ctx.strokeStyle = rad % 6 === 0 ? 'rgba(255,255,255,0.06)' : 'rgba(120, 53, 15, 0.05)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(cx, cy, rad, 0, Math.PI * 2);
    ctx.stroke();

    bCtx.strokeStyle = rad % 6 === 0 ? '#7E7E7E' : '#686868';
    bCtx.lineWidth = 1;
    bCtx.beginPath();
    bCtx.arc(cx, cy, rad, 0, Math.PI * 2);
    bCtx.stroke();
  }

  // Outer stepped raised coin bezel
  ctx.strokeStyle = 'rgba(146, 64, 14, 0.42)';
  ctx.lineWidth = 18;
  ctx.beginPath();
  ctx.arc(cx, cy, size * 0.435, 0, Math.PI * 2);
  ctx.stroke();

  bCtx.strokeStyle = '#FFFFFF';
  bCtx.lineWidth = 26;
  bCtx.beginPath();
  bCtx.arc(cx, cy, size * 0.435, 0, Math.PI * 2);
  bCtx.stroke();

  rCtx.strokeStyle = '#242424'; // polished rim mirror glint
  rCtx.lineWidth = 24;
  rCtx.beginPath();
  rCtx.arc(cx, cy, size * 0.435, 0, Math.PI * 2);
  rCtx.stroke();

  // Inner fine border ring + dotted security beads
  ctx.strokeStyle = 'rgba(255, 248, 220, 0.65)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(cx, cy, size * 0.355, 0, Math.PI * 2);
  ctx.stroke();

  for (let i = 0; i < 48; i++) {
    const a = (i / 48) * Math.PI * 2;
    const dx = cx + Math.cos(a) * size * 0.388;
    const dy = cy + Math.sin(a) * size * 0.388;
    ctx.fillStyle = 'rgba(255, 245, 200, 0.72)';
    ctx.beginPath();
    ctx.arc(dx, dy, 4, 0, Math.PI * 2);
    ctx.fill();

    bCtx.fillStyle = '#EEEEEE';
    bCtx.beginPath();
    bCtx.arc(dx, dy, 4.5, 0, Math.PI * 2);
    bCtx.fill();
  }

  // Embossed PX Mint Monogram
  ctx.fillStyle = '#FEF3C7';
  ctx.font = '800 220px "Bricolage Grotesque", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('PX', cx, cy + 8);

  bCtx.fillStyle = '#FFFFFF';
  bCtx.font = '800 220px "Bricolage Grotesque", sans-serif';
  bCtx.textAlign = 'center';
  bCtx.textBaseline = 'middle';
  bCtx.fillText('PX', cx, cy + 8);

  rCtx.fillStyle = '#1E1E1E';
  rCtx.font = '800 220px "Bricolage Grotesque", sans-serif';
  rCtx.textAlign = 'center';
  rCtx.textBaseline = 'middle';
  rCtx.fillText('PX', cx, cy + 8);

  const map = new THREE.CanvasTexture(c);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 8;
  const bumpMap = new THREE.CanvasTexture(b);
  const roughnessMap = new THREE.CanvasTexture(r);
  return { map, bumpMap, roughnessMap };
}

/**
 * Generates an analytical rectangular bounce glow & soft contact AO texture
 * matching the exact plinth footprint for true architectural floor illumination.
 */
function createPlinthGlowAndAoTexture(size = 512): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  // Vivid violet-to-pink light spill extending outward from plinth edges
  const grad = ctx.createLinearGradient(0, size * 0.15, size, size * 0.9);
  grad.addColorStop(0, 'rgba(99, 102, 241, 0.52)');
  grad.addColorStop(0.45, 'rgba(168, 85, 247, 0.65)');
  grad.addColorStop(1, 'rgba(236, 72, 153, 0.72)');

  ctx.save();
  ctx.filter = 'blur(32px)';
  ctx.fillStyle = grad;
  ctx.fillRect(size * 0.16, size * 0.16, size * 0.68, size * 0.68);
  ctx.restore();

  // Subtle dark contact ambient-occlusion rim directly beneath slab center
  ctx.save();
  ctx.filter = 'blur(12px)';
  ctx.fillStyle = 'rgba(42, 22, 74, 0.26)';
  ctx.fillRect(size * 0.25, size * 0.25, size * 0.5, size * 0.5);
  ctx.restore();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Creates a real CNC-carved matte stone block whose upper surface smoothly embeds a
 * semicircular concave channel trough along the supplied 3D curve centerline.
 */
function createCarvedStoneBlockGeometry(
  w: number,
  h: number,
  d: number,
  worldCenterOffset: THREE.Vector3,
  grooveSamples: THREE.Vector3[],
  grooveRadius = 0.255,
  bevel = 0.045
): THREE.BufferGeometry {
  const geom = new THREE.BoxGeometry(w, h, d, 92, 10, 92);
  // Shift base up so y runs from 0 to h
  geom.translate(0, h / 2, 0);

  const pos = geom.attributes.position as THREE.BufferAttribute;
  const uv = geom.attributes.uv as THREE.BufferAttribute;

  const lipWidth = 0.065;
  const maxCheckR = grooveRadius + lipWidth;

  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i);
    let y = pos.getY(i);
    let z = pos.getZ(i);

    // 1. Apply outer precision chamfer / bevel to stone edges
    const absX = Math.abs(x);
    const absZ = Math.abs(z);
    const ex = Math.max(0, absX - (w / 2 - bevel));
    const ez = Math.max(0, absZ - (d / 2 - bevel));
    const topDist = Math.max(0, y - (h - bevel));
    const botDist = Math.max(0, bevel - y);
    const edgeVert = Math.max(topDist, botDist);

    if (ex > 0 || ez > 0 || edgeVert > 0) {
      const norm = Math.sqrt(ex * ex + ez * ez + edgeVert * edgeVert);
      if (norm > bevel) {
        const pull = (norm - bevel) / norm;
        if (ex > 0) x -= Math.sign(x) * ex * pull * 0.88;
        if (ez > 0) z -= Math.sign(z) * ez * pull * 0.88;
        if (topDist > 0) y -= topDist * pull * 0.88;
        if (botDist > 0) y += botDist * pull * 0.88;
      }
    }

    // 2. Carve concave semicircular channel trough into upper surface along curve
    const worldX = x + worldCenterOffset.x;
    const worldZ = z + worldCenterOffset.z;

    let minDistSq = Infinity;
    for (let s = 0; s < grooveSamples.length; s++) {
      const p = grooveSamples[s];
      const dx = worldX - p.x;
      const dz = worldZ - p.z;
      const dSq = dx * dx + dz * dz;
      if (dSq < minDistSq) minDistSq = dSq;
    }

    const dist = Math.sqrt(minDistSq);
    if (dist < maxCheckR && y > 0.08) {
      const heightRatio = THREE.MathUtils.clamp((y - 0.06) / (h - 0.06), 0, 1);
      let carve = 0;
      if (dist <= grooveRadius) {
        // Semicircular concave groove cross section
        carve = Math.sqrt(Math.max(0, grooveRadius * grooveRadius - dist * dist)) * 0.92;
      } else {
        // Smooth milled shoulder fillet leading cleanly into the flat top surface
        const u = (dist - grooveRadius) / lipWidth;
        const smooth = 1 - u * u * (3 - 2 * u);
        carve = smooth * 0.028;
      }
      y -= carve * heightRatio;
    }

    pos.setXYZ(i, x, y, z);

    // Continuous world-scale terrazzo UVs so side faces & top face match tile density seamlessly
    const sideU = (x + z) * 0.22 + 0.5;
    const sideV = (y + z * 0.72) * 0.22 + 0.5;
    if (Math.abs(y - h) < 0.32 && absX < w * 0.49 && absZ < d * 0.49) {
      uv.setXY(i, x * 0.24 + 0.5, z * 0.24 + 0.5);
    } else {
      uv.setXY(i, sideU, sideV);
    }
  }

  pos.needsUpdate = true;
  uv.needsUpdate = true;
  geom.computeVertexNormals();
  return geom;
}

/**
 * Builds a real twist-free U-shaped concave channel track swept along a 3D spline,
 * keeping the concave trough facing straight up (+Y) with rounded shoulders.
 */
function createSweptUChannelGeometry(
  curve: THREE.CatmullRomCurve3,
  segments = 110,
  outerRadius = 0.28,
  innerRadius = 0.21
): THREE.BufferGeometry {
  // Build U-shaped cross-section in local 2D (u = right, v = up)
  const profile: Array<[number, number]> = [];
  const innerSteps = 12;
  // Inner concave semicircle from right lip (+innerRadius, +0.02) down through bottom (0, -innerRadius) to left lip
  for (let i = 0; i <= innerSteps; i++) {
    const theta = (i / innerSteps) * Math.PI; // 0 -> PI
    const u = Math.cos(theta) * innerRadius;
    const v = -Math.sin(theta) * innerRadius + 0.02;
    profile.push([u, v]);
  }
  // Left shoulder rounding
  profile.push([-(innerRadius + (outerRadius - innerRadius) * 0.45), 0.035]);
  profile.push([-outerRadius, 0.0]);
  // Outer underside semicircle from left (-outerRadius) around bottom to right (+outerRadius)
  const outerSteps = 14;
  for (let i = 1; i <= outerSteps; i++) {
    const theta = Math.PI + (i / outerSteps) * Math.PI; // PI -> 2*PI
    const u = Math.cos(theta) * outerRadius;
    const v = Math.sin(theta) * (outerRadius * 0.88);
    profile.push([u, v]);
  }
  // Right shoulder rounding back to start
  profile.push([innerRadius + (outerRadius - innerRadius) * 0.45, 0.035]);
  profile.push([innerRadius, 0.02]);

  const ringCount = profile.length;
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  const worldUp = new THREE.Vector3(0, 1, 0);
  const p = new THREE.Vector3();
  const tan = new THREE.Vector3();
  const right = new THREE.Vector3();

  for (let s = 0; s <= segments; s++) {
    const t = s / segments;
    curve.getPointAt(t, p);
    curve.getTangentAt(t, tan);
    tan.y = 0;
    if (tan.lengthSq() < 1e-6) tan.set(0, 0, 1);
    tan.normalize();
    right.crossVectors(tan, worldUp).normalize();

    for (let r = 0; r < ringCount; r++) {
      const [pu, pv] = profile[r];
      const vx = p.x + right.x * pu;
      const vy = p.y + pv;
      const vz = p.z + right.z * pu;
      positions.push(vx, vy, vz);
      uvs.push(r / (ringCount - 1), t * 6);
    }
  }

  for (let s = 0; s < segments; s++) {
    for (let r = 0; r < ringCount - 1; r++) {
      const a = s * ringCount + r;
      const b = (s + 1) * ringCount + r;
      const c = (s + 1) * ringCount + (r + 1);
      const d = s * ringCount + (r + 1);
      indices.push(a, b, d);
      indices.push(b, c, d);
    }
  }

  const geom = new THREE.BufferGeometry();
  geom.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geom.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geom.setIndex(indices);
  geom.computeVertexNormals();
  return geom;
}

/**
 * Beveled minted coin disc using LatheGeometry so outer rim has crisp machined chamfers.
 */
function createMintedCoinGeometry(radius = 0.35, thickness = 0.078): THREE.LatheGeometry {
  const halfT = thickness / 2;
  const bev = 0.012;
  const pts: THREE.Vector2[] = [
    new THREE.Vector2(0, -halfT * 0.85),
    new THREE.Vector2(radius * 0.84, -halfT * 0.85),
    new THREE.Vector2(radius * 0.87, -halfT),
    new THREE.Vector2(radius - bev, -halfT),
    new THREE.Vector2(radius, -halfT + bev),
    new THREE.Vector2(radius, halfT - bev),
    new THREE.Vector2(radius - bev, halfT),
    new THREE.Vector2(radius * 0.87, halfT),
    new THREE.Vector2(radius * 0.84, halfT * 0.85),
    new THREE.Vector2(0, halfT * 0.85),
  ];
  const geom = new THREE.LatheGeometry(pts, 96);
  geom.rotateZ(Math.PI / 2);
  geom.computeVertexNormals();
  return geom;
}

export const HeroSculptureScene: React.FC = () => {
  const mountRef = useRef<HTMLDivElement>(null);
  const [fallbackActive, setFallbackActive] = useState(false);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareGl();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
        alpha: false,
      });
    } catch {
      setFallbackActive(true);
      return;
    }

    const rect = container.getBoundingClientRect();
    const width = Math.max(280, rect.width || container.clientWidth || 1200);
    const height = Math.max(280, rect.height || container.clientHeight || 720);

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.04;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2.5));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const canvas = renderer.domElement;
    canvas.style.display = 'block';
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    container.innerHTML = '';
    container.appendChild(canvas);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#ECEEF6');
    scene.fog = new THREE.Fog('#ECEEF6', 16, 36);

    const envTex = createStudioEnvironment(renderer);
    scene.environment = envTex;

    const baseCamPos = new THREE.Vector3(-0.35, 7.65, 5.45);
    const baseLookAt = new THREE.Vector3(-0.35, 0.25, -0.2);

    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 60);
    camera.position.copy(baseCamPos);
    camera.lookAt(baseLookAt);

    // Physical daylight studio lighting rig
    const hemi = new THREE.HemisphereLight('#F9FAFF', '#C5B8E8', 0.92);
    scene.add(hemi);

    const sun = new THREE.DirectionalLight('#FFF6EA', 2.45);
    sun.position.set(5.6, 8.8, -2.5);
    sun.castShadow = !isSoftwareGl;
    sun.shadow.mapSize.set(isSoftwareGl ? 1024 : 2048, isSoftwareGl ? 1024 : 2048);
    sun.shadow.camera.near = 1;
    sun.shadow.camera.far = 26;
    sun.shadow.camera.left = -6.2;
    sun.shadow.camera.right = 6.2;
    sun.shadow.camera.top = 6.2;
    sun.shadow.camera.bottom = -6.2;
    sun.shadow.bias = -0.00035;
    sun.shadow.normalBias = 0.015;
    scene.add(sun);

    if (!isSoftwareGl) {
      RectAreaLightUniformsLib.init();
      const studioFillRect = new THREE.RectAreaLight('#FFFFFF', 1.45, 7.5, 4.5);
      studioFillRect.position.set(-4.8, 5.2, 4.8);
      studioFillRect.lookAt(1.6, 0.4, 0.4);
      scene.add(studioFillRect);

      const pinkBounceRect = new THREE.RectAreaLight('#E879F9', 3.6, 4.6, 3.4);
      pinkBounceRect.position.set(2.0, 0.38, 1.9);
      pinkBounceRect.lookAt(2.0, 1.0, 1.0);
      scene.add(pinkBounceRect);
    }

    const violetBounce = new THREE.PointLight('#8B5CF6', 5.2, 9.5, 1.65);
    violetBounce.position.set(1.4, 0.48, 2.35);
    scene.add(violetBounce);

    const magentaBounce = new THREE.PointLight('#EC4899', 5.0, 9.0, 1.65);
    magentaBounce.position.set(3.15, 0.48, 1.35);
    scene.add(magentaBounce);

    // Physical PBR Terrazzo Floor
    const terrazzoMaps = createTerrazzoSurfaceMaps(1024);
    const floorMat = new THREE.MeshStandardMaterial({
      map: terrazzoMaps.map,
      bumpMap: terrazzoMaps.bumpMap,
      bumpScale: 0.012,
      roughnessMap: terrazzoMaps.roughnessMap,
      roughness: 0.8,
      metalness: 0.03,
      envMapIntensity: 0.6,
    });
    const floorGeom = new THREE.PlaneGeometry(40, 40);
    const floorMesh = new THREE.Mesh(floorGeom, floorMat);
    floorMesh.rotation.x = -Math.PI / 2;
    floorMesh.rotation.z = -0.52;
    floorMesh.receiveShadow = !isSoftwareGl;
    scene.add(floorMesh);

    // Sculptural group
    const sculptGroup = new THREE.Group();
    sculptGroup.position.set(1.95, 0, 0.55);
    sculptGroup.rotation.y = -0.38;
    scene.add(sculptGroup);

    // Continuous smooth S-curve channel centerline weaving across both carved blocks & top frame
    const channelCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-1.42, 0.66, -4.65),
      new THREE.Vector3(-1.68, 0.66, -2.55),
      new THREE.Vector3(-0.76, 0.66, -1.08),
      new THREE.Vector3(-1.26, 0.66, 0.72),
      new THREE.Vector3(-0.14, 0.66, 1.42),
      new THREE.Vector3(1.12, 0.66, 0.48),
      new THREE.Vector3(1.52, 0.66, -1.06),
      new THREE.Vector3(0.46, 0.66, -2.35),
    ]);
    const grooveSamples = channelCurve.getSpacedPoints(160);

    // Plinth 1 & Plinth 2 rectangular violet-magenta bounce glow + AO footprints
    const plinthGlowTex = createPlinthGlowAndAoTexture(512);
    const glowFootprintMat = new THREE.MeshBasicMaterial({
      map: plinthGlowTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.94,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    });

    const glowFootprint1 = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 4.9), glowFootprintMat);
    glowFootprint1.rotation.x = -Math.PI / 2;
    glowFootprint1.position.set(0.05, 0.018, 0.95);
    sculptGroup.add(glowFootprint1);

    const glowFootprint2 = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 4.2), glowFootprintMat);
    glowFootprint2.rotation.x = -Math.PI / 2;
    glowFootprint2.position.set(1.25, 0.018, -1.25);
    sculptGroup.add(glowFootprint2);

    const stoneMat = new THREE.MeshPhysicalMaterial({
      map: terrazzoMaps.map,
      bumpMap: terrazzoMaps.bumpMap,
      bumpScale: 0.01,
      roughnessMap: terrazzoMaps.roughnessMap,
      color: '#FFFFFF',
      roughness: 0.46,
      metalness: 0.03,
      clearcoat: 0.18,
      clearcoatRoughness: 0.36,
      envMapIntensity: 0.78,
    });

    // Foreground CNC-carved architectural stone block
    const block1Offset = new THREE.Vector3(0.05, 0.11, 0.95);
    const block1Geom = createCarvedStoneBlockGeometry(
      2.78,
      0.55,
      2.56,
      block1Offset,
      grooveSamples,
      0.245,
      0.045
    );
    const block1 = new THREE.Mesh(block1Geom, stoneMat);
    block1.position.copy(block1Offset);
    block1.castShadow = !isSoftwareGl;
    block1.receiveShadow = !isSoftwareGl;
    sculptGroup.add(block1);

    // Recessed under-plinth LED light bar (block1)
    const underBarMat = new THREE.MeshStandardMaterial({
      color: '#F472B6',
      emissive: new THREE.Color('#C026D3'),
      emissiveIntensity: 2.5,
      roughness: 0.25,
    });
    const underBar1Geom = new THREE.BoxGeometry(2.58, 0.095, 2.36);
    const underBar1 = new THREE.Mesh(underBar1Geom, underBarMat);
    underBar1.position.set(0.05, 0.052, 0.95);
    sculptGroup.add(underBar1);

    // Rear staggered CNC-carved architectural stone block
    const block2Offset = new THREE.Vector3(1.25, 0.12, -1.25);
    const block2Geom = createCarvedStoneBlockGeometry(
      2.46,
      0.54,
      2.22,
      block2Offset,
      grooveSamples,
      0.245,
      0.045
    );
    const block2 = new THREE.Mesh(block2Geom, stoneMat);
    block2.position.copy(block2Offset);
    block2.castShadow = !isSoftwareGl;
    block2.receiveShadow = !isSoftwareGl;
    sculptGroup.add(block2);

    const underBar2Geom = new THREE.BoxGeometry(2.26, 0.095, 2.02);
    const underBar2 = new THREE.Mesh(underBar2Geom, underBarMat);
    underBar2.position.set(1.25, 0.06, -1.25);
    sculptGroup.add(underBar2);

    // Twist-free frosted quartz U-channel bridge connecting upper curve & staggered blocks
    const sweptBridgeGeom = createSweptUChannelGeometry(channelCurve, 118, 0.265, 0.195);
    const sweptBridgeMat = new THREE.MeshPhysicalMaterial({
      color: '#F5F6FC',
      roughness: 0.24,
      metalness: 0.04,
      clearcoat: 0.72,
      clearcoatRoughness: 0.18,
      envMapIntensity: 0.92,
    });
    const sweptBridge = new THREE.Mesh(sweptBridgeGeom, sweptBridgeMat);
    sweptBridge.position.y = -0.02;
    sweptBridge.castShadow = !isSoftwareGl;
    sweptBridge.receiveShadow = !isSoftwareGl;
    sculptGroup.add(sweptBridge);

    // Photorealistic Minted Gold PX Medallion (Lathe beveled disc + dual relief faces)
    const coinTextures = createCoinFaceTextures(1024);
    const coinGroup = new THREE.Group();

    const coinRimMat = new THREE.MeshPhysicalMaterial({
      color: '#E5A93B',
      metalness: 0.97,
      roughness: 0.18,
      clearcoat: 0.35,
      clearcoatRoughness: 0.12,
      envMapIntensity: 1.65,
    });

    const coinFaceMat = new THREE.MeshPhysicalMaterial({
      map: coinTextures.map,
      bumpMap: coinTextures.bumpMap,
      bumpScale: 0.022,
      roughnessMap: coinTextures.roughnessMap,
      metalness: 0.96,
      roughness: 0.18,
      clearcoat: 0.38,
      clearcoatRoughness: 0.12,
      envMapIntensity: 1.75,
    });

    const mintedBodyGeom = createMintedCoinGeometry(0.355, 0.082);
    const mintedBody = new THREE.Mesh(mintedBodyGeom, coinRimMat);
    mintedBody.castShadow = !isSoftwareGl;
    mintedBody.receiveShadow = !isSoftwareGl;
    coinGroup.add(mintedBody);

    // Dual embossed circular plates flush on both sides of the Lathe coin
    const plateGeom = new THREE.CircleGeometry(0.305, 48);
    const plateL = new THREE.Mesh(plateGeom, coinFaceMat);
    plateL.position.x = 0.037;
    plateL.rotation.y = Math.PI / 2;
    coinGroup.add(plateL);

    const plateR = new THREE.Mesh(plateGeom, coinFaceMat);
    plateR.position.x = -0.037;
    plateR.rotation.y = -Math.PI / 2;
    coinGroup.add(plateR);

    sculptGroup.add(coinGroup);

    // Responsive framing for mobile portrait, tablets, laptops & wide monitors
    const updateViewportFraming = (w: number, h: number) => {
      const aspect = w / Math.max(1, h);
      if (aspect < 0.85) {
        camera.fov = 42;
        baseCamPos.set(0.0, 8.2, 6.2);
        baseLookAt.set(0.0, 0.15, 0.55);
        sculptGroup.position.set(0.42, 0, 1.48);
        sculptGroup.scale.setScalar(0.85);
      } else if (aspect < 1.3) {
        camera.fov = 37;
        baseCamPos.set(-0.22, 7.85, 5.75);
        baseLookAt.set(-0.22, 0.2, 0.0);
        sculptGroup.position.set(1.28, 0, 0.85);
        sculptGroup.scale.setScalar(0.94);
      } else {
        camera.fov = 34;
        baseCamPos.set(-0.35, 7.65, 5.45);
        baseLookAt.set(-0.35, 0.25, -0.2);
        sculptGroup.position.set(1.95, 0, 0.55);
        sculptGroup.scale.setScalar(1.0);
      }
      camera.aspect = aspect;
      camera.updateProjectionMatrix();
    };

    updateViewportFraming(width, height);

    let pointerX = 0;
    let pointerY = 0;
    let currentCamX = baseCamPos.x;
    let currentCamZ = baseCamPos.z;
    const tempPos = new THREE.Vector3();
    const tempTangent = new THREE.Vector3();

    const onPointerMove = (e: PointerEvent) => {
      const r = container.getBoundingClientRect();
      if (r.width <= 0 || r.height <= 0) return;
      pointerX = ((e.clientX - r.left) / r.width - 0.5) * 2;
      pointerY = ((e.clientY - r.top) / r.height - 0.5) * 2;
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    const gl = renderer.getContext() as WebGL2RenderingContext;
    let rafId = 0;
    let timerId = 0;
    let disposed = false;
    let lastTime = performance.now();
    let elapsed = 0;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const placeCoin = (t: number) => {
      channelCurve.getPointAt(t, tempPos);
      channelCurve.getTangentAt(t, tempTangent);
      // Nestle medallion cleanly inside the concave trough
      coinGroup.position.set(tempPos.x, tempPos.y + 0.195, tempPos.z);
      const yaw = Math.atan2(tempTangent.x, tempTangent.z);
      coinGroup.rotation.set(0, yaw, 0);
      const roll = t * Math.PI * 10;
      plateL.rotation.z = -roll;
      plateR.rotation.z = roll;
    };

    placeCoin(0.63);

    const afterDraw = (next: () => void) => {
      if (!isSoftwareGl || typeof gl.fenceSync !== 'function') {
        next();
        return;
      }
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed || !sync) {
          next();
          return;
        }
        const status = gl.clientWaitSync(sync, 0, 0);
        if (
          status === gl.WAIT_FAILED ||
          status === gl.ALREADY_SIGNALED ||
          status === gl.CONDITION_SATISFIED
        ) {
          gl.deleteSync(sync);
          timerId = window.setTimeout(next, 110);
        } else {
          timerId = window.setTimeout(poll, 12);
        }
      };
      timerId = window.setTimeout(poll, 12);
    };

    let currentGlideT = 0.62;

    const tick = (now: number) => {
      if (disposed) return;
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      if (!reducedMotion) {
        elapsed += dt;
        const goalGlideT = 0.62 + Math.sin(elapsed * 0.35) * 0.11;
        currentGlideT = THREE.MathUtils.damp(currentGlideT, goalGlideT, 3.2, dt);
        placeCoin(currentGlideT);
      }

      const goalX = baseCamPos.x + pointerX * 0.2;
      const goalZ = baseCamPos.z + pointerY * 0.15;
      currentCamX = THREE.MathUtils.damp(currentCamX, goalX, 4.5, dt);
      currentCamZ = THREE.MathUtils.damp(currentCamZ, goalZ, 4.5, dt);
      camera.position.set(currentCamX, baseCamPos.y, currentCamZ);
      camera.lookAt(baseLookAt);

      renderer.render(scene, camera);

      if (reducedMotion || isSoftwareGl) {
        if (!reducedMotion && isSoftwareGl) {
          afterDraw(() => {
            if (!disposed) rafId = requestAnimationFrame(tick);
          });
        }
      } else {
        rafId = requestAnimationFrame(tick);
      }
    };

    rafId = requestAnimationFrame(tick);

    const resizeObserver = new ResizeObserver((entries) => {
      if (disposed) return;
      for (const entry of entries) {
        const w = Math.max(280, Math.round(entry.contentRect.width));
        const h = Math.max(280, Math.round(entry.contentRect.height));
        updateViewportFraming(w, h);
        renderer.setSize(w, h);
        if (reducedMotion) {
          renderer.render(scene, camera);
        }
      }
    });
    resizeObserver.observe(container);

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      clearTimeout(timerId);
      resizeObserver.disconnect();
      window.removeEventListener('pointermove', onPointerMove);

      floorGeom.dispose();
      floorMat.dispose();
      terrazzoMaps.map.dispose();
      terrazzoMaps.bumpMap.dispose();
      terrazzoMaps.roughnessMap.dispose();
      glowFootprint1.geometry.dispose();
      glowFootprint2.geometry.dispose();
      glowFootprintMat.dispose();
      plinthGlowTex.dispose();
      block1Geom.dispose();
      block2Geom.dispose();
      stoneMat.dispose();
      underBar1Geom.dispose();
      underBar2Geom.dispose();
      underBarMat.dispose();
      sweptBridgeGeom.dispose();
      sweptBridgeMat.dispose();
      mintedBodyGeom.dispose();
      plateGeom.dispose();
      coinRimMat.dispose();
      coinFaceMat.dispose();
      coinTextures.map.dispose();
      coinTextures.bumpMap.dispose();
      coinTextures.roughnessMap.dispose();
      envTex.dispose();
      renderer.dispose();
    };
  }, []);

  if (fallbackActive) {
    return (
      <div
        className="absolute inset-0 pointer-events-none overflow-hidden"
        style={{
          background:
            'radial-gradient(circle at 76% 78%, rgba(217, 70, 239, 0.24) 0%, rgba(124, 58, 237, 0.14) 28%, rgba(238, 240, 248, 0.98) 62%, #ECEEF6 100%)',
        }}
        aria-hidden="true"
      />
    );
  }

  return (
    <div
      ref={mountRef}
      className="absolute inset-0 pointer-events-none select-none overflow-hidden"
      aria-hidden="true"
    />
  );
};
