# OtoCetvel — Görsel Araç Boyut Karşılaştırma

Türkiye pazarına özel **35 güncel otomobil modelini** **1:1 milimetre** hassasiyetinde görsel teknik çizimlerle, apartman garajı testiyle ve bagaj valiz kapasitesiyle karşılaştırma uygulaması.

- **Canlı Uygulama:** https://otocetvel.vercel.app
- **GitHub Deposu:** https://github.com/genctekkutahya/otocetvel

## Özellikler

- **1:1 mm Teknik Çizim Karşılaştırması:** Yandan, önden ve üstten görünümlerde 35 aracı üst üste veya yan yana bindirerek milimetre hassasiyetinde kıyaslama
- **Garaj ve Kapı Açılma Testi:** Dar apartman, standart İSPARK/AVM ve özel garaj ölçülerinde ayna açık/katlı park, sürücü kapısı açılma mesafesi, çift taraflı bebek koltuğu iniş payı ve dönüş çapı analizi
- **Türkiye Ölçü Atlası (35 Model):** Uzunluk, genişlik, yükseklik, yerden yükseklik, bagaj hacmi ve dönüş çapına göre canlı sıralama
- **Editörün Test Masası (Gerçek Hayat Düelloları):** Tek tıkla hazır apartman garajı ve uzun yol bagaj senaryoları
- **Gerçek Araç Fotoğrafları:** Yan yana ve kaydırmalı (bölünmüş) gerçek fotoğraf kıyaslaması
- **1200×675 Teknik Pafta Çıktısı:** Aktif karşılaştırmayı yüksek çözünürlüklü PNG olarak indirme ve paylaşma

## Popüler Karşılaştırmalar

- [Togg T10X vs Tesla Model Y](https://otocetvel.vercel.app/karsilastir/togg-t10x-vs-tesla-model-y)
- [Fiat Egea Sedan vs Togg T10X](https://otocetvel.vercel.app/karsilastir/fiat-egea-sedan-vs-togg-t10x)
- [Toyota Corolla Sedan vs Renault Megane Sedan](https://otocetvel.vercel.app/karsilastir/toyota-corolla-sedan-vs-renault-megane-sedan)
- [Hyundai Tucson vs Kia Sportage](https://otocetvel.vercel.app/karsilastir/hyundai-tucson-vs-kia-sportage)
- [Citroën Berlingo vs Ford Tourneo Courier](https://otocetvel.vercel.app/karsilastir/citroen-berlingo-vs-ford-tourneo-courier)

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
