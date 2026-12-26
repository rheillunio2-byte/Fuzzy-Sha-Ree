import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { viteSingleFile } from 'vite-plugin-singlefile';

// `npm run build` -> normal optimised site in dist/
// `npm run build:single` -> one self-contained HTML file in dist-single/
export default defineConfig(({ mode }) => ({
  base: './',
  plugins: [react(), tailwindcss(), ...(mode === 'single' ? [viteSingleFile(), {
    // the one-file version has no public folder next to it
    name: 'drop-public-links',
    transformIndexHtml: (html: string) => html.replace(/\s*<(link rel="icon"|meta property="og:image")[^>]*>/g, ''),
  }] : [])],
  publicDir: mode === 'single' ? false : 'public',
  build: {
    outDir: mode === 'single' ? 'dist-single' : 'dist',
    assetsInlineLimit: mode === 'single' ? 100_000_000 : 4096,
    chunkSizeWarningLimit: 1000,
    // keep the 3D libraries in their own file so they stay cached between site updates
    rolldownOptions: mode === 'single' ? {} : { output: { codeSplitting: { groups: [{ name: 'three', test: /node_modules[\\/](three|@react-three)[\\/]/ }] } } },
  },
}));
