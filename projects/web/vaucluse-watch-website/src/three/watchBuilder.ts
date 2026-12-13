import * as THREE from 'three';
import { toCreasedNormals } from 'three/addons/utils/BufferGeometryUtils.js';
import {
  BRACELET_MATERIALS,
  BRACELET_STYLES,
  BraceletMaterialId,
  BraceletStyleId,
  getDefaultBraceletForFinish,
  WatchComplicationType,
  WatchFinishConfig,
} from '../data/watches';
import {
  createBezelInsertTexture,
  createBrushedMetalBumpMap,
  createCasebackRingTexture,
  createChapterRingTexture,
  createDialTexture,
  createGenevaStripesTexture,
  createLeatherGrainBumpMap,
  createMilaneseBumpMap,
  createMoonphaseDiscTexture,
  createRubberTreadBumpMap,
} from './watchTextures';

export type WatchPartId =
  | 'crystal'
  | 'bezel'
  | 'hands'
  | 'dial'
  | 'tourbillon'
  | 'gears'
  | 'rotor'
  | 'crown';

export interface WatchRig {
  root: THREE.Group;
  layers: {
    crystal: THREE.Group;
    hands: THREE.Group;
    dial: THREE.Group;
    movement: THREE.Group;
    tourbillon: THREE.Group;
    caseMiddle: THREE.Group;
    caseback: THREE.Group;
  };
  animatedParts: {
    hourHand: THREE.Object3D;
    minuteHand: THREE.Object3D;
    secondHand: THREE.Object3D;
    gmtHand: THREE.Object3D;
    chronoLeftHand: THREE.Object3D;
    chronoRightHand: THREE.Object3D;
    smallSecondHand: THREE.Object3D;
    moonphaseDisc: THREE.Object3D;
    diverBezelGroup: THREE.Object3D;
    rotorGroup: THREE.Object3D;
    tourbillonCarriage: THREE.Object3D;
    balanceWheel: THREE.Object3D;
    hairspring: THREE.Object3D;
    escapeWheel: THREE.Object3D;
    gearBarrel: THREE.Object3D;
    gearCenter: THREE.Object3D;
    gearThird: THREE.Object3D;
    gearFourth: THREE.Object3D;
  };
  partAnchors: Record<WatchPartId, THREE.Object3D>;
  setLumeIntensity: (amount: number) => void;
  updateAssembly: (progress: number) => void;
  applyConfiguration: (
    finish: WatchFinishConfig,
    complication: WatchComplicationType,
    braceletStyle?: BraceletStyleId,
    braceletMaterial?: BraceletMaterialId
  ) => void;
  dispose: () => void;
}

const CREASE_RAD = THREE.MathUtils.degToRad(26);

function crease(geo: THREE.BufferGeometry, angle = CREASE_RAD): THREE.BufferGeometry {
  return toCreasedNormals(geo, angle);
}

function createGearGeometry(
  outerRadius: number,
  innerRadius: number,
  teeth: number,
  thickness: number,
  spokes = 5
): THREE.BufferGeometry {
  const shape = new THREE.Shape();
  const toothDepth = outerRadius * 0.12;
  const baseR = outerRadius - toothDepth;
  const step = (Math.PI * 2) / teeth;

  for (let i = 0; i < teeth; i++) {
    const a0 = i * step;
    const a1 = a0 + step * 0.18;
    const a2 = a0 + step * 0.34;
    const a3 = a0 + step * 0.54;
    const a4 = a0 + step * 0.7;

    if (i === 0) {
      shape.moveTo(Math.cos(a0) * baseR, Math.sin(a0) * baseR);
    } else {
      shape.lineTo(Math.cos(a0) * baseR, Math.sin(a0) * baseR);
    }
    shape.lineTo(Math.cos(a1) * baseR, Math.sin(a1) * baseR);
    shape.lineTo(Math.cos(a2) * outerRadius, Math.sin(a2) * outerRadius);
    shape.lineTo(Math.cos(a3) * outerRadius, Math.sin(a3) * outerRadius);
    shape.lineTo(Math.cos(a4) * baseR, Math.sin(a4) * baseR);
  }
  shape.closePath();

  if (spokes > 0 && innerRadius > 0.08) {
    const hubR = innerRadius * 0.38;
    const rimInner = baseR * 0.8;
    if (rimInner > hubR + 0.05) {
      const spokeStep = (Math.PI * 2) / spokes;
      const spokeGap = spokeStep * 0.62;
      for (let s = 0; s < spokes; s++) {
        const startA = s * spokeStep + spokeStep * 0.19;
        const endA = startA + spokeGap;
        const hole = new THREE.Path();
        const segs = 10;
        hole.moveTo(Math.cos(startA) * hubR, Math.sin(startA) * hubR);
        for (let k = 0; k <= segs; k++) {
          const a = startA + (k / segs) * (endA - startA);
          hole.lineTo(Math.cos(a) * rimInner, Math.sin(a) * rimInner);
        }
        for (let k = segs; k >= 0; k--) {
          const a = startA + (k / segs) * (endA - startA);
          hole.lineTo(Math.cos(a) * hubR, Math.sin(a) * hubR);
        }
        hole.closePath();
        shape.holes.push(hole);
      }
    }
  }

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: thickness,
    bevelEnabled: true,
    bevelThickness: thickness * 0.1,
    bevelSize: thickness * 0.06,
    bevelSegments: 1,
    curveSegments: 16,
  });
  geo.rotateX(-Math.PI / 2);
  geo.translate(0, -thickness / 2, 0);
  return crease(geo);
}

// Sharp CNC-chamfered watch lug geometry (single crisp 45° anglage bevel)
function createLugGeometry(): THREE.BufferGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(-0.34, 0);
  shape.lineTo(0.34, 0);
  shape.lineTo(0.24, 0.84);
  shape.lineTo(0.18, 0.88);
  shape.lineTo(-0.18, 0.88);
  shape.lineTo(-0.24, 0.84);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.24,
    bevelEnabled: true,
    bevelThickness: 0.04,
    bevelSize: 0.035,
    bevelSegments: 1,
  });
  geo.rotateX(Math.PI / 2);
  return crease(geo);
}

// True 3D pitched Dauphine hand prism with a sharp central spine ridge!
function createPitchedDauphineHandGeometry(
  length: number,
  width: number,
  tail: number,
  ridgeHeight = 0.032
): THREE.BufferGeometry {
  const hw = width * 0.5;
  // Vertices: tip, right shoulder, tail tip, left shoulder, center top ridge, center bottom
  const vertices = new Float32Array([
    // Top-left facet (tip, ridgeStart, left)
    0, 0.005, -length,
    0, ridgeHeight, 0,
    -hw, 0.005, 0,

    // Top-right facet (tip, right, ridgeStart)
    0, 0.005, -length,
    hw, 0.005, 0,
    0, ridgeHeight, 0,

    // Tail-left facet (left, ridgeStart, tail)
    -hw, 0.005, 0,
    0, ridgeHeight, 0,
    0, 0.005, tail,

    // Tail-right facet (ridgeStart, right, tail)
    0, ridgeHeight, 0,
    hw, 0.005, 0,
    0, 0.005, tail,

    // Bottom cap 1
    0, 0.005, -length,
    -hw, 0.005, 0,
    hw, 0.005, 0,

    // Bottom cap 2
    -hw, 0.005, 0,
    0, 0.005, tail,
    hw, 0.005, 0,
  ]);

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(vertices, 3));
  geo.computeVertexNormals();
  return geo;
}

// Faceted diamond-cut baton hour marker
function createFacetedBatonGeometry(): THREE.BufferGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(-0.028, -0.12);
  shape.lineTo(0.028, -0.12);
  shape.lineTo(0.024, 0.12);
  shape.lineTo(-0.024, 0.12);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.028,
    bevelEnabled: true,
    bevelThickness: 0.014,
    bevelSize: 0.01,
    bevelSegments: 1,
  });
  geo.rotateX(-Math.PI / 2);
  return crease(geo);
}

function normalizeCircularUvs(geo: THREE.BufferGeometry, radius: number) {
  const pos = geo.attributes.position;
  const uv = geo.attributes.uv;
  const span = radius * 2;
  for (let i = 0; i < pos.count; i++) {
    const px = pos.getX(i);
    const py = pos.getY(i);
    uv.setXY(i, (px + radius) / span, (py + radius) / span);
  }
}

// Parametric natural wrist wrap curve starting seamlessly behind the lug end-links (+6 o'clock side; mirrored for 12 o'clock)
function sampleWristPoint(t: number): { y: number; z: number; pitch: number; halfWidth: number } {
  const a0 = 0.28;
  const a1 = 2.02;
  const Rz = 1.45;
  const Ry = 1.05;
  const cz = 2.22 - Rz * Math.sin(a0);
  const cy = -0.04 - Ry * Math.cos(a0);

  const a = a0 + t * (a1 - a0);
  const z = cz + Rz * Math.sin(a);
  const y = cy + Ry * Math.cos(a);
  const dz = Rz * Math.cos(a);
  const dy = -Ry * Math.sin(a);
  const pitch = Math.atan2(-dy, dz);
  // Subtle authentic horological taper from 20mm lug gap (1.01 total width) down to 16.5mm at the clasp (0.83)
  const halfWidth = 0.505 - Math.pow(t, 0.85) * 0.088;
  return { y, z, pitch, halfWidth };
}

// Curved Solid End-Link (SEL) with concave cylindrical arc hugging the watch case at r=2.09
function createCurvedEndLinkGeometry(
  halfWidth: number,
  rearZ: number,
  thickness: number,
  caseRadius = 2.08
): THREE.BufferGeometry {
  const shape = new THREE.Shape();
  const segs = 16;
  const startZ = Math.sqrt(Math.max(0.1, caseRadius * caseRadius - halfWidth * halfWidth));
  shape.moveTo(-halfWidth, startZ);
  for (let i = 1; i <= segs; i++) {
    const x = -halfWidth + (i / segs) * (halfWidth * 2);
    const zArc = Math.sqrt(Math.max(0.1, caseRadius * caseRadius - x * x));
    shape.lineTo(x, zArc);
  }
  shape.lineTo(halfWidth, rearZ);
  shape.lineTo(-halfWidth, rearZ);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: thickness,
    bevelEnabled: true,
    bevelThickness: 0.018,
    bevelSize: 0.01,
    bevelSegments: 1,
  });
  geo.rotateX(Math.PI / 2);
  geo.translate(0, thickness * 0.5, 0);
  // Pivot subtly downward from the case circumference so it aligns flush with the lug angle & first link
  geo.translate(0, 0, -2.08);
  geo.rotateX(0.16);
  geo.translate(0, 0, 2.08);
  return crease(geo, (42 * Math.PI) / 180);
}

// True horological D-link side profile extruded laterally along X (rounded hinge ends + cushioned top + comfort underside)
function createPillowedLinkGeometry(
  width: number,
  length: number,
  thickness: number
): THREE.BufferGeometry {
  const hl = length * 0.5;
  const ht = thickness * 0.5;
  const shape = new THREE.Shape();
  shape.moveTo(-hl, -ht * 0.48);
  shape.quadraticCurveTo(-hl * 1.12, 0, -hl * 0.82, ht * 0.72);
  shape.quadraticCurveTo(0, ht * 1.18, hl * 0.82, ht * 0.72);
  shape.quadraticCurveTo(hl * 1.12, 0, hl, -ht * 0.48);
  shape.quadraticCurveTo(0, -ht * 0.88, -hl, -ht * 0.48);
  shape.closePath();

  const innerW = Math.max(0.04, width - 0.02);
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: innerW,
    bevelEnabled: true,
    bevelThickness: 0.012,
    bevelSize: 0.01,
    bevelSegments: 1,
    curveSegments: 10,
  });
  geo.rotateY(Math.PI / 2);
  geo.translate(-innerW * 0.5, 0, 0);
  return crease(geo, (40 * Math.PI) / 180);
}

// High-resolution swept strap mesh following the wrist arc with true ergonomic cross-sections & width taper
function createSweptStrapGeometry(
  style: 'leather' | 'rubber' | 'milanese',
  tStart = 0.0,
  tEnd = 1.0,
  slices = 38
): THREE.BufferGeometry {
  // Normalized CCW cross-section ring points [nx in -1..1, ny in thickness units]
  const profile: Array<[number, number]> =
    style === 'leather'
      ? [
          [1.0, 0.0],
          [0.95, 0.028],
          [0.72, 0.042],
          [0.42, 0.072],
          [0.0, 0.086],
          [-0.42, 0.072],
          [-0.72, 0.042],
          [-0.95, 0.028],
          [-1.0, 0.0],
          [-0.94, -0.036],
          [0.0, -0.042],
          [0.94, -0.036],
        ]
      : style === 'rubber'
        ? [
            [1.0, 0.005],
            [0.92, 0.042],
            [0.64, 0.056],
            [0.52, 0.032],
            [0.34, 0.032],
            [0.24, 0.06],
            [0.0, 0.064],
            [-0.24, 0.06],
            [-0.34, 0.032],
            [-0.52, 0.032],
            [-0.64, 0.056],
            [-0.92, 0.042],
            [-1.0, 0.005],
            [-0.92, -0.044],
            [0.0, -0.036],
            [0.92, -0.044],
          ]
        : [
            [1.0, 0.0],
            [0.96, 0.032],
            [0.6, 0.038],
            [0.0, 0.039],
            [-0.6, 0.038],
            [-0.96, 0.032],
            [-1.0, 0.0],
            [-0.96, -0.032],
            [0.0, -0.036],
            [0.96, -0.032],
          ];

  const ringCount = profile.length;
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let s = 0; s <= slices; s++) {
    const u = s / slices;
    const t = tStart + u * (tEnd - tStart);
    const { y, z, pitch, halfWidth } = sampleWristPoint(t);
    const cosP = Math.cos(pitch);
    const sinP = Math.sin(pitch);

    // Slight tip taper & thickness thinning toward the strap tail on leather/rubber
    const tailThicknessScale = style === 'milanese' ? 1.0 : 1.0 - Math.pow(t, 1.3) * 0.25;
    const widthScale = style === 'milanese' ? 1.0 : t > 0.92 ? 1.0 - ((t - 0.92) / 0.08) * 0.28 : 1.0;

    for (let p = 0; p < ringCount; p++) {
      const [px, pyRaw] = profile[p];
      const vx = px * halfWidth * widthScale;
      const py = pyRaw * tailThicknessScale;
      // Normal vector N = (0, cos(pitch), sin(pitch))
      const vy = y + py * cosP;
      const vz = z + py * sinP;
      positions.push(vx, vy, vz);
      uvs.push((px + 1) * 0.5, u * 3.2);
    }
  }

  for (let s = 0; s < slices; s++) {
    for (let p = 0; p < ringCount; p++) {
      const pNext = (p + 1) % ringCount;
      const a = s * ringCount + p;
      const b = s * ringCount + pNext;
      const c = (s + 1) * ringCount + p;
      const d = (s + 1) * ringCount + pNext;
      indices.push(a, b, c);
      indices.push(b, d, c);
    }
  }

  // Close start and end caps cleanly
  const startCenterIdx = positions.length / 3;
  const s0 = sampleWristPoint(tStart);
  positions.push(0, s0.y, s0.z);
  uvs.push(0.5, 0);
  for (let p = 0; p < ringCount; p++) {
    const pNext = (p + 1) % ringCount;
    indices.push(startCenterIdx, pNext, p);
  }

  const endCenterIdx = positions.length / 3;
  const sEnd = sampleWristPoint(tEnd);
  positions.push(0, sEnd.y, sEnd.z);
  uvs.push(0.5, 1);
  const lastRingOffset = slices * ringCount;
  for (let p = 0; p < ringCount; p++) {
    const pNext = (p + 1) % ringCount;
    indices.push(endCenterIdx, lastRingOffset + p, lastRingOffset + pNext);
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return crease(geo, (42 * Math.PI) / 180);
}

export function buildWatchModel(
  initialFinish: WatchFinishConfig,
  initialComplication: WatchComplicationType,
  isSoftwareGl: boolean,
  maxAnisotropy: number,
  initialBraceletStyle?: BraceletStyleId,
  initialBraceletMaterial?: BraceletMaterialId
): WatchRig {
  const disposables: Array<{ dispose: () => void }> = [];
  const track = <T extends { dispose: () => void }>(item: T): T => {
    disposables.push(item);
    return item;
  };

  const root = new THREE.Group();
  root.rotation.set(0.32, -0.18, 0.04);

  const layers = {
    crystal: new THREE.Group(),
    hands: new THREE.Group(),
    dial: new THREE.Group(),
    movement: new THREE.Group(),
    tourbillon: new THREE.Group(),
    caseMiddle: new THREE.Group(),
    caseback: new THREE.Group(),
  };

  Object.values(layers).forEach((layer) => root.add(layer));

  // Micro-detail bump maps
  const brushedBump = track(createBrushedMetalBumpMap(maxAnisotropy));
  const leatherBump = track(createLeatherGrainBumpMap(maxAnisotropy));
  const milaneseBump = track(createMilaneseBumpMap(maxAnisotropy));
  const rubberBump = track(createRubberTreadBumpMap(maxAnisotropy));

  // Shared PBR Materials with realistic micro-grain
  const caseMat = track(
    new THREE.MeshPhysicalMaterial({
      color: initialFinish.caseColor,
      metalness: initialFinish.caseMetalness,
      roughness: initialFinish.caseRoughness,
      bumpMap: brushedBump,
      bumpScale: 0.004,
      anisotropy: 0.85,
      anisotropyRotation: Math.PI / 4,
      clearcoat: 0.3,
      clearcoatRoughness: 0.12,
    })
  );

  const bezelMat = track(
    new THREE.MeshPhysicalMaterial({
      color: initialFinish.bezelColor,
      metalness: initialFinish.caseMetalness,
      roughness: Math.max(0.06, initialFinish.caseRoughness - 0.07),
      clearcoat: 0.75,
      clearcoatRoughness: 0.05,
    })
  );

  let bezelInsertTex = track(
    createBezelInsertTexture(initialFinish, initialComplication, maxAnisotropy)
  );
  const diverInsertMat = track(
    new THREE.MeshPhysicalMaterial({
      map: bezelInsertTex,
      metalness: 0.25,
      roughness: 0.14,
      clearcoat: 0.9,
      clearcoatRoughness: 0.04,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    })
  );

  const strapMat = track(
    new THREE.MeshPhysicalMaterial({
      color: initialFinish.strapColor,
      metalness: initialFinish.strapRoughness < 0.4 ? 0.92 : 0.04,
      roughness: initialFinish.strapRoughness,
      anisotropy: initialFinish.strapRoughness < 0.4 ? 0.72 : 0,
      clearcoat: initialFinish.strapRoughness < 0.4 ? 0.2 : 0.08,
      clearcoatRoughness: 0.28,
      bumpMap: initialFinish.strapRoughness < 0.4 ? brushedBump : leatherBump,
      bumpScale: initialFinish.strapRoughness < 0.4 ? 0.005 : 0.022,
    })
  );

  const strapCenterLinkMat = track(
    new THREE.MeshPhysicalMaterial({
      color: initialFinish.bezelColor,
      metalness: 0.96,
      roughness: 0.09,
      clearcoat: 0.45,
      clearcoatRoughness: 0.08,
    })
  );

  const genevaTex = track(createGenevaStripesTexture(maxAnisotropy));
  const movementBridgeMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xd4d9e0,
      map: genevaTex,
      bumpMap: brushedBump,
      bumpScale: 0.003,
      metalness: 0.9,
      roughness: 0.22,
    })
  );

  const mainplateMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x2a2f38,
      bumpMap: brushedBump,
      bumpScale: 0.005,
      metalness: 0.88,
      roughness: 0.34,
    })
  );

  const brassGearMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xd49d3b,
      metalness: 0.96,
      roughness: 0.16,
    })
  );

  const steelGearMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xd9dee6,
      metalness: 0.97,
      roughness: 0.13,
    })
  );

  const bluedSteelMat = track(
    new THREE.MeshPhysicalMaterial({
      color: 0x0c3c85,
      metalness: 0.94,
      roughness: 0.1,
      clearcoat: 0.85,
    })
  );

  const rubyMat = track(
    new THREE.MeshPhysicalMaterial({
      color: 0xb80f3c,
      metalness: 0.05,
      roughness: 0.05,
      clearcoat: 1.0,
      emissive: 0x380210,
      emissiveIntensity: 0.38,
    })
  );

  const lumeMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xf4f1df,
      roughness: 0.32,
      metalness: 0.04,
      emissive: 0x34f5a5,
      emissiveIntensity: 0.08,
    })
  );

  const stitchMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xc8b99e,
      roughness: 0.78,
      metalness: 0.02,
    })
  );

  const handMat = track(
    new THREE.MeshPhysicalMaterial({
      color: initialFinish.handColor,
      metalness: 0.97,
      roughness: 0.08,
      clearcoat: 0.55,
    })
  );

  const secondHandMat = track(
    new THREE.MeshPhysicalMaterial({
      color: initialFinish.secondHandColor,
      metalness: 0.9,
      roughness: 0.12,
      clearcoat: 0.55,
    })
  );

  const indexMat = track(
    new THREE.MeshPhysicalMaterial({
      color: initialFinish.indexColor,
      metalness: 0.97,
      roughness: 0.09,
      clearcoat: 0.45,
    })
  );

  let dialTex = track(createDialTexture(initialFinish, initialComplication, maxAnisotropy));
  const dialMat = track(
    new THREE.MeshPhysicalMaterial({
      map: dialTex,
      metalness: 0.12,
      roughness: 0.22,
      clearcoat: 0.55,
      clearcoatRoughness: 0.08,
    })
  );

  let chapterTex = track(
    createChapterRingTexture(initialFinish, initialComplication, maxAnisotropy)
  );
  const chapterMat = track(
    new THREE.MeshStandardMaterial({
      map: chapterTex,
      metalness: 0.1,
      roughness: 0.25,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    })
  );

  const moonTex = track(createMoonphaseDiscTexture(maxAnisotropy));
  const moonDiscMat = track(
    new THREE.MeshStandardMaterial({
      map: moonTex,
      metalness: 0.3,
      roughness: 0.2,
    })
  );

  const sapphireMat = track(
    new THREE.MeshPhysicalMaterial({
      color: 0xf4f8ff,
      metalness: 0,
      roughness: 0.03,
      transmission: isSoftwareGl ? 0 : 0.93,
      transparent: true,
      opacity: isSoftwareGl ? 0.18 : 1,
      ior: 1.77,
      thickness: 0.3,
      clearcoat: 1.0,
      clearcoatRoughness: 0.03,
      depthWrite: false,
      envMapIntensity: 1.45,
    })
  );

  // ==========================================================
  // 1. SHARP-EDGE TURNED CASE MIDDLE, BEZELS, PUSHERS & STRAPS
  // ==========================================================
  const caseProfile = [
    new THREE.Vector2(1.76, -0.32),
    new THREE.Vector2(2.04, -0.32),
    new THREE.Vector2(2.14, -0.22),
    new THREE.Vector2(2.18, -0.02),
    new THREE.Vector2(2.18, 0.02),
    new THREE.Vector2(2.14, 0.21),
    new THREE.Vector2(2.02, 0.26),
    new THREE.Vector2(1.76, 0.26),
  ];
  const caseBodyGeo = track(crease(new THREE.LatheGeometry(caseProfile, 128), CREASE_RAD));
  const caseBody = new THREE.Mesh(caseBodyGeo, caseMat);
  caseBody.castShadow = true;
  caseBody.receiveShadow = true;
  layers.caseMiddle.add(caseBody);

  // Classic Stepped Dress/Tourbillon Bezel with crisp 45° chamfered faces
  const bezelProfile = [
    new THREE.Vector2(1.76, 0.26),
    new THREE.Vector2(2.08, 0.26),
    new THREE.Vector2(2.06, 0.34),
    new THREE.Vector2(1.94, 0.42),
    new THREE.Vector2(1.83, 0.42),
    new THREE.Vector2(1.78, 0.37),
    new THREE.Vector2(1.78, 0.28),
  ];
  const bezelGeo = track(crease(new THREE.LatheGeometry(bezelProfile, 128), CREASE_RAD));
  const classicBezelMesh = new THREE.Mesh(bezelGeo, bezelMat);
  classicBezelMesh.castShadow = true;
  layers.caseMiddle.add(classicBezelMesh);

  // Diver / GMT Rotating Bezel Group + Textured Top Ceramic Insert
  const diverBezelGroup = new THREE.Group();
  const diverBaseGeo = track(
    crease(
      new THREE.LatheGeometry(
        [
          new THREE.Vector2(1.76, 0.26),
          new THREE.Vector2(2.15, 0.26),
          new THREE.Vector2(2.14, 0.41),
          new THREE.Vector2(1.78, 0.41),
          new THREE.Vector2(1.78, 0.28),
        ],
        128
      ),
      CREASE_RAD
    )
  );
  const diverBase = new THREE.Mesh(diverBaseGeo, caseMat);
  diverBase.castShadow = true;
  diverBezelGroup.add(diverBase);

  // Flat UV-mapped top ceramic insert ring for sharp numerals/graduations
  const insertShape = new THREE.Shape();
  insertShape.absarc(0, 0, 2.1, 0, Math.PI * 2, false);
  const insertHole = new THREE.Path();
  insertHole.absarc(0, 0, 1.8, 0, Math.PI * 2, true);
  insertShape.holes.push(insertHole);
  const insertRingGeo = track(
    crease(
      new THREE.ExtrudeGeometry(insertShape, {
        depth: 0.024,
        bevelEnabled: true,
        bevelThickness: 0.008,
        bevelSize: 0.008,
        bevelSegments: 1,
        curveSegments: 128,
      }),
      CREASE_RAD
    )
  );
  normalizeCircularUvs(insertRingGeo, 2.1);
  insertRingGeo.rotateX(-Math.PI / 2);
  const insertMesh = new THREE.Mesh(insertRingGeo, diverInsertMat);
  insertMesh.position.y = 0.41;
  diverBezelGroup.add(insertMesh);

  // 12 o'clock luminous bezel pip with Super-LumiNova core
  const pipGeo = track(crease(new THREE.CylinderGeometry(0.058, 0.072, 0.032, 24)));
  const pipMesh = new THREE.Mesh(pipGeo, indexMat);
  pipMesh.position.set(0, 0.445, -1.95);
  diverBezelGroup.add(pipMesh);

  const pipLumeGeo = track(new THREE.CylinderGeometry(0.036, 0.036, 0.014, 24));
  const pipLumeMesh = new THREE.Mesh(pipLumeGeo, lumeMat);
  pipLumeMesh.position.set(0, 0.462, -1.95);
  diverBezelGroup.add(pipLumeMesh);

  // Crisp coin-edge bezel grip notches (60 crisp teeth)
  const notchGeo = track(new THREE.BoxGeometry(0.036, 0.09, 0.045));
  const notches = new THREE.InstancedMesh(notchGeo, caseMat, 60);
  const dummy = new THREE.Object3D();
  for (let i = 0; i < 60; i++) {
    const a = (i / 60) * Math.PI * 2;
    dummy.position.set(Math.sin(a) * 2.15, 0.34, Math.cos(a) * 2.15);
    dummy.rotation.set(0, a, 0);
    dummy.updateMatrix();
    notches.setMatrixAt(i, dummy.matrix);
  }
  notches.instanceMatrix.needsUpdate = true;
  notches.computeBoundingSphere();
  diverBezelGroup.add(notches);
  layers.caseMiddle.add(diverBezelGroup);

  // Chronograph Twin Pushers (2 o'clock and 4 o'clock)
  const chronoPushersGroup = new THREE.Group();
  const pusherCapGeo = track(
    crease(new THREE.CylinderGeometry(0.14, 0.13, 0.22, 32))
  );
  const pusherStemGeo = track(
    crease(new THREE.CylinderGeometry(0.08, 0.08, 0.2, 24))
  );
  [-0.52, 0.52].forEach((angleOffset) => {
    const pusher = new THREE.Group();
    const r = 2.22;
    pusher.position.set(Math.cos(angleOffset) * r, 0.02, Math.sin(angleOffset) * r);
    pusher.rotation.y = -angleOffset;
    pusher.rotation.z = -Math.PI / 2;

    const stem = new THREE.Mesh(pusherStemGeo, caseMat);
    stem.position.y = -0.05;
    const cap = new THREE.Mesh(pusherCapGeo, bezelMat);
    cap.position.y = 0.08;
    pusher.add(stem, cap);
    chronoPushersGroup.add(pusher);
  });
  layers.caseMiddle.add(chronoPushersGroup);

  // 4 Sculpted CNC-Chamfered Lugs
  const lugGeo = track(createLugGeometry());
  const lugPositions: Array<[number, number, number, number]> = [
    [-0.86, 0.06, -1.86, Math.PI],
    [0.86, 0.06, -1.86, Math.PI],
    [-0.86, 0.06, 1.86, 0],
    [0.86, 0.06, 1.86, 0],
  ];
  lugPositions.forEach(([x, y, z, rotY]) => {
    const lug = new THREE.Mesh(lugGeo, caseMat);
    lug.position.set(x, y, z);
    lug.rotation.y = rotY;
    lug.rotation.x = rotY === 0 ? 0.12 : -0.12;
    lug.castShadow = true;
    layers.caseMiddle.add(lug);
  });

  // Fluted Winding Crown at 3 o'clock
  const crownGroup = new THREE.Group();
  crownGroup.position.set(2.29, 0.02, 0);
  crownGroup.rotation.z = -Math.PI / 2;
  const crownCoreGeo = track(crease(new THREE.CylinderGeometry(0.22, 0.22, 0.24, 48)));
  crownGroup.add(new THREE.Mesh(crownCoreGeo, caseMat));

  const fluteGeo = track(new THREE.BoxGeometry(0.026, 0.22, 0.026));
  const fluteCount = 24;
  const crownFlutes = new THREE.InstancedMesh(fluteGeo, caseMat, fluteCount);
  for (let i = 0; i < fluteCount; i++) {
    const a = (i / fluteCount) * Math.PI * 2;
    dummy.position.set(Math.cos(a) * 0.22, 0, Math.sin(a) * 0.22);
    dummy.rotation.set(0, -a, 0);
    dummy.updateMatrix();
    crownFlutes.setMatrixAt(i, dummy.matrix);
  }
  crownFlutes.instanceMatrix.needsUpdate = true;
  crownFlutes.computeBoundingSphere();
  crownGroup.add(crownFlutes);
  layers.caseMiddle.add(crownGroup);

  // ==========================================================
  // REALISTIC CURVED END-LINK, TAPERED BRACELET & STRAP ARCHITECTURES
  // ==========================================================
  const endLinkOuterGeo = track(createCurvedEndLinkGeometry(0.505, 2.28, 0.145, 2.09));
  const endLinkCenterHoodGeo = track(createCurvedEndLinkGeometry(0.185, 2.275, 0.165, 2.09));
  const springBarPinGeo = track(crease(new THREE.CylinderGeometry(0.036, 0.036, 1.14, 16)));
  springBarPinGeo.rotateZ(Math.PI / 2);

  // Sculpted Chamfered Pin Buckle & Curved Tongue (shared for Leather & FKM Straps)
  const buildPinBuckle = (mat: THREE.Material) => {
    const buckleGroup = new THREE.Group();
    const bowShape = new THREE.Shape();
    bowShape.moveTo(-0.46, -0.14);
    bowShape.lineTo(0.46, -0.14);
    bowShape.lineTo(0.48, 0.16);
    bowShape.lineTo(-0.48, 0.16);
    bowShape.closePath();
    const bowHole = new THREE.Path();
    bowHole.moveTo(-0.34, -0.06);
    bowHole.lineTo(0.34, -0.06);
    bowHole.lineTo(0.35, 0.09);
    bowHole.lineTo(-0.35, 0.09);
    bowHole.closePath();
    bowShape.holes.push(bowHole);

    const bowGeo = track(
      crease(
        new THREE.ExtrudeGeometry(bowShape, {
          depth: 0.055,
          bevelEnabled: true,
          bevelThickness: 0.014,
          bevelSize: 0.012,
          bevelSegments: 1,
        })
      )
    );
    bowGeo.rotateX(Math.PI / 2);
    const bow = new THREE.Mesh(bowGeo, mat);
    bow.castShadow = true;

    const tongue = new THREE.Mesh(track(crease(new THREE.BoxGeometry(0.055, 0.04, 0.24))), mat);
    tongue.position.set(0, 0.02, 0.02);
    buckleGroup.add(bow, tongue);
    return buckleGroup;
  };

  // Sculpted Oysterlock Folding Clasp Assembly (cover, center bar, safety flip catch)
  const buildFoldingClasp = (outerMat: THREE.Material, centerMat: THREE.Material) => {
    const claspGroup = new THREE.Group();
    const coverGeo = track(crease(new THREE.BoxGeometry(0.92, 0.115, 0.66)));
    const cover = new THREE.Mesh(coverGeo, outerMat);
    cover.castShadow = true;

    const centerStrip = new THREE.Mesh(
      track(crease(new THREE.BoxGeometry(0.34, 0.128, 0.65))),
      centerMat
    );

    const flipCatch = new THREE.Mesh(
      track(crease(new THREE.BoxGeometry(0.56, 0.145, 0.19))),
      outerMat
    );
    flipCatch.position.set(0, 0.025, 0.25);

    const latchButton = new THREE.Mesh(
      track(crease(new THREE.BoxGeometry(0.24, 0.155, 0.09))),
      centerMat
    );
    latchButton.position.set(0, 0.032, 0.31);

    claspGroup.add(cover, centerStrip, flipCatch, latchButton);
    return claspGroup;
  };

  // Style 1: Hand-Stitched Padded Alligator Leather Strap (curved shoulder + bolster + keepers + tang holes + pin buckle)
  const leatherStrapGroup = new THREE.Group();
  const leatherBottomGroup = new THREE.Group();
  const leatherTopGroup = new THREE.Group();

  const leatherEndCapGeo = track(createCurvedEndLinkGeometry(0.502, 2.25, 0.125, 2.09));
  const leatherHalfGeo = track(createSweptStrapGeometry('leather', 0.0, 1.0, 38));
  const keeperRingGeo = track(
    crease(
      new THREE.ExtrudeGeometry(
        (() => {
          const s = new THREE.Shape();
          s.moveTo(-0.5, -0.075);
          s.lineTo(0.5, -0.075);
          s.lineTo(0.5, 0.095);
          s.lineTo(-0.5, 0.095);
          s.closePath();
          const h = new THREE.Path();
          h.moveTo(-0.44, -0.042);
          h.lineTo(0.44, -0.042);
          h.lineTo(0.44, 0.062);
          h.lineTo(-0.44, 0.062);
          h.closePath();
          s.holes.push(h);
          return s;
        })(),
        { depth: 0.11, bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.01, bevelSegments: 1 }
      )
    )
  );
  keeperRingGeo.translate(0, 0, -0.055);

  const stitchDashGeo = track(new THREE.BoxGeometry(0.019, 0.02, 0.068));
  const tangHoleGeo = track(new THREE.CylinderGeometry(0.028, 0.028, 0.12, 12));
  const darkHoleMat = track(
    new THREE.MeshStandardMaterial({ color: 0x090a0d, roughness: 0.9, metalness: 0 })
  );

  const buildLeatherHalf = (withBuckleAndHoles: boolean) => {
    const g = new THREE.Group();

    const endCap = new THREE.Mesh(leatherEndCapGeo, strapMat);
    endCap.position.set(0, -0.02, 0);
    endCap.castShadow = true;
    g.add(endCap);

    const springPin = new THREE.Mesh(springBarPinGeo, strapCenterLinkMat);
    springPin.position.set(0, -0.025, 2.21);
    g.add(springPin);

    const body = new THREE.Mesh(leatherHalfGeo, strapMat);
    body.castShadow = true;
    body.receiveShadow = true;
    g.add(body);

    // Curved angled linen saddle stitches tracing the outer stitched channel
    const stitchCount = 34;
    const stitches = new THREE.InstancedMesh(stitchDashGeo, stitchMat, stitchCount);
    let idx = 0;
    for (let side = -1; side <= 1; side += 2) {
      for (let k = 0; k < 17; k++) {
        const t = 0.035 + (k / 16) * 0.9;
        const { y, z, pitch, halfWidth } = sampleWristPoint(t);
        const offsetOut = 0.052;
        dummy.position.set(
          side * (halfWidth - 0.085),
          y + Math.cos(pitch) * offsetOut,
          z + Math.sin(pitch) * offsetOut
        );
        dummy.rotation.set(pitch, side * 0.12, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        stitches.setMatrixAt(idx++, dummy.matrix);
      }
    }
    stitches.instanceMatrix.needsUpdate = true;
    stitches.computeBoundingSphere();
    g.add(stitches);

    if (withBuckleAndHoles) {
      // Twin keepers + 5 punched oval tang holes along the tail
      [0.24, 0.4].forEach((kt) => {
        const kp = sampleWristPoint(kt);
        const keeper = new THREE.Mesh(keeperRingGeo, strapMat);
        keeper.position.set(0, kp.y + Math.cos(kp.pitch) * 0.02, kp.z + Math.sin(kp.pitch) * 0.02);
        keeper.rotation.x = kp.pitch;
        keeper.scale.set(kp.halfWidth / 0.42, 1.06, 1);
        keeper.castShadow = true;
        g.add(keeper);
      });

      const holes = new THREE.InstancedMesh(tangHoleGeo, darkHoleMat, 5);
      for (let hIdx = 0; hIdx < 5; hIdx++) {
        const ht = 0.56 + hIdx * 0.08;
        const hp = sampleWristPoint(ht);
        dummy.position.set(
          0,
          hp.y + Math.cos(hp.pitch) * 0.03,
          hp.z + Math.sin(hp.pitch) * 0.03
        );
        dummy.rotation.set(hp.pitch, 0, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        holes.setMatrixAt(hIdx, dummy.matrix);
      }
      holes.instanceMatrix.needsUpdate = true;
      holes.computeBoundingSphere();
      g.add(holes);
    } else {
      // Pin buckle mounted cleanly on 12 o'clock short strap half
      const bp = sampleWristPoint(0.95);
      const buckle = buildPinBuckle(strapCenterLinkMat);
      buckle.position.set(0, bp.y + Math.cos(bp.pitch) * 0.03, bp.z + Math.sin(bp.pitch) * 0.03);
      buckle.rotation.x = bp.pitch;
      g.add(buckle);
    }
    return g;
  };

  leatherBottomGroup.add(buildLeatherHalf(true));
  const leatherTopInner = buildLeatherHalf(false);
  leatherTopInner.rotation.y = Math.PI;
  leatherTopGroup.add(leatherTopInner);
  leatherStrapGroup.add(leatherBottomGroup, leatherTopGroup);
  layers.caseMiddle.add(leatherStrapGroup);

  // Style 2: Vulcanized FKM Sport Rubber Strap (curved case-fitted shoulders + contoured channels + twin keepers + buckle)
  const rubberStrapGroup = new THREE.Group();
  const rubberBottomGroup = new THREE.Group();
  const rubberTopGroup = new THREE.Group();
  const rubberHalfGeo = track(createSweptStrapGeometry('rubber', 0.0, 1.0, 38));
  const rubberEndGeo = track(createCurvedEndLinkGeometry(0.504, 2.26, 0.14, 2.09));

  const buildRubberHalf = (withHoles: boolean) => {
    const g = new THREE.Group();
    const endHood = new THREE.Mesh(rubberEndGeo, strapMat);
    endHood.position.set(0, -0.02, 0);
    endHood.castShadow = true;
    g.add(endHood);

    const springPin = new THREE.Mesh(springBarPinGeo, strapCenterLinkMat);
    springPin.position.set(0, -0.025, 2.21);
    g.add(springPin);

    const body = new THREE.Mesh(rubberHalfGeo, strapMat);
    body.castShadow = true;
    body.receiveShadow = true;
    g.add(body);

    if (withHoles) {
      const kMetal = new THREE.Mesh(keeperRingGeo, strapCenterLinkMat);
      const kp1 = sampleWristPoint(0.24);
      kMetal.position.set(0, kp1.y + Math.cos(kp1.pitch) * 0.02, kp1.z + Math.sin(kp1.pitch) * 0.02);
      kMetal.rotation.x = kp1.pitch;
      kMetal.scale.set(kp1.halfWidth / 0.415, 1.06, 1);
      g.add(kMetal);

      const kRubber = new THREE.Mesh(keeperRingGeo, strapMat);
      const kp2 = sampleWristPoint(0.39);
      kRubber.position.set(0, kp2.y + Math.cos(kp2.pitch) * 0.02, kp2.z + Math.sin(kp2.pitch) * 0.02);
      kRubber.rotation.x = kp2.pitch;
      kRubber.scale.set(kp2.halfWidth / 0.42, 1.06, 1);
      g.add(kRubber);

      const holes = new THREE.InstancedMesh(tangHoleGeo, darkHoleMat, 5);
      for (let hIdx = 0; hIdx < 5; hIdx++) {
        const hp = sampleWristPoint(0.56 + hIdx * 0.08);
        dummy.position.set(
          0,
          hp.y + Math.cos(hp.pitch) * 0.025,
          hp.z + Math.sin(hp.pitch) * 0.025
        );
        dummy.rotation.set(hp.pitch, 0, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        holes.setMatrixAt(hIdx, dummy.matrix);
      }
      holes.instanceMatrix.needsUpdate = true;
      holes.computeBoundingSphere();
      g.add(holes);
    } else {
      const bp = sampleWristPoint(0.95);
      const buckle = buildPinBuckle(strapCenterLinkMat);
      buckle.position.set(0, bp.y + Math.cos(bp.pitch) * 0.03, bp.z + Math.sin(bp.pitch) * 0.03);
      buckle.rotation.x = bp.pitch;
      g.add(buckle);
    }
    return g;
  };

  rubberBottomGroup.add(buildRubberHalf(true));
  const rubberTopInner = buildRubberHalf(false);
  rubberTopInner.rotation.y = Math.PI;
  rubberTopGroup.add(rubberTopInner);
  rubberStrapGroup.add(rubberBottomGroup, rubberTopGroup);
  layers.caseMiddle.add(rubberStrapGroup);

  // Style 3: Milanese Woven Stainless/Gold Mesh Bracelet (cylindrical end-tubes + curved wire mesh + clasp)
  const milaneseGroup = new THREE.Group();
  const milaneseBottomGroup = new THREE.Group();
  const milaneseTopGroup = new THREE.Group();
  const milaneseHalfGeo = track(createSweptStrapGeometry('milanese', 0.0, 1.0, 38));
  const endBarTubeGeo = track(crease(new THREE.CylinderGeometry(0.082, 0.082, 1.02, 24)));
  endBarTubeGeo.rotateZ(Math.PI / 2);

  const buildMilaneseHalf = (withClasp: boolean) => {
    const g = new THREE.Group();
    const endTube = new THREE.Mesh(endBarTubeGeo, strapCenterLinkMat);
    endTube.position.set(0, -0.04, 2.21);
    endTube.castShadow = true;
    g.add(endTube);

    const meshBody = new THREE.Mesh(milaneseHalfGeo, strapMat);
    meshBody.castShadow = true;
    meshBody.receiveShadow = true;
    g.add(meshBody);

    if (withClasp) {
      const cp = sampleWristPoint(0.86);
      const clasp = buildFoldingClasp(strapMat, strapCenterLinkMat);
      clasp.position.set(0, cp.y + Math.cos(cp.pitch) * 0.025, cp.z + Math.sin(cp.pitch) * 0.025);
      clasp.rotation.x = cp.pitch;
      clasp.scale.set(0.95, 0.85, 0.82);
      g.add(clasp);
    }
    return g;
  };

  milaneseBottomGroup.add(buildMilaneseHalf(true));
  const milaneseTopInner = buildMilaneseHalf(false);
  milaneseTopInner.rotation.y = Math.PI;
  milaneseTopGroup.add(milaneseTopInner);
  milaneseGroup.add(milaneseBottomGroup, milaneseTopGroup);
  layers.caseMiddle.add(milaneseGroup);

  // Style 4: Articulated Tapered 3-Link Oyster Sport Bracelet (Curved Solid End-Links + Pillowed D-Links + Screw Pins + Oysterlock Clasp)
  const braceletGroup = new THREE.Group();
  const oysterBottomGroup = new THREE.Group();
  const oysterTopGroup = new THREE.Group();
  const oysterOuterGeo = track(createPillowedLinkGeometry(0.305, 0.215, 0.145));
  const oysterCenterGeo = track(createPillowedLinkGeometry(0.39, 0.22, 0.155));
  const linkScrewPinGeo = track(crease(new THREE.CylinderGeometry(0.022, 0.022, 0.03, 12)));
  linkScrewPinGeo.rotateZ(Math.PI / 2);

  const buildOysterHalf = (withClasp: boolean) => {
    const g = new THREE.Group();

    // Flush Curved Solid End-Link hugging watch case
    const selOuter = new THREE.Mesh(endLinkOuterGeo, strapMat);
    selOuter.position.set(0, -0.02, 0);
    selOuter.castShadow = true;

    const selCenter = new THREE.Mesh(endLinkCenterHoodGeo, strapCenterLinkMat);
    selCenter.position.set(0, -0.017, 0);
    selCenter.castShadow = true;

    const lugPin = new THREE.Mesh(springBarPinGeo, strapCenterLinkMat);
    lugPin.position.set(0, -0.03, 2.22);
    g.add(selOuter, selCenter, lugPin);

    const linkCount = 8;
    for (let idx = 0; idx < linkCount; idx++) {
      const t = 0.06 + (idx / (linkCount - 1)) * 0.88;
      const { y, z, pitch, halfWidth } = sampleWristPoint(t);
      const rowScale = halfWidth / 0.505;
      const linkRow = new THREE.Group();
      linkRow.position.set(0, y, z);
      linkRow.rotation.x = pitch;
      linkRow.scale.set(rowScale, 1, 1);

      const leftL = new THREE.Mesh(oysterOuterGeo, strapMat);
      leftL.position.x = -0.345;
      leftL.castShadow = true;
      const rightL = new THREE.Mesh(oysterOuterGeo, strapMat);
      rightL.position.x = 0.345;
      rightL.castShadow = true;
      const centerL = new THREE.Mesh(oysterCenterGeo, strapCenterLinkMat);
      centerL.castShadow = true;
      linkRow.add(leftL, rightL, centerL);

      // Visible machined screw pins on removable sizing links
      if (idx >= 3 && idx <= 6) {
        const pinL = new THREE.Mesh(linkScrewPinGeo, strapCenterLinkMat);
        pinL.position.set(-0.495, 0, 0);
        const pinR = new THREE.Mesh(linkScrewPinGeo, strapCenterLinkMat);
        pinR.position.set(0.495, 0, 0);
        linkRow.add(pinL, pinR);
      }
      g.add(linkRow);
    }

    if (withClasp) {
      const cp = sampleWristPoint(0.84);
      const clasp = buildFoldingClasp(strapMat, strapCenterLinkMat);
      clasp.position.set(0, cp.y + Math.cos(cp.pitch) * 0.035, cp.z + Math.sin(cp.pitch) * 0.035);
      clasp.rotation.x = cp.pitch;
      g.add(clasp);
    }
    return g;
  };

  oysterBottomGroup.add(buildOysterHalf(true));
  const oysterTopInner = buildOysterHalf(false);
  oysterTopInner.rotation.y = Math.PI;
  oysterTopGroup.add(oysterTopInner);
  braceletGroup.add(oysterBottomGroup, oysterTopGroup);
  layers.caseMiddle.add(braceletGroup);

  // Style 5: Articulated Tapered 5-Link Jubilee Dress Bracelet (5-Piece End-Links + Short-Pitch Rounded Links + Clasp)
  const jubileeGroup = new THREE.Group();
  const jubileeBottomGroup = new THREE.Group();
  const jubileeTopGroup = new THREE.Group();
  const jubileeOuterGeo = track(createPillowedLinkGeometry(0.22, 0.16, 0.13));
  const jubileeInnerGeo = track(createPillowedLinkGeometry(0.16, 0.165, 0.145));

  const buildJubileeHalf = (withClasp: boolean) => {
    const g = new THREE.Group();

    const selOuter = new THREE.Mesh(endLinkOuterGeo, strapMat);
    selOuter.position.set(0, -0.02, 0);
    selOuter.castShadow = true;
    const selCenter = new THREE.Mesh(endLinkCenterHoodGeo, strapCenterLinkMat);
    selCenter.position.set(0, -0.017, 0);
    selCenter.castShadow = true;
    const lugPin = new THREE.Mesh(springBarPinGeo, strapCenterLinkMat);
    lugPin.position.set(0, -0.03, 2.22);
    g.add(selOuter, selCenter, lugPin);

    const linkCount = 11;
    for (let idx = 0; idx < linkCount; idx++) {
      const t = 0.05 + (idx / (linkCount - 1)) * 0.9;
      const { y, z, pitch, halfWidth } = sampleWristPoint(t);
      const rowScale = halfWidth / 0.505;
      const linkRow = new THREE.Group();
      linkRow.position.set(0, y, z);
      linkRow.rotation.x = pitch;
      linkRow.scale.set(rowScale, 1, 1);

      const jOutL = new THREE.Mesh(jubileeOuterGeo, strapMat);
      jOutL.position.x = -0.39;
      jOutL.castShadow = true;
      const jOutR = new THREE.Mesh(jubileeOuterGeo, strapMat);
      jOutR.position.x = 0.39;
      jOutR.castShadow = true;
      const jInL = new THREE.Mesh(jubileeInnerGeo, strapCenterLinkMat);
      jInL.position.x = -0.178;
      jInL.castShadow = true;
      const jInM = new THREE.Mesh(jubileeInnerGeo, strapCenterLinkMat);
      jInM.position.x = 0;
      jInM.castShadow = true;
      const jInR = new THREE.Mesh(jubileeInnerGeo, strapCenterLinkMat);
      jInR.position.x = 0.178;
      jInR.castShadow = true;

      linkRow.add(jOutL, jOutR, jInL, jInM, jInR);
      g.add(linkRow);
    }

    if (withClasp) {
      const cp = sampleWristPoint(0.84);
      const clasp = buildFoldingClasp(strapMat, strapCenterLinkMat);
      clasp.position.set(0, cp.y + Math.cos(cp.pitch) * 0.03, cp.z + Math.sin(cp.pitch) * 0.03);
      clasp.rotation.x = cp.pitch;
      clasp.scale.set(0.92, 0.85, 0.85);
      g.add(clasp);
    }
    return g;
  };

  jubileeBottomGroup.add(buildJubileeHalf(true));
  const jubileeTopInner = buildJubileeHalf(false);
  jubileeTopInner.rotation.y = Math.PI;
  jubileeTopGroup.add(jubileeTopInner);
  jubileeGroup.add(jubileeBottomGroup, jubileeTopGroup);
  layers.caseMiddle.add(jubileeGroup);

  // ==========================================================
  // 2. EXHIBITION CASEBACK & ROTATING 22K GOLD OSCILLATING ROTOR
  // ==========================================================
  const casebackGeo = track(
    crease(
      new THREE.LatheGeometry(
        [
          new THREE.Vector2(1.38, -0.31),
          new THREE.Vector2(1.38, -0.4),
          new THREE.Vector2(1.44, -0.42),
          new THREE.Vector2(1.9, -0.42),
          new THREE.Vector2(2.04, -0.33),
          new THREE.Vector2(1.76, -0.31),
          new THREE.Vector2(1.38, -0.31),
        ],
        128
      ),
      CREASE_RAD
    )
  );
  layers.caseback.add(new THREE.Mesh(casebackGeo, caseMat));

  // Engraved Exhibition Caseback Ring (faces straight downward -Y so crisp from underneath!)
  let casebackRingTex = track(
    createCasebackRingTexture(initialFinish, initialComplication, maxAnisotropy)
  );
  const casebackRingMat = track(
    new THREE.MeshStandardMaterial({
      map: casebackRingTex,
      metalness: 0.72,
      roughness: 0.28,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    })
  );
  const casebackRingGeo = track(new THREE.RingGeometry(1.44, 1.88, 96));
  casebackRingGeo.rotateX(Math.PI / 2);
  const casebackRingMesh = new THREE.Mesh(casebackRingGeo, casebackRingMat);
  casebackRingMesh.position.y = -0.422;
  layers.caseback.add(casebackRingMesh);

  // 6 Caseback Screws proud on the rear caseback bezel
  const cbScrewGeo = track(crease(new THREE.CylinderGeometry(0.055, 0.055, 0.024, 16)));
  const cbScrews = new THREE.InstancedMesh(cbScrewGeo, steelGearMat, 6);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    dummy.position.set(Math.cos(a) * 1.67, -0.422, Math.sin(a) * 1.67);
    dummy.rotation.set(0, 0, 0);
    dummy.updateMatrix();
    cbScrews.setMatrixAt(i, dummy.matrix);
  }
  cbScrews.instanceMatrix.needsUpdate = true;
  cbScrews.computeBoundingSphere();
  layers.caseback.add(cbScrews);

  const casebackGlassGeo = track(new THREE.CylinderGeometry(1.4, 1.4, 0.036, 96));
  const casebackGlass = new THREE.Mesh(casebackGlassGeo, sapphireMat);
  casebackGlass.position.y = -0.37;
  casebackGlass.renderOrder = 9;
  layers.caseback.add(casebackGlass);

  const rotorGroup = new THREE.Group();
  rotorGroup.position.y = -0.25;
  const rotorShape = new THREE.Shape();
  rotorShape.absarc(0, 0, 1.36, -Math.PI * 0.45, Math.PI * 0.45, false);
  rotorShape.lineTo(0.2, 0.14);
  rotorShape.absarc(0, 0, 0.24, Math.PI * 0.45, -Math.PI * 0.45, true);
  rotorShape.closePath();

  const rotorGeo = track(
    crease(
      new THREE.ExtrudeGeometry(rotorShape, {
        depth: 0.04,
        bevelEnabled: true,
        bevelThickness: 0.01,
        bevelSize: 0.01,
        bevelSegments: 1,
        curveSegments: 48,
      })
    )
  );
  rotorGeo.rotateX(-Math.PI / 2);
  const rotorBody = new THREE.Mesh(rotorGeo, brassGearMat);
  const rotorHub = new THREE.Mesh(
    track(crease(new THREE.CylinderGeometry(0.22, 0.22, 0.075, 32))),
    steelGearMat
  );
  const rotorRuby = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.08, 0.08, 0.085, 24)),
    rubyMat
  );
  rotorGroup.add(rotorBody, rotorHub, rotorRuby);
  layers.movement.add(rotorGroup);

  // ==========================================================
  // 3. MECHANICAL CALIBRE, UNDERSIDE GENEVA BRIDGE & GEAR TRAIN
  // ==========================================================
  const mainplateGeo = track(crease(new THREE.CylinderGeometry(1.7, 1.7, 0.1, 96)));
  const mainplate = new THREE.Mesh(mainplateGeo, mainplateMat);
  mainplate.position.y = -0.12;
  layers.movement.add(mainplate);

  // Underside Côtes de Genève exhibition movement disk facing -Y (visible through caseback crystal!)
  const rearBridgeGeo = track(new THREE.CircleGeometry(1.52, 64));
  rearBridgeGeo.rotateX(Math.PI / 2);
  const rearBridgeMesh = new THREE.Mesh(rearBridgeGeo, movementBridgeMat);
  rearBridgeMesh.position.y = -0.174;
  layers.movement.add(rearBridgeMesh);

  const rearJewelGeo = track(new THREE.CylinderGeometry(0.06, 0.06, 0.025, 24));
  const rearJewels = new THREE.InstancedMesh(rearJewelGeo, rubyMat, 4);
  [
    [-0.65, -0.18, -0.52],
    [0.65, -0.18, -0.52],
    [-0.82, -0.18, 0.42],
    [0.82, -0.18, 0.42],
  ].forEach(([rx, ry, rz], idx) => {
    dummy.position.set(rx, ry, rz);
    dummy.rotation.set(0, 0, 0);
    dummy.updateMatrix();
    rearJewels.setMatrixAt(idx, dummy.matrix);
  });
  rearJewels.instanceMatrix.needsUpdate = true;
  rearJewels.computeBoundingSphere();
  layers.movement.add(rearJewels);

  const rearScrewGeo = track(new THREE.CylinderGeometry(0.042, 0.042, 0.024, 20));
  const rearScrews = new THREE.InstancedMesh(rearScrewGeo, bluedSteelMat, 5);
  [
    [0, -0.18, -1.12],
    [-1.08, -0.18, -0.1],
    [1.08, -0.18, -0.1],
    [-0.45, -0.18, 0.96],
    [0.45, -0.18, 0.96],
  ].forEach(([sx, sy, sz], idx) => {
    dummy.position.set(sx, sy, sz);
    dummy.rotation.set(0, 0, 0);
    dummy.updateMatrix();
    rearScrews.setMatrixAt(idx, dummy.matrix);
  });
  rearScrews.instanceMatrix.needsUpdate = true;
  rearScrews.computeBoundingSphere();
  layers.movement.add(rearScrews);

  const bridgeShape = new THREE.Shape();
  bridgeShape.absarc(0, 0, 1.62, -0.32, Math.PI + 0.32, false);
  bridgeShape.quadraticCurveTo(-0.7, 0.05, 0, 0.18);
  bridgeShape.quadraticCurveTo(0.7, 0.05, Math.cos(-0.32) * 1.62, Math.sin(-0.32) * 1.62);
  const bridgeGeo = track(
    crease(
      new THREE.ExtrudeGeometry(bridgeShape, {
        depth: 0.07,
        bevelEnabled: true,
        bevelThickness: 0.015,
        bevelSize: 0.015,
        bevelSegments: 1,
        curveSegments: 48,
      })
    )
  );
  bridgeGeo.rotateX(-Math.PI / 2);
  const upperBridge = new THREE.Mesh(bridgeGeo, movementBridgeMat);
  upperBridge.position.y = -0.02;
  layers.movement.add(upperBridge);

  const gearBarrel = new THREE.Mesh(
    track(createGearGeometry(0.56, 0.42, 32, 0.06, 6)),
    steelGearMat
  );
  gearBarrel.position.set(-0.56, 0.06, -0.58);
  layers.movement.add(gearBarrel);

  const gearCenter = new THREE.Mesh(
    track(createGearGeometry(0.46, 0.34, 26, 0.055, 5)),
    brassGearMat
  );
  gearCenter.position.set(0, 0.065, 0);
  layers.movement.add(gearCenter);

  const gearThird = new THREE.Mesh(
    track(createGearGeometry(0.36, 0.25, 20, 0.05, 5)),
    brassGearMat
  );
  gearThird.position.set(0.62, 0.06, -0.44);
  layers.movement.add(gearThird);

  const gearFourth = new THREE.Mesh(
    track(createGearGeometry(0.28, 0.18, 16, 0.05, 4)),
    steelGearMat
  );
  gearFourth.position.set(0.56, 0.065, 0.18);
  layers.movement.add(gearFourth);

  const jewelGeo = track(new THREE.CylinderGeometry(0.055, 0.055, 0.03, 24));
  const jewelPositions: Array<[number, number, number]> = [
    [-0.56, 0.095, -0.58],
    [0, 0.095, 0],
    [0.62, 0.095, -0.44],
    [0.56, 0.095, 0.18],
    [-0.68, 0.06, 0.15],
  ];
  const jewels = new THREE.InstancedMesh(jewelGeo, rubyMat, jewelPositions.length);
  jewelPositions.forEach(([x, y, z], idx) => {
    dummy.position.set(x, y, z);
    dummy.rotation.set(0, 0, 0);
    dummy.updateMatrix();
    jewels.setMatrixAt(idx, dummy.matrix);
  });
  jewels.instanceMatrix.needsUpdate = true;
  jewels.computeBoundingSphere();
  layers.movement.add(jewels);

  const screwGeo = track(crease(new THREE.CylinderGeometry(0.038, 0.038, 0.025, 20)));
  const screwPositions: Array<[number, number, number]> = [
    [-1.15, 0.065, -0.6],
    [1.15, 0.065, -0.6],
    [-0.95, 0.065, -1.05],
    [0.95, 0.065, -1.05],
    [0, 0.065, -1.32],
    [-1.25, 0.065, 0.1],
    [1.25, 0.065, 0.1],
  ];
  const screws = new THREE.InstancedMesh(screwGeo, bluedSteelMat, screwPositions.length);
  screwPositions.forEach(([x, y, z], idx) => {
    dummy.position.set(x, y, z);
    dummy.rotation.set(0, 0, 0);
    dummy.updateMatrix();
    screws.setMatrixAt(idx, dummy.matrix);
  });
  screws.instanceMatrix.needsUpdate = true;
  screws.computeBoundingSphere();
  layers.movement.add(screws);

  // ==========================================================
  // 4. FLYING TOURBILLON & OSCILLATING BALANCE ASSEMBLY
  // ==========================================================
  const tourbillonAnchor = new THREE.Group();
  tourbillonAnchor.position.set(0, 0.04, 0.72);
  layers.tourbillon.add(tourbillonAnchor);

  const tourbillonCarriage = new THREE.Group();
  tourbillonAnchor.add(tourbillonCarriage);

  const cageRingGeo = track(new THREE.TorusGeometry(0.42, 0.024, 20, 64));
  cageRingGeo.rotateX(Math.PI / 2);
  tourbillonCarriage.add(new THREE.Mesh(cageRingGeo, steelGearMat));

  const spokeGeo = track(new THREE.BoxGeometry(0.038, 0.02, 0.84));
  for (let i = 0; i < 3; i++) {
    const spoke = new THREE.Mesh(spokeGeo, steelGearMat);
    spoke.rotation.y = (i * Math.PI) / 3;
    spoke.position.y = 0.05;
    tourbillonCarriage.add(spoke);
  }

  const tourbJewel = new THREE.Mesh(jewelGeo, rubyMat);
  tourbJewel.position.y = 0.065;
  tourbillonCarriage.add(tourbJewel);

  const balanceWheel = new THREE.Group();
  balanceWheel.position.y = 0.015;
  tourbillonCarriage.add(balanceWheel);

  const balanceRimGeo = track(new THREE.TorusGeometry(0.31, 0.022, 18, 64));
  balanceRimGeo.rotateX(Math.PI / 2);
  balanceWheel.add(new THREE.Mesh(balanceRimGeo, brassGearMat));
  balanceWheel.add(new THREE.Mesh(track(new THREE.BoxGeometry(0.6, 0.016, 0.026)), brassGearMat));

  const spiralPoints: THREE.Vector3[] = [];
  const turns = 4.2;
  const ptsCount = 120;
  for (let i = 0; i <= ptsCount; i++) {
    const t = i / ptsCount;
    const angle = t * Math.PI * 2 * turns;
    const r = 0.04 + t * 0.18;
    spiralPoints.push(new THREE.Vector3(Math.cos(angle) * r, 0.032, Math.sin(angle) * r));
  }
  const spiralCurve = new THREE.CatmullRomCurve3(spiralPoints);
  const hairspringGeo = track(new THREE.TubeGeometry(spiralCurve, 96, 0.0055, 8, false));
  const hairspring = new THREE.Mesh(hairspringGeo, bluedSteelMat);
  tourbillonCarriage.add(hairspring);

  const escapeGeo = track(createGearGeometry(0.16, 0.1, 15, 0.025, 3));
  const escapeWheel = new THREE.Mesh(escapeGeo, brassGearMat);
  escapeWheel.position.set(0.18, -0.02, 0.08);
  tourbillonCarriage.add(escapeWheel);

  // ==========================================================
  // 5. DIAL VARIANTS, SUBDIAL BEZELS & FACETED HOUR INDICES
  // ==========================================================
  const dialOpenShape = new THREE.Shape();
  dialOpenShape.absarc(0, 0, 1.56, 0, Math.PI * 2, false);
  const openHole = new THREE.Path();
  openHole.absarc(0, -0.72, 0.48, 0, Math.PI * 2, true);
  dialOpenShape.holes.push(openHole);
  const dialOpenGeo = track(
    new THREE.ExtrudeGeometry(dialOpenShape, { depth: 0.035, bevelEnabled: false, curveSegments: 96 })
  );
  normalizeCircularUvs(dialOpenGeo, 1.56);
  dialOpenGeo.rotateX(-Math.PI / 2);
  const dialOpenMesh = new THREE.Mesh(dialOpenGeo, dialMat);
  dialOpenMesh.position.y = 0.11;
  dialOpenMesh.receiveShadow = true;
  layers.dial.add(dialOpenMesh);

  const dialSolidShape = new THREE.Shape();
  dialSolidShape.absarc(0, 0, 1.56, 0, Math.PI * 2, false);
  const dialSolidGeo = track(
    new THREE.ExtrudeGeometry(dialSolidShape, { depth: 0.035, bevelEnabled: false, curveSegments: 96 })
  );
  normalizeCircularUvs(dialSolidGeo, 1.56);
  dialSolidGeo.rotateX(-Math.PI / 2);
  const dialSolidMesh = new THREE.Mesh(dialSolidGeo, dialMat);
  dialSolidMesh.position.y = 0.11;
  dialSolidMesh.receiveShadow = true;
  layers.dial.add(dialSolidMesh);

  const skelGroup = new THREE.Group();
  const skelOuterShape = new THREE.Shape();
  skelOuterShape.absarc(0, 0, 1.56, 0, Math.PI * 2, false);
  const skelCutout = new THREE.Path();
  skelCutout.absarc(0, 0, 1.24, 0, Math.PI * 2, true);
  skelOuterShape.holes.push(skelCutout);
  const skelRingGeo = track(
    crease(
      new THREE.ExtrudeGeometry(skelOuterShape, {
        depth: 0.035,
        bevelEnabled: true,
        bevelThickness: 0.008,
        bevelSize: 0.008,
        bevelSegments: 1,
        curveSegments: 96,
      })
    )
  );
  skelRingGeo.rotateX(-Math.PI / 2);
  const skelRing = new THREE.Mesh(skelRingGeo, mainplateMat);
  skelRing.position.y = 0.11;
  skelGroup.add(skelRing);
  for (let i = 0; i < 6; i++) {
    const spoke = new THREE.Mesh(track(new THREE.BoxGeometry(0.06, 0.03, 2.5)), mainplateMat);
    spoke.rotation.y = (i * Math.PI) / 6;
    spoke.position.y = 0.115;
    skelGroup.add(spoke);
  }
  layers.dial.add(skelGroup);

  // Moonphase Disc & Aperture
  const moonphaseGroup = new THREE.Group();
  const moonDiscGeo = track(new THREE.CylinderGeometry(0.46, 0.46, 0.025, 64));
  const moonphaseDisc = new THREE.Mesh(moonDiscGeo, moonDiscMat);
  moonphaseDisc.position.set(0, 0.135, 0.68);
  moonphaseGroup.add(moonphaseDisc);

  const moonMaskShape = new THREE.Shape();
  moonMaskShape.absarc(0, 0, 0.48, 0, Math.PI * 2, false);
  const moonAperture = new THREE.Path();
  moonAperture.absarc(0, 0.12, 0.34, 0, Math.PI, false);
  moonAperture.quadraticCurveTo(-0.18, 0.05, 0, 0.15);
  moonAperture.quadraticCurveTo(0.18, 0.05, 0.34, 0.12);
  moonMaskShape.holes.push(moonAperture);
  const moonMaskGeo = track(
    crease(
      new THREE.ExtrudeGeometry(moonMaskShape, {
        depth: 0.02,
        bevelEnabled: true,
        bevelThickness: 0.006,
        bevelSize: 0.006,
        bevelSegments: 1,
      })
    )
  );
  moonMaskGeo.rotateX(-Math.PI / 2);
  const moonMask = new THREE.Mesh(moonMaskGeo, indexMat);
  moonMask.position.set(0, 0.15, 0.68);
  moonphaseGroup.add(moonMask);
  layers.dial.add(moonphaseGroup);

  // Polished 3D Metallic Subdial Rings for Chronograph (3 & 9 o'clock)
  const chronoRingsGroup = new THREE.Group();
  const subRingGeo = track(new THREE.TorusGeometry(0.36, 0.016, 16, 64));
  subRingGeo.rotateX(Math.PI / 2);
  [-0.58, 0.58].forEach((sx) => {
    const ring = new THREE.Mesh(subRingGeo, indexMat);
    ring.position.set(sx, 0.148, 0);
    chronoRingsGroup.add(ring);
  });
  layers.dial.add(chronoRingsGroup);

  // Polished 6 o'clock Aperture Ring (Tourbillon / Skeleton)
  const apertureRingGeo = track(new THREE.TorusGeometry(0.48, 0.024, 20, 64));
  apertureRingGeo.rotateX(Math.PI / 2);
  const apertureRing = new THREE.Mesh(apertureRingGeo, bezelMat);
  apertureRing.position.set(0, 0.145, 0.72);
  layers.dial.add(apertureRing);

  // Sloped Outer Chapter Ring
  const chapterShape = new THREE.Shape();
  chapterShape.absarc(0, 0, 1.77, 0, Math.PI * 2, false);
  const chapterInner = new THREE.Path();
  chapterInner.absarc(0, 0, 1.48, 0, Math.PI * 2, true);
  chapterShape.holes.push(chapterInner);

  const chapterGeo = track(
    crease(
      new THREE.ExtrudeGeometry(chapterShape, {
        depth: 0.05,
        bevelEnabled: true,
        bevelThickness: 0.014,
        bevelSize: 0.014,
        bevelSegments: 1,
        curveSegments: 96,
      })
    )
  );
  normalizeCircularUvs(chapterGeo, 1.77);
  chapterGeo.rotateX(-Math.PI / 2);
  const chapterMesh = new THREE.Mesh(chapterGeo, chapterMat);
  chapterMesh.position.y = 0.13;
  layers.dial.add(chapterMesh);

  // Faceted Diamond-Cut Baton Hour Indices + Super-LumiNova Inlays
  const batonGeo = track(createFacetedBatonGeometry());
  const lumeInlayGeo = track(new THREE.BoxGeometry(0.024, 0.014, 0.16));
  const batonIndices = [0, 1, 2, 3, 4, 5, 7, 8, 9, 10, 11];
  const batons = new THREE.InstancedMesh(batonGeo, indexMat, batonIndices.length);
  const lumeInlays = new THREE.InstancedMesh(lumeInlayGeo, lumeMat, batonIndices.length);
  batonIndices.forEach((hourIdx, idx) => {
    const angle = (hourIdx / 12) * Math.PI * 2;
    const radius = 1.3;
    dummy.position.set(Math.sin(angle) * radius, 0.155, -Math.cos(angle) * radius);
    dummy.rotation.set(0, -angle, 0);
    dummy.scale.set(hourIdx === 0 ? 1.45 : 1, 1, hourIdx === 0 ? 1.15 : 1);
    dummy.updateMatrix();
    batons.setMatrixAt(idx, dummy.matrix);

    dummy.position.set(Math.sin(angle) * radius, 0.184, -Math.cos(angle) * radius);
    dummy.scale.set(hourIdx === 0 ? 1.3 : 1, 1, hourIdx === 0 ? 1.1 : 1);
    dummy.updateMatrix();
    lumeInlays.setMatrixAt(idx, dummy.matrix);
  });
  batons.instanceMatrix.needsUpdate = true;
  batons.computeBoundingSphere();
  lumeInlays.instanceMatrix.needsUpdate = true;
  lumeInlays.computeBoundingSphere();
  layers.dial.add(batons, lumeInlays);

  const sixOClockBaton = new THREE.Mesh(batonGeo, indexMat);
  sixOClockBaton.position.set(0, 0.155, 1.3);
  layers.dial.add(sixOClockBaton);

  // ==========================================================
  // 6. PITCHED FACETED DAUPHINE HANDS & COMPLICATION SUB-HANDS
  // ==========================================================
  const hourHand = new THREE.Mesh(
    track(createPitchedDauphineHandGeometry(0.92, 0.125, 0.18, 0.036)),
    handMat
  );
  hourHand.position.y = 0.21;
  hourHand.castShadow = true;
  const hourLume = new THREE.Mesh(track(new THREE.BoxGeometry(0.024, 0.012, 0.56)), lumeMat);
  hourLume.position.set(0, 0.028, -0.44);
  hourHand.add(hourLume);
  layers.hands.add(hourHand);

  const minuteHand = new THREE.Mesh(
    track(createPitchedDauphineHandGeometry(1.34, 0.095, 0.22, 0.032)),
    handMat
  );
  minuteHand.position.y = 0.252;
  minuteHand.castShadow = true;
  const minuteLume = new THREE.Mesh(track(new THREE.BoxGeometry(0.018, 0.011, 0.86)), lumeMat);
  minuteLume.position.set(0, 0.025, -0.64);
  minuteHand.add(minuteLume);
  layers.hands.add(minuteHand);

  const gmtHand = new THREE.Mesh(
    track(createPitchedDauphineHandGeometry(1.22, 0.068, 0.24, 0.025)),
    secondHandMat
  );
  gmtHand.position.y = 0.192;
  const gmtLume = new THREE.Mesh(track(new THREE.BoxGeometry(0.032, 0.01, 0.14)), lumeMat);
  gmtLume.position.set(0, 0.02, -0.96);
  gmtHand.add(gmtLume);
  layers.hands.add(gmtHand);

  const secondHandGroup = new THREE.Group();
  secondHandGroup.position.y = 0.292;
  secondHandGroup.add(
    new THREE.Mesh(
      track(createPitchedDauphineHandGeometry(1.42, 0.028, 0.34, 0.018)),
      secondHandMat
    )
  );
  const secondLume = new THREE.Mesh(track(new THREE.CylinderGeometry(0.024, 0.024, 0.01, 16)), lumeMat);
  secondLume.position.set(0, 0.016, -1.04);
  secondHandGroup.add(secondLume);
  const centerPin = new THREE.Mesh(
    track(crease(new THREE.CylinderGeometry(0.065, 0.072, 0.11, 32))),
    bezelMat
  );
  centerPin.position.y = -0.04;
  secondHandGroup.add(centerPin);
  layers.hands.add(secondHandGroup);

  const subHandGeo = track(createPitchedDauphineHandGeometry(0.26, 0.028, 0.06, 0.014));
  const chronoLeftHand = new THREE.Mesh(subHandGeo, secondHandMat);
  chronoLeftHand.position.set(-0.58, 0.165, 0);
  layers.hands.add(chronoLeftHand);

  const chronoRightHand = new THREE.Mesh(subHandGeo, secondHandMat);
  chronoRightHand.position.set(0.58, 0.165, 0);
  layers.hands.add(chronoRightHand);

  const smallSecondHand = new THREE.Mesh(subHandGeo, handMat);
  smallSecondHand.position.set(0, 0.165, 0.56);
  layers.hands.add(smallSecondHand);

  // ==========================================================
  // 7. DOMED SAPPHIRE CRYSTAL
  // ==========================================================
  const crystalProfile: THREE.Vector2[] = [];
  const cSteps = 24;
  for (let i = 0; i <= cSteps; i++) {
    const t = i / cSteps;
    const r = t * 1.8;
    const y = 0.44 - Math.pow(t, 2.2) * 0.06;
    crystalProfile.push(new THREE.Vector2(r, y));
  }
  const crystalGeo = track(new THREE.LatheGeometry(crystalProfile, 96));
  const crystalMesh = new THREE.Mesh(crystalGeo, sapphireMat);
  crystalMesh.renderOrder = 10;
  layers.crystal.add(crystalMesh);

  // ==========================================================
  // 8. INTERACTIVE CALLOUT ANCHORS & PART TAGGING
  // ==========================================================
  const tagPart = (obj: THREE.Object3D, partId: WatchPartId) => {
    obj.traverse((child) => {
      child.userData.partId = partId;
    });
  };
  tagPart(crystalMesh, 'crystal');
  tagPart(classicBezelMesh, 'bezel');
  tagPart(diverBezelGroup, 'bezel');
  tagPart(layers.hands, 'hands');
  tagPart(layers.dial, 'dial');
  tagPart(tourbillonAnchor, 'tourbillon');
  tagPart(upperBridge, 'gears');
  tagPart(gearBarrel, 'gears');
  tagPart(gearCenter, 'gears');
  tagPart(gearThird, 'gears');
  tagPart(gearFourth, 'gears');
  tagPart(layers.caseback, 'rotor');
  tagPart(rotorGroup, 'rotor');
  tagPart(crownGroup, 'crown');

  const mkAnchor = (parent: THREE.Object3D, x: number, y: number, z: number) => {
    const anchor = new THREE.Object3D();
    anchor.position.set(x, y, z);
    parent.add(anchor);
    return anchor;
  };

  const partAnchors: Record<WatchPartId, THREE.Object3D> = {
    crystal: mkAnchor(layers.crystal, -0.7, 0.44, 0.5),
    bezel: mkAnchor(classicBezelMesh, 1.55, 0.42, 1.15),
    hands: mkAnchor(layers.hands, -1.05, 0.28, -0.45),
    dial: mkAnchor(layers.dial, -1.42, 0.16, 0.45),
    tourbillon: mkAnchor(tourbillonAnchor, 0, 0.12, 0.25),
    gears: mkAnchor(gearBarrel, 0.22, 0.12, -0.15),
    rotor: mkAnchor(rotorGroup, 0.98, -0.06, 0),
    crown: mkAnchor(crownGroup, 0, 0.24, 0),
  };

  const lumeBaseColor = new THREE.Color(0xf4f1df);
  const lumeGlowColor = new THREE.Color(0xdcfce7);
  const lumeEmissiveDay = new THREE.Color(0x5ae8a8);
  const lumeEmissiveNight = new THREE.Color(0x2cf29c);

  function setLumeIntensity(amount: number) {
    const t = THREE.MathUtils.clamp(amount, 0, 1);
    lumeMat.color.lerpColors(lumeBaseColor, lumeGlowColor, t);
    lumeMat.emissive.lerpColors(lumeEmissiveDay, lumeEmissiveNight, t);
    lumeMat.emissiveIntensity = THREE.MathUtils.lerp(0.08, 3.3, t);
    rubyMat.emissiveIntensity = THREE.MathUtils.lerp(0.35, 0.85, t);
  }

  // ==========================================================
  // DYNAMIC MODEL, COMPLICATION & BRACELET SWITCHER
  // ==========================================================
  function applyConfiguration(
    finish: WatchFinishConfig,
    complication: WatchComplicationType,
    braceletStyle?: BraceletStyleId,
    braceletMaterial?: BraceletMaterialId
  ) {
    caseMat.color.setHex(finish.caseColor);
    caseMat.metalness = finish.caseMetalness;
    caseMat.roughness = finish.caseRoughness;

    bezelMat.color.setHex(finish.bezelColor);
    bezelMat.metalness = finish.caseMetalness;
    bezelMat.roughness = Math.max(0.06, finish.caseRoughness - 0.07);

    const defaults = getDefaultBraceletForFinish(finish.id);
    const activeStyleId = braceletStyle ?? defaults.style;
    const activeMatId = braceletMaterial ?? defaults.material;
    const styleDef = BRACELET_STYLES.find((s) => s.id === activeStyleId) ?? BRACELET_STYLES[0];
    const matDef = BRACELET_MATERIALS.find((m) => m.id === activeMatId) ?? BRACELET_MATERIALS[0];

    const isMetal = styleDef.kind === 'metal';
    const isMatchCase = matDef.id === 'match-case';
    const outerColor = isMetal
      ? isMatchCase
        ? finish.caseColor
        : matDef.metalColorHex
      : isMatchCase
        ? finish.strapColor
        : matDef.strapColorHex;

    strapMat.color.setHex(outerColor);
    strapMat.metalness = isMetal ? (matDef.id === 'obsidian-dlc' ? 0.84 : 0.94) : 0.04;
    strapMat.roughness = isMetal ? styleDef.roughness : styleDef.id === 'alligator' ? 0.54 : 0.64;
    strapMat.anisotropy = isMetal && styleDef.id !== 'milanese' ? 0.72 : 0;
    strapMat.clearcoat = isMetal ? 0.22 : styleDef.id === 'alligator' ? 0.16 : 0.04;
    strapMat.clearcoatRoughness = styleDef.id === 'alligator' ? 0.34 : 0.18;
    if (styleDef.id === 'milanese') {
      strapMat.bumpMap = milaneseBump;
      strapMat.bumpScale = 0.026;
    } else if (styleDef.id === 'fkm-rubber') {
      strapMat.bumpMap = rubberBump;
      strapMat.bumpScale = 0.024;
    } else if (isMetal) {
      strapMat.bumpMap = brushedBump;
      strapMat.bumpScale = 0.005;
    } else {
      strapMat.bumpMap = leatherBump;
      strapMat.bumpScale = 0.026;
    }
    strapMat.needsUpdate = true;

    const centerColor = matDef.centerColorHex ?? (isMetal ? outerColor : finish.caseColor);
    strapCenterLinkMat.color.setHex(centerColor);
    strapCenterLinkMat.metalness = 0.96;
    strapCenterLinkMat.roughness = matDef.id === 'obsidian-dlc' ? 0.22 : 0.09;
    stitchMat.color.setHex(matDef.id === 'two-tone-gold' ? 0xd99b52 : 0xc8b99e);

    braceletGroup.visible = styleDef.id === 'oyster';
    jubileeGroup.visible = styleDef.id === 'jubilee';
    milaneseGroup.visible = styleDef.id === 'milanese';
    leatherStrapGroup.visible = styleDef.id === 'alligator';
    rubberStrapGroup.visible = styleDef.id === 'fkm-rubber';

    handMat.color.setHex(finish.handColor);
    secondHandMat.color.setHex(finish.secondHandColor);
    indexMat.color.setHex(finish.indexColor);

    const isTourbillon = complication === 'tourbillon';
    const isSkeleton = complication === 'skeleton';
    const isChrono = complication === 'chronograph';
    const isDiver = complication === 'diver';
    const isGmt = complication === 'gmt';
    const isMoonphase = complication === 'moonphase';
    const isDress = complication === 'dress';

    classicBezelMesh.visible = !isDiver && !isGmt;
    diverBezelGroup.visible = isDiver || isGmt;
    chronoPushersGroup.visible = isChrono;
    chronoRingsGroup.visible = isChrono;

    dialOpenMesh.visible = isTourbillon;
    skelGroup.visible = isSkeleton;
    dialSolidMesh.visible = !isTourbillon && !isSkeleton;
    apertureRing.visible = isTourbillon || isSkeleton;
    layers.tourbillon.visible = isTourbillon || isSkeleton;

    moonphaseGroup.visible = isMoonphase;
    gmtHand.visible = isGmt;
    chronoLeftHand.visible = isChrono;
    chronoRightHand.visible = isChrono;
    smallSecondHand.visible = isDress;
    secondHandGroup.visible = !isDress;
    sixOClockBaton.visible = isDiver || isGmt || isChrono;

    const oldDial = dialTex;
    dialTex = createDialTexture(finish, complication, maxAnisotropy);
    dialMat.map = dialTex;
    dialMat.needsUpdate = true;
    oldDial.dispose();

    const oldChapter = chapterTex;
    chapterTex = createChapterRingTexture(finish, complication, maxAnisotropy);
    chapterMat.map = chapterTex;
    chapterMat.needsUpdate = true;
    oldChapter.dispose();

    const oldInsert = bezelInsertTex;
    bezelInsertTex = createBezelInsertTexture(finish, complication, maxAnisotropy);
    diverInsertMat.map = bezelInsertTex;
    diverInsertMat.needsUpdate = true;
    oldInsert.dispose();

    const oldCbRing = casebackRingTex;
    casebackRingTex = createCasebackRingTexture(finish, complication, maxAnisotropy);
    casebackRingMat.map = casebackRingTex;
    casebackRingMat.needsUpdate = true;
    oldCbRing.dispose();
  }

  // Smooth staggered phase helper: smoothly maps p in [start, end] -> [0, 1]
  const phase = (p: number, start: number, end: number) => {
    const t = THREE.MathUtils.clamp((p - start) / (end - start), 0, 1);
    return t * t * (3 - 2 * t);
  };

  function updateAssembly(progress: number) {
    // 1. Whole-layer calm separation (kept well above the lower studio stand!)
    const pCrystal = phase(progress, 0.0, 0.45);
    const pHands = phase(progress, 0.08, 0.55);
    const pBezel = phase(progress, 0.05, 0.5);
    const pDial = phase(progress, 0.18, 0.65);
    const pTourb = phase(progress, 0.25, 0.72);
    const pGears = phase(progress, 0.3, 0.8);
    const pCaseback = phase(progress, 0.15, 0.65);
    const pSide = phase(progress, 0.2, 0.78);

    layers.crystal.position.y = pCrystal * 1.65;
    layers.hands.position.y = pHands * 0.92;
    layers.dial.position.y = pDial * 0.52;
    layers.tourbillon.position.y = pTourb * 0.18;
    layers.movement.position.y = pGears * -0.14;
    layers.caseMiddle.position.y = pCaseback * -0.34;
    layers.caseback.position.y = pCaseback * -0.82;

    // 2. Individual sub-part choreography so every watch piece visibly glides into place!
    classicBezelMesh.position.y = pBezel * 1.56;
    diverBezelGroup.position.y = pBezel * 1.56;

    crownGroup.position.x = 2.29 + pSide * 0.62;
    chronoPushersGroup.position.x = pSide * 0.42;

    const strapSep = pSide * 0.46;
    leatherBottomGroup.position.z = strapSep;
    leatherTopGroup.position.z = -strapSep;
    rubberBottomGroup.position.z = strapSep;
    rubberTopGroup.position.z = -strapSep;
    milaneseBottomGroup.position.z = strapSep;
    milaneseTopGroup.position.z = -strapSep;
    oysterBottomGroup.position.z = strapSep;
    oysterTopGroup.position.z = -strapSep;
    jubileeBottomGroup.position.z = strapSep;
    jubileeTopGroup.position.z = -strapSep;

    // Individual hand layers fan apart gently
    hourHand.position.y = 0.21 + pHands * 0.04;
    minuteHand.position.y = 0.252 + pHands * 0.15;
    gmtHand.position.y = 0.192 - pHands * 0.04;
    secondHandGroup.position.y = 0.292 + pHands * 0.28;

    // Individual movement components separate inside the calibre layer
    rotorGroup.position.y = -0.25 - pCaseback * 0.28;
    upperBridge.position.y = -0.02 + pGears * 0.16;
    gearBarrel.position.y = 0.06 + pGears * 0.26;
    gearCenter.position.y = 0.065 + pGears * 0.36;
    gearThird.position.y = 0.06 + pGears * 0.28;
    gearFourth.position.y = 0.065 + pGears * 0.4;
    tourbillonAnchor.position.y = 0.04 + pTourb * 0.3;

    // Chapter ring & indices hover delicately above the dial plate
    chapterMesh.position.y = 0.13 + pDial * 0.16;
    batons.position.y = pDial * 0.12;
    lumeInlays.position.y = pDial * 0.12;
  }

  applyConfiguration(
    initialFinish,
    initialComplication,
    initialBraceletStyle,
    initialBraceletMaterial
  );

  function dispose() {
    dialTex.dispose();
    chapterTex.dispose();
    bezelInsertTex.dispose();
    casebackRingTex.dispose();
    moonTex.dispose();
    disposables.forEach((d) => d.dispose());
  }

  return {
    root,
    layers,
    animatedParts: {
      hourHand,
      minuteHand,
      secondHand: secondHandGroup,
      gmtHand,
      chronoLeftHand,
      chronoRightHand,
      smallSecondHand,
      moonphaseDisc,
      diverBezelGroup,
      rotorGroup,
      tourbillonCarriage,
      balanceWheel,
      hairspring,
      escapeWheel,
      gearBarrel,
      gearCenter,
      gearThird,
      gearFourth,
    },
    partAnchors,
    setLumeIntensity,
    updateAssembly,
    applyConfiguration,
    dispose,
  };
}
