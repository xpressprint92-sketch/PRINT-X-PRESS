import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { RectAreaLightUniformsLib } from 'three/examples/jsm/lights/RectAreaLightUniformsLib.js';
import {
  Box,
  Upload,
  Sun,
  Moon,
  Layers,
  MessageCircle,
  X,
  Camera,
  Maximize2,
  AlertTriangle,
  Download,
  Bookmark,
  FileText,
  RotateCw,
  RotateCcw,
  Sparkles,
  Check,
  Trash2,
} from 'lucide-react';
import {
  buildStudioProductModel,
  createRadialShadowTexture,
  StudioArtworkConfig,
  StudioBgMaterial,
  StudioFinish,
  StudioFontFamily,
  StudioLightingMode,
  StudioModelBuildResult,
  StudioProductId,
  StudioSignStyle,
} from '../utils/threeStudioModels';
import { usePrintStore } from '../context/PrintStore';
import { SERVICES_DATA } from '../data/printingData';
import {
  SwissParallaxWatermark,
  SwissParallaxAura,
  SwissParallaxElement,
} from './common/SwissParallax';

interface StudioProductMeta {
  id: StudioProductId;
  label: string;
  labelHi: string;
  defaultTitle: string;
  defaultSubtitle: string;
  ratePerSqFt: number;
  serviceMatch: string;
  cameraPos: [number, number, number];
  targetPos: [number, number, number];
}

const STUDIO_PRODUCTS: StudioProductMeta[] = [
  {
    id: 'glow-sign',
    label: 'LED Glow Sign Boards',
    labelHi: 'LED ग्लो साइन बोर्ड',
    defaultTitle: 'PRINT X PRESS',
    defaultSubtitle: 'Illuminated Storefront Signage',
    ratePerSqFt: 180,
    serviceMatch: SERVICES_DATA[1]?.title || '3D Acrylic & LED Glow Sign Boards',
    cameraPos: [3.2, 1.85, 3.85],
    targetPos: [0, 1.2, 0],
  },
  {
    id: 'acrylic-letters',
    label: '3D Acrylic Letters',
    labelHi: '3D ऐक्रेलिक लेटर्स',
    defaultTitle: 'ROYAL JEWELLERS',
    defaultSubtitle: 'Laser-Cut Raised Acrylic Typography',
    ratePerSqFt: 240,
    serviceMatch: SERVICES_DATA[1]?.title || '3D Acrylic & LED Glow Sign Boards',
    cameraPos: [3.0, 1.75, 3.7],
    targetPos: [0, 1.2, 0],
  },
  {
    id: 'ss-letters',
    label: 'Stainless Steel Letters',
    labelHi: 'स्टेनलेस स्टील लेटर्स',
    defaultTitle: 'APEX HOSPITAL',
    defaultSubtitle: 'Brushed 304 Steel · Warm Halo Glow',
    ratePerSqFt: 290,
    serviceMatch: SERVICES_DATA[1]?.title || '3D Acrylic & LED Glow Sign Boards',
    cameraPos: [3.05, 1.78, 3.75],
    targetPos: [0, 1.2, 0],
  },
  {
    id: 'acp-sign',
    label: 'ACP Sign Boards',
    labelHi: 'ACP साइन बोर्ड',
    defaultTitle: 'PATNA DIAGNOSTICS',
    defaultSubtitle: 'Architectural Grooved ACP Cladding',
    ratePerSqFt: 210,
    serviceMatch: SERVICES_DATA[1]?.title || '3D Acrylic & LED Glow Sign Boards',
    cameraPos: [3.25, 1.82, 3.9],
    targetPos: [0, 1.2, 0],
  },
  {
    id: 'custom-signage',
    label: 'Custom Shop Signage',
    labelHi: 'कस्टम शॉप साइनेज',
    defaultTitle: 'SHARMA ELECTRONICS',
    defaultSubtitle: 'Complete Storefront Canopy & LED Crest',
    ratePerSqFt: 220,
    serviceMatch: SERVICES_DATA[1]?.title || '3D Acrylic & LED Glow Sign Boards',
    cameraPos: [3.35, 1.9, 4.05],
    targetPos: [0, 1.2, 0],
  },
  {
    id: 'standee',
    label: 'Roll-Up Standee',
    labelHi: 'रोल-अप स्टैंडी',
    defaultTitle: 'GRAND OPENING',
    defaultSubtitle: 'Portable Aluminum Exhibition Stand',
    ratePerSqFt: 0,
    serviceMatch: SERVICES_DATA[3]?.title || 'Roll-Up Standees & Exhibition Banners',
    cameraPos: [2.2, 1.65, 3.1],
    targetPos: [0, 1.2, 0],
  },
  {
    id: 'mug',
    label: 'Sublimation Mug',
    labelHi: 'फोटो प्रिंट मग',
    defaultTitle: 'BRAND GIFT',
    defaultSubtitle: 'HD Glossy Ceramic Gift Mug',
    ratePerSqFt: 0,
    serviceMatch: SERVICES_DATA[6]?.title || 'Photo Mugs & Corporate Gifts',
    cameraPos: [2.1, 1.45, 2.35],
    targetPos: [0, 0.78, 0],
  },
  {
    id: 'hoarding',
    label: 'Flex Hoarding',
    labelHi: 'स्टील ट्रस होर्डिंग',
    defaultTitle: 'PATNA MEGA SALE',
    defaultSubtitle: '340 GSM Star Flex · MS Truss Frame',
    ratePerSqFt: 18,
    serviceMatch: SERVICES_DATA[0]?.title || 'Flex Printing (Normal & Star)',
    cameraPos: [3.7, 2.1, 4.4],
    targetPos: [0, 1.38, 0],
  },
];

const FONT_OPTIONS: { id: StudioFontFamily; label: string }[] = [
  { id: 'bricolage', label: 'Display Bold' },
  { id: 'sans', label: 'Modern Sans' },
  { id: 'serif', label: 'Luxury Serif' },
  { id: 'mono', label: 'Tech Mono' },
  { id: 'impact', label: 'Heavy Condensed' },
];

const BACKING_MATERIALS: { id: StudioBgMaterial; label: string; swatch: string }[] = [
  { id: 'matte-acp', label: 'Matte Navy ACP', swatch: '#101D38' },
  { id: 'brushed-titanium', label: 'Brushed Titanium', swatch: '#475569' },
  { id: 'dark-walnut', label: 'Dark Walnut', swatch: '#3B2316' },
  { id: 'frosted-acrylic', label: 'Frosted Acrylic', swatch: '#1E293B' },
  { id: 'obsidian-slate', label: 'Deep Slate', swatch: '#0B1426' },
];

const SIGN_STYLES: { id: StudioSignStyle; label: string }[] = [
  { id: 'front-lit', label: 'Front-Lit' },
  { id: 'halo-backlit', label: 'Halo Backlit' },
  { id: 'dual-lit', label: 'Dual-Lit' },
  { id: 'beveled-3d', label: 'Beveled 3D' },
];

const LETTER_SWATCHES = ['#FFFFFF', '#C4CCD8', '#4388E8', '#F6C445', '#38BDF8', '#10B981'];
const LED_SWATCHES = [
  { hex: '#4388E8', name: 'Corporate Blue' },
  { hex: '#F8FAFC', name: 'Cool Silver White' },
  { hex: '#00D4FF', name: 'Ice Cyan' },
  { hex: '#F6C445', name: 'Warm Gold' },
  { hex: '#FF6B00', name: 'Electric Orange' },
  { hex: '#10B981', name: 'Emerald' },
];

interface SavedSignagePreset {
  id: string;
  savedAt: string;
  productId: StudioProductId;
  titleText: string;
  subtitleText: string;
  fontFamily: StudioFontFamily;
  letterColor: string;
  bgMaterial: StudioBgMaterial;
  signStyle: StudioSignStyle;
  widthFt: number;
  heightFt: number;
  ledColor: string;
  finish: StudioFinish;
  lightingMode: StudioLightingMode;
}

const STORAGE_KEY = 'pxp_saved_designs_v2';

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
  const maxDprForWidth = containerWidth > 2400 ? 1.5 : containerWidth > 1440 ? 2.0 : 2.5;
  return Math.min(rawDpr, maxDprForWidth);
}

interface ThreeDPrintStudioViewportProps {
  lang: 'en' | 'hi';
  onOpenModal?: () => void;
  showExpandButton?: boolean;
  fullViewport?: boolean;
  onCloseModal?: () => void;
}

export const ThreeDPrintStudioViewport: React.FC<ThreeDPrintStudioViewportProps> = ({
  lang,
  onOpenModal,
  showExpandButton = false,
  fullViewport = false,
  onCloseModal,
}) => {
  const { setQuoteDraft } = usePrintStore();
  const mountRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [productId, setProductId] = useState<StudioProductId>('glow-sign');
  const [titleText, setTitleText] = useState<string>('PRINT X PRESS');
  const [subtitleText, setSubtitleText] = useState<string>('Illuminated Storefront Signage');
  const [fontFamily, setFontFamily] = useState<StudioFontFamily>('bricolage');
  const [letterColor, setLetterColor] = useState<string>('#FFFFFF');
  const [bgMaterial, setBgMaterial] = useState<StudioBgMaterial>('matte-acp');
  const [signStyle, setSignStyle] = useState<StudioSignStyle>('dual-lit');
  const [widthFt, setWidthFt] = useState<number>(8);
  const [heightFt, setHeightFt] = useState<number>(3);
  const [ledColor, setLedColor] = useState<string>('#4388E8');
  const [finish, setFinish] = useState<StudioFinish>('gloss');
  const [lightingMode, setLightingMode] = useState<StudioLightingMode>('night');
  const [explodeValue, setExplodeValue] = useState<number>(0);
  const [autoRotate, setAutoRotate] = useState<boolean>(false);
  const [uploadedImage, setUploadedImage] = useState<HTMLImageElement | null>(null);
  const [uploadedFileName, setUploadedFileName] = useState<string | null>(null);
  const [webglError, setWebglError] = useState<string | null>(null);
  const [savedToast, setSavedToast] = useState<string | null>(null);
  const [savedDesigns, setSavedDesigns] = useState<SavedSignagePreset[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  const activeMeta = useMemo(
    () => STUDIO_PRODUCTS.find((p) => p.id === productId) || STUDIO_PRODUCTS[0],
    [productId]
  );

  const areaSqFt = widthFt * heightFt;
  const estimatedPrice = useMemo(() => {
    if (productId === 'standee') return 850;
    if (productId === 'mug') return 199;
    return Math.round(areaSqFt * activeMeta.ratePerSqFt);
  }, [productId, areaSqFt, activeMeta.ratePerSqFt]);

  const runtimeRef = useRef<{
    renderer: THREE.WebGLRenderer;
    scene: THREE.Scene;
    camera: THREE.PerspectiveCamera;
    controls: OrbitControls;
    keyLight: THREE.DirectionalLight;
    hemiLight: THREE.HemisphereLight;
    ledGlowLight: THREE.PointLight;
    rectLight: THREE.RectAreaLight | null;
    floorMesh: THREE.Mesh;
    modelBuild: StudioModelBuildResult | null;
    isSoftwareGl: boolean;
    desiredExplode: number;
    currentExplode: number;
    camTweenActive: boolean;
    camGoalPos: THREE.Vector3;
    camGoalTarget: THREE.Vector3;
    requestRender: () => void;
  } | null>(null);

  // Main Three.js Engine Mount
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareGl();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglError('WebGL2 hardware rendering could not be initialized on this browser.');
      return;
    }

    const rect = container.getBoundingClientRect();
    const initW = Math.max(300, rect.width || container.clientWidth || 720);
    const initH = Math.max(280, rect.height || container.clientHeight || 500);

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.setPixelRatio(getOptimalPixelRatio(initW, isSoftwareGl));
    renderer.setSize(initW, initH);
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const canvasEl = renderer.domElement;
    canvasEl.style.display = 'block';
    canvasEl.style.width = '100%';
    canvasEl.style.height = '100%';
    container.innerHTML = '';
    container.appendChild(canvasEl);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#0D1830');
    scene.fog = new THREE.Fog('#0D1830', 10, 26);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTex = pmrem.fromScene(roomEnv, 0.04).texture;
    scene.environment = envTex;
    roomEnv.dispose();

    const camera = new THREE.PerspectiveCamera(42, initW / initH, 0.1, 60);
    camera.position.set(3.2, 1.85, 3.85);

    const controls = new OrbitControls(camera, canvasEl);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.07;
    controls.minDistance = 1.65;
    controls.maxDistance = 10.5;
    controls.maxPolarAngle = Math.PI * 0.49;
    controls.autoRotateSpeed = 1.4;
    controls.target.set(0, 1.2, 0);
    controls.update();

    const hemiLight = new THREE.HemisphereLight('#f8fafc', '#1e293b', 0.65);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight('#f8fafc', 2.0);
    keyLight.position.set(4.5, 6.5, 4.2);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 20;
    keyLight.shadow.camera.left = -4;
    keyLight.shadow.camera.right = 4;
    keyLight.shadow.camera.top = 4;
    keyLight.shadow.camera.bottom = -4;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const ledGlowLight = new THREE.PointLight('#4388E8', 4.5, 8.5, 1.5);
    ledGlowLight.position.set(0, 1.25, 1.25);
    scene.add(ledGlowLight);

    let rectLight: THREE.RectAreaLight | null = null;
    if (!isSoftwareGl) {
      RectAreaLightUniformsLib.init();
      rectLight = new THREE.RectAreaLight('#E8F0FF', 2.6, 4.5, 2.2);
      rectLight.position.set(-3.4, 2.8, 2.6);
      rectLight.lookAt(0, 1.2, 0);
      scene.add(rectLight);
    }

    const floorMat = new THREE.MeshStandardMaterial({
      color: '#101D38',
      roughness: 0.85,
      metalness: 0.16,
    });
    const floorGeom = new THREE.CircleGeometry(14, 64);
    const floorMesh = new THREE.Mesh(floorGeom, floorMat);
    floorMesh.rotation.x = -Math.PI / 2;
    floorMesh.receiveShadow = !isSoftwareGl;
    scene.add(floorMesh);

    const shadowTex = createRadialShadowTexture();
    const contactMat = new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.65,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    });
    const contactPlane = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 3.8), contactMat);
    contactPlane.rotation.x = -Math.PI / 2;
    contactPlane.position.y = 0.02;
    scene.add(contactPlane);

    const ringGeom = new THREE.RingGeometry(2.45, 2.48, 72);
    const ringMat = new THREE.MeshBasicMaterial({
      color: '#4388E8',
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.3,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    });
    const ringMesh = new THREE.Mesh(ringGeom, ringMat);
    ringMesh.rotation.x = -Math.PI / 2;
    ringMesh.position.y = 0.022;
    scene.add(ringMesh);

    const gl = renderer.getContext() as WebGL2RenderingContext;
    let rafId = 0;
    let timerId = 0;
    let disposed = false;
    let renderPending = false;
    let renderBusy = false;
    let renderDirty = false;
    let lastClock = performance.now();

    const afterDraw = (done: () => void) => {
      if (!isSoftwareGl || typeof gl.fenceSync !== 'function') {
        done();
        return;
      }
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed || !sync) {
          done();
          return;
        }
        const status = gl.clientWaitSync(sync, 0, 0);
        if (
          status === gl.WAIT_FAILED ||
          status === gl.ALREADY_SIGNALED ||
          status === gl.CONDITION_SATISFIED
        ) {
          gl.deleteSync(sync);
          timerId = window.setTimeout(done, 80);
        } else {
          timerId = window.setTimeout(poll, 10);
        }
      };
      timerId = window.setTimeout(poll, 10);
    };

    const scheduleFrame = () => {
      if (disposed || renderPending) return;
      renderPending = true;
      rafId = requestAnimationFrame(drawFrame);
    };

    const drawFrame = (now: number) => {
      renderPending = false;
      if (disposed) return;

      if (renderBusy) {
        renderDirty = true;
        return;
      }

      const dt = Math.min(0.05, Math.max(0.001, (now - lastClock) / 1000));
      lastClock = now;

      const rt = runtimeRef.current;
      let needsAnotherFrame = false;

      if (rt) {
        if (rt.modelBuild && Math.abs(rt.currentExplode - rt.desiredExplode) > 0.001) {
          rt.currentExplode = THREE.MathUtils.damp(rt.currentExplode, rt.desiredExplode, 7, dt);
          rt.modelBuild.applyExplode(rt.currentExplode);
          needsAnotherFrame = true;
        } else if (rt.modelBuild && rt.currentExplode !== rt.desiredExplode) {
          rt.currentExplode = rt.desiredExplode;
          rt.modelBuild.applyExplode(rt.currentExplode);
        }

        if (rt.camTweenActive) {
          camera.position.x = THREE.MathUtils.damp(camera.position.x, rt.camGoalPos.x, 6, dt);
          camera.position.y = THREE.MathUtils.damp(camera.position.y, rt.camGoalPos.y, 6, dt);
          camera.position.z = THREE.MathUtils.damp(camera.position.z, rt.camGoalPos.z, 6, dt);
          controls.target.x = THREE.MathUtils.damp(controls.target.x, rt.camGoalTarget.x, 6, dt);
          controls.target.y = THREE.MathUtils.damp(controls.target.y, rt.camGoalTarget.y, 6, dt);
          controls.target.z = THREE.MathUtils.damp(controls.target.z, rt.camGoalTarget.z, 6, dt);
          if (
            camera.position.distanceTo(rt.camGoalPos) < 0.015 &&
            controls.target.distanceTo(rt.camGoalTarget) < 0.015
          ) {
            camera.position.copy(rt.camGoalPos);
            controls.target.copy(rt.camGoalTarget);
            rt.camTweenActive = false;
          } else {
            needsAnotherFrame = true;
          }
        }
      }

      const dampingChanged = controls.update();
      if ((dampingChanged || controls.autoRotate) && !isSoftwareGl) {
        needsAnotherFrame = true;
      }

      renderBusy = true;
      renderer.render(scene, camera);
      afterDraw(() => {
        renderBusy = false;
        if (renderDirty || needsAnotherFrame) {
          renderDirty = false;
          scheduleFrame();
        }
      });
    };

    const requestRender = () => {
      if (disposed) return;
      if (renderBusy) {
        renderDirty = true;
      } else {
        scheduleFrame();
      }
    };

    controls.addEventListener('change', requestRender);
    controls.addEventListener('start', () => {
      if (runtimeRef.current) {
        runtimeRef.current.camTweenActive = false;
      }
    });

    const onContextLost = (ev: Event) => {
      ev.preventDefault();
      setWebglError('3D WebGL context was temporarily interrupted. Reloading preview...');
    };
    const onContextRestored = () => {
      setWebglError(null);
      requestRender();
    };
    canvasEl.addEventListener('webglcontextlost', onContextLost);
    canvasEl.addEventListener('webglcontextrestored', onContextRestored);

    runtimeRef.current = {
      renderer,
      scene,
      camera,
      controls,
      keyLight,
      hemiLight,
      ledGlowLight,
      rectLight,
      floorMesh,
      modelBuild: null,
      isSoftwareGl,
      desiredExplode: 0,
      currentExplode: 0,
      camTweenActive: false,
      camGoalPos: camera.position.clone(),
      camGoalTarget: controls.target.clone(),
      requestRender,
    };

    let resizeRafId = 0;
    const resizeObserver = new ResizeObserver((entries) => {
      if (disposed) return;
      const latest = entries[entries.length - 1];
      if (!latest) return;
      const w = Math.max(240, Math.round(latest.contentRect.width));
      const h = Math.max(240, Math.round(latest.contentRect.height));
      cancelAnimationFrame(resizeRafId);
      resizeRafId = requestAnimationFrame(() => {
        if (disposed) return;
        renderer.setPixelRatio(getOptimalPixelRatio(w, isSoftwareGl));
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
        requestRender();
      });
    });
    resizeObserver.observe(container);

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      cancelAnimationFrame(resizeRafId);
      clearTimeout(timerId);
      resizeObserver.disconnect();
      controls.removeEventListener('change', requestRender);
      controls.dispose();
      canvasEl.removeEventListener('webglcontextlost', onContextLost);
      canvasEl.removeEventListener('webglcontextrestored', onContextRestored);

      if (runtimeRef.current?.modelBuild) {
        const grp = runtimeRef.current.modelBuild.group;
        grp.traverse((obj) => {
          if ((obj as THREE.Mesh).isMesh) {
            const m = obj as THREE.Mesh;
            m.geometry?.dispose();
            const mats = Array.isArray(m.material) ? m.material : [m.material];
            mats.forEach((mat) => {
              const std = mat as THREE.MeshStandardMaterial;
              std.map?.dispose();
              std.emissiveMap?.dispose();
              std.roughnessMap?.dispose();
              std.bumpMap?.dispose();
              mat.dispose();
            });
          }
        });
      }

      floorGeom.dispose();
      floorMat.dispose();
      contactPlane.geometry.dispose();
      contactMat.dispose();
      shadowTex.dispose();
      ringGeom.dispose();
      ringMat.dispose();
      envTex.dispose();
      pmrem.dispose();
      renderer.dispose();
      runtimeRef.current = null;
    };
  }, []);

  // Product geometry switch
  useEffect(() => {
    const rt = runtimeRef.current;
    if (!rt) return;

    if (rt.modelBuild) {
      rt.scene.remove(rt.modelBuild.group);
      rt.modelBuild.group.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) {
          const m = obj as THREE.Mesh;
          m.geometry?.dispose();
          const mats = Array.isArray(m.material) ? m.material : [m.material];
          mats.forEach((mat) => {
            const std = mat as THREE.MeshStandardMaterial;
            std.map?.dispose();
            std.emissiveMap?.dispose();
            std.roughnessMap?.dispose();
            std.bumpMap?.dispose();
            mat.dispose();
          });
        }
      });
    }

    const cfg: StudioArtworkConfig = {
      title: titleText,
      subtitle: subtitleText,
      fontFamily,
      letterColor,
      bgMaterial,
      signStyle,
      widthFt,
      heightFt,
      ledColor,
      accentHex: ledColor,
      uploadedImage,
      lightingMode,
      finish,
    };

    const built = buildStudioProductModel(productId, cfg, rt.renderer);
    rt.modelBuild = built;
    rt.currentExplode = explodeValue;
    rt.desiredExplode = explodeValue;
    built.applyExplode(explodeValue);
    rt.scene.add(built.group);

    if (!rt.isSoftwareGl) {
      rt.renderer.compile(rt.scene, rt.camera);
    }

    rt.camGoalPos.set(...activeMeta.cameraPos);
    rt.camGoalTarget.set(...activeMeta.targetPos);
    rt.camTweenActive = true;
    rt.requestRender();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [productId]);

  // Artwork & Lighting updates
  useEffect(() => {
    const rt = runtimeRef.current;
    if (!rt || !rt.modelBuild) return;

    const isNight = lightingMode === 'night';
    const bgHex = isNight ? '#0D1830' : '#F3F6FA';
    rt.scene.background = new THREE.Color(bgHex);
    rt.scene.fog = new THREE.Fog(bgHex, 10, 26);
    rt.keyLight.intensity = isNight ? 1.85 : 2.65;
    rt.hemiLight.intensity = isNight ? 0.58 : 1.08;
    rt.ledGlowLight.color.set(ledColor);
    rt.ledGlowLight.intensity = isNight ? 4.8 : 1.1;
    if (rt.rectLight) {
      rt.rectLight.intensity = isNight ? 2.8 : 1.65;
    }
    (rt.floorMesh.material as THREE.MeshStandardMaterial).color.set(
      isNight ? '#101D38' : '#DCE4F0'
    );

    rt.modelBuild.updateArtworkTexture(
      {
        title: titleText,
        subtitle: subtitleText,
        fontFamily,
        letterColor,
        bgMaterial,
        signStyle,
        widthFt,
        heightFt,
        ledColor,
        accentHex: ledColor,
        uploadedImage,
        lightingMode,
        finish,
      },
      rt.renderer
    );
    rt.requestRender();
  }, [
    titleText,
    subtitleText,
    fontFamily,
    letterColor,
    bgMaterial,
    signStyle,
    widthFt,
    heightFt,
    ledColor,
    uploadedImage,
    lightingMode,
    finish,
  ]);

  // Explode & Auto-Rotate state sync
  useEffect(() => {
    const rt = runtimeRef.current;
    if (!rt) return;
    rt.desiredExplode = explodeValue;
    rt.requestRender();
  }, [explodeValue]);

  useEffect(() => {
    const rt = runtimeRef.current;
    if (!rt) return;
    rt.controls.autoRotate = autoRotate;
    rt.requestRender();
  }, [autoRotate]);

  const handleSelectProduct = (meta: StudioProductMeta) => {
    setProductId(meta.id);
    if (!uploadedImage) {
      setTitleText(meta.defaultTitle);
      setSubtitleText(meta.defaultSubtitle);
    }
  };

  const handleCameraPreset = (preset: 'front' | 'studio' | 'detail') => {
    const rt = runtimeRef.current;
    if (!rt) return;
    rt.camGoalTarget.set(...activeMeta.targetPos);
    if (preset === 'front') {
      rt.camGoalPos.set(0, activeMeta.targetPos[1] + 0.08, activeMeta.cameraPos[2] + 0.65);
    } else if (preset === 'detail') {
      rt.camGoalPos.set(
        activeMeta.cameraPos[0] * 0.55,
        activeMeta.targetPos[1] + 0.25,
        activeMeta.cameraPos[2] * 0.62
      );
    } else {
      rt.camGoalPos.set(...activeMeta.cameraPos);
    }
    rt.camTweenActive = true;
    rt.requestRender();
  };

  const handleUploadArtwork = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        setUploadedImage(img);
        setUploadedFileName(file.name);
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleDownloadSnapshot = () => {
    const rt = runtimeRef.current;
    if (!rt) return;
    rt.renderer.render(rt.scene, rt.camera);
    const glCanvas = rt.renderer.domElement;

    const exportCanvas = document.createElement('canvas');
    const outW = glCanvas.width;
    const outH = glCanvas.height + 64;
    exportCanvas.width = outW;
    exportCanvas.height = outH;
    const ctx = exportCanvas.getContext('2d');
    if (!ctx) return;

    ctx.drawImage(glCanvas, 0, 0);
    ctx.fillStyle = '#101D38';
    ctx.fillRect(0, glCanvas.height, outW, 64);
    ctx.fillStyle = '#4388E8';
    ctx.fillRect(0, glCanvas.height, outW, 2);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 20px sans-serif';
    ctx.fillText(`PRINT X PRESS · ${activeMeta.label}`, 24, glCanvas.height + 38);
    ctx.fillStyle = '#C4CCD8';
    ctx.textAlign = 'right';
    ctx.font = 'bold 17px monospace';
    ctx.fillText(
      `${widthFt}×${heightFt} FT | ${signStyle.toUpperCase()} | Est. ₹${estimatedPrice.toLocaleString('en-IN')}`,
      outW - 24,
      glCanvas.height + 38
    );

    const link = document.createElement('a');
    link.download = `printxpress-${productId}-${widthFt}x${heightFt}ft.png`;
    link.href = exportCanvas.toDataURL('image/png');
    link.click();

    setSavedToast(lang === 'en' ? '3D Preview Downloaded (PNG)' : '3D प्रीव्यू डाउनलोड हो गया');
    window.setTimeout(() => setSavedToast(null), 2400);
  };

  const handleSavePreset = () => {
    const newPreset: SavedSignagePreset = {
      id: `${Date.now()}`,
      savedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      productId,
      titleText,
      subtitleText,
      fontFamily,
      letterColor,
      bgMaterial,
      signStyle,
      widthFt,
      heightFt,
      ledColor,
      finish,
      lightingMode,
    };
    const next = [newPreset, ...savedDesigns].slice(0, 4);
    setSavedDesigns(next);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage quota errors
    }
    setSavedToast(lang === 'en' ? 'Design Saved to Browser' : 'डिज़ाइन सुरक्षित किया गया');
    window.setTimeout(() => setSavedToast(null), 2400);
  };

  const handleLoadPreset = (preset: SavedSignagePreset) => {
    setProductId(preset.productId);
    setTitleText(preset.titleText);
    setSubtitleText(preset.subtitleText);
    setFontFamily(preset.fontFamily);
    setLetterColor(preset.letterColor);
    setBgMaterial(preset.bgMaterial);
    setSignStyle(preset.signStyle);
    setWidthFt(preset.widthFt);
    setHeightFt(preset.heightFt);
    setLedColor(preset.ledColor);
    setFinish(preset.finish);
    setLightingMode(preset.lightingMode);
    setUploadedImage(null);
    setUploadedFileName(null);
  };

  const handleDeletePreset = (id: string) => {
    const next = savedDesigns.filter((p) => p.id !== id);
    setSavedDesigns(next);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore
    }
  };

  const handleGenerateQuotation = () => {
    const matLabel = BACKING_MATERIALS.find((m) => m.id === bgMaterial)?.label || bgMaterial;
    const styleLabel = SIGN_STYLES.find((s) => s.id === signStyle)?.label || signStyle;
    const ledLabel = LED_SWATCHES.find((l) => l.hex === ledColor)?.name || ledColor;

    setQuoteDraft({
      service: activeMeta.serviceMatch,
      size: productId === 'standee' ? '6x2.5 ft' : productId === 'mug' ? '11 oz Mug' : `${widthFt}x${heightFt} ft (${areaSqFt} sq.ft)`,
      quantity: '1',
      requirement: `3D Studio Configuration — Product: ${activeMeta.label} | Headline: "${titleText}" | Style: ${styleLabel} | Backing: ${matLabel} | LED Color: ${ledLabel} | Letter Color: ${letterColor} | Finish: ${finish.toUpperCase()} | Est. Reference: ₹${estimatedPrice.toLocaleString('en-IN')}`,
      nonce: Date.now(),
    });

    if (fullViewport && onCloseModal) {
      onCloseModal();
    }
    window.setTimeout(() => {
      document.getElementById('quote-section')?.scrollIntoView({ behavior: 'smooth' });
    }, 80);
  };

  const handleOrderOnWhatsApp = () => {
    const matLabel = BACKING_MATERIALS.find((m) => m.id === bgMaterial)?.label || bgMaterial;
    const styleLabel = SIGN_STYLES.find((s) => s.id === signStyle)?.label || signStyle;
    const ledLabel = LED_SWATCHES.find((l) => l.hex === ledColor)?.name || ledColor;

    const msg =
      `*PRINT X PRESS 3D Signage Spec*\n` +
      `• Product: ${activeMeta.label}\n` +
      `• Text: "${titleText}" (${subtitleText})\n` +
      `• Dimensions: ${widthFt} × ${heightFt} ft (${areaSqFt} sq.ft)\n` +
      `• Style: ${styleLabel} · Finish: ${finish.toUpperCase()}\n` +
      `• Backing Material: ${matLabel}\n` +
      `• Letter Color: ${letterColor} · LED Glow: ${ledLabel}\n` +
      `• Estimate Reference: ₹${estimatedPrice.toLocaleString('en-IN')}\n` +
      `Please share final fabrication rate & delivery timeline in Patna.`;

    window.open(`https://wa.me/917481068602?text=${encodeURIComponent(msg)}`, '_blank');
  };

  return (
    <div
      className={`relative w-full overflow-hidden bg-[#101D38] text-white ${
        fullViewport
          ? 'h-screen w-screen flex flex-col lg:grid lg:grid-cols-12'
          : 'rounded-2xl border border-[#C4CCD8]/20 shadow-[0_24px_70px_rgba(16,29,56,0.55)] grid grid-cols-1 lg:grid-cols-12'
      }`}
    >
      {/* Left / Primary 3D WebGL Canvas Stage */}
      <div
        className={`relative ${
          fullViewport ? 'h-[52vh] lg:h-full lg:col-span-7 xl:col-span-8' : 'h-[400px] sm:h-[480px] lg:h-auto lg:min-h-[640px] lg:col-span-7'
        } bg-[#0D1830] select-none`}
      >
        <div ref={mountRef} className="w-full h-full cursor-grab active:cursor-grabbing" />

        {webglError && (
          <div className="absolute inset-0 bg-[#101D38] flex flex-col items-center justify-center p-6 text-center space-y-3 z-20">
            <AlertTriangle className="w-8 h-8 text-[#4388E8]" />
            <p className="text-sm font-semibold text-white">{webglError}</p>
            <p className="text-xs text-[#C4CCD8] max-w-md">
              Try enabling hardware acceleration or opening in Chrome/Edge to interact with the 3D configurator.
            </p>
          </div>
        )}

        {/* Top Viewport HUD Controls */}
        <div className="absolute top-3.5 left-3.5 right-3.5 flex flex-wrap items-center justify-between gap-2 pointer-events-none z-10">
          <div className="pointer-events-auto flex items-center gap-2 bg-[#152445]/92 border border-[#C4CCD8]/20 rounded-xl px-3 py-1.5 text-[11px] text-white shadow-lg">
            <Box className="w-3.5 h-3.5 text-[#4388E8] shrink-0" />
            <span className="font-semibold whitespace-nowrap">
              {lang === 'en' ? 'Drag to Rotate · Scroll to Zoom' : 'घुमाने के लिए ड्रैग करें'}
            </span>
          </div>

          <div className="pointer-events-auto flex items-center gap-1.5 flex-wrap">
            <button
              type="button"
              onClick={() => setLightingMode((m) => (m === 'night' ? 'daylight' : 'night'))}
              className={`px-3 py-1.5 rounded-xl text-[11px] font-bold flex items-center gap-1.5 border cursor-pointer transition-colors ${
                lightingMode === 'night'
                  ? 'bg-[#4388E8]/25 border-[#4388E8]/60 text-white'
                  : 'bg-[#152445]/92 border-[#C4CCD8]/25 text-white'
              }`}
            >
              {lightingMode === 'night' ? (
                <>
                  <Moon className="w-3.5 h-3.5 text-[#C4CCD8]" />
                  <span>Night LED</span>
                </>
              ) : (
                <>
                  <Sun className="w-3.5 h-3.5 text-[#4388E8]" />
                  <span>Daylight</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => setAutoRotate((r) => !r)}
              className={`px-2.5 py-1.5 rounded-xl text-[11px] font-semibold flex items-center gap-1 border cursor-pointer transition-colors ${
                autoRotate
                  ? 'bg-[#4388E8] text-white border-[#4388E8]'
                  : 'bg-[#152445]/92 border-[#C4CCD8]/25 text-[#C4CCD8] hover:text-white'
              }`}
              title="Toggle 360° Auto Orbit"
            >
              <RotateCw className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">360°</span>
            </button>

            {showExpandButton && onOpenModal && (
              <button
                type="button"
                onClick={onOpenModal}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#152445]/92 hover:bg-[#243C63] border border-[#C4CCD8]/25 text-[11px] font-bold text-[#C4CCD8] hover:text-white whitespace-nowrap cursor-pointer transition-colors"
              >
                <Maximize2 className="w-3.5 h-3.5 text-[#4388E8]" />
                <span className="hidden sm:inline">{lang === 'en' ? 'Full-Screen' : 'फुल स्क्रीन'}</span>
              </button>
            )}

            {fullViewport && onCloseModal && (
              <button
                type="button"
                onClick={onCloseModal}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#4388E8] hover:bg-[#243C63] text-white text-[11px] font-extrabold whitespace-nowrap cursor-pointer transition-colors"
              >
                <X className="w-3.5 h-3.5" />
                <span>Exit Studio</span>
              </button>
            )}
          </div>
        </div>

        {/* Toast Feedback */}
        {savedToast && (
          <div className="absolute top-14 left-1/2 -translate-x-1/2 z-20 px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold flex items-center gap-1.5 shadow-xl">
            <Check className="w-3.5 h-3.5" />
            <span>{savedToast}</span>
          </div>
        )}

        {/* Bottom Camera & Explode Overlay Bar */}
        <div className="absolute bottom-3.5 left-3.5 right-3.5 flex flex-wrap items-center justify-between gap-2 pointer-events-none z-10">
          <div className="pointer-events-auto flex items-center gap-1.5 bg-[#152445]/92 border border-[#C4CCD8]/20 rounded-xl p-1">
            <button
              type="button"
              onClick={() => handleCameraPreset('front')}
              className="px-2.5 py-1 rounded-lg hover:bg-white/10 text-[11px] font-medium text-white/90 flex items-center gap-1 cursor-pointer"
            >
              <Camera className="w-3 h-3 text-[#4388E8]" /> Front
            </button>
            <button
              type="button"
              onClick={() => handleCameraPreset('studio')}
              className="px-2.5 py-1 rounded-lg hover:bg-white/10 text-[11px] font-medium text-white/90 cursor-pointer"
            >
              3/4 Angle
            </button>
            <button
              type="button"
              onClick={() => handleCameraPreset('detail')}
              className="px-2.5 py-1 rounded-lg hover:bg-white/10 text-[11px] font-medium text-white/90 cursor-pointer"
            >
              Close-Up
            </button>
            <button
              type="button"
              onClick={() => {
                setExplodeValue(0);
                handleCameraPreset('studio');
              }}
              className="px-2 py-1 rounded-lg hover:bg-white/10 text-[11px] text-[#C4CCD8] hover:text-white cursor-pointer"
              title="Reset View"
            >
              <RotateCcw className="w-3 h-3" />
            </button>
          </div>

          <div className="pointer-events-auto flex items-center gap-2.5 bg-[#152445]/92 border border-[#C4CCD8]/20 rounded-xl px-3 py-1.5">
            <Layers className="w-3.5 h-3.5 text-[#C4CCD8] shrink-0" />
            <span className="text-[11px] font-semibold text-white/90 whitespace-nowrap">
              Explode Layers
            </span>
            <input
              type="range"
              min={0}
              max={1}
              step={0.01}
              value={explodeValue}
              onChange={(e) => setExplodeValue(parseFloat(e.target.value))}
              className="w-20 sm:w-28 accent-[#4388E8] cursor-pointer"
              aria-label="Explode 3D assembly layers"
            />
          </div>
        </div>
      </div>

      {/* Right / Studio Customizer Inspector Panel */}
      <div
        className={`lg:col-span-5 ${
          fullViewport ? 'xl:col-span-4 h-[48vh] lg:h-full' : ''
        } bg-[#152445] border-t lg:border-t-0 lg:border-l border-[#C4CCD8]/15 p-4 sm:p-5 flex flex-col justify-between gap-4 overflow-y-auto`}
      >
        <div className="space-y-4">
          {/* Live Metric Estimate Strip */}
          <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#C4CCD8]/15">
            <div>
              <div className="text-[10px] font-mono font-bold uppercase tracking-widest text-[#4388E8] flex items-center gap-1.5">
                <Sparkles className="w-3 h-3" />
                <span>{lang === 'en' ? 'Live Fabrication Estimate' : 'लाइव अनुमान'}</span>
              </div>
              <div className="text-lg font-extrabold text-white mt-0.5 truncate">
                {lang === 'en' ? activeMeta.label : activeMeta.labelHi}
              </div>
            </div>
            <div className="text-right shrink-0">
              <div className="font-mono text-xl font-black bg-gradient-to-r from-[#FFFFFF] via-[#C4CCD8] to-[#4388E8] bg-clip-text text-transparent tabular-nums">
                ₹{estimatedPrice.toLocaleString('en-IN')}
              </div>
              <div className="font-mono text-[10px] text-[#C4CCD8]/80 tabular-nums">
                {productId === 'standee'
                  ? '6 × 2.5 ft Std'
                  : productId === 'mug'
                  ? '11 oz Ceramic'
                  : `${widthFt} × ${heightFt} ft (${areaSqFt} sq.ft)`}
              </div>
            </div>
          </div>

          {/* 1. Product Type Selector */}
          <div className="space-y-1.5">
            <label className="text-[10px] font-mono font-bold uppercase tracking-widest text-[#C4CCD8]">
              {lang === 'en' ? '01 · Select Product' : '01 · प्रोडक्ट चुनें'}
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-2 gap-1.5">
              {STUDIO_PRODUCTS.map((meta) => {
                const active = productId === meta.id;
                return (
                  <button
                    key={meta.id}
                    type="button"
                    onClick={() => handleSelectProduct(meta)}
                    className={`px-2.5 py-2 rounded-xl text-[11px] font-semibold text-left transition-all cursor-pointer truncate border ${
                      active
                        ? 'bg-gradient-to-r from-[#4388E8] to-[#243C63] text-white border-[#C4CCD8]/40 font-bold shadow-[0_6px_18px_rgba(67,136,232,0.3)]'
                        : 'bg-[#101D38]/70 hover:bg-[#243C63] text-[#C4CCD8] hover:text-white border-[#C4CCD8]/15'
                    }`}
                  >
                    {lang === 'en' ? meta.label : meta.labelHi}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 2. Brand Text, Font & Custom Artwork */}
          <div className="space-y-2">
            <label className="text-[10px] font-mono font-bold uppercase tracking-widest text-[#C4CCD8]">
              {lang === 'en' ? '02 · Text, Font & Artwork' : '02 · टेक्स्ट, फॉन्ट और डिज़ाइन'}
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <input
                type="text"
                value={titleText}
                onChange={(e) => {
                  setUploadedImage(null);
                  setUploadedFileName(null);
                  setTitleText(e.target.value);
                }}
                placeholder="Shop / Brand Name..."
                className="w-full bg-[#101D38] border border-[#C4CCD8]/25 rounded-xl px-3 py-2 text-xs text-white placeholder:text-[#C4CCD8]/50 focus:outline-none focus:border-[#4388E8]"
              />
              <input
                type="text"
                value={subtitleText}
                onChange={(e) => {
                  setUploadedImage(null);
                  setUploadedFileName(null);
                  setSubtitleText(e.target.value);
                }}
                placeholder="Subtitle / Tagline..."
                className="w-full bg-[#101D38] border border-[#C4CCD8]/25 rounded-xl px-3 py-2 text-xs text-white placeholder:text-[#C4CCD8]/50 focus:outline-none focus:border-[#4388E8]"
              />
            </div>

            <div className="grid grid-cols-2 gap-2 items-center">
              <select
                value={fontFamily}
                onChange={(e) => setFontFamily(e.target.value as StudioFontFamily)}
                className="w-full bg-[#101D38] border border-[#C4CCD8]/25 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-[#4388E8] cursor-pointer"
                aria-label="Typography Font"
              >
                {FONT_OPTIONS.map((f) => (
                  <option key={f.id} value={f.id} className="bg-[#101D38]">
                    Font: {f.label}
                  </option>
                ))}
              </select>

              <div className="flex items-center gap-1.5">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleUploadArtwork}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="flex-1 py-2 px-2.5 rounded-xl bg-[#101D38] hover:bg-[#243C63] border border-[#C4CCD8]/25 text-[11px] font-semibold text-white flex items-center justify-center gap-1.5 truncate cursor-pointer"
                >
                  <Upload className="w-3.5 h-3.5 text-[#4388E8] shrink-0" />
                  <span className="truncate">{uploadedFileName || 'Upload Logo'}</span>
                </button>
                {uploadedImage && (
                  <button
                    type="button"
                    onClick={() => {
                      setUploadedImage(null);
                      setUploadedFileName(null);
                    }}
                    className="p-2 rounded-xl bg-[#101D38] border border-[#C4CCD8]/25 text-[#C4CCD8] hover:text-white cursor-pointer"
                    title="Reset Logo"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* 3. Dimensions (Width & Height Sliders) */}
          {productId !== 'mug' && productId !== 'standee' && (
            <div className="space-y-2 bg-[#101D38]/75 border border-[#C4CCD8]/15 rounded-xl p-3">
              <div className="flex items-center justify-between text-[11px]">
                <span className="font-mono font-bold uppercase tracking-wider text-[#C4CCD8]">
                  {lang === 'en' ? '03 · Board Dimensions' : '03 · बोर्ड साइज़'}
                </span>
                <span className="font-mono font-bold text-[#4388E8] tabular-nums">
                  {widthFt} ft × {heightFt} ft = {areaSqFt} sq.ft
                </span>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <div className="flex justify-between text-[10px] text-[#C4CCD8]">
                    <span>Width</span>
                    <span className="font-mono text-white tabular-nums">{widthFt} ft</span>
                  </div>
                  <input
                    type="range"
                    min={2}
                    max={20}
                    step={1}
                    value={widthFt}
                    onChange={(e) => setWidthFt(Number(e.target.value))}
                    className="w-full accent-[#4388E8] cursor-pointer"
                  />
                </div>
                <div className="space-y-1">
                  <div className="flex justify-between text-[10px] text-[#C4CCD8]">
                    <span>Height</span>
                    <span className="font-mono text-white tabular-nums">{heightFt} ft</span>
                  </div>
                  <input
                    type="range"
                    min={1}
                    max={8}
                    step={0.5}
                    value={heightFt}
                    onChange={(e) => setHeightFt(Number(e.target.value))}
                    className="w-full accent-[#C4CCD8] cursor-pointer"
                  />
                </div>
              </div>
            </div>
          )}

          {/* 4. Letter Color, LED Glow Color & Finish */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <div className="text-[10px] font-mono font-bold uppercase tracking-widest text-[#C4CCD8]">
                Letter Color
              </div>
              <div className="flex items-center gap-1.5 flex-wrap">
                {LETTER_SWATCHES.map((hex) => (
                  <button
                    key={hex}
                    type="button"
                    onClick={() => setLetterColor(hex)}
                    style={{ backgroundColor: hex }}
                    className={`w-6 h-6 rounded-lg border cursor-pointer transition-transform ${
                      letterColor === hex
                        ? 'scale-110 border-[#4388E8] ring-2 ring-[#4388E8]/60'
                        : 'border-[#C4CCD8]/35 hover:scale-105'
                    }`}
                    aria-label={`Letter color ${hex}`}
                  />
                ))}
                <input
                  type="color"
                  value={letterColor}
                  onChange={(e) => setLetterColor(e.target.value)}
                  className="w-6 h-6 rounded bg-transparent border-0 cursor-pointer"
                  title="Custom letter color"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="text-[10px] font-mono font-bold uppercase tracking-widest text-[#C4CCD8]">
                LED Illumination
              </div>
              <div className="flex items-center gap-1.5 flex-wrap">
                {LED_SWATCHES.map((swatch) => (
                  <button
                    key={swatch.hex}
                    type="button"
                    onClick={() => setLedColor(swatch.hex)}
                    style={{ backgroundColor: swatch.hex }}
                    title={swatch.name}
                    className={`w-6 h-6 rounded-lg border cursor-pointer transition-transform ${
                      ledColor === swatch.hex
                        ? 'scale-110 border-white ring-2 ring-[#4388E8]/70'
                        : 'border-[#C4CCD8]/35 hover:scale-105'
                    }`}
                    aria-label={swatch.name}
                  />
                ))}
              </div>
            </div>
          </div>

          {/* 5. Backing Material & Signage Style */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <div className="space-y-1.5">
              <div className="text-[10px] font-mono font-bold uppercase tracking-widest text-[#C4CCD8]">
                Backing Material
              </div>
              <select
                value={bgMaterial}
                onChange={(e) => setBgMaterial(e.target.value as StudioBgMaterial)}
                className="w-full bg-[#101D38] border border-[#C4CCD8]/25 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-[#4388E8] cursor-pointer"
              >
                {BACKING_MATERIALS.map((mat) => (
                  <option key={mat.id} value={mat.id} className="bg-[#101D38]">
                    {mat.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <div className="text-[10px] font-mono font-bold uppercase tracking-widest text-[#C4CCD8]">
                Signage Style &amp; Finish
              </div>
              <div className="flex items-center gap-1.5">
                <select
                  value={signStyle}
                  onChange={(e) => setSignStyle(e.target.value as StudioSignStyle)}
                  className="flex-1 bg-[#101D38] border border-[#C4CCD8]/25 rounded-xl px-2.5 py-2 text-xs text-white focus:outline-none focus:border-[#4388E8] cursor-pointer"
                >
                  {SIGN_STYLES.map((st) => (
                    <option key={st.id} value={st.id} className="bg-[#101D38]">
                      {st.label}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={() => setFinish((f) => (f === 'gloss' ? 'matte' : 'gloss'))}
                  className="px-2.5 py-2 rounded-xl bg-[#101D38] hover:bg-[#243C63] border border-[#C4CCD8]/25 text-[11px] font-bold text-[#C4CCD8] hover:text-white cursor-pointer whitespace-nowrap"
                >
                  {finish === 'gloss' ? 'Gloss' : 'Matte'}
                </button>
              </div>
            </div>
          </div>

          {/* Saved Designs Strip */}
          {savedDesigns.length > 0 && (
            <div className="space-y-1.5 pt-1">
              <div className="text-[10px] font-mono uppercase tracking-widest text-[#C4CCD8]/80">
                Saved Configurations ({savedDesigns.length})
              </div>
              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
                {savedDesigns.map((preset) => (
                  <div
                    key={preset.id}
                    className="flex items-center gap-1.5 bg-[#101D38] border border-[#C4CCD8]/20 rounded-lg px-2 py-1 text-[10px] shrink-0"
                  >
                    <button
                      type="button"
                      onClick={() => handleLoadPreset(preset)}
                      className="text-white/90 hover:text-[#4388E8] font-semibold cursor-pointer truncate max-w-[110px]"
                    >
                      {preset.titleText} ({preset.widthFt}×{preset.heightFt})
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeletePreset(preset.id)}
                      className="text-[#C4CCD8]/60 hover:text-rose-400 cursor-pointer"
                      aria-label="Delete saved preset"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Bottom Studio Actions */}
        <div className="space-y-2 pt-3 border-t border-[#C4CCD8]/15">
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={handleDownloadSnapshot}
              className="py-2.5 px-3 rounded-xl bg-[#101D38] hover:bg-[#243C63] border border-[#C4CCD8]/25 text-xs font-semibold text-white flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
            >
              <Download className="w-3.5 h-3.5 text-[#4388E8]" />
              <span>{lang === 'en' ? 'Download PNG' : 'प्रीव्यू डाउनलोड'}</span>
            </button>

            <button
              type="button"
              onClick={handleSavePreset}
              className="py-2.5 px-3 rounded-xl bg-[#101D38] hover:bg-[#243C63] border border-[#C4CCD8]/25 text-xs font-semibold text-white flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
            >
              <Bookmark className="w-3.5 h-3.5 text-[#C4CCD8]" />
              <span>{lang === 'en' ? 'Save Design' : 'सेव डिज़ाइन'}</span>
            </button>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={handleGenerateQuotation}
              className="py-2.5 px-3 rounded-xl bg-gradient-to-r from-[#4388E8] to-[#243C63] hover:brightness-110 text-white font-extrabold text-xs flex items-center justify-center gap-1.5 cursor-pointer transition-all shadow-[0_8px_24px_rgba(67,136,232,0.3)]"
            >
              <FileText className="w-3.5 h-3.5" />
              <span>{lang === 'en' ? 'Generate Quote' : 'कोटेशन लें'}</span>
            </button>

            <button
              type="button"
              onClick={handleOrderOnWhatsApp}
              className="py-2.5 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              <span>{lang === 'en' ? 'Send WhatsApp' : 'WhatsApp भेजें'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

interface ThreeDPrintStudioSectionProps {
  lang: 'en' | 'hi';
  onOpenModalStudio: () => void;
}

export const ThreeDPrintStudioSection: React.FC<ThreeDPrintStudioSectionProps> = ({
  lang,
  onOpenModalStudio,
}) => {
  return (
    <section
      id="studio-3d"
      className="py-16 sm:py-24 bg-[#101D38] text-white border-b border-[#C4CCD8]/15 relative overflow-hidden"
    >
      <SwissParallaxWatermark text="3D" speed={0.14} align="right" className="opacity-20 invert" />
      <SwissParallaxAura
        color="rgba(67, 136, 232, 0.12)"
        size={560}
        position="top-left"
        speed={0.09}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8 relative z-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-2.5 max-w-2xl">
            <div className="flex items-center gap-3">
              <span className="text-xs font-mono font-bold text-[#4388E8] uppercase tracking-widest">
                {lang === 'en'
                  ? '01 · Interactive 3D Signage Configurator'
                  : '01 · इंटरैक्टिव 3D साइनेज कॉन्फ़िगुरेटर'}
              </span>
              <SwissParallaxElement speed={-0.06} className="hidden sm:inline-block">
                <span className="font-mono text-[10px] tracking-wider text-[#C4CCD8]/70">
                  · REAL-TIME WEBGL STUDIO
                </span>
              </SwissParallaxElement>
            </div>
            <h2 className="text-3xl sm:text-4xl lg:text-[42px] font-extrabold tracking-tight text-balance">
              <span className="text-white">
                {lang === 'en'
                  ? 'Design Your Custom 3D Signage Before Fabrication'
                  : 'बनने से पहले अपनी 3D साइनेज लाइव डिज़ाइन करें'}
              </span>
            </h2>
            <p className="text-sm sm:text-base text-[#C4CCD8]">
              {lang === 'en'
                ? 'Customize lettering, ACP/titanium backing, exact board dimensions, LED glow colors, and inspect Day vs. Night illumination in 360° 3D.'
                : 'अक्षर, मटेरियल, बोर्ड का साइज और LED लाइट रंग बदलकर दिन व रात की रोशनी में 360° 3D प्रीव्यू देखें।'}
            </p>
          </div>
        </div>

        <ThreeDPrintStudioViewport
          lang={lang}
          showExpandButton
          onOpenModal={onOpenModalStudio}
        />
      </div>
    </section>
  );
};

interface ThreeDPrintStudioModalProps {
  isOpen: boolean;
  onClose: () => void;
  lang: 'en' | 'hi';
}

export const ThreeDPrintStudioModal: React.FC<ThreeDPrintStudioModalProps> = ({
  isOpen,
  onClose,
  lang,
}) => {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-[#101D38] text-white"
      role="dialog"
      aria-modal="true"
    >
      <ThreeDPrintStudioViewport
        lang={lang}
        fullViewport
        onCloseModal={onClose}
      />
    </div>
  );
};
