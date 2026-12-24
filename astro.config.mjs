// @ts-check
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import sitemap from '@astrojs/sitemap';
import { onePath } from './src/lib/paths.ts';
import csp from './integrations/csp.mjs';
import links from './integrations/links.mjs';

// French at /, English at /en/.
export default defineConfig({
  site: 'https://blog.shipo.sh',
  i18n: { locales: ['fr', 'en'], defaultLocale: 'fr', routing: { prefixDefaultLocale: false } },
  devToolbar: { enabled: false },
  integrations: [
    sitemap({ filter: (page) => !page.includes('/404'), serialize: (item) => ({ ...item, url: new URL(onePath(new URL(item.url).pathname), item.url).href }) }),
    // The build stops on a link that leads nowhere.
    links(),
    csp(),
  ],
  // Fonts are never inlined as data: URLs (Vite does that under 4 KB): the CSP keeps font-src 'self'.
  vite: { plugins: [tailwindcss()], build: { assetsInlineLimit: (file) => (/\.(woff2?|ttf|otf)$/.test(file) ? false : undefined) } },
  markdown: {
    shikiConfig: {
      theme: 'github-light-default',
    },
  },
});
