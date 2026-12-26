// Yazıların kapak fotoğrafları: panelden src/assets/kapak/ içine yüklenir, frontmatter'a "/kapak/dosya.jpg" yazılır.
// Klasör src/ altındadır; böylece Astro büyük telefon fotoğraflarını derlemede küçültür.
import type { ImageMetadata } from 'astro';

const DOSYALAR = import.meta.glob<{ default: ImageMetadata }>('/src/assets/kapak/**/*.{jpg,jpeg,png,webp,avif,JPG,JPEG,PNG}', { eager: true });

export function kapakGorseli(yol?: string): ImageMetadata | undefined {
	if (!yol) return undefined;
	const dosya = DOSYALAR[`/src/assets${yol.normalize('NFC')}`] ?? DOSYALAR[`/src/assets${yol.normalize('NFD')}`];
	if (!dosya) throw new Error(`Kapak fotoğrafı bulunamadı: ${yol} (src/assets/kapak/ içinde jpg, png, webp ya da avif olmalı)`);
	return dosya.default;
}
