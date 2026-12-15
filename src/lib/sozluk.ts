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

// Gerçek kısaltmalar büyük harf kalır; diğer her kelime "İlk harfi büyük, kalanı küçük" yazılır.
const KISALTMALAR = new Set(['BAM', 'DYS', 'HAGB', 'KHK', 'NDA']);
// Kelime başı: metnin başı, boşluk, "(", "/" ya da "." sonrası. Tire ve kesmeden sonrası kelimenin devamıdır ("Adem-i İfâ", "Def'i").
export const basHarfleriBuyut = (terim: string) =>
	terim
		.replace(/\s+/g, ' ')
		.trim()
		.replace(/(^|[\s(/.])([\p{L}][^\s(/.]*)/gu, (_, once: string, kelime: string) =>
			KISALTMALAR.has(kelime) ? once + kelime : once + kelime.charAt(0).toLocaleUpperCase('tr') + kelime.slice(1).toLocaleLowerCase('tr'),
		);

// Hazır sözlükler + panelden eklenenler. Panelden eklenen terim aynı adlı hazır tanımların yerine geçer;
// hazır sözlüklerde birebir aynı terim-tanım çifti bir kez görünür, aynı terimin farklı tanımları ayrı kalır.
export async function sozlukTerimleri() {
	const kayitlar = await getCollection('sozluk');
	const bizim = new Set(kayitlar.map((k) => kucuk(basHarfleriBuyut(k.data.terim))));
	const gorulen = new Set<string>();
	const maddeler: Madde[] = [];
	for (const { terim: t, anlam: a } of [...adalet, ...aco, ...basalan]) {
		const terim = basHarfleriBuyut(t);
		const anlam = a.trim();
		const anahtar = kucuk(terim) + '\u0000' + kucuk(anlam).replace(/\.$/, '').replace(/\s+/g, ' ');
		if (!terim || !anlam || bizim.has(kucuk(terim)) || gorulen.has(anahtar)) continue;
		gorulen.add(anahtar);
		maddeler.push({ terim, anlam, harf: harfi(terim) });
	}
	for (const kayit of kayitlar) {
		const terim = basHarfleriBuyut(kayit.data.terim);
		maddeler.push({ terim, harf: harfi(terim), kayit });
	}
	maddeler.sort((x, y) => x.terim.localeCompare(y.terim, 'tr'));

	// Her adres (slug) bir sayfa: aynı terimin farklı tanımları ve yazımları ("Âdet", "Adet") tek sayfada toplanır.
	const gruplar = new Map<string, Terim>();
	for (const m of maddeler) {
		const slug = terimSlug(m.terim);
		if (!slug) continue;
		const g = gruplar.get(slug);
		if (g) g.maddeler.push(m);
		else gruplar.set(slug, { slug, terim: m.terim, harf: m.harf, maddeler: [m] });
	}
	// Sayfa başlığı: panelden eklenen terimin yazımı; yoksa büyük harfle başlayan yazım; o da yoksa ilk harf büyütülür.
	for (const g of gruplar.values()) {
		const buyuk = (s: string) => s.charAt(0) !== s.charAt(0).toLocaleLowerCase('tr');
		const secilen = g.maddeler.find((m) => m.kayit) ?? g.maddeler.find((m) => buyuk(m.terim)) ?? g.maddeler[0];
		g.terim = buyuk(secilen.terim) || secilen.kayit ? secilen.terim : harfi(secilen.terim) + secilen.terim.slice(1);
	}
	const terimler = [...gruplar.values()];
	const harfler = [...new Set(terimler.map((t) => t.harf))].sort((x, y) => x.localeCompare(y, 'tr'));
	return { terimler, harfler };
}

export interface Terim {
	slug: string; // sayfa adresi: /sozluk/<slug>/
	terim: string;
	harf: string;
	maddeler: Madde[];
}

const HARF: Record<string, string> = { ç: 'c', ğ: 'g', ı: 'i', ö: 'o', ş: 's', ü: 'u' };
// "Hassas terazi" -> "hassas-terazi", "Âdet-i mahalliye" -> "adet-i-mahalliye". Yazılardaki bağlantılar bu adrese verilir.
export const terimSlug = (terim: string) =>
	kucuk(terim)
		.replace(/[çğıöşü]/g, (h) => HARF[h])
		.normalize('NFKD')
		.replace(/[\u0300-\u036f]/g, '')
		.replace(/[^a-z0-9]+/g, '-')
		.replace(/^-+|-+$/g, '');

// Kendi kendini sınar: adres kuralı değişirse yazılardaki bağlantılar kırılır.
if (basHarfleriBuyut('ADEM-İ iFA  def\'i (iik) c.SAVCISI HAGB') !== "Adem-i İfa Def'i (İik) C.Savcısı HAGB")
	throw new Error('basHarfleriBuyut beklenen yazımı üretmiyor');
if (terimSlug('Hassas terazi') !== 'hassas-terazi' || terimSlug('Âdet-i  Şüpheli (İİK 143)') !== 'adet-i-supheli-iik-143')
	throw new Error('terimSlug beklenen adresi üretmiyor');
