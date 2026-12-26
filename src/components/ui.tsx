import { useEffect, useRef, useState, type ReactNode, type ButtonHTMLAttributes } from 'react';
import { motion } from 'framer-motion';
import { X } from 'lucide-react';
import { useShot, type Shot } from '../three/snapshot';
import { reducedMotion } from '../lib/hooks';
import FlatBouquet from './FlatBouquet';

/** A 3D still. It is only rendered once it is close to the screen. */
export function Render({ shot, alt, photo }: { shot: Shot; alt: string; photo?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [near, setNear] = useState(false);
  useEffect(() => {
    if (near || !ref.current) return;
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setNear(true), { rootMargin: '250px' });
    io.observe(ref.current);
    return () => io.disconnect();
  }, [near]);
  const url = useShot(!photo && near ? shot : null);
  if (photo) return <img src={photo} alt={alt} loading="lazy" decoding="async" />;
  return (
    <span ref={ref} className="render">
      {url
        ? <img src={url} alt={alt} className="render-in" />
        : <span role={alt ? 'img' : undefined} aria-label={alt || undefined} className="flat-wrap"><FlatBouquet bouquet={shot.bouquet} /></span>}
    </span>
  );
}

export function Magnetic({ children, className = '', ...props }: ButtonHTMLAttributes<HTMLButtonElement>) {
  const ref = useRef<HTMLButtonElement>(null);
  return (
    <button ref={ref} type="button" className={`btn ${className}`} {...props}
      onPointerMove={(e) => {
        if (reducedMotion || e.pointerType !== 'mouse') return;
        const r = ref.current!.getBoundingClientRect();
        ref.current!.style.translate = `${(e.clientX - r.left - r.width / 2) * 0.14}px ${(e.clientY - r.top - r.height / 2) * 0.22}px`;
      }}
      onPointerLeave={() => { ref.current!.style.translate = ''; }}>
      {children}
    </button>
  );
}

// several dialogs can overlap while one animates out, so the scroll lock is counted
let openModals = 0;

export function Modal({ title, onClose, children, side = false }: { title: string; onClose: () => void; children: ReactNode; side?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const close = useRef(onClose);
  close.current = onClose;
  useEffect(() => {
    const before = document.activeElement as HTMLElement | null;
    ref.current!.focus();
    openModals++;
    document.body.style.overflow = 'hidden';
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close.current();
      if (e.key !== 'Tab') return;
      const f = [...ref.current!.querySelectorAll<HTMLElement>('button:not(:disabled),a[href],input,textarea,select')];
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && (document.activeElement === first || document.activeElement === ref.current)) { e.preventDefault(); last?.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first?.focus(); }
    };
    window.addEventListener('keydown', key);
    return () => { window.removeEventListener('keydown', key); if (--openModals === 0) { document.body.style.overflow = ''; before?.focus({ preventScroll: true }); } };
  }, []);
  return (
    <motion.div className={`scrim ${side ? 'scrim-side' : ''}`} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <motion.div ref={ref} tabIndex={-1} role="dialog" aria-modal="true" aria-label={title} className={side ? 'drawer' : 'modal'}
        initial={side ? { x: '100%' } : { y: 40, scale: 0.96 }} animate={side ? { x: 0 } : { y: 0, scale: 1 }} exit={side ? { x: '100%' } : { y: 30 }}
        transition={{ type: 'spring', damping: 28, stiffness: 260 }}>
        <header className="modal-head">
          <h2>{title}</h2>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close"><X size={20} /></button>
        </header>
        <div className="modal-body">{children}</div>
      </motion.div>
    </motion.div>
  );
}

export const Facebook = ({ size = 20 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M24 12a12 12 0 1 0-13.9 11.9v-8.4H7.1V12h3V9.4c0-3 1.8-4.7 4.5-4.7 1.3 0 2.7.2 2.7.2v3h-1.5c-1.5 0-2 .9-2 1.9V12h3.4l-.5 3.5h-2.9v8.4A12 12 0 0 0 24 12z" />
  </svg>
);

/** A twisted pipe-cleaner divider. */
export const Squiggle = () => (
  <svg className="squiggle" viewBox="0 0 220 24" aria-hidden="true">
    <path d="M4 12 C24 -4 40 28 60 12 S96 -4 112 12 S150 28 168 12 S200 -2 216 12" />
  </svg>
);

export function Heading({ title, sub }: { title: string; sub?: string }) {
  return (
    <header className="heading">
      <h2>{title}</h2>
      <Squiggle />
      {sub && <p>{sub}</p>}
    </header>
  );
}
