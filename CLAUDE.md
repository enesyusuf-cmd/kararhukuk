# Karar Hukuk blogu (kararhukuk.org)

Astro ile yapılmış statik blog. Yazılar `src/content/blog/` içinde Markdown dosyalarıdır.

- Yeni yazı: `src/content/blog/ornek-karar-yazisi.md` dosyasını kopyala, dosya adını yazının adresine göre ver (ör. `kira-tespit-davasi.md` → `/blog/kira-tespit-davasi/`).
- `taslak: true` olan yazı yayımlanmaz. Yayına almak için satırı sil ya da `false` yap.
- `kunye` alanı isteğe bağlıdır; yazı bir karar hakkındaysa doldur. Künye bilgilerini asla uydurma, kullanıcıdan veya karar metninden al.
- Önizleme: `npm run dev` → http://localhost:4321
- Yayın: `main` dalına push edilince GitHub Actions siteyi GitHub Pages'e yükler.
- Arayüz metinleri Türkçe. Renkler `src/styles/global.css` içinde; yeni renk eklersen kontrastı 4.5:1 üstünde tut.
- Avukatlık reklam yasağına (TBB Meslek Kuralları) aykırı ifade (övgü, iş çağrısı, başarı vaadi) yazma.
- Her yazıya `kategori:` ver (src/consts.ts içindeki slug'lardan biri). Kategorisiz yazı sadece "Tüm yazılar"da görünür. Yeni kategori = consts.ts'ye bir satır; menü ve sayfa kendiliğinden oluşur.
