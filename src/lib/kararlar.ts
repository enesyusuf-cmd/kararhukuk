// Yazının gövdesindeki karar bağlantılarını (Yargıtay/Danıştay içtihat, AYM, AİHM) ilk görüldüğü sırayla ve tekil olarak çıkarır.
const KARAR_ADRESI = /mevzuat\.adalet\.gov\.tr\/ictihat|anayasa\.gov\.tr|hudoc\.echr\.coe\.int|karararama\.(yargitay|danistay)\.gov\.tr/;
const GENEL = /^(karar metni|karar|metin|hudoc|bağlantı|link)$/i;

export interface Karar {
	ad: string;
	url: string;
	incelenen: boolean; // Yargıtay/Danıştay içtihadı; AYM ve AİHM kararları atıf sayılır
}

const tarih = (ad: string) => {
	const m = ad.match(/(\d{2})\.(\d{2})\.(\d{4})/);
	return m ? `${m[3]}${m[2]}${m[1]}` : '';
};

const temizle = (s: string) =>
	s
		.replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
		.replace(/[*_`()]/g, '')
		.replace(/^[\s\-|:]+|[\s:|,;]+$/g, '')
		.trim();

export function kararlariBul(govde = ''): Karar[] {
	const adlar = new Map<string, string>();
	for (const satir of govde.split('\n')) {
		for (const m of satir.matchAll(/\[([^\]]+)\]\(([^)\s]+)\)/g)) {
			const [, metin, url] = m;
			if (!KARAR_ADRESI.test(url) || adlar.has(url)) continue;
			let ad = temizle(metin);
			if (GENEL.test(ad)) {
				// "Karar metni" gibi genel bağlantı: adı aynı satırdaki tablo hücrelerinden ya da bağlantıdan önceki yazıdan kur
				const once = satir.slice(0, m.index);
				ad = satir.trim().startsWith('|')
					? once.split('|').map(temizle).filter(Boolean).slice(0, 3).join(', ')
					: temizle(once);
			}
			if (ad) adlar.set(url, ad);
		}
	}
	return [...adlar]
		.map(([url, ad]) => ({ url, ad, incelenen: /ictihat|karararama/.test(url) }))
		.sort((a, b) => Number(b.incelenen) - Number(a.incelenen) || tarih(a.ad).localeCompare(tarih(b.ad)));
}
