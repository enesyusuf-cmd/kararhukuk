# Karar Hukuk blogu (kararhukuk.org)

Astro ile yapılmış statik blog. Yazılar `src/content/blog/` içinde Markdown dosyalarıdır.

- Yeni yazı: `src/content/blog/ornek-karar-yazisi.md` dosyasını kopyala, dosya adını yazının adresine göre ver (ör. `kira-tespit-davasi.md` → `/blog/kira-tespit-davasi/`).
- `taslak: true` olan yazı yayımlanmaz. Yayına almak için satırı sil ya da `false` yap.
- Başlık üç alandır: `baslik`, `altBaslik`, `ekBaslik`; sitede "Başlık: Alt başlık. Ek başlık" olarak birleşir (src/content.config.ts → `basligiBirlestir`), boş bölüm görünmez. Eski tek `title` alanı yalnız bu üçü yoksa kullanılır.
- `kararlar` listesi (ad, url, tur: incelenen|atif) yazı sayfasındaki "İncelenen kararlar" sütununu besler; boşsa gövdedeki karar bağlantılarından otomatik çıkarılır (src/lib/kararlar.ts).
- `kunye` alanı isteğe bağlıdır; yazı bir karar hakkındaysa doldur. Künye bilgilerini asla uydurma, kullanıcıdan veya karar metninden al.
- Önizleme: `npm run dev` → http://localhost:4321
- Yayın: `main` dalına push edilince GitHub Actions siteyi GitHub Pages'e yükler.
- Arayüz metinleri Türkçe. Renkler `src/styles/global.css` içinde; yeni renk eklersen kontrastı 4.5:1 üstünde tut.
- Avukatlık reklam yasağına (TBB Meslek Kuralları) aykırı ifade (övgü, iş çağrısı, başarı vaadi) yazma.
- Her yazıya `kategori:` ver (src/consts.ts içindeki slug'lardan biri). Kategorisiz yazı sadece "Tüm yazılar"da görünür. Yeni kategori = consts.ts'ye bir satır; menü ve sayfa kendiliğinden oluşur.
- Yönetim paneli: Pages CMS (app.pagescms.org), ayarı kökteki `.pages.yml`. Kullanıcı yazıları oradan da düzenler; değişiklikleri çekmeden (git pull) işe başlama. consts.ts'ye kategori eklenirse `.pages.yml` içindeki listeye de ekle. Panelden yüklenen görseller `public/uploads/` içine gider.
