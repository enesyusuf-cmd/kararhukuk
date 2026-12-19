// Dipnot: metinde "[^1]", açıklama ayrı paragrafta "[^1]: açıklama". Markdown'ı GFM dipnotu olarak
// Sätteri çözer. Panelin zengin metin düzenleyicisi köşeli parantezleri kaçırdığından (\[^1\]) dipnot
// düz metin kalır; bu eklenti o durumda kaçış işaretlerini kaldırıp belgeyi yeniden ayrıştırır.
const KACIK = /\\\[\^([^\]\s\\]+)\\\]/g;

export const dipnotKacisiniKaldir = (kaynak) => kaynak.replace(KACIK, '[^$1]');

export default {
	name: 'kararhukuk-dipnot',
	before(root, ctx) {
		if (KACIK.test(ctx.source)) ctx.replaceNode(root, { raw: dipnotKacisiniKaldir(ctx.source), mdxExpressions: false });
		KACIK.lastIndex = 0;
	},
};
