import { useEffect, useState } from 'react';
import { AnimatePresence, MotionConfig, motion, useScroll } from 'framer-motion';
import { ShoppingBag, Menu, X } from 'lucide-react';
import Hero from './sections/Hero';
import GardenSection from './sections/GardenSection';
import Collection from './sections/Collection';
import Studio from './sections/Studio';
import { About, Gallery, HowTo, Contact, Footer, NAV } from './sections/Story';
import { CartDrawer, Checkout } from './components/Order';
import { Cursor, ClickHearts } from './components/Decor';
import { makeBouquet, inColor, type Bouquet, type Category, type Product } from './config/catalog';
import { isBouquet, isCart } from './lib/validate';
import { Modal } from './components/ui';
import { customItem, type CartItem } from './lib/orders';
import { goTo, usePersisted, useActiveSection } from './lib/hooks';
import { SoundToggle } from './components/Sounds';
import logo from './assets/logo.webp';

const uid = () => Math.random().toString(36).slice(2, 10);
/** Same design, ignoring the order of the chosen extras. */
const same = (a: Bouquet, b: Bouquet) => JSON.stringify({ ...a, extras: [...a.extras].sort() }) === JSON.stringify({ ...b, extras: [...b.extras].sort() });
const SECTIONS = NAV.map(([id]) => id);

export default function App() {
  const [cart, setCart] = usePersisted<CartItem[]>('fsr-cart', [], isCart);
  const [bouquet, setBouquet] = usePersisted<Bouquet>('fsr-draft', makeBouquet(), isBouquet);
  const [editing, setEditing] = useState<string | null>(null);
  const [panel, setPanel] = useState<'cart' | 'checkout' | null>(null);
  const [menu, setMenu] = useState(false);
  const [filter, setFilter] = useState<Category | 'All'>('All');
  const [toast, setToast] = useState('');
  const [removed, setRemoved] = useState<{ item: CartItem; index: number } | null>(null);
  const [askAdd, setAskAdd] = useState(false);
  const active = useActiveSection(SECTIONS);
  const { scrollYProgress } = useScroll();
  const count = cart.reduce((s, i) => s + i.qty, 0);

  useEffect(() => { if (!toast) return; const t = setTimeout(() => setToast(''), 2600); return () => clearTimeout(t); }, [toast]);

  useEffect(() => {
    if (!menu) return;
    const close = (e: KeyboardEvent) => e.key === 'Escape' && setMenu(false);
    window.addEventListener('keydown', close);
    return () => window.removeEventListener('keydown', close);
  }, [menu]);

  const addProduct = (p: Product, color?: string) => {
    const match = (i: CartItem) => i.productId === p.id && i.color === color;
    setCart((c) => c.some(match)
      ? c.map((i) => (match(i) ? { ...i, qty: Math.min(99, i.qty + 1) } : i))
      : [...c, { id: uid(), productId: p.id, name: p.name, qty: 1, color }]);
    setToast(`${p.name} added to your order`);
  };
  const addCustom = () => {
    setCart((c) => editing && c.some((i) => i.id === editing)
      ? c.map((i) => (i.id === editing ? customItem(bouquet, i.id, i.qty) : i))
      : [...c, customItem(bouquet, uid())]);
    setToast(editing ? 'Changes saved' : 'Bouquet added to your order');
    setEditing(null);
  };
  const toStudio = (b: Bouquet, id: string | null) => { setBouquet(structuredClone(b)); setEditing(id); setPanel(null); setTimeout(() => goTo('studio'), 60); };
  const checkout = () => {
    if (!cart.length || editing) addCustom();
    else if (!cart.some((i) => i.bouquet && same(i.bouquet, bouquet))) return setAskAdd(true);
    setPanel('checkout');
  };
  const remove = (id: string) => {
    const index = cart.findIndex((i) => i.id === id);
    setRemoved({ item: cart[index], index });
    setCart(cart.filter((i) => i.id !== id));
    if (editing === id) setEditing(null);
  };
  const undoRemove = () => {
    if (!removed) return;
    setCart((c) => [...c.slice(0, removed.index), removed.item, ...c.slice(removed.index)]);
    setRemoved(null);
  };

  return (
    <MotionConfig reducedMotion="user">
      <a className="skip" href="#studio" onClick={(e) => { e.preventDefault(); goTo('studio'); }}>Skip to the bouquet builder</a>
      <motion.div className="progress" style={{ scaleX: scrollYProgress }} />
      <header className="topbar">
        <button type="button" className="logo-btn" onClick={() => goTo('home')}><img src={logo} alt="" width={44} height={44} /><span>Fuzzy Sha-Rhe</span></button>
        <nav aria-label="Main" className={menu ? 'open' : ''}>
          {NAV.slice(1).map(([id, l]) => <button key={id} type="button" aria-current={active === id ? 'true' : undefined} onClick={() => { setMenu(false); goTo(id); }}>{l}</button>)}
        </nav>
        <SoundToggle />
        <motion.button key={count} type="button" className="icon-btn cart-btn" onClick={() => setPanel('cart')} aria-label={`Open your order, ${count} items`} initial={{ scale: count ? 1.3 : 1 }} animate={{ scale: 1 }}>
          <ShoppingBag size={20} />{count > 0 && <b>{count}</b>}
        </motion.button>
        <button type="button" className="icon-btn menu-btn" onClick={() => setMenu(!menu)} aria-expanded={menu} aria-label="Menu">{menu ? <X size={20} /> : <Menu size={20} />}</button>
      </header>

      <main>
        <Hero />
        <Gallery />
        <GardenSection />
        <Collection filter={filter} setFilter={setFilter} onAdd={addProduct} onCustomize={(p, color) => toStudio(inColor(p, color), null)} />
        <Studio bouquet={bouquet} setBouquet={setBouquet} editing={!!editing} onAdd={addCustom} onCheckout={checkout} onCancelEdit={() => setEditing(null)} />
        <About />
        <HowTo />
        <Contact />
      </main>
      <Footer onCategory={(c) => { setFilter(c); goTo('collection'); }} />

      <AnimatePresence>
        {panel === 'cart' && (
          <CartDrawer key="cart" cart={cart} removed={removed?.item ?? null} onUndo={undoRemove} onClose={() => { setPanel(null); setRemoved(null); }}
            onQty={(id, qty) => setCart((c) => c.map((i) => (i.id === id ? { ...i, qty } : i)))}
            onRemove={remove}
            onEdit={(i) => toStudio(i.bouquet!, i.id)}
            onCheckout={() => setPanel('checkout')}
            onBrowse={() => { setPanel(null); setTimeout(() => goTo('collection'), 60); }} />
        )}
        {askAdd && (
          <Modal key="ask" title="Include this bouquet?" onClose={() => setAskAdd(false)}>
            <p>The design in the builder is not in your order yet.</p>
            <div className="actions">
              <button type="button" className="btn" onClick={() => { addCustom(); setAskAdd(false); setPanel('checkout'); }}>Add it and continue</button>
              <button type="button" className="btn btn-ghost" onClick={() => { setAskAdd(false); setPanel('checkout'); }}>Continue without it</button>
            </div>
          </Modal>
        )}
        {panel === 'checkout' && <Checkout key="checkout" cart={cart} onClose={() => setPanel(null)} onClear={() => { setCart([]); setEditing(null); }} />}
      </AnimatePresence>
      <div className="toast" role="status">{toast && <motion.span initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }}>{toast} <button type="button" onClick={() => setPanel('cart')}>View</button></motion.span>}</div>
      <Cursor />
      <ClickHearts />
    </MotionConfig>
  );
}
