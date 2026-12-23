export const SITE_TITLE = 'Karar Hukuk';
export const SITE_DESCRIPTION = 'Yargı kararları üzerine değerlendirmeler, TCK ve CMK maddeleri, hukuk sözlüğü.';

// Menüdeki sıra bu sıradır. Yeni kategori eklemek için buraya bir satır ekle.
export const KATEGORILER = [
	{ slug: 'ceza-hukuku', ad: 'Ceza Hukuku' },
	{ slug: 'ceza-muhakemesi-hukuku', ad: 'Ceza Muhakemesi Hukuku' },
	{ slug: 'infaz-hukuku', ad: 'İnfaz Hukuku' },
	{ slug: 'kriminoloji', ad: 'Kriminoloji' },
] as const;

export type KategoriSlug = (typeof KATEGORILER)[number]['slug'];
export const kategoriAdi = (slug: string) => KATEGORILER.find((k) => k.slug === slug)?.ad ?? slug;
