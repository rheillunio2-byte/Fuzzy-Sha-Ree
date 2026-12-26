import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Stage, Garden, type Plant } from '../three/Stage';
import { Heading } from '../components/ui';
import { Petals, Sparkles } from '../components/Decor';
import { FLOWERS, makeBouquet, type FlowerType } from '../config/catalog';

const plant = (type: FlowerType, color: string, x: number, z: number, h: number, s: number, name: string, note?: string) =>
  ({ type, color, x, z, h, s, name, note: note ?? FLOWERS.find((f) => f.id === type)!.note });
const PLANTS: (Plant & { name: string; note: string })[] = [
  plant('tulip', '#b48be0', -3.1, 0.5, 1.45, 1, 'Lavender Tulip'),
  plant('rose', '#f5a9c9', -1.55, 0.8, 1.15, 1.05, 'Blush Rose'),
  plant('daisy', '#f8f0e8', 0, 1.0, 0.9, 0.9, 'Cream Daisy'),
  plant('sunflower', '#f7cf46', 0.3, -0.7, 2.5, 1.1, 'Sunflower'),
  plant('lavender', '#9d6fd6', 1.6, 0.6, 1.55, 1, 'Lavender Sprig'),
  plant('custom', '#97d9bd', 3.05, 0.4, 1.2, 1, 'Mint Starburst', 'A star-shaped original with curly wire whiskers. Custom shapes start as ideas like this.'),
  plant('rose', '#a878d8', -2.3, -0.8, 2.1, 0.9, 'Plum Rose'),
  plant('tulip', '#f7ad85', 2.35, -0.7, 2.05, 0.9, 'Peach Tulip'),
  plant('daisy', '#9cc8f2', -0.85, -0.6, 1.8, 0.8, 'Blue Daisy'),
];

export default function GardenSection() {
  const [active, setActive] = useState(-1);
  const p = PLANTS[active];
  return (
    <section id="garden" className="garden">
      <Heading title="Welcome to Our Little Flower Garden" sub="Every bloom here is twisted from fuzzy wire. Tap one to meet it." />
      <div className="garden-scene">
        <svg className="hills" viewBox="0 0 1200 300" preserveAspectRatio="none" aria-hidden="true">
          <path d="M0 150 C180 60 330 190 520 120 S860 40 1200 140 V300 H0Z" fill="#a98bd6" opacity=".45" />
          <path d="M0 210 C220 130 420 250 660 180 S1000 130 1200 200 V300 H0Z" fill="#8f79bd" opacity=".4" />
          <path d="M0 250 C260 200 520 290 780 240 S1080 220 1200 250 V300 H0Z" fill="#7d9a86" opacity=".5" />
        </svg>
        <Sparkles count={26} /><Petals count={7} />
        <Stage camera={{ position: [0, 1.1, 8], fov: 34 }} label="Interactive garden of fuzzy-wire flowers. Use the buttons below to choose a flower." fallback={makeBouquet({ arrangement: 'custom', stems: PLANTS })}>
          <Garden plants={PLANTS} active={active} onPick={setActive} />
        </Stage>
        <div className="grass" aria-hidden="true" />
        <div className="fireflies" aria-hidden="true">{Array.from({ length: 14 }, (_, i) => <i key={i} style={{ left: `${(i * 61.8) % 96}%`, top: `${25 + ((i * 29) % 60)}%`, animationDelay: `${-i * 0.9}s` }} />)}</div>
        <AnimatePresence mode="wait">
          {p && (
            <motion.div key={active} className="bloom-card" aria-live="polite" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
              <button type="button" className="icon-btn" onClick={() => setActive((active - 1 + PLANTS.length) % PLANTS.length)} aria-label="Previous flower"><ChevronLeft size={18} /></button>
              <div><h3>{p.name}</h3><p>{p.note}</p></div>
              <button type="button" className="icon-btn" onClick={() => setActive((active + 1) % PLANTS.length)} aria-label="Next flower"><ChevronRight size={18} /></button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      <div className="chips center" role="group" aria-label="Choose a flower">
        {PLANTS.map((f, i) => (
          <button key={f.name} type="button" className="chip" aria-pressed={active === i} onClick={() => setActive(active === i ? -1 : i)}>
            <span className="dot" style={{ background: f.color }} />{f.name}
          </button>
        ))}
      </div>
    </section>
  );
}
