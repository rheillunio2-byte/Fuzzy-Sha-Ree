import { describe, expect, it } from 'vitest';
import { ARRANGEMENTS, PRODUCTS, bouquetPrice, inColor, makeBouquet, priceLines } from '../src/config/catalog';
import { PRICING } from '../src/config/pricing';

describe('bouquet price', () => {
  it('adds arrangement, stems, wrapping, bow and extras', () => {
    const b = makeBouquet({ arrangement: 'single', stems: [{ type: 'rose', color: '#f5a9c9' }], wrap: 'premium', bow: true, accents: true, extras: ['card'] });
    expect(bouquetPrice(b)).toBe(PRICING.arrangement.single + PRICING.stem.rose + PRICING.wrapping.premium + PRICING.bow + PRICING.accents + PRICING.extras.card);
  });
  it('has a breakdown that sums to the total', () => {
    const b = makeBouquet({ extras: ['keychain', 'gift'] });
    expect(priceLines(b).reduce((s, l) => s + l.amount, 0)).toBe(bouquetPrice(b));
  });
  it('does not charge for a removed bow', () => {
    expect(bouquetPrice(makeBouquet({ bow: true })) - bouquetPrice(makeBouquet({ bow: false }))).toBe(PRICING.bow);
  });
});

describe('catalog', () => {
  it('has unique product ids and valid presets', () => {
    expect(new Set(PRODUCTS.map((p) => p.id)).size).toBe(PRODUCTS.length);
    for (const p of PRODUCTS) {
      const a = ARRANGEMENTS.find((x) => x.id === p.preset.arrangement)!;
      expect(p.preset.stems.length, p.id).toBeGreaterThanOrEqual(a.min);
      expect(p.preset.stems.length, p.id).toBeLessThanOrEqual(a.max);
    }
  });
  it('recolours a product without changing the original', () => {
    const p = PRODUCTS[0];
    const before = p.preset.stems[0].color;
    expect(inColor(p, '#123456').stems[0].color).toBe('#123456');
    expect(p.preset.stems[0].color).toBe(before);
  });
});
