import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, Phone, MessageCircle, Search, Flower2, Palette, ClipboardCheck, HeartHandshake } from 'lucide-react';
import { Heading, Modal, Render, Facebook } from '../components/ui';
import { Petals, Sparkles } from '../components/Decor';
import { BUSINESS, TEL } from '../config/business';
import { PRODUCTS, CATEGORIES, makeBouquet, type Category } from '../config/catalog';
import { goTo, reducedMotion } from '../lib/hooks';
import logo from '../assets/logo.webp';

const reveal = { initial: reducedMotion ? false : { opacity: 0, y: 30 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true, margin: '-60px' } };

export function About() {
  return (
    <section id="about" className="about">
      <Heading title="Behind Every Bloom, There's a Little Love." />
      <div className="about-grid">
        <motion.div className="about-logo" {...reveal}><img src={logo} alt="Fuzzy Sha-Ree logo: a bouquet of fuzzy-wire flowers" width={420} height={420} loading="lazy" /></motion.div>
        <div>
          <p className="story">Fuzzy Sha-Ree was created from a love for creativity, thoughtful gifts, and the beauty of handmade flowers. We believe that even the simplest gestures can become meaningful memories. Through every carefully crafted fuzzy-wire flower, we hope to bring smiles, warmth, and a little happiness to someone's day.</p>
          <ul className="founders">
            {BUSINESS.founders.map((f, i) => (
              <motion.li key={f} {...reveal} transition={{ delay: i * 0.15 }}>
                <span className="portrait"><Render shot={{ kind: 'keychain', w: 200, h: 200, zoom: 1.1, bouquet: makeBouquet({ stems: [{ type: 'daisy', color: i ? '#b48be0' : '#f5a9c9' }] }) }} alt="" /></span>
                <strong>{f}</strong><span>Founder</span>
              </motion.li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

const FILTERS = ['All', 'Bouquets', 'Keychains', 'Accessories'] as const;
/** GALLERY: add real photos by putting files in public/gallery and setting `photo` (and sample: false). */
const SHOTS = PRODUCTS.map((p, i) => ({
  id: p.id, title: p.name, sample: true, photo: undefined as string | undefined,
  group: p.render === 'keychain' ? 'Keychains' : p.render === 'hairclip' ? 'Accessories' : 'Bouquets',
  shot: { kind: p.render, bouquet: p.preset, w: 600, h: [760, 600, 700, 560][i % 4], turn: i % 2 ? 0.45 : -0.45 },
}));

export function Gallery() {
  const [f, setF] = useState<(typeof FILTERS)[number]>('All');
  const [open, setOpen] = useState<number | null>(null);
  const list = SHOTS.filter((s) => f === 'All' || s.group === f);
  const move = (d: number) => setOpen((o) => (o! + d + list.length) % list.length);
  const item = open == null ? null : list[open];
  return (
    <section id="gallery" className="gallery">
      <Heading title="Little Blooms, Beautiful Memories." />
      <p className="sample-note">Sample renders for now. Photos of real finished orders will appear here.</p>
      <div className="chips center" role="group" aria-label="Filter gallery">
        {FILTERS.map((x) => <button key={x} type="button" className="chip" aria-pressed={f === x} onClick={() => setF(x)}>{x}</button>)}
      </div>
      <div className="masonry">
        {list.map((s, i) => (
          <motion.button layout="position" type="button" key={s.id} className="shot" onClick={() => setOpen(i)} initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <span className="shot-art" style={{ aspectRatio: `${s.shot.w} / ${s.shot.h}` }}><Render shot={s.shot} photo={s.photo} alt={s.title} /></span>
            <span className="shot-label">{s.title}{s.sample && <em>Sample render</em>}</span>
          </motion.button>
        ))}
      </div>
      <AnimatePresence>
        {item && (
          <Modal title={item.title} onClose={() => setOpen(null)}>
            <div className="lightbox" onKeyDown={(e) => { if (e.key === 'ArrowLeft') move(-1); if (e.key === 'ArrowRight') move(1); }}>
              <div className="lightbox-art"><Render shot={item.shot} photo={item.photo} alt={item.title} /></div>
              <div className="row">
                <button type="button" className="icon-btn" onClick={() => move(-1)} aria-label="Previous image"><ChevronLeft /></button>
                <span className="small">{item.sample ? 'Sample render, not a customer order' : 'Finished by Fuzzy Sha-Ree'}</span>
                <button type="button" className="icon-btn" onClick={() => move(1)} aria-label="Next image"><ChevronRight /></button>
              </div>
            </div>
          </Modal>
        )}
      </AnimatePresence>
    </section>
  );
}

const HOW = [
  [Search, 'Explore our collection.'], [Flower2, 'Choose your favorite bouquet.'], [Palette, 'Customize your flowers.'],
  [ClipboardCheck, 'Review your order.'], [MessageCircle, 'Contact us through Facebook or phone.'], [HeartHandshake, 'Confirm your order with the business.'],
] as const;

export function HowTo() {
  return (
    <section id="how" className="how">
      <Heading title="How to Order" />
      <ol>
        {HOW.map(([Icon, text], i) => (
          <motion.li key={text} {...reveal} transition={{ delay: i * 0.12 }}>
            <span className="how-bloom"><svg viewBox="0 0 100 100" aria-hidden="true">{Array.from({ length: 8 }, (_, k) => <ellipse key={k} cx="50" cy="20" rx="11" ry="19" transform={`rotate(${k * 45} 50 50)`} />)}</svg><Icon size={28} /></span>
            <p><b>{i + 1}.</b> {text}</p>
          </motion.li>
        ))}
      </ol>
    </section>
  );
}

export function Contact() {
  const bunch = makeBouquet({ arrangement: 'classic', stems: ([['tulip', '#b48be0'], ['rose', '#f5a9c9'], ['daisy', '#f8f0e8'], ['sunflower', '#f7cf46'], ['lavender', '#9d6fd6']] as const).map(([type, color]) => ({ type, color })) });
  return (
    <section id="contact" className="contact">
      <div className="contact-art"><Render shot={{ kind: 'bouquet', bouquet: bunch, w: 600, h: 680 }} alt="A fuzzy-wire bouquet" /></div>
      <div>
        <h2>Let's Make Someone's Day Bloom!</h2>
        <p className="brand">Fuzzy Sha-Ree</p>
        <dl>
          <dt>Facebook</dt><dd><a href={BUSINESS.facebook} target="_blank" rel="noopener noreferrer"><Facebook size={18} /> {BUSINESS.facebook.replace('https://www.', '')}</a></dd>
          <dt>Phone</dt><dd><a href={TEL}><Phone size={18} /> {BUSINESS.phone}</a></dd>
        </dl>
        <div className="actions">
          <a className="btn btn-fb" href={BUSINESS.facebook} target="_blank" rel="noopener noreferrer"><Facebook /> Message Us</a>
          <a className="btn btn-ghost" href={TEL}><Phone size={18} /> Call Us</a>
        </div>
      </div>
    </section>
  );
}

export const NAV = [['home', 'Home'], ['garden', 'Garden'], ['collection', 'Collection'], ['studio', 'Build a Bouquet'], ['gallery', 'Gallery'], ['about', 'About'], ['how', 'How to Order'], ['contact', 'Contact']];

export function Footer({ onCategory }: { onCategory: (c: Category) => void }) {
  const colors = ['#b48be0', '#f5a9c9', '#f8f0e8', '#d9b8f5', '#f7cf46'];
  return (
    <footer>
      <div className="meadow" aria-hidden="true">
        {Array.from({ length: 24 }, (_, i) => (
          <svg key={i} viewBox="0 0 40 120" style={{ height: `${60 + ((i * 37) % 70)}px`, animationDelay: `${-i * 0.37}s` }}>
            <path d="M20 120 Q14 70 20 26" className="stalk" />
            {Array.from({ length: 6 }, (_, k) => <ellipse key={k} cx="20" cy="14" rx="5" ry="10" fill="none" stroke={colors[i % 5]} strokeWidth="5" transform={`rotate(${k * 60} 20 24)`} />)}
            <circle cx="20" cy="24" r="5" fill="#f2bb2e" />
          </svg>
        ))}
      </div>
      <Sparkles count={30} /><Petals count={8} />
      <div className="moon" aria-hidden="true" />
      <div className="foot-hero">
        <p className="foot-word">Fuzzy Sha-Ree</p>
        <p>Little Blooms, Made with Love.</p>
        <div className="actions">
          <button type="button" className="btn btn-ghost" onClick={() => goTo('studio')}>Create your bouquet</button>
          <a className="btn btn-fb" href={BUSINESS.facebook} target="_blank" rel="noopener noreferrer"><Facebook /> Message us</a>
        </div>
      </div>
      <div className="foot-grid">
        <div><img src={logo} alt="" width={96} height={96} loading="lazy" /></div>
        <nav aria-label="Footer"><h3>Visit</h3>{NAV.map(([id, l]) => <button key={id} type="button" onClick={() => goTo(id)}>{l}</button>)}</nav>
        <div><h3>Creations</h3>{CATEGORIES.map((c) => <button key={c} type="button" onClick={() => onCategory(c)}>{c}</button>)}</div>
        <div><h3>Say hello</h3><a href={BUSINESS.facebook} target="_blank" rel="noopener noreferrer"><Facebook size={16} /> Facebook page</a><a href={TEL}><Phone size={16} /> {BUSINESS.phone}</a><h3>Founders</h3>{BUSINESS.founders.map((f) => <p key={f}>{f}</p>)}</div>
      </div>
      <p className="copyright">© {new Date().getFullYear()} {BUSINESS.name}. All rights reserved.</p>
    </footer>
  );
}
