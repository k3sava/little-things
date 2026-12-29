import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import { fileURLToPath } from 'node:url';

// Static build for GitHub Pages. PAGES_ORIGIN and PAGES_BASE set the address;
// scripts/pages-base.mjs prefixes the root-absolute links after the build.
export default defineConfig({
  site: process.env.PAGES_ORIGIN || 'https://k3sava.github.io',
  base: process.env.PAGES_BASE || '/little-things',
  output: 'static',
  trailingSlash: 'ignore',
  integrations: [react()],
  build: { assets: '_open', format: 'directory' },
  vite: { resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } } },
});
