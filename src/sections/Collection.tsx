import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Heading, Modal, Render, Magnetic } from '../components/ui';
import { CATEGORIES, PRODUCTS, colorName, type Product, type Category } from '../config/catalog';
import { money } from '../config/pricing';

const price = (p: Product) => (p.startingPrice == null ? 'Price on request' : `Starting at ${money(p.startingPrice)}`);
const Swatches = ({ colors }: { colors: string[] }) => (
  <span className="swatches" aria-label={`Colours: ${colors.map(colorName).join(', ')}`}>
    {colors.map((c) => <i key={c} style={{ background: c }} title={colorName(c)} />)}
  </span>
);

export default function Collection({ filter, setFilter, onCustomize, onAdd }: { filter: Category | 'All'; setFilter: (c: Category | 'All') => void; onCustomize: (p: Product) => void; onAdd: (p: Product) => void }) {
  const [open, setOpen] = useState<Product | null>(null);
  const list = PRODUCTS.filter((p) => filter === 'All' || p.category === filter);
  const shot = (p: Product) => ({ kind: p.render, bouquet: p.preset });
  return (
    <section id="collection" className="collection">
      <Heading title="Our Lovely Creations" sub="Every flower has its own little story." />
      <p className="sample-note">These are sample designs shown as 3D renders. The shop owners will confirm what is available and the price.</p>
      <div className="chips center" role="group" aria-label="Filter by category">
        {(['All', ...CATEGORIES] as const).map((c) => (
          <button key={c} type="button" className="chip" aria-pressed={filter === c} onClick={() => setFilter(c)}>{c}</button>
        ))}
      </div>
      <motion.ul layout className="products">
        <AnimatePresence mode="popLayout">
          {list.map((p, i) => (
            <motion.li layout key={p.id} className={`product shape-${i % 4}`} initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }}>
              <button type="button" className="product-art" onClick={() => setOpen(p)} aria-label={`View ${p.name}`}>
                <Render shot={shot(p)} photo={p.photo} alt={`${p.name}, sample render`} />
              </button>
              <div className="tag">
                <h3>{p.name}</h3>
                <p>{p.description}</p>
                <div className="tag-meta"><span>{price(p)}</span><Swatches colors={p.colors} /></div>
                <p className="small">{p.customizable ? 'Customization available' : 'Made as shown'}</p>
                <div className="row">
                  <button type="button" className="link" onClick={() => setOpen(p)}>View Details</button>
                  <button type="button" className="btn btn-small" onClick={() => onCustomize(p)}>Customize</button>
                </div>
              </div>
            </motion.li>
          ))}
        </AnimatePresence>
      </motion.ul>
      <AnimatePresence>
        {open && (
          <Modal title={open.name} onClose={() => setOpen(null)}>
            <div className="detail">
              <div className="detail-art"><Render shot={{ ...shot(open), turn: 0.35 }} photo={open.photo} alt={`${open.name}, sample render`} /></div>
              <div>
                <p>{open.description}</p>
                <dl>
                  <dt>Category</dt><dd>{open.category}</dd>
                  <dt>Price</dt><dd>{price(open)}</dd>
                  <dt>Colour options</dt><dd>{open.colors.map(colorName).join(', ')}</dd>
                  <dt>Customization</dt><dd>{open.customizable ? 'Available' : 'Not offered'}</dd>
                </dl>
                <p className="small">Sample design. Availability is confirmed when you contact the shop.</p>
                <div className="actions">
                  <Magnetic onClick={() => { onAdd(open); setOpen(null); }}>Add to order</Magnetic>
                  <Magnetic className="btn-ghost" onClick={() => { onCustomize(open); setOpen(null); }}>Customize</Magnetic>
                </div>
              </div>
            </div>
          </Modal>
        )}
      </AnimatePresence>
    </section>
  );
}
