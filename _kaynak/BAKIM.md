# PuanPusula bakım kılavuzu

Site `_kaynak/olustur.js` ile üretilir. Bu klasör (alt çizgiyle başladığı için) yayınlanmaz.

```
node _kaynak/olustur.js        # tüm HTML sayfalarını ve sitemap.xml'i yeniden üretir
python _kaynak/gorseller.py    # ikonları ve paylaşım görselini yeniden üretir (Pillow gerekir)
```

Değerleri **sadece `_kaynak/araclar-tanim.js`** içinde değiştir, sonra `olustur.js`'i çalıştır, commit et ve push'la.
`_kaynak/olustur.js` içindeki "Nasıl hesaplıyoruz" tablosundaki değerleri de aynı anda güncelle.

## Dönemsel güncellemeler

| Ne | Ne zaman | Nerede | Kaynak |
|---|---|---|---|
| Kira artış oranı (12 aylık TÜFE ortalaması) | Her ay, TÜİK'in TÜFE bülteninden sonra (genelde ayın 3'ü) | `kira-artis-hesaplama.html` aracında `31.13` geçen tüm yerler, başlık ve SSS metinleri | TÜİK TÜFE bülteni |
| Asgari ücret brüt, gelir vergisi dilimleri | Ocak (yeni yıl) | Maaş aracında `33030`, `28075.5`, dilim sınırları `190000/400000/1500000/5300000` | Resmî Gazete, Gelir Vergisi Genel Tebliği |
| Kıdem tazminatı tavanı | Ocak ve Temmuz | Kıdem aracında `73729.87`, geçerlilik tarihleri | Hazine ve Maliye Bakanlığı genelgesi |

Kurallar:
- Yeni değeri en az iki güvenilir kaynakta doğrulamadan yazma. Kaynaklar çelişiyorsa değiştirme, raporla.
- Güncellemeden sonra hesapları kontrol et (ör. asgari ücret neti resmi açıklanan net ile aynı çıkmalı).
- Commit mesajının sonuna gerekli attribution satırını ekle.
