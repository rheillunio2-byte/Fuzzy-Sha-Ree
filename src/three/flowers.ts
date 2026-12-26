/** Procedural chenille (pipe-cleaner) flowers: a wire core wrapped in thousands of short fibres. */
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import type { FlowerType } from '../config/catalog';
import { lru } from '../lib/lru';

// fewer fibres on small screens keeps phones responsive
const DETAIL = typeof matchMedia !== 'undefined' && matchMedia('(max-width: 700px)').matches ? 0.7 : 1;

let seed = 7;
const rand = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;

function paint(g: THREE.BufferGeometry, shade: number) {
  const n = g.attributes.position.count;
  g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(n * 3).fill(shade), 3));
}

/** One fuzzy wire along a path. */
export function chenille(points: THREE.Vector3[], radius = 0.045, closed = false, density = 1): THREE.BufferGeometry {
  const curve = new THREE.CatmullRomCurve3(points, closed, 'centripetal');
  const len = curve.getLength();
  const core = new THREE.TubeGeometry(curve, Math.max(6, Math.round(len * 18)), radius * 0.9, 6, closed).toNonIndexed();
  core.deleteAttribute('uv');
  paint(core, 0.82);

  const count = Math.round(len * 250 * density * DETAIL);
  const pos = new Float32Array(count * 9), nor = new Float32Array(count * 9), col = new Float32Array(count * 9);
  const p = new THREE.Vector3(), t = new THREE.Vector3(), a = new THREE.Vector3(), b = new THREE.Vector3(), d = new THREE.Vector3(), side = new THREE.Vector3(), tip = new THREE.Vector3(), base = new THREE.Vector3();
  for (let i = 0; i < count; i++) {
    const u = (i + rand()) / count;
    curve.getPointAt(Math.min(u, 1), p);
    curve.getTangentAt(Math.min(u, 1), t);
    a.set(t.y, t.z, t.x).cross(t).normalize();
    b.crossVectors(t, a);
    const ang = rand() * Math.PI * 2;
    d.copy(a).multiplyScalar(Math.cos(ang)).addScaledVector(b, Math.sin(ang));
    const L = radius * (1.2 + rand() * 0.75);
    base.copy(p).addScaledVector(d, radius * 0.45);
    tip.copy(p).addScaledVector(d, L).addScaledVector(t, (rand() - 0.5) * radius * 1.6);
    side.crossVectors(d, t).normalize().multiplyScalar(radius * 0.19);
    const v = [base.x - side.x, base.y - side.y, base.z - side.z, base.x + side.x, base.y + side.y, base.z + side.z, tip.x, tip.y, tip.z];
    pos.set(v, i * 9);
    for (let k = 0; k < 3; k++) nor.set([d.x, d.y, d.z], i * 9 + k * 3);
    // faint bands along the wire read as twisted pipe cleaner
    const s = 0.78 + rand() * 0.14 + 0.09 * Math.sin(u * len * 70 + ang);
    col.set([s, s, s, s, s, s, 1.18, 1.18, 1.18], i * 9);
  }
  const hair = new THREE.BufferGeometry();
  hair.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  hair.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
  hair.setAttribute('color', new THREE.BufferAttribute(col, 3));
  const out = mergeGeometries([core, hair])!;
  core.dispose(); hair.dispose();
  return out;
}

const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

/** A petal is a bent loop of wire starting and ending at the flower's heart (flower faces +Y). */
function petal(opts: { angle: number; length: number; width: number; lift: number; curl: number; start?: number; y?: number; radius?: number; pointed?: boolean; fill?: boolean }) {
  const { angle, length, width, lift, curl, start = 0.03, y = 0, radius = 0.06, pointed = false, fill = true } = opts;
  const shape: [number, number][] = pointed
    ? [[0, 0], [0.45, 0.5], [1, 0.02], [0.45, -0.5]]
    : [[0, 0], [0.3, 0.38], [0.75, 0.52], [1, 0], [0.75, -0.52], [0.3, -0.38]];
  const make = (scale: number) => shape.map(([u, v]) => {
    const r = start + u * length * scale;
    const h = y + Math.sin(lift) * r + curl * (u * scale) ** 2;
    const out = Math.cos(lift) * r;
    const w = v * width * scale;
    return V(Math.cos(angle) * out - Math.sin(angle) * w, h, Math.sin(angle) * out + Math.cos(angle) * w);
  });
  const g = [chenille(make(1), radius, true)];
  if (fill) g.push(chenille(make(0.7), radius, true), chenille(make(0.4), radius, true));
  return g;
}

function pom(r: number, y: number, wire = 0.06) {
  const list: THREE.BufferGeometry[] = [];
  for (let i = 0; i < 5; i++) {
    const rr = r * (1 - i * 0.17), pts: THREE.Vector3[] = [];
    for (let k = 0; k < 10; k++) {
      const a = (k / 10) * Math.PI * 2;
      pts.push(V(Math.cos(a) * rr, y + i * r * 0.14, Math.sin(a) * rr));
    }
    list.push(chenille(pts, wire, true, 1.1));
  }
  return list;
}

/** Darken towards the heart and lighten the tips so blooms have depth. */
function depthShade(g: THREE.BufferGeometry) {
  const pos = g.attributes.position, col = g.attributes.color;
  let max = 0;
  for (let i = 0; i < pos.count; i++) max = Math.max(max, Math.hypot(pos.getX(i), pos.getZ(i)));
  for (let i = 0; i < pos.count; i++) {
    const k = 0.76 + 0.34 * (Math.hypot(pos.getX(i), pos.getZ(i)) / max);
    col.setXYZ(i, col.getX(i) * k, col.getY(i) * k, col.getZ(i) * k);
  }
}

export interface FlowerGeo { calyx: THREE.BufferGeometry | null; petals: THREE.BufferGeometry; center: THREE.BufferGeometry | null; centerColor: string }
const cache = new Map<FlowerType, FlowerGeo>();

export function flowerGeometry(type: FlowerType): FlowerGeo {
  const hit = cache.get(type);
  if (hit) return hit;
  seed = 11 + type.length * 97;
  const p: THREE.BufferGeometry[] = [];
  let c: THREE.BufferGeometry[] = [];
  let centerColor = '#f2bb2e';
  const green: THREE.BufferGeometry[] = [];
  const ring = (n: number, o: Omit<Parameters<typeof petal>[0], 'angle'>, off = 0) => {
    for (let i = 0; i < n; i++) p.push(...petal({ ...o, angle: (i / n) * Math.PI * 2 + off }));
  };
  if (type === 'daisy') {
    ring(8, { length: 0.46, width: 0.24, lift: 0.1, curl: 0.05, start: 0.1 });
    c = pom(0.12, 0.04);
  } else if (type === 'sunflower') {
    ring(11, { length: 0.45, width: 0.22, lift: 0.08, curl: 0.04, start: 0.16, pointed: true });
    ring(11, { length: 0.36, width: 0.2, lift: 0.32, curl: 0, start: 0.14, pointed: true, y: 0.02 }, 0.285);
    c = pom(0.2, 0.05, 0.065);
    centerColor = '#6b4326';
  } else if (type === 'tulip') {
    ring(3, { length: 0.5, width: 0.26, lift: 1.36, curl: -0.04, start: 0.05, y: -0.17 });
    ring(3, { length: 0.5, width: 0.3, lift: 1.2, curl: -0.015, start: 0.13, y: -0.18 }, 1.05);
  } else if (type === 'rose') {
    // spiral heart, then two rings of cupped petals
    for (let s = 0; s < 3; s++) {
      const pts: THREE.Vector3[] = [];
      for (let i = 0; i < 16; i++) {
        const a = i * 0.62 + s * 2.1, r = 0.02 + i * 0.0085;
        pts.push(V(Math.cos(a) * r, 0.2 - i * 0.005 - s * 0.045, Math.sin(a) * r));
      }
      p.push(chenille(pts, 0.065));
    }
    ring(4, { length: 0.25, width: 0.32, lift: 0.85, curl: 0.04, start: 0.1, y: -0.02 });
    ring(5, { length: 0.34, width: 0.4, lift: 0.4, curl: 0.09, start: 0.15, y: -0.07 }, 0.6);
  } else if (type === 'lavender') {
    for (let i = 0; i < 17; i++) {
      const y = -0.3 + i * 0.05, a = i * 2.4, r = 0.11 * (1 - i / 22);
      const x = Math.cos(a) * r, z = Math.sin(a) * r;
      p.push(chenille([V(x * 0.3, y - 0.03, z * 0.3), V(x, y + 0.02, z), V(x * 1.15, y + 0.08, z * 1.15)], 0.055, false, 1.2));
    }
  } else {
    // custom: a star blossom with curled-wire tips
    ring(6, { length: 0.42, width: 0.28, lift: 0.3, curl: 0.12, start: 0.08, pointed: true });
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 + 0.5, pts: THREE.Vector3[] = [];
      for (let k = 0; k <= 8; k++) {
        const q = k / 8;
        pts.push(V(Math.cos(a) * (0.05 + q * 0.2) + Math.cos(q * 11) * 0.03 * q, 0.05 + q * 0.3, Math.sin(a) * (0.05 + q * 0.2) + Math.sin(q * 11) * 0.03 * q));
      }
      p.push(chenille(pts, 0.022));
    }
    c = pom(0.09, 0.06);
    centerColor = '#fff3c4';
  }
  const petals = mergeGeometries(p)!;
  depthShade(petals);
  // a small green calyx under each head
  if (type !== 'lavender') {
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2, y = type === 'tulip' ? -0.2 : -0.11;
      green.push(chenille([V(0, y - 0.06, 0), V(Math.cos(a) * 0.11, y - 0.02, Math.sin(a) * 0.11), V(Math.cos(a) * 0.2, y + 0.05, Math.sin(a) * 0.2)], 0.028));
    }
  }
  const calyx = green.length ? mergeGeometries(green)! : null;
  green.forEach((g) => g.dispose());
  const geo = { calyx, petals, center: c.length ? mergeGeometries(c)! : null, centerColor };
  [...p, ...c].forEach((g) => g.dispose());
  cache.set(type, geo);
  return geo;
}

const mats = lru<THREE.MeshLambertMaterial>(48, (m) => m.dispose());
export function fuzz(color: string) {
  let m = mats.get(color);
  if (!m) {
    m = new THREE.MeshLambertMaterial({ color, vertexColors: true, side: THREE.DoubleSide, emissive: new THREE.Color(color).multiplyScalar(0.1) });
    mats.set(color, m);
  }
  return m;
}

const STEM = '#5f8a4c';
export const stemMaterial = () => fuzz(STEM);

export function buildFlower(type: FlowerType, color: string): THREE.Group {
  const g = flowerGeometry(type);
  const group = new THREE.Group();
  group.add(new THREE.Mesh(g.petals, fuzz(color)));
  if (g.calyx) group.add(new THREE.Mesh(g.calyx, stemMaterial()));
  if (g.center) group.add(new THREE.Mesh(g.center, fuzz(g.centerColor)));
  return group;
}

// disposed entries are simply re-uploaded by three.js if something still draws them
const geoCache = lru<THREE.BufferGeometry>(220, (g) => g.dispose());
export function cached(key: string, make: () => THREE.BufferGeometry) {
  let g = geoCache.get(key);
  if (!g) { seed = 31 + key.length * 13; g = make(); geoCache.set(key, g); }
  return g;
}

/** A looped leaf, pointing +X. */
export const leafGeometry = () => cached('leaf', () => {
  const mk = (s: number) => [V(0, 0, 0), V(0.25 * s, 0.05, 0.14 * s), V(0.6 * s, 0.1, 0), V(0.25 * s, 0.05, -0.14 * s)];
  return mergeGeometries([chenille(mk(1), 0.035, true), chenille(mk(0.65), 0.035, true), chenille([V(0, 0, 0), V(0.3, 0.05, 0), V(0.56, 0.1, 0)], 0.035)])!;
});

export const bowGeometry = () => cached('bow', () => {
  const loop = (s: number, k: number) => [V(0, 0, 0), V(s * 0.25 * k, 0.17 * k, 0.04), V(s * 0.55 * k, 0.1 * k, 0.02), V(s * 0.52 * k, -0.11 * k, 0.02), V(s * 0.22 * k, -0.12 * k, 0.04)];
  const parts: THREE.BufferGeometry[] = [];
  for (const s of [-1, 1]) {
    for (const k of [1, 0.78, 0.56]) parts.push(chenille(loop(s, k), 0.04, true));
    parts.push(chenille([V(0, -0.02, 0.05), V(s * 0.16, -0.28, 0.1), V(s * 0.27, -0.55, 0.06)], 0.048));
  }
  parts.push(chenille([V(-0.02, 0.07, 0.04), V(0, 0, 0.11), V(0.02, -0.07, 0.04)], 0.065));
  return mergeGeometries(parts)!;
});
