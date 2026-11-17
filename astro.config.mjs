// @ts-check
import { defineConfig } from 'astro/config';

import mdx from '@astrojs/mdx';

// https://astro.build/config
export default defineConfig({
  // Published at https://codemma.github.io/portfolio/ (repository "portfolio").
  // If you later move to a custom domain, set `site` to that domain and
  // remove `base`.
  site: 'https://codemma.github.io',

  base: '/portfolio/',
  integrations: [mdx()],
  // Hide Astro's developer toolbar in the local preview
  devToolbar: { enabled: false },
});