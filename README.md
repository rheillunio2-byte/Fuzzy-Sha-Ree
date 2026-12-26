# Fuzzy Sha-Ree website

Little Blooms, Made with Love.

## Run it
    npm install
    npm run dev            # local development
    npm run build          # website in dist/ (upload this folder to Netlify, Vercel or GitHub Pages)
    npm run build:single   # one self-contained HTML file in dist-single/

## Before you launch
1. **Prices** – `src/config/pricing.ts`. Every number is a sample. Enter real ones, then set `SAMPLE_PRICES = false`.
2. **Products** – `src/config/catalog.ts` (`PRODUCTS`). Replace the sample entries, set `startingPrice`, and add `photo: './gallery/name.jpg'` to show a real photo (put files in `public/gallery/`).
3. **Gallery** – `SHOTS` in `src/sections/Story.tsx`. Set `photo` and `sample: false` for real finished orders.
4. **Founder portraits and story** – `About` in `src/sections/Story.tsx`.
5. **Contact details** – `src/config/business.ts`.
6. **Sharing preview** – once you have a domain, change `og:image` in `index.html` to its full URL.

Photos in `public/` are only included by `npm run build`, not the single-file build.

## Optional: save orders online (Supabase)
Run `supabase/schema.sql` in your Supabase project, copy `.env.example` to `.env`, fill in the two values and rebuild.
Without this, the site clearly tells customers the order is not sent until they message or call you.
The public insert policy accepts orders from anyone, so add spam protection (for example a CAPTCHA) before relying on it.
Orders are read from the Supabase dashboard.
