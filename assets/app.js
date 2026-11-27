/* PuanPusula — ortak yardımcılar */
(function () {
  "use strict";
  var PP = {};

  PP.tl = function (x) {
    return x.toLocaleString("tr-TR", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + " TL";
  };
  PP.sayi = function (x) {
    return x.toLocaleString("tr-TR", { maximumFractionDigits: 0 });
  };
  /* "12.500" veya "12500,5" gibi Türkçe yazımı sayıya çevirir */
  PP.oku = function (s) {
    if (s == null) return 0;
    s = String(s).trim().replace(/\s/g, "");
    if (s.indexOf(",") > -1) s = s.replace(/\./g, "").replace(",", ".");
    else if (/^\d{1,3}(\.\d{3})+$/.test(s)) s = s.replace(/\./g, "");
    var v = parseFloat(s);
    return isNaN(v) || v < 0 ? 0 : v;
  };
  PP.bul = function (id) {
    return (window.PROGRAMLAR || []).filter(function (p) { return p.id === id; })[0];
  };

  /* Tek program hesaplayıcı: kap içine form çizer */
  PP.hesaplayici = function (kap, secili) {
    var progs = window.PROGRAMLAR;
    var opts = progs.map(function (p) {
      return '<option value="' + p.id + '"' + (p.id === secili ? " selected" : "") + ">" + p.ad + "</option>";
    }).join("");
    kap.innerHTML =
      '<div class="row">' +
      '<div class="field"><label for="hp-prog">Puan türü</label><select id="hp-prog">' + opts + "</select></div>" +
      '<div class="field"><label for="hp-miktar">Puan miktarı</label><input id="hp-miktar" inputmode="decimal" autocomplete="off" placeholder="örn. 12.500"></div>' +
      "</div>" +
      '<div class="sonuc" aria-live="polite"><div class="kutu"><div class="etiket">TL karşılığı</div><div class="deger" id="hp-sonuc">0,00 TL</div><div class="alt" id="hp-alt"></div></div></div>';
    var sel = kap.querySelector("#hp-prog"), inp = kap.querySelector("#hp-miktar");
    function guncelle() {
      var p = PP.bul(sel.value), m = PP.oku(inp.value);
      kap.querySelector("#hp-sonuc").textContent = PP.tl(m * p.deger);
      kap.querySelector("#hp-alt").textContent =
        (p.deger === 1 ? "1 " + p.birim + " = 1 TL" : PP.sayi(1 / p.deger) + " " + p.birim + " = 1 TL") +
        (p.dogrulama === "yaygin" ? " · yaygın kabul gören oran, bankanızdan teyit edin" : "");
    }
    sel.addEventListener("change", guncelle);
    inp.addEventListener("input", guncelle);
    guncelle();
  };

  window.PP = PP;
})();
