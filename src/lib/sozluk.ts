import { getCollection, type CollectionEntry } from 'astro:content';
import adalet from '../data/sozluk/adalet-bakanligi.json';
import aco from '../data/sozluk/acohukuk.json';
import basalan from '../data/sozluk/basalanhukuk.json';

export interface Madde {
	terim: string;
	harf: string;
	anlam?: string; // hazır sözlüklerden gelen düz metin
	kayit?: CollectionEntry<'sozluk'>; // panelden eklenen terim; tanımı Markdown gövdesidir
}

const kucuk = (s: string) => s.toLocaleLowerCase('tr');
const harfi = (terim: string) => terim.charAt(0).toLocaleUpperCase('tr');

// Hazır sözlükler + panelden eklenenler. Panelden eklenen terim aynı adlı hazır tanımların yerine geçer;
// hazır sözlüklerde birebir aynı terim-tanım çifti bir kez görünür, aynı terimin farklı tanımları ayrı kalır.
export async function sozlukMaddeleri() {
	const kayitlar = await getCollection('sozluk');
	const bizim = new Set(kayitlar.map((k) => kucuk(k.data.terim)));
	const gorulen = new Set<string>();
	const maddeler: Madde[] = [];
	for (const { terim: t, anlam: a } of [...adalet, ...aco, ...basalan]) {
		const terim = t.trim();
		const anlam = a.trim();
		const anahtar = kucuk(terim) + '\u0000' + kucuk(anlam).replace(/\.$/, '').replace(/\s+/g, ' ');
		if (!terim || !anlam || bizim.has(kucuk(terim)) || gorulen.has(anahtar)) continue;
		gorulen.add(anahtar);
		maddeler.push({ terim, anlam, harf: harfi(terim) });
	}
	for (const kayit of kayitlar) maddeler.push({ terim: kayit.data.terim, harf: harfi(kayit.data.terim), kayit });
	maddeler.sort((x, y) => x.terim.localeCompare(y.terim, 'tr'));
	const harfler = [...new Set(maddeler.map((m) => m.harf))].sort((x, y) => x.localeCompare(y, 'tr'));
	return { maddeler, harfler };
}
