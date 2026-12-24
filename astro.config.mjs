import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'astro/config';

const site = process.env.SITE_URL || 'https://bigalpha-app.github.io';
const rawBase = process.env.SITE_BASE ?? '/awesome-ashare';
const base = rawBase === '/' ? '/' : rawBase.replace(/\/+$/, '');

export default defineConfig({
  site,
  base,
  trailingSlash: 'always',
  integrations: [sitemap()],
  vite: {
    plugins: [tailwindcss()],
  },
});
