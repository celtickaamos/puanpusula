/*
 * PuanPusula — puan katsayıları
 * ------------------------------------------------------------
 * ÖSYM katsayıları resmi olarak yayımlamaz; her yıl sonuçlara göre
 * değişir. Buradaki değerler kamuya açık hesaplama sitelerinde en yaygın
 * kullanılan ve tam netle 500 puana ulaşan tutarlı settir.
 * Yeni yıl verisi çıktığında YALNIZCA bu dosyayı güncelleyin.
 */
window.KATSAYI = {
  yil: "2026 (tahmini)",

  yks: {
    taban: 100,
    obpCarpan: 0.12,        // OBP = diploma notu x 5, yerleştirmeye katkı = OBP x 0.12
    tytBaraj: 150,          // AYT puan türlerinin hesaplanması için gereken TYT puanı
    tytAytAgirlik: 0.4,     // AYT puan türlerinde TYT'nin ağırlığı
    tyt: [
      { id: "tyt_tr",  ad: "Türkçe",          soru: 40, k: 3.3 },
      { id: "tyt_sos", ad: "Sosyal Bilimler", soru: 20, k: 3.4 },
      { id: "tyt_mat", ad: "Temel Matematik", soru: 40, k: 3.3 },
      { id: "tyt_fen", ad: "Fen Bilimleri",   soru: 20, k: 3.4 }
    ],
    ayt: [
      { id: "ayt_mat", ad: "Matematik",            soru: 40, k: 3.0,  tur: ["say", "ea"] },
      { id: "ayt_fiz", ad: "Fizik",                soru: 14, k: 2.85, tur: ["say"] },
      { id: "ayt_kim", ad: "Kimya",                soru: 13, k: 3.07, tur: ["say"] },
      { id: "ayt_biy", ad: "Biyoloji",             soru: 13, k: 3.07, tur: ["say"] },
      { id: "ayt_ede", ad: "Türk Dili ve Edebiyatı", soru: 24, k: 3.0, tur: ["ea", "soz"] },
      { id: "ayt_ta1", ad: "Tarih-1",              soru: 10, k: 2.8,  tur: ["ea", "soz"] },
      { id: "ayt_co1", ad: "Coğrafya-1",           soru: 6,  k: 3.33, tur: ["ea", "soz"] },
      { id: "ayt_ta2", ad: "Tarih-2",              soru: 11, k: 2.91, tur: ["soz"] },
      { id: "ayt_co2", ad: "Coğrafya-2",           soru: 11, k: 2.91, tur: ["soz"] },
      { id: "ayt_fel", ad: "Felsefe Grubu",        soru: 12, k: 3.0,  tur: ["soz"] },
      { id: "ayt_din", ad: "Din Kültürü",          soru: 6,  k: 3.33, tur: ["soz"] }
    ],
    ydt: { id: "ydt", ad: "Yabancı Dil (YDT)", soru: 80, k: 3.0 }
  },

  kpss: {
    // Tahmini doğrusal model: P3 ≈ sabit + toplamNet x egim (en fazla 100)
    // Son yılların net–puan tablolarına göre ayarlanmıştır, ±3 puan sapabilir.
    sabit: 42.5,
    egim: 0.47,
    gy: [
      { id: "gy_tr",  ad: "Türkçe",    soru: 30 },
      { id: "gy_mat", ad: "Matematik", soru: 30 }
    ],
    gk: [
      { id: "gk_tar", ad: "Tarih",       soru: 27 },
      { id: "gk_cog", ad: "Coğrafya",    soru: 18 },
      { id: "gk_vat", ad: "Vatandaşlık", soru: 9 },
      { id: "gk_gun", ad: "Güncel Bilgiler", soru: 6 }
    ]
  }
};
