// /ara/ sayfasının dizini; derlemede bir kez üretilir, yalnız arama sayfası indirir.
import { getCollection } from 'astro:content';
import { type Kayit, ara } from '../lib/arama';
import { KANUNLAR, maddeSlug } from '../lib/serh';
import { sozlukTerimleri } from '../lib/sozluk';

export async function GET() {
	const yazilar = (await getCollection('blog', ({ data }) => !data.taslak)).sort((a, b) => b.data.pubDate.valueOf() - a.data.pubDate.valueOf());
	const { terimler } = await sozlukTerimleri();
	const kayitlar: Kayit[] = [
		...yazilar.map((y): Kayit => ['yazi', `/blog/${y.id}/`, y.data.title, y.data.description]),
		...Object.values(KANUNLAR).flatMap((k) =>
			k.a.map((m): Kayit => ['madde', `${k.yol}/${maddeSlug(m.n)}/`, `${k.kisa} ${m.n}`, m.t]),
		),
		...terimler.map((t): Kayit => ['terim', `/sozluk/${t.slug}/`, t.terim]),
	];
	// Kendi kendini sınar: bu aramalar sonuç vermezse site derlenmez.
	for (const [soru, adres] of [
		['tck 188', '/tck-serhi/madde-188/'],
		["TCK'nın 188/3. maddesi", '/tck-serhi/madde-188/'],
		['cmk m. 100', '/cmk-serhi/madde-100/'],
		['217/A', '/tck-serhi/madde-217-a/'],
		['temerrut', '/sozluk/temerrut/'],
	])
		if (ara(kayitlar, soru)[0]?.[1] !== adres) throw new Error(`arama: "${soru}" → ${ara(kayitlar, soru)[0]?.[1]}`);
	return new Response(JSON.stringify(kayitlar), { headers: { 'Content-Type': 'application/json' } });
}
