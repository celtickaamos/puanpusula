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

  PP.say = function (x, b) {
    return x.toLocaleString("tr-TR", { maximumFractionDigits: b == null ? 2 : b });
  };
  PP.tarihYaz = function (d) {
    return d.toLocaleDateString("tr-TR", { day: "numeric", month: "long", year: "numeric", weekday: "long" });
  };

  /* Genel hesaplayıcı: bloklar = [{baslik, alanlar:[{id,label,tip,ph,opts,deger}], hesap(g)}] */
  PP.arac = function (kap, bloklar) {
    bloklar.forEach(function (b, i) {
      var pre = "b" + i + "_";
      var html = '<section class="card">' + (b.baslik ? "<h2>" + b.baslik + "</h2>" : "") + '<div class="row">';
      b.alanlar.forEach(function (a) {
        var id = pre + a.id, inp;
        if (a.tip === "select") {
          inp = '<select id="' + id + '">' + a.opts.map(function (o) {
            return '<option value="' + o[0] + '"' + (o[0] == a.deger ? " selected" : "") + ">" + o[1] + "</option>";
          }).join("") + "</select>";
        } else if (a.tip === "date") {
          inp = '<input id="' + id + '" type="date">';
        } else if (a.tip === "metin") {
          inp = '<textarea id="' + id + '" rows="3" placeholder="' + (a.ph || "") + '" style="padding:10px;border:1px solid var(--line);border-radius:8px;background:var(--bg);color:var(--text);font:inherit"></textarea>';
        } else {
          inp = '<input id="' + id + '" inputmode="decimal" autocomplete="off" placeholder="' + (a.ph || "") + '">';
        }
        html += '<div class="field"' + (a.tip === "metin" ? ' style="grid-column:1/-1"' : "") + '><label for="' + id + '">' + a.label + "</label>" + inp + "</div>";
      });
      html += '</div><div class="sonuc" aria-live="polite"></div>' +
        '<div class="sonuc-islem" hidden><button type="button" class="kopyala">⧉ Sonucu kopyala</button><button type="button" class="wp">↗ WhatsApp\'ta paylaş</button></div></section>';
      var el = document.createElement("div");
      el.innerHTML = html;
      var card = el.firstChild;
      kap.appendChild(card);
      b.alanlar.forEach(function (a) {
        if (a.tip === "date" && a.bugun) card.querySelector("#" + pre + a.id).valueAsDate = new Date();
      });
      var g = {
        n: function (id) { return PP.oku(card.querySelector("#" + pre + id).value); },
        bos: function (id) { return card.querySelector("#" + pre + id).value.trim() === ""; },
        s: function (id) { return card.querySelector("#" + pre + id).value; },
        d: function (id) { var v = card.querySelector("#" + pre + id).value; return v ? new Date(v + "T00:00:00") : null; }
      };
      var sonR = null, islem = card.querySelector(".sonuc-islem");
      function metin() {
        var baslik = (document.querySelector("h1") || {}).textContent || "PuanPusula";
        return baslik + (b.baslik ? " – " + b.baslik : "") + "\n" +
          sonR.map(function (k) { return k[0] + ": " + String(k[1]).replace(/<[^>]+>/g, ""); }).join("\n") +
          "\n" + location.origin + location.pathname;
      }
      islem.querySelector(".kopyala").addEventListener("click", function () {
        var btn = this, t = metin();
        function ok() { btn.textContent = "✓ Kopyalandı"; setTimeout(function () { btn.textContent = "⧉ Sonucu kopyala"; }, 2000); }
        if (navigator.clipboard) navigator.clipboard.writeText(t).then(ok, function () {}); else { var ta = document.createElement("textarea"); ta.value = t; document.body.appendChild(ta); ta.select(); try { document.execCommand("copy"); ok(); } catch (e) {} ta.remove(); }
      });
      islem.querySelector(".wp").addEventListener("click", function () {
        window.open("https://wa.me/?text=" + encodeURIComponent(metin()), "_blank", "noopener");
      });
      function calis() {
        var r = null;
        try { r = b.hesap(g); } catch (e) { r = null; }
        sonR = r && r.length ? r : null;
        islem.hidden = !sonR;
        card.querySelector(".sonuc").innerHTML = (r && r.length ? r : [["Sonuç", "Değerleri gir", ""]]).map(function (k, j) {
          return '<div class="kutu' + (r && r.length ? "" : " pasif") + '"><div class="etiket">' + k[0] + '</div><div class="deger"' + (j > 0 ? ' style="font-size:20px"' : "") + ">" + k[1] + '</div><div class="alt">' + (k[2] || "") + "</div></div>";
        }).join("");
      }
      card.addEventListener("input", calis);
      card.addEventListener("change", calis);
      calis();
    });
  };

  window.PP = PP;
})();
