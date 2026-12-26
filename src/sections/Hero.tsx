import { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Flower2 } from 'lucide-react';
import TurnButtons from '../components/TurnButtons';
import { Stage, LiveBouquet, CameraRig } from '../three/Stage';
import { Petals, Sparkles } from '../components/Decor';
import { Magnetic } from '../components/ui';
import { makeBouquet } from '../config/catalog';
import { goTo, reducedMotion } from '../lib/hooks';

const HERO = makeBouquet({
  arrangement: 'round',
  stems: ([
    ['rose', '#b48be0'], ['daisy', '#f8f0e8'], ['tulip', '#b48be0'], ['daisy', '#f8f0e8'], ['tulip', '#a878d8'],
    ['lavender', '#9d6fd6'], ['rose', '#f8f0e8'], ['lavender', '#9d6fd6'], ['rose', '#f5a9c9'], ['daisy', '#f8f0e8'], ['tulip', '#b48be0'], ['rose', '#8f5cc4'],
  ] as const).map(([type, color]) => ({ type, color })),
  wrapColor: '#c5a6e8',
});

/** A paper tag on a string, like the ones tied to a finished bouquet. */
const HangTag = ({ className, children }: { className: string; children: string }) => (
  <div className={`hang ${className}`} aria-hidden="true"><i /><span>{children}</span></div>
);

export default function Hero() {
  const [turn, setTurn] = useState(0);
  const rise = (d: number) => ({ initial: reducedMotion ? false : { opacity: 0, y: 22 }, animate: { opacity: 1, y: 0 }, transition: { delay: d, duration: 0.7, ease: [0.2, 0.8, 0.2, 1] as const } });
  return (
    <section id="home" className="hero">
      <div className="window" aria-hidden="true" />
      <div className="shelf shelf-a" aria-hidden="true" /><div className="shelf shelf-b" aria-hidden="true" />
      <div className="lights" aria-hidden="true">{Array.from({ length: 16 }, (_, i) => <i key={i} style={{ animationDelay: `${i * 0.21}s`, marginTop: `${Math.sin((i / 15) * Math.PI * 3) * 14 + 16}px` }} />)}</div>
      <Sparkles />
      <div className="hero-grid">
        <div className="hero-copy">
          <h1 className="wordmark" aria-label="Fuzzy Sha-Ree">
            <motion.span data-text="Fuzzy" {...rise(0.1)}>Fuzzy</motion.span>
            <motion.span data-text="Sha-Ree" {...rise(0.28)}>Sha-Ree</motion.span>
          </h1>
          <motion.p className="tagline" {...rise(0.5)}>Little Blooms, Made with Love.</motion.p>
          <motion.p className="lede" {...rise(0.65)}>Handcrafted fuzzy-wire flowers, made to turn ordinary moments into unforgettable memories.</motion.p>
          <motion.div className="actions" {...rise(0.85)}>
            <Magnetic className="btn-big" onClick={() => goTo('studio')}><Flower2 size={20} />CREATE YOUR OWN BOUQUET</Magnetic>
            <Magnetic className="btn-ghost btn-big" onClick={() => goTo('collection')}>EXPLORE OUR COLLECTION<ArrowRight size={18} /></Magnetic>
          </motion.div>
        </div>
        <div className="hero-stage">
          <div className="pedestal" aria-hidden="true" />
          <HangTag className="hang-a">made by hand</HangTag>
          <HangTag className="hang-b">with love</HangTag>
          <Stage camera={{ position: [0, 2, 11], fov: 30 }} label="A turning 3D bouquet of purple, white and pink fuzzy-wire flowers" fallback={HERO}>
            <CameraRig from={[-2.5, 2.4, 11]} to={[0, 0.9, 7.6]} />
            <LiveBouquet bouquet={HERO} intro turn={turn} fill={0.93} distance={7.65} />
          </Stage>
          <TurnButtons onTurn={(r) => setTurn((t) => t + r)} />
        </div>
      </div>
      <Petals />
      <button type="button" className="scroll-cue" onClick={() => goTo('garden')}><span />Scroll to the garden</button>
    </section>
  );
}
