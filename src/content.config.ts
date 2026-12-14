import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { KATEGORILER } from './consts';

const slugs = KATEGORILER.map((k) => k.slug) as [string, ...string[]];

// Yönetim panelinden (Pages CMS) boş bırakılan alanlar "" veya null olarak kaydedilebilir; bunları "yok" say.
const bos = (v: unknown) => (v === '' || v === null ? undefined : v);
const metin = z.preprocess(bos, z.string().optional());

const blog = defineCollection({
	loader: glob({ base: './src/content/blog', pattern: '**/*.{md,mdx}' }),
	schema: z.object({
		title: z.string(),
		description: z.string(),
		pubDate: z.coerce.date(),
		updatedDate: z.preprocess(bos, z.coerce.date().optional()),
		taslak: z.preprocess(bos, z.boolean().default(false)),
		// src/consts.ts içindeki kategorilerden biri; yanlış yazılırsa site derlenmez.
		kategori: z.preprocess(bos, z.enum(slugs).optional()),
		// Yazı bir karar hakkındaysa künyesi başlığın altında kutu olarak görünür. Mahkeme boşsa kutu çıkmaz.
		kunye: z.preprocess(
			(v) => (v && typeof v === 'object' && (v as { mahkeme?: unknown }).mahkeme ? v : undefined),
			z
				.object({
					mahkeme: z.string(),
					esas: metin,
					karar: metin,
					tarih: metin,
				})
				.optional(),
		),
	}),
});

export const collections = { blog };
