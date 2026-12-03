/*
 * PuanPusula hesaplama araçları
 * Her araç: dosya, kategori, baslik (title), h1, kisa (kart metni), aciklama (meta), lead, bloklar, faq
 * hesap(g) fonksiyonları tarayıcıda çalışır: g.n(id) sayı, g.s(id) metin, g.d(id) tarih, g.bos(id)
 * Dönüş: [[etiket, değer, altMetin], ...] ya da null
 */
const sec = (o) => o.map((x) => [x, x]);

/*
 * DİKKAT: Aşağıdaki üç aracın içindeki 2026 değerleri her yıl/dönem güncellenmeli:
 *  - Maaş: asgari ücret brüt 33.030 TL, vergi dilimleri 190.000 / 400.000 / 1.500.000 / 5.300.000 (2026)
 *  - Kıdem: tavan 73.729,87 TL (1 Temmuz – 31 Aralık 2026)
 *  - Kira: %31,13 (Aralık 2026 için 12 aylık TÜFE ortalaması) — her ayın 3'ünde TÜİK açıklar
 */
module.exports = [
  {
    dosya: "maas-hesaplama.html", kategori: "Çalışma ve ev",
    baslik: "Brütten Nete Maaş Hesaplama 2026 – Asgari Ücret İstisnalı | PuanPusula",
    h1: "Brütten nete maaş hesaplama (2026)", kisa: "Brüt maaşın aylara göre net karşılığı, 2026 vergi dilimleriyle.",
    aciklama: "2026 gelir vergisi dilimleri ve asgari ücret istisnasıyla brüt maaşından net maaşını ay ay hesapla. Netten brüte hesaplama da var.",
    lead: "2026 değerleriyle: SGK %14, işsizlik %1, damga vergisi %0,759, asgari ücret istisnası dahil. Yıl içinde vergi dilimi yükseldikçe net maaş düşebilir.",
    bloklar: [
      { baslik: "Brütten nete", alanlar: [{ id: "b", label: "Aylık brüt maaş (TL)", ph: "örn. 60.000" }],
        hesap: function (g) {
          var B = g.n("b"); if (!B) return null;
          function vergi(m) { var d = [[190000, .15], [400000, .20], [1500000, .27], [5300000, .35], [Infinity, .40]], v = 0, alt = 0;
            for (var i = 0; i < d.length; i++) { if (m > alt) { v += (Math.min(m, d[i][0]) - alt) * d[i][1]; } alt = d[i][0]; } return v; }
          var ASG = 33030, am = ASG * 0.85, K = 0, top = 0, ilk = 0, son = 0;
          for (var ay = 1; ay <= 12; ay++) {
            var mat = B * 0.85, gv = vergi(K + mat) - vergi(K), ist = vergi(am * ay) - vergi(am * (ay - 1));
            var dv = Math.max(0, B * 0.00759 - ASG * 0.00759), net = mat - Math.max(0, gv - ist) - dv;
            K += mat; top += net; if (ay === 1) ilk = net; if (ay === 12) son = net;
          }
          return [["Ocak net", PP.tl(ilk)], ["Aralık net", PP.tl(son), ilk - son > 1 ? "Vergi dilimi yükseldiği için" : "Yıl boyunca aynı"], ["Yıllık toplam net", PP.tl(top)], ["Aylık ortalama net", PP.tl(top / 12)]];
        } },
      { baslik: "Netten brüte (Ocak ayı)", alanlar: [{ id: "n", label: "İstediğin aylık net maaş (TL)", ph: "örn. 45.000" }],
        hesap: function (g) {
          var N = g.n("n"); if (!N || N < 28075.5) return N ? [["Uyarı", "Asgari ücretin altında", "2026 asgari net: 28.075,50 TL"]] : null;
          function vergi(m) { var d = [[190000, .15], [400000, .20], [1500000, .27], [5300000, .35], [Infinity, .40]], v = 0, alt = 0;
            for (var i = 0; i < d.length; i++) { if (m > alt) { v += (Math.min(m, d[i][0]) - alt) * d[i][1]; } alt = d[i][0]; } return v; }
          var ASG = 33030, am = ASG * 0.85;
          function net1(B) { var mat = B * 0.85; return mat - Math.max(0, vergi(mat) - vergi(am)) - Math.max(0, (B - ASG) * 0.00759); }
          var lo = N, hi = N * 2; for (var i = 0; i < 60; i++) { var mid = (lo + hi) / 2; if (net1(mid) < N) lo = mid; else hi = mid; }
          return [["Gereken brüt", PP.tl(hi)], ["Kontrol (net)", PP.tl(net1(hi))]];
        } },
    ],
    faq: [["2026'da asgari ücret ne kadar?", "2026 asgari ücreti brüt 33.030 TL, net 28.075,50 TL'dir. Asgari ücrete karşılık gelen kısım gelir vergisi ve damga vergisinden istisnadır."],
      ["Net maaş neden yıl içinde düşüyor?", "Gelir vergisi yıl başından itibaren birikimli matraha uygulanır. Birikim 190.000 TL'yi geçince oran %15'ten %20'ye, 400.000 TL'yi geçince %27'ye çıkar; bu yüzden aynı brütte net maaş azalabilir."],
      ["Hesaplamada neler dahil değil?", "SGK prim tavanı, engellilik indirimi, özel sigorta ve bireysel emeklilik kesintileri dahil değildir. Kesin tutar için bordronuza bakın."]],
  },
  {
    dosya: "kidem-tazminati-hesaplama.html", kategori: "Çalışma ve ev",
    baslik: "Kıdem Tazminatı Hesaplama 2026 – Güncel Tavan 73.729,87 TL | PuanPusula",
    h1: "Kıdem tazminatı hesaplama (2026)", kisa: "Çalışma süresi ve brüt maaşa göre kıdem tazminatı.",
    aciklama: "İşe giriş ve çıkış tarihine, son brüt maaşına göre kıdem tazminatını 2026 tavanı (73.729,87 TL) ve damga vergisi kesintisiyle hesapla.",
    lead: "Kıdem tazminatına hak kazanıp kazanmadığın işten ayrılma şekline bağlıdır (en az 1 yıl çalışma gibi şartlar). Bu araç sadece tutarı hesaplar.",
    bloklar: [
      { alanlar: [{ id: "a", label: "İşe giriş tarihi", tip: "date" }, { id: "c", label: "İşten çıkış tarihi", tip: "date", bugun: true },
        { id: "m", label: "Son aylık brüt ücret (TL)", ph: "örn. 60.000" }],
        hesap: function (g) {
          var a = g.d("a"), c = g.d("c"), m = g.n("m"); if (!a || !c || !m || c <= a) return null;
          var TAVAN = 73729.87, gun = Math.round((c - a) / 864e5), esas = Math.min(m, TAVAN), brut = esas * gun / 365, dv = brut * 0.00759;
          var y = Math.floor(gun / 365), not = [];
          if (gun < 365) not.push("1 yıldan kısa çalışmada genellikle kıdem tazminatı hakkı doğmaz");
          if (c < new Date(2026, 6, 1) || c > new Date(2026, 11, 31)) not.push("Tavan 1 Temmuz – 31 Aralık 2026 çıkışları için geçerlidir");
          return [["Net kıdem tazminatı", PP.tl(brut - dv), not.join(". ")], ["Brüt tutar", PP.tl(brut)], ["Damga vergisi", PP.tl(dv)],
            ["Hesaba esas ücret", PP.tl(esas), m > TAVAN ? "Tavan uygulandı" : y + " yıl " + (gun - y * 365) + " gün çalışma"]];
        } },
    ],
    faq: [["Kıdem tazminatı nasıl hesaplanır?", "Her tam çalışma yılı için 30 günlük brüt ücret ödenir; artan süre için orantılı hesaplanır. Ücret, kıdem tazminatı tavanını aşamaz. Tutardan yalnızca damga vergisi (%0,759) kesilir."],
      ["2026 kıdem tazminatı tavanı ne kadar?", "1 Temmuz – 31 Aralık 2026 dönemi için 73.729,87 TL'dir."],
      ["Hangi ücret esas alınır?", "Son brüt ücrete düzenli verilen yemek, yol gibi yardımlar eklenerek bulunan ücret esas alınır. Bu yardımları brüt ücrete ekleyerek girebilirsin."]],
  },
  {
    dosya: "kira-artis-hesaplama.html", kategori: "Çalışma ve ev",
    baslik: "Kira Artış Oranı Hesaplama – Aralık 2026: %31,13 | PuanPusula",
    h1: "Kira artışı hesaplama", kisa: "Yasal üst sınırla yeni kira tutarı.",
    aciklama: "Aralık 2026 kira artış oranı %31,13 (12 aylık TÜFE ortalaması). Mevcut kiranla yeni kira tutarını ve artış farkını hesapla.",
    lead: "Konut kiralarında artış, kira yılının başladığı ay için TÜİK'in açıkladığı 12 aylık TÜFE ortalamasını aşamaz. Aralık 2026 için bu oran %31,13'tür. Farklı bir ay için oranı değiştirebilirsin.",
    bloklar: [
      { alanlar: [{ id: "k", label: "Mevcut aylık kira (TL)", ph: "örn. 20.000" }, { id: "o", label: "Artış oranı (%)", ph: "31,13" }],
        hesap: function (g) { var k = g.n("k"), o = g.bos("o") ? 31.13 : g.n("o"); if (!k) return null; var z = k * o / 100;
          return [["Yeni kira (en fazla)", PP.tl(k + z), "%" + PP.say(o) + " ile"], ["Aylık artış", PP.tl(z)], ["Yıllık fark", PP.tl(z * 12)]]; } },
    ],
    faq: [["Aralık 2026 kira artış oranı nedir?", "TÜİK'in 3 Aralık 2026'da açıkladığı verilere göre 12 aylık TÜFE ortalaması %31,13'tür. Kira yılı Aralık'ta yenilenen konutlarda artış bu oranı aşamaz."],
      ["Taraflar daha düşük artışta anlaşabilir mi?", "Evet. Yasal oran bir üst sınırdır; ev sahibi ve kiracı daha düşük bir artış üzerinde anlaşabilir."]],
  },
  {
    dosya: "yuzde-hesaplama.html", kategori: "Matematik",
    baslik: "Yüzde Hesaplama – Yüzde Kaç, Yüzde Değişim | PuanPusula",
    h1: "Yüzde hesaplama", kisa: "Bir sayının yüzdesi, yüzde kaçı ve yüzde değişim.",
    aciklama: "Bir sayının yüzde kaçı, A sayısı B'nin yüzde kaçı ve yüzde artış/azalış oranını anında hesapla.",
    lead: "Üç yaygın yüzde hesabı tek sayfada. Yazdıkça sonuç çıkar.",
    bloklar: [
      { baslik: "Bir sayının yüzdesi", alanlar: [{ id: "a", label: "Sayı", ph: "örn. 2.500" }, { id: "b", label: "Yüzde (%)", ph: "örn. 18" }],
        hesap: function (g) { if (g.bos("a") || g.bos("b")) return null; return [[g.s("a") + " sayısının %" + g.s("b") + "'i", PP.say(g.n("a") * g.n("b") / 100)]]; } },
      { baslik: "A sayısı, B sayısının yüzde kaçı?", alanlar: [{ id: "a", label: "A", ph: "örn. 45" }, { id: "b", label: "B", ph: "örn. 180" }],
        hesap: function (g) { if (g.bos("a") || !g.n("b")) return null; return [["Sonuç", "%" + PP.say(g.n("a") / g.n("b") * 100)]]; } },
      { baslik: "Yüzde değişim (artış / azalış)", alanlar: [{ id: "a", label: "Eski değer", ph: "örn. 800" }, { id: "b", label: "Yeni değer", ph: "örn. 1.000" }],
        hesap: function (g) { if (!g.n("a") || g.bos("b")) return null; var p = (g.n("b") - g.n("a")) / g.n("a") * 100;
          return [[p >= 0 ? "Artış" : "Azalış", "%" + PP.say(Math.abs(p))], ["Fark", PP.say(g.n("b") - g.n("a"))]]; } },
    ],
    faq: [["Bir sayının yüzdesi nasıl hesaplanır?", "Sayı yüzde oranıyla çarpılıp 100'e bölünür. Örneğin 2.500'ün %18'i: 2.500 × 18 ÷ 100 = 450."],
      ["Yüzde değişim nasıl hesaplanır?", "(Yeni değer − Eski değer) ÷ Eski değer × 100. 800'den 1.000'e çıkış %25 artıştır."]],
  },
  {
    dosya: "kdv-hesaplama.html", kategori: "Alışveriş ve iş",
    baslik: "KDV Hesaplama 2026 – KDV Dahil ve Hariç Fiyat | PuanPusula",
    h1: "KDV hesaplama", kisa: "KDV dahil ↔ hariç fiyat, %1, %10, %20.",
    aciklama: "KDV dahil fiyattan KDV hariç tutarı, KDV hariç fiyattan KDV dahil tutarı hesapla. %1, %10 ve %20 KDV oranları.",
    lead: "Tutarı ve KDV oranını seç; KDV tutarını, dahil ve hariç fiyatı gör.",
    bloklar: [
      { alanlar: [{ id: "t", label: "Tutar (TL)", ph: "örn. 1.200" },
        { id: "o", label: "KDV oranı", tip: "select", deger: "20", opts: [["20", "%20"], ["10", "%10"], ["1", "%1"]] },
        { id: "m", label: "Girdiğim tutar", tip: "select", deger: "haric", opts: [["haric", "KDV hariç"], ["dahil", "KDV dahil"]] }],
        hesap: function (g) { if (g.bos("t")) return null; var t = g.n("t"), o = g.n("o") / 100, har, kdv;
          if (g.s("m") === "haric") { har = t; kdv = t * o; } else { har = t / (1 + o); kdv = t - har; }
          return [["KDV dahil", PP.tl(har + kdv)], ["KDV hariç", PP.tl(har)], ["KDV tutarı", PP.tl(kdv)]]; } },
    ],
    faq: [["KDV dahil fiyattan KDV nasıl çıkarılır?", "KDV dahil tutar (1 + KDV oranı)'na bölünür. %20 KDV için 1.200 ÷ 1,20 = 1.000 TL KDV hariç; KDV 200 TL'dir."],
      ["Türkiye'de KDV oranları nedir?", "Genel oran %20'dir; bazı mal ve hizmetlerde %10 ve %1 indirimli oranlar uygulanır. Ürününüzün oranını faturadan ya da Gelir İdaresi'nden kontrol edin."]],
  },
  {
    dosya: "indirim-hesaplama.html", kategori: "Alışveriş ve iş",
    baslik: "İndirim Hesaplama – İndirimli Fiyat ve İndirim Oranı | PuanPusula",
    h1: "İndirim hesaplama", kisa: "İndirimli fiyat ve gerçek indirim oranı.",
    aciklama: "Fiyat ve indirim yüzdesinden indirimli fiyatı, eski ve yeni fiyattan gerçek indirim oranını hesapla.",
    lead: "“%30 indirim” ne kadar eder, ya da etiketteki indirim gerçekte yüzde kaç?",
    bloklar: [
      { baslik: "İndirimli fiyat", alanlar: [{ id: "f", label: "Fiyat (TL)", ph: "örn. 1.499" }, { id: "p", label: "İndirim (%)", ph: "örn. 30" }],
        hesap: function (g) { if (g.bos("f") || g.bos("p")) return null; var i = g.n("f") * g.n("p") / 100;
          return [["İndirimli fiyat", PP.tl(g.n("f") - i)], ["Kazancın", PP.tl(i)]]; } },
      { baslik: "Gerçek indirim oranı", alanlar: [{ id: "e", label: "Eski fiyat (TL)", ph: "örn. 2.000" }, { id: "y", label: "Yeni fiyat (TL)", ph: "örn. 1.499" }],
        hesap: function (g) { if (!g.n("e") || g.bos("y")) return null;
          return [["İndirim oranı", "%" + PP.say((g.n("e") - g.n("y")) / g.n("e") * 100, 1)], ["İndirim tutarı", PP.tl(g.n("e") - g.n("y"))]]; } },
    ],
    faq: [["İndirimli fiyat nasıl hesaplanır?", "Fiyat × (1 − indirim oranı). 1.499 TL'ye %30 indirim: 1.499 × 0,70 = 1.049,30 TL."]],
  },
  {
    dosya: "zam-hesaplama.html", kategori: "Para",
    baslik: "Zam Hesaplama – Maaş Zammı ve Zam Oranı | PuanPusula",
    h1: "Zam hesaplama", kisa: "Zamlı maaş ve zam oranı.",
    aciklama: "Maaşına ya da fiyata yapılan zammı hesapla: zamlı tutar, zam farkı ve iki tutar arasındaki zam oranı.",
    lead: "Zamlı tutarı ya da aldığın zammın yüzde kaç olduğunu hesapla.",
    bloklar: [
      { baslik: "Zamlı tutar", alanlar: [{ id: "t", label: "Mevcut tutar (TL)", ph: "örn. 30.000" }, { id: "p", label: "Zam oranı (%)", ph: "örn. 25" }],
        hesap: function (g) { if (g.bos("t") || g.bos("p")) return null; var z = g.n("t") * g.n("p") / 100;
          return [["Yeni tutar", PP.tl(g.n("t") + z)], ["Zam farkı", PP.tl(z)]]; } },
      { baslik: "Aldığım zam yüzde kaç?", alanlar: [{ id: "e", label: "Eski tutar (TL)", ph: "örn. 30.000" }, { id: "y", label: "Yeni tutar (TL)", ph: "örn. 37.500" }],
        hesap: function (g) { if (!g.n("e") || g.bos("y")) return null;
          return [["Zam oranı", "%" + PP.say((g.n("y") - g.n("e")) / g.n("e") * 100, 1)], ["Fark", PP.tl(g.n("y") - g.n("e"))]]; } },
    ],
    faq: [["Zam oranı nasıl hesaplanır?", "(Yeni tutar − Eski tutar) ÷ Eski tutar × 100."]],
  },
  {
    dosya: "kar-marji-hesaplama.html", kategori: "Alışveriş ve iş",
    baslik: "Kâr Marjı ve Kâr Oranı Hesaplama | PuanPusula",
    h1: "Kâr marjı hesaplama", kisa: "Alış-satış fiyatından kâr, kâr oranı ve marj.",
    aciklama: "Alış ve satış fiyatından kârı, maliyete göre kâr oranını ve satışa göre kâr marjını hesapla. İstenen marj için satış fiyatını bul.",
    lead: "Kâr oranı ile kâr marjı farklıdır; ikisini birden gör.",
    bloklar: [
      { baslik: "Kâr ve marj", alanlar: [{ id: "a", label: "Alış / maliyet (TL)", ph: "örn. 400" }, { id: "s", label: "Satış fiyatı (TL)", ph: "örn. 600" }],
        hesap: function (g) { if (!g.n("a") || !g.n("s")) return null; var k = g.n("s") - g.n("a");
          return [["Kâr", PP.tl(k)], ["Kâr oranı (maliyete göre)", "%" + PP.say(k / g.n("a") * 100, 1)], ["Kâr marjı (satışa göre)", "%" + PP.say(k / g.n("s") * 100, 1)]]; } },
      { baslik: "İstediğim marj için satış fiyatı", alanlar: [{ id: "a", label: "Maliyet (TL)", ph: "örn. 400" }, { id: "m", label: "Hedef kâr marjı (%)", ph: "örn. 30" }],
        hesap: function (g) { if (!g.n("a") || g.bos("m") || g.n("m") >= 100) return null; var s = g.n("a") / (1 - g.n("m") / 100);
          return [["Satış fiyatı", PP.tl(s)], ["Kâr", PP.tl(s - g.n("a"))]]; } },
    ],
    faq: [["Kâr oranı ile kâr marjı arasındaki fark nedir?", "Kâr oranı kârın maliyete, kâr marjı ise kârın satış fiyatına oranıdır. 400'e alıp 600'e satınca kâr oranı %50, kâr marjı %33,3'tür."]],
  },
  {
    dosya: "birim-fiyat-karsilastirma.html", kategori: "Alışveriş ve iş",
    baslik: "Birim Fiyat Karşılaştırma – Hangi Paket Daha Ucuz? | PuanPusula",
    h1: "Hangi paket daha ucuz?", kisa: "Farklı gramaj ve fiyatları birim fiyatla karşılaştır.",
    aciklama: "Marketteki farklı boyuttaki ürünlerin kilo, litre ya da adet başına fiyatını karşılaştır, hangisinin daha ucuz olduğunu gör.",
    lead: "Büyük paket her zaman ucuz değildir. İki ürünün fiyatını ve miktarını yaz.",
    bloklar: [
      { alanlar: [{ id: "f1", label: "1. ürün fiyatı (TL)", ph: "örn. 89,90" }, { id: "m1", label: "1. ürün miktarı (g, ml ya da adet)", ph: "örn. 500" },
        { id: "f2", label: "2. ürün fiyatı (TL)", ph: "örn. 159,90" }, { id: "m2", label: "2. ürün miktarı", ph: "örn. 1000" }],
        hesap: function (g) { if (!g.n("f1") || !g.n("m1") || !g.n("f2") || !g.n("m2")) return null;
          var b1 = g.n("f1") / g.n("m1") * 1000, b2 = g.n("f2") / g.n("m2") * 1000, uc = b1 <= b2 ? 1 : 2, fark = Math.abs(b1 - b2) / Math.max(b1, b2) * 100;
          return [[uc + ". ürün daha ucuz", "%" + PP.say(fark, 1) + " daha avantajlı"], ["1. ürün (1.000 birim)", PP.tl(b1)], ["2. ürün (1.000 birim)", PP.tl(b2)]]; } },
    ],
    faq: [["Birim fiyat nasıl hesaplanır?", "Fiyat miktara bölünür. Karşılaştırmayı kolaylaştırmak için sonuç 1.000 birime (1 kg, 1 litre ya da 1.000 adet) göre gösterilir."]],
  },
  {
    dosya: "kredi-hesaplama.html", kategori: "Para",
    baslik: "Kredi Hesaplama – Aylık Taksit ve Toplam Geri Ödeme | PuanPusula",
    h1: "Kredi taksit hesaplama", kisa: "Aylık taksit, toplam ödeme ve toplam faiz.",
    aciklama: "Kredi tutarı, aylık faiz oranı ve vadeye göre aylık taksiti, toplam geri ödemeyi ve toplam faizi hesapla.",
    lead: "Bankanın verdiği aylık faiz oranını yaz. Vergiler ve masraflar dahil efektif oranı bilmiyorsan bankana sor.",
    bloklar: [
      { alanlar: [{ id: "p", label: "Kredi tutarı (TL)", ph: "örn. 100.000" }, { id: "r", label: "Aylık faiz (%)", ph: "örn. 3,49" }, { id: "n", label: "Vade (ay)", ph: "örn. 12" }],
        hesap: function (g) { var P = g.n("p"), r = g.n("r") / 100, n = Math.round(g.n("n")); if (!P || !n || g.bos("r")) return null;
          var t = r === 0 ? P / n : P * r / (1 - Math.pow(1 + r, -n));
          return [["Aylık taksit", PP.tl(t)], ["Toplam geri ödeme", PP.tl(t * n)], ["Toplam faiz", PP.tl(t * n - P)]]; } },
    ],
    faq: [["Kredi taksiti nasıl hesaplanır?", "Eşit taksitli kredilerde taksit = Tutar × r ÷ (1 − (1 + r)^−n) formülüyle bulunur; r aylık faiz oranı, n vadedir."],
      ["Bu hesaplama vergileri içeriyor mu?", "Hayır. Girdiğin faiz oranı üzerinden hesaplar. İhtiyaç kredilerinde faize eklenen vergiler ve dosya masrafı için bankanın açıkladığı yıllık maliyet oranına bak."]],
  },
  {
    dosya: "faiz-hesaplama.html", kategori: "Para",
    baslik: "Bileşik Faiz Hesaplama – Paranın Gelecekteki Değeri | PuanPusula",
    h1: "Bileşik faiz hesaplama", kisa: "Birikimin yıllar içinde ne kadar olur?",
    aciklama: "Anapara, yıllık faiz oranı ve süreye göre bileşik faizle birikimin gelecekteki değerini hesapla.",
    lead: "Faizin faizi zamanla büyür. Brüt hesaplar; vergi ve kesintiler dahil değildir.",
    bloklar: [
      { alanlar: [{ id: "p", label: "Anapara (TL)", ph: "örn. 50.000" }, { id: "r", label: "Yıllık faiz (%)", ph: "örn. 40" }, { id: "y", label: "Süre (yıl)", ph: "örn. 3" },
        { id: "k", label: "Faiz eklenme sıklığı", tip: "select", deger: "12", opts: [["12", "Aylık"], ["4", "3 ayda bir"], ["1", "Yıllık"]] }],
        hesap: function (g) { var P = g.n("p"), r = g.n("r") / 100, y = g.n("y"), k = g.n("k"); if (!P || !y || g.bos("r")) return null;
          var s = P * Math.pow(1 + r / k, k * y);
          return [["Son tutar", PP.tl(s)], ["Toplam faiz", PP.tl(s - P)], ["Basit faizle olsaydı", PP.tl(P * (1 + r * y))]]; } },
    ],
    faq: [["Bileşik faiz nedir?", "Kazanılan faizin anaparaya eklenip sonraki dönemde onun da faiz kazanmasıdır. Formül: Anapara × (1 + r/k)^(k×yıl)."]],
  },
  {
    dosya: "yas-hesaplama.html", kategori: "Tarih ve zaman",
    baslik: "Yaş Hesaplama – Kaç Yaşındayım, Kaç Gün Yaşadım? | PuanPusula",
    h1: "Yaş hesaplama", kisa: "Yıl, ay, gün olarak yaşın ve doğum gününe kalan gün.",
    aciklama: "Doğum tarihinden tam yaşını yıl, ay ve gün olarak, yaşadığın toplam gün sayısını ve bir sonraki doğum gününe kalan günü hesapla.",
    lead: "Doğum tarihini seç.",
    bloklar: [
      { alanlar: [{ id: "d", label: "Doğum tarihi", tip: "date" }, { id: "b", label: "Hesaplanacak tarih", tip: "date", bugun: true }],
        hesap: function (g) { var d = g.d("d"), b = g.d("b"); if (!d || !b || b < d) return null;
          var y = b.getFullYear() - d.getFullYear(), m = b.getMonth() - d.getMonth(), gun = b.getDate() - d.getDate();
          if (gun < 0) { m--; gun += new Date(b.getFullYear(), b.getMonth(), 0).getDate(); } if (m < 0) { y--; m += 12; }
          var top = Math.round((b - d) / 864e5), sonraki = new Date(b.getFullYear(), d.getMonth(), d.getDate()); if (sonraki < b) sonraki.setFullYear(b.getFullYear() + 1);
          var kalan = Math.round((sonraki - b) / 864e5);
          return [["Yaşın", y + " yıl " + m + " ay " + gun + " gün"], ["Yaşadığın gün", PP.say(top, 0)], ["Doğum gününe", kalan === 0 ? "Bugün! 🎉" : kalan + " gün"]]; } },
    ],
    faq: [["Yaş nasıl hesaplanır?", "Doğum tarihinden bugüne kadar geçen tam yıl, ay ve gün sayılır. Ay farkı eksi çıkarsa bir yıl, gün farkı eksi çıkarsa bir ay geriye alınır."]],
  },
  {
    dosya: "gun-hesaplama.html", kategori: "Tarih ve zaman",
    baslik: "Gün Hesaplama – İki Tarih Arası Kaç Gün? | PuanPusula",
    h1: "İki tarih arası gün hesaplama", kisa: "İki tarih arası gün, hafta ve iş günü.",
    aciklama: "İki tarih arasında kaç gün, kaç hafta ve kaç iş günü (hafta içi) olduğunu hesapla.",
    lead: "Başlangıç ve bitiş tarihini seç. İş günü hesabı resmi tatilleri içermez.",
    bloklar: [
      { alanlar: [{ id: "a", label: "Başlangıç", tip: "date", bugun: true }, { id: "b", label: "Bitiş", tip: "date" }],
        hesap: function (g) { var a = g.d("a"), b = g.d("b"); if (!a || !b) return null; if (b < a) { var t = a; a = b; b = t; }
          var gun = Math.round((b - a) / 864e5), is = 0; for (var x = new Date(a); x < b; x.setDate(x.getDate() + 1)) { var w = x.getDay(); if (w !== 0 && w !== 6) is++; }
          return [["Gün farkı", PP.say(gun, 0) + " gün"], ["Hafta", PP.say(gun / 7, 1)], ["İş günü (hafta içi)", PP.say(is, 0)]]; } },
    ],
    faq: [["İki tarih arası gün sayısı nasıl hesaplanır?", "Bitiş tarihinden başlangıç tarihi çıkarılır. Başlangıç günü sayılmaz, bitiş günü sayılır."]],
  },
  {
    dosya: "tarih-hesaplama.html", kategori: "Tarih ve zaman",
    baslik: "Tarih Hesaplama – Bugünden X Gün Sonra Hangi Gün? | PuanPusula",
    h1: "Tarihe gün ekle / çıkar", kisa: "Bir tarihten X gün sonrası ya da öncesi.",
    aciklama: "Bir tarihe gün ekleyerek ya da çıkararak hangi tarihe ve haftanın hangi gününe denk geldiğini hesapla.",
    lead: "Geriye gitmek için gün sayısının başına eksi (−) koy.",
    bloklar: [
      { alanlar: [{ id: "t", label: "Tarih", tip: "date", bugun: true }, { id: "g", label: "Eklenecek gün", ph: "örn. 90 ya da -30" }],
        hesap: function (g) { var t = g.d("t"), s = g.s("g").trim(); if (!t || !s) return null; var n = parseInt(s.replace(/[^\d-]/g, ""), 10); if (isNaN(n)) return null;
          t.setDate(t.getDate() + n); return [["Sonuç", PP.tarihYaz(t)]]; } },
    ],
    faq: [["Bugünden 90 gün sonra hangi gün?", "Bugünün tarihine 90 gün eklenerek bulunur. Hesaplayıcı ayların farklı gün sayılarını ve artık yılları otomatik hesaba katar."]],
  },
  {
    dosya: "ortalama-hesaplama.html", kategori: "Matematik",
    baslik: "Ortalama Hesaplama – Aritmetik Ortalama ve Medyan | PuanPusula",
    h1: "Ortalama hesaplama", kisa: "Sayıların ortalaması, medyanı, en küçüğü ve en büyüğü.",
    aciklama: "Bir sayı listesinin aritmetik ortalamasını, toplamını, medyanını, en küçük ve en büyük değerini hesapla.",
    lead: "Sayıları boşlukla ya da alt alta yaz. Ondalık için virgül kullan (örn. 72,5).",
    bloklar: [
      { alanlar: [{ id: "x", label: "Sayılar", tip: "metin", ph: "örn. 85 72,5 90 64" }],
        hesap: function (g) { var a = g.s("x").split(/[\s;]+/).filter(Boolean).map(PP.oku); if (a.length < 1) return null;
          var t = a.reduce(function (s, v) { return s + v; }, 0), s = a.slice().sort(function (p, q) { return p - q; }), m = s.length % 2 ? s[(s.length - 1) / 2] : (s[s.length / 2 - 1] + s[s.length / 2]) / 2;
          return [["Ortalama", PP.say(t / a.length)], ["Toplam / adet", PP.say(t) + " / " + a.length], ["Medyan", PP.say(m)], ["En küçük – en büyük", PP.say(s[0]) + " – " + PP.say(s[s.length - 1])]]; } },
    ],
    faq: [["Aritmetik ortalama nasıl hesaplanır?", "Sayıların toplamı sayı adedine bölünür. Medyan ise sıralanmış listenin ortasındaki değerdir."]],
  },
  {
    dosya: "oran-oranti-hesaplama.html", kategori: "Matematik",
    baslik: "Oran Orantı Hesaplama – Doğru ve Ters Orantı | PuanPusula",
    h1: "Oran orantı hesaplama", kisa: "Doğru ve ters orantıda bilinmeyeni bul.",
    aciklama: "A, B'ye karşılık geliyorsa C neye karşılık gelir? Doğru ve ters orantı ile bilinmeyeni hesapla.",
    lead: "Örnek: 3 kg 450 TL ise 5 kg kaç TL? (doğru orantı)",
    bloklar: [
      { alanlar: [{ id: "a", label: "A", ph: "örn. 3" }, { id: "b", label: "A'ya karşılık gelen B", ph: "örn. 450" }, { id: "c", label: "C", ph: "örn. 5" },
        { id: "t", label: "Orantı türü", tip: "select", deger: "dogru", opts: [["dogru", "Doğru orantı"], ["ters", "Ters orantı"]] }],
        hesap: function (g) { if (!g.n("a") || g.bos("b") || !g.n("c")) return null;
          var x = g.s("t") === "dogru" ? g.n("b") * g.n("c") / g.n("a") : g.n("a") * g.n("b") / g.n("c");
          return [["C'ye karşılık gelen", PP.say(x, 4)]]; } },
    ],
    faq: [["Doğru ve ters orantı farkı nedir?", "Doğru orantıda biri artarken diğeri de artar (miktar–fiyat). Ters orantıda biri artarken diğeri azalır (işçi sayısı–iş süresi)."]],
  },
  {
    dosya: "vucut-kitle-indeksi-hesaplama.html", kategori: "Sağlık",
    baslik: "Vücut Kitle İndeksi (BMI) Hesaplama | PuanPusula",
    h1: "Vücut kitle indeksi (BMI) hesaplama", kisa: "Boy ve kiloya göre BMI ve kategori.",
    aciklama: "Boy ve kilona göre vücut kitle indeksini (BMI) ve Dünya Sağlık Örgütü sınıflandırmasındaki kategorini hesapla.",
    lead: "Bu hesaplama bilgilendirme amaçlıdır, tıbbi değerlendirme yerine geçmez.",
    bloklar: [
      { alanlar: [{ id: "k", label: "Kilo (kg)", ph: "örn. 72" }, { id: "b", label: "Boy (cm)", ph: "örn. 175" }],
        hesap: function (g) { var k = g.n("k"), b = g.n("b") / 100; if (!k || !b) return null; var x = k / (b * b);
          var kat = x < 18.5 ? "Zayıf" : x < 25 ? "Normal" : x < 30 ? "Fazla kilolu" : "Obez";
          return [["BMI", PP.say(x, 1)], ["Kategori", kat, "DSÖ sınıflandırması"], ["Normal aralık kilosu", PP.say(18.5 * b * b, 0) + " – " + PP.say(24.9 * b * b, 0) + " kg"]]; } },
    ],
    faq: [["BMI nasıl hesaplanır?", "Kilo (kg), boyun metre cinsinden karesine bölünür. 18,5–24,9 arası normal kabul edilir."]],
  },
  {
    dosya: "yakit-hesaplama.html", kategori: "Para",
    baslik: "Yakıt Hesaplama – Yol Masrafı ve Kişi Başı Maliyet | PuanPusula",
    h1: "Yakıt ve yol masrafı hesaplama", kisa: "Yolculuğun yakıt maliyeti ve kişi başı payı.",
    aciklama: "Mesafe, aracın 100 km'deki yakıt tüketimi ve yakıt fiyatına göre yolculuğun yakıt maliyetini ve kişi başı payını hesapla.",
    lead: "Gidiş-dönüş için mesafeyi iki katı yaz.",
    bloklar: [
      { alanlar: [{ id: "m", label: "Mesafe (km)", ph: "örn. 450" }, { id: "t", label: "100 km'de tüketim (litre)", ph: "örn. 6,5" },
        { id: "f", label: "Yakıt fiyatı (TL/litre)", ph: "örn. 45" }, { id: "k", label: "Kişi sayısı", ph: "örn. 3" }],
        hesap: function (g) { if (!g.n("m") || !g.n("t") || !g.n("f")) return null; var l = g.n("m") * g.n("t") / 100, c = l * g.n("f"), k = g.n("k") || 1;
          return [["Yakıt maliyeti", PP.tl(c)], ["Harcanan yakıt", PP.say(l, 1) + " litre"], ["Kişi başı", PP.tl(c / k)]]; } },
    ],
    faq: [["Yol masrafı nasıl hesaplanır?", "Mesafe × (100 km'deki tüketim ÷ 100) × litre fiyatı. 450 km, 6,5 litre ve 45 TL için yaklaşık 1.316 TL."]],
  },
];
