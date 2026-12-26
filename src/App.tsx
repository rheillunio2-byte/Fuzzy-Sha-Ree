import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useScroll } from 'framer-motion';
import { ShoppingBag, Menu, X } from 'lucide-react';
import Hero from './sections/Hero';
import GardenSection from './sections/GardenSection';
import Collection from './sections/Collection';
import Studio from './sections/Studio';
import { About, Gallery, HowTo, Contact, Footer, NAV } from './sections/Story';
import { CartDrawer, Checkout } from './components/Order';
import { Cursor } from './components/Decor';
import { makeBouquet, ARRANGEMENTS, type Bouquet, type Category, type Product } from './config/catalog';
import { customItem, type CartItem } from './lib/orders';
import { goTo, usePersisted } from './lib/hooks';
import logo from './assets/logo.webp';

const uid = () => Math.random().toString(36).slice(2, 10);
const okBouquet = (v: unknown) => { const b = v as Bouquet; return !!b && Array.isArray(b.stems) && b.stems.length > 0 && Array.isArray(b.extras) && ARRANGEMENTS.some((a) => a.id === b.arrangement); };
const okCart = (v: unknown) => Array.isArray(v) && v.every((i) => i && typeof i.id === 'string' && typeof i.qty === 'number' && (!i.bouquet || okBouquet(i.bouquet)));

export default function App() {
  const [cart, setCart] = usePersisted<CartItem[]>('fsr-cart', [], okCart);
  const [bouquet, setBouquet] = usePersisted<Bouquet>('fsr-draft', makeBouquet(), okBouquet);
  const [editing, setEditing] = useState<string | null>(null);
  const [panel, setPanel] = useState<'cart' | 'checkout' | null>(null);
  const [menu, setMenu] = useState(false);
  const [filter, setFilter] = useState<Category | 'All'>('All');
  const [toast, setToast] = useState('');
  const { scrollYProgress } = useScroll();
  const count = cart.reduce((s, i) => s + i.qty, 0);

  useEffect(() => { if (!toast) return; const t = setTimeout(() => setToast(''), 2600); return () => clearTimeout(t); }, [toast]);

  const addProduct = (p: Product) => {
    setCart((c) => c.some((i) => i.productId === p.id)
      ? c.map((i) => (i.productId === p.id ? { ...i, qty: Math.min(99, i.qty + 1) } : i))
      : [...c, { id: uid(), productId: p.id, name: p.name, qty: 1, unitPrice: p.startingPrice }]);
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
    setPanel('checkout');
  };

  return (
    <>
      <a className="skip" href="#studio" onClick={(e) => { e.preventDefault(); goTo('studio'); }}>Skip to the bouquet builder</a>
      <motion.div className="progress" style={{ scaleX: scrollYProgress }} />
      <header className="topbar">
        <button type="button" className="logo-btn" onClick={() => goTo('home')}><img src={logo} alt="" width={44} height={44} /><span>Fuzzy Sha-Ree</span></button>
        <nav aria-label="Main" className={menu ? 'open' : ''}>
          {NAV.slice(1).map(([id, l]) => <button key={id} type="button" onClick={() => { setMenu(false); goTo(id); }}>{l}</button>)}
        </nav>
        <motion.button key={count} type="button" className="icon-btn cart-btn" onClick={() => setPanel('cart')} aria-label={`Open your order, ${count} items`} initial={{ scale: count ? 1.3 : 1 }} animate={{ scale: 1 }}>
          <ShoppingBag size={20} />{count > 0 && <b>{count}</b>}
        </motion.button>
        <button type="button" className="icon-btn menu-btn" onClick={() => setMenu(!menu)} aria-expanded={menu} aria-label="Menu">{menu ? <X size={20} /> : <Menu size={20} />}</button>
      </header>

      <main>
        <Hero />
        <GardenSection />
        <Collection filter={filter} setFilter={setFilter} onAdd={addProduct} onCustomize={(p) => toStudio(p.preset, null)} />
        <Studio bouquet={bouquet} setBouquet={setBouquet} editing={!!editing} onAdd={addCustom} onCheckout={checkout} onCancelEdit={() => setEditing(null)} />
        <Gallery />
        <About />
        <HowTo />
        <Contact />
      </main>
      <Footer onCategory={(c) => { setFilter(c); goTo('collection'); }} />

      <AnimatePresence>
        {panel === 'cart' && (
          <CartDrawer key="cart" cart={cart} onClose={() => setPanel(null)}
            onQty={(id, qty) => setCart((c) => c.map((i) => (i.id === id ? { ...i, qty } : i)))}
            onRemove={(id) => { setCart((c) => c.filter((i) => i.id !== id)); if (editing === id) setEditing(null); }}
            onEdit={(i) => toStudio(i.bouquet!, i.id)}
            onCheckout={() => setPanel('checkout')}
            onBrowse={() => { setPanel(null); setTimeout(() => goTo('collection'), 60); }} />
        )}
        {panel === 'checkout' && <Checkout key="checkout" cart={cart} onClose={() => setPanel(null)} onClear={() => { setCart([]); setEditing(null); }} />}
      </AnimatePresence>
      <div className="toast" role="status">{toast && <motion.span initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }}>{toast} <button type="button" onClick={() => setPanel('cart')}>View</button></motion.span>}</div>
      <Cursor />
    </>
  );
}
