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
    kullanim: {
      nerede: "Bonus, Bonus program üye işyerlerinde para yerine kullanılır. Kampanyayla kazanılan Bonusların hangi işyerlerinde geçtiği kampanya koşullarında yazar.",
      bul: "Garanti BBVA işletme listesi yayımlamıyor; Bonus bakiyeni ve kampanyaların geçerli olduğu işyerlerini bonus.com.tr, Garanti BBVA'nın mobil uygulaması ve kampanya koşullarından kontrol edebilirsin.",
      kisit: ["1 Bonus 1 TL değerindedir.", "Normal harcamalardan kazanılan Bonusların son kullanma tarihi yoktur.", "Kampanya Bonusları kampanya metnindeki tarihte geri alınabilir."]
    },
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
    kullanim: {
      nerede: "Maximum'a göre MaxiPuanlarını Maximum üye işyerlerinden yapacağın alışverişlerde, hediye çeki talep etmeden anında para yerine kullanabilirsin.",
      bul: "Maximum sitesi işletme listesi yayımlamıyor; puan kullanabileceğin yerleri İşCep / Maximum uygulamasında ve ödeme sırasında kasada kontrol et.",
      kisit: ["1 MaxiPuan 1 TL değerindedir.", "Kampanya dışı kazanılan MaxiPuanlar, kazanıldıkları yılı izleyen iki yılın sonuna kadar kullanılmalıdır.", "Kampanyayla kazanılan MaxiPuanların ayrı bir süresi olabilir."]
    },
    sayfa: "maxipuan-kac-tl.html"
  },
  {
    id: "worldpuan",
    ad: "Worldpuan",
    birim: "Worldpuan",
    banka: "Yapı Kredi ve World ortağı bankalar",
    deger: 0.005,
    dogrulama: "resmi",
    kaynakAd: "Worldcard Worldpuan Harcama Rehberi",
    kaynak: "https://www.worldcard.com.tr/world-dunyasi/worldpuan/worldpuan-harcama-rehberi",
    kullanim: {
      nerede: "World üye işyerlerinde para yerine geçer. Kasada Worldpuan ile ödemek istediğini söylersin; Worldcard'ın POS'tan geçirilir, puan yetmezse kalan tutar kartından ödenir.",
      bul: "Worldcard'a göre Worldpuan kullanabileceğin üye işyerlerine World Mobil uygulamasındaki harita ikonundan ulaşabilirsin.",
      kisit: ["Her 2 Worldpuan üye işyerlerinde 1 kuruş değerindedir (200 Worldpuan = 1 TL).", "Bir gün kazanılan puanlar ertesi günden itibaren kullanılabilir.", "Süreli kampanya puanları son kullanma tarihinde geri alınır."]
    },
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
    kullanim: {
      nerede: "Halkbank'ın tanımına göre ParafPara, Paraf kart sahiplerinin Paraf üye işyerlerinde kullanması için verilen ödüldür.",
      bul: "Halkbank'ın sayfalarında herkese açık bir Paraf üye işyeri listesi bulamadık. Kullanım yerlerini Paraf / Halkbank mobil uygulamasından, kampanya metinlerinden veya ödeme sırasında kasada kontrol et.",
      kisit: ["1 ParafPara 1 TL değerindedir.", "Kampanya ParafParaları kampanya metnindeki tarihe kadar kullanılmalıdır."]
    },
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
    kullanim: {
      nerede: "Akbank'a göre chip-paralarını kredi kartınla Axess üye iş yerlerinden yapacağın alışverişlerde kullanabilir, Türkiye'nin her yerindeki Axess üye mağazalarında anında alışveriş yapabilirsin.",
      bul: "Akbank, kampanyalar ve güncel bilgiler için Juzdan uygulamasını ve axess.com.tr'yi gösteriyor. Bir mağazanın Axess üye işyeri olup olmadığını ödeme öncesinde kasada da sorabilirsin.",
      kisit: ["1 chip-para 1 TL değerindedir.", "Kazanılan chip-paralar süre sınırı olmadan biriktirilebilir.", "Kampanya chip-paralarında kampanya metnindeki kısıtlar geçerlidir."]
    },
    sayfa: "chip-para-kac-tl.html"
  },
  {
    id: "bankkartlira",
    ad: "Bankkart Lira",
    birim: "Bankkart Lira",
    banka: "Ziraat Bankası Bankkart",
    deger: 1,
    dogrulama: "resmi",
    kaynakAd: "Ziraat Bankası Kart Özellikleri SSS",
    kaynak: "https://www.ziraatbank.com.tr/tr/sss/kart-ve-uye-isyeri/kart-ozellikleri",
    kullanim: {
      nerede: "Ziraat'e göre Bankkart Liralar anlaşmalı üye işyerlerinden yapılan alışverişlerde harcanabilir. Bazı anlaşmalı üye işyerlerinde Bankkart Liralar katlı (artırılmış değerle) kullanılabilir; azami tutar işyerine göre değişir.",
      bul: "Ziraat; katlı kullanım ve güncel bilgiler için Bankkart Mobil, İnternet Şube, 0850 258 00 00 numaralı Müşteri İletişim Merkezi ve şubeleri gösteriyor. Silinme tarihi belirlenen Bankkart Liraları ATM ve İnternet Şube'deki Bankkart Lira sorgulama menülerinden öğrenebilirsin.",
      kisit: ["1 Bankkart Lira = 1 TL'dir.", "Bankkart Liralar nakde çevrilemez ve kredi kartı borcundan düşülemez.", "Birden fazla Ziraat kartın varsa Bankkart Kumbara ile Bankkart Liralar aynı havuzda toplanabilir."]
    },
    silinme: "Ziraat'e göre kampanyalar dışında kazanılan Bankkart Liralar yıl içinde kullanılmazsa ertesi yıla aktarılır. Kampanyalarla kazanılan Bankkart Liralar için son kullanma tarihi belirlenebilir ve kampanya duyurusunda yazar; süresi dolanlar geri alınır. Bankkart Liralar nakde çevrilemez ve kredi kartı borcundan düşülemez.",
    sayfa: "bankkart-lira-kac-tl.html"
  }
];
