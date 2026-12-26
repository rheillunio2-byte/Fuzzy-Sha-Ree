import { useState, type FormEvent } from 'react';
import { Minus, Plus, Trash2, Pencil, Phone, Copy } from 'lucide-react';
import { Modal, Render, Magnetic, Facebook } from './ui';
import { BUSINESS, TEL } from '../config/business';
import { PRODUCTS, makeBouquet } from '../config/catalog';
import { money, SAMPLE_PRICES } from '../config/pricing';
import { orderText, saveOrder, stemSummary, totals, type CartItem, type Customer } from '../lib/orders';
import { load } from '../lib/hooks';

const Thumb = ({ item }: { item: CartItem }) => {
  const p = PRODUCTS.find((x) => x.id === item.productId);
  return <Render shot={{ kind: p?.render ?? 'bouquet', w: 160, h: 180, bouquet: item.bouquet ?? p?.preset ?? makeBouquet() }} photo={p?.photo} alt={item.name} />;
};
const TotalLine = ({ cart }: { cart: CartItem[] }) => {
  const t = totals(cart);
  return (
    <>
      <div className="total"><span>Estimated total</span><strong>{money(t.total)}{t.unpriced ? ' +' : ''}</strong></div>
      {t.unpriced && <p className="small">Plus items priced on request.</p>}
      {SAMPLE_PRICES && <p className="sample-note">Custom bouquet amounts use sample pricing.</p>}
    </>
  );
};

export function CartDrawer({ cart, onClose, onQty, onRemove, onEdit, onCheckout, onBrowse }: { cart: CartItem[]; onClose: () => void; onQty: (id: string, q: number) => void; onRemove: (id: string) => void; onEdit: (i: CartItem) => void; onCheckout: () => void; onBrowse: () => void }) {
  return (
    <Modal title="Your order" onClose={onClose} side>
      {!cart.length ? (
        <div className="empty"><p>Your basket is waiting for its first bloom.</p><Magnetic onClick={onBrowse}>Browse the collection</Magnetic></div>
      ) : (
        <>
          <ul className="cart">
            {cart.map((i) => (
              <li key={i.id}>
                <div className="cart-thumb"><Thumb item={i} /></div>
                <div>
                  <h3>{i.name}</h3>
                  {i.bouquet && <p className="small">{stemSummary(i.bouquet.stems)}</p>}
                  <p>{i.unitPrice == null ? 'Price on request' : money(i.unitPrice * i.qty)}</p>
                  <div className="stepper">
                    <button type="button" className="icon-btn" onClick={() => onQty(i.id, i.qty - 1)} disabled={i.qty <= 1} aria-label={`Fewer ${i.name}`}><Minus size={16} /></button>
                    <output aria-label="Quantity">{i.qty}</output>
                    <button type="button" className="icon-btn" onClick={() => onQty(i.id, i.qty + 1)} disabled={i.qty >= 99} aria-label={`More ${i.name}`}><Plus size={16} /></button>
                    {i.bouquet && <button type="button" className="icon-btn" onClick={() => onEdit(i)} aria-label={`Edit ${i.name}`}><Pencil size={16} /></button>}
                    <button type="button" className="icon-btn" onClick={() => onRemove(i.id)} aria-label={`Remove ${i.name}`}><Trash2 size={16} /></button>
                  </div>
                </div>
              </li>
            ))}
          </ul>
          <TotalLine cart={cart} />
          <Magnetic className="btn-block" onClick={onCheckout}>Continue to checkout</Magnetic>
        </>
      )}
    </Modal>
  );
}

const today = () => { const d = new Date(); d.setMinutes(d.getMinutes() - d.getTimezoneOffset()); return d.toISOString().slice(0, 10); };

function validate(c: Customer) {
  const e: Partial<Record<keyof Customer, string>> = {};
  if (c.name.trim().length < 2) e.name = 'Enter your full name.';
  if (!/^(\+?63|0)9\d{9}$/.test(c.phone.replace(/[\s-]/g, ''))) e.phone = 'Enter a mobile number such as 09XX XXX XXXX.';
  if (c.facebook && !/(facebook\.com|fb\.com|fb\.me)\//i.test(c.facebook)) e.facebook = 'Paste a Facebook profile link, or leave this empty.';
  if (c.method === 'delivery' && c.address.trim().length < 8) e.address = 'Enter the full delivery address.';
  if (!c.date) e.date = 'Choose your preferred date.';
  else if (c.date < today()) e.date = 'Choose today or a later date.';
  return e;
}

export function Checkout({ cart, onClose, onClear }: { cart: CartItem[]; onClose: () => void; onClear: () => void }) {
  const [c, setC] = useState<Customer>(() => ({ name: '', phone: '', facebook: '', method: 'delivery', address: '', date: '', notes: '', ...load<Partial<Customer>>('fsr-customer', {}), }));
  const [errors, setErrors] = useState<ReturnType<typeof validate>>({});
  const [done, setDone] = useState<{ text: string; ref: string; status: string; cart: CartItem[] } | null>(null);
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState('');
  const set = (p: Partial<Customer>) => setC((x) => ({ ...x, ...p }));

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const found = validate(c);
    setErrors(found);
    const bad = Object.keys(found)[0];
    if (bad) { document.getElementById(`co-${bad}`)?.focus(); return; }
    setBusy(true);
    const ref = `FSR-${Date.now().toString(36).slice(-6).toUpperCase()}`;
    const status = await saveOrder(ref, cart, c);
    setDone({ ref, status, cart, text: orderText(ref, cart, c) });
    setBusy(false);
  };

  const copy = async () => {
    try { await navigator.clipboard.writeText(done!.text); setCopied('Copied. Paste it into your message to the shop.'); }
    catch {
      const t = document.getElementById('order-text') as HTMLTextAreaElement;
      t.select();
      setCopied(document.execCommand('copy') ? 'Copied. Paste it into your message to the shop.' : 'The text is selected. Press and hold, or Ctrl+C, to copy it.');
    }
  };

  const field = (key: 'name' | 'phone' | 'facebook' | 'address' | 'date', label: string, props: object = {}) => (
    <label className="field">{label}
      <input id={`co-${key}`} value={c[key]} onChange={(e) => set({ [key]: e.target.value })} aria-invalid={!!errors[key]} aria-describedby={errors[key] ? `err-${key}` : undefined} {...props} />
      {errors[key] && <span className="error" id={`err-${key}`}>{errors[key]}</span>}
    </label>
  );

  if (!cart.length && !done) return <Modal title="Checkout" onClose={onClose}><div className="empty"><p>Add a bouquet to your order first.</p><Magnetic onClick={onClose}>Back to the shop</Magnetic></div></Modal>;

  return (
    <Modal title={done ? 'Review and send your order' : 'Checkout'} onClose={onClose}>
      {done ? (
        <div className="confirm">
          <div className="notice big" role="status">
            {done.status === 'saved'
              ? `Your order ${done.ref} was saved. Send us the summary too so we can confirm it with you.`
              : done.status === 'failed'
                ? `We could not save order ${done.ref} online, so the shop has not received it. Copy the summary and send it yourself.`
                : `Your order is not sent yet. Copy the summary below, then send it to us on Facebook or read it to us by phone.`}
          </div>
          <label className="field">Order summary<textarea id="order-text" readOnly rows={12} value={done.text} /></label>
          <div className="actions">
            <Magnetic onClick={copy}><Copy size={18} /> Copy summary</Magnetic>
            <a className="btn btn-fb" href={BUSINESS.facebook} target="_blank" rel="noopener noreferrer" onClick={copy}><Facebook /> ORDER THROUGH FACEBOOK</a>
            <a className="btn btn-ghost" href={TEL}><Phone size={18} /> Call {BUSINESS.phone}</a>
          </div>
          <p className="small" role="status">{copied}</p>
          <p className="small">Your order is final only after Fuzzy Sha-Ree confirms it with you.</p>
          <div className="row">
            <button type="button" className="link" onClick={() => setDone(null)}>Edit my details</button>
            <button type="button" className="link" onClick={() => { onClear(); onClose(); }}>I have sent it, clear my basket</button>
          </div>
        </div>
      ) : (
        <form onSubmit={submit} noValidate>
          <ul className="review">{cart.map((i) => <li key={i.id}><span>{i.qty} × {i.name}</span><span>{i.unitPrice == null ? 'On request' : money(i.unitPrice * i.qty)}</span></li>)}</ul>
          <TotalLine cart={cart} />
          {field('name', 'Full name', { autoComplete: 'name' })}
          {field('phone', 'Contact number', { type: 'tel', autoComplete: 'tel', inputMode: 'tel' })}
          {field('facebook', 'Facebook profile (optional)', { placeholder: 'facebook.com/yourname' })}
          <fieldset><legend>How would you like to receive it?</legend>
            {(['delivery', 'pickup'] as const).map((m) => <label key={m} className="toggle"><input type="radio" name="method" checked={c.method === m} onChange={() => set({ method: m })} />{m === 'delivery' ? 'Delivery' : 'Pickup'}</label>)}
          </fieldset>
          {c.method === 'delivery' && field('address', 'Delivery address', { autoComplete: 'street-address' })}
          {field('date', 'Preferred delivery or pickup date', { type: 'date', min: today() })}
          <label className="field">Special instructions<textarea rows={2} value={c.notes} onChange={(e) => set({ notes: e.target.value })} maxLength={300} /></label>
          <button className="btn btn-block" disabled={busy}>{busy ? 'Preparing…' : 'Review order summary'}</button>
        </form>
      )}
    </Modal>
  );
}
