---
# Yeni bir karar yazısı için bu dosyayı kopyala. "taslak: true" olduğu sürece sitede görünmez.
# Başlık üç bölümdür; sitede "Başlık: Alt başlık. Ek başlık" olarak birleşir, boş bölüm görünmez.
baslik: 'Örnek karar yazısı başlığı'
altBaslik: 'İsteğe bağlı alt başlık'
ekBaslik: 'Yargıtay Kararları Işığında Bir Değerlendirme'
description: 'Ana sayfada başlığın altında görünecek tek cümlelik özet.'
pubDate: '2026-12-14'
taslak: true
kategori: 'ceza-hukuku' # seçenekler: src/consts.ts içindeki KATEGORILER
kunye:
  mahkeme: 'Yargıtay ... Hukuk Dairesi'
  esas: '20../...'
  karar: '20../...'
  tarih: 'gg.aa.yyyy'
# Sağ sütundaki karar listesi; boş bırakılırsa gövdedeki karar bağlantılarından oluşturulur.
kararlar:
  - ad: 'Yargıtay ... CD, gg.aa.yyyy, 20../... E., 20../... K.'
    url: 'https://mevzuat.adalet.gov.tr/ictihat/...'
    tur: incelenen
---

## Olay

Kısaca ne olduğunu yaz.

## Kararın özü

> Kararın en önemli cümlesini buraya alıntıla.

## Değerlendirme

Kararın uygulamaya etkisini yaz.
