import { useRef, useState, type Dispatch, type SetStateAction } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, Minus, Plus, RotateCcw, Undo2 } from 'lucide-react';
import TurnButtons from '../components/TurnButtons';
import { Stage, LiveBouquet, CameraRig } from '../three/Stage';
import { Heading, Magnetic, Render } from '../components/ui';
import { ARRANGEMENTS, COLORS, EXTRAS, FLOWERS, WRAPS, WRAP_COLORS, arrangementOf, bouquetPrice, priceLines, colorName, flowerName, makeBouquet, type ArrangementId, type Bouquet, type Stem } from '../config/catalog';
import { money, PRICING, SAMPLE_PRICES } from '../config/pricing';
import { bouquetLines, WRAP_NAME } from '../lib/orders';
import { reducedMotion } from '../lib/hooks';

const STEPS = ['Arrangement', 'Quantity', 'Flowers', 'Colours', 'Wrapping', 'Extras', 'Message'];
const QTY = [1, 2, 3, 5, 7, 10];
const HELP = [
  'Pick the overall shape. You can change it at any time.',
  'How many blooms should it hold?',
  'Mix flowers by choosing one stem at a time.',
  'Colour every bloom together, or one by one.',
  'Choose the paper, its colour and the finishing touches.',
  'Little add-ons, all optional.',
  'Words for the person receiving it, all optional.',
];
const previewStem: Stem[] = [{ type: 'rose', color: '#b48be0' }, { type: 'daisy', color: '#f8f0e8' }, { type: 'tulip', color: '#f5a9c9' }, { type: 'rose', color: '#f5a9c9' }, { type: 'daisy', color: '#f8f0e8' }, { type: 'tulip', color: '#b48be0' }, { type: 'lavender', color: '#9d6fd6' }];

const resize = (stems: Stem[], n: number) => Array.from({ length: n }, (_, i) => stems[i] ?? { ...stems[i % stems.length] });
const fit = (a: ArrangementId, n: number) => { const d = arrangementOf(a); return n >= d.min && n <= d.max; };

interface Props { bouquet: Bouquet; setBouquet: Dispatch<SetStateAction<Bouquet>>; editing: boolean; onAdd: () => void; onCheckout: () => void; onCancelEdit: () => void }

export default function Studio({ bouquet: b, setBouquet, editing, onAdd, onCheckout, onCancelEdit }: Props) {
  const [step, setStep] = useState(0);
  const [sel, setSel] = useState<number | 'all'>('all');
  const [note, setNote] = useState('');
  const [seen, setSeen] = useState<number[]>([0]);
  const [turn, setTurn] = useState(0);
  const history = useRef<Bouquet[]>([]);
  const last = useRef({ key: '', at: 0 });
  const go = (i: number) => { setStep(i); setSeen((v) => (v.includes(i) ? v : [...v, i])); };
  const n = b.stems.length;
  const target = sel !== 'all' && sel < n ? sel : 'all';
  const set = (p: Partial<Bouquet>) => {
    // typing or dragging a colour picker counts as one undo step, not one per keystroke
    const key = Object.keys(p).join();
    const merge = key === last.current.key && Date.now() - last.current.at < 900;
    if (!merge) history.current = [...history.current.slice(-30), b];
    last.current = { key, at: Date.now() };
    setBouquet((x) => ({ ...x, ...p }));
  };
  const undo = () => {
    const prev = history.current.pop();
    if (prev) { setBouquet(prev); setSel('all'); setNote('Last change undone.'); last.current.key = ''; }
  };
  const paint = (p: Partial<Stem>) => set({ stems: b.stems.map((s, i) => (target === 'all' || target === i ? { ...s, ...p } : s)) });
  const current = target === 'all' ? null : b.stems[target];
  const has = <K extends keyof Stem>(k: K, v: Stem[K]) => (current ? current[k] === v : b.stems.every((s) => s[k] === v));

  const pickArrangement = (a: ArrangementId) => {
    const d = arrangementOf(a);
    set({ arrangement: a, stems: resize(b.stems, fit(a, n) ? n : d.qty) });
    setNote(fit(a, n) ? '' : `Quantity set to ${d.qty} to suit a ${d.name.toLowerCase()}.`);
  };
  const pickQty = (q: number) => {
    const count = Math.min(30, Math.max(1, q));
    let a = b.arrangement;
    if (!fit(a, count)) a = count === 1 ? 'single' : count === 2 ? 'duo' : count < 5 ? 'mini' : 'classic';
    set({ arrangement: a, stems: resize(b.stems, count) });
    setNote(a === b.arrangement ? '' : `Arrangement changed to ${arrangementOf(a).name} to hold ${count}.`);
  };

  const stemPicker = (
    <div className="stem-picker">
      <p className="small">Change all flowers, or pick one stem.</p>
      <div className="chips" role="group" aria-label="Which flower to change">
        <button type="button" className="chip" aria-pressed={target === 'all'} onClick={() => setSel('all')}>All</button>
        {b.stems.map((s, i) => (
          <button key={i} type="button" className="chip chip-stem" aria-pressed={target === i} onClick={() => setSel(i)} aria-label={`Stem ${i + 1}: ${colorName(s.color)} ${flowerName(s.type)}`}>
            <span className="dot" style={{ background: s.color }} />{i + 1} {flowerName(s.type).replace(' Flower', '')}
          </button>
        ))}
      </div>
    </div>
  );

  const panel = [
    <div className="options arrangements" key="a">
      {ARRANGEMENTS.map((a) => (
        <button key={a.id} type="button" className="option" aria-pressed={b.arrangement === a.id} onClick={() => pickArrangement(a.id)}>
          <span className="option-art"><Render shot={{ kind: 'bouquet', w: 220, h: 240, bouquet: makeBouquet({ arrangement: a.id, stems: resize(previewStem, a.qty) }) }} alt="" /></span>
          <strong>{a.name}</strong><small>{a.hint}</small>
        </button>
      ))}
    </div>,
    <div key="q">
      <div className="qty-grid" role="group" aria-label="Flower quantity">
        {QTY.map((q) => <button key={q} type="button" className="option qty" aria-pressed={n === q} onClick={() => pickQty(q)}><strong>{q}</strong><small>{q === 1 ? 'Flower' : 'Flowers'}</small></button>)}
      </div>
      <div className="custom-qty">
        <label htmlFor="qty">Custom quantity (1 to 30)</label>
        <div className="stepper">
          <button type="button" className="icon-btn" onClick={() => pickQty(n - 1)} disabled={n <= 1} aria-label="One fewer"><Minus size={18} /></button>
          <input id="qty" type="number" min={1} max={30} value={n} onChange={(e) => e.target.value && pickQty(Number(e.target.value))} />
          <button type="button" className="icon-btn" onClick={() => pickQty(n + 1)} disabled={n >= 30} aria-label="One more"><Plus size={18} /></button>
        </div>
      </div>
    </div>,
    <div key="f">
      {stemPicker}
      <div className="options flowers">
        {FLOWERS.map((f) => (
          <button key={f.id} type="button" className="option" aria-pressed={has('type', f.id)} onClick={() => paint({ type: f.id })}>
            <span className="option-art"><Render shot={{ kind: 'keychain', w: 180, h: 200, bouquet: makeBouquet({ stems: [{ type: f.id, color: f.color }] }) }} alt="" /></span>
            <strong>{f.name}</strong>{SAMPLE_PRICES && <small>{money(PRICING.stem[f.id])} sample</small>}
          </button>
        ))}
      </div>
      {b.stems.some((s) => s.type === 'custom') && (
        <label className="field">Describe your custom flower<input value={b.customFlower} maxLength={120} onChange={(e) => set({ customFlower: e.target.value })} placeholder="For example: a lily with curled tips" /></label>
      )}
      <button type="button" className="link" onClick={() => set({ stems: b.stems.map((s, i) => { const t = (['rose', 'daisy', 'tulip', 'lavender', 'sunflower'] as const)[i % 5]; return { ...s, type: t }; }) })}>Give me a mixed bunch</button>
    </div>,
    <div key="c">
      {stemPicker}
      <div className="palette" role="group" aria-label="Flower colour">
        {COLORS.map((c) => (
          <button key={c.hex} type="button" className="swatch" aria-pressed={has('color', c.hex)} onClick={() => paint({ color: c.hex })}>
            <span style={{ background: c.hex }}>{has('color', c.hex) && <Check size={18} />}</span>{c.name}
          </button>
        ))}
        <label className="swatch">
          <input type="color" value={current?.color ?? b.stems[0].color} onChange={(e) => paint({ color: e.target.value })} />Custom Color
        </label>
      </div>
    </div>,
    <div key="w">
      <div className="options wraps">
        {WRAPS.map((w) => (
          <button key={w.id} type="button" className="option" aria-pressed={b.wrap === w.id} onClick={() => set({ wrap: w.id })}>
            <span className={`paper paper-${w.id}`} style={{ '--c': b.wrapColor } as React.CSSProperties} />
            <strong>{w.name}</strong>{SAMPLE_PRICES && <small>{money(PRICING.wrapping[w.id])} sample</small>}
          </button>
        ))}
      </div>
      <p className="small">Paper colour</p>
      <div className="palette" role="group" aria-label="Paper colour">
        {WRAP_COLORS.map((c) => <button key={c} type="button" className="swatch" aria-pressed={b.wrapColor === c} onClick={() => set({ wrapColor: c })}><span style={{ background: c }}>{b.wrapColor === c && <Check size={18} />}</span>{WRAP_NAME[c]}</button>)}
      </div>
      <label className="toggle"><input type="checkbox" checked={b.bow} onChange={(e) => set({ bow: e.target.checked })} />Ribbon bow</label>
      <label className="toggle"><input type="checkbox" checked={b.accents} onChange={(e) => set({ accents: e.target.checked })} />Decorative accents (pearls)</label>
    </div>,
    <div key="e" className="extras">
      {EXTRAS.map((x) => (
        <label key={x.id} className="toggle">
          <input type="checkbox" checked={b.extras.includes(x.id)} onChange={(e) => set({ extras: e.target.checked ? [...b.extras, x.id] : b.extras.filter((i) => i !== x.id) })} />
          {x.name}{SAMPLE_PRICES && <small>+{money(PRICING.extras[x.id])} sample</small>}
        </label>
      ))}
    </div>,
    <div key="m">
      <label className="field">Recipient's name<input value={b.recipient} maxLength={60} onChange={(e) => set({ recipient: e.target.value })} /></label>
      <label className="field">Dedication message<textarea rows={3} value={b.message} maxLength={240} onChange={(e) => set({ message: e.target.value })} /></label>
      <label className="field">Special instructions<textarea rows={2} value={b.instructions} maxLength={240} onChange={(e) => set({ instructions: e.target.value })} /></label>
      <label className="field">Preferred colour combination<input value={b.palette} maxLength={100} onChange={(e) => set({ palette: e.target.value })} placeholder="For example: lilac and white" /></label>
    </div>,
  ];

  const rows = bouquetLines(b);
  const stepFor: Record<string, number> = { Arrangement: 0, 'Flower quantity': 1, 'Flowers and colours': 2, Wrapping: 4, Accessories: 5, 'Custom flower idea': 2, Recipient: 6, Dedication: 6, 'Colour combination': 6, Instructions: 6 };
  const jump = (i: number) => { go(i); document.querySelector('.controls')?.scrollIntoView({ block: 'nearest', behavior: reducedMotion ? 'auto' : 'smooth' }); };

  return (
    <section id="studio" className="studio">
      <div className="awning" aria-hidden="true" />
      <Heading title="Create Something Special" sub="Your flowers, your colors, your own little masterpiece." />
      <div className="studio-grid">
        <div className="preview">
          <Stage camera={{ position: [0, 0.9, 7.6], fov: 32 }} label={`Live preview: ${arrangementOf(b.arrangement).name}. ${rows[2][1]}.`} fallback={b}>
            <CameraRig from={[0, 1.2, 8.6]} to={[0, 0.9, 7.6]} />
            <LiveBouquet bouquet={b} spin={0.1} turn={turn} fill={0.86} distance={7.65} />
          </Stage>
          <p className="preview-caption">{arrangementOf(b.arrangement).name}, {n} {n === 1 ? 'flower' : 'flowers'}</p>
          <TurnButtons onTurn={(r) => setTurn((t) => t + r)} />
          <AnimatePresence>
            {b.extras.includes('card') && (
              <motion.div className="gift-card" initial={{ opacity: 0, rotate: -12 }} animate={{ opacity: 1, rotate: -4 }} exit={{ opacity: 0 }}>
                <strong>{b.recipient ? `To ${b.recipient}` : 'To someone special'}</strong>
                <span>{b.message || 'Your dedication appears here.'}</span>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className="controls">
          <div className="progress-row">
            <span>Step {step + 1} of {STEPS.length}</span>
            <div className="meter" role="progressbar" aria-label="Customization progress" aria-valuemin={1} aria-valuemax={STEPS.length} aria-valuenow={step + 1}>
              <i style={{ width: `${((step + 1) / STEPS.length) * 100}%` }} />
            </div>
            <button type="button" className="link" onClick={undo} disabled={!history.current.length}><Undo2 size={15} />Undo</button>
          </div>
          <nav className="steps" aria-label="Customization steps">
            {STEPS.map((s, i) => (
              <button key={s} type="button" aria-current={step === i ? 'step' : undefined} data-done={seen.includes(i) && step !== i} onClick={() => go(i)} aria-label={`Step ${i + 1}: ${s}`}>
                <b>{seen.includes(i) && step !== i ? <Check size={16} /> : i + 1}</b><span>{s}</span>
              </button>
            ))}
          </nav>
          {editing && <p className="notice">You are editing an item from your order. <button type="button" className="link" onClick={onCancelEdit}>Cancel editing</button></p>}
          <h3>{['Choose your arrangement', 'Select flower quantity', 'Select flower types', 'Choose colors', 'Wrapping and decorations', 'Add extras', 'Personalize it'][step]}</h3>
          <p className="small">{HELP[step]}</p>
          <p className="notice" role="status">{note}</p>
          <motion.div key={step} initial={{ opacity: 0, x: 18 }} animate={{ opacity: 1, x: 0 }}>{panel[step]}</motion.div>
          <div className="row nav-row">
            <button type="button" className="link" disabled={step === 0} onClick={() => go(step - 1)}>Back</button>
            {step < 6
              ? <button type="button" className="btn btn-small" onClick={() => go(step + 1)}>Next: {STEPS[step + 1]}</button>
              : <button type="button" className="btn btn-small" onClick={onAdd}>{editing ? 'Save changes' : 'Add to order'}</button>}
          </div>
        </div>

        <aside className="summary" aria-label="Order summary">
          <h3>Your order summary</h3>
          <dl>
            {rows.map(([k, v]) => (
              <div key={k}>
                <dt>{k}<button type="button" onClick={() => jump(stepFor[k])} aria-label={`Change ${k.toLowerCase()}`}>Change</button></dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
          <details className="breakdown">
            <summary>How the estimate adds up</summary>
            <ul>{priceLines(b).map((l) => <li key={l.label}><span>{l.label}</span><span>{money(l.amount)}</span></li>)}</ul>
          </details>
          <div className="total" role="status"><span>Estimated total</span><motion.strong key={bouquetPrice(b)} initial={{ scale: 1.25 }} animate={{ scale: 1 }}>{money(bouquetPrice(b))}</motion.strong></div>
          {SAMPLE_PRICES && <p className="sample-note">Sample pricing only, not the shop's real prices. We confirm the final amount with you.</p>}
          <Magnetic onClick={onAdd}>{editing ? 'Save changes' : 'Add to order'}</Magnetic>
          <Magnetic className="btn-ghost" onClick={onCheckout}>Continue to checkout</Magnetic>
          <div className="row">
            <button type="button" className="link" onClick={() => jump(0)}>Edit selections</button>
            <button type="button" className="link" onClick={() => { history.current = [...history.current, b]; setBouquet(makeBouquet()); setSel('all'); setStep(0); setSeen([0]); setNote('Customization reset. Use Undo to bring it back.'); onCancelEdit(); }}><RotateCcw size={14} /> Reset</button>
          </div>
        </aside>
      </div>
    </section>
  );
}
