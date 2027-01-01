<div align="center">

<img src="assets/readme-header.svg" alt="FUZZY SHA-RHE. Little Blooms, Made with Love." width="100%">

**The online flower boutique of Fuzzy Sha-Rhe, a handmade fuzzy-wire bouquet business.**
Walk through a 3D flower garden, design your own bouquet and prepare your order.

![React](https://img.shields.io/badge/React-19-8a5fc0?logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-7-7a4aad?logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-8-6a359c?logo=vite&logoColor=white)
![Three.js](https://img.shields.io/badge/Three.js-r188-43215f?logo=threedotjs&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-9d6fd6?logo=tailwindcss&logoColor=white)
![Framer Motion](https://img.shields.io/badge/Framer_Motion-15-b0489f?logo=framer&logoColor=white)
[![License](https://img.shields.io/badge/License-All_rights_reserved-c9a45f)](LICENSE)
[![CI](../../actions/workflows/ci.yml/badge.svg)](../../actions/workflows/ci.yml)

**Live demo:** _coming soon_ <!-- add your deployed URL here -->

[Features](#main-features) · [Bouquet builder](#the-bouquet-builder) · [Getting started](#installation) · [Customizing](#customization-guide) · [Deploying](#deployment) · [Contributing](CONTRIBUTING.md)

</div>

## Screenshots

![Home screen with a 3D bouquet](docs/screenshots/desktop-hero.webp)

| Flower garden | Collection |
|---|---|
| ![Interactive flower garden](docs/screenshots/garden.webp) | ![Product collection](docs/screenshots/collection.webp) |
| **Bouquet builder** | **Checkout** |
| ![Bouquet builder with live preview](docs/screenshots/bouquet-builder.webp) | ![Checkout form](docs/screenshots/checkout.webp) |

<details>
<summary>Phone layout</summary>

<p>
  <img src="docs/screenshots/mobile-hero.webp" width="260" alt="Home screen on a phone">
  <img src="docs/screenshots/mobile-builder.webp" width="260" alt="Bouquet builder on a phone">
</p>

</details>

> Products and prices shown are **samples** (3D renders), not confirmed business offers.

## About the project

Fuzzy Sha-Rhe was created from a love for creativity, thoughtful gifts and the beauty of handmade flowers. This website lets customers explore designs, try ideas in 3D and send a clear order request through Facebook or by phone.

## Main features

| Area | What you get |
|---|---|
| 3D studio hero | A bouquet that blooms on arrival, sways, and turns by drag or button |
| Flower garden | Nine flowers to tap or browse with buttons and chips |
| Collection | Category filters with counts, detail view with colour choices and 3D turning |
| Bouquet builder | Seven steps, progress meter, undo, reset, itemised estimate |
| Ordering | Cart with undo, validated checkout, copyable order summary |
| Gallery | Masonry layout with filters and lightbox, ready for real photos |
| Accessibility | Keyboard-friendly controls, focus trapping in dialogs, reduced-motion support, drawn fallback without WebGL |

## The bouquet builder

| Step | Choices |
|---|---|
| 1. Arrangement | Single, two-flower, mini, round, wrapped, classic, custom |
| 2. Quantity | 1, 2, 3, 5, 7, 10 or any number from 1 to 30 |
| 3. Flowers | Tulip, rose, daisy, sunflower, lavender, custom, mixed per stem |
| 4. Colours | Nine colours or any custom colour, per stem or all at once |
| 5. Wrapping | Four paper styles, six paper colours, ribbon bow, pearl accents |
| 6. Extras | Keychain, mini flowers, message card, gift box, butterfly |
| 7. Message | Recipient, dedication, instructions, colour combination |

The 3D preview is built from the same data as the order summary, and the estimate is always the sum of the lines in its breakdown.

**Ordering is honest by design.** Unless a database is configured and accepts the order, the site says it has **not** been sent and asks the customer to send the summary by Facebook or call.

## 3D technology

There are no downloaded 3D models. Every flower is generated in code.

<details>
<summary>How the fuzzy-wire look works</summary>

- A **pipe cleaner** is a tube along a curve plus hundreds of thin triangles (bristles) pointing outwards, merged into one geometry (`src/three/flowers.ts`).
- Petals are bent loops of that wire. Subtle banding suggests twisting, and petals darken towards the heart.
- Geometry is cached per flower type, with fewer bristles on narrow screens.
- Bouquet layouts, paper cones, bows and accessories are assembled in `src/three/bouquet.ts`.
- One hidden renderer (`src/three/snapshot.ts`) makes the still images for cards, one at a time when the browser is idle, and only for items near the screen.
- Live canvases pause when off screen and stop looping under reduced motion.
- Caches have size limits and release GPU resources when entries are dropped.

</details>

## Technology stack

React 19, TypeScript 7, Vite 8, Tailwind CSS 4, Three.js with React Three Fiber, Framer Motion, Lucide icons, Vitest, and optional Supabase (through its REST API, so no extra SDK).

## Project architecture

<details>
<summary>Directory guide</summary>

```text
.
├── .github/              issue and PR templates, security policy, CI workflow
├── assets/               animated SVG headers for the documentation
├── docs/screenshots/     screenshots used in this README
├── public/               favicon and social preview image
├── scripts/              make_headers.py regenerates the SVG headers
├── src/
│   ├── assets/           logo
│   ├── components/       dialogs, cart and checkout, decorations, fallback drawing
│   ├── config/           business details, catalog and prices (edit these)
│   ├── lib/              orders, validation, hooks, cache
│   ├── sections/         one file per part of the page
│   ├── three/            flower geometry, bouquets, 3D scenes, still renders
│   ├── App.tsx           page layout and cart state
│   └── styles.css        design tokens and styles
├── supabase/schema.sql   optional orders table and access rules
├── tests/                unit tests
└── vite.config.ts        normal and single-file builds
```

</details>

## Installation

Requires **Node.js 22.12 or newer**.

```bash
git clone https://github.com/<your-username>/<your-repository>.git
cd <your-repository>
npm ci
npm run dev
```

## Development commands

| Command | Does |
|---|---|
| `npm run dev` | Local server with live reload |
| `npm run typecheck` | TypeScript check |
| `npm test` | Unit tests |
| `npm run check` | Type check, tests and production build |
| `npm run build` | Production website in `dist/` |
| `npm run build:single` | One self-contained HTML file in `dist-single/` |
| `npm run preview` | Serve the production build |

**Testing scope:** the tests cover prices, catalog presets, validation, saved-data checks, order text, order-saving outcomes and cache clean-up. There are no automated interface or 3D rendering tests, so check visual changes in a browser.

## Environment configuration

All settings are optional. Copy `.env.example` to `.env`.

| Variable | Purpose |
|---|---|
| `VITE_SUPABASE_URL` | Your Supabase project URL |
| `VITE_SUPABASE_ANON_KEY` | The public anon key. **Never** the service role key |

## Supabase setup

1. Create a project at [supabase.com](https://supabase.com).
2. Run [`supabase/schema.sql`](supabase/schema.sql) in the SQL editor.
3. Put the two values in `.env` (or your host's environment settings) and rebuild.
4. Place a test order and check it appears in the `orders` table.

The public can add orders but cannot read them. Add spam protection before relying on it, and treat the stored estimate as unverified. See the [security notes](.github/SECURITY.md).

## Customization guide

| To change | Edit |
|---|---|
| Phone, Facebook page, founders, tagline | `src/config/business.ts` |
| Products, categories, flowers, colours | `src/config/catalog.ts` |
| Prices | `src/config/pricing.ts` |
| About story | `About` in `src/sections/Story.tsx` |
| Gallery photos | `SHOTS` in `src/sections/Story.tsx` |
| Colours and type | the tokens at the top of `src/styles.css` |

The wording of the tagline and story also appears in the hero and `index.html`.

## Product and pricing configuration

Every number in `src/config/pricing.ts` is a **sample**. Enter your real prices, then set `SAMPLE_PRICES = false`.

For real products, edit `PRODUCTS` in `src/config/catalog.ts`. Set a number as `startingPrice` to replace "Price on request". To show a photo, put it in `public/gallery/` and set the product's `photo` field:

```ts
{ ...product, startingPrice: 150, photo: './gallery/lilac-tulip.jpg' } // example values
```

## Deployment

Run `npm run build` and publish the `dist/` folder to any static host.

- **Netlify or Vercel:** import the repository, build command `npm run build`, output directory `dist`.
- **GitHub Pages:** publish `dist/` (relative paths are already set).

After you have a domain, change `og:image` in `index.html` to the full image URL.

## Contributing

Contributions are welcome. Start with the [contribution guide](CONTRIBUTING.md).

## License

All rights reserved. See [LICENSE](LICENSE).

## Founders and credits

**Shaina Necole O. Mugot** and **Rheil Evans T. Lunio**, founders of Fuzzy Sha-Rhe.

Fonts: Pacifico, Fraunces and Nunito (SIL Open Font License, via Fontsource). Icons: Lucide.

## Contact

| | |
|---|---|
| Facebook | [Fuzzy Sha-Rhe page](https://www.facebook.com/profile.php?id=61598285571346) |
| Phone | 09559818431 |

<div align="center"><em>Little Blooms, Made with Love.</em></div>
