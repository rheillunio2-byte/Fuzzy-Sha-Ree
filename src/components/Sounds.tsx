import { useEffect, useRef, useState } from 'react';
import { Volume2, VolumeX } from 'lucide-react';

/** Tiny synthesised sounds (no audio files), plus the button that mutes them. */
const TUNES = {
  pop: [[420, 880]],
  plink: [[1320, 1320]],
  chime: [[784, 784], [988, 988], [1319, 1319], [1568, 1568]],
};

export function SoundToggle() {
  const [on, setOn] = useState(() => { try { return localStorage.getItem('fsr-sound') !== 'off'; } catch { return true; } });
  const ctx = useRef<AudioContext | null>(null);

  const play = (name: keyof typeof TUNES) => {
    try {
      const a = (ctx.current ??= new AudioContext());
      void a.resume();
      TUNES[name].forEach(([from, to], i) => {
        const t = a.currentTime + i * 0.08, osc = a.createOscillator(), vol = a.createGain();
        osc.frequency.setValueAtTime(from, t);
        osc.frequency.exponentialRampToValueAtTime(to, t + 0.09);
        vol.gain.setValueAtTime(0.0001, t);
        vol.gain.exponentialRampToValueAtTime(0.09, t + 0.012);
        vol.gain.exponentialRampToValueAtTime(0.0001, t + 0.16);
        osc.connect(vol).connect(a.destination);
        osc.start(t);
        osc.stop(t + 0.18);
      });
    } catch { /* no audio on this device */ }
  };

  useEffect(() => {
    if (!on) return;
    const click = (e: MouseEvent) => {
      const el = (e.target as Element).closest?.('button,a,input[type=radio],input[type=checkbox]');
      if (!el || el.matches('.sound-btn')) return;
      play(/\badd\b|review order/i.test(el.textContent ?? '') ? 'chime' : el.matches('.chip,input') ? 'plink' : 'pop');
    };
    // capture phase: runs before a button is removed or relabelled by its own handler
    window.addEventListener('click', click, true);
    return () => window.removeEventListener('click', click, true);
  }, [on]);

  const toggle = () => {
    setOn(!on);
    if (!on) play('chime');
    try { localStorage.setItem('fsr-sound', on ? 'off' : 'on'); } catch { /* storage blocked */ }
  };

  return (
    <button type="button" className="icon-btn sound-btn" onClick={toggle} aria-pressed={on} aria-label="Sound effects">
      {on ? <Volume2 size={20} /> : <VolumeX size={20} />}
    </button>
  );
}
