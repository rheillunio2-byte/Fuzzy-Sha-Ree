import { Flower2, Images } from 'lucide-react';
import { Petals, Sparkles, Bee } from '../components/Decor';
import { Magnetic } from '../components/ui';
import { goTo } from '../lib/hooks';
import cover from '../assets/cover.webp';
import logo from '../assets/logo.webp';

export default function Hero() {
  return (
    <section id="home" className="hero">
      <Sparkles />
      <div className="hero-inner">
        <h1 className="cover">
          <picture>
            <source media="(max-width: 700px)" srcSet={logo} />
            <img src={cover} alt="Fuzzy Sha-Rhe. Fuzzy wire bouquets and more." />
          </picture>
        </h1>
        <p className="lede">Handmade fuzzy-wire bouquets, pots and keychains that stay in bloom.</p>
        <div className="actions">
          <Magnetic className="btn-big" onClick={() => goTo('studio')}><Flower2 size={20} />Create your bouquet</Magnetic>
          <Magnetic className="btn-ghost btn-big" onClick={() => goTo('gallery')}><Images size={20} />See our work</Magnetic>
        </div>
      </div>
      <Bee />
      <Petals />
    </section>
  );
}
