import { getCollection } from 'astro:content';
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

// "Madde 27", "27", "madde 27" → "27"; "Geçici Madde 1" ve "Geçici 1" → "gecici-1"; "217/A" → "217-a".
export const maddeAnahtar = (n: string) => maddeSlug(n).replace(/(^|-)madde(-|$)/, '$1');

// Paneldeki şerh kayıtları, madde anahtarına göre. Hiçbir maddeyle eşleşmeyen kayıt varsa site derlenmez,
// böylece yanlış yazılmış bir madde numarası sessizce kaybolmaz.
export async function serhKayitlari(kod: 'tck' | 'cmk') {
	const anahtarlar = new Set(KANUNLAR[kod].a.map((m) => maddeAnahtar(m.n)));
	const kayitlar = await getCollection('serh', (e) => e.id.startsWith(`${kod}/`));
	const harita = new Map<string, (typeof kayitlar)[number]>();
	for (const e of kayitlar) {
		const a = maddeAnahtar(e.data.madde);
		if (!anahtarlar.has(a)) throw new Error(`${KANUNLAR[kod].kisa} şerhi: "${e.data.madde}" numaralı madde bulunamadı (dosya: ${e.id}).`);
		if (harita.has(a)) throw new Error(`${KANUNLAR[kod].kisa} şerhi: "${e.data.madde}" için iki kayıt var (${harita.get(a)!.id}, ${e.id}).`);
		harita.set(a, e);
	}
	return harita;
}

// Madde metnindeki değişiklik notları: "(Değişik: 21/2/2014-6526/4 md.)", "(Ek fıkra: ...)", "(Mülga: ...)"
// ve "¶" ile başlayan dipnotlar. Notlar metinden aynen alınır; tarih içermeyen parantezler not sayılmaz.
const NOT = /\(((?:Başlığı ile Birlikte |Yeniden )?(?:Değişik|Ek|Mülga|İptal|Düzenleme|Anayasa Mahkemesinin)[^()]*(?:\([^()]*\)[^()]*)*)\)/g;
const TARIHLI = /\d{1,2}\/\d{1,2}\/\d{4}/;

export function degisiklikNotlari(m: Madde) {
	const notlar: { yer: string; metin: string }[] = [];
	let fikra = '';
	for (const p of m.p) {
		if (p.startsWith('¶')) {
			notlar.push({ yer: 'Dipnot', metin: p.slice(1).trim() });
			continue;
		}
		const govde = p.replace(/^\s*(?:Geçici |Ek )?Madde [^-–]+[-–]\s*/, '');
		const f = govde.match(/^\((\d+)\)/);
		if (f) fikra = f[1];
		const bent = govde.match(/^([a-zçğıöşü]{1,2})\)\s/);
		const yer = bent ? `${fikra ? `${fikra}. fıkra ` : ''}(${bent[1]}) bendi` : fikra ? `${fikra}. fıkra` : 'Madde';
		for (const n of p.matchAll(NOT)) if (TARIHLI.test(n[1])) notlar.push({ yer, metin: n[1].replace(/\s+/g, ' ').trim() });
	}
	return notlar;
}

// Metin durumu: bütün fıkralar "(Mülga ...)" / "(İptal ...)" notundan ibaretse mülga; not varsa değiştirilmiş.
export function metinDurumu(m: Madde): 'Mülga' | 'Yürürlükte, değiştirilmiş' | 'Yürürlükte' {
	const govdeler = m.p.filter((p) => !p.startsWith('¶'));
	const bos = govdeler.every((p) =>
		!p
			.replace(NOT, '')
			.replace(/^\s*(?:Geçici |Ek )?Madde [^-–]+[-–]\s*/, '')
			.replace(/\(\d+\)|[\s.,;:]/g, ''),
	);
	if (bos && govdeler.some((p) => /\((?:Mülga|İptal)/.test(p))) return 'Mülga';
	return degisiklikNotlari(m).length ? 'Yürürlükte, değiştirilmiş' : 'Yürürlükte';
}

export const KARAR_TURLERI = { yargitay: 'Yargıtay', aym: 'Anayasa Mahkemesi', aihm: 'AİHM', bam: 'Bölge Adliye Mahkemesi', diger: 'Diğer' } as const;

// "Yargıtay CGK, 25.02.2020, 2016/544 E., 2020/127 K." — panelde tek satır yazılmışsa o kullanılır.
export const kararAdi = (k: { ad?: string; mahkeme?: string; tarih?: string; esas?: string; karar?: string }) =>
	k.ad ?? [k.mahkeme, k.tarih, k.esas && `${k.esas} E.`, k.karar && `${k.karar} K.`].filter(Boolean).join(', ');
