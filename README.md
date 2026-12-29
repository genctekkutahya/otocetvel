# OtoCetvel — Görsel Araç Boyut Karşılaştırma

Türkiye pazarına özel, **1:1 milimetre** hassasiyetinde görsel araç boyut, kaldırım yüksekliği, bagaj valiz kapasitesi ve garaj park yeri karşılaştırma uygulaması.

- **Canlı Uygulama:** https://otocetvel.vercel.app
- **GitHub Deposu:** https://github.com/genctekkutahya/otocetvel

## Özellikler

- **1:1 mm Teknik Çizim Karşılaştırması:** Yandan, önden ve üstten görünümlerde araçları üst üste veya yan yana bindirerek milimetre hassasiyetinde kıyaslama
- **Garaj ve Kapı Açılma Testi:** Dar apartman, standart İSPARK/AVM ve özel garaj ölçülerinde ayna açık/katlı park ve sürücü kapısı açılma mesafesi analizi
- **15 cm Kaldırım & Boy Referansı:** Yerden yükseklik kaldırım risk analizi ve ayarlanabilir insan silüeti karşılaştırması
- **Gerçek Araç Fotoğrafları:** Yan yana ve kaydırmalı (bölünmüş) gerçek fotoğraf kıyaslaması
- **1200×675 Teknik Pafta Çıktısı:** Aktif karşılaştırmayı yüksek çözünürlüklü PNG olarak indirme ve paylaşma

## Yerel Kurulum

**Gereksinimler:** Node.js 20+

```bash
npm install
npm run dev
```

## Doğrulama ve Derleme

```bash
node --import tsx --test src/utils/calculations.test.ts
npm run lint
npm run build
```
