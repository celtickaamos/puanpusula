/* PuanPusula — ortak yardımcılar */
(function () {
  "use strict";

  var PP = {};

  PP.yuvarla = function (x, b) {
    var m = Math.pow(10, b == null ? 2 : b);
    return Math.round(x * m) / m;
  };
  PP.fmt = function (x, b) {
    return PP.yuvarla(x, b == null ? 2 : b).toLocaleString("tr-TR", {
      minimumFractionDigits: b == null ? 2 : b,
      maximumFractionDigits: b == null ? 2 : b
    });
  };

  /* Net = Doğru − Yanlış / 4 */
  PP.net = function (d, y) {
    return d - y / 4;
  };

  function sayi(el) {
    var v = parseInt(el.value, 10);
    return isNaN(v) || v < 0 ? 0 : v;
  }

  /* Ders tablosu oluşturur. dersler: [{id, ad, soru}] */
  PP.dersTablosu = function (kap, dersler, onDegis) {
    var html = '<table class="ders"><thead><tr><th>Ders</th>' +
      '<th>Doğru</th><th>Yanlış</th><th class="gizle">Boş</th><th style="text-align:right">Net</th></tr></thead><tbody>';
    dersler.forEach(function (d) {
      html += '<tr data-id="' + d.id + '" data-soru="' + d.soru + '">' +
        '<td class="ders-ad">' + d.ad + '<small>' + d.soru + ' soru</small></td>' +
        '<td><input type="number" inputmode="numeric" min="0" max="' + d.soru + '" aria-label="' + d.ad + ' doğru" data-k="d"></td>' +
        '<td><input type="number" inputmode="numeric" min="0" max="' + d.soru + '" aria-label="' + d.ad + ' yanlış" data-k="y"></td>' +
        '<td class="gizle bos">' + d.soru + '</td>' +
        '<td class="net">0</td></tr>';
    });
    html += "</tbody></table>";
    kap.innerHTML = html;
    // Sekme değişince girilen değerler kaybolmasın
    kap.querySelectorAll("tr[data-id]").forEach(function (tr) {
      tr.querySelectorAll("input").forEach(function (i) {
        var v = bellek[tr.dataset.id + ":" + i.dataset.k];
        if (v) i.value = v;
      });
    });
    PP.netleriOku(kap);
    kap.oninput = function (e) {
      var tr = e.target.closest("tr[data-id]");
      if (tr) tr.querySelectorAll("input").forEach(function (i) { bellek[tr.dataset.id + ":" + i.dataset.k] = i.value; });
      PP.netleriOku(kap);
      if (onDegis) onDegis();
    };
  };
  var bellek = {};

  /* Tablodaki netleri okur, satırları günceller; {id: {d, y, net}} döner */
  PP.netleriOku = function (kap) {
    var sonuc = {};
    kap.querySelectorAll("tr[data-id]").forEach(function (tr) {
      var soru = +tr.dataset.soru;
      var dEl = tr.querySelector('[data-k="d"]');
      var yEl = tr.querySelector('[data-k="y"]');
      var d = sayi(dEl), y = sayi(yEl);
      var hata = d + y > soru;
      dEl.classList.toggle("hata", hata);
      yEl.classList.toggle("hata", hata);
      if (hata) { d = Math.min(d, soru); y = soru - d; }
      var n = Math.max(0, PP.net(d, y));
      tr.querySelector(".net").textContent = PP.fmt(n);
      tr.querySelector(".bos").textContent = soru - d - y;
      sonuc[tr.dataset.id] = { d: d, y: y, net: n };
    });
    return sonuc;
  };

  PP.temizle = function (kap) {
    kap.querySelectorAll("input").forEach(function (i) { i.value = ""; });
    bellek = {};
    PP.netleriOku(kap);
  };

  /* --- Deneme kayıtları (yalnızca bu tarayıcıda saklanır) --- */
  var ANAHTAR = "pp_denemeler_v1";
  PP.denemeler = function () {
    try {
      var v = JSON.parse(localStorage.getItem(ANAHTAR) || "[]");
      return Array.isArray(v) ? v : [];
    } catch (e) { return []; }
  };
  PP.denemeleriYaz = function (liste) {
    try { localStorage.setItem(ANAHTAR, JSON.stringify(liste)); return true; }
    catch (e) { return false; }
  };
  PP.denemeEkle = function (kayit) {
    var l = PP.denemeler();
    kayit.id = Date.now().toString(36);
    kayit.tarih = kayit.tarih || new Date().toISOString().slice(0, 10);
    l.push(kayit);
    return PP.denemeleriYaz(l);
  };

  /* --- Paylaşma --- */
  PP.whatsapp = function (metin) {
    var url = "https://wa.me/?text=" + encodeURIComponent(metin + "\n" + location.href.split("#")[0]);
    window.open(url, "_blank", "noopener");
  };

  PP.bildir = function (el, metin) {
    el.textContent = metin;
    clearTimeout(el._t);
    el._t = setTimeout(function () { el.textContent = ""; }, 3500);
  };

  window.PP = PP;
})();
