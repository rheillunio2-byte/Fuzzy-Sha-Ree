import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import type { Bouquet, FlowerType } from '../config/catalog';
import { buildBouquet } from './bouquet';
import { buildFlower, chenille, cached, leafGeometry, stemMaterial } from './flowers';
import { webgl } from './snapshot';
import { reducedMotion } from '../lib/hooks';
import FlatBouquet from '../components/FlatBouquet';

/** Canvas that only renders while on screen, with a drawn fallback when WebGL is missing. */
export function Stage({ children, camera, label, fallback }: { children: ReactNode; camera: { position: [number, number, number]; fov: number }; label: string; fallback: Bouquet }) {
  const ref = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);
  const [visible, setVisible] = useState(false);
  const [lost, setLost] = useState(false);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => { setVisible(e.isIntersecting); if (e.isIntersecting) setNear(true); }, { rootMargin: '150px' });
    io.observe(ref.current!);
    return () => io.disconnect();
  }, []);
  return (
    <div ref={ref} className="stage" role="img" aria-label={label}>
      {!webgl || lost ? <FlatBouquet bouquet={fallback} /> : near && (
        <Canvas camera={camera} dpr={[1, 1.75]} frameloop={visible ? 'always' : 'never'} style={{ touchAction: 'pan-y' }}
          onCreated={({ gl }) => gl.domElement.addEventListener('webglcontextlost', () => setLost(true))}>
          <hemisphereLight args={['#ffffff', '#a98ac9', 2.1]} />
          <directionalLight position={[3, 4, 4]} intensity={1.5} color="#fff0dc" />
          <pointLight position={[-3, 1, 2]} intensity={8} color="#ff9fd0" />
          {children}
        </Canvas>
      )}
    </div>
  );
}

let shadowTex: THREE.Texture | null = null;
export function SoftShadow({ y, r }: { y: number; r: number }) {
  shadowTex ??= (() => {
    const c = document.createElement('canvas'); c.width = c.height = 128;
    const x = c.getContext('2d')!, g = x.createRadialGradient(64, 64, 4, 64, 64, 62);
    g.addColorStop(0, 'rgba(70,30,110,.45)'); g.addColorStop(1, 'rgba(70,30,110,0)');
    x.fillStyle = g; x.fillRect(0, 0, 128, 128);
    return new THREE.CanvasTexture(c);
  })();
  return (
    <mesh rotation-x={-Math.PI / 2} position-y={y}>
      <planeGeometry args={[r * 2, r * 2]} />
      <meshBasicMaterial map={shadowTex} transparent depthWrite={false} />
    </mesh>
  );
}

const ease = (x: number) => { const c = 1.6; const t = Math.min(Math.max(x, 0), 1) - 1; return 1 + (c + 1) * t ** 3 + c * t ** 2; };

/** A bouquet that blooms on arrival, sways in the breeze and can be dragged to turn. */
export function LiveBouquet({ bouquet, intro = false, spin = 0.16 }: { bouquet: Bouquet; intro?: boolean; spin?: number }) {
  const key = JSON.stringify([bouquet.arrangement, bouquet.stems, bouquet.wrap, bouquet.wrapColor, bouquet.bow, bouquet.accents, bouquet.extras]);
  const obj = useMemo(() => {
    const g = buildBouquet(bouquet);
    g.children.filter((c) => c.name === 'bloom').forEach((c, i) => { c.userData = { q: c.quaternion.clone(), i }; });
    return g;
  }, [key]); // eslint-disable-line react-hooks/exhaustive-deps
  const born = useRef<number | null>(null);
  const first = useRef(true);
  const group = useRef<THREE.Group>(null);
  const drag = useRef({ on: false, x: 0, turn: 0 });
  const gl = useThree((s) => s.gl);
  const { viewport } = useThree();
  useEffect(() => { born.current = null; }, [obj]);
  useEffect(() => {
    const el = gl.domElement;
    const down = (e: PointerEvent) => { drag.current.on = true; drag.current.x = e.clientX; };
    const move = (e: PointerEvent) => { if (drag.current.on) { drag.current.turn += (e.clientX - drag.current.x) * 0.01; drag.current.x = e.clientX; } };
    const up = () => { drag.current.on = false; };
    el.addEventListener('pointerdown', down); window.addEventListener('pointermove', move); window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up);
    return () => { el.removeEventListener('pointerdown', down); window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', up); };
  }, [gl]);

  useFrame(({ clock, pointer }) => {
    const t = clock.elapsedTime;
    born.current ??= t;
    const age = t - born.current;
    const long = intro && first.current;
    if (age > 2) first.current = false;
    obj.children.forEach((c) => {
      if (c.name === 'bloom') {
        const i = c.userData.i as number;
        c.scale.setScalar(reducedMotion ? 1 : long ? ease((age - 0.2 - i * 0.12) / 0.9) : 0.75 + 0.25 * ease((age - i * 0.03) / 0.5));
        if (!reducedMotion) {
          c.quaternion.copy(c.userData.q);
          c.rotateZ(Math.sin(t * 1.3 + i) * 0.04);
          c.rotateX(Math.cos(t * 1.1 + i * 2) * 0.03);
        }
      } else if (!reducedMotion && c.name === 'swing') c.rotation.z = Math.sin(t * 2) * 0.16;
      else if (!reducedMotion && c.name === 'flutter') { c.position.y = 1.9 + Math.sin(t * 2.4) * 0.09; c.children.forEach((w, i) => { w.rotation.y = (i ? -1 : 1) * (0.5 + Math.sin(t * 9) * 0.35); }); }
    });
    const g = group.current!;
    const sway = reducedMotion ? 0 : Math.sin(t * 0.35) * spin + pointer.x * 0.18;
    g.rotation.y += (drag.current.turn + sway - g.rotation.y) * 0.08;
  });
  const fit = Math.min(1, viewport.width / 3.9);
  return (
    <group scale={fit}>
      <group ref={group} position-y={-0.45}><primitive object={obj} /></group>
      <SoftShadow y={-1.78} r={1.7} />
    </group>
  );
}

/** Smooth camera push-in on first load, then gentle parallax. */
export function CameraRig({ from, to }: { from: [number, number, number]; to: [number, number, number] }) {
  const start = useRef<number | null>(null);
  useFrame(({ camera, clock, pointer }) => {
    start.current ??= clock.elapsedTime;
    const k = reducedMotion ? 1 : 1 - (1 - Math.min((clock.elapsedTime - start.current) / 2.2, 1)) ** 3;
    camera.position.set(
      THREE.MathUtils.lerp(from[0], to[0], k) + pointer.x * 0.25,
      THREE.MathUtils.lerp(from[1], to[1], k) + pointer.y * 0.15,
      THREE.MathUtils.lerp(from[2], to[2], k));
    camera.lookAt(0, 0.1, 0);
  });
  return null;
}

export interface Plant { type: FlowerType; color: string; x: number; z: number; h: number; s: number }

function GardenFlower({ p, i, active, onPick }: { p: Plant; i: number; active: boolean; onPick: (i: number) => void }) {
  const [hover, setHover] = useState(false);
  const top = useRef<THREE.Group>(null), all = useRef<THREE.Group>(null);
  const head = useMemo(() => buildFlower(p.type, p.color), [p.type, p.color]);
  const stem = cached(`g-stem-${i}`, () => chenille([new THREE.Vector3(0, 0, 0), new THREE.Vector3(0.06 * Math.sin(i), p.h * 0.5, 0), new THREE.Vector3(0, p.h - 0.1, 0)], 0.035, false, 0.6));
  useFrame(({ clock }, dt) => {
    const t = clock.elapsedTime;
    if (!reducedMotion) all.current!.rotation.z = Math.sin(t * 0.9 + i * 1.3) * 0.055;
    const s = p.s * (active ? 1.3 : hover ? 1.18 : 1);
    top.current!.scale.setScalar(THREE.MathUtils.damp(top.current!.scale.x, s, 8, dt));
    if ((hover || active) && !reducedMotion) top.current!.children[0].rotation.y += dt * 0.9;
  });
  return (
    <group position={[p.x, -1.5, p.z]} ref={all}>
      <mesh geometry={stem} material={stemMaterial()} />
      <mesh geometry={leafGeometry()} material={stemMaterial()} position={[0, p.h * 0.3, 0]} rotation={[0, i * 2, 0.6]} />
      <mesh geometry={leafGeometry()} material={stemMaterial()} position={[0, p.h * 0.45, 0]} rotation={[0, i * 2 + 3, 0.7]} scale={0.75} />
      <group position-y={p.h}>
        <group ref={top} rotation-x={p.type === 'tulip' || p.type === 'lavender' ? 0.15 : 0.95}><primitive object={head} /></group>
        {active && <Sparkle />}
      </group>
      <mesh position-y={p.h} visible={false}
        onClick={(e) => { e.stopPropagation(); onPick(i); }}
        onPointerOver={(e) => { e.stopPropagation(); setHover(true); document.body.style.cursor = 'pointer'; }}
        onPointerOut={() => { setHover(false); document.body.style.cursor = ''; }}>
        <sphereGeometry args={[0.45 * p.s, 8, 8]} />
      </mesh>
    </group>
  );
}

function Sparkle() {
  const ref = useRef<THREE.Group>(null);
  useFrame(({ clock }) => { if (!reducedMotion) ref.current!.rotation.y = clock.elapsedTime * 1.4; });
  return (
    <group ref={ref}>
      {Array.from({ length: 10 }, (_, i) => (
        <mesh key={i} position={[Math.cos(i * 0.628) * 0.66, Math.sin(i * 2.1) * 0.3, Math.sin(i * 0.628) * 0.66]}>
          <octahedronGeometry args={[0.04]} />
          <meshBasicMaterial color={i % 2 ? '#fff3c4' : '#ffffff'} />
        </mesh>
      ))}
    </group>
  );
}

export function Garden({ plants, active, onPick }: { plants: Plant[]; active: number; onPick: (i: number) => void }) {
  const { viewport, camera } = useThree();
  useEffect(() => { camera.lookAt(0, -0.25, 0); }, [camera]);
  // on narrow screens shrink the flowers a little and pull them closer together
  const fitX = Math.min(1, viewport.width / 7.6);
  const size = Math.max(fitX, 0.66);
  const squeeze = fitX / size;
  return (
    <group scale={size}>
      {plants.map((p, i) => <GardenFlower key={i} p={{ ...p, x: p.x * squeeze }} i={i} active={active === i} onPick={onPick} />)}
      <SoftShadow y={-1.49} r={4 * squeeze} />
    </group>
  );
}
