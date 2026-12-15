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
- TCK ve CMK şerhi: madde metinleri `src/data/{tck,cmk}.json` içinde. Gerekçe, şerh ve ilgili kararlar panelde "TCK Şerhi" ve "CMK Şerhi" bölümlerinden girilir ve `src/content/serh/{tck,cmk}/madde-<no>.md` dosyalarına kaydedilir. Bu dosyalar madde sayfasına `madde` alanıyla bağlanır (src/lib/serh.ts → `serhKayitlari`). Var olmayan bir madde numarası yazılırsa ya da aynı madde iki kez girilirse site derlenmez.
- Genel gerekçe: TCK/CMK şerhi listesindeki "Genel gerekçe" düğmesi `/tck-serhi/genel-gerekce/` ve `/cmk-serhi/genel-gerekce/` sayfalarını açar; metin `src/content/genel-gerekce/{tck,cmk}.md` gövdesidir (panelde "TCK/CMK Genel Gerekçe"). Metni uydurma, kullanıcıdan al.
- İstatistikler: üst menüdeki "İstatistikler" düğmesi `/istatistikler/` sayfasını açar. Kayıtlar `src/content/istatistikler/*.md` (alanlar: baslik, tur: istatistik|degerlendirme, description, pubDate, taslak); panelde "İstatistikler" bölümü.
- Hukuk Sözlüğü: üst menüdeki "Hukuk Sözlüğü" düğmesi `/sozluk/` sayfasını açar. Hazır sözlükler `src/data/sozluk/*.json` (Adalet Bakanlığı, acohukuk, basalanhukuk; izinle alındı, elle değiştirme). Kullanıcının kendi terimleri `src/content/sozluk/*.md` (alan: `terim`, tanım gövdedir); panelde "Hukuk Sözlüğü" bölümü. Kendi terimi aynı adlı hazır tanımların yerine geçer (src/lib/sozluk.ts). Büro sitelerine atıf verilmez. Her terimin kendi sayfası vardır: `/sozluk/<slug>/` (ör. `/sozluk/hassas-terazi/`); slug Türkçe harfler sadeleştirilip küçük harf ve tireyle kurulur (`terimSlug`). Kullanıcı yazı ve şerhlerden bu adreslere bağlantı verir, bu yüzden slug kuralını değiştirme. Aynı slug'a düşen yazımlar ve farklı tanımlar tek sayfada toplanır. Metinlerdeki sözlük bağlantıları sayfada yeni sekmede açılır hale getirilir (src/components/Header.astro betiği); panelde ayrıca bir şey yapmaya gerek yok.
