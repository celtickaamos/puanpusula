/*
 * PuanPusula — kart puan programları
 * ------------------------------------------------------------
 * Değerleri değiştirmeden önce "kaynak" bağlantısından kontrol edin.
 * dogrulama: "resmi"  -> bankanın kendi sayfasında görüldü
 *            "yaygin" -> resmi sayfada bulunamadı, kaynakların çoğu bu değeri veriyor
 * Son kontrol tarihi: kontrolTarihi
 */
window.PP_KONTROL = "03.12.2026";
window.PROGRAMLAR = [
  {
    id: "bonus",
    ad: "Bonus",
    birim: "Bonus",
    banka: "Garanti BBVA ve Bonus ortağı bankalar",
    deger: 1,
    dogrulama: "resmi",
    kaynakAd: "Garanti BBVA Sıkça Sorulan Sorular",
    kaynak: "https://www.garantibbva.com.tr/sikca-sorulan-sorular/kredi-kartlari",
    silinme: "Normal harcamalardan kazanılan Bonusların son kullanma tarihi yoktur. Kampanyayla kazanılan Bonuslar ise kampanya metninde yazan tarihe kadar kullanılmazsa geri alınabilir.",
    sayfa: "bonus-kac-tl.html"
  },
  {
    id: "maxipuan",
    ad: "MaxiPuan",
    birim: "MaxiPuan",
    banka: "İş Bankası Maximum kartlar",
    deger: 1,
    dogrulama: "resmi",
    kaynakAd: "Maximum Sıkça Sorulan Sorular",
    kaynak: "https://www.maximum.com.tr/sikca-sorulan-sorular",
    silinme: "Kampanya dışındaki harcamalardan bir takvim yılında kazanılan MaxiPuanlar, izleyen iki yılın sonuna kadar kullanılmalıdır; kullanılmayanlar bu sürenin sonunda silinir. Örneğin 2024'te kazanılan MaxiPuanlar 31 Aralık 2026'da silinir. Kampanyayla kazanılan MaxiPuanların ayrı bir son tarihi olabilir.",
    silinmeYil: 2,
    sayfa: "maxipuan-kac-tl.html"
  },
  {
    id: "worldpuan",
    ad: "Worldpuan",
    birim: "Worldpuan",
    banka: "Yapı Kredi ve World ortağı bankalar",
    deger: 0.005,
    dogrulama: "yaygin",
    kaynakAd: "Yapı Kredi Worldpuan SSS",
    kaynak: "https://www.yapikredi.com.tr/isim-icin/sinirsiz-bankacilik/sikca-sorulan-sorular/kartlar-ve-uye-isyeri/kredi-kartlari/worldpuan-/6705",
    silinme: "Yapı Kredi'ye göre kampanyalar dışında kazanılan Worldpuanların son kullanma tarihi yoktur; yıl içinde kullanılmayan puanlar ertesi yıla devreder. Bazı kampanyalarla kazanılan Worldpuanlar için son kullanma tarihi belirlenebilir; bu tarih kampanya duyurusunda yazar ve süresi dolan puanlar geri alınır.",
    not: "World Mobil ve kampanya metinleri puanı çoğu zaman doğrudan TL karşılığıyla gösterir. Ekranda “TL” yazıyorsa ayrıca 200'e bölmeyin.",
    sayfa: "worldpuan-kac-tl.html"
  },
  {
    id: "parafpara",
    ad: "ParafPara",
    birim: "ParafPara",
    banka: "Halkbank Paraf kartlar",
    deger: 1,
    dogrulama: "resmi",
    kaynakAd: "Paraf",
    kaynak: "https://www.paraf.com.tr/",
    silinme: "Kampanyayla kazanılan ParafPara, kampanya metninde yazan tarihe kadar kullanılmalıdır; süresi geçen puanlar silinebilir. Genel harcama ParafParası için kesin bir silinme kuralını resmi kaynakta doğrulayamadık.",
    sayfa: "parafpara-kac-tl.html"
  },
  {
    id: "chippara",
    ad: "chip-para",
    birim: "chip-para",
    banka: "Akbank Axess, Wings ve diğer Akbank kartları",
    deger: 1,
    dogrulama: "resmi",
    kaynakAd: "Akbank Axess",
    kaynak: "https://www.akbank.com/tr-tr/urunler/sayfalar/axess.aspx",
    silinme: "Akbank'a göre kazanılan chip-paralar süre sınırı olmadan biriktirilebilir. Kampanyayla kazanılan chip-paralarda sektör, işlem türü veya süre kısıtı olabilir; kampanya metnini kontrol edin.",
    sayfa: "chip-para-kac-tl.html"
  },
  {
    id: "bankkartlira",
    ad: "Bankkart Lira",
    birim: "Bankkart Lira",
    banka: "Ziraat Bankası Bankkart",
    deger: 1,
    dogrulama: "resmi",
    kaynakAd: "Ziraat Bankası Bankkart SSS",
    kaynak: "https://www.ziraatbank.com.tr/tr/sss/kart-ve-uye-isyeri/bankkart",
    silinme: "Ziraat'e göre kampanyalar dışında kazanılan Bankkart Liralar yıl içinde kullanılmazsa ertesi yıla aktarılır. Kampanyalarla kazanılan Bankkart Liralar için son kullanma tarihi belirlenebilir ve kampanya duyurusunda yazar; süresi dolanlar geri alınır. Bankkart Liralar nakde çevrilemez ve kredi kartı borcundan düşülemez.",
    sayfa: "bankkart-lira-kac-tl.html"
  }
];
