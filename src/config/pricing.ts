/**
 * EDIT YOUR PRICES HERE.
 * Every number below is a SAMPLE placeholder, not a real Fuzzy Sha-Rhe price.
 * Replace them, then set SAMPLE_PRICES to false to remove the "sample" notices.
 */
export const SAMPLE_PRICES = true;

export const PRICING = {
  currency: '₱',
  arrangement: { single: 20, duo: 30, mini: 50, round: 100, wrapped: 90, classic: 80, custom: 60 },
  stem: { tulip: 35, rose: 45, daisy: 30, sunflower: 45, lavender: 30, custom: 55 },
  wrapping: { classic: 30, premium: 70, transparent: 40, pastel: 45 },
  bow: 15,
  accents: 25,
  extras: { keychain: 60, minis: 40, card: 20, gift: 50, butterfly: 25 },
};

export const money = (n: number) => `${PRICING.currency}${n.toLocaleString('en-PH')}`;
