import { defineConfig } from 'astro/config';

// Served from the app's GitHub Pages site: the app lives at /TimeLineDraw/, the docs at /TimeLineDraw/docs/.
export default defineConfig({
  site: 'https://pulimet.github.io',
  base: '/TimeLineDraw/docs/',
  trailingSlash: 'ignore',
});
