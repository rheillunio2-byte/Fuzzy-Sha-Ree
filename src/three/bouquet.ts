import * as THREE from 'three';
import type { Bouquet, ArrangementId } from '../config/catalog';
import { lru } from '../lib/lru';
import { bowGeometry, buildFlower, cached, chenille, fuzz, leafGeometry, stemMaterial } from './flowers';

const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const UP = V(0, 1, 0);

interface Slot { pos: THREE.Vector3; scale: number }
function layout(a: ArrangementId, n: number): Slot[] {
  if (n === 1) return [{ pos: V(0, 1.15, 0.05), scale: 1.25 }];
  if (n === 2) return [{ pos: V(-0.36, 1.02, 0.1), scale: 1.05 }, { pos: V(0.36, 1.25, -0.05), scale: 1.05 }];
  const out: Slot[] = [];
  const scale = THREE.MathUtils.clamp(1.5 / Math.sqrt(n / 2.2), 0.55, a === 'mini' ? 0.95 : 1.05);
  for (let i = 0; i < n; i++) {
    const f = Math.sqrt((i + 0.35) / n), ang = i * 2.39996 + 1.2;
    let x = Math.cos(ang) * f, z = Math.sin(ang) * f, y: number;
    if (a === 'round') { x *= 1.12; z *= 0.95; y = 1.0 + Math.sqrt(1 - f * f * 0.85) * 0.55 - z * 0.12; }
    else if (a === 'wrapped') { x *= 1.15; z *= 0.6; y = 1.12 - z * 0.75 + (1 - Math.abs(x)) * 0.12; }
    else if (a === 'classic') { x *= 1.0; z *= 0.75; y = 1.08 - z * 0.6 + (i % 2) * 0.22; }
    else if (a === 'mini') { x *= 0.68; z *= 0.55; y = 0.95 - z * 0.45 + (i === 0 ? 0.2 : 0); }
    else { x *= 1.15; z *= 0.7; y = 1.05 - z * 0.4 + Math.sin(i * 3.7) * 0.28; }
    out.push({ pos: V(x, y, z), scale });
  }
  return out;
}

/** Pleated paper cone with a pointed, uneven rim. */
function paper(rTop: number, rBottom: number, yBottom: number, back: number, front: number, phase: number) {
  const seg = 72, rows = 8, pos: number[] = [], idx: number[] = [];
  for (let j = 0; j <= rows; j++) {
    const v = j / rows;
    for (let i = 0; i <= seg; i++) {
      const a = (i / seg) * Math.PI * 2;
      const rim = front + (back - front) * (1 - Math.sin(a)) / 2 + Math.abs(Math.sin(a * 4 + phase)) * 0.24;
      const r = rBottom + (rTop - rBottom) * Math.pow(v, 1.35);
      const pleat = 1 + Math.sin(a * 18 + phase) * 0.035 * v;
      pos.push(Math.cos(a) * r * pleat, yBottom + (rim - yBottom) * v, Math.sin(a) * r * pleat * 0.78);
    }
  }
  for (let j = 0; j < rows; j++)
    for (let i = 0; i < seg; i++) {
      const a = j * (seg + 1) + i, b = a + seg + 1;
      idx.push(a, b, a + 1, b, b + 1, a + 1);
    }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

const paperMats = lru<THREE.Material>(40, (m) => m.dispose());
function paperMat(color: string, opacity: number, shine: number) {
  const key = `${color}-${opacity}-${shine}`;
  let m = paperMats.get(key);
  if (!m) {
    m = new THREE.MeshStandardMaterial({ color, side: THREE.DoubleSide, roughness: 1 - shine, metalness: shine * 0.25, transparent: opacity < 1, opacity, depthWrite: opacity === 1, emissive: new THREE.Color(color).multiplyScalar(0.12) });
    paperMats.set(key, m);
  }
  return m;
}
const plain = (color: string, metal = 0) => paperMat(color, 1, metal);

export function buildKeychain(type: Bouquet['stems'][number]['type'], color: string) {
  const g = new THREE.Group();
  const ring = new THREE.Mesh(cached('ring', () => new THREE.TorusGeometry(0.2, 0.028, 10, 40)), plain('#d9bc84', 0.7));
  ring.position.y = 0.72;
  g.add(ring);
  for (let i = 0; i < 4; i++) {
    const link = new THREE.Mesh(cached('link', () => new THREE.TorusGeometry(0.05, 0.015, 8, 20)), plain('#d9bc84', 0.7));
    link.position.y = 0.5 - i * 0.08;
    link.rotation.y = i % 2 ? Math.PI / 2 : 0;
    g.add(link);
  }
  const f = buildFlower(type, color);
  f.rotation.x = Math.PI / 2;
  f.position.y = type === 'tulip' ? -0.22 : -0.28;
  if (type === 'tulip') f.rotation.x = 0;
  g.add(f);
  return g;
}

export function buildHairclip(color: string) {
  const g = new THREE.Group();
  const clip = new THREE.Mesh(cached('clip', () => new THREE.CapsuleGeometry(0.07, 1.3, 6, 14)), plain('#d9bc84', 0.7));
  clip.rotation.z = Math.PI / 2 - 0.25;
  clip.position.z = -0.1;
  g.add(clip);
  [['daisy', color, 0.3, 0.1, 0.85], ['daisy', '#f8f0e8', -0.28, -0.08, 0.6]].forEach(([t, c, x, y, s]) => {
    const f = buildFlower(t as 'daisy', c as string);
    f.rotation.x = Math.PI / 2;
    f.position.set(x as number, y as number, 0);
    f.scale.setScalar(s as number);
    g.add(f);
  });
  return g;
}

/** Complete arrangement. Flower groups are named "bloom" so they can be animated. */
export function buildBouquet(b: Bouquet): THREE.Group {
  const root = new THREE.Group();
  const n = b.stems.length;
  const slots = layout(b.arrangement, n);
  const tie = V(0, -0.45, 0);
  const slim = b.arrangement === 'single' || b.arrangement === 'duo';

  slots.forEach((s, i) => {
    const stem = b.stems[i];
    const bloom = new THREE.Group();
    bloom.name = 'bloom';
    const f = buildFlower(stem.type, stem.color);
    f.scale.setScalar(s.scale);
    bloom.add(f);
    bloom.position.copy(s.pos);
    const dir = V(s.pos.x * 0.8, 0.85, s.pos.z * 0.6 + 0.62).normalize();
    if (stem.type === 'tulip' || stem.type === 'lavender') dir.lerp(UP, 0.65).normalize();
    bloom.quaternion.setFromUnitVectors(UP, dir);
    bloom.rotateY(i * 1.7);
    root.add(bloom);

    const under = s.pos.clone().addScaledVector(dir, -0.14 * s.scale);
    const mid = tie.clone().lerp(under, 0.5).multiply(V(0.7, 1, 0.7));
    const key = `stem-${b.arrangement}-${n}-${i}-${stem.type}`;
    root.add(new THREE.Mesh(cached(key, () => chenille([V(s.pos.x * 0.12, -1.25, s.pos.z * 0.12), tie, mid, under], 0.035, false, 0.6)), stemMaterial()));
  });

  const spread = slim ? 0.55 : b.arrangement === 'mini' ? 0.9 : b.arrangement === 'round' ? 1.3 : 1.4;
  const leaves = slim ? 2 : 9;
  for (let i = 0; i < leaves; i++) {
    const a = slim ? (i ? 0.4 : Math.PI - 0.4) : (i / leaves) * Math.PI * 2 + 0.3;
    const leaf = new THREE.Mesh(leafGeometry(), stemMaterial());
    leaf.position.set(Math.cos(a) * spread * 0.45, slim ? 0.45 : 0.72, Math.sin(a) * spread * 0.3 - 0.08);
    leaf.rotation.set(0, -a, slim ? 0.9 : 0.45);
    root.add(leaf);
  }

  // wrapping
  const tall = b.arrangement === 'wrapped' ? 0.3 : 0;
  const op = b.wrap === 'transparent' ? 0.28 : 1;
  const shine = b.wrap === 'premium' ? 0.55 : b.wrap === 'transparent' ? 0.8 : 0.05;
  const base = b.wrap === 'pastel' ? new THREE.Color(b.wrapColor).lerp(new THREE.Color('#ffffff'), 0.45).getStyle() : b.wrapColor;
  const inner = new THREE.Color(base).lerp(new THREE.Color('#ffffff'), 0.55).getStyle();
  const sk = `${b.arrangement}-${spread}`;
  root.add(new THREE.Mesh(cached(`paperA-${sk}`, () => paper(spread * 1.04, 0.14, -1.05, 1.25 + tall, 0.34, 0)), paperMat(base, op, shine)));
  root.add(new THREE.Mesh(cached(`paperB-${sk}`, () => paper(spread * 0.93, 0.15, -0.9, 1.05 + tall, 0.45, 2)), paperMat(inner, op === 1 ? 1 : 0.2, shine)));
  if (b.wrap === 'premium') {
    const trim = new THREE.Mesh(cached('trim', () => new THREE.TorusGeometry(0.245, 0.022, 8, 48)), plain('#d9bc84', 0.7));
    trim.rotation.x = Math.PI / 2; trim.position.y = -0.55; trim.scale.y = 0.8;
    root.add(trim);
  }
  if (b.bow) {
    const bow = new THREE.Mesh(bowGeometry(), fuzz(b.wrapColor === '#fbf6ff' ? '#b48be0' : new THREE.Color(b.wrapColor).offsetHSL(0, 0.12, -0.12).getStyle()));
    bow.position.set(0, -0.42, Math.max(0.3, spread * 0.3));
    bow.scale.setScalar(slim ? 0.8 : 1.05);
    root.add(bow);
  }
  if (b.accents) {
    for (let i = 0; i < 16; i++) {
      const a = i * 2.39996, r = spread * (0.55 + (i % 4) * 0.12);
      const pearl = new THREE.Mesh(cached('pearl', () => new THREE.SphereGeometry(0.045, 12, 10)), plain(i % 3 ? '#fffaf3' : '#d9bc84', 0.6));
      pearl.position.set(Math.cos(a) * r, 0.9 + (i % 5) * 0.16, Math.sin(a) * r * 0.55 + 0.15);
      root.add(pearl);
    }
  }

  // extras, placed around the bouquet
  if (b.extras.includes('minis')) {
    for (let i = 0; i < 7; i++) {
      const f = buildFlower('daisy', i % 2 ? '#f8f0e8' : '#f5a9c9');
      const x = (i % 2 ? -1 : 1) * spread * (0.55 + (i % 3) * 0.17);
      f.position.set(x, 0.72 + (i % 4) * 0.24, 0.3);
      f.rotation.x = 1.1; f.scale.setScalar(0.27);
      root.add(f);
    }
  }
  if (b.extras.includes('butterfly')) {
    const bf = new THREE.Group();
    for (const s of [-1, 1]) {
      const wing = new THREE.Mesh(cached(`wing${s}`, () => chenille([V(0, 0, 0), V(s * 0.22, 0.25, 0), V(s * 0.34, 0.08, 0), V(s * 0.12, 0, 0), V(s * 0.26, -0.14, 0), V(s * 0.08, -0.17, 0)], 0.028, true)), fuzz('#f5a9c9'));
      wing.rotation.y = -s * 0.5;
      bf.add(wing);
    }
    bf.name = 'flutter';
    bf.position.set(-spread * 0.8, 1.9, 0.2);
    root.add(bf);
  }
  if (b.extras.includes('keychain')) {
    const k = buildKeychain('daisy', '#b48be0');
    k.name = 'swing';
    k.scale.setScalar(0.65);
    k.position.set(spread * 0.72, -0.3, 0.6);
    root.add(k);
  }
  if (b.extras.includes('card')) {
    const card = new THREE.Group();
    card.add(new THREE.Mesh(cached('card', () => new THREE.BoxGeometry(0.62, 0.44, 0.02)), plain('#fffdf6')));
    [0.08, -0.02, -0.12].forEach((y, i) => {
      const line = new THREE.Mesh(cached(`line${i}`, () => new THREE.BoxGeometry(0.4 - i * 0.07, 0.025, 0.01)), plain('#8b5bbd'));
      line.position.set(0, y, 0.018);
      card.add(line);
    });
    card.position.set(-spread * 0.62, -0.05, 0.75);
    card.rotation.set(-0.1, 0.25, 0.14);
    root.add(card);
  }
  if (b.extras.includes('gift')) {
    const box = new THREE.Group();
    box.add(new THREE.Mesh(cached('box', () => new THREE.BoxGeometry(0.55, 0.42, 0.45)), plain('#c5a6e8')));
    box.add(new THREE.Mesh(cached('band1', () => new THREE.BoxGeometry(0.1, 0.435, 0.465)), plain('#fbf6ff')));
    const bow = new THREE.Mesh(bowGeometry(), fuzz('#f5a9c9'));
    bow.scale.setScalar(0.32); bow.position.y = 0.27;
    box.add(bow);
    box.position.set(spread * 0.95, -1.0, 0.15);
    box.rotation.y = -0.4;
    root.add(box);
  }
  return root;
}
