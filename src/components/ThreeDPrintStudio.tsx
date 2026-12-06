import React, { useEffect, useRef, useState } from 'react';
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
  ChevronDown,
  ChevronUp,
  Camera,
  Maximize2,
  AlertTriangle,
} from 'lucide-react';
import {
  buildStudioProductModel,
  createRadialShadowTexture,
  StudioArtworkConfig,
  StudioFinish,
  StudioLightingMode,
  StudioModelBuildResult,
  StudioProductId,
} from '../utils/threeStudioModels';

interface StudioProductMeta {
  id: StudioProductId;
  label: string;
  labelHi: string;
  defaultTitle: string;
  defaultSubtitle: string;
  accentHex: string;
  cameraPos: [number, number, number];
  targetPos: [number, number, number];
}

const STUDIO_PRODUCTS: StudioProductMeta[] = [
  {
    id: 'glow-sign',
    label: '3D Glow Sign',
    labelHi: '3D ग्लो साइन बोर्ड',
    defaultTitle: 'PRINT X PRESS',
    defaultSubtitle: '3D Acrylic LED Storefront Signage',
    accentHex: '#e11d48',
    cameraPos: [3.2, 1.8, 3.8],
    targetPos: [0, 1.05, 0],
  },
  {
    id: 'standee',
    label: 'Roll-Up Standee',
    labelHi: 'रोल-अप स्टैंडी',
    defaultTitle: 'GRAND OPENING',
    defaultSubtitle: 'Portable Aluminum Exhibition Stand',
    accentHex: '#1d4ed8',
    cameraPos: [2.2, 1.65, 3.1],
    targetPos: [0, 1.2, 0],
  },
  {
    id: 'mug',
    label: 'Sublimation Mug',
    labelHi: 'फोटो प्रिंट मग',
    defaultTitle: 'MORNING BRAND',
    defaultSubtitle: 'HD Glossy Ceramic Gift Mug',
    accentHex: '#e11d48',
    cameraPos: [2.1, 1.45, 2.35],
    targetPos: [0, 0.78, 0],
  },
  {
    id: 'hoarding',
    label: 'Flex Hoarding',
    labelHi: 'स्टील ट्रस होर्डिंग',
    defaultTitle: 'PATNA MEGA SALE',
    defaultSubtitle: '340 GSM Star Flex · MS Truss Frame',
    accentHex: '#059669',
    cameraPos: [3.7, 2.1, 4.4],
    targetPos: [0, 1.38, 0],
  },
];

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

interface ThreeDPrintStudioViewportProps {
  lang: 'en' | 'hi';
  compactHeightClass?: string;
  onOpenModal?: () => void;
  showExpandButton?: boolean;
  fullViewport?: boolean;
  onCloseModal?: () => void;
}

export const ThreeDPrintStudioViewport: React.FC<ThreeDPrintStudioViewportProps> = ({
  lang,
  compactHeightClass = 'h-[420px] sm:h-[520px] lg:h-[560px]',
  onOpenModal,
  showExpandButton = false,
  fullViewport = false,
  onCloseModal,
}) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [productId, setProductId] = useState<StudioProductId>('glow-sign');
  const [titleText, setTitleText] = useState<string>('PRINT X PRESS');
  const [subtitleText, setSubtitleText] = useState<string>('3D Acrylic LED Storefront Signage');
  const [accentHex, setAccentHex] = useState<string>('#e11d48');
  const [finish, setFinish] = useState<StudioFinish>('gloss');
  const [lightingMode, setLightingMode] = useState<StudioLightingMode>('daylight');
  const [explodeValue, setExplodeValue] = useState<number>(0);
  const [uploadedImage, setUploadedImage] = useState<HTMLImageElement | null>(null);
  const [uploadedFileName, setUploadedFileName] = useState<string | null>(null);
  const [controlsVisible, setControlsVisible] = useState<boolean>(true);
  const [webglError, setWebglError] = useState<string | null>(null);

  const runtimeRef = useRef<{
    renderer: THREE.WebGLRenderer;
    scene: THREE.Scene;
    camera: THREE.PerspectiveCamera;
    controls: OrbitControls;
    keyLight: THREE.DirectionalLight;
    hemiLight: THREE.HemisphereLight;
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

  // Hotkey 'H' to toggle HUD dock
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return;
      if (e.key === 'h' || e.key === 'H') {
        setControlsVisible((v) => !v);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  // Main Three.js engine mount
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
    const initW = Math.max(320, rect.width || container.clientWidth || 800);
    const initH = Math.max(280, rect.height || container.clientHeight || 500);

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2.5));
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
    scene.background = new THREE.Color('#ECEEF2');
    scene.fog = new THREE.Fog('#ECEEF2', 10, 26);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTex = pmrem.fromScene(roomEnv, 0.04).texture;
    scene.environment = envTex;
    roomEnv.dispose();

    const camera = new THREE.PerspectiveCamera(42, initW / initH, 0.1, 60);
    camera.position.set(3.2, 1.8, 3.8);

    const controls = new OrbitControls(camera, canvasEl);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.07;
    controls.minDistance = 1.6;
    controls.maxDistance = 10.5;
    controls.maxPolarAngle = Math.PI * 0.49;
    controls.target.set(0, 1.05, 0);
    controls.update();

    const hemiLight = new THREE.HemisphereLight('#f8fafc', '#cbd5e1', 1.05);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight('#fff8ed', 2.65);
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

    let rectLight: THREE.RectAreaLight | null = null;
    if (!isSoftwareGl) {
      RectAreaLightUniformsLib.init();
      rectLight = new THREE.RectAreaLight('#ffffff', 1.7, 4.5, 2.2);
      rectLight.position.set(-3.4, 2.8, 2.6);
      rectLight.lookAt(0, 1.1, 0);
      scene.add(rectLight);
    }

    const floorMat = new THREE.MeshStandardMaterial({
      color: '#E5E7EB',
      roughness: 0.92,
      metalness: 0.05,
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
      opacity: 0.55,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    });
    const contactPlane = new THREE.Mesh(new THREE.PlaneGeometry(4.8, 3.6), contactMat);
    contactPlane.rotation.x = -Math.PI / 2;
    contactPlane.position.y = 0.02;
    scene.add(contactPlane);

    const ringGeom = new THREE.RingGeometry(2.35, 2.38, 72);
    const ringMat = new THREE.MeshBasicMaterial({
      color: '#9ca3af',
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.55,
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
      if (dampingChanged && !isSoftwareGl) {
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

    const resizeObserver = new ResizeObserver((entries) => {
      if (disposed) return;
      for (const entry of entries) {
        const w = Math.max(200, Math.round(entry.contentRect.width));
        const h = Math.max(200, Math.round(entry.contentRect.height));
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
        requestRender();
      }
    });
    resizeObserver.observe(container);

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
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
      accentHex,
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

    const meta = STUDIO_PRODUCTS.find((p) => p.id === productId) || STUDIO_PRODUCTS[0];
    rt.camGoalPos.set(...meta.cameraPos);
    rt.camGoalTarget.set(...meta.targetPos);
    rt.camTweenActive = true;
    rt.requestRender();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [productId]);

  useEffect(() => {
    const rt = runtimeRef.current;
    if (!rt || !rt.modelBuild) return;

    const isNight = lightingMode === 'night';
    const bgHex = isNight ? '#0f172a' : '#ECEEF2';
    rt.scene.background = new THREE.Color(bgHex);
    rt.scene.fog = new THREE.Fog(bgHex, 10, 26);
    rt.keyLight.intensity = isNight ? 1.85 : 2.65;
    rt.hemiLight.intensity = isNight ? 0.55 : 1.05;
    if (rt.rectLight) {
      rt.rectLight.intensity = isNight ? 3.2 : 1.7;
    }
    (rt.floorMesh.material as THREE.MeshStandardMaterial).color.set(
      isNight ? '#162033' : '#E5E7EB'
    );

    rt.modelBuild.updateArtworkTexture(
      {
        title: titleText,
        subtitle: subtitleText,
        accentHex,
        uploadedImage,
        lightingMode,
        finish,
      },
      rt.renderer
    );
    rt.requestRender();
  }, [titleText, subtitleText, accentHex, uploadedImage, lightingMode, finish]);

  useEffect(() => {
    const rt = runtimeRef.current;
    if (!rt) return;
    rt.desiredExplode = explodeValue;
    rt.requestRender();
  }, [explodeValue]);

  const handleSelectProduct = (meta: StudioProductMeta) => {
    setProductId(meta.id);
    setAccentHex(meta.accentHex);
    if (!uploadedImage) {
      setTitleText(meta.defaultTitle);
      setSubtitleText(meta.defaultSubtitle);
    }
  };

  const handleCameraPreset = (preset: 'front' | 'studio' | 'detail') => {
    const rt = runtimeRef.current;
    if (!rt) return;
    const meta = STUDIO_PRODUCTS.find((p) => p.id === productId) || STUDIO_PRODUCTS[0];
    rt.camGoalTarget.set(...meta.targetPos);
    if (preset === 'front') {
      rt.camGoalPos.set(0, meta.targetPos[1] + 0.12, meta.cameraPos[2] + 0.7);
    } else if (preset === 'detail') {
      rt.camGoalPos.set(
        meta.cameraPos[0] * 0.52,
        meta.targetPos[1] + 0.35,
        meta.cameraPos[2] * 0.58
      );
    } else {
      rt.camGoalPos.set(...meta.cameraPos);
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

  const handleOrderOnWhatsApp = () => {
    const activeMeta = STUDIO_PRODUCTS.find((p) => p.id === productId) || STUDIO_PRODUCTS[0];
    const msg = `Hi PRINT X PRESS! I configured a 3D preview for *${activeMeta.label}* (${finish.toUpperCase()} finish, Headline: "${titleText}"). Please share production rate & timeline in Patna.`;
    window.open(`https://wa.me/917481068602?text=${encodeURIComponent(msg)}`, '_blank');
  };

  return (
    <div
      className={`relative w-full overflow-hidden select-none bg-[#ECEEF2] ${
        fullViewport ? 'h-screen w-screen' : `${compactHeightClass} rounded-2xl border border-neutral-200`
      }`}
    >
      {/* Isolated WebGL canvas mount */}
      <div ref={mountRef} className="w-full h-full cursor-grab active:cursor-grabbing" />

      {/* Graceful WebGL fallback overlay */}
      {webglError && (
        <div className="absolute inset-0 bg-[#FAFAF9] flex flex-col items-center justify-center p-6 text-center space-y-3 z-20">
          <AlertTriangle className="w-8 h-8 text-rose-600" />
          <p className="text-sm font-semibold text-neutral-900">{webglError}</p>
          <p className="text-xs text-neutral-600 max-w-md">
            Try enabling hardware acceleration or opening in Chrome/Edge to interact with the 3D showcase.
          </p>
        </div>
      )}

      {/* Minimal Top Bar Overlay (pointer-events-none wrapper, solid rgba surfaces — zero backdrop-filter over WebGL) */}
      <div className="absolute top-4 left-4 right-4 flex items-center justify-between gap-3 pointer-events-none z-10">
        <div className="pointer-events-auto flex items-center gap-2 bg-[rgba(255,255,255,0.94)] border border-neutral-200 rounded-lg px-3 py-1.5 text-[11px] text-neutral-800 shadow-sm">
          <Box className="w-3.5 h-3.5 text-rose-600 shrink-0" />
          <span className="font-semibold whitespace-nowrap">
            {fullViewport
              ? 'PRINT X PRESS · 3D Inspection Studio'
              : lang === 'en'
              ? 'Drag to Rotate · Scroll to Zoom'
              : 'घुमाने के लिए ड्रैग करें'}
          </span>
        </div>

        <div className="pointer-events-auto flex items-center gap-2">
          {showExpandButton && onOpenModal && (
            <button
              type="button"
              onClick={onOpenModal}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[rgba(255,255,255,0.94)] hover:bg-white border border-neutral-200 text-[11px] font-bold text-rose-600 whitespace-nowrap cursor-pointer shadow-sm transition-colors"
            >
              <Maximize2 className="w-3.5 h-3.5" />
              <span>{lang === 'en' ? 'Full-Screen 3D' : 'फुल स्टूडियो'}</span>
            </button>
          )}
          {fullViewport && onCloseModal && (
            <button
              type="button"
              onClick={onCloseModal}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-neutral-900 hover:bg-rose-600 text-white text-[11px] font-bold whitespace-nowrap cursor-pointer shadow-sm transition-colors"
              aria-label="Close Full-Screen 3D Studio"
            >
              <X className="w-3.5 h-3.5" />
              <span>Exit Studio</span>
            </button>
          )}
        </div>
      </div>

      {/* Collapsible Centered Bottom Control Dock */}
      <div
        style={{ maxWidth: 'min(940px, 94vw)' }}
        className={`fixed-dock absolute bottom-4 left-1/2 -translate-x-1/2 w-full z-10 transition-transform duration-200 ease-out ${
          controlsVisible ? 'translate-y-0' : 'translate-y-[calc(100%-34px)]'
        }`}
      >
        {/* Collapse / Expand Handle attached to top center */}
        <div className="flex justify-center mb-1.5">
          <button
            type="button"
            onClick={() => setControlsVisible((v) => !v)}
            className="flex items-center gap-1.5 px-3.5 py-1 rounded-lg bg-[rgba(255,255,255,0.96)] hover:bg-white border border-neutral-200 text-[11px] font-semibold text-neutral-800 shadow-sm cursor-pointer whitespace-nowrap"
            title="Toggle studio controls (Shortcut: H)"
          >
            {controlsVisible ? (
              <>
                <ChevronDown className="w-3.5 h-3.5 text-neutral-600" />
                <span>Hide Controls</span>
              </>
            ) : (
              <>
                <ChevronUp className="w-3.5 h-3.5 text-rose-600" />
                <span>Show Controls</span>
              </>
            )}
          </button>
        </div>

        {/* Dock Body */}
        <div className="bg-[rgba(255,255,255,0.95)] border border-neutral-200 rounded-xl p-3 sm:p-3.5 space-y-2.5 shadow-lg">
          {/* Row 1: Model Selector + Camera Presets + Lighting / Finish */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
              {STUDIO_PRODUCTS.map((meta) => (
                <button
                  key={meta.id}
                  type="button"
                  onClick={() => handleSelectProduct(meta)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                    productId === meta.id
                      ? 'bg-neutral-900 text-white'
                      : 'bg-[#FAFAF9] text-neutral-700 hover:text-neutral-950 border border-neutral-200'
                  }`}
                >
                  {lang === 'en' ? meta.label : meta.labelHi}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-1.5 flex-wrap">
              <button
                type="button"
                onClick={() => handleCameraPreset('front')}
                className="px-2.5 py-1 rounded-lg bg-[#FAFAF9] border border-neutral-200 text-[11px] font-medium text-neutral-700 hover:text-neutral-950 flex items-center gap-1 whitespace-nowrap cursor-pointer"
              >
                <Camera className="w-3 h-3" /> Front
              </button>
              <button
                type="button"
                onClick={() => handleCameraPreset('studio')}
                className="px-2.5 py-1 rounded-lg bg-[#FAFAF9] border border-neutral-200 text-[11px] font-medium text-neutral-700 hover:text-neutral-950 whitespace-nowrap cursor-pointer"
              >
                3/4 Angle
              </button>
              <button
                type="button"
                onClick={() => handleCameraPreset('detail')}
                className="px-2.5 py-1 rounded-lg bg-[#FAFAF9] border border-neutral-200 text-[11px] font-medium text-neutral-700 hover:text-neutral-950 whitespace-nowrap cursor-pointer"
              >
                Close-Up
              </button>

              <button
                type="button"
                onClick={() => setLightingMode((m) => (m === 'night' ? 'daylight' : 'night'))}
                className="px-2.5 py-1 rounded-lg bg-[#FAFAF9] border border-neutral-200 text-[11px] font-semibold text-rose-600 hover:text-rose-700 flex items-center gap-1 whitespace-nowrap cursor-pointer"
              >
                {lightingMode === 'night' ? (
                  <>
                    <Moon className="w-3 h-3" /> Night LED
                  </>
                ) : (
                  <>
                    <Sun className="w-3 h-3" /> Daylight
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => setFinish((f) => (f === 'gloss' ? 'matte' : 'gloss'))}
                className="px-2.5 py-1 rounded-lg bg-[#FAFAF9] border border-neutral-200 text-[11px] font-semibold text-blue-700 hover:text-blue-900 whitespace-nowrap cursor-pointer"
              >
                {finish === 'gloss' ? 'Gloss' : 'Matte'}
              </button>
            </div>
          </div>

          {/* Row 2: Text Inputs, Upload Art, Explode Slider & Order CTA */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-2 items-center">
            <div className="md:col-span-3">
              <input
                type="text"
                value={titleText}
                onChange={(e) => {
                  setUploadedImage(null);
                  setUploadedFileName(null);
                  setTitleText(e.target.value);
                }}
                placeholder="Shop Name / Title..."
                className="w-full bg-[#FAFAF9] border border-neutral-200 rounded-lg px-3 py-1.5 text-xs text-neutral-900 focus:outline-none focus:border-rose-600"
              />
            </div>

            <div className="md:col-span-3">
              <input
                type="text"
                value={subtitleText}
                onChange={(e) => {
                  setUploadedImage(null);
                  setUploadedFileName(null);
                  setSubtitleText(e.target.value);
                }}
                placeholder="Tagline / Subtitle..."
                className="w-full bg-[#FAFAF9] border border-neutral-200 rounded-lg px-3 py-1.5 text-xs text-neutral-900 focus:outline-none focus:border-rose-600"
              />
            </div>

            <div className="md:col-span-2 flex items-center gap-1.5">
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
                className="w-full py-1.5 px-2.5 rounded-lg bg-[#FAFAF9] hover:bg-neutral-100 border border-neutral-200 text-xs font-semibold text-neutral-800 flex items-center justify-center gap-1.5 truncate cursor-pointer"
                title="Upload your own banner or logo image"
              >
                <Upload className="w-3.5 h-3.5 text-blue-700 shrink-0" />
                <span className="truncate">{uploadedFileName ? uploadedFileName : 'Upload Art'}</span>
              </button>
              {uploadedImage && (
                <button
                  type="button"
                  onClick={() => {
                    setUploadedImage(null);
                    setUploadedFileName(null);
                  }}
                  className="p-1.5 rounded-lg bg-[#FAFAF9] border border-neutral-200 text-neutral-500 hover:text-neutral-950 cursor-pointer"
                  title="Clear uploaded artwork"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <div className="md:col-span-2 flex items-center gap-2 bg-[#FAFAF9] border border-neutral-200 rounded-lg px-2.5 py-1.5">
              <Layers className="w-3.5 h-3.5 text-rose-600 shrink-0" />
              <span className="text-[10px] font-semibold text-neutral-700 whitespace-nowrap">
                Explode
              </span>
              <input
                type="range"
                min={0}
                max={1}
                step={0.01}
                value={explodeValue}
                onChange={(e) => setExplodeValue(parseFloat(e.target.value))}
                className="w-full accent-rose-600 cursor-pointer"
                aria-label="Explode 3D assembly layers"
              />
            </div>

            <div className="md:col-span-2">
              <button
                type="button"
                onClick={handleOrderOnWhatsApp}
                className="w-full py-1.5 px-3 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer transition-colors"
              >
                <MessageCircle className="w-3.5 h-3.5 shrink-0" />
                <span>{lang === 'en' ? 'Order 3D Spec' : 'व्हाट्सएप ऑर्डर'}</span>
              </button>
            </div>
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
    <section id="studio-3d" className="py-16 sm:py-24 bg-white border-b border-[#0B0F19]/8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-2.5 max-w-2xl">
            <div className="text-xs font-mono font-bold text-[#7C3AED] uppercase tracking-widest">
              {lang === 'en'
                ? '03. Interactive 3D Product Studio'
                : '03. इंटरैक्टिव 3D प्रोडक्ट स्टूडियो'}
            </div>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-[#0B0F19] tracking-tight text-balance">
              {lang === 'en'
                ? 'Inspect 3D Glow Signs, Standees & Merch Before Printing'
                : 'प्रिंट से पहले 3D में अपना बोर्ड, स्टैंडी और मग देखें'}
            </h2>
            <p className="text-sm sm:text-base text-[#474D66]">
              {lang === 'en'
                ? 'Type your shop name or upload custom artwork, toggle Daylight or Night LED illumination, and inspect internal aluminum & acrylic layers in 3D.'
                : 'अपनी दुकान का नाम लिखें या फोटो अपलोड करें और डेलाइट व नाइट LED लाइट में लाइव 3D प्रीव्यू देखें।'}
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
      className="fixed inset-0 z-50 bg-[#ECEEF2] text-neutral-900"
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
