// @ts-check
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import { defineConfig } from 'astro/config';

export default defineConfig({
	site: 'https://kararhukuk.org',
	integrations: [mdx(), sitemap()],
	// Stiller sayfanın içine gömülür: tarayıcıda önbellekte kalmış eski bir sayfa, yeni yayından sonra
	// silinmiş bir stil dosyasını arayıp biçimsiz görünmesin.
	build: { inlineStylesheets: 'always' },
});
