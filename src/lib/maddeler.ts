// Yazılarda geçen TCK ve CMK maddeleri: "TCK m. 188/3", "CMK m. 101 ve 108", "TCK m. 82/1-d, 35, 29 ve 62", "CMK m. 256-259".
import { type CollectionEntry, getCollection } from 'astro:content';
import { KANUNLAR, maddeAnahtar, maddeSlug } from './serh';

type Kod = 'tck' | 'cmk';
const NO = String.raw`\d+(?:-\d+|(?:\/[A-Z](?![a-zçğıöşü]))?(?:\/\d+)?(?:-[a-zçğıöşü0-9]{1,2}(?![\wçğıöşü]))?)`;
// Sıradaki sayı "15. Ceza Dairesi", "5320 sayılı", "10 yıl" gibi bir ifadenin parçasıysa madde sayılmaz.
const ANMA = new RegExp(String.raw`\b(TCK|CMK)\s+m\.\s*(${NO}(?:(?:,\s*|\s+(?:ve|veya|ile)\s+)${NO}(?![\w/]|\.\s*[\wÇĞİÖŞÜçğıöşü]|\s+(?:sayılı|yıl|ay|gün|kez)))*)`, 'g');

// Anahtar ("tck/188") → yazıda kaç kez geçtiği. Eski 765 ve 1412 sayılı kanunlar sayılmaz.
export function maddeleriBul(govde = '') {
	const sonuc = new Map<string, number>();
	for (const m of govde.matchAll(ANMA)) {
		if (/(765 sayılı|mülga|eski)\s*$/.test(govde.slice(0, m.index))) continue;
		for (const [no] of m[2].matchAll(new RegExp(NO, 'g'))) {
			const aralik = no.match(/^(\d+)-(\d+)$/);
			const nolar = aralik
				? Array.from({ length: Math.max(0, Math.min(50, +aralik[2] - +aralik[1] + 1)) }, (_, i) => String(+aralik[1] + i))
				: [no.match(/^\d+(?:\/[A-Z])?/)![0]];
			for (const n of nolar) {
				const a = `${m[1].toLowerCase()}/${maddeAnahtar(n)}`;
				sonuc.set(a, (sonuc.get(a) ?? 0) + 1);
			}
		}
	}
	return sonuc;
}

const dene = (s: string) => [...maddeleriBul(s).keys()].join(' ');
for (const [s, beklenen] of [
	['TCK m. 82/1-d, 35, 29 ve 62 uyarınca', 'tck/82 tck/35 tck/29 tck/62'],
	['TCK m. 27/2 ve CMK m. 223/3-c uyarınca', 'tck/27 cmk/223'],
	['CMK m. 110/A, CMK m. 161/8 ve CMK m. 256-258', 'cmk/110-a cmk/161 cmk/256 cmk/257 cmk/258'],
	['CMK m. 307/3 ve 5320 sayılı Kanun; TCK m. 29, 15. Ceza Dairesi', 'cmk/307 tck/29'],
	['765 sayılı TCK m. 448', ''],
])
	if (dene(s) !== beklenen) throw new Error(`maddeleriBul: "${s}" → "${dene(s)}"`);

const MADDELER = new Map(
	(['tck', 'cmk'] as Kod[]).flatMap((kod) => {
		const k = KANUNLAR[kod];
		return k.a.map((m, sira) => [
			`${kod}/${maddeAnahtar(m.n)}`,
			{ href: `${k.yol}/${maddeSlug(m.n)}/`, ad: `${k.kisa} ${m.n.replace(/^Madde /, 'm. ')}`, baslik: m.t, sira: (kod === 'cmk' ? 1e4 : 0) + sira },
		] as const);
	}),
);

// Yazıda geçen maddelerin bağlantıları, kanun sırasıyla. Şerhte bulunmayan numara listeye girmez.
export const yazininMaddeleri = (govde?: string) =>
	[...maddeleriBul(govde).keys()].flatMap((a) => MADDELER.get(a) ?? []).sort((a, b) => a.sira - b.sira);

// Yazıda en çok anılan madde, ör. "TCK 191"; fotoğrafı olmayan yazının kapağında görünür.
export function enCokAnilanMadde(govde?: string) {
	const [ilk] = [...maddeleriBul(govde)].sort((a, b) => b[1] - a[1]);
	return ilk && MADDELER.get(ilk[0])?.ad.replace(' m. ', ' ');
}

// Maddenin geçtiği yazılar, en çok geçenden başlayarak. Yazılar bir kez taranır.
let tarama: Promise<{ yazi: CollectionEntry<'blog'>; maddeler: Map<string, number> }[]> | undefined;
export async function maddeninYazilari(kod: Kod, anahtar: string) {
	tarama ??= getCollection('blog', ({ data }) => !data.taslak).then((y) => y.map((yazi) => ({ yazi, maddeler: maddeleriBul(yazi.body) })));
	const a = `${kod}/${anahtar}`;
	return (await tarama)
		.filter((x) => x.maddeler.has(a))
		.sort((x, y) => y.maddeler.get(a)! - x.maddeler.get(a)! || y.yazi.data.pubDate.valueOf() - x.yazi.data.pubDate.valueOf())
		.map((x) => x.yazi);
}
