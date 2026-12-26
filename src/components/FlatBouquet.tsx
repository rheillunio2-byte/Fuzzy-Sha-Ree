import type { Bouquet } from '../config/catalog';

/** Drawn (SVG) version used when 3D graphics are unavailable and while renders load. */
export default function FlatBouquet({ bouquet }: { bouquet: Bouquet }) {
  const n = bouquet.stems.length;
  const r = Math.min(30, 90 / Math.sqrt(n + 1));
  return (
    <svg viewBox="0 0 240 300" className="flat" aria-hidden="true">
      {bouquet.stems.map((s, i) => {
        const a = i * 2.39996, f = n === 1 ? 0 : Math.sqrt((i + 0.4) / n);
        const x = 120 + Math.cos(a) * f * 72, y = 105 + Math.sin(a) * f * 48;
        const petals = s.type === 'sunflower' ? 11 : s.type === 'daisy' ? 8 : 5;
        return (
          <g key={i}>
            <path d={`M120 250 Q ${x} 200 ${x} ${y}`} stroke="#5f8a4c" strokeWidth="5" fill="none" />
            {s.type === 'lavender'
              ? Array.from({ length: 6 }, (_, k) => <ellipse key={k} cx={x + (k % 2 ? 6 : -6)} cy={y - 22 + k * 8} rx="7" ry="9" fill={s.color} />)
              : Array.from({ length: petals }, (_, k) => <ellipse key={k} cx={x} cy={y - r * 0.6} rx={r * 0.36} ry={r * 0.62} fill="none" stroke={s.color} strokeWidth="7" strokeLinecap="round" transform={`rotate(${(360 / petals) * k} ${x} ${y})`} />)}
            {s.type !== 'lavender' && <circle cx={x} cy={y} r={r * 0.34} fill={s.type === 'sunflower' ? '#6b4326' : s.type === 'daisy' ? '#f2bb2e' : s.color} />}
          </g>
        );
      })}
      <path d="M38 138 Q120 205 202 138 L134 285 L106 285 Z" fill={bouquet.wrapColor} opacity={bouquet.wrap === 'transparent' ? 0.45 : 0.95} />
      {bouquet.bow && <path d="M120 232 C90 210 85 250 120 236 C155 250 150 210 120 232 L140 268 M120 234 L100 268" stroke="#8b5bbd" strokeWidth="7" fill="none" strokeLinecap="round" />}
    </svg>
  );
}
