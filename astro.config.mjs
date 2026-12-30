// @ts-check
import { satteri } from '@astrojs/markdown-satteri';
import sitemap from '@astrojs/sitemap';
import vue from '@astrojs/vue';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'astro/config';
import { externalLinks } from './src/plugins/external-links';

// https://astro.build/config
export default defineConfig({
	site: 'https://cecco25.vercel.app',
	integrations: [vue(), sitemap()],
	markdown: {
		shikiConfig: {
			themes: { light: 'github-light', dark: 'github-dark' },
			defaultColor: 'dark',
		},
		processor: satteri({
			hastPlugins: [externalLinks],
		}),
	},
	vite: {
		plugins: [tailwindcss()],
	},
});
