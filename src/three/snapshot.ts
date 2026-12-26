/** One hidden renderer that turns flower scenes into still images for cards, gallery and cart. */
import { useEffect, useState } from 'react';
import * as THREE from 'three';
import type { Bouquet } from '../config/catalog';
import { lru } from '../lib/lru';
import { buildBouquet, buildHairclip, buildKeychain } from './bouquet';

export type Shot = { kind: 'bouquet' | 'keychain' | 'hairclip'; bouquet: Bouquet; w?: number; h?: number; turn?: number; zoom?: number };

export const webgl = (() => {
  try { return !!document.createElement('canvas').getContext('webgl2'); } catch { return false; }
})();

let renderer: THREE.WebGLRenderer | null = null;
const cache = lru<string>(120);

function render({ kind, bouquet, w = 480, h = 600, turn = 0, zoom = 1 }: Shot): string {
  renderer ??= new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
  renderer.setSize(w, h, false);
  const scene = new THREE.Scene();
  scene.add(new THREE.HemisphereLight('#ffffff', '#a98ac9', 2.1));
  const sun = new THREE.DirectionalLight('#fff0dc', 1.5);
  sun.position.set(2, 3, 4);
  scene.add(sun);
  const s = bouquet.stems[0];
  const obj = kind === 'keychain' ? buildKeychain(s.type, s.color) : kind === 'hairclip' ? buildHairclip(s.color) : buildBouquet(bouquet);
  obj.rotation.y = turn;
  scene.add(obj);
  const box = new THREE.Box3().setFromObject(obj);
  const size = box.getSize(new THREE.Vector3()), mid = box.getCenter(new THREE.Vector3());
  const cam = new THREE.PerspectiveCamera(28, w / h, 0.1, 50);
  const t = Math.tan(THREE.MathUtils.degToRad(14));
  const dist = (Math.max(size.y / 2 / t, size.x / 2 / (t * cam.aspect)) * 1.1 + size.z / 2) / zoom;
  cam.position.set(mid.x, mid.y + dist * 0.16, mid.z + dist);
  cam.lookAt(mid);
  renderer.render(scene, cam);
  return renderer.domElement.toDataURL('image/webp', 0.86);
}

const queue: (() => void)[] = [];
let busy = false;
function pump() {
  if (busy) return;
  // newest first: whatever the visitor just opened or scrolled to
  const job = queue.pop();
  if (!job) return;
  busy = true;
  // wait for a quiet moment so renders never stack up into one long freeze
  const run = () => { job(); busy = false; pump(); };
  if ('requestIdleCallback' in window) requestIdleCallback(run, { timeout: 600 });
  else setTimeout(run, 60);
}

export function useShot(shot: Shot | null): string | null {
  const key = shot ? JSON.stringify([shot.kind, shot.w, shot.h, shot.turn, shot.zoom, { ...shot.bouquet, recipient: '', message: '', instructions: '', palette: '', customFlower: '' }]) : '';
  const [, bump] = useState(0);
  useEffect(() => {
    if (!shot || !webgl || cache.has(key)) return;
    let alive = true;
    queue.push(() => {
      if (!alive) return;
      try { cache.set(key, render(shot)); bump((n) => n + 1); } catch { /* placeholder stays */ }
    });
    pump();
    return () => { alive = false; };
  }, [key]); // eslint-disable-line react-hooks/exhaustive-deps
  return cache.get(key) ?? null;
}
