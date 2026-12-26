import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Heading, Modal, Render, Magnetic } from '../components/ui';
import TurnButtons from '../components/TurnButtons';
import { CATEGORIES, PRODUCTS, colorName, inColor, type Product, type Category } from '../config/catalog';
import { money } from '../config/pricing';

const price = (p: Product) => (p.startingPrice == null ? 'Price on request' : `Starting at ${money(p.startingPrice)}`);
const count = (c: Category | 'All') => (c === 'All' ? PRODUCTS.length : PRODUCTS.filter((p) => p.category === c).length);

interface Props { filter: Category | 'All'; setFilter: (c: Category | 'All') => void; onCustomize: (p: Product, color?: string) => void; onAdd: (p: Product, color?: string) => void }

function Detail({ product: p, onClose, onCustomize, onAdd }: { product: Product; onClose: () => void } & Pick<Props, 'onCustomize' | 'onAdd'>) {
  const [color, setColor] = useState<string | undefined>();
  const [turn, setTurn] = useState(0.35);
  return (
    <Modal title={p.name} onClose={onClose}>
      <div className="detail">
        <div>
          <div className="detail-art">
            <Render shot={{ kind: p.render, bouquet: inColor(p, color), turn: Math.round(turn * 100) / 100 }} photo={p.photo} alt={`${p.name}, sample render`} />
          </div>
          {!p.photo && <TurnButtons onTurn={(r) => setTurn((t) => t + r)} />}
        </div>
        <div>
          <p className="detail-lede">{p.description}</p>
          <fieldset className="colors">
            <legend>Colour: {color ? colorName(color) : 'as shown'}</legend>
            <button type="button" className="chip" aria-pressed={!color} onClick={() => setColor(undefined)}>As shown</button>
            {p.colors.map((c) => (
              <button key={c} type="button" className="color-dot" style={{ background: c }} aria-pressed={color === c} aria-label={colorName(c)} title={colorName(c)} onClick={() => setColor(c)} />
            ))}
          </fieldset>
          <dl className="facts">
            <div><dt>Category</dt><dd>{p.category}</dd></div>
            <div><dt>Price</dt><dd>{price(p)}</dd></div>
            <div><dt>Customization</dt><dd>{p.customizable ? 'Available' : 'Not offered'}</dd></div>
          </dl>
          <p className="small">Sample design. Availability is confirmed when you contact the shop.</p>
          <div className="actions">
            <Magnetic onClick={() => { onAdd(p, color); onClose(); }}>Add to order</Magnetic>
            <Magnetic className="btn-ghost" onClick={() => { onCustomize(p, color); onClose(); }}>Customize</Magnetic>
          </div>
        </div>
      </div>
    </Modal>
  );
}

export default function Collection({ filter, setFilter, onCustomize, onAdd }: Props) {
  const [open, setOpen] = useState<Product | null>(null);
  const list = PRODUCTS.filter((p) => filter === 'All' || p.category === filter);
  return (
    <section id="collection" className="collection">
      <Heading title="Our Lovely Creations" sub="Every flower has its own little story." />
      <p className="sample-note">These are sample designs shown as 3D renders. The shop owners will confirm what is available and the price.</p>
      <div className="chips center" role="group" aria-label="Filter by category">
        {(['All', ...CATEGORIES] as const).map((c) => (
          <button key={c} type="button" className="chip" aria-pressed={filter === c} onClick={() => setFilter(c)}>
            {filter === c && <motion.span layoutId="chip-bg" className="chip-bg" />}
            <span>{c}</span><b>{count(c)}</b>
          </button>
        ))}
      </div>
      <p className="visually-hidden" role="status">{list.length} {list.length === 1 ? 'design' : 'designs'} shown</p>
      <motion.ul layout className="products">
        <AnimatePresence mode="popLayout">
          {list.map((p) => (
            <motion.li layout key={p.id} className="product" initial={{ opacity: 0, scale: 0.92 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.92 }}>
              <button type="button" className="product-art" onClick={() => setOpen(p)} aria-label={`View ${p.name}`}>
                <Render shot={{ kind: p.render, bouquet: p.preset }} photo={p.photo} alt="" />
              </button>
              <div className="tag">
                <h3>{p.name}</h3>
                <p>{p.description}</p>
                <div className="tag-meta">
                  <span>{price(p)}</span>
                  <span className="swatches" role="img" aria-label={`Colours: ${p.colors.map(colorName).join(', ')}`}>
                    {p.colors.map((c) => <i key={c} style={{ background: c }} title={colorName(c)} />)}
                  </span>
                </div>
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
        {open && <Detail product={open} onClose={() => setOpen(null)} onAdd={onAdd} onCustomize={onCustomize} />}
      </AnimatePresence>
    </section>
  );
}
