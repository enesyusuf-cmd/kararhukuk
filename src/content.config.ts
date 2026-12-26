import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { KATEGORILER } from './consts';

const slugs = KATEGORILER.map((k) => k.slug) as [string, ...string[]];

// Yönetim panelinden (Pages CMS) boş bırakılan alanlar "" veya null olarak kaydedilebilir; bunları "yok" say.
const bos = (v: unknown) => (v === '' || v === null ? undefined : v);
const metin = z.preprocess(bos, z.string().optional());

// Başlık panelde üç bölüm olarak girilir; sitede tek başlık olarak birleşir:
// "Ana başlık: Alt başlık. Ek başlık". Boş bırakılan bölüm (ve ayırıcısı) görünmez.
const tek = (s?: string) => s?.replace(/\s+/g, ' ').trim().replace(/[\s.:]+$/, '') || undefined;
export const basligiBirlestir = (ana?: string, alt?: string, ek?: string) => {
	const a = tek(ana);
	const devam = [tek(alt), tek(ek)].filter(Boolean).join('. ');
	return a && devam ? `${a}: ${devam}` : a || devam;
};

const blog = defineCollection({
	loader: glob({ base: './src/content/blog', pattern: '**/*.{md,mdx}' }),
	schema: z.object({
		// Eski düz başlık; üç bölüm doldurulduysa kullanılmaz.
		title: metin,
		baslik: metin,
		altBaslik: metin,
		ekBaslik: metin,
		description: z.string(),
		pubDate: z.coerce.date(),
		updatedDate: z.preprocess(bos, z.coerce.date().optional()),
		// Kapak fotoğrafı ("/kapak/dosya.jpg"); dosya src/assets/kapak/ içindedir (src/lib/kapak.ts).
		kapak: metin,
		kapakAlt: metin,
		kapakKaynak: metin,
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
		// Sağ sütundaki "İncelenen kararlar" listesi (panelde "İncelenen kararlar" bölümü).
		// Liste boşsa yazının gövdesindeki karar bağlantılarından kendiliğinden oluşturulur (src/lib/kararlar.ts).
		kararlar: z.preprocess(
			(v) => (Array.isArray(v) ? v.filter((k) => k && typeof k === 'object') : undefined),
			z
				.array(
					z.object({
						ad: metin,
						url: metin,
						tur: z.preprocess(bos, z.enum(['incelenen', 'atif']).default('incelenen')),
					}),
				)
				.optional(),
		),
	})
		.transform(({ baslik, altBaslik, ekBaslik, ...d }, ctx) => {
			const title = baslik ? basligiBirlestir(baslik, altBaslik, ekBaslik) : d.title;
			if (!title) {
				ctx.addIssue({ code: 'custom', message: 'Başlık boş olamaz (panelde "Başlık" alanını doldur).' });
				return z.NEVER;
			}
			return {
				...d,
				title,
				// Yazı sayfasında başlık iki parça görünür: büyük ana başlık, altında alt ve ek başlık
				anaBaslik: tek(baslik) ?? title,
				altlik: baslik ? basligiBirlestir(undefined, altBaslik, ekBaslik) : undefined,
				baslik,
				altBaslik,
				ekBaslik,
			};
		}),
});

// TCK ve CMK şerhi: her dosya bir maddenin gerekçesi, şerhi (gövde) ve ilgili kararlarıdır.
// Dosyalar src/content/serh/tck/ ve src/content/serh/cmk/ altında; madde sayfasıyla "madde" alanından eşleşir (src/lib/serh.ts).
const serh = defineCollection({
	loader: glob({ base: './src/content/serh', pattern: '{tck,cmk}/*.md' }),
	schema: z.object({
		madde: z.coerce.string(),
		gerekce: metin,
		// Şerhin son güncellenme tarihi; madde sayfasının üstünde görünür.
		guncelleme: z.preprocess(bos, z.coerce.date().optional()),
		// Madde metnindeki değişiklik notları sitede kendiliğinden listelenir; burada eski metinler eklenir.
		degisiklikler: z.preprocess(
			(v) => (Array.isArray(v) ? v.filter((d) => d && typeof d === 'object' && (d as { kanun?: unknown }).kanun) : undefined),
			z.array(z.object({ kanun: z.coerce.string(), tarih: metin, aciklama: metin, eskiMetin: metin })).optional(),
		),
		// Karar: künye "ad" alanına yazılabilir ya da mahkeme/tarih/esas/karar alanlarından kurulur (src/lib/serh.ts → kararAdi).
		kararlar: z.preprocess(
			(v) =>
				Array.isArray(v)
					? v.filter((k) => k && typeof k === 'object' && ((k as { ad?: unknown }).ad || (k as { mahkeme?: unknown }).mahkeme))
					: undefined,
			z
				.array(
					z.object({
						ad: metin,
						tur: z.preprocess(bos, z.enum(['yargitay', 'aym', 'aihm', 'bam', 'diger']).default('diger')),
						mahkeme: metin,
						tarih: metin,
						esas: metin,
						karar: metin,
						mesele: metin,
						url: metin,
						not: metin,
					}),
				)
				.optional(),
		),
	}),
});

// Kanunların genel gerekçesi: src/content/genel-gerekce/tck.md ve cmk.md; metin dosyanın gövdesidir.
const genelGerekce = defineCollection({
	loader: glob({ base: './src/content/genel-gerekce', pattern: '{tck,cmk}.md' }),
	schema: z.object({ kaynak: metin }),
});

// İstatistikler: Adalet Bakanlığı istatistikleri ve değerlendirme yazıları (src/content/istatistikler/*.md).
const istatistik = defineCollection({
	loader: glob({ base: './src/content/istatistikler', pattern: '**/*.md' }),
	schema: z.object({
		baslik: z.string(),
		description: z.string(),
		pubDate: z.coerce.date(),
		updatedDate: z.preprocess(bos, z.coerce.date().optional()),
		tur: z.preprocess(bos, z.enum(['istatistik', 'degerlendirme']).default('istatistik')),
		taslak: z.preprocess(bos, z.boolean().default(false)),
	}),
});

// Hukuk Sözlüğü: panelden eklenen terimler (src/content/sozluk/*.md); tanım dosyanın gövdesidir.
// Hazır sözlükler src/data/sozluk/*.json içindedir; birleştirme src/lib/sozluk.ts.
const sozluk = defineCollection({
	loader: glob({ base: './src/content/sozluk', pattern: '**/*.md' }),
	schema: z.object({ terim: z.string().trim().min(1, 'Terim boş olamaz.') }),
});

export const collections = { blog, serh, genelGerekce, istatistik, sozluk };
