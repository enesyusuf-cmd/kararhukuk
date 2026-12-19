// @ts-check
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import { satteri } from '@astrojs/markdown-satteri';
import { defineConfig } from 'astro/config';
import remarkDipnot from './src/lib/remark-dipnot.mjs';

export default defineConfig({
	site: 'https://kararhukuk.org',
	integrations: [mdx(), sitemap()],
	// Stiller sayfanın içine gömülür: tarayıcıda önbellekte kalmış eski bir sayfa, yeni yayından sonra
	// silinmiş bir stil dosyasını arayıp biçimsiz görünmesin.
	build: { inlineStylesheets: 'always' },
	markdown: {
		processor: satteri({
			mdastPlugins: [remarkDipnot],
			features: {
				gfm: { footnotes: { label: 'Dipnotlar', backLabel: '{reference} numaralı dipnotun geçtiği yere dön' } },
			},
		}),
	},
});
