import p0 from '../assets/photos/purple-lilies.webp';
import p1 from '../assets/photos/midnight-tulips.webp';
import p2 from '../assets/photos/tulip-dome.webp';
import p3 from '../assets/photos/blue-ribbon-tulips.webp';
import p4 from '../assets/photos/ocean-lilies.webp';
import p5 from '../assets/photos/red-lilies.webp';
import p6 from '../assets/photos/grand-blue.webp';
import p7 from '../assets/photos/red-bloom.webp';
import p8 from '../assets/photos/mini-pot.webp';
import p9 from '../assets/photos/lily-holders.webp';
import p10 from '../assets/photos/keychains.webp';
import p11 from '../assets/photos/money-bouquet.webp';
import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, Phone, MessageCircle, Search, Flower2, Palette, ClipboardCheck, HeartHandshake } from 'lucide-react';
import { Heading, Modal, Render, Facebook } from '../components/ui';
import { Petals, Sparkles } from '../components/Decor';
import { BUSINESS, TEL } from '../config/business';
import { CATEGORIES, makeBouquet, type Category } from '../config/catalog';
import { goTo, reducedMotion } from '../lib/hooks';
import logo from '../assets/logo.webp';

const reveal = { initial: reducedMotion ? false : { opacity: 0, y: 30 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true, margin: '-60px' } };

export function About() {
  return (
    <section id="about" className="about">
      <Heading title="Behind Every Bloom, There's a Little Love." />
      <div className="about-grid">
        <motion.div className="about-logo" {...reveal}><img src={logo} alt="Fuzzy Sha-Rhe logo: a bouquet of fuzzy-wire flowers" width={420} height={420} loading="lazy" /></motion.div>
        <div>
          <p className="story">Fuzzy Sha-Rhe was created from a love for creativity, thoughtful gifts, and the beauty of handmade flowers. We believe that even the simplest gestures can become meaningful memories. Through every carefully crafted fuzzy-wire flower, we hope to bring smiles, warmth, and a little happiness to someone's day.</p>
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

const FILTERS = ['All', 'Bouquets', 'Pots', 'Keychains', 'Money bouquets'] as const;
/** Real handmade pieces. To add one, drop a photo in assets/photos and add a row. */
const SHOTS = [
  { title: 'Purple lily bouquet', group: 'Bouquets', photo: p0 },
  { title: 'Black and violet tulips', group: 'Bouquets', photo: p1 },
  { title: 'Tulip dome bouquet', group: 'Bouquets', photo: p2 },
  { title: 'Blue ribbon tulips', group: 'Bouquets', photo: p3 },
  { title: 'Ocean blue lilies', group: 'Bouquets', photo: p4 },
  { title: 'Red and white lilies', group: 'Bouquets', photo: p5 },
  { title: 'Grand blue lily bouquet', group: 'Bouquets', photo: p6 },
  { title: 'Single red bloom', group: 'Bouquets', photo: p7 },
  { title: 'Mini flower pot', group: 'Pots', photo: p8 },
  { title: 'Lily holders', group: 'Pots', photo: p9 },
  { title: 'Keychain friends', group: 'Keychains', photo: p10 },
  { title: 'Money bouquet', group: 'Money bouquets', photo: p11 },
];

export function Gallery() {
  const [f, setF] = useState<(typeof FILTERS)[number]>('All');
  const [open, setOpen] = useState<number | null>(null);
  const list = SHOTS.filter((s) => f === 'All' || s.group === f);
  const move = (d: number) => setOpen((o) => (o! + d + list.length) % list.length);
  const item = open == null ? null : list[open];
  return (
    <section id="gallery" className="gallery">
      <Heading title="Made by our hands" />
      <p className="sample-note">These are examples of our work. Tell us your colours and we will make yours.</p>
      <div className="chips center" role="group" aria-label="Filter photos">
        {FILTERS.map((x) => <button key={x} type="button" className="chip" aria-pressed={f === x} onClick={() => setF(x)}>{x}</button>)}
      </div>
      <div className="polaroids">
        {list.map((s, i) => (
          <motion.button layout="position" type="button" key={s.title} className="polaroid" onClick={() => setOpen(i)}
            initial={{ opacity: 0, scale: 0.85 }} animate={{ opacity: 1, scale: 1 }} transition={{ type: 'spring', delay: i * 0.04 }}>
            <img src={s.photo} alt={s.title} loading="lazy" /><span>{s.title}</span>
          </motion.button>
        ))}
      </div>
      <AnimatePresence>
        {item && (
          <Modal title={item.title} onClose={() => setOpen(null)}>
            <div className="lightbox" onKeyDown={(e) => { if (e.key === 'ArrowLeft') move(-1); if (e.key === 'ArrowRight') move(1); }}>
              <img className="lightbox-photo" src={item.photo} alt={item.title} />
              <div className="row">
                <button type="button" className="icon-btn" onClick={() => move(-1)} aria-label="Previous photo"><ChevronLeft /></button>
                <a className="btn btn-small btn-fb" href={BUSINESS.facebook} target="_blank" rel="noreferrer">Ask about this on Facebook</a>
                <button type="button" className="icon-btn" onClick={() => move(1)} aria-label="Next photo"><ChevronRight /></button>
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
        <p className="brand">Fuzzy Sha-Rhe</p>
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

export const NAV = [['home', 'Home'], ['gallery', 'Our Work'], ['garden', 'Garden'], ['collection', 'Collection'], ['studio', 'Build a Bouquet'], ['about', 'About'], ['how', 'How to Order'], ['contact', 'Contact']];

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
        <p className="foot-word">Fuzzy Sha-Rhe</p>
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
