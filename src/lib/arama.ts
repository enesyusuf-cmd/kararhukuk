// Arama: sözlük listesi ve /ara/ sayfası aynı sadeleştirmeyi kullanır; "temerrut" da "temerrüt"ü bulur.
const HARF: Record<string, string> = { ç: 'c', ğ: 'g', ı: 'i', ö: 'o', ş: 's', ü: 'u' };
export const sade = (s: string) =>
	s.toLocaleLowerCase('tr').replace(/[çğıöşü]/g, (h) => HARF[h]).normalize('NFKD').replace(/[\u0300-\u036f]/g, '');

export type Tur = 'yazi' | 'madde' | 'terim';
export type Kayit = [tur: Tur, adres: string, ad: string, ek?: string];

const kelimeler = (s: string) => sade(s).split(/[^a-z0-9/]+/).filter(Boolean);

// "TCK m. 188/3" → ["tck", "188"]; bütün kelimeleri geçen kayıtlar, adı en iyi uyan önce.
export function ara(kayitlar: Kayit[], soru: string): Kayit[] {
	const hepsi = kelimeler(soru.replace(/(\b(?:TCK|CMK|\d+))['’]\p{L}+/giu, '$1')).map((k) => k.replace(/^(\d+)\/\d.*$/, '$1'));
	const dolu = hepsi.filter((k) => !/^(m|md|madde|maddesi)$/.test(k));
	const q = dolu.length ? dolu : hepsi;
	if (!q.length) return [];
	const tam = q.join(' ');
	const bas = (liste: string[], k: string) => liste.some((w) => (/^\d/.test(k) ? w === k || w.startsWith(`${k}/`) : w.startsWith(k)));
	const puan = ([, , ad, ek = '']: Kayit) => {
		const a = kelimeler(ad);
		if (a.join(' ') === tam) return 0;
		if (q.every((k) => bas(a, k))) return 1;
		const t = [...a, ...kelimeler(ek)];
		return q.every((k) => bas(t, k) || (k.length > 2 && !/^\d/.test(k) && t.some((w) => w.includes(k)))) ? 2 : 9;
	};
	return kayitlar
		.map((k) => ({ k, p: puan(k) }))
		.filter((x) => x.p < 9)
		.sort((x, y) => x.p - y.p)
		.map((x) => x.k);
}
