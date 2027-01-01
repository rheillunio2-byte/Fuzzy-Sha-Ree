import { useEffect, useRef } from 'react';
import { reducedMotion } from '../lib/hooks';

const spread = (n: number, i: number) => ((i * 61.8) % 100) * (n ? 1 : 1);

export function Petals({ count = 14 }: { count?: number }) {
  if (reducedMotion) return null;
  return (
    <div className="petals" aria-hidden="true">
      {Array.from({ length: count }, (_, i) => (
        <i key={i} style={{ left: `${spread(count, i)}%`, animationDuration: `${11 + (i % 6) * 2.3}s`, animationDelay: `${-i * 1.7}s`, scale: `${0.6 + (i % 4) * 0.2}` }} />
      ))}
    </div>
  );
}

export function Sparkles({ count = 22 }: { count?: number }) {
  return (
    <div className="sparkles" aria-hidden="true">
      {Array.from({ length: count }, (_, i) => (
        <i key={i} style={{ left: `${spread(count, i)}%`, top: `${(i * 37.3) % 96}%`, animationDelay: `${-i * 0.43}s`, scale: `${0.5 + (i % 3) * 0.35}` }} />
      ))}
    </div>
  );
}

/** Small flower that trails the pointer (mouse users only; the normal cursor stays). */
export function Cursor() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (reducedMotion || !matchMedia('(pointer: fine)').matches) return;
    let x = -100, y = -100, cx = x, cy = y, raf = 0;
    const tick = () => {
      cx += (x - cx) * 0.18; cy += (y - cy) * 0.18;
      ref.current!.style.transform = `translate(${cx}px, ${cy}px)`;
      raf = Math.abs(x - cx) + Math.abs(y - cy) > 0.3 ? requestAnimationFrame(tick) : 0;
    };
    const move = (e: PointerEvent) => {
      x = e.clientX; y = e.clientY;
      ref.current!.classList.toggle('over', !!(e.target as Element).closest?.('button,a,input,textarea,label'));
      if (!raf) raf = requestAnimationFrame(tick);
    };
    window.addEventListener('pointermove', move);
    return () => { window.removeEventListener('pointermove', move); cancelAnimationFrame(raf); };
  }, []);
  return <div ref={ref} className="cursor" aria-hidden="true"><span /></div>;
}

/** A little pipe-cleaner bee that loops around the cover. */
export function Bee() {
  return (
    <div className="bee" aria-hidden="true">
      <svg viewBox="0 0 64 52" width="58">
        <g className="wing"><ellipse cx="26" cy="13" rx="9" ry="13" /><ellipse cx="40" cy="13" rx="8" ry="11" /></g>
        <ellipse cx="32" cy="32" rx="22" ry="16" fill="#ffd54a" />
        <path d="M24 18v28M36 17v30" stroke="#4a1468" strokeWidth="6" />
        <circle cx="47" cy="29" r="2.6" fill="#4a1468" /><circle cx="47" cy="36" r="3" fill="#f58fbc" />
      </svg>
    </div>
  );
}

/** Hearts and blooms pop out wherever a button or link is pressed. */
export function ClickHearts() {
  useEffect(() => {
    if (reducedMotion) return;
    const pop = (e: PointerEvent) => {
      if (!(e.target as Element).closest?.('button,a')) return;
      ['\u2665', '\u273f', '\u2665', '\u273f', '\u2665'].forEach((ch, i) => {
        const el = document.createElement('i');
        el.className = 'pop';
        el.textContent = ch;
        el.setAttribute('aria-hidden', 'true');
        el.style.cssText = `left:${e.clientX}px;top:${e.clientY}px;--dx:${(i - 2) * 24}px;--dy:${-40 - (i % 2) * 28}px`;
        el.onanimationend = () => el.remove();
        document.body.append(el);
      });
    };
    window.addEventListener('pointerdown', pop);
    return () => window.removeEventListener('pointerdown', pop);
  }, []);
  return null;
}
