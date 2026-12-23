import { getCollection } from 'astro:content';

export const TURLER = [
	{ slug: 'istatistik', ad: 'İstatistik' },
	{ slug: 'degerlendirme', ad: 'Değerlendirme' },
] as const;
export const turAdi = (slug: string) => TURLER.find((t) => t.slug === slug)?.ad ?? slug;

// Yayımlanmış istatistik ve değerlendirme yazıları, en yeniden eskiye.
export async function istatistikler() {
	return (await getCollection('istatistik', ({ data }) => !data.taslak)).sort(
		(a, b) => b.data.pubDate.valueOf() - a.data.pubDate.valueOf(),
	);
}

// Menü bağlantısı ilk kayda kadar görünmez; her sayfada yeniden sorulmasın diye bir kez hesaplanır.
export const istatistikVar = (await istatistikler()).length > 0;
