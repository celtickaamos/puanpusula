/*
 * PuanPusula sayfa üreticisi
 * Kullanım:  node araclar/olustur.js
 * site/assets/programlar.js verisinden tüm HTML sayfalarını ve sitemap.xml'i üretir.
 */
const fs = require("fs");
const path = require("path");

const SITE = path.join(__dirname, "..");
const ALAN = "https://puanpusula.com.tr/";
const BUGUN = new Date().toISOString().slice(0, 10);
const SURUM = Date.now().toString(36); // her üretimde değişir, önbelleği tazeler
const TARIH_TR = new Date().toLocaleDateString("tr-TR", { day: "numeric", month: "long", year: "numeric" });
const EPOSTA = "previewprojectteam@gmail.com";
const AYAR = JSON.parse(fs.readFileSync(path.join(__dirname, "ayarlar.json"), "utf8"));
const CF = (AYAR.cloudflareAnalyticsToken || "").trim();
const ANALITIK = CF
  ? `<script type="module" src="https://static.cloudflareinsights.com/beacon.min.js" data-cf-beacon='{"token": "${CF.replace(/[^a-zA-Z0-9]/g, "")}"}'></script>`
  : "";
const ANALITIK_METNI = CF
  ? "Ziyaretçi sayılarını ölçmek için Cloudflare Web Analytics kullanılır. Bu hizmet çerez kullanmaz ve tarayıcıda kalıcı bir tanımlayıcı saklamaz; sayfa adresi, yönlendiren site, tarayıcı ve ülke gibi toplu istatistikler üretir. Ayrıntılar için Cloudflare'in gizlilik politikasına bakabilirsin."
  : "";

// programlar.js tarayıcı için yazıldı; window nesnesini taklit ederek okuyoruz
const window = {};
eval(fs.readFileSync(path.join(SITE, "assets", "programlar.js"), "utf8"));
const PROG = window.PROGRAMLAR;
const KONTROL = window.PP_KONTROL;

const kac = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const tl = (x) => x.toLocaleString("tr-TR", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + " TL";
const sayi = (x) => x.toLocaleString("tr-TR", { maximumFractionDigits: 0 });
const oran = (p) => (p.deger === 1 ? `1 ${p.birim} = 1 TL` : `${sayi(1 / p.deger)} ${p.birim} = 1 TL`);

function sayfa({ dosya, baslik, aciklama, icerik, faq, noindex, script, yol }) {
  const canon = ALAN + (dosya === "index.html" ? "" : dosya);
  const yolLd = yol
    ? `<script type="application/ld+json">${JSON.stringify({
        "@context": "https://schema.org", "@type": "BreadcrumbList",
        itemListElement: yol.map(([ad, h], i) => ({ "@type": "ListItem", position: i + 1, name: ad, item: ALAN + h.replace(/^\//, "") })),
      })}</script>\n`
    : "";
  const yolHtml = yol
    ? `<nav class="yol" aria-label="Sayfa yolu">${yol.map(([ad, h], i) => (i < yol.length - 1 ? `<a href="${h}">${kac(ad)}</a><span>›</span>` : `<span aria-current="page">${kac(ad)}</span>`)).join("")}</nav>`
    : "";
  const faqLd = faq
    ? `<script type="application/ld+json">${JSON.stringify({
        "@context": "https://schema.org",
        "@type": "FAQPage",
        mainEntity: faq.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })),
      })}</script>\n`
    : "";
  const faqHtml = faq
    ? `<section class="faq"><h2>Sık sorulan sorular</h2>${faq
        .map(([q, a]) => `<details><summary>${kac(q)}</summary><p>${kac(a)}</p></details>`)
        .join("")}</section>`
    : "";
  return `<!doctype html>
<html lang="tr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${kac(baslik)}</title>
<meta name="description" content="${kac(aciklama)}">
${noindex ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${canon}">`}
<meta name="theme-color" content="#0b1b3a">
<link rel="icon" href="/assets/favicon.svg" type="image/svg+xml">
<link rel="icon" href="/assets/favicon-48.png" sizes="48x48" type="image/png">
<link rel="apple-touch-icon" href="/assets/apple-touch-icon.png">
<link rel="manifest" href="/manifest.webmanifest">
<meta property="og:type" content="website">
<meta property="og:site_name" content="PuanPusula">
<meta property="og:locale" content="tr_TR">
<meta property="og:title" content="${kac(baslik.replace(/ \| PuanPusula$/, ""))}">
<meta property="og:description" content="${kac(aciklama)}">
<meta property="og:url" content="${canon}">
<meta property="og:image" content="${ALAN}assets/og.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap">
<link rel="stylesheet" href="/assets/style.css?v=${SURUM}">
${faqLd}${yolLd}</head>
<body>
<header class="site"><div class="wrap">
  <a class="logo" href="/">Puan<span>Pusula</span></a>
  <nav class="main">
${[
  ["/", "index.html", "Tüm araçlar"],
  ["/yuzde-hesaplama.html", "yuzde-hesaplama.html", "Yüzde"],
  ["/kdv-hesaplama.html", "kdv-hesaplama.html", "KDV"],
  ["/maas-hesaplama.html", "maas-hesaplama.html", "Maaş"],
  ["/kredi-hesaplama.html", "kredi-hesaplama.html", "Kredi"],
  ["/kart-puani-hesaplama.html", "kart-puani-hesaplama.html", "Kart puanı"],
].map(([h, d, ad]) => `    <a href="${h}"${dosya === d ? ' aria-current="page"' : ""}>${ad}</a>`).join("\n")}
  </nav>
</div></header>
<main><div class="wrap">
${yolHtml}
${icerik}
<div class="reklam" aria-hidden="true"></div>
${faqHtml}
</div></main>
<footer class="site"><div class="wrap alt-bilgi">
  <div><a class="logo" href="/">Puan<span>Pusula</span></a><p>Günlük hesapların pusulası. Ücretsiz, üyeliksiz hesaplama araçları.</p></div>
  <nav aria-label="Alt menü"><a href="/">Tüm araçlar</a><a href="/hakkimizda.html">Hakkımızda</a><a href="/nasil-hesapliyoruz.html">Nasıl hesaplıyoruz?</a><a href="/iletisim.html">İletişim</a><a href="/gizlilik.html">Gizlilik</a><a href="/kvkk-aydinlatma.html">KVKK</a><a href="/kullanim-kosullari.html">Kullanım koşulları</a></nav>
  <p class="kucuk-not">© ${new Date().getFullYear()} PuanPusula · Hesaplamalar bilgilendirme amaçlıdır, resmi işlemlerde kurumların güncel verileri esas alınmalıdır. Kart puanı bilgileri ${KONTROL} tarihinde kontrol edilmiştir; PuanPusula hiçbir bankayla bağlantılı değildir.</p>
</div></footer>
<script src="/assets/programlar.js?v=${SURUM}"></script>
<script src="/assets/app.js?v=${SURUM}"></script>
${script ? `<script>${script}</script>` : ""}
${ANALITIK}
</body>
</html>
`;
}

function rozet(p) {
  return p.dogrulama === "resmi"
    ? `<span class="rozet ok">Resmi kaynakta doğrulandı</span>`
    : `<span class="rozet uyar">Yaygın kabul gören oran · bankanızdan teyit edin</span>`;
}

const dosyalar = {};

/* ---------- Ana sayfa ---------- */
dosyalar["kart-puani-hesaplama.html"] = sayfa({
  dosya: "kart-puani-hesaplama.html",
  baslik: "Kart Puanım Kaç TL? Bonus, MaxiPuan, Worldpuan Hesaplama | PuanPusula",
  aciklama: "Bonus, MaxiPuan, Worldpuan, ParafPara, chip-para ve Bankkart Lira puanlarının TL karşılığını anında hesapla. Silinme tarihlerini öğren. Ücretsiz, üyeliksiz.",
  icerik: `
  <h1>Kart puanın kaç TL eder?</h1>
  <p class="lead">Puan türünü seç, miktarı yaz, TL karşılığını hemen gör. Bonus, MaxiPuan, Worldpuan, ParafPara, chip-para ve Bankkart Lira için.</p>
  <section class="card"><div id="hesap"></div></section>

  <div class="soz">
    <div><strong>Kart satmıyoruz</strong><span>Sana ürün pazarlamıyoruz; sadece puanını en iyi nasıl kullanacağını gösteriyoruz.</span></div>
    <div><strong>Telefon numarası yok</strong><span>Üyelik, form, “sizi arayalım” yok. Girdiğin rakamlar cihazından çıkmaz.</span></div>
    <div><strong>Kaynağı belli bilgi</strong><span>Her değerin yanında bankanın resmi kaynağı ve son kontrol tarihi yazar.</span></div>
  </div>

  <h2>Puanını kazanca çeviren araçlar</h2>
  <div class="grid-kart">
    <a class="card" href="kampanya-hesaplama.html"><strong>Kampanya hesaplayıcı</strong><span>“3.000 TL'ye 300 Bonus” gerçekte yüzde kaç indirim? Hedefe ne kadar kaldı?</span></a>
    <a class="card" href="puan-hatirlatici.html"><strong>Silinme hatırlatıcı</strong><span>Puanının silinme tarihini telefon takvimine tek tıkla ekle.</span></a>
    <a class="card" href="puanlarim.html"><strong>Tüm puanlarım</strong><span>Bütün kartlarındaki puanların toplam kaç TL ediyor?</span></a>
  </div>

  <h2>Puan türleri</h2>
  <div class="grid-kart">
  ${PROG.map(
    (p) => `<a class="card" href="${p.sayfa}"><strong>${kac(p.ad)}</strong><span>${kac(p.banka)}<br>${oran(p)}</span></a>`
  ).join("\n  ")}
  </div>

  <h2>Puanların silinmesin</h2>
  <div class="card">
    <p style="margin-top:0">Bazı puanların süresi var. Örneğin MaxiPuanlar kazanıldıkları yılı izleyen iki yılın sonunda silinir; 2024'te kazandığın MaxiPuanlar <strong>31 Aralık 2026</strong>'da silinecek.</p>
    <a class="btn" href="puan-silinme-tarihleri.html">Silinme tarihlerini gör</a>
  </div>
`,
  faq: [
    ["1 Bonus kaç TL?", "Garanti BBVA'ya göre 1 Bonus 1 TL değerindedir."],
    ["1 MaxiPuan kaç TL?", "Maximum'un resmi açıklamasına göre 1 MaxiPuan 1 TL değerindedir."],
    ["1 Worldpuan kaç TL?", "Yaygın kabul gören orana göre 200 Worldpuan 1 TL eder, yani 1 Worldpuan 0,005 TL'dir. World Mobil uygulaması puanı çoğu zaman doğrudan TL olarak gösterir."],
    ["Kart puanları nakde çevrilebilir mi?", "Genel olarak hayır. Bankalar puanları nakit olarak ödemez; puanlar üye işyerlerinde alışverişte veya bankanın sunduğu seçeneklerde kullanılır."],
  ],
  script: `PP.hesaplayici(document.getElementById("hesap"), "bonus");`,
});

/* ---------- Program sayfaları ---------- */
const TABLO = [100, 500, 1000, 2500, 5000, 10000, 25000, 50000, 100000];
PROG.forEach((p) => {
  const ornek = p.deger === 1 ? 1000 : 10000;
  dosyalar[p.sayfa] = sayfa({
    dosya: p.sayfa,
    baslik: `${sayi(ornek)} ${p.birim} Kaç TL? ${p.ad} Hesaplama | PuanPusula`,
    aciklama: `${p.ad} puanının TL karşılığını hesapla: ${oran(p)}. ${sayi(ornek)} ${p.birim} ${tl(ornek * p.deger)} eder. Silinme kuralı ve kaynak bilgisiyle.`,
    icerik: `
  <h1>${kac(p.ad)} kaç TL?</h1>
  <p class="lead"><strong>${oran(p)}</strong>. ${kac(p.banka)} için geçerlidir. ${rozet(p)}</p>
  <section class="card"><h2>${kac(p.ad)} hesaplama</h2><div id="hesap"></div></section>
  ${p.not ? `<p class="uyari">${kac(p.not)}</p>` : ""}

  <h2>${kac(p.ad)} TL karşılık tablosu</h2>
  <div class="card tablo-kaydir">
    <table class="liste"><thead><tr><th>${kac(p.birim)}</th><th class="sayi">TL karşılığı</th></tr></thead><tbody>
    ${TABLO.map((m) => `<tr><td>${sayi(m)} ${kac(p.birim)}</td><td class="sayi">${tl(m * p.deger)}</td></tr>`).join("")}
    </tbody></table>
  </div>

  ${p.kullanim ? `<a class="card yil-sonu" href="/${p.sayfa.replace("-kac-tl.html", "-nerede-kullanilir.html")}"><strong>${kac(p.ad)} nerede kullanılır?</strong><span>Puanını nerede ve nasıl harcayacağını, geçerli işyerlerini nasıl bulacağını öğren →</span></a>` : ""}
  <h2>${kac(p.ad)} ne zaman silinir?</h2>
  <div class="card"><p style="margin:0">${kac(p.silinme)}</p></div>

  <p class="uyari">Kaynak: <a href="${p.kaynak}" rel="noopener nofollow">${kac(p.kaynakAd)}</a> · Son kontrol: ${KONTROL}. Bankanın güncel koşulları geçerlidir.</p>
`,
    faq: [
      [`1 ${p.birim} kaç TL?`, `${oran(p)}. Yani 1 ${p.birim} ${tl(p.deger)} değerindedir.`],
      [`${sayi(ornek)} ${p.birim} kaç TL?`, `${sayi(ornek)} ${p.birim} ${tl(ornek * p.deger)} eder.`],
      [`${p.ad} ne zaman silinir?`, p.silinme],
    ],
    script: `PP.hesaplayici(document.getElementById("hesap"), "${p.id}");`,
  });
});

/* ---------- Puan nerede kullanılır rehberleri ---------- */
PROG.filter((p) => p.kullanim).forEach((p) => {
  const d = p.sayfa.replace("-kac-tl.html", "-nerede-kullanilir.html");
  const u = p.kullanim;
  dosyalar[d] = sayfa({
    dosya: d,
    baslik: `${p.ad} Nerede Kullanılır? Nasıl Harcanır? (2026) | PuanPusula`,
    aciklama: `${p.ad} nerede ve nasıl kullanılır, geçerli üye işyerleri nasıl bulunur, kısıtlar neler? ${kac(p.banka)} için resmi kaynaklı rehber.`,
    yol: [["Tüm araçlar", "/"], ["Kart puanları", "/#kart"], [`${p.ad} nerede kullanılır?`, "/" + d]],
    icerik: `
  <h1>${kac(p.ad)} nerede kullanılır?</h1>
  <p class="lead">${kac(u.nerede)}</p>
  <p class="guncel"><span class="kat-etiket" data-k="kart">★ Kart puanları</span> Son kontrol: ${KONTROL} · Kaynak: <a href="${p.kaynak}" rel="noopener nofollow">${kac(p.kaynakAd)}</a></p>

  <div class="sonuc" style="margin-bottom:16px">
    <div class="kutu"><div class="etiket">Değeri</div><div class="deger">${oran(p)}</div><div class="alt"><a href="/${p.sayfa}" style="color:inherit">Kaç TL eder? Hesapla →</a></div></div>
    <div class="kutu"><div class="etiket">Son kullanma</div><div class="deger" style="font-size:16px;line-height:1.35">${kac(p.silinme.split(". ")[0])}.</div></div>
  </div>

  <h2>Nasıl harcanır?</h2>
  <div class="card">
    <ol class="ilke" style="margin-top:0">
      <li><strong>Mağazada:</strong> Ödemeden önce kasiyere ${kac(p.birim)} ile ödemek istediğini söyle; kartın POS'tan bu şekilde geçirilir. Puanın yetmezse kalan tutar genellikle kartından tahsil edilir.</li>
      <li><strong>İnternette:</strong> Site ${kac(p.ad)} kabul ediyorsa ödeme adımında “puan kullan” benzeri bir seçenek çıkar. Bu seçenek yoksa o sitede puanını kullanamazsın.</li>
      <li><strong>Emin değilsen:</strong> Ödeme yapmadan önce sor; puan kullanımı işyerinin anlaşmasına bağlıdır, her mağazada geçmeyebilir.</li>
    </ol>
  </div>

  <h2>${kac(p.ad)} geçen işyerlerini nasıl bulursun?</h2>
  <div class="card">
    <p style="margin-top:0">${kac(u.bul)}</p>
    <p class="uyari" style="margin-bottom:0"><strong>Neden işletme listesi vermiyoruz?</strong> Banka resmi bir liste yayımlamıyor ve anlaşmalar sık değişiyor. İnternetteki bazı “puan geçen yerler” listelerinde hatalı ya da eski bilgiler gördük. Yanlış bilgi verip seni kasada zor durumda bırakmak yerine, kesin bilgiyi nereden öğreneceğini gösteriyoruz.</p>
  </div>

  <h2>Bilmen gerekenler</h2>
  <div class="card"><ul class="ilke" style="margin:0">${u.kisit.map((k) => `<li>${kac(k)}</li>`).join("")}</ul></div>

  <h2>İlgili araçlar</h2>
  <div class="grid-kart" data-k="kart">
    <a class="card" href="/${p.sayfa}"><i class="ikon">★</i><div><strong>${kac(p.ad)} kaç TL?</strong><span>Puanının TL karşılığını hesapla.</span></div></a>
    <a class="card" href="/puan-hatirlatici.html"><i class="ikon">◷</i><div><strong>Silinme hatırlatıcı</strong><span>Son kullanma tarihini takvimine ekle.</span></div></a>
    <a class="card" href="/kampanya-hesaplama.html"><i class="ikon">%</i><div><strong>Kampanya hesaplayıcı</strong><span>Kampanya gerçekte yüzde kaç kazandırıyor?</span></div></a>
  </div>
`,
    faq: [
      [`${p.ad} nerede kullanılır?`, u.nerede],
      [`${p.ad} geçen yerleri nasıl öğrenirim?`, u.bul],
      [`${p.ad} nakde çevrilebilir mi?`, p.id === "bankkartlira" ? "Hayır. Ziraat'e göre Bankkart Liralar nakde çevrilemez ve kredi kartı borcundan düşülemez." : `${p.ad} programının resmi açıklamalarında nakde çevirme seçeneği yer almıyor; puanlar üye işyerlerinde alışverişte kullanılır.`],
    ],
  });
});

/* ---------- Tüm puanlarım ---------- */
dosyalar["puanlarim.html"] = sayfa({
  dosya: "puanlarim.html",
  baslik: "Tüm Kart Puanlarım Toplam Kaç TL? | PuanPusula",
  aciklama: "Bonus, MaxiPuan, Worldpuan, ParafPara, chip-para ve Bankkart Lira puanlarını tek seferde gir, toplam TL karşılığını gör. Ücretsiz, üyeliksiz.",
  icerik: `
  <h1>Tüm puanların toplam kaç TL?</h1>
  <p class="lead">Her karttaki puanını yaz, hepsinin toplam TL karşılığını gör. Bilgiler cihazından çıkmaz.</p>
  <section class="card">
    <table class="liste" id="tum"><thead><tr><th>Puan türü</th><th>Miktar</th><th class="sayi">TL</th></tr></thead><tbody>
    ${PROG.map(
      (p) => `<tr data-id="${p.id}"><td><a href="${p.sayfa}">${kac(p.ad)}</a></td><td><input class="kucuk" inputmode="decimal" aria-label="${kac(p.ad)} miktarı" placeholder="0"></td><td class="sayi tl">0,00 TL</td></tr>`
    ).join("")}
    </tbody></table>
    <div class="sonuc" style="margin-top:14px" aria-live="polite"><div class="kutu"><div class="etiket">Toplam</div><div class="deger" id="toplam">0,00 TL</div><div class="alt">Bu kadar alışveriş değerin bankada duruyor.</div></div></div>
  </section>
`,
  script: `
(function(){
  var t=document.getElementById("tum");
  var KEY="pp_puanlar_v1", kayit={};
  try{kayit=JSON.parse(localStorage.getItem(KEY)||"{}")||{};}catch(e){}
  t.querySelectorAll("tr[data-id]").forEach(function(tr){var i=tr.querySelector("input"); if(kayit[tr.dataset.id]) i.value=kayit[tr.dataset.id];});
  function hesap(){
    var top=0;
    t.querySelectorAll("tr[data-id]").forEach(function(tr){
      var p=PP.bul(tr.dataset.id), v=tr.querySelector("input").value, m=PP.oku(v)*p.deger;
      kayit[tr.dataset.id]=v; top+=m; tr.querySelector(".tl").textContent=PP.tl(m);
    });
    document.getElementById("toplam").textContent=PP.tl(top);
    try{localStorage.setItem(KEY,JSON.stringify(kayit));}catch(e){}
  }
  t.addEventListener("input",hesap); hesap();
})();`,
});

/* ---------- Silinme tarihleri ---------- */
dosyalar["puan-silinme-tarihleri.html"] = sayfa({
  dosya: "puan-silinme-tarihleri.html",
  baslik: "Kart Puanları Ne Zaman Silinir? 2026 Rehberi | PuanPusula",
  aciklama: "MaxiPuan, Bonus, Worldpuan, ParafPara ve chip-para puanlarının silinme kuralları. MaxiPuan silinme tarihi hesaplayıcı ile puanlarını kaybetme.",
  icerik: `
  <h1>Kart puanları ne zaman silinir?</h1>
  <p class="lead">Her puan programının kuralı farklı. Aşağıda resmi kaynaklardan derlenmiş kuralları ve MaxiPuan silinme tarihi hesaplayıcısını bulabilirsin.</p>

  <section class="card">
    <h2>MaxiPuan silinme tarihi hesapla</h2>
    <div class="row">
      <div class="field"><label for="yil">MaxiPuanı kazandığın yıl</label>
        <select id="yil">${[2023, 2024, 2025, 2026].map((y) => `<option${y === 2024 ? " selected" : ""}>${y}</option>`).join("")}</select></div>
    </div>
    <div class="sonuc" aria-live="polite"><div class="kutu"><div class="etiket">Silinme tarihi</div><div class="deger" id="silinme"></div><div class="alt" id="kalan"></div></div></div>
    <p class="uyari">Kampanyayla kazanılan MaxiPuanların kampanya metninde yazan ayrı bir son tarihi olabilir.</p>
  </section>

  ${PROG.map(
    (p) => `<div class="card"><h2 style="margin-top:0"><a href="${p.sayfa}">${kac(p.ad)}</a></h2><p>${kac(p.silinme)}</p><p class="uyari" style="margin:0">Kaynak: <a href="${p.kaynak}" rel="noopener nofollow">${kac(p.kaynakAd)}</a></p></div>`
  ).join("\n  ")}
`,
  faq: [
    ["MaxiPuanlar ne zaman silinir?", "Kampanya dışı harcamalardan bir takvim yılında kazanılan MaxiPuanlar, izleyen iki yılın sonunda silinir. Örneğin 2024'te kazanılanlar 31 Aralık 2026'da silinir."],
    ["Bonus puanların süresi var mı?", "Garanti BBVA'ya göre normal harcamalardan kazanılan Bonusların son kullanma tarihi yoktur; kampanya Bonusları kampanya metnindeki tarihte geri alınabilir."],
  ],
  script: `
(function(){
  var s=document.getElementById("yil");
  function g(){
    var y=+s.value+2, son=new Date(y,11,31), bugun=new Date(); bugun.setHours(0,0,0,0);
    var gun=Math.round((son-bugun)/864e5);
    document.getElementById("silinme").textContent="31 Aralık "+y;
    document.getElementById("kalan").textContent= gun<0 ? "Bu tarih geçti; bu yıla ait MaxiPuanlar silinmiş olmalı." : (gun===0?"Bugün son gün!":gun+" gün kaldı");
  }
  s.addEventListener("change",g); g();
})();`,
});

const progSecenek = (sec) =>
  PROG.map((p) => `<option value="${p.id}"${p.id === sec ? " selected" : ""}>${kac(p.ad)}</option>`).join("");

/* ---------- Kampanya hesaplayıcı ---------- */
dosyalar["kampanya-hesaplama.html"] = sayfa({
  dosya: "kampanya-hesaplama.html",
  baslik: "Kredi Kartı Kampanya Hesaplama: Gerçek İndirim | PuanPusula",
  aciklama: "“3.000 TL harcamana 300 TL Bonus” gibi kart kampanyalarının gerçek indirim oranını, hedefe kalan harcamayı ve en verimli harcama tutarını hesapla.",
  icerik: `
  <h1>Kampanya gerçekte kaç para kazandırıyor?</h1>
  <p class="lead">Bankanın kampanya metnindeki rakamları gir; gerçek indirim oranını, hedefe ne kadar kaldığını ve en verimli harcama tutarını gör.</p>

  <section class="card">
    <div class="tabs" role="tablist" id="tip">
      <button role="tab" aria-selected="true" data-t="esik">Tek hedef<br><small>“3.000 TL'ye 300 TL”</small></button>
      <button role="tab" aria-selected="false" data-t="her">Her X TL'ye<br><small>“Her 500 TL'ye 50 TL”</small></button>
    </div>
    <div class="row">
      <div class="field"><label for="k-prog">Kampanyada verilen puan</label><select id="k-prog">${progSecenek("bonus")}</select></div>
      <div class="field mod-esik"><label for="k-esik">Harcama hedefi (TL)</label><input id="k-esik" inputmode="decimal" placeholder="örn. 3.000"></div>
      <div class="field mod-her" hidden><label for="k-x">Her kaç TL harcamaya</label><input id="k-x" inputmode="decimal" placeholder="örn. 500"></div>
      <div class="field"><label for="k-odul" id="k-odul-l">Kazanılacak puan (kampanyada yazan)</label><input id="k-odul" inputmode="decimal" placeholder="örn. 300"></div>
      <div class="field mod-her" hidden><label for="k-tavan">En fazla puan (varsa)</label><input id="k-tavan" inputmode="decimal" placeholder="örn. 300"></div>
      <div class="field"><label for="k-harca">Planladığın toplam harcama (TL)</label><input id="k-harca" inputmode="decimal" placeholder="boşsa hedef alınır"></div>
      <div class="field mod-esik"><label for="k-simdi">Şu ana kadar harcadığın (TL)</label><input id="k-simdi" inputmode="decimal" placeholder="örn. 1.200"></div>
    </div>
    <p class="uyari" id="k-not" style="margin:0 0 12px"></p>
    <div class="sonuc" id="k-sonuc" aria-live="polite"></div>
    <p class="uyari" id="k-yorum"></p>
  </section>

  <div class="card">
    <h2 style="margin-top:0">Akıllı kullanım ipuçları</h2>
    <p><strong>Yalnızca zaten yapacağın harcamaları kampanyaya yönlendir.</strong> Kampanya için ekstra harcama yaparsan kazandığın puan, harcadığın paranın küçük bir kısmıdır.</p>
    <p><strong>Katılım şartını unutma.</strong> Birçok kampanya SMS veya uygulamadan katılım ister; katılmadan yapılan harcamalar sayılmayabilir.</p>
    <p style="margin-bottom:0"><strong>Puanın son kullanma tarihini not et.</strong> Kampanya puanlarının çoğu kısa sürede silinir. <a href="puan-hatirlatici.html">Takvimine hatırlatma ekle →</a></p>
  </div>
`,
  faq: [
    ["Kampanyanın gerçek indirim oranı nasıl hesaplanır?", "Kazanılan puanın TL değeri, kampanya için yapılan toplam harcamaya bölünür. Örneğin 3.000 TL harcamaya 300 TL değerinde puan veren kampanya %10 geri dönüş sağlar."],
    ["Hedefi aşarsam daha çok puan kazanır mıyım?", "Tek hedefli kampanyalarda hayır; hedefi aşan harcama ek puan getirmez ve gerçek indirim oranını düşürür. Kademeli kampanyalarda ise üst sınıra kadar her kademe ek puan getirir."],
  ],
  script: `
(function(){
  var tip="esik", $=function(i){return document.getElementById(i);};
  document.getElementById("tip").addEventListener("click",function(e){
    var b=e.target.closest("button[data-t]"); if(!b) return; tip=b.dataset.t;
    this.querySelectorAll("button").forEach(function(x){x.setAttribute("aria-selected",x===b?"true":"false");});
    document.querySelectorAll(".mod-esik").forEach(function(el){el.hidden=tip!=="esik";});
    document.querySelectorAll(".mod-her").forEach(function(el){el.hidden=tip!=="her";});
    $("k-odul-l").textContent = tip==="esik" ? "Kazanılacak puan" : "Her seferde kazanılacak puan";
    h();
  });
  function kutu(e,d,a){return '<div class="kutu"><div class="etiket">'+e+'</div><div class="deger">'+d+'</div><div class="alt">'+(a||"")+'</div></div>';}
  function yuzde(x){return "%"+(x*100).toLocaleString("tr-TR",{maximumFractionDigits:1});}
  function h(){
    var p0=PP.bul($("k-prog").value), odul=PP.oku($("k-odul").value), harca=PP.oku($("k-harca").value), out="", yorum="";
    // Kampanya metinleri ödülü TL cinsinden yazar ("300 TL Worldpuan"); bu yüzden girilen değer TL kabul edilir
    var p={birim: p0.deger===1 ? p0.birim : "TL "+p0.birim, deger: 1};
    $("k-not").textContent = p0.deger===1 ? "" : "Kampanya metnindeki TL tutarını yaz (örn. “300 TL Worldpuan” için 300).";
    if(tip==="esik"){
      var esik=PP.oku($("k-esik").value), simdi=PP.oku($("k-simdi").value);
      if(!esik||!odul){ $("k-sonuc").innerHTML=kutu("Sonuç","Rakamları gir","Hedef ve puan miktarı gerekli"); $("k-yorum").textContent=""; return; }
      if(!harca) harca=esik;
      var tl=odul*p.deger, kazanc= harca>=esik ? tl : 0, kalan=Math.max(0,esik-simdi);
      out+=kutu("Kazanacağın", PP.tl(kazanc), harca>=esik ? PP.sayi(odul)+" "+p.birim : "Hedefe ulaşmazsan puan yok");
      out+=kutu("Gerçek indirim", harca>0&&kazanc? yuzde(kazanc/harca) : "%0", "Harcamana göre geri dönüş");
      out+=kutu("Hedefe kalan", PP.tl(kalan), simdi? PP.tl(simdi)+" harcadın" : "");
      yorum = harca>esik ? "Hedefi "+PP.tl(harca-esik)+" aşıyorsun. Fazla harcama ek puan getirmez; en verimli tutar tam "+PP.tl(esik)+"." :
              harca<esik ? "Planladığın harcama hedefin altında; kampanyadan puan kazanamazsın." :
              "Tam hedef kadar harcıyorsun; bu kampanyanın en verimli kullanımı.";
    } else {
      var x=PP.oku($("k-x").value), tavan=PP.oku($("k-tavan").value);
      if(!x||!odul||!harca){ $("k-sonuc").innerHTML=kutu("Sonuç","Rakamları gir","Kademe tutarı, puan ve harcama gerekli"); $("k-yorum").textContent=""; return; }
      var adet=Math.floor(harca/x), puan=adet*odul; if(tavan) puan=Math.min(puan,tavan);
      var tl2=puan*p.deger, verimli = tavan ? Math.ceil(tavan/odul)*x : null;
      out+=kutu("Kazanacağın", PP.tl(tl2), PP.sayi(puan)+" "+p.birim);
      out+=kutu("Gerçek indirim", yuzde(harca? tl2/harca : 0), "Harcamana göre geri dönüş");
      if(verimli) out+=kutu("Tavana ulaşmak için", PP.tl(verimli), "Bundan fazlası ek puan getirmez");
      var artan = harca - adet*x;
      yorum = (verimli && harca>verimli) ? "Tavanı "+PP.tl(harca-verimli)+" aşıyorsun; bu kısım puan getirmiyor." :
              (artan>0 ? "Son "+PP.tl(artan)+" bir sonraki kademeye ulaşmıyor. "+PP.tl(x-artan)+" daha harcarsan bir kademe daha kazanırsın — ama sadece zaten yapacağın bir harcamaysa." : "Harcaman kademelere tam oturuyor.");
    }
    $("k-sonuc").innerHTML=out; $("k-yorum").textContent=yorum;
  }
  document.querySelector("main").addEventListener("input",h);
  document.querySelector("main").addEventListener("change",h);
  h();
})();`,
});

/* ---------- Puan hatırlatıcı ---------- */
dosyalar["puan-hatirlatici.html"] = sayfa({
  dosya: "puan-hatirlatici.html",
  baslik: "Kart Puanı Silinme Hatırlatıcı (Takvime Ekle) | PuanPusula",
  aciklama: "Bonus, MaxiPuan, Worldpuan ve diğer kart puanlarının silinme tarihini telefonunun takvimine tek tıkla ekle. Üyelik yok, ücretsiz.",
  icerik: `
  <h1>Puanların silinmesin</h1>
  <p class="lead">Puanının silinme tarihini gir, telefonunun takvimine hatırlatma ekle. Üyelik yok, bilgilerin bize gelmez.</p>
  <section class="card">
    <div class="row">
      <div class="field"><label for="h-prog">Puan türü</label><select id="h-prog">${progSecenek("maxipuan")}</select></div>
      <div class="field"><label for="h-miktar">Puan miktarı (isteğe bağlı)</label><input id="h-miktar" inputmode="decimal" placeholder="örn. 2.500"></div>
      <div class="field"><label for="h-tarih">Silinme tarihi</label><input id="h-tarih" type="date"></div>
      <div class="field"><label for="h-once">Kaç gün önce hatırlatayım?</label><select id="h-once"><option value="3">3 gün önce</option><option value="7" selected>7 gün önce</option><option value="14">14 gün önce</option><option value="30">30 gün önce</option></select></div>
    </div>
    <p class="uyari" id="h-ipucu"></p>
    <div class="sonuc" aria-live="polite"><div class="kutu"><div class="etiket">Hatırlatma günü</div><div class="deger" id="h-gun">–</div><div class="alt" id="h-alt"></div></div></div>
    <div class="paylas">
      <a class="btn" id="h-google" href="#" target="_blank" rel="noopener">Google Takvim'e ekle</a>
      <button class="btn ghost" id="h-ics">Telefon takvimine ekle (iPhone / Outlook)</button>
    </div>
    <p class="uyari" id="h-mesaj" role="status"></p>
  </section>
  <p class="uyari">Silinme tarihini bilmiyorsan <a href="puan-silinme-tarihleri.html">silinme kurallarına</a> bak ya da bankanın uygulamasındaki puan detayını kontrol et.</p>
`,
  faq: [
    ["Hatırlatma nasıl çalışıyor?", "Seçtiğin gün için takvimine bir etkinlik eklenir. Telefonun o gün sana bildirim gönderir. Bilgilerin PuanPusula'ya gönderilmez."],
    ["MaxiPuanlarımın silinme tarihini nereden bilirim?", "Kampanya dışı harcamalardan kazanılan MaxiPuanlar, kazanıldıkları yılı izleyen iki yılın sonunda (31 Aralık) silinir. Kampanya MaxiPuanlarının tarihi kampanya metninde yazar."],
  ],
  script: `
(function(){
  var $=function(i){return document.getElementById(i);};
  var yil=new Date().getFullYear(); $("h-tarih").value=yil+"-12-31";
  function iso(d){return d.getFullYear()+("0"+(d.getMonth()+1)).slice(-2)+("0"+d.getDate()).slice(-2);}
  function bilgi(){
    var p=PP.bul($("h-prog").value), m=PP.oku($("h-miktar").value), t=$("h-tarih").value;
    if(!t) return null;
    var sil=new Date(t+"T00:00:00"), hat=new Date(sil); hat.setDate(hat.getDate()-(+$("h-once").value));
    var miktar = m ? PP.sayi(m)+" "+p.birim+" ("+PP.tl(m*p.deger)+")" : p.birim+" puanların";
    var silStr=sil.toLocaleDateString("tr-TR",{day:"numeric",month:"long",year:"numeric"});
    return {p:p, sil:sil, hat:hat, baslik:"⏰ "+miktar+" "+silStr+" tarihinde siliniyor",
      aciklama:"Kart puanların silinmeden harca. Puan değeri ve nerede kullanılır: https://puanpusula.com.tr/"+p.sayfa};
  }
  function g(){
    var b=bilgi(); $("h-ipucu").textContent = $("h-prog").value==="maxipuan" ? "MaxiPuan: "+(yil-2)+" yılında kazandıkların 31 Aralık "+yil+" tarihinde silinir." : "";
    if(!b){ $("h-gun").textContent="–"; return; }
    $("h-gun").textContent=b.hat.toLocaleDateString("tr-TR",{day:"numeric",month:"long",year:"numeric"});
    var kalan=Math.round((b.hat-new Date().setHours(0,0,0,0))/864e5);
    $("h-alt").textContent= kalan<0 ? "Bu tarih geçti; daha yakın bir hatırlatma seç." : kalan+" gün sonra";
    var bitis=new Date(b.hat); bitis.setDate(bitis.getDate()+1);
    $("h-google").href="https://calendar.google.com/calendar/render?action=TEMPLATE&text="+encodeURIComponent(b.baslik)+"&dates="+iso(b.hat)+"/"+iso(bitis)+"&details="+encodeURIComponent(b.aciklama);
  }
  $("h-ics").addEventListener("click",function(){
    var b=bilgi(); if(!b) return;
    var bitis=new Date(b.hat); bitis.setDate(bitis.getDate()+1);
    var ics=["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//PuanPusula//TR","BEGIN:VEVENT",
      "UID:"+Date.now()+"@puanpusula.com.tr","DTSTAMP:"+new Date().toISOString().replace(/[-:]/g,"").split(".")[0]+"Z",
      "DTSTART;VALUE=DATE:"+iso(b.hat),"DTEND;VALUE=DATE:"+iso(bitis),
      "SUMMARY:"+b.baslik.replace(/[,;]/g,"\\\\$&"),"DESCRIPTION:"+b.aciklama.replace(/[,;]/g,"\\\\$&"),
      "BEGIN:VALARM","TRIGGER:PT9H","ACTION:DISPLAY","DESCRIPTION:"+b.baslik.replace(/[,;]/g,"\\\\$&"),"END:VALARM",
      "END:VEVENT","END:VCALENDAR"].join("\\r\\n");
    var a=document.createElement("a"); a.href=URL.createObjectURL(new Blob([ics],{type:"text/calendar"}));
    a.download="puan-hatirlatma.ics"; document.body.appendChild(a); a.click(); a.remove();
    $("h-mesaj").textContent="Dosya indirildi. Açınca takvimine eklenir.";
  });
  document.querySelector("main").addEventListener("input",g);
  document.querySelector("main").addEventListener("change",g);
  g();
})();`,
});

/* ---------- Hesaplama araçları ---------- */
const ARACLAR = require("./araclar-tanim.js");
const blokJs = (bloklar) =>
  "[" + bloklar.map((b) => `{baslik:${JSON.stringify(b.baslik || "")},alanlar:${JSON.stringify(b.alanlar)},hesap:${b.hesap.toString()}}`).join(",") + "]";
const benzer = (a) =>
  ARACLAR.filter((x) => x !== a && x.kategori === a.kategori).slice(0, 4)
    .map((x) => `<a class="card" href="${x.dosya}"><strong>${kac(x.h1)}</strong><span>${kac(x.kisa)}</span></a>`).join("");

const KAT = {
  "Çalışma ve ev": ["calisma", "⌂"], "Matematik": ["matematik", "∑"], "Alışveriş ve iş": ["alisveris", "%"],
  "Para": ["para", "₺"], "Tarih ve zaman": ["tarih", "◷"], "Sağlık": ["saglik", "♥"], "Kart puanları": ["kart", "★"],
};
ARACLAR.forEach((a) => {
  dosyalar[a.dosya] = sayfa({
    dosya: a.dosya, baslik: a.baslik, aciklama: a.aciklama, faq: a.faq,
    yol: [["Tüm araçlar", "/"], [a.kategori, "/#" + KAT[a.kategori][0]], [a.h1, "/" + a.dosya]],
    icerik: `
  <h1>${kac(a.h1)}</h1>
  <p class="lead">${kac(a.lead)}</p>
  <p class="guncel"><span class="kat-etiket" data-k="${KAT[a.kategori][0]}">${KAT[a.kategori][1]} ${kac(a.kategori)}</span> Son güncelleme: ${TARIH_TR} · <a href="/nasil-hesapliyoruz.html">Nasıl hesaplıyoruz?</a></p>
  <div id="arac"></div>
  ${benzer(a) ? `<h2>Benzer araçlar</h2><div class="grid-kart">${benzer(a)}</div>` : ""}
`,
    script: `PP.arac(document.getElementById("arac"), ${blokJs(a.bloklar)});`,
  });
});

/* ---------- Ana sayfa: tüm araçlar ---------- */
const KART_ARACLARI = [
  { dosya: "kart-puani-hesaplama.html", h1: "Kart puanı kaç TL?", kisa: "Bonus, MaxiPuan, Worldpuan ve diğerleri." },
  { dosya: "kampanya-hesaplama.html", h1: "Kart kampanyası hesaplama", kisa: "Kampanya gerçekte yüzde kaç indirim?" },
  { dosya: "yil-sonu-puan-silinme.html", h1: "2026 yıl sonu puan silinme", kisa: "31 Aralık'ta hangi puanlar silinir?" },
  { dosya: "puan-silinme-tarihleri.html", h1: "Puan silinme tarihleri", kisa: "Puanların ne zaman silinir?" },
  { dosya: "kart-puani-sorgulama.html", h1: "Kart puanı sorgulama", kisa: "Puanım nereden bakılır?" },
  { dosya: "kart-puani-nakite-cevirme.html", h1: "Puan nakde çevrilir mi?", kisa: "Bankaların açıklamaları ve uyarılar." },
  { dosya: "puan-hatirlatici.html", h1: "Puan silinme hatırlatıcı", kisa: "Silinme tarihini takvimine ekle." },
];
const KATEGORILER = [...new Set(ARACLAR.map((a) => a.kategori))];
const kartHtml = (x, ikon) => `<a class="card arac-kart" href="${x.dosya}" data-ara="${kac((x.h1 + " " + x.kisa).toLocaleLowerCase("tr"))}"><i class="ikon">${ikon}</i><div><strong>${kac(x.h1)}</strong><span>${kac(x.kisa)}</span></div></a>`;
const katBolum = (ad, liste) => `<section class="kat" id="${KAT[ad][0]}" data-k="${KAT[ad][0]}"><h2>${kac(ad)}</h2><div class="grid-kart">${liste.map((x) => kartHtml(x, KAT[ad][1])).join("")}</div></section>`;
dosyalar["index.html"] = sayfa({
  dosya: "index.html",
  baslik: "PuanPusula – Ücretsiz Hesaplama Araçları: Yüzde, KDV, Kredi, Yaş",
  aciklama: "Yüzde, KDV, indirim, kredi taksiti, faiz, yaş, gün, ortalama, BMI ve kart puanı hesaplama. Hızlı, ücretsiz, üyeliksiz hesaplama araçları.",
  icerik: `
  <section class="hero">
    <h1>Günlük hesapların <em>pusulası</em></h1>
    <p class="lead">Maaş, KDV, kredi, yüzde, kira ve daha fazlası. Yazdıkça sonuç çıkar; ücretsiz ve üyeliksiz.</p>
    <div class="field"><label for="ara">Ne hesaplamak istiyorsun?</label><input id="ara" placeholder="örn. maaş, kdv, kıdem, yüzde" autocomplete="off"></div>
    <div class="cipler"><span>${ARACLAR.length + KART_ARACLARI.length} hesaplama aracı</span><span>2026 güncel oranlar</span><span>Üyelik yok</span><span>Verilerin cihazında kalır</span></div>
  </section>
  <a class="card yil-sonu" href="/yil-sonu-puan-silinme.html">
    <span class="rozet uyar">Aralık 2026</span>
    <strong>Kart puanların yıl sonunda silinebilir mi?</strong>
    <span>2024'te kazanılan MaxiPuanlar 31 Aralık'ta siliniyor. Bonus, Worldpuan ve chip-parada durum farklı. Hangi puanların risk altında olduğunu gör →</span>
  </a>
  ${KATEGORILER.map((k) => katBolum(k, ARACLAR.filter((a) => a.kategori === k))).join("\n  ")}
  ${katBolum("Kart puanları", KART_ARACLARI)}
`,
  faq: [["PuanPusula ücretli mi?", "Hayır. Tüm hesaplama araçları ücretsizdir ve üyelik gerektirmez. Girdiğin rakamlar cihazından çıkmaz."]],
  script: `
(function(){
  var i=document.getElementById("ara");
  i.addEventListener("input",function(){
    var q=i.value.toLocaleLowerCase("tr").trim();
    document.querySelectorAll(".arac-kart").forEach(function(k){ k.hidden = q && k.dataset.ara.indexOf(q)<0; });
    document.querySelectorAll(".kat").forEach(function(s){ s.hidden = !s.querySelector(".arac-kart:not([hidden])"); });
  });
})();`,
});

/* ---------- Kurumsal sayfalar ---------- */
dosyalar["hakkimizda.html"] = sayfa({
  dosya: "hakkimizda.html",
  baslik: "Hakkımızda | PuanPusula",
  aciklama: "PuanPusula, günlük hayatta sık ihtiyaç duyulan hesaplamaları hızlı, ücretsiz ve doğru şekilde yapmak için kurulmuş bağımsız bir hesaplama platformudur.",
  yol: [["Tüm araçlar", "/"], ["Hakkımızda", "/hakkimizda.html"]],
  icerik: `
  <h1>Hakkımızda</h1>
  <p class="lead">PuanPusula, günlük hayatın hesaplarını kolaylaştırmak için kurulmuş bağımsız bir hesaplama platformudur.</p>
  <div class="card">
    <h2>Ne yapıyoruz?</h2>
    <p>Maaş, KDV, kredi taksiti, kıdem tazminatı, kira artışı, yüzde ve tarih gibi sık yapılan hesapları; reklam kalabalığı, üyelik ve gereksiz form olmadan, yazdıkça sonuç veren sade araçlarla sunuyoruz.</p>
    <h2>İlkelerimiz</h2>
    <ul class="ilke">
      <li><strong>Doğruluk:</strong> Resmi oranları (vergi dilimleri, asgari ücret, kıdem tavanı, TÜFE) ilgili kurumların açıklamalarından alıyor ve her araçta son güncelleme tarihini gösteriyoruz.</li>
      <li><strong>Şeffaflık:</strong> Hangi formülü kullandığımızı <a href="/nasil-hesapliyoruz.html">Nasıl hesaplıyoruz?</a> sayfasında açıkça anlatıyoruz.</li>
      <li><strong>Gizlilik:</strong> Girdiğin rakamlar cihazından çıkmaz; üyelik istemiyor, kişisel veri toplamıyoruz.</li>
      <li><strong>Bağımsızlık:</strong> Hiçbir banka veya kurumla bağlantımız yoktur; ürün satmıyoruz.</li>
    </ul>
    <p style="margin-bottom:0">Bir hata görürsen ya da yeni bir araç önermek istersen <a href="/iletisim.html">bize yaz</a>.</p>
  </div>
`,
});

dosyalar["iletisim.html"] = sayfa({
  dosya: "iletisim.html",
  baslik: "İletişim | PuanPusula",
  aciklama: "PuanPusula ile iletişime geç: hata bildirimi, araç önerisi ve iş birliği talepleri.",
  yol: [["Tüm araçlar", "/"], ["İletişim", "/iletisim.html"]],
  icerik: `
  <h1>İletişim</h1>
  <p class="lead">Bir hesaplamada hata mı gördün, yeni bir araç mı istiyorsun? Yazman bizim için çok değerli.</p>
  <div class="card iletisim">
    <div><span class="etiket">E-posta</span><a class="eposta" href="mailto:${EPOSTA}">${EPOSTA}</a></div>
    <p>Genellikle birkaç iş günü içinde dönüş yapıyoruz. Hata bildirirken hangi araçta, hangi değerleri girdiğini yazarsan daha hızlı düzeltebiliriz.</p>
    <a class="btn" href="mailto:${EPOSTA}?subject=${encodeURIComponent("PuanPusula – Geri bildirim")}">E-posta gönder</a>
  </div>
`,
});

dosyalar["nasil-hesapliyoruz.html"] = sayfa({
  dosya: "nasil-hesapliyoruz.html",
  baslik: "Nasıl Hesaplıyoruz? Formüller ve Kaynaklar | PuanPusula",
  aciklama: "PuanPusula hesaplama araçlarında kullanılan formüller, 2026 resmi oranları ve kaynakları.",
  yol: [["Tüm araçlar", "/"], ["Nasıl hesaplıyoruz?", "/nasil-hesapliyoruz.html"]],
  icerik: `
  <h1>Nasıl hesaplıyoruz?</h1>
  <p class="lead">Araçlarımızda kullandığımız formüller, resmi oranlar ve kaynakları. Son güncelleme: ${TARIH_TR}.</p>
  <div class="card">
    <h2>Resmi oranlara bağlı araçlar</h2>
    <table class="liste"><thead><tr><th>Araç</th><th>Kullanılan değer</th><th>Kaynak</th></tr></thead><tbody>
      <tr><td><a href="/maas-hesaplama.html">Maaş</a></td><td>2026 asgari ücret brüt 33.030 TL; gelir vergisi dilimleri %15–%40 (190.000 / 400.000 / 1.500.000 / 5.300.000 TL); SGK işçi %14, işsizlik %1, damga %0,759; asgari ücret istisnası</td><td>Gelir Vergisi Genel Tebliği (Seri No: 332), Resmî Gazete 31.12.2025</td></tr>
      <tr><td><a href="/kidem-tazminati-hesaplama.html">Kıdem tazminatı</a></td><td>Tavan 73.729,87 TL (1 Temmuz – 31 Aralık 2026), damga vergisi %0,759</td><td>Hazine ve Maliye Bakanlığı genelgesi</td></tr>
      <tr><td><a href="/kira-artis-hesaplama.html">Kira artışı</a></td><td>Aralık 2026 için %31,13 (12 aylık TÜFE ortalaması)</td><td>TÜİK, Kasım 2026 Tüketici Fiyat Endeksi bülteni</td></tr>
      <tr><td><a href="/kdv-hesaplama.html">KDV</a></td><td>%1, %10, %20 oranları</td><td>Katma Değer Vergisi Kanunu</td></tr>
    </tbody></table>
    <p class="uyari">Resmi oranlar dönemsel olarak değişir. Yeni oran açıklandığında araçlar güncellenir; güncelleme tarihi her aracın başında yazar.</p>
  </div>
  <div class="card">
    <h2>Formüller</h2>
    <ul class="ilke">
      <li><strong>Yüzde:</strong> A'nın %B'si = A × B ÷ 100 · Yüzde değişim = (Yeni − Eski) ÷ Eski × 100</li>
      <li><strong>KDV:</strong> Hariçten dahile = Tutar × (1 + oran) · Dahilden hariçe = Tutar ÷ (1 + oran)</li>
      <li><strong>Kredi taksiti:</strong> Taksit = Anapara × r ÷ (1 − (1 + r)<sup>−n</sup>), r aylık faiz, n vade</li>
      <li><strong>Bileşik faiz:</strong> Son tutar = Anapara × (1 + r/k)<sup>k × yıl</sup></li>
      <li><strong>Net maaş:</strong> Brüt − SGK (%14) − işsizlik (%1) − (gelir vergisi − asgari ücret istisnası) − (damga vergisi − istisna). Gelir vergisi yıl başından itibaren birikimli matraha uygulanır.</li>
      <li><strong>Kıdem tazminatı:</strong> min(brüt ücret, tavan) × çalışılan gün ÷ 365 − damga vergisi</li>
      <li><strong>Vücut kitle indeksi:</strong> Kilo ÷ boy² (metre), Dünya Sağlık Örgütü sınıflandırması</li>
    </ul>
    <p class="uyari" style="margin-bottom:0">Hesaplamalar bilgilendirme amaçlıdır. Bordro, sözleşme veya resmi işlemlerde ilgili kurumun ve belgelerin esas alınması gerekir.</p>
  </div>
`,
});

dosyalar["404.html"] = sayfa({
  dosya: "404.html",
  baslik: "Sayfa bulunamadı | PuanPusula",
  aciklama: "Aradığın sayfa bulunamadı.",
  noindex: true,
  icerik: `
  <div class="bulunamadi">
    <div class="kod">404</div>
    <h1>Bu sayfa yolunu kaybetmiş</h1>
    <p class="lead">Aradığın sayfa taşınmış ya da hiç var olmamış olabilir. Pusulayı ana sayfaya çevirelim.</p>
    <a class="btn" href="/">Tüm hesaplama araçları</a>
  </div>
  <h2>Sık kullanılanlar</h2>
  <div class="grid-kart">${["maas-hesaplama.html", "kdv-hesaplama.html", "yuzde-hesaplama.html", "kredi-hesaplama.html"].map((d) => { const x = ARACLAR.find((a) => a.dosya === d); return `<a class="card" href="/${x.dosya}"><div><strong>${kac(x.h1)}</strong><span>${kac(x.kisa)}</span></div></a>`; }).join("")}</div>
`,
});

/* ---------- Gizlilik ---------- */
/* ---------- Yıl sonu puan silinme rehberi ---------- */
const YIL_SONU = [
  ["MaxiPuan", "maxipuan-kac-tl.html", "Kazanıldığı yılı izleyen 2 yılın sonunda silinir", "Kampanya metnindeki tarihte", "<strong>Evet:</strong> 2024'te kazanılan (kampanya dışı) MaxiPuanlar 31.12.2026'da silinir", "Maximum SSS", "https://www.maximum.com.tr/sikca-sorulan-sorular"],
  ["Bonus", "bonus-kac-tl.html", "Son kullanma tarihi yok", "Kampanya metnindeki tarihte geri alınır", "Sadece son günü 31.12.2026 olan kampanya Bonusları", "Garanti BBVA SSS", "https://www.garantibbva.com.tr/sikca-sorulan-sorular/kredi-kartlari"],
  ["Worldpuan", "worldpuan-kac-tl.html", "Son kullanma tarihi yok, ertesi yıla devreder", "Kampanya duyurusundaki tarihte geri alınır", "Sadece son günü 31.12.2026 olan kampanya Worldpuanları", "Worldcard", "https://www.worldcard.com.tr/world-dunyasi/worldpuan/worldpuan-harcama-rehberi"],
  ["chip-para", "chip-para-kac-tl.html", "Süre sınırı olmadan biriktirilebilir", "Kampanya metnindeki kısıtlara bağlı", "Sadece süreli kampanya chip-paraları", "Akbank Axess", "https://www.akbank.com/tr-tr/urunler/sayfalar/axess.aspx"],
  ["Bankkart Lira", "bankkart-lira-kac-tl.html", "Ertesi yıla aktarılır", "Kampanya duyurusundaki tarihte geri alınır", "Sadece son günü 31.12.2026 olan kampanya Bankkart Liraları", "Ziraat Bankası SSS", "https://www.ziraatbank.com.tr/tr/sss/kart-ve-uye-isyeri/kart-ozellikleri"],
  ["ParafPara", "parafpara-kac-tl.html", "Resmi kaynakta doğrulayamadık", "Kampanya metnindeki tarihte", "Kampanya metnini ve Paraf uygulamasını kontrol edin", "Paraf", "https://www.paraf.com.tr/"],
];
dosyalar["yil-sonu-puan-silinme.html"] = sayfa({
  dosya: "yil-sonu-puan-silinme.html",
  baslik: "2026 Yıl Sonunda Hangi Kart Puanları Silinir? | PuanPusula",
  aciklama: "MaxiPuan, Bonus, Worldpuan, chip-para, Bankkart Lira ve ParafPara: 31 Aralık 2026'da hangi puanlar silinir, hangileri silinmez? Resmi kaynaklı rehber.",
  yol: [["Tüm araçlar", "/"], ["Kart puanları", "/#kart"], ["Yıl sonu puan silinme", "/yil-sonu-puan-silinme.html"]],
  icerik: `
  <h1>2026 yıl sonunda hangi kart puanları silinir?</h1>
  <p class="lead">Kısa cevap: <strong>Bütün puanlar yıl sonunda silinmez.</strong> Standart puanların çoğu süresizdir; asıl risk <strong>2024'te kazanılan MaxiPuanlar</strong> ve son günü yıl sonuna denk gelen <strong>kampanya puanlarıdır</strong>.</p>
  <p class="guncel"><span class="kat-etiket" data-k="kart">★ Kart puanları</span> Son kontrol: ${TARIH_TR} · Bankaların resmi açıklamalarına dayanır</p>

  <div class="card vurgu-kart" data-k="kart">
    <h2>31 Aralık 2026'da silinme riski olanlar</h2>
    <ul class="ilke">
      <li><strong>MaxiPuan:</strong> 2024 yılında kampanya dışı harcamalardan kazanılan MaxiPuanlar <strong>31 Aralık 2026</strong>'da silinir. <a href="/puan-silinme-tarihleri.html">MaxiPuan silinme tarihi hesaplayıcı →</a></li>
      <li><strong>Kampanya puanları (tüm bankalar):</strong> Kampanyayla kazanılan puanların son günü kampanya metninde yazar. Son günü 31 Aralık olanlar ertesi gün geri alınır. Örneğin İş Bankası'nın <a href="https://www.isbank.com.tr/kampanyalar/maximumdan-birikimli-market-alisverislerinize-maxipuan-kampanyasi" rel="noopener nofollow">market alışverişi MaxiPuan kampanyasında</a> kazanılan MaxiPuanların son kullanma tarihi 31 Aralık 2026'dır ve kullanılmayanlar 1 Ocak 2027'de geri alınır.</li>
      <li><strong>Karıştırılmaması gereken:</strong> Bir kampanyanın <em>bitiş</em> tarihi (harcama yapabileceğin son gün) ile kazandığın puanların <em>son kullanma</em> tarihi farklıdır. Haberlerde bu iki tarih zaman zaman karıştırılıyor.</li>
    </ul>
    <div class="paylas"><a class="btn" href="/puan-hatirlatici.html">Silinme tarihini takvimime ekle</a><a class="btn ghost" href="/puanlarim.html">Tüm puanlarımı hesapla</a></div>
  </div>

  <h2>Programlara göre silinme kuralları</h2>
  <div class="card tablo-kaydir">
    <table class="liste"><thead><tr><th>Program</th><th>Standart puan</th><th>Kampanya puanı</th><th>31.12.2026'da etkilenen</th><th>Kaynak</th></tr></thead><tbody>
    ${YIL_SONU.map(([ad, s, std, kmp, etk, kAd, k]) => `<tr><td><a href="/${s}">${kac(ad)}</a></td><td>${kac(std)}</td><td>${kac(kmp)}</td><td>${etk}</td><td><a href="${k}" rel="noopener nofollow">${kac(kAd)}</a></td></tr>`).join("")}
    </tbody></table>
  </div>

  <h2>Standart puan ile kampanya puanı arasındaki fark</h2>
  <div class="card">
    <p style="margin-top:0"><strong>Standart puan:</strong> Kartla yaptığın normal harcamalardan, programın genel kuralıyla kazandığın puandır. Bonus, Worldpuan ve chip-parada bu puanların süresi yoktur; MaxiPuanda ise kazanıldığı yılı izleyen iki yılın sonunda silinir.</p>
    <p style="margin-bottom:0"><strong>Kampanya puanı:</strong> “X TL harcamana Y TL puan” gibi kampanyalarla yüklenen ek puandır. Bankalar bu puanlara ayrı bir son kullanma tarihi koyabilir; tarih kampanya metninde yazar ve süresi dolan puanlar geri alınır.</p>
  </div>

  <h2>Puanlarının son kullanma tarihini nasıl öğrenirsin?</h2>
  <div class="card">
    <ul class="ilke" style="margin-top:0">
      <li>Bankanın mobil uygulamasında ya da internet şubesinde kartının puan detayına bak; kampanya puanlarının çoğunda son kullanma tarihi burada görünür.</li>
      <li>Katıldığın kampanyanın metnini aç; “kullanılmayan puanlar … tarihinde geri alınacaktır” ifadesini ara.</li>
      <li>Emin olamazsan bankanın müşteri hizmetlerine sor.</li>
    </ul>
  </div>

  <h2>Silinecek puanları nasıl değerlendirebilirsin?</h2>
  <div class="card">
    <ul class="ilke" style="margin-top:0">
      <li>Zaten yapacağın market, akaryakıt veya fatura harcamalarında puanla ödeme seçeneğini kullan.</li>
      <li>Önce <a href="/puanlarim.html">bütün puanlarının toplam değerini</a> gör, sonra silinme tarihi en yakın olandan başla.</li>
      <li>Son tarihi <a href="/puan-hatirlatici.html">takvimine hatırlatma olarak ekle</a>; birkaç gün önce bildirim gelsin.</li>
      <li>Sadece puan harcamak için ihtiyacın olmayan bir şey alma; puanın değeri, gereksiz harcamanın yerini tutmaz.</li>
    </ul>
  </div>
  <p class="uyari">Bu sayfa bankaların kamuya açık açıklamalarına dayanır ve bilgilendirme amaçlıdır. Kendi puanlarının durumu için bankanın uygulamasını esas al.</p>
`,
  faq: [
    ["Bütün kredi kartı puanları yıl sonunda silinir mi?", "Hayır. Bankaların açıklamalarına göre Bonus, Worldpuan ve chip-paranın standart puanlarının son kullanma tarihi yoktur; Bankkart Lira ertesi yıla aktarılır. Yıl sonunda asıl risk 2024'te kazanılan MaxiPuanlar ve son günü yıl sonuna denk gelen kampanya puanlarıdır."],
    ["MaxiPuanlarım ne zaman silinir?", "Kampanya dışı harcamalardan bir takvim yılında kazanılan MaxiPuanlar, izleyen iki yılın sonunda silinir. 2024'te kazanılanlar 31 Aralık 2026'da silinir."],
    ["Worldpuan yıl sonunda silinir mi?", "Yapı Kredi'ye göre kampanyalar dışında kazanılan Worldpuanların son kullanma tarihi yoktur ve ertesi yıla devreder. Süreli kampanya Worldpuanları ise kampanya duyurusundaki tarihte geri alınır."],
    ["Kampanya puanlarımın son tarihini nereden öğrenirim?", "Bankanın mobil uygulamasındaki puan detayından ve katıldığın kampanyanın metninden öğrenebilirsin."],
  ],
});

/* ---------- Kart puanı sorgulama rehberi ---------- */
const SORGU = [
  ["Bonus", "Garanti BBVA", "Garanti BBVA'ya göre biriken Bonus, bonus.com.tr dahil bankanın kanallarından öğrenilebilir.", "Garanti BBVA mobil uygulaması ve internet şubesi", "https://www.garantibbva.com.tr/sikca-sorulan-sorular/kredi-kartlari", "bonus-nerede-kullanilir.html"],
  ["MaxiPuan", "İş Bankası", "Maximum'un SSS sayfası bakiye için ayrı bir kanal adı vermiyor.", "İşCep / Maximum uygulaması, internet şubesi, kart ekstresi", "https://www.maximum.com.tr/sikca-sorulan-sorular", "maxipuan-nerede-kullanilir.html"],
  ["Worldpuan", "Yapı Kredi ve World ortakları", "Worldcard, Worldpuan geçen üye işyerlerinin World Mobil'deki harita ikonundan bulunabileceğini belirtiyor.", "World Mobil / Yapı Kredi Mobil; VakıfBank gibi World ortağı bankalarda o bankanın kendi uygulaması", "https://www.worldcard.com.tr/world-dunyasi/worldpuan/worldpuan-harcama-rehberi", "worldpuan-nerede-kullanilir.html"],
  ["chip-para", "Akbank", "Akbank, kampanyalar ve güncel bilgiler için Juzdan uygulamasını ve axess.com.tr'yi gösteriyor.", "Juzdan, Akbank Mobil, kart ekstresi", "https://www.akbank.com/tr-tr/urunler/sayfalar/axess.aspx", "chip-para-nerede-kullanilir.html"],
  ["Bankkart Lira", "Ziraat Bankası", "Ziraat'e göre Bankkart Lira bilgileri Bankkart Mobil, İnternet Şube, 0850 258 00 00 ve şubelerden; silinme tarihi belirlenen Liralar ise ATM ve İnternet Şube'deki Bankkart Lira sorgulama menülerinden öğrenilebilir.", "Bankkart Mobil, Ziraat Mobil, ATM", "https://www.ziraatbank.com.tr/tr/sss/kart-ve-uye-isyeri/kart-ozellikleri", "bankkart-lira-nerede-kullanilir.html"],
  ["ParafPara", "Halkbank", "Halkbank'ın sayfalarında ayrı bir sorgulama yöntemi bulamadık.", "Paraf / Halkbank mobil uygulaması, internet şubesi, kart ekstresi", "https://www.halkbank.com.tr/tr/bireysel/kartlar/kredi-kartlari", "parafpara-nerede-kullanilir.html"],
];
dosyalar["kart-puani-sorgulama.html"] = sayfa({
  dosya: "kart-puani-sorgulama.html",
  baslik: "Kredi Kartı Puanı Sorgulama: Puanım Nereden Bakılır? | PuanPusula",
  aciklama: "Bonus, MaxiPuan, Worldpuan, chip-para, Bankkart Lira ve ParafPara bakiyeni nereden öğrenirsin? Bankaların resmi kanallarıyla puan sorgulama rehberi.",
  yol: [["Tüm araçlar", "/"], ["Kart puanları", "/#kart"], ["Kart puanı sorgulama", "/kart-puani-sorgulama.html"]],
  icerik: `
  <h1>Kart puanı nasıl sorgulanır?</h1>
  <p class="lead">Puan bakiyeni ve son kullanma tarihini en doğru şekilde <strong>bankanın kendi kanallarından</strong> öğrenirsin. Aşağıda her program için bankanın açıkladığı yöntemi ve genel yolları bulabilirsin.</p>
  <p class="guncel"><span class="kat-etiket" data-k="kart">★ Kart puanları</span> Son kontrol: ${TARIH_TR} · Kart numarası veya şifre istemeyiz</p>

  <div class="card">
    <h2 style="margin-top:0">Her bankada işe yarayan 3 yol</h2>
    <ol class="ilke" style="margin:0">
      <li><strong>Mobil uygulama:</strong> Kartının detayında “puan”, “ödül” veya program adı (Bonus, MaxiPuan…) bölümüne bak. Kampanya puanlarının son kullanma tarihi çoğu zaman burada görünür.</li>
      <li><strong>İnternet şubesi:</strong> Kredi kartı menüsünde puan / ödül bilgisi bulunur.</li>
      <li><strong>Müşteri hizmetleri:</strong> Uygulamada göremediğin bilgiyi bankanın çağrı merkezinden sorabilirsin.</li>
    </ol>
  </div>

  <h2>Programlara göre sorgulama</h2>
  <div class="card tablo-kaydir">
    <table class="liste"><thead><tr><th>Program</th><th>Bankanın açıklaması</th><th>Genel yol</th></tr></thead><tbody>
    ${SORGU.map(([ad, b, resmi, genel, k, r]) => `<tr><td><a href="/${r}"><strong>${kac(ad)}</strong></a><br><small>${kac(b)}</small></td><td>${kac(resmi)} <a href="${k}" rel="noopener nofollow">Kaynak</a></td><td>${kac(genel)}</td></tr>`).join("")}
    </tbody></table>
  </div>
  <p class="uyari">“Genel yol” sütunu bankaların yaygın dijital kanallarıdır; menü adları uygulama güncellemeleriyle değişebilir. Kesin bilgi için bankanın uygulamasını esas al.</p>

  <div class="card">
    <h2 style="margin-top:0">Puanını öğrendin, şimdi ne yapmalısın?</h2>
    <ul class="ilke" style="margin:0">
      <li>Bütün kartlarındaki puanların toplam TL değerini <a href="/puanlarim.html">Tüm puanlarım</a> ile gör.</li>
      <li>Son kullanma tarihi olan puanları <a href="/puan-hatirlatici.html">takvimine hatırlatma olarak ekle</a>.</li>
      <li>Yıl sonunda hangi puanların risk altında olduğunu <a href="/yil-sonu-puan-silinme.html">yıl sonu rehberinde</a> kontrol et.</li>
    </ul>
  </div>
  <p class="uyari"><strong>Güvenlik:</strong> Puan sorgulamak için kart numaranı, şifreni veya SMS kodunu hiçbir siteye girme. Bu bilgileri yalnızca bankanın kendi uygulamasında kullan.</p>
`,
  faq: [
    ["Kredi kartı puanımı nasıl öğrenebilirim?", "Bankanın mobil uygulamasında, internet şubesinde veya müşteri hizmetlerinden öğrenebilirsin. Kampanya puanlarının son kullanma tarihi de genellikle uygulamadaki puan detayında görünür."],
    ["Bankkart Lira nasıl sorgulanır?", "Ziraat'e göre Bankkart Mobil, İnternet Şube, 0850 258 00 00 ve şubelerden; silinme tarihi belirlenen Bankkart Liraları ATM ve İnternet Şube'deki Bankkart Lira sorgulama menülerinden öğrenebilirsin."],
    ["Puanımı öğrenmek için bir siteye kart bilgimi girmeli miyim?", "Hayır. Puan bilgisi için kart numarası, şifre veya SMS kodu isteyen üçüncü taraf sitelere bilgi verme; yalnızca bankanın kendi kanallarını kullan."],
  ],
});

/* ---------- Kart puanı nakite çevirme ---------- */
dosyalar["kart-puani-nakite-cevirme.html"] = sayfa({
  dosya: "kart-puani-nakite-cevirme.html",
  baslik: "Kredi Kartı Puanı Nakde Çevrilir mi? | PuanPusula",
  aciklama: "Bonus, MaxiPuan, Worldpuan, chip-para ve Bankkart Lira nakde çevrilebilir mi, kart borcundan düşülür mü? Bankaların açıklamaları ve riskli yöntemlere karşı uyarılar.",
  yol: [["Tüm araçlar", "/"], ["Kart puanları", "/#kart"], ["Puan nakde çevrilir mi?", "/kart-puani-nakite-cevirme.html"]],
  icerik: `
  <h1>Kredi kartı puanı nakde çevrilir mi?</h1>
  <p class="lead">Kısa cevap: <strong>Genel olarak hayır.</strong> Kart puanları bankanın anlaşmalı üye işyerlerinde alışverişte para yerine kullanılmak için verilir. Bankaların açıklamalarında puanı nakde çevirme seçeneği yer almıyor; Ziraat bunu açıkça yasaklıyor.</p>
  <p class="guncel"><span class="kat-etiket" data-k="kart">★ Kart puanları</span> Son kontrol: ${TARIH_TR}</p>

  <h2>Bankalar ne diyor?</h2>
  <div class="card tablo-kaydir">
    <table class="liste"><thead><tr><th>Program</th><th>Resmi açıklama</th></tr></thead><tbody>
      <tr><td><a href="/bankkart-lira-nerede-kullanilir.html">Bankkart Lira</a></td><td>Ziraat: “Kartınızda biriken Bankkart Lira'lar nakde çevrilemez ve kredi kartı borcundan düşülemez.” <a href="https://www.ziraatbank.com.tr/tr/sss/kart-ve-uye-isyeri/kart-ozellikleri" rel="noopener nofollow">Kaynak</a></td></tr>
      <tr><td><a href="/maxipuan-nerede-kullanilir.html">MaxiPuan</a></td><td>Maximum: MaxiPuanlar Maximum üye işyerlerindeki alışverişlerde para yerine kullanılır. Nakde çevirme seçeneği belirtilmiyor. <a href="https://www.maximum.com.tr/sikca-sorulan-sorular" rel="noopener nofollow">Kaynak</a></td></tr>
      <tr><td><a href="/worldpuan-nerede-kullanilir.html">Worldpuan</a></td><td>Worldcard: Worldpuan World üye işyerlerinde para yerine geçer. Nakde çevirme seçeneği belirtilmiyor. <a href="https://www.worldcard.com.tr/world-dunyasi/worldpuan/worldpuan-harcama-rehberi" rel="noopener nofollow">Kaynak</a></td></tr>
      <tr><td><a href="/chip-para-nerede-kullanilir.html">chip-para</a></td><td>Akbank: chip-paralar Axess üye iş yerlerindeki alışverişlerde kullanılır. Nakde çevirme seçeneği belirtilmiyor. <a href="https://www.akbank.com/tr-tr/urunler/sayfalar/axess.aspx" rel="noopener nofollow">Kaynak</a></td></tr>
      <tr><td><a href="/bonus-nerede-kullanilir.html">Bonus</a>, <a href="/parafpara-nerede-kullanilir.html">ParafPara</a></td><td>Üye işyerlerinde alışverişte kullanılır. Puanla kart borcu ödeme gibi seçenekler bankadan bankaya değişebilir; bankana sor.</td></tr>
    </tbody></table>
  </div>

  <h2>Dikkat: “Kartı nakde çevirme” hizmetleri</h2>
  <div class="card vurgu-kart">
    <p style="margin-top:0">İnternette “kredi kartı nakite çevirme” diye sunulan hizmetler genellikle puanı değil, <strong>kartının limitini</strong> nakde çevirmeyi teklif eder. Bu yöntemler yüksek komisyon, borçlanma ve dolandırıcılık riski taşır; bazıları yasal sorunlara yol açabilir.</p>
    <ul class="ilke" style="margin-bottom:0">
      <li>Kart numaranı, son kullanma tarihini, güvenlik kodunu veya SMS şifreni kimseyle paylaşma.</li>
      <li>Puanını “satın alacağını” söyleyen kişi ve sitelere itibar etme.</li>
      <li>Nakit ihtiyacın varsa yalnızca bankanın kendi resmi ürünlerini değerlendir.</li>
    </ul>
  </div>

  <h2>Puanını en verimli nasıl kullanırsın?</h2>
  <div class="card">
    <ul class="ilke" style="margin:0">
      <li>Zaten yapacağın market, akaryakıt gibi harcamalarda puanla öde; nakde çevirmeye çalışmaktan daha kârlıdır.</li>
      <li>Puanlarının toplam değerini <a href="/puanlarim.html">Tüm puanlarım</a> ile gör, <a href="/kart-puani-sorgulama.html">nasıl sorgulanacağını</a> öğren.</li>
      <li>Silinecek puanları kaçırmamak için <a href="/puan-hatirlatici.html">hatırlatma kur</a>.</li>
    </ul>
  </div>
  <p class="uyari">Haberlerde, kullanılamayan para puanların banka hesabına ödenmesine ilişkin bir Kamu Denetçiliği Kurumu değerlendirmesi yer aldı (<a href="https://www.turkiyegazetesi.com.tr/ekonomi/kdkdan-para-puan-tavsiyesi-banka-hesabina-odenebilir-1003225" rel="noopener nofollow">Türkiye Gazetesi</a>). Bu bir tavsiye kararıdır ve tek tek durumlar için bankana veya tüketici hakem heyetine başvurman gerekir. Bu sayfa hukuki danışmanlık değildir.</p>
`,
  faq: [
    ["Kredi kartı puanları nakde çevrilir mi?", "Genel olarak hayır. Bankaların açıklamalarında puanlar üye işyerlerinde alışverişte kullanılır; Ziraat Bankkart Liraların nakde çevrilemeyeceğini ve kart borcundan düşülemeyeceğini açıkça belirtir."],
    ["Bankkart Lira ile kredi kartı borcu ödenir mi?", "Hayır. Ziraat'e göre Bankkart Liralar nakde çevrilemez ve kredi kartı borcundan düşülemez."],
    ["Kartımdaki limiti nakde çeviren siteler güvenilir mi?", "Bu hizmetler yüksek komisyon, borçlanma ve dolandırıcılık riski taşır. Kart bilgilerini ve SMS kodlarını kimseyle paylaşma."],
  ],
});

dosyalar["kullanim-kosullari.html"] = sayfa({
  dosya: "kullanim-kosullari.html",
  baslik: "Kullanım Koşulları ve Sorumluluk Reddi | PuanPusula",
  aciklama: "PuanPusula kullanım koşulları, sorumluluk reddi, bağımsızlık ve marka hakları açıklaması.",
  yol: [["Tüm araçlar", "/"], ["Kullanım koşulları", "/kullanim-kosullari.html"]],
  icerik: `
  <h1>Kullanım koşulları ve sorumluluk reddi</h1>
  <p class="lead">Son güncelleme: ${TARIH_TR}</p>
  <div class="card">
    <h2>Bilgilendirme amaçlıdır</h2>
    <p>PuanPusula'daki hesaplamalar, oranlar ve açıklamalar yalnızca genel bilgilendirme amaçlıdır. Yatırım, vergi, hukuk veya finansal danışmanlık niteliği taşımaz. Bordro, sözleşme, kredi, tazminat ve benzeri resmi işlemlerde ilgili kurumun, bankanın veya belgelerin güncel bilgileri esas alınmalıdır.</p>
    <h2>Doğruluk</h2>
    <p>Değerleri resmi kaynaklardan derlemeye ve güncel tutmaya özen gösteririz; ancak oranlar ve kampanya koşulları önceden haber verilmeksizin değişebilir. Bilgilerin eksiksiz, hatasız veya güncel olduğu garanti edilmez ve bu bilgilere dayanılarak verilen kararlardan doğabilecek zararlardan PuanPusula sorumlu tutulamaz. Hata fark edersen lütfen <a href="/iletisim.html">bize bildir</a>.</p>
    <h2>Bağımsızlık ve marka hakları</h2>
    <p>PuanPusula bağımsız bir platformdur; hiçbir bankanın, kart programının veya kurumun resmi sitesi değildir ve bunlarla bağlantılı değildir. Sitede geçen Bonus, Maximum/MaxiPuan, Worldpuan, Axess/chip-para, Paraf/ParafPara, Bankkart ve benzeri adlar ilgili sahiplerinin markalarıdır ve yalnızca bilgilendirme amacıyla anılır.</p>
    <h2>Reklam ve satış ortaklığı</h2>
    <p>Sitede ileride reklam veya satış ortaklığı bağlantıları yer alabilir. Bu tür içerikler açıkça “Reklam” ya da “Sponsorlu” olarak etiketlenir ve hesaplama sonuçlarını etkilemez. Şu anda sitede ücretli yerleşim veya satış ortaklığı bağlantısı bulunmamaktadır.</p>
    <h2 style="margin-top:16px">Değişiklikler</h2>
    <p style="margin-bottom:0">Bu koşullar güncellenebilir; güncel metin her zaman bu sayfada yayımlanır.</p>
  </div>
`,
});

dosyalar["kvkk-aydinlatma.html"] = sayfa({
  dosya: "kvkk-aydinlatma.html",
  baslik: "KVKK Aydınlatma Metni ve Çerez Bilgisi | PuanPusula",
  aciklama: "PuanPusula KVKK aydınlatma metni ve çerez kullanımı hakkında bilgi.",
  yol: [["Tüm araçlar", "/"], ["KVKK aydınlatma metni", "/kvkk-aydinlatma.html"]],
  icerik: `
  <h1>KVKK aydınlatma metni ve çerez bilgisi</h1>
  <p class="lead">Son güncelleme: ${TARIH_TR}</p>
  <div class="card">
    <h2>Hangi verileri işliyoruz?</h2>
    <p>PuanPusula'da üyelik yoktur. Hesaplama araçlarına girdiğin değerler yalnızca tarayıcında işlenir ve sunucularımıza gönderilmez. Bazı araçlar (ör. “Tüm puanlarım”) kolaylık için bu değerleri yalnızca kendi tarayıcının yerel depolamasında saklar; tarayıcı verilerini silerek bunları istediğin zaman kaldırabilirsin.</p>
    <p>Bize e-posta ile ulaşırsan, e-posta adresin ve mesajın yalnızca talebini yanıtlamak amacıyla, yasal saklama süreleri boyunca işlenir; üçüncü kişilerle paylaşılmaz.</p>
    <h2>Teknik hizmet sağlayıcılar</h2>
    <p>Site GitHub Pages üzerinde barındırılır; yazı tipleri Google Fonts üzerinden yüklenir. Bu hizmetler, sayfanın sunulması için teknik olarak IP adresi gibi bağlantı bilgilerini işleyebilir. İlgili hizmetlerin kendi gizlilik politikaları geçerlidir.</p>
    ${ANALITIK_METNI ? `<h2>Ziyaretçi istatistikleri</h2><p>${ANALITIK_METNI}</p>` : ""}
    <h2>Çerezler</h2>
    <p>PuanPusula şu anda reklam veya takip çerezi kullanmamaktadır. İleride reklam hizmetleri eklenirse bu metin güncellenecek ve gerekiyorsa açık rızan istenecektir.</p>
    <h2>Hakların</h2>
    <p style="margin-bottom:0">6698 sayılı KVKK'nın 11. maddesi kapsamındaki taleplerin için <a href="mailto:${EPOSTA}">${EPOSTA}</a> adresine yazabilirsin.</p>
  </div>
  <p class="uyari">Bu metin genel bilgilendirme amaçlı hazırlanmıştır; hukuki uygunluk için bir uzman tarafından incelenmesi önerilir.</p>
`,
});

dosyalar["gizlilik.html"] = sayfa({
  dosya: "gizlilik.html",
  baslik: "Gizlilik Politikası | PuanPusula",
  aciklama: "PuanPusula gizlilik politikası.",
  noindex: true,
  icerik: `
  <h1>Gizlilik Politikası</h1>
  <div class="card">
    <p style="margin-top:0">PuanPusula'daki hesaplamalar tamamen senin tarayıcında yapılır. Girdiğin rakamlar bize veya başka bir sunucuya gönderilmez; bazı araçlar (örneğin kart puanlarım) kolaylık için bu rakamları yalnızca kendi tarayıcında saklar. Kart numarası, banka şifresi gibi bilgiler hiçbir zaman istenmez.</p>
    <p>Sitenin yazı tipi Google Fonts üzerinden yüklenir; bu sırada tarayıcın Google sunucularına bağlanır. Site GitHub Pages üzerinde barındırılır.</p>
    ${ANALITIK_METNI ? `<p>${ANALITIK_METNI}</p>` : ""}
    <p>Sorularını <a href="mailto:${EPOSTA}">${EPOSTA}</a> adresine iletebilirsin.</p>
    <p>Sitede ileride Google AdSense reklamları gösterilebilir. Google ve iş ortakları, ilgi alanına uygun reklam göstermek için çerez kullanabilir. Kişiselleştirilmiş reklamları <a href="https://adssettings.google.com" rel="noopener">Google Reklam Ayarları</a> üzerinden kapatabilirsin.</p>
    <p style="margin-bottom:0">Sitedeki bilgiler bilgilendirme amaçlıdır ve yatırım veya finansal tavsiye değildir. PuanPusula hiçbir bankayla bağlantılı değildir.</p>
  </div>
`,
});

/* ---------- Yaz ---------- */
for (const [ad, icerik] of Object.entries(dosyalar)) {
  fs.writeFileSync(path.join(SITE, ad), icerik, "utf8");
}
const indexlenen = Object.keys(dosyalar).filter((d) => d !== "gizlilik.html" && d !== "404.html");
fs.writeFileSync(
  path.join(SITE, "sitemap.xml"),
  `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${indexlenen.map((d) => `  <url><loc>${ALAN}${d === "index.html" ? "" : d}</loc><lastmod>${BUGUN}</lastmod></url>`).join("\n")}
</urlset>
`,
  "utf8"
);
console.log("Üretildi:", Object.keys(dosyalar).join(", "), "+ sitemap.xml");
