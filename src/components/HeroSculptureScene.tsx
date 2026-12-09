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

function getOptimalPixelRatio(containerWidth: number, isSoftwareGl: boolean): number {
  if (isSoftwareGl) return 1;
  const rawDpr = window.devicePixelRatio || 1;
  const maxDprForWidth = containerWidth > 2400 ? 1.5 : containerWidth > 1440 ? 2.0 : 2.0;
  return Math.min(rawDpr, maxDprForWidth);
}

/**
 * Procedural Bright Lavender + Violet + Electric-Blue Studio Environment for crisp glass refraction & reflections
 */
function createLavenderGlassStudioEnvironment(renderer: THREE.WebGLRenderer): THREE.Texture {
  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();

  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color('#F3EEFF');

  const topSoftbox = new THREE.Mesh(
    new THREE.PlaneGeometry(22, 14),
    new THREE.MeshBasicMaterial({ color: new THREE.Color(3.4, 3.4, 3.6), side: THREE.DoubleSide })
  );
  topSoftbox.position.set(2, 12, 3);
  topSoftbox.lookAt(0, 0, 0);
  envScene.add(topSoftbox);

  const violetPanel = new THREE.Mesh(
    new THREE.PlaneGeometry(16, 12),
    new THREE.MeshBasicMaterial({ color: new THREE.Color(1.75, 0.95, 3.4), side: THREE.DoubleSide })
  );
  violetPanel.position.set(-10, 4, -5);
  violetPanel.lookAt(0, 0, 0);
  envScene.add(violetPanel);

  const electricBluePanel = new THREE.Mesh(
    new THREE.PlaneGeometry(16, 12),
    new THREE.MeshBasicMaterial({ color: new THREE.Color(0.75, 1.55, 3.5), side: THREE.DoubleSide })
  );
  electricBluePanel.position.set(10, 3, 5);
  electricBluePanel.lookAt(0, 0, 0);
  envScene.add(electricBluePanel);

  const whiteBounce = new THREE.Mesh(
    new THREE.PlaneGeometry(24, 24),
    new THREE.MeshBasicMaterial({ color: new THREE.Color(2.0, 1.95, 2.2), side: THREE.DoubleSide })
  );
  whiteBounce.position.set(0, -8, 0);
  whiteBounce.lookAt(0, 0, 0);
  envScene.add(whiteBounce);

  const rt = pmrem.fromScene(envScene, 0.04);

  [topSoftbox, violetPanel, electricBluePanel, whiteBounce].forEach((m) => {
    m.geometry.dispose();
    (m.material as THREE.Material).dispose();
  });
  pmrem.dispose();

  return rt.texture;
}

/**
 * Soft contact shadow texture so the floating glass sculpture anchors naturally above the studio floor
 */
function createContactShadowTexture(size = 512): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;
  const grad = ctx.createRadialGradient(size / 2, size / 2, size * 0.04, size / 2, size / 2, size * 0.48);
  grad.addColorStop(0, 'rgba(65, 45, 120, 0.32)');
  grad.addColorStop(0.45, 'rgba(95, 70, 175, 0.14)');
  grad.addColorStop(1, 'rgba(246, 243, 255, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Purple, violet, and electric-blue luminous floor caustics reflection texture
 */
function createLightReflectionTexture(size = 512): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;

  const g1 = ctx.createRadialGradient(size * 0.44, size * 0.48, size * 0.04, size * 0.44, size * 0.48, size * 0.44);
  g1.addColorStop(0, 'rgba(139, 92, 246, 0.34)');
  g1.addColorStop(0.5, 'rgba(167, 139, 250, 0.14)');
  g1.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = g1;
  ctx.fillRect(0, 0, size, size);

  const g2 = ctx.createRadialGradient(size * 0.58, size * 0.54, size * 0.02, size * 0.58, size * 0.54, size * 0.4);
  g2.addColorStop(0, 'rgba(67, 136, 232, 0.32)');
  g2.addColorStop(0.55, 'rgba(96, 165, 250, 0.11)');
  g2.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = g2;
  ctx.fillRect(0, 0, size, size);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createBeveledSlabGeometry(
  width: number,
  height: number,
  depth: number,
  radius: number,
  bevelSize = 0.024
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
    depth: Math.max(0.02, depth - bevelSize * 2),
    bevelEnabled: true,
    bevelThickness: bevelSize,
    bevelSize,
    bevelSegments: 4,
    curveSegments: 12,
  });
  geom.center();
  return geom;
}

function createSculpturalXGeometry(): THREE.ExtrudeGeometry {
  const s = new THREE.Shape();
  s.moveTo(-0.34, 0.42);
  s.lineTo(-0.12, 0.42);
  s.lineTo(0, 0.15);
  s.lineTo(0.12, 0.42);
  s.lineTo(0.34, 0.42);
  s.lineTo(0.14, 0);
  s.lineTo(0.35, -0.42);
  s.lineTo(0.13, -0.42);
  s.lineTo(0, -0.15);
  s.lineTo(-0.13, -0.42);
  s.lineTo(-0.35, -0.42);
  s.lineTo(-0.14, 0);
  s.closePath();

  const geom = new THREE.ExtrudeGeometry(s, {
    depth: 0.14,
    bevelEnabled: true,
    bevelThickness: 0.028,
    bevelSize: 0.022,
    bevelSegments: 4,
    curveSegments: 8,
  });
  geom.center();
  return geom;
}

function createSculpturalPGeometry(): THREE.ExtrudeGeometry {
  const s = new THREE.Shape();
  s.moveTo(-0.26, -0.42);
  s.lineTo(-0.26, 0.42);
  s.lineTo(0.1, 0.42);
  s.quadraticCurveTo(0.32, 0.42, 0.32, 0.17);
  s.quadraticCurveTo(0.32, -0.07, 0.1, -0.07);
  s.lineTo(-0.08, -0.07);
  s.lineTo(-0.08, -0.42);
  s.closePath();

  const hole = new THREE.Path();
  hole.moveTo(-0.08, 0.09);
  hole.lineTo(0.08, 0.09);
  hole.quadraticCurveTo(0.15, 0.09, 0.15, 0.175);
  hole.quadraticCurveTo(0.15, 0.26, 0.08, 0.26);
  hole.lineTo(-0.08, 0.26);
  hole.closePath();
  s.holes.push(hole);

  const geom = new THREE.ExtrudeGeometry(s, {
    depth: 0.13,
    bevelEnabled: true,
    bevelThickness: 0.026,
    bevelSize: 0.02,
    bevelSegments: 4,
    curveSegments: 10,
  });
  geom.center();
  return geom;
}

// Module-scope reusable Color helpers (zero GC inside animation loop)
const _violetColor = new THREE.Color('#8B5CF6');
const _electricBlueColor = new THREE.Color('#4388E8');
const _lerpGlowColor = new THREE.Color();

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
        alpha: true,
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
    renderer.toneMappingExposure = 1.08;
    renderer.setPixelRatio(getOptimalPixelRatio(width, isSoftwareGl));
    renderer.setSize(width, height);
    renderer.setClearColor('#F7F5FF', 1);
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const canvas = renderer.domElement;
    canvas.style.display = 'block';
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    container.innerHTML = '';
    container.appendChild(canvas);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setFallbackActive(true);
    };
    const onContextRestored = () => {
      setFallbackActive(false);
    };
    canvas.addEventListener('webglcontextlost', onContextLost);
    canvas.addEventListener('webglcontextrestored', onContextRestored);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#F7F5FF');
    scene.fog = new THREE.FogExp2('#F7F5FF', 0.038);

    const envTex = createLavenderGlassStudioEnvironment(renderer);
    scene.environment = envTex;

    const baseCamPos = new THREE.Vector3(-0.3, 2.35, 6.9);
    const baseLookAt = new THREE.Vector3(0.0, 1.45, 0.0);

    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 60);
    camera.position.copy(baseCamPos);
    camera.lookAt(baseLookAt);

    // 3-Point Lavender & Electric-Blue Studio Lighting Rig
    const hemi = new THREE.HemisphereLight('#FFFFFF', '#E9E2FF', 1.25);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight('#FFFFFF', 2.35);
    keyLight.position.set(4.5, 8.5, 5.2);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.set(isSoftwareGl ? 1024 : 2048, isSoftwareGl ? 1024 : 2048);
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 24;
    keyLight.shadow.camera.left = -5;
    keyLight.shadow.camera.right = 5;
    keyLight.shadow.camera.top = 5;
    keyLight.shadow.camera.bottom = -5;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    if (!isSoftwareGl) {
      RectAreaLightUniformsLib.init();
      const topWhiteSoftbox = new THREE.RectAreaLight('#FFFFFF', 3.4, 7.5, 3.8);
      topWhiteSoftbox.position.set(1.2, 5.6, 2.2);
      topWhiteSoftbox.lookAt(1.3, 1.5, 0);
      scene.add(topWhiteSoftbox);

      const violetSoftbox = new THREE.RectAreaLight('#A855F7', 2.8, 5.5, 4.2);
      violetSoftbox.position.set(-2.6, 3.0, -2.5);
      violetSoftbox.lookAt(1.2, 1.4, 0);
      scene.add(violetSoftbox);
    }

    const purplePulseLight = new THREE.PointLight('#8B5CF6', 5.4, 12.0, 1.4);
    purplePulseLight.position.set(0.2, 2.1, 1.4);
    scene.add(purplePulseLight);

    const bluePulseLight = new THREE.PointLight('#4388E8', 4.8, 11.0, 1.45);
    bluePulseLight.position.set(2.8, 1.1, 1.5);
    scene.add(bluePulseLight);

    const violetRimLight = new THREE.PointLight('#C084FC', 4.2, 10.0, 1.5);
    violetRimLight.position.set(1.4, 2.8, -2.2);
    scene.add(violetRimLight);

    // Minimal White-Lavender Studio Floor (soft shadow catcher + reflections)
    const floorMat = new THREE.MeshStandardMaterial({
      color: '#F7F5FF',
      roughness: 0.34,
      metalness: 0.06,
      envMapIntensity: 0.75,
    });
    const floorGeom = new THREE.PlaneGeometry(46, 46);
    const floorMesh = new THREE.Mesh(floorGeom, floorMat);
    floorMesh.rotation.x = -Math.PI / 2;
    floorMesh.receiveShadow = !isSoftwareGl;
    scene.add(floorMesh);

    // Master Sculpture Container (Center/Right on desktop, centered lower on mobile)
    const sculptureRoot = new THREE.Group();
    sculptureRoot.position.set(1.45, 0, 0);
    scene.add(sculptureRoot);

    // Contact Shadow & Purple-Blue Light Reflections on Ground
    const contactShadowTex = createContactShadowTexture(512);
    const contactShadowMat = new THREE.MeshBasicMaterial({
      map: contactShadowTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.58,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    });
    const contactShadowPlane = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 4.4), contactShadowMat);
    contactShadowPlane.rotation.x = -Math.PI / 2;
    contactShadowPlane.position.set(0, 0.02, 0);
    sculptureRoot.add(contactShadowPlane);

    const reflectionTex = createLightReflectionTexture(512);
    const reflectionMat = new THREE.MeshBasicMaterial({
      map: reflectionTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.65,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
    });
    const reflectionPlane = new THREE.Mesh(new THREE.PlaneGeometry(6.8, 6.2), reflectionMat);
    reflectionPlane.rotation.x = -Math.PI / 2;
    reflectionPlane.position.set(0, 0.025, 0.1);
    sculptureRoot.add(reflectionPlane);

    // Subtle Ambient Glowing Backdrop Aura Mesh inside 3D Scene (adds depth behind translucent glass)
    const auraGeom = new THREE.SphereGeometry(2.15, 32, 32);
    const auraMat = new THREE.MeshBasicMaterial({
      color: '#EDE9FE',
      transparent: true,
      opacity: 0.36,
      depthWrite: false,
    });
    const auraSphere = new THREE.Mesh(auraGeom, auraMat);
    auraSphere.position.set(0, 1.68, -1.2);
    sculptureRoot.add(auraSphere);

    // Main Elevated Kinetic Sculpture Assembly
    const heroAssembly = new THREE.Group();
    heroAssembly.position.set(0, 1.66, 0);
    sculptureRoot.add(heroAssembly);

    // Physical Glass & Frosted Acrylic Materials
    const frostedAcrylicMat = new THREE.MeshPhysicalMaterial({
      color: '#FFFFFF',
      roughness: 0.14,
      metalness: 0.02,
      transmission: isSoftwareGl ? 0 : 0.88,
      transparent: true,
      opacity: isSoftwareGl ? 0.48 : 1,
      ior: 1.5,
      thickness: 1.45,
      attenuationColor: new THREE.Color('#DDD6FE'),
      attenuationDistance: 2.3,
      clearcoat: 1.0,
      clearcoatRoughness: 0.06,
      iridescence: 0.55,
      iridescenceIOR: 1.32,
      sheen: 0.45,
      sheenColor: new THREE.Color('#C4B5FD'),
      envMapIntensity: 1.35,
    });

    const crystalGlassMat = new THREE.MeshPhysicalMaterial({
      color: '#FAF8FF',
      roughness: 0.05,
      metalness: 0.0,
      transmission: isSoftwareGl ? 0 : 0.94,
      transparent: true,
      opacity: isSoftwareGl ? 0.36 : 1,
      ior: 1.66,
      thickness: 1.8,
      attenuationColor: new THREE.Color('#C4B5FD'),
      attenuationDistance: 2.0,
      clearcoat: 1.0,
      clearcoatRoughness: 0.03,
      iridescence: 0.72,
      iridescenceIOR: 1.42,
      envMapIntensity: 1.5,
    });

    const pearlGlassMat = new THREE.MeshPhysicalMaterial({
      color: '#F5F3FF',
      roughness: 0.2,
      metalness: 0.18,
      clearcoat: 0.95,
      clearcoatRoughness: 0.08,
      iridescence: 0.35,
      envMapIntensity: 1.25,
    });

    const ledVioletChannelMat = new THREE.MeshStandardMaterial({
      color: '#A78BFA',
      emissive: new THREE.Color('#8B5CF6'),
      emissiveIntensity: 2.4,
      roughness: 0.2,
      metalness: 0.1,
    });

    const ledBlueChannelMat = new THREE.MeshStandardMaterial({
      color: '#60A5FA',
      emissive: new THREE.Color('#4388E8'),
      emissiveIntensity: 2.2,
      roughness: 0.2,
      metalness: 0.1,
    });

    // 1. Monumental Organic Sculptural Torus Knot (translucent white frosted glass ribbon)
    const knotGeom = new THREE.TorusKnotGeometry(0.96, 0.21, 180, 32, 2, 3);
    const knotMesh = new THREE.Mesh(knotGeom, frostedAcrylicMat);
    knotMesh.castShadow = !isSoftwareGl;
    knotMesh.receiveShadow = !isSoftwareGl;
    heroAssembly.add(knotMesh);

    // 2. Sculptural Architectural Signage Plaque Slab (angled crystal slab behind center)
    const slabGeom = createBeveledSlabGeometry(1.48, 1.85, 0.11, 0.22, 0.024);
    const slabMesh = new THREE.Mesh(slabGeom, crystalGlassMat);
    slabMesh.position.set(0, 0, -0.32);
    slabMesh.rotation.set(0.08, -0.22, 0.12);
    slabMesh.castShadow = !isSoftwareGl;
    heroAssembly.add(slabMesh);

    // Embedded vertical LED illumination rim rail along the glass signage slab
    const railGeom = new THREE.BoxGeometry(0.035, 1.46, 0.045);
    const railLeft = new THREE.Mesh(railGeom, ledVioletChannelMat);
    railLeft.position.set(-0.68, 0, 0.035);
    slabMesh.add(railLeft);

    const railRight = new THREE.Mesh(railGeom, ledBlueChannelMat);
    railRight.position.set(0.68, 0, 0.035);
    slabMesh.add(railRight);

    // 3. Nested 3D Extruded Acrylic Letterforms ("P" & "X") — Signage Identity Core
    const letterCoreGroup = new THREE.Group();
    letterCoreGroup.position.set(0, 0.02, 0.16);
    heroAssembly.add(letterCoreGroup);

    const xGeom = createSculpturalXGeometry();
    const pGeom = createSculpturalPGeometry();

    const xAcrylicMesh = new THREE.Mesh(xGeom, crystalGlassMat);
    xAcrylicMesh.position.set(0.24, -0.04, 0.14);
    xAcrylicMesh.rotation.set(-0.08, 0.18, 0.06);
    xAcrylicMesh.castShadow = !isSoftwareGl;
    letterCoreGroup.add(xAcrylicMesh);

    // Edge-lit LED backing halo behind the X acrylic letter
    const xLedBack = new THREE.Mesh(xGeom, ledBlueChannelMat);
    xLedBack.scale.set(0.92, 0.92, 0.45);
    xLedBack.position.set(0, 0, -0.085);
    xAcrylicMesh.add(xLedBack);

    const pAcrylicMesh = new THREE.Mesh(pGeom, pearlGlassMat);
    pAcrylicMesh.position.set(-0.28, 0.08, -0.04);
    pAcrylicMesh.rotation.set(0.06, -0.14, -0.05);
    pAcrylicMesh.castShadow = !isSoftwareGl;
    letterCoreGroup.add(pAcrylicMesh);

    const pLedBack = new THREE.Mesh(pGeom, ledVioletChannelMat);
    pLedBack.scale.set(0.92, 0.92, 0.45);
    pLedBack.position.set(0, 0, -0.08);
    pAcrylicMesh.add(pLedBack);

    // 4. Refractive Faceted Geometric Prism Jewel inside the core
    const crystalCoreGeom = new THREE.OctahedronGeometry(0.26, 0);
    const crystalCoreMesh = new THREE.Mesh(crystalCoreGeom, crystalGlassMat);
    crystalCoreMesh.position.set(0, 0, 0.04);
    heroAssembly.add(crystalCoreMesh);

    const innerLedOrbGeom = new THREE.SphereGeometry(0.11, 24, 24);
    const innerLedOrb = new THREE.Mesh(innerLedOrbGeom, ledVioletChannelMat);
    crystalCoreMesh.add(innerLedOrb);

    // 5. Architectural Orbital Acrylic & LED Halo Rings
    const outerRingGeom = new THREE.TorusGeometry(1.56, 0.024, 20, 128);
    const outerRingMesh = new THREE.Mesh(outerRingGeom, pearlGlassMat);
    outerRingMesh.rotation.set(Math.PI * 0.36, Math.PI * 0.14, 0.25);
    outerRingMesh.castShadow = !isSoftwareGl;
    heroAssembly.add(outerRingMesh);

    const ledHaloRingGeom = new THREE.TorusGeometry(1.38, 0.012, 16, 128);
    const ledHaloRingMesh = new THREE.Mesh(ledHaloRingGeom, ledBlueChannelMat);
    ledHaloRingMesh.rotation.set(-Math.PI * 0.28, Math.PI * 0.22, -0.18);
    heroAssembly.add(ledHaloRingMesh);

    // 6. Three Minimal Glass Geometric Satellite Nodes orbiting calmly along the halo plane
    const nodeGeom = new THREE.IcosahedronGeometry(0.085, 0);
    const nodesGroup = new THREE.Group();
    heroAssembly.add(nodesGroup);
    const orbitNodes: { mesh: THREE.Mesh; radius: number; speed: number; offset: number; tilt: number }[] = [
      { mesh: new THREE.Mesh(nodeGeom, crystalGlassMat), radius: 1.56, speed: 0.42, offset: 0, tilt: 0.4 },
      { mesh: new THREE.Mesh(nodeGeom, pearlGlassMat), radius: 1.38, speed: -0.34, offset: 2.1, tilt: -0.35 },
      { mesh: new THREE.Mesh(nodeGeom, crystalGlassMat), radius: 1.62, speed: 0.28, offset: 4.2, tilt: 0.2 },
    ];
    orbitNodes.forEach((n) => {
      n.mesh.castShadow = !isSoftwareGl;
      nodesGroup.add(n.mesh);
    });

    // Responsive Framing across Mobile, Tablet, Laptop & 4K Desktop
    const updateViewportFraming = (w: number, h: number) => {
      const aspect = w / Math.max(1, h);
      if (aspect < 0.85) {
        // Mobile portrait: place sculpture cleanly in lower half below headline
        camera.fov = 42;
        baseCamPos.set(0.0, 2.35, 7.6);
        baseLookAt.set(0.0, 1.25, 0.0);
        sculptureRoot.position.set(0.0, -0.32, 0.4);
        sculptureRoot.scale.setScalar(0.66);
      } else if (aspect < 1.28) {
        // Tablet / compact desktop
        camera.fov = 36;
        baseCamPos.set(-0.25, 2.35, 7.1);
        baseLookAt.set(0.05, 1.45, 0.0);
        sculptureRoot.position.set(1.15, 0, 0.0);
        sculptureRoot.scale.setScalar(0.86);
      } else {
        // Widescreen desktop / 4K
        camera.fov = 33;
        baseCamPos.set(-0.35, 2.35, 6.85);
        baseLookAt.set(-0.15, 1.48, 0.0);
        sculptureRoot.position.set(1.55, 0, 0.0);
        sculptureRoot.scale.setScalar(1.0);
      }
      camera.aspect = aspect;
      camera.updateProjectionMatrix();
    };

    updateViewportFraming(width, height);

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    let pointerX = 0;
    let pointerY = 0;
    let currentCamX = baseCamPos.x;
    let currentCamY = baseCamPos.y;
    let currentCamZ = baseCamPos.z;
    let currentRotY = 0;
    let currentRotX = 0;

    const onPointerMove = (e: PointerEvent) => {
      const r = container.getBoundingClientRect();
      if (r.width <= 0 || r.height <= 0) return;
      pointerX = THREE.MathUtils.clamp(((e.clientX - r.left) / r.width - 0.5) * 2, -1, 1);
      pointerY = THREE.MathUtils.clamp(((e.clientY - r.top) / r.height - 0.5) * 2, -1, 1);
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    let targetScrollDepth = 0;
    let currentScrollDepth = 0;
    const updateScrollDepth = () => {
      const heroHeight = Math.max(420, container.clientHeight || 680);
      targetScrollDepth = THREE.MathUtils.clamp(window.scrollY / heroHeight, 0, 1);
    };
    updateScrollDepth();
    window.addEventListener('scroll', updateScrollDepth, { passive: true });

    const gl = renderer.getContext() as WebGL2RenderingContext;
    let rafId = 0;
    let timerId = 0;
    let disposed = false;
    let lastTime = performance.now();
    let elapsed = 0;
    let entranceScale = reducedMotion ? 1 : 0.84;
    let entranceLift = reducedMotion ? 0 : -0.28;
    let isSceneVisible = true;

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
          timerId = window.setTimeout(next, 95);
        } else {
          timerId = window.setTimeout(poll, 10);
        }
      };
      timerId = window.setTimeout(poll, 10);
    };

    const tick = (now: number) => {
      if (disposed || !isSceneVisible) return;
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      if (!reducedMotion) {
        elapsed += dt;

        // Smooth cinematic entrance glide
        entranceScale = THREE.MathUtils.damp(entranceScale, 1, 3.6, dt);
        entranceLift = THREE.MathUtils.damp(entranceLift, 0, 3.6, dt);

        // Continuous organic 3D sculptural rotation & levitation
        heroAssembly.position.y = 1.66 + entranceLift + Math.sin(elapsed * 0.95) * 0.095;
        heroAssembly.scale.setScalar(entranceScale);

        knotMesh.rotation.y = elapsed * 0.24;
        knotMesh.rotation.x = Math.sin(elapsed * 0.38) * 0.22;
        knotMesh.rotation.z = Math.cos(elapsed * 0.28) * 0.14;

        slabMesh.rotation.y = -0.22 + Math.sin(elapsed * 0.45) * 0.18;
        slabMesh.rotation.x = 0.08 + Math.cos(elapsed * 0.35) * 0.08;

        letterCoreGroup.rotation.y = Math.sin(elapsed * 0.52) * 0.28;
        letterCoreGroup.position.y = 0.02 + Math.sin(elapsed * 1.15 + 0.8) * 0.05;
        xAcrylicMesh.rotation.y = 0.18 + Math.sin(elapsed * 0.72) * 0.16;
        pAcrylicMesh.rotation.y = -0.14 + Math.cos(elapsed * 0.68) * 0.14;

        crystalCoreMesh.rotation.y = -elapsed * 0.45;
        crystalCoreMesh.rotation.x = elapsed * 0.32;

        outerRingMesh.rotation.z = 0.25 + elapsed * 0.16;
        outerRingMesh.rotation.x = Math.PI * 0.36 + Math.sin(elapsed * 0.42) * 0.08;

        ledHaloRingMesh.rotation.z = -0.18 - elapsed * 0.22;
        ledHaloRingMesh.rotation.y = Math.PI * 0.22 + Math.cos(elapsed * 0.36) * 0.1;

        orbitNodes.forEach((node) => {
          const angle = elapsed * node.speed + node.offset;
          node.mesh.position.set(
            Math.cos(angle) * node.radius,
            Math.sin(angle * 1.3) * node.tilt,
            Math.sin(angle) * node.radius
          );
          node.mesh.rotation.x += dt * 0.6;
          node.mesh.rotation.y += dt * 0.8;
        });

        // Purple, Violet & Electric-Blue light pulses
        const purpleWave = 0.5 + 0.5 * Math.sin(elapsed * 1.35);
        const blueWave = 0.5 + 0.5 * Math.cos(elapsed * 1.15);

        purplePulseLight.intensity = 4.4 + purpleWave * 2.2;
        purplePulseLight.position.x = 0.2 + Math.sin(elapsed * 0.55) * 0.55;
        purplePulseLight.position.y = 2.05 + Math.cos(elapsed * 0.7) * 0.28;

        bluePulseLight.intensity = 4.0 + blueWave * 2.0;
        bluePulseLight.position.x = 2.6 + Math.cos(elapsed * 0.48) * 0.45;
        bluePulseLight.position.y = 1.15 + Math.sin(elapsed * 0.62) * 0.24;

        ledVioletChannelMat.emissiveIntensity = 1.9 + purpleWave * 1.1;
        ledBlueChannelMat.emissiveIntensity = 1.8 + blueWave * 1.05;

        _lerpGlowColor.copy(_violetColor).lerp(_electricBlueColor, blueWave * 0.45);
        ledHaloRingMesh.rotation.x = -Math.PI * 0.28 + Math.sin(elapsed * 0.3) * 0.06;
        ledBlueChannelMat.emissive.copy(_lerpGlowColor);

        reflectionMat.opacity = 0.54 + purpleWave * 0.18;
        contactShadowPlane.scale.setScalar(1.0 - Math.sin(elapsed * 0.95) * 0.04);
      }

      // Smooth damped camera cinematics + subtle mouse parallax + scroll depth
      currentScrollDepth = reducedMotion
        ? 0
        : THREE.MathUtils.damp(currentScrollDepth, targetScrollDepth, 6.5, dt);

      const camDriftX = reducedMotion ? 0 : Math.sin(elapsed * 0.34) * 0.14;
      const camDriftY = reducedMotion ? 0 : Math.cos(elapsed * 0.28) * 0.08;

      const goalCamX = baseCamPos.x + camDriftX + pointerX * 0.32;
      const goalCamY = baseCamPos.y + camDriftY - pointerY * 0.16 - currentScrollDepth * 0.35;
      const goalCamZ = baseCamPos.z + pointerY * 0.15 + currentScrollDepth * 0.52;

      currentCamX = THREE.MathUtils.damp(currentCamX, goalCamX, 3.8, dt);
      currentCamY = THREE.MathUtils.damp(currentCamY, goalCamY, 3.8, dt);
      currentCamZ = THREE.MathUtils.damp(currentCamZ, goalCamZ, 3.8, dt);

      camera.position.set(currentCamX, currentCamY, currentCamZ);
      camera.lookAt(baseLookAt.x, baseLookAt.y + currentScrollDepth * 0.12, baseLookAt.z);

      currentRotY = THREE.MathUtils.damp(
        currentRotY,
        pointerX * 0.16 + currentScrollDepth * 0.22,
        4.2,
        dt
      );
      currentRotX = THREE.MathUtils.damp(currentRotX, -pointerY * 0.08, 4.2, dt);
      sculptureRoot.rotation.y = currentRotY;
      sculptureRoot.rotation.x = currentRotX;

      renderer.render(scene, camera);

      if (reducedMotion || isSoftwareGl) {
        if (!reducedMotion && isSoftwareGl) {
          afterDraw(() => {
            if (!disposed && isSceneVisible) rafId = requestAnimationFrame(tick);
          });
        }
      } else {
        rafId = requestAnimationFrame(tick);
      }
    };

    const intersectionObserver = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        const visible = Boolean(entry?.isIntersecting);
        if (visible !== isSceneVisible) {
          isSceneVisible = visible;
          if (visible && !disposed) {
            lastTime = performance.now();
            cancelAnimationFrame(rafId);
            rafId = requestAnimationFrame(tick);
          }
        }
      },
      { threshold: 0.05 }
    );
    intersectionObserver.observe(container);

    rafId = requestAnimationFrame(tick);

    let resizeRafId = 0;
    const resizeObserver = new ResizeObserver((entries) => {
      if (disposed) return;
      const latest = entries[entries.length - 1];
      if (!latest) return;
      const w = Math.max(280, Math.round(latest.contentRect.width));
      const h = Math.max(280, Math.round(latest.contentRect.height));
      cancelAnimationFrame(resizeRafId);
      resizeRafId = requestAnimationFrame(() => {
        if (disposed) return;
        renderer.setPixelRatio(getOptimalPixelRatio(w, isSoftwareGl));
        updateViewportFraming(w, h);
        renderer.setSize(w, h);
        if (reducedMotion) {
          renderer.render(scene, camera);
        }
      });
    });
    resizeObserver.observe(container);

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      cancelAnimationFrame(resizeRafId);
      clearTimeout(timerId);
      intersectionObserver.disconnect();
      resizeObserver.disconnect();
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('scroll', updateScrollDepth);
      canvas.removeEventListener('webglcontextlost', onContextLost);
      canvas.removeEventListener('webglcontextrestored', onContextRestored);

      floorGeom.dispose();
      floorMat.dispose();
      contactShadowPlane.geometry.dispose();
      contactShadowMat.dispose();
      contactShadowTex.dispose();
      reflectionPlane.geometry.dispose();
      reflectionMat.dispose();
      reflectionTex.dispose();
      auraGeom.dispose();
      auraMat.dispose();

      knotGeom.dispose();
      slabGeom.dispose();
      railGeom.dispose();
      xGeom.dispose();
      pGeom.dispose();
      crystalCoreGeom.dispose();
      innerLedOrbGeom.dispose();
      outerRingGeom.dispose();
      ledHaloRingGeom.dispose();
      nodeGeom.dispose();

      frostedAcrylicMat.dispose();
      crystalGlassMat.dispose();
      pearlGlassMat.dispose();
      ledVioletChannelMat.dispose();
      ledBlueChannelMat.dispose();

      envTex.dispose();
      renderer.dispose();
    };
  }, []);

  // Graceful static geometric fallback when WebGL is disabled/unavailable
  if (fallbackActive) {
    return (
      <div
        className="absolute inset-0 pointer-events-none overflow-hidden flex items-center justify-end pr-6 sm:pr-16 lg:pr-24"
        style={{
          background:
            'radial-gradient(circle at 72% 48%, rgba(139, 92, 246, 0.22) 0%, rgba(67, 136, 232, 0.14) 36%, rgba(247, 245, 255, 0.92) 72%, #FFFFFF 100%)',
        }}
        aria-hidden="true"
      >
        <div className="relative w-72 h-72 sm:w-[420px] sm:h-[420px] flex items-center justify-center">
          <div className="absolute inset-4 rounded-full bg-gradient-to-tr from-[#8B5CF6]/25 via-[#4388E8]/20 to-white/70 blur-2xl" />
          <div className="relative w-56 h-56 sm:w-80 sm:h-80 rounded-[44px] rotate-12 bg-white/65 border border-white/90 shadow-[0_24px_80px_rgba(124,58,237,0.22),inset_0_2px_18px_rgba(255,255,255,0.95)] flex items-center justify-center">
            <div className="w-36 h-36 sm:w-52 sm:h-52 rounded-full border-4 border-[#8B5CF6]/35 bg-gradient-to-br from-white/90 via-[#EDE9FE]/70 to-[#DBEAFE]/65 shadow-inner flex items-center justify-center">
              <span className="font-['Bricolage_Grotesque',sans-serif] text-5xl sm:text-7xl font-black tracking-tight bg-gradient-to-br from-[#7C3AED] via-[#4388E8] to-[#101D38] bg-clip-text text-transparent">
                PX
              </span>
            </div>
          </div>
        </div>
      </div>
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
