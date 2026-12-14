import tck from '../data/tck.json';
import cmk from '../data/cmk.json';

export interface Madde {
	n: string; // "Madde 81", "Geçici Madde 1", "Ek bilgi"
	t: string; // madde başlığı
	p: string[]; // paragraflar; "¶" ile başlayanlar dipnot
	y: string; // "KİTAP › KISIM › BÖLÜM"
}
export interface Grup {
	t: string;
	l: number; // 1 kitap, 2 kısım, 3 bölüm
	m: number[];
}
export interface Kanun {
	kisa: string;
	ad: string;
	yol: string; // /tck-serhi
	g: Grup[];
	a: Madde[];
}

export const KANUNLAR: Record<'tck' | 'cmk', Kanun> = {
	tck: { kisa: 'TCK', ad: 'Türk Ceza Kanunu', yol: '/tck-serhi', ...(tck as { g: Grup[]; a: Madde[] }) },
	cmk: { kisa: 'CMK', ad: 'Ceza Muhakemesi Kanunu', yol: '/cmk-serhi', ...(cmk as { g: Grup[]; a: Madde[] }) },
};

const TR: Record<string, string> = { ç: 'c', ğ: 'g', ı: 'i', ö: 'o', ş: 's', ü: 'u', İ: 'i' };
export function maddeSlug(n: string): string {
	return n
		.replace(/[çğıöşüİ]/g, (c) => TR[c])
		.toLowerCase()
		.replace(/[^a-z0-9]+/g, '-')
		.replace(/^-|-$/g, '');
}

export function maddeYollari(kanun: Kanun) {
	return kanun.a.map((m, i) => ({ params: { madde: maddeSlug(m.n) }, props: { i } }));
}
