// @ts-check
import { defineConfig } from 'astro/config';

import react from '@astrojs/react';
import tailwindcss from '@tailwindcss/vite';

// https://astro.build/config
// GitHub Pages user site (zenk1l-wq.github.io): served from the root, so no `base`.
export default defineConfig({
  site: 'https://zenk1l-wq.github.io',
  output: 'static',
  integrations: [react()],

  vite: {
    plugins: [tailwindcss()]
  }
});
