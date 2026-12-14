import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const blog = defineCollection({
	loader: glob({ base: './src/content/blog', pattern: '**/*.{md,mdx}' }),
	schema: z.object({
		title: z.string(),
		description: z.string(),
		pubDate: z.coerce.date(),
		updatedDate: z.coerce.date().optional(),
		taslak: z.boolean().default(false),
		// Yazı bir karar hakkındaysa künyesi başlığın altında kutu olarak görünür.
		kunye: z
			.object({
				mahkeme: z.string(),
				esas: z.string().optional(),
				karar: z.string().optional(),
				tarih: z.string().optional(),
			})
			.optional(),
	}),
});

export const collections = { blog };
