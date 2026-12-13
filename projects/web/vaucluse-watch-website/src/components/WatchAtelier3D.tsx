import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RectAreaLightUniformsLib } from 'three/addons/lights/RectAreaLightUniformsLib.js';
import {
  ChevronDown,
  ChevronUp,
  Crosshair,
  Layers,
  MapPin,
  Moon,
  Pause,
  Play,
  RefreshCw,
  RotateCcw,
  SlidersHorizontal,
  Sun,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import {
  BRACELET_MATERIALS,
  BRACELET_STYLES,
  BraceletMaterialId,
  BraceletStyleId,
  getDefaultBraceletForFinish,
  WATCHES,
  WATCH_FINISHES,
  WatchFinishId,
  WatchModel,
} from '../data/watches';
import { buildWatchModel, WatchPartId, WatchRig } from '../three/watchBuilder';
import { createContactShadowTexture } from '../three/watchTextures';

export type CameraPresetId = 'showcase' | 'dial' | 'macro' | 'calibre' | 'caseback';
export type EnvThemeId = 'studio' | 'boutique' | 'twilight';

interface WatchAtelier3DProps {
  activeWatch: WatchModel;
  activeFinishId: WatchFinishId;
  braceletStyle?: BraceletStyleId;
  braceletMaterial?: BraceletMaterialId;
  onSelectWatch?: (watch: WatchModel) => void;
  onSelectFinish?: (id: WatchFinishId) => void;
  onSelectBraceletStyle?: (id: BraceletStyleId) => void;
  onSelectBraceletMaterial?: (id: BraceletMaterialId) => void;
  compact?: boolean;
  showModelSelector?: boolean;
}

interface CameraPreset {
  id: CameraPresetId;
  label: string;
  position: [number, number, number];
  target: [number, number, number];
}

interface EnvPresetConfig {
  id: EnvThemeId;
  label: string;
  bgHex: number;
  envBgHex: number;
  topStripColor: [number, number, number];
  sideStripColor: [number, number, number];
  envIntensity: number;
  hemiSkyHex: number;
  hemiGroundHex: number;
  hemiIntensity: number;
  keyHex: number;
  keyIntensity: number;
  rimHex: number;
  rimIntensity: number;
  softTopHex: number;
  softTopIntensity: number;
  softSideHex: number;
  softSideIntensity: number;
}

interface WatchPartInfo {
  id: WatchPartId;
  num: string;
  shortLabel: string;
  title: string;
  subtitle: string;
  detail: string;
  preset: CameraPresetId;
}

const CAMERA_PRESETS: CameraPreset[] = [
  { id: 'showcase', label: '3/4 Showcase', position: [4.7, 5.9, 7.0], target: [0, 0.16, 0] },
  { id: 'dial', label: 'Dial Front', position: [0, 7.4, 2.35], target: [0, 0.16, 0] },
  { id: 'macro', label: 'Complication Macro', position: [0.75, 2.95, 2.7], target: [0, 0.18, 0.68] },
  { id: 'calibre', label: 'Profile', position: [7.2, 1.8, 2.5], target: [0, 0.16, 0] },
  { id: 'caseback', label: 'Caseback Rotor', position: [2.2, -5.2, 4.6], target: [0, 0.05, 0] },
];

const ENV_THEMES: Record<EnvThemeId, EnvPresetConfig> = {
  studio: {
    id: 'studio',
    label: 'Atelier',
    bgHex: 0x0b0e14,
    envBgHex: 0x05070a,
    topStripColor: [3.4, 3.2, 2.95],
    sideStripColor: [2.0, 2.4, 3.1],
    envIntensity: 0.72,
    hemiSkyHex: 0xdce6f5,
    hemiGroundHex: 0x1a1510,
    hemiIntensity: 0.42,
    keyHex: 0xfff1dc,
    keyIntensity: 2.35,
    rimHex: 0xa8c7fa,
    rimIntensity: 1.55,
    softTopHex: 0xfff6e8,
    softTopIntensity: 2.8,
    softSideHex: 0xd2e2fc,
    softSideIntensity: 1.8,
  },
  boutique: {
    id: 'boutique',
    label: 'Sunlit Salon',
    bgHex: 0x1b2029,
    envBgHex: 0x26211c,
    topStripColor: [4.6, 4.15, 3.55],
    sideStripColor: [3.2, 2.95, 2.55],
    envIntensity: 1.06,
    hemiSkyHex: 0xfff6e8,
    hemiGroundHex: 0x453828,
    hemiIntensity: 0.74,
    keyHex: 0xfff4de,
    keyIntensity: 2.85,
    rimHex: 0xffe4b8,
    rimIntensity: 1.35,
    softTopHex: 0xfff7e6,
    softTopIntensity: 3.6,
    softSideHex: 0xf7e7cf,
    softSideIntensity: 2.3,
  },
  twilight: {
    id: 'twilight',
    label: 'Geneva Dusk',
    bgHex: 0x080f1d,
    envBgHex: 0x060d1c,
    topStripColor: [2.4, 2.9, 4.1],
    sideStripColor: [3.3, 2.5, 1.85],
    envIntensity: 0.88,
    hemiSkyHex: 0x9ec5ff,
    hemiGroundHex: 0x151b2b,
    hemiIntensity: 0.54,
    keyHex: 0xe6efff,
    keyIntensity: 2.1,
    rimHex: 0xffd599,
    rimIntensity: 1.95,
    softTopHex: 0xd8e8ff,
    softTopIntensity: 2.6,
    softSideHex: 0xffe0b2,
    softSideIntensity: 2.0,
  },
};

const WATCH_PART_IDS: WatchPartId[] = [
  'crystal',
  'bezel',
  'hands',
  'dial',
  'tourbillon',
  'gears',
  'rotor',
  'crown',
];

const WATCH_PARTS_INFO: Record<WatchPartId, WatchPartInfo> = {
  crystal: {
    id: 'crystal',
    num: '01',
    shortLabel: 'Sapphire',
    title: 'Box-Domed Sapphire Crystal',
    subtitle: 'Corundum · 9 Mohs · Dual Anti-Reflective',
    detail:
      'CNC-ground synthetic sapphire crystal (2,000 Vickers hardness) with inner anti-reflective vapor coating for zero-glare dial depth.',
    preset: 'showcase',
  },
  bezel: {
    id: 'bezel',
    num: '02',
    shortLabel: 'Bezel',
    title: 'Anglage & Ceramic Bezel Ring',
    subtitle: '45° Mirror Chamfer / Engraved Ceramic',
    detail:
      'Precision-turned bezel featuring hand-beveled mirror flanks or unidirectional ceramic dive/GMT ring with a Super-LumiNova zero pip.',
    preset: 'dial',
  },
  hands: {
    id: 'hands',
    num: '03',
    shortLabel: 'Hands',
    title: 'Faceted Dauphine Hand Stack',
    subtitle: 'Diamond-Cut Ridge · Super-LumiNova Inlay',
    detail:
      'True three-dimensional pitched facets with opposing brushed and mirror surfaces plus hand-filled Swiss Super-LumiNova spine channels.',
    preset: 'dial',
  },
  dial: {
    id: 'dial',
    num: '04',
    shortLabel: 'Dial & Indices',
    title: 'Sunray Fumé Dial & Applied Batons',
    subtitle: 'Lacquered Finish · Diamond-Cut Markers',
    detail:
      'Multi-coat lacquered brass dial with radial vignette gradient, sloped minute chapter ring, and hand-applied luminous hour batons.',
    preset: 'dial',
  },
  tourbillon: {
    id: 'tourbillon',
    num: '05',
    shortLabel: 'Tourbillon',
    title: 'Flying Tourbillon & Free-Sprung Balance',
    subtitle: 'Variable-Inertia Wheel · Breguet Overcoil',
    detail:
      'Upper-bridge-less titanium carriage completing one slow rotation to average out gravitational rate errors on the balance & hairspring.',
    preset: 'macro',
  },
  gears: {
    id: 'gears',
    num: '06',
    shortLabel: 'Calibre Train',
    title: 'Going Train & Côtes de Genève Bridge',
    subtitle: 'Bespoke Gilt Wheels · Ruby Jewel Bearings',
    detail:
      'Four meshing high-torque spoked wheels seated on synthetic ruby bearings beneath rhodium-plated bridges with Geneva ribbing.',
    preset: 'macro',
  },
  rotor: {
    id: 'rotor',
    num: '07',
    shortLabel: '22k Rotor',
    title: '22k Gold Oscillating Weight',
    subtitle: 'Bi-Directional Ceramic Ball Bearing',
    detail:
      'High-density 22-karat gold winding mass engineered to harness subtle wrist kinetics and wind the twin mainspring barrel.',
    preset: 'caseback',
  },
  crown: {
    id: 'crown',
    num: '08',
    shortLabel: 'Crown',
    title: '24-Flute Screw-Down Crown',
    subtitle: 'Twin Viton Gaskets · CNC Fluting',
    detail:
      'Machined 24-flute grip with triple-seal gasket tube locking directly against the monobloc case middle for water resistance.',
    preset: 'calibre',
  },
};

const _camPosTarget = new THREE.Vector3();
const _camLookTarget = new THREE.Vector3();
const _zoomDir = new THREE.Vector3();
const _pinWorldPos = new THREE.Vector3();
const _pinNdc = new THREE.Vector3();
const _bgTargetColor = new THREE.Color();
const _hemiSkyTarget = new THREE.Color();
const _hemiGroundTarget = new THREE.Color();
const _keyTargetColor = new THREE.Color();
const _rimTargetColor = new THREE.Color();
const _lumeBgColor = new THREE.Color(0x030508);
const _lumeKeyColor = new THREE.Color(0x283850);
const _lumeRimColor = new THREE.Color(0x3b667a);

export const WatchAtelier3D: React.FC<WatchAtelier3DProps> = ({
  activeWatch,
  activeFinishId,
  braceletStyle,
  braceletMaterial,
  onSelectWatch,
  onSelectFinish,
  onSelectBraceletStyle,
  onSelectBraceletMaterial,
  compact = false,
  showModelSelector = true,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const rigRef = useRef<WatchRig | null>(null);

  const defaultBracelet = getDefaultBraceletForFinish(activeFinishId);
  const [localBraceletStyle, setLocalBraceletStyle] = useState<BraceletStyleId>(
    braceletStyle ?? defaultBracelet.style
  );
  const [localBraceletMaterial, setLocalBraceletMaterial] = useState<BraceletMaterialId>(
    braceletMaterial ?? defaultBracelet.material
  );

  const effectiveBraceletStyle = braceletStyle ?? localBraceletStyle;
  const effectiveBraceletMaterial = braceletMaterial ?? localBraceletMaterial;

  const [explodeAmount, setExplodeAmount] = useState(0);
  const [autoAssemble, setAutoAssemble] = useState(true);
  const [lumeMode, setLumeMode] = useState(false);
  const [envTheme, setEnvTheme] = useState<EnvThemeId>('studio');
  const [showPins, setShowPins] = useState(true);
  const [selectedPartId, setSelectedPartId] = useState<WatchPartId | null>(null);
  const [braceletDrawerOpen, setBraceletDrawerOpen] = useState(false);
  const [speedMultiplier, setSpeedMultiplier] = useState<0 | 1 | 4>(1);
  const [turntableSpin, setTurntableSpin] = useState(true);
  const [activePreset, setActivePreset] = useState<CameraPresetId>('showcase');
  const [dockCollapsed, setDockCollapsed] = useState(true);
  const [webglError, setWebglError] = useState(false);

  const explodeTargetRef = useRef(0);
  const autoAssembleRef = useRef(true);
  const lumeModeRef = useRef(false);
  const envThemeRef = useRef<EnvThemeId>('studio');
  const showPinsRef = useRef(true);
  const sliderInputRef = useRef<HTMLInputElement | null>(null);
  const percentLabelRef = useRef<HTMLSpanElement | null>(null);
  const pinElsRef = useRef<Record<WatchPartId, HTMLButtonElement | null>>({
    crystal: null,
    bezel: null,
    hands: null,
    dial: null,
    tourbillon: null,
    gears: null,
    rotor: null,
    crown: null,
  });
  const speedRef = useRef<0 | 1 | 4>(1);
  const turntableRef = useRef(true);
  const switchSpinPulseRef = useRef(0);
  const activeComplicationRef = useRef(activeWatch.complication);
  const camDistRef = useRef(10.3);
  const desiredZoomDistRef = useRef<number | null>(null);
  const heldZoomDirRef = useRef<-1 | 0 | 1>(0);
  const zoomDownAtRef = useRef(0);

  const cameraTransitionRef = useRef<{
    active: boolean;
    preset: CameraPreset;
  }>({
    active: false,
    preset: CAMERA_PRESETS[0],
  });

  useEffect(() => {
    explodeTargetRef.current = explodeAmount;
  }, [explodeAmount]);

  useEffect(() => {
    autoAssembleRef.current = autoAssemble;
  }, [autoAssemble]);

  useEffect(() => {
    lumeModeRef.current = lumeMode;
  }, [lumeMode]);

  useEffect(() => {
    envThemeRef.current = envTheme;
  }, [envTheme]);

  useEffect(() => {
    showPinsRef.current = showPins;
  }, [showPins]);

  useEffect(() => {
    speedRef.current = speedMultiplier;
  }, [speedMultiplier]);

  useEffect(() => {
    turntableRef.current = turntableSpin;
  }, [turntableSpin]);

  const prevWatchConfigRef = useRef({
    watchId: activeWatch.id,
    finishId: activeFinishId,
  });

  // Sync local uncontrolled bracelet fallback and keep 3D controls tucked away when switching watch
  useEffect(() => {
    const def = getDefaultBraceletForFinish(activeFinishId);
    setLocalBraceletStyle(def.style);
    setLocalBraceletMaterial(def.material);
  }, [activeWatch.id, activeFinishId]);

  useEffect(() => {
    setDockCollapsed(true);
    setBraceletDrawerOpen(false);
    setSelectedPartId(null);
  }, [activeWatch.id]);

  // Apply watch, dial, finish, and bracelet configuration to 3D rig
  useEffect(() => {
    activeComplicationRef.current = activeWatch.complication;
    if (
      selectedPartId === 'tourbillon' &&
      activeWatch.complication !== 'tourbillon' &&
      activeWatch.complication !== 'skeleton'
    ) {
      setSelectedPartId(null);
    }
    const watchOrFinishChanged =
      prevWatchConfigRef.current.watchId !== activeWatch.id ||
      prevWatchConfigRef.current.finishId !== activeFinishId;
    prevWatchConfigRef.current = { watchId: activeWatch.id, finishId: activeFinishId };

    if (rigRef.current) {
      rigRef.current.applyConfiguration(
        WATCH_FINISHES[activeFinishId],
        activeWatch.complication,
        effectiveBraceletStyle,
        effectiveBraceletMaterial
      );
      if (watchOrFinishChanged) {
        switchSpinPulseRef.current = Math.PI * 0.65;
      }
    }
  }, [
    activeWatch.id,
    activeWatch.complication,
    activeFinishId,
    effectiveBraceletStyle,
    effectiveBraceletMaterial,
    selectedPartId,
  ]);

  const handleZoomStep = (factor: number) => {
    cameraTransitionRef.current.active = false;
    const base = desiredZoomDistRef.current ?? camDistRef.current;
    desiredZoomDistRef.current = THREE.MathUtils.clamp(base * factor, 2.6, 18.0);
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement ||
        e.target instanceof HTMLSelectElement
      ) {
        return;
      }
      if (e.key === 'h' || e.key === 'H') {
        setDockCollapsed((prev) => !prev);
      } else if (e.key === 'l' || e.key === 'L') {
        setLumeMode((prev) => !prev);
      } else if (e.key === '+' || e.key === '=') {
        handleZoomStep(0.8);
      } else if (e.key === '-' || e.key === '_') {
        handleZoomStep(1.25);
      } else if (e.key === 'Escape') {
        setSelectedPartId(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = (() => {
      try {
        const probeCanvas = document.createElement('canvas');
        const gl = probeCanvas.getContext('webgl2');
        if (!gl) return true;
        const ext = gl.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
        const gpu = String(gl.getParameter(param));
        gl.getExtension('WEBGL_lose_context')?.loseContext();
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      } catch {
        return true;
      }
    })();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglError(true);
      return;
    }

    const width = container.clientWidth || 1000;
    const height = container.clientHeight || 620;

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.04;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';

    container.appendChild(renderer.domElement);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setWebglError(true);
    };
    const onContextRestored = () => {
      setWebglError(false);
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(ENV_THEMES.studio.bgHex);
    scene.fog = new THREE.FogExp2(ENV_THEMES.studio.bgHex, 0.028);

    const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 100);
    camera.position.set(...CAMERA_PRESETS[0].position);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.055;
    controls.enablePan = false;
    controls.minDistance = 2.6;
    controls.maxDistance = 18.0;
    controls.minPolarAngle = 0.12;
    controls.maxPolarAngle = Math.PI * 0.92;
    controls.target.set(...CAMERA_PRESETS[0].target);

    const onControlsStart = () => {
      cameraTransitionRef.current.active = false;
      desiredZoomDistRef.current = null;
      heldZoomDirRef.current = 0;
    };
    controls.addEventListener('start', onControlsStart);

    // Pre-generate 3 horology PMREM reflection environments (Atelier Dark, Sunlit Salon, Geneva Dusk)
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const buildEnvTarget = (cfg: EnvPresetConfig): THREE.WebGLRenderTarget => {
      const envScene = new THREE.Scene();
      envScene.background = new THREE.Color(cfg.envBgHex);

      const room = new RoomEnvironment();
      envScene.add(room);

      const topStrip = new THREE.Mesh(
        new THREE.PlaneGeometry(13, 3.0),
        new THREE.MeshBasicMaterial({ color: new THREE.Color(...cfg.topStripColor) })
      );
      topStrip.position.set(0, 9.5, 2.5);
      topStrip.rotation.x = Math.PI / 2;
      envScene.add(topStrip);

      const sideStrip = new THREE.Mesh(
        new THREE.PlaneGeometry(3.2, 12),
        new THREE.MeshBasicMaterial({ color: new THREE.Color(...cfg.sideStripColor) })
      );
      sideStrip.position.set(-9.5, 3.5, -2);
      sideStrip.lookAt(0, 0, 0);
      envScene.add(sideStrip);

      const darkFlag = new THREE.Mesh(
        new THREE.PlaneGeometry(14, 12),
        new THREE.MeshBasicMaterial({ color: cfg.id === 'boutique' ? 0x16120e : 0x010102 })
      );
      darkFlag.position.set(8.5, 2.5, -4);
      darkFlag.lookAt(0, 0, 0);
      envScene.add(darkFlag);

      const target = pmremGenerator.fromScene(envScene, 0.015);
      room.dispose();
      topStrip.geometry.dispose();
      (topStrip.material as THREE.Material).dispose();
      sideStrip.geometry.dispose();
      (sideStrip.material as THREE.Material).dispose();
      darkFlag.geometry.dispose();
      (darkFlag.material as THREE.Material).dispose();
      return target;
    };

    const envTargets: Record<EnvThemeId, THREE.WebGLRenderTarget> = {
      studio: buildEnvTarget(ENV_THEMES.studio),
      boutique: buildEnvTarget(ENV_THEMES.boutique),
      twilight: buildEnvTarget(ENV_THEMES.twilight),
    };
    pmremGenerator.dispose();

    let appliedEnvTheme: EnvThemeId = envThemeRef.current;
    scene.environment = envTargets[appliedEnvTheme].texture;
    scene.environmentIntensity = ENV_THEMES[appliedEnvTheme].envIntensity;

    const hemiLight = new THREE.HemisphereLight(
      ENV_THEMES.studio.hemiSkyHex,
      ENV_THEMES.studio.hemiGroundHex,
      ENV_THEMES.studio.hemiIntensity
    );
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(
      ENV_THEMES.studio.keyHex,
      ENV_THEMES.studio.keyIntensity
    );
    keyLight.position.set(5.2, 8.2, 4.2);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.set(2048, 2048);
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 22;
    const d = 3.2;
    keyLight.shadow.camera.left = -d;
    keyLight.shadow.camera.right = d;
    keyLight.shadow.camera.top = d;
    keyLight.shadow.camera.bottom = -d;
    keyLight.shadow.bias = -0.0003;
    keyLight.shadow.normalBias = 0.015;
    keyLight.shadow.radius = 1.5;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(
      ENV_THEMES.studio.rimHex,
      ENV_THEMES.studio.rimIntensity
    );
    rimLight.position.set(-5.2, 4.8, -5.0);
    scene.add(rimLight);

    // Subtle emerald Super-LumiNova bounce point light above the dial for Lume Shot mode
    const lumeBounceLight = new THREE.PointLight(0x34f5a5, 0, 5.5, 2);
    lumeBounceLight.position.set(0, 1.35, 0);
    scene.add(lumeBounceLight);

    let softboxTop: THREE.RectAreaLight | null = null;
    let softboxSide: THREE.RectAreaLight | null = null;
    if (!isSoftwareGl) {
      RectAreaLightUniformsLib.init();
      softboxTop = new THREE.RectAreaLight(
        ENV_THEMES.studio.softTopHex,
        ENV_THEMES.studio.softTopIntensity,
        5.5,
        2.8
      );
      softboxTop.position.set(0, 6.2, 1.8);
      softboxTop.lookAt(0, 0, 0);
      scene.add(softboxTop);

      softboxSide = new THREE.RectAreaLight(
        ENV_THEMES.studio.softSideHex,
        ENV_THEMES.studio.softSideIntensity,
        3.2,
        4.2
      );
      softboxSide.position.set(-5.2, 2.5, 2.2);
      softboxSide.lookAt(0, 0, 0);
      scene.add(softboxSide);
    }

    const contactShadowTex = createContactShadowTexture();
    const contactShadowMat = new THREE.MeshBasicMaterial({
      map: contactShadowTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.62,
    });
    const contactShadowPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(7.2, 7.2),
      contactShadowMat
    );
    contactShadowPlane.rotation.x = -Math.PI / 2;
    contactShadowPlane.position.y = -1.82;
    scene.add(contactShadowPlane);

    const plinthGeo = new THREE.CylinderGeometry(3.8, 4.1, 0.24, 64);
    const plinthMat = new THREE.MeshStandardMaterial({
      color: 0x0f131a,
      metalness: 0.18,
      roughness: 0.52,
      transparent: true,
      opacity: 1,
    });
    const plinth = new THREE.Mesh(plinthGeo, plinthMat);
    plinth.position.y = -1.96;
    plinth.receiveShadow = true;
    scene.add(plinth);

    const plinthRingGeo = new THREE.TorusGeometry(3.8, 0.028, 16, 96);
    plinthRingGeo.rotateX(Math.PI / 2);
    const plinthRingMat = new THREE.MeshStandardMaterial({
      color: 0xc5933e,
      metalness: 0.88,
      roughness: 0.28,
      transparent: true,
      opacity: 1,
    });
    const plinthRing = new THREE.Mesh(plinthRingGeo, plinthRingMat);
    plinthRing.position.y = -1.84;
    scene.add(plinthRing);

    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    const watchRig = buildWatchModel(
      WATCH_FINISHES[activeFinishId],
      activeWatch.complication,
      isSoftwareGl,
      maxAniso,
      effectiveBraceletStyle,
      effectiveBraceletMaterial
    );
    watchRig.root.position.y = 0.22;
    scene.add(watchRig.root);
    rigRef.current = watchRig;

    // Click-to-inspect raycasting directly on 3D watch parts (ignores orbit drags)
    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2();
    let downX = 0;
    let downY = 0;

    const onCanvasPointerDown = (e: PointerEvent) => {
      downX = e.clientX;
      downY = e.clientY;
    };

    const onCanvasPointerUp = (e: PointerEvent) => {
      const dist = Math.hypot(e.clientX - downX, e.clientY - downY);
      if (dist > 5) return;

      const rect = renderer.domElement.getBoundingClientRect();
      pointerNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointerNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointerNdc, camera);
      const hits = raycaster.intersectObjects(watchRig.root.children, true);
      for (let i = 0; i < hits.length; i++) {
        const partId = hits[i].object.userData.partId as WatchPartId | undefined;
        if (partId) {
          setSelectedPartId(partId);
          return;
        }
      }
    };

    renderer.domElement.addEventListener('pointerdown', onCanvasPointerDown);
    renderer.domElement.addEventListener('pointerup', onCanvasPointerUp);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth;
      const h = container.clientHeight;
      if (w === 0 || h === 0) return;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(container);

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const clock = new THREE.Clock();
    let frameId = 0;
    let disposed = false;
    let currentExplode = 0;
    let currentLume = 0;
    let currentSpinOffset = 0;
    let standAlpha = 1;
    let turntableAngle = -0.18;
    let simTime = 0;
    let assembleClock = 0;

    function computeSlowAssemblyTarget(t: number): number {
      const cycle = (t * 0.062) % 1;
      if (cycle < 0.16) return 0;
      if (cycle < 0.48) {
        const x = (cycle - 0.16) / 0.32;
        return x * x * (3 - 2 * x);
      }
      if (cycle < 0.66) return 1;
      if (cycle < 0.94) {
        const x = 1 - (cycle - 0.66) / 0.28;
        return x * x * (3 - 2 * x);
      }
      return 0;
    }

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    function tick() {
      if (disposed) return;

      const rawDelta = clock.getDelta();
      const delta = Math.min(rawDelta, 0.08);
      const speed = prefersReducedMotion ? 0 : speedRef.current;
      simTime += delta * speed;

      // 1. Slow-Motion Choreographed Watch Parts Assembly & Disassembly
      let targetExplode = explodeTargetRef.current;
      if (autoAssembleRef.current && !prefersReducedMotion) {
        if (speed > 0) {
          assembleClock += delta * (speed === 4 ? 2.2 : 1.0);
        }
        targetExplode = computeSlowAssemblyTarget(assembleClock);
        explodeTargetRef.current = targetExplode;
      }

      currentExplode = THREE.MathUtils.damp(currentExplode, targetExplode, 4.2, delta);
      watchRig.updateAssembly(currentExplode);

      if (autoAssembleRef.current) {
        const rounded = Math.round(currentExplode * 100);
        if (sliderInputRef.current) {
          sliderInputRef.current.value = currentExplode.toFixed(2);
        }
        if (percentLabelRef.current) {
          percentLabelRef.current.textContent = `${rounded}%`;
        }
      }

      // 2. Environment Reflection Switcher + Lume Shot Night Lighting Transition
      if (appliedEnvTheme !== envThemeRef.current) {
        appliedEnvTheme = envThemeRef.current;
        scene.environment = envTargets[appliedEnvTheme].texture;
      }

      const envCfg = ENV_THEMES[appliedEnvTheme];
      currentLume = THREE.MathUtils.damp(currentLume, lumeModeRef.current ? 1 : 0, 5.2, delta);
      watchRig.setLumeIntensity(currentLume);

      const lightBlend = 1 - Math.exp(-5.0 * delta);
      _bgTargetColor.setHex(envCfg.bgHex).lerp(_lumeBgColor, currentLume);
      (scene.background as THREE.Color).lerp(_bgTargetColor, lightBlend);
      if (scene.fog instanceof THREE.FogExp2) {
        scene.fog.color.copy(scene.background as THREE.Color);
      }

      _hemiSkyTarget.setHex(envCfg.hemiSkyHex);
      _hemiGroundTarget.setHex(envCfg.hemiGroundHex);
      hemiLight.color.lerp(_hemiSkyTarget, lightBlend);
      hemiLight.groundColor.lerp(_hemiGroundTarget, lightBlend);
      hemiLight.intensity = THREE.MathUtils.lerp(
        hemiLight.intensity,
        THREE.MathUtils.lerp(envCfg.hemiIntensity, 0.08, currentLume),
        lightBlend
      );

      _keyTargetColor.setHex(envCfg.keyHex).lerp(_lumeKeyColor, currentLume);
      keyLight.color.lerp(_keyTargetColor, lightBlend);
      keyLight.intensity = THREE.MathUtils.lerp(
        keyLight.intensity,
        THREE.MathUtils.lerp(envCfg.keyIntensity, 0.16, currentLume),
        lightBlend
      );

      _rimTargetColor.setHex(envCfg.rimHex).lerp(_lumeRimColor, currentLume);
      rimLight.color.lerp(_rimTargetColor, lightBlend);
      rimLight.intensity = THREE.MathUtils.lerp(
        rimLight.intensity,
        THREE.MathUtils.lerp(envCfg.rimIntensity, 0.42, currentLume),
        lightBlend
      );

      scene.environmentIntensity = THREE.MathUtils.lerp(
        scene.environmentIntensity,
        THREE.MathUtils.lerp(envCfg.envIntensity, 0.15, currentLume),
        lightBlend
      );
      lumeBounceLight.intensity = currentLume * 0.65;

      if (softboxTop) {
        softboxTop.color.setHex(envCfg.softTopHex);
        softboxTop.intensity = THREE.MathUtils.lerp(envCfg.softTopIntensity, 0.12, currentLume);
      }
      if (softboxSide) {
        softboxSide.color.setHex(envCfg.softSideHex);
        softboxSide.intensity = THREE.MathUtils.lerp(envCfg.softSideIntensity, 0.08, currentLume);
      }

      // 3. Slow-Motion Model Reveal Turn, Museum Turntable, Clearance Lift & Caseback Stand Auto-Fade
      if (!prefersReducedMotion) {
        if (switchSpinPulseRef.current > 0.003) {
          const step = switchSpinPulseRef.current * (1 - Math.exp(-3.0 * delta));
          currentSpinOffset += step;
          switchSpinPulseRef.current -= step;
        }
        if (turntableRef.current) {
          turntableAngle += delta * 0.075;
        }
        watchRig.root.rotation.y = turntableAngle + currentSpinOffset;
        watchRig.root.position.y =
          0.22 + currentExplode * 0.62 + Math.sin(clock.elapsedTime * 0.5) * 0.032;
      } else {
        watchRig.root.position.y = 0.22 + currentExplode * 0.62;
      }

      // Smoothly dissolve stand when camera orbits below the case so the exhibition caseback is 100% clear
      const targetStandAlpha = THREE.MathUtils.clamp((camera.position.y + 0.45) / 0.85, 0, 1);
      standAlpha = THREE.MathUtils.damp(standAlpha, targetStandAlpha, 7.5, delta);
      const standVisible = standAlpha > 0.02;
      plinth.visible = standVisible;
      plinthRing.visible = standVisible;
      contactShadowPlane.visible = standVisible;
      if (standVisible) {
        plinthMat.opacity = standAlpha;
        plinthRingMat.opacity = standAlpha;
        contactShadowMat.opacity = standAlpha * (0.62 - currentExplode * 0.25);
      }

      // 4. Slow-Motion Mechanical Horology Kinematics
      const now = new Date();
      const baseSeconds =
        now.getSeconds() + now.getMilliseconds() / 1000 + simTime * (speed === 4 ? 6 : 0.45);
      const baseMinutes = now.getMinutes() + baseSeconds / 60;
      const baseHours = (now.getHours() % 12) + baseMinutes / 60;

      watchRig.animatedParts.secondHand.rotation.y = -(baseSeconds / 60) * Math.PI * 2;
      watchRig.animatedParts.minuteHand.rotation.y = -(baseMinutes / 60) * Math.PI * 2;
      watchRig.animatedParts.hourHand.rotation.y = -(baseHours / 12) * Math.PI * 2;

      watchRig.animatedParts.gmtHand.rotation.y = -((now.getHours() + baseMinutes / 60) / 24) * Math.PI * 2;
      watchRig.animatedParts.smallSecondHand.rotation.y = -(baseSeconds / 60) * Math.PI * 2;
      watchRig.animatedParts.chronoLeftHand.rotation.y = -(baseSeconds / 60) * Math.PI * 2;
      watchRig.animatedParts.chronoRightHand.rotation.y = -(simTime * 0.35);
      watchRig.animatedParts.moonphaseDisc.rotation.y = simTime * 0.08;
      if (activeComplicationRef.current === 'diver') {
        watchRig.animatedParts.diverBezelGroup.rotation.y = Math.sin(simTime * 0.18) * 0.25;
      } else {
        watchRig.animatedParts.diverBezelGroup.rotation.y = 0;
      }

      watchRig.animatedParts.rotorGroup.rotation.y = Math.sin(simTime * 0.52) * 0.72 + simTime * 0.14;
      watchRig.animatedParts.tourbillonCarriage.rotation.y = -simTime * ((Math.PI * 2) / 36);
      const osc = Math.sin(simTime * Math.PI * 2 * 1.5);
      watchRig.animatedParts.balanceWheel.rotation.y = osc * 0.95;
      const springScale = 1 + osc * 0.06;
      watchRig.animatedParts.hairspring.scale.set(springScale, 1, springScale);
      watchRig.animatedParts.escapeWheel.rotation.y = simTime * 1.8;

      watchRig.animatedParts.gearBarrel.rotation.y = simTime * 0.16;
      watchRig.animatedParts.gearCenter.rotation.y = -simTime * 0.2;
      watchRig.animatedParts.gearThird.rotation.y = simTime * 0.26;
      watchRig.animatedParts.gearFourth.rotation.y = -simTime * 0.32;

      // 5. Damped Camera Presets & Interactive Button Zoom
      if (cameraTransitionRef.current.active) {
        const p = cameraTransitionRef.current.preset;
        _camPosTarget.set(p.position[0], p.position[1], p.position[2]);
        _camLookTarget.set(p.target[0], p.target[1], p.target[2]);

        camera.position.x = THREE.MathUtils.damp(camera.position.x, _camPosTarget.x, 4.5, delta);
        camera.position.y = THREE.MathUtils.damp(camera.position.y, _camPosTarget.y, 4.5, delta);
        camera.position.z = THREE.MathUtils.damp(camera.position.z, _camPosTarget.z, 4.5, delta);

        controls.target.x = THREE.MathUtils.damp(controls.target.x, _camLookTarget.x, 4.5, delta);
        controls.target.y = THREE.MathUtils.damp(controls.target.y, _camLookTarget.y, 4.5, delta);
        controls.target.z = THREE.MathUtils.damp(controls.target.z, _camLookTarget.z, 4.5, delta);

        if (
          camera.position.distanceTo(_camPosTarget) < 0.025 &&
          controls.target.distanceTo(_camLookTarget) < 0.025
        ) {
          cameraTransitionRef.current.active = false;
        }
      } else if (heldZoomDirRef.current !== 0 || desiredZoomDistRef.current !== null) {
        _zoomDir.subVectors(camera.position, controls.target);
        const curDist = _zoomDir.length();
        if (curDist > 0.001) {
          if (heldZoomDirRef.current !== 0) {
            const base = desiredZoomDistRef.current ?? curDist;
            desiredZoomDistRef.current = THREE.MathUtils.clamp(
              base * Math.exp(heldZoomDirRef.current * 0.95 * delta),
              controls.minDistance,
              controls.maxDistance
            );
          }
          if (desiredZoomDistRef.current !== null) {
            const nextDist = THREE.MathUtils.damp(
              curDist,
              desiredZoomDistRef.current,
              7.5,
              delta
            );
            _zoomDir.multiplyScalar(nextDist / curDist);
            camera.position.copy(controls.target).add(_zoomDir);
            if (
              Math.abs(nextDist - desiredZoomDistRef.current) < 0.015 &&
              heldZoomDirRef.current === 0
            ) {
              desiredZoomDistRef.current = null;
            }
          }
        }
      }

      camDistRef.current = camera.position.distanceTo(controls.target);
      controls.update();

      // 6. Zero-GC 3D-to-Screen Projection for Floating Part Callout Pins
      const cw = container?.clientWidth || width;
      const ch = container?.clientHeight || height;
      const pinsAlpha = showPinsRef.current
        ? THREE.MathUtils.clamp((currentExplode - 0.16) / 0.24, 0, 1)
        : 0;
      const hasTourbillon =
        activeComplicationRef.current === 'tourbillon' ||
        activeComplicationRef.current === 'skeleton';

      for (let i = 0; i < WATCH_PART_IDS.length; i++) {
        const pid = WATCH_PART_IDS[i];
        const btn = pinElsRef.current[pid];
        if (!btn) continue;

        if (pinsAlpha <= 0.02 || (pid === 'tourbillon' && !hasTourbillon)) {
          btn.style.opacity = '0';
          btn.style.pointerEvents = 'none';
          continue;
        }

        watchRig.partAnchors[pid].getWorldPosition(_pinWorldPos);
        _pinNdc.copy(_pinWorldPos).project(camera);

        if (_pinNdc.z > 1) {
          btn.style.opacity = '0';
          btn.style.pointerEvents = 'none';
          continue;
        }

        const sx = ((_pinNdc.x + 1) * 0.5) * cw;
        const sy = ((-_pinNdc.y + 1) * 0.5) * ch;
        const clampedX = THREE.MathUtils.clamp(sx, 54, Math.max(54, cw - 54));
        const clampedY = THREE.MathUtils.clamp(sy, 26, Math.max(26, ch - 130));

        btn.style.transform = `translate3d(${clampedX}px, ${clampedY}px, 0) translate(-50%, -50%)`;
        btn.style.opacity = pinsAlpha.toFixed(2);
        btn.style.pointerEvents = 'auto';
      }

      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    }

    if (isSoftwareGl) {
      renderer.render(scene, camera);
      afterDraw(tick);
    } else {
      frameId = requestAnimationFrame(tick);
    }

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      resizeObserver.disconnect();
      controls.removeEventListener('start', onControlsStart);
      controls.dispose();
      renderer.domElement.removeEventListener('pointerdown', onCanvasPointerDown);
      renderer.domElement.removeEventListener('pointerup', onCanvasPointerUp);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);
      watchRig.dispose();
      plinthGeo.dispose();
      plinthMat.dispose();
      plinthRingGeo.dispose();
      plinthRingMat.dispose();
      contactShadowPlane.geometry.dispose();
      (contactShadowPlane.material as THREE.Material).dispose();
      contactShadowTex.dispose();
      envTargets.studio.dispose();
      envTargets.boutique.dispose();
      envTargets.twilight.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
      rigRef.current = null;
    };
  }, []);

  const handleSelectPreset = (preset: CameraPreset) => {
    setActivePreset(preset.id);
    desiredZoomDistRef.current = null;
    heldZoomDirRef.current = 0;
    cameraTransitionRef.current = {
      active: true,
      preset,
    };
  };

  const handleInspectPart = (partId: WatchPartId) => {
    setSelectedPartId((prev) => (prev === partId ? null : partId));
  };

  const handleFocusSelectedPart = () => {
    if (!selectedPartId) return;
    const info = WATCH_PARTS_INFO[selectedPartId];
    setAutoAssemble(false);
    setExplodeAmount(0.85);
    const targetPreset =
      CAMERA_PRESETS.find((p) => p.id === info.preset) ?? CAMERA_PRESETS[0];
    handleSelectPreset(targetPreset);
  };

  const handleSelectBraceletStyleClick = (id: BraceletStyleId) => {
    setLocalBraceletStyle(id);
    onSelectBraceletStyle?.(id);
  };

  const handleSelectBraceletMaterialClick = (id: BraceletMaterialId) => {
    setLocalBraceletMaterial(id);
    onSelectBraceletMaterial?.(id);
  };

  const handleReset = () => {
    setAutoAssemble(true);
    setExplodeAmount(0);
    setLumeMode(false);
    setEnvTheme('studio');
    setShowPins(true);
    setSelectedPartId(null);
    setBraceletDrawerOpen(false);
    setSpeedMultiplier(1);
    setTurntableSpin(true);
    handleSelectPreset(CAMERA_PRESETS[0]);
  };

  const activeFinish = WATCH_FINISHES[activeFinishId];
  const selectedPart = selectedPartId ? WATCH_PARTS_INFO[selectedPartId] : null;
  const activeBraceletStyleObj =
    BRACELET_STYLES.find((b) => b.id === effectiveBraceletStyle) ?? BRACELET_STYLES[0];
  const activeBraceletMatObj =
    BRACELET_MATERIALS.find((m) => m.id === effectiveBraceletMaterial) ?? BRACELET_MATERIALS[0];

  return (
    <div
      className="relative bg-[#0B0E14] text-[#F8FAFC] overflow-hidden"
      aria-label="Interactive 3D Mechanical Watch Atelier"
    >
      {/* Top Minimal Spec Strip + Optional Model Selector */}
      {!compact && (
        <div className="max-w-7xl mx-auto px-6 pt-8 pb-3 flex flex-col gap-4 relative z-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <p className="text-xs tracking-[0.18em] text-[#E8AD38] font-medium">
                Live 3D Manufacture Inspection
              </p>
              <h2 className="mt-1.5 text-3xl sm:text-4xl font-semibold tracking-tight text-balance">
                {activeWatch.name}
              </h2>
            </div>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-300 font-mono-tabular">
              <span>{activeWatch.calibre}</span>
              <span aria-hidden="true">·</span>
              <span>{activeFinish.metalLabel}</span>
              <span aria-hidden="true">·</span>
              <span>{activeFinish.dialLabel}</span>
            </div>
          </div>

          {showModelSelector && onSelectWatch && (
            <div className="flex items-center gap-2 overflow-x-auto pb-1">
              {WATCHES.map((watch) => {
                const isSelected = watch.id === activeWatch.id;
                return (
                  <button
                    key={watch.id}
                    type="button"
                    onClick={() => onSelectWatch(watch)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      isSelected
                        ? 'bg-[#E8AD38] text-[#0F141D] border-[#E8AD38] font-semibold'
                        : 'bg-white/6 text-slate-200 border-white/12 hover:border-[#E8AD38]/60 hover:text-white'
                    }`}
                  >
                    {watch.name}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Unobstructed 3D Viewport */}
      <div
        className={`relative w-full ${
          compact ? 'h-[460px] sm:h-[540px]' : 'h-[540px] sm:h-[640px] lg:h-[700px]'
        }`}
      >
        {webglError ? (
          <div className="w-full h-full flex flex-col items-center justify-center px-6 text-center bg-[#0B0E14]">
            <img
              src={activeWatch.image}
              alt={activeWatch.name}
              className="max-w-lg w-full rounded-lg object-cover aspect-[4/3] mb-4 border border-white/12"
              referrerPolicy="no-referrer"
            />
            <p className="text-xs text-slate-300 max-w-md">
              Studio preview of {activeWatch.name} ({activeWatch.calibre}).
            </p>
          </div>
        ) : (
          <>
            <div ref={mountRef} className="w-full h-full cursor-grab active:cursor-grabbing" />

            {/* Interactive Exploded-Part Callout Pins (DOM-Ref Projected, Zero Per-Frame React Re-renders) */}
            <div className="absolute inset-0 pointer-events-none overflow-hidden z-10">
              {WATCH_PART_IDS.map((pid) => {
                const info = WATCH_PARTS_INFO[pid];
                const isSelected = selectedPartId === pid;
                return (
                  <button
                    key={pid}
                    ref={(el) => {
                      pinElsRef.current[pid] = el;
                    }}
                    type="button"
                    onClick={() => handleInspectPart(pid)}
                    style={{ opacity: 0, pointerEvents: 'none' }}
                    className={`absolute top-0 left-0 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border text-[11px] font-medium transition-colors whitespace-nowrap cursor-pointer shadow-lg ${
                      isSelected
                        ? 'bg-[#E8AD38] text-[#0F141D] border-[#F6D37A] font-semibold'
                        : 'bg-[#101622]/92 text-slate-100 border-[#E8AD38]/55 hover:border-[#E8AD38] hover:bg-[#192234]'
                    }`}
                    title={`Inspect ${info.title}`}
                  >
                    <span
                      className={`font-mono-tabular text-[10px] ${
                        isSelected ? 'text-[#0F141D]/80' : 'text-[#E8AD38]'
                      }`}
                    >
                      {info.num}
                    </span>
                    <span>{info.shortLabel}</span>
                  </button>
                );
              })}
            </div>
          </>
        )}

        {/* Collapsible Bottom Control Dock + Attached Component Inspector (Zero Side Clutter, Zero backdrop-blur over WebGL) */}
        <div
          className="absolute bottom-4 left-1/2 z-20 flex flex-col items-center transition-transform duration-300"
          style={{
            width: compact ? 'min(680px, 95vw)' : 'min(990px, 95vw)',
            transform: dockCollapsed
              ? 'translate(-50%, calc(100% - 34px))'
              : 'translate(-50%, 0)',
          }}
        >
          <button
            type="button"
            onClick={() => setDockCollapsed((prev) => !prev)}
            className="mb-1.5 inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium text-slate-200 bg-[#1B2230] border border-white/15 rounded-md hover:bg-[#242D3F] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            aria-expanded={!dockCollapsed}
          >
            {dockCollapsed ? (
              <>
                <ChevronUp className="w-3.5 h-3.5 text-[#E8AD38]" />
                <span>Show 3D Controls (H)</span>
              </>
            ) : (
              <>
                <ChevronDown className="w-3.5 h-3.5 text-[#E8AD38]" />
                <span>Hide 3D Controls (H)</span>
              </>
            )}
          </button>

          {/* Integrated Component Inspector Drawer (Appears cleanly attached above dock when a part pin or mesh is clicked) */}
          {selectedPart && (
            <div className="w-full mb-2 bg-[#111722]/96 border border-[#E8AD38]/40 rounded-xl px-4 py-3 shadow-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-1.5 py-0.5 text-[10px] font-mono-tabular font-semibold bg-[#E8AD38] text-[#0F141D] rounded">
                    {selectedPart.num}
                  </span>
                  <h3 className="text-sm font-semibold text-white">{selectedPart.title}</h3>
                  <span className="text-[11px] text-[#E8AD38] font-medium">
                    {selectedPart.subtitle}
                  </span>
                </div>
                <p className="mt-1 text-xs text-slate-300 leading-relaxed max-w-2xl">
                  {selectedPart.detail}
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={handleFocusSelectedPart}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md bg-[#E8AD38] text-[#0F141D] hover:bg-[#F1BF52] transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Crosshair className="w-3.5 h-3.5" />
                  <span>Focus Part</span>
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedPartId(null)}
                  className="p-1.5 rounded-md bg-white/8 text-slate-300 hover:bg-white/15 hover:text-white transition-colors cursor-pointer"
                  aria-label="Close component inspector"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* Integrated Bracelet & Strap Customizer Drawer */}
          {braceletDrawerOpen && (
            <div className="w-full mb-2 bg-[#111722]/96 border border-[#E8AD38]/40 rounded-xl px-4 py-3 shadow-2xl flex flex-col gap-2.5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold text-white">Bracelet & Strap Studio</span>
                  <span className="text-[11px] text-[#E8AD38] font-medium">
                    {activeBraceletStyleObj.shortLabel} · {activeBraceletMatObj.label}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setBraceletDrawerOpen(false)}
                  className="p-1 rounded-md bg-white/8 text-slate-300 hover:bg-white/15 hover:text-white transition-colors cursor-pointer"
                  aria-label="Close bracelet studio"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-1.5">
                  {BRACELET_STYLES.map((style) => {
                    const active = effectiveBraceletStyle === style.id;
                    return (
                      <button
                        key={style.id}
                        type="button"
                        onClick={() => handleSelectBraceletStyleClick(style.id)}
                        className={`px-2.5 py-1 text-[11px] font-medium rounded-md border transition-colors whitespace-nowrap cursor-pointer ${
                          active
                            ? 'bg-[#E8AD38] text-[#0F141D] border-[#E8AD38] font-semibold'
                            : 'bg-white/6 text-slate-200 border-white/12 hover:border-[#E8AD38]/60 hover:text-white'
                        }`}
                      >
                        {style.shortLabel}
                      </button>
                    );
                  })}
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="text-[11px] text-slate-400 mr-1">Finish:</span>
                  {BRACELET_MATERIALS.map((mat) => {
                    const active = effectiveBraceletMaterial === mat.id;
                    return (
                      <button
                        key={mat.id}
                        type="button"
                        onClick={() => handleSelectBraceletMaterialClick(mat.id)}
                        title={mat.label}
                        aria-label={`Select ${mat.label} bracelet finish`}
                        aria-pressed={active}
                        className={`w-6 h-6 rounded-full border-2 transition-transform cursor-pointer shrink-0 ${
                          active
                            ? 'border-[#E8AD38] scale-110'
                            : 'border-white/30 hover:border-white/75'
                        }`}
                        style={{ backgroundColor: mat.swatchHex }}
                      />
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          <div className="w-full bg-[#131924]/95 border border-white/12 rounded-xl px-4 py-3 shadow-2xl flex flex-col gap-2.5">
            {/* Row 1: Exploded Calibre, Finishes, Camera Presets */}
            <div className="flex flex-wrap items-center justify-between gap-2.5">
              {/* Exploded Calibre Slider */}
              <div className="flex items-center gap-2.5">
                <label
                  htmlFor={`explode-slider-${compact ? 'c' : 'f'}`}
                  className="text-xs font-medium text-slate-200 whitespace-nowrap shrink-0"
                >
                  Exploded Calibre
                </label>
                <input
                  ref={sliderInputRef}
                  id={`explode-slider-${compact ? 'c' : 'f'}`}
                  type="range"
                  min={0}
                  max={1}
                  step={0.01}
                  value={explodeAmount}
                  onChange={(e) => {
                    setAutoAssemble(false);
                    setExplodeAmount(parseFloat(e.target.value));
                  }}
                  className="atelier-range w-24 sm:w-28"
                />
                <span
                  ref={percentLabelRef}
                  className="text-xs font-mono-tabular text-[#E8AD38] w-8 text-right"
                >
                  {Math.round(explodeAmount * 100)}%
                </span>
              </div>

              {/* Optional Finish Override Swatches */}
              {!compact && onSelectFinish && (
                <div className="flex items-center gap-1.5">
                  {(Object.keys(WATCH_FINISHES) as WatchFinishId[]).slice(0, 6).map((id) => {
                    const finish = WATCH_FINISHES[id];
                    const active = activeFinishId === id;
                    return (
                      <button
                        key={id}
                        type="button"
                        onClick={() => onSelectFinish(id)}
                        title={finish.name}
                        aria-label={`Select ${finish.name} finish`}
                        aria-pressed={active}
                        className={`w-6 h-6 rounded-full border-2 transition-transform cursor-pointer shrink-0 ${
                          active
                            ? 'border-[#E8AD38] scale-110'
                            : 'border-white/30 hover:border-white/75'
                        }`}
                        style={{ backgroundColor: finish.accentHex }}
                      />
                    );
                  })}
                </div>
              )}

              {/* Camera Angle Presets */}
              <div className="flex flex-wrap items-center gap-1">
                {CAMERA_PRESETS.map((preset) => {
                  const active = activePreset === preset.id;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => handleSelectPreset(preset)}
                      className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        active
                          ? 'bg-[#E8AD38] text-[#0F141D] font-semibold'
                          : 'bg-white/8 text-slate-200 hover:bg-white/14 hover:text-white'
                      }`}
                    >
                      {preset.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Row 2: Environment Lighting Switcher, Lume Shot, Parts Anim, Callout Pins, Speed & Reset */}
            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-white/10">
              {/* Lighting Environment & Night Lume Shot */}
              <div className="flex flex-wrap items-center gap-1.5">
                <div className="inline-flex items-center gap-1 bg-white/5 p-0.5 rounded-md border border-white/10">
                  <Sun className="w-3 h-3 text-[#E8AD38] ml-1.5 mr-0.5" />
                  {(Object.keys(ENV_THEMES) as EnvThemeId[]).map((id) => {
                    const theme = ENV_THEMES[id];
                    const active = envTheme === id;
                    return (
                      <button
                        key={id}
                        type="button"
                        onClick={() => {
                          setEnvTheme(id);
                          if (lumeMode) setLumeMode(false);
                        }}
                        className={`px-2 py-0.5 text-[11px] font-medium rounded transition-colors whitespace-nowrap cursor-pointer ${
                          active && !lumeMode
                            ? 'bg-[#E8AD38] text-[#0F141D] font-semibold'
                            : 'text-slate-300 hover:text-white hover:bg-white/8'
                        }`}
                      >
                        {theme.label}
                      </button>
                    );
                  })}
                </div>

                <button
                  type="button"
                  onClick={() => setLumeMode((m) => !m)}
                  className={`inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    lumeMode
                      ? 'bg-emerald-500/20 text-emerald-300 border-emerald-400/60'
                      : 'bg-white/8 text-slate-200 border-transparent hover:bg-white/14'
                  }`}
                  title="Toggle night Super-LumiNova glow (L)"
                >
                  <Moon className="w-3 h-3" />
                  <span>Lume Shot</span>
                </button>
              </div>

              {/* Slow-Mo Assembly, Pins, Turntable, Speed & Reset */}
              <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    if (autoAssemble) {
                      setAutoAssemble(false);
                      setExplodeAmount(parseFloat(sliderInputRef.current?.value || '0'));
                    } else {
                      setAutoAssemble(true);
                    }
                  }}
                  className={`inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    autoAssemble
                      ? 'bg-[#E8AD38]/20 text-[#F4C86A] border border-[#E8AD38]/50'
                      : 'bg-white/8 text-slate-200 hover:bg-white/14'
                  }`}
                  title="Toggle slow-motion parts assembly animation"
                >
                  <Layers className="w-3 h-3" />
                  <span>Parts Anim</span>
                </button>

                <button
                  type="button"
                  onClick={() => setBraceletDrawerOpen((o) => !o)}
                  className={`inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    braceletDrawerOpen
                      ? 'bg-[#E8AD38] text-[#0F141D] border-[#E8AD38] font-semibold'
                      : 'bg-white/8 text-slate-200 border-transparent hover:bg-white/14'
                  }`}
                  title="Customize 3D bracelet & strap"
                >
                  <SlidersHorizontal className="w-3 h-3" />
                  <span>Bracelet</span>
                </button>

                <button
                  type="button"
                  onClick={() => setShowPins((p) => !p)}
                  className={`inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    showPins
                      ? 'bg-[#E8AD38]/20 text-[#F4C86A] border border-[#E8AD38]/50'
                      : 'bg-white/8 text-slate-200 hover:bg-white/14'
                  }`}
                  title="Show interactive part callout pins when exploded"
                >
                  <MapPin className="w-3 h-3" />
                  <span>Pins</span>
                </button>

                <button
                  type="button"
                  onClick={() => setTurntableSpin((t) => !t)}
                  className={`inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    turntableSpin
                      ? 'bg-[#E8AD38]/20 text-[#F4C86A] border border-[#E8AD38]/50'
                      : 'bg-white/8 text-slate-200 hover:bg-white/14'
                  }`}
                  title="Toggle 360 slow turntable animation"
                >
                  <RefreshCw className="w-3 h-3" />
                  <span>Orbit</span>
                </button>

                <button
                  type="button"
                  onClick={() => setSpeedMultiplier((s) => (s === 0 ? 1 : 0))}
                  className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded-md bg-white/8 text-slate-200 hover:bg-white/14 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {speedMultiplier === 0 ? (
                    <>
                      <Play className="w-3 h-3" />
                      <span>Run</span>
                    </>
                  ) : (
                    <>
                      <Pause className="w-3 h-3" />
                      <span>Pause</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => setSpeedMultiplier((s) => (s === 4 ? 1 : 4))}
                  className={`px-2 py-1 text-xs font-mono-tabular rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    speedMultiplier === 4
                      ? 'bg-[#E8AD38]/25 text-[#F4C86A] border border-[#E8AD38]/55'
                      : 'bg-white/8 text-slate-200 hover:bg-white/14'
                  }`}
                >
                  4×
                </button>

                {/* Camera Zoom Controls (Click Step or Press & Hold) */}
                <div className="inline-flex items-center bg-white/6 border border-white/10 rounded-md p-0.5">
                  <button
                    type="button"
                    onPointerDown={() => {
                      cameraTransitionRef.current.active = false;
                      heldZoomDirRef.current = 1;
                      zoomDownAtRef.current = Date.now();
                    }}
                    onPointerUp={() => {
                      heldZoomDirRef.current = 0;
                    }}
                    onPointerLeave={() => {
                      heldZoomDirRef.current = 0;
                    }}
                    onPointerCancel={() => {
                      heldZoomDirRef.current = 0;
                    }}
                    onClick={() => {
                      const heldMs = zoomDownAtRef.current ? Date.now() - zoomDownAtRef.current : 0;
                      zoomDownAtRef.current = 0;
                      if (heldMs < 220) {
                        handleZoomStep(1.24);
                      }
                    }}
                    className="p-1 text-slate-200 hover:text-white hover:bg-white/12 rounded transition-colors cursor-pointer"
                    title="Zoom out (-)"
                    aria-label="Zoom out"
                  >
                    <ZoomOut className="w-3.5 h-3.5" />
                  </button>
                  <span className="px-1.5 text-[11px] font-medium text-slate-300 select-none">
                    Zoom
                  </span>
                  <button
                    type="button"
                    onPointerDown={() => {
                      cameraTransitionRef.current.active = false;
                      heldZoomDirRef.current = -1;
                      zoomDownAtRef.current = Date.now();
                    }}
                    onPointerUp={() => {
                      heldZoomDirRef.current = 0;
                    }}
                    onPointerLeave={() => {
                      heldZoomDirRef.current = 0;
                    }}
                    onPointerCancel={() => {
                      heldZoomDirRef.current = 0;
                    }}
                    onClick={() => {
                      const heldMs = zoomDownAtRef.current ? Date.now() - zoomDownAtRef.current : 0;
                      zoomDownAtRef.current = 0;
                      if (heldMs < 220) {
                        handleZoomStep(0.8);
                      }
                    }}
                    className="p-1 text-slate-200 hover:text-white hover:bg-white/12 rounded transition-colors cursor-pointer"
                    title="Zoom in (+)"
                    aria-label="Zoom in"
                  >
                    <ZoomIn className="w-3.5 h-3.5" />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={handleReset}
                  className="p-1.5 rounded-md bg-white/8 text-slate-200 hover:bg-white/14 hover:text-white transition-colors cursor-pointer"
                  aria-label="Reset 3D view"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
