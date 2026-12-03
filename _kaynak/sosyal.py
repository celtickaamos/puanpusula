"""PuanPusula Instagram görselleri (carousel 1080x1350 + hikâye 1080x1920).
Kullanım: python _kaynak/sosyal.py <çıktı_klasörü>
"""
import sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont, ImageFilter

sys.path.insert(0, str(Path(__file__).parent))
from gorseller import ikon, gecis, LACI1, LACI2, TURKUAZ, KEHRIBAR, BEYAZ  # noqa: E402

CIKTI = Path(sys.argv[1] if len(sys.argv) > 1 else "paylasim")
CIKTI.mkdir(parents=True, exist_ok=True)
B = "C:/Windows/Fonts/segoeuib.ttf"
R = "C:/Windows/Fonts/segoeui.ttf"
SOLUK = (185, 200, 224)
f = lambda yol, b: ImageFont.truetype(yol, b)


def zemin(w, h):
    img = gecis(w, h, LACI1, LACI2).convert("RGBA")
    p = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    d = ImageDraw.Draw(p)
    d.ellipse([w - 420, -260, w + 260, 380], fill=TURKUAZ + (100,))
    d.ellipse([-260, h - 360, 340, h + 240], fill=KEHRIBAR + (55,))
    return Image.alpha_composite(img, p.filter(ImageFilter.GaussianBlur(120)))


def sar(d, metin, font, genislik):
    satirlar, s = [], ""
    for k in metin.split():
        t = (s + " " + k).strip()
        if d.textlength(t, font=font) <= genislik:
            s = t
        else:
            satirlar.append(s)
            s = k
    satirlar.append(s)
    return satirlar


def yaz(d, xy, metin, font, renk, genislik, aralik=1.25):
    x, y = xy
    for s in sar(d, metin, font, genislik):
        d.text((x, y), s, font=font, fill=renk)
        y += int(font.size * aralik)
    return y


def logo(img, x, y, boy=64):
    img.alpha_composite(ikon(boy), (x, y))
    d = ImageDraw.Draw(img)
    fl = f(B, int(boy * 0.62))
    d.text((x + boy + 18, y + boy * 0.12), "Puan", font=fl, fill=BEYAZ)
    d.text((x + boy + 18 + d.textlength("Puan", font=fl), y + boy * 0.12), "Pusula", font=fl, fill=TURKUAZ)


def sayfa_no(d, w, h, n, toplam=5):
    for i in range(toplam):
        r = 9
        cx = w / 2 - (toplam - 1) * 16 + i * 32
        d.ellipse([cx - r, h - 45 - r, cx + r, h - 45 + r], fill=KEHRIBAR if i == n else (95, 120, 160))


def madde_kart(img, x, y, w, baslik, alt, renk=TURKUAZ):
    k = Image.new("RGBA", img.size, (0, 0, 0, 0))
    kd = ImageDraw.Draw(k)
    fb, fa = f(B, 44), f(R, 34)
    satir = sar(kd, alt, fa, w - 110)
    h = 40 + 58 + len(satir) * 44 + 26
    kd.rounded_rectangle([x, y, x + w, y + h], radius=28, fill=(255, 255, 255, 22), outline=(255, 255, 255, 50), width=2)
    kd.rounded_rectangle([x, y + 26, x + 8, y + h - 26], radius=4, fill=renk + (255,))
    img.alpha_composite(k)
    d = ImageDraw.Draw(img)
    d.text((x + 50, y + 28), baslik, font=fb, fill=BEYAZ)
    yy = y + 28 + 60
    for s in satir:
        d.text((x + 50, yy), s, font=fa, fill=SOLUK)
        yy += 44
    return y + h + 22


W, H = 1080, 1350

# 1 — Kapak
img = zemin(W, H); d = ImageDraw.Draw(img)
logo(img, 90, 110)
d.text((90, 330), "Bir site yaptım.", font=f(B, 96), fill=BEYAZ)
y = yaz(d, (90, 460), "Günlük hesapların pusulası:", f(B, 60), TURKUAZ, 900)
yaz(d, (90, y + 10), "Maaş, KDV, kredi, kıdem, kira artışı ve kredi kartı puanları için ücretsiz hesaplama araçları.", f(R, 46), SOLUK, 900)
d.text((90, 1040), "Kaydır  →", font=f(B, 44), fill=KEHRIBAR)
sayfa_no(d, W, H, 0)
img.convert("RGB").save(CIKTI / "1-kapak.png")

# 2 — Ne işe yarar
img = zemin(W, H); d = ImageDraw.Draw(img)
logo(img, 90, 90, 52)
d.text((90, 210), "Ne işe yarar?", font=f(B, 78), fill=BEYAZ)
y = 340
y = madde_kart(img, 90, y, 900, "Maaş hesaplama (2026)", "Brütten nete, ay ay. Yıl içinde netin neden düştüğünü görürsün.")
y = madde_kart(img, 90, y, 900, "Kıdem tazminatı, kira artışı", "2026 güncel tavan ve Aralık kira artış oranıyla.", KEHRIBAR)
y = madde_kart(img, 90, y, 900, "KDV, yüzde, kredi taksiti", "Yazdıkça sonuç çıkar, üyelik yok.")
madde_kart(img, 90, y, 900, "Kart puanın kaç TL?", "Bonus, MaxiPuan, Worldpuan, chip-para ve daha fazlası.", KEHRIBAR)
sayfa_no(ImageDraw.Draw(img), W, H, 1)
img.convert("RGB").save(CIKTI / "2-ne-ise-yarar.png")

# 3 — Aralık uyarısı
img = zemin(W, H); d = ImageDraw.Draw(img)
k = Image.new("RGBA", img.size, (0, 0, 0, 0)); kd = ImageDraw.Draw(k)
_ew = ImageDraw.Draw(img).textlength("ARALIK UYARISI", font=f(B, 38))
kd.rounded_rectangle([90, 110, 90 + _ew + 64, 180], radius=35, fill=KEHRIBAR + (255,)); img.alpha_composite(k); d = ImageDraw.Draw(img)
d.text((122, 118), "ARALIK UYARISI", font=f(B, 38), fill=LACI1)
y = yaz(d, (90, 230), "Kart puanların 31 Aralık'ta silinecek mi?", f(B, 72), BEYAZ, 900, 1.15)
y = madde_kart(img, 90, y + 30, 900, "Risk var: MaxiPuan", "2024'te kazanılan MaxiPuanlar 31 Aralık 2026'da silinir.", KEHRIBAR)
y = madde_kart(img, 90, y, 900, "Risk var: kampanya puanları", "Her bankada son günü kampanya metninde yazar.", KEHRIBAR)
madde_kart(img, 90, y, 900, "Standart puanlar süresiz", "Bonus, Worldpuan ve chip-parada normal puanların son kullanma tarihi yok.")
sayfa_no(ImageDraw.Draw(img), W, H, 2)
img.convert("RGB").save(CIKTI / "3-aralik-uyarisi.png")

# 4 — Neden farklı
img = zemin(W, H); d = ImageDraw.Draw(img)
logo(img, 90, 90, 52)
d.text((90, 210), "Neden farklı?", font=f(B, 78), fill=BEYAZ)
y = 340
y = madde_kart(img, 90, y, 900, "Resmi kaynaklı", "Her bilginin yanında bankanın ya da kurumun kaynağı ve tarih var.")
y = madde_kart(img, 90, y, 900, "Kart bilgisi istemez", "Kart numarası, şifre, telefon numarası yok.", KEHRIBAR)
y = madde_kart(img, 90, y, 900, "Üyelik yok, ücretsiz", "Girdiğin rakamlar telefonundan çıkmaz.")
madde_kart(img, 90, y, 900, "Hiçbir şey satmıyor", "Bankalarla bağlantısı olmayan bağımsız bir site.", KEHRIBAR)
sayfa_no(ImageDraw.Draw(img), W, H, 3)
img.convert("RGB").save(CIKTI / "4-neden-farkli.png")

# 5 — Çağrı
img = zemin(W, H); d = ImageDraw.Draw(img)
img.alpha_composite(ikon(180), (W // 2 - 90, 220)); d = ImageDraw.Draw(img)
d.text((W // 2, 470), "Bir dene, fikrini yaz", font=f(B, 70), fill=BEYAZ, anchor="mm")
k = Image.new("RGBA", img.size, (0, 0, 0, 0)); kd = ImageDraw.Draw(k)
kd.rounded_rectangle([140, 570, 940, 690], radius=60, fill=(255, 255, 255, 245)); img.alpha_composite(k); d = ImageDraw.Draw(img)
d.text((W // 2, 630), "puanpusula.com.tr", font=f(B, 60), fill=LACI1, anchor="mm")
d.text((W // 2, 760), "Link profilimde ve hikâyemde", font=f(R, 42), fill=SOLUK, anchor="mm")
yaz(d, (140, 880), "İşine yarayacağını düşündüğün birine gönderirsen çok sevinirim. Hata görürsen de mutlaka söyle.", f(R, 40), BEYAZ, 800)
sayfa_no(d, W, H, 4)
img.convert("RGB").save(CIKTI / "5-link.png")

# Hikâye 1080x1920
SW, SH = 1080, 1920
img = zemin(SW, SH); d = ImageDraw.Draw(img)
logo(img, 90, 180, 72)
y = yaz(d, (90, 420), "Kart puanların 31 Aralık'ta silinecek mi?", f(B, 84), BEYAZ, 900, 1.15)
y = yaz(d, (90, y + 30), "Hepsi değil. Hangilerinin risk altında olduğunu sitemde resmi kaynaklarla anlattım.", f(R, 48), SOLUK, 900)
k = Image.new("RGBA", img.size, (0, 0, 0, 0)); kd = ImageDraw.Draw(k)
kd.rounded_rectangle([90, 1180, 990, 1420], radius=40, outline=(255, 255, 255, 140), width=4)
img.alpha_composite(k); d = ImageDraw.Draw(img)
d.text((SW // 2, 1300), "Link çıkartmasını buraya koy", font=f(R, 40), fill=SOLUK, anchor="mm")
d.text((SW // 2, 1560), "puanpusula.com.tr", font=f(B, 56), fill=KEHRIBAR, anchor="mm")
img.convert("RGB").save(CIKTI / "hikaye.png")
# ---------- Hikâye serisi (4 kare, 1080x1920) ----------
def ilerleme(d, n, toplam=4):
    # Instagram'ın kendi çubuğuyla çakışmasın diye üstte değil, altta ince çizgiler
    gen = (SW - 180 - (toplam - 1) * 12) / toplam
    for i in range(toplam):
        x = 90 + i * (gen + 12)
        d.rounded_rectangle([x, SH - 120, x + gen, SH - 112], radius=4, fill=KEHRIBAR if i <= n else (95, 120, 160))

# Kare 1
img = zemin(SW, SH); d = ImageDraw.Draw(img)
img.alpha_composite(ikon(200), (90, 330)); d = ImageDraw.Draw(img)
d.text((90, 600), "Bir site", font=f(B, 120), fill=BEYAZ)
d.text((90, 740), "yaptım.", font=f(B, 120), fill=BEYAZ)
fl = f(B, 70)
d.text((90, 930), "Puan", font=fl, fill=BEYAZ)
d.text((90 + d.textlength("Puan", font=fl), 930), "Pusula", font=fl, fill=TURKUAZ)
yaz(d, (90, 1040), "Günlük hesapların pusulası. Ücretsiz, üyeliksiz.", f(R, 52), SOLUK, 900)
d.text((90, 1560), "Devamı  →", font=f(B, 50), fill=KEHRIBAR)
ilerleme(d, 0)
img.convert("RGB").save(CIKTI / "hikaye-1.png")

# Kare 2
img = zemin(SW, SH); d = ImageDraw.Draw(img)
logo(img, 90, 200, 60); d = ImageDraw.Draw(img)
d.text((90, 360), "Neler var?", font=f(B, 96), fill=BEYAZ)
y = 520
for bas, alt, renk in [
    ("Maaş hesaplama (2026)", "Brütten nete, ay ay.", TURKUAZ),
    ("Kıdem tazminatı", "2026 güncel tavanla.", KEHRIBAR),
    ("Kira artışı", "Aralık 2026 oranıyla.", TURKUAZ),
    ("KDV, yüzde, kredi", "Yazdıkça sonuç çıkar.", KEHRIBAR),
    ("Kart puanın kaç TL?", "Bonus, MaxiPuan, Worldpuan…", TURKUAZ),
]:
    y = madde_kart(img, 90, y, 900, bas, alt, renk)
ilerleme(ImageDraw.Draw(img), 1)
img.convert("RGB").save(CIKTI / "hikaye-2.png")

# Kare 3
img = zemin(SW, SH); d = ImageDraw.Draw(img)
k = Image.new("RGBA", img.size, (0, 0, 0, 0)); kd = ImageDraw.Draw(k)
_ew = d.textlength("ARALIK UYARISI", font=f(B, 42))
kd.rounded_rectangle([90, 220, 90 + _ew + 70, 300], radius=40, fill=KEHRIBAR + (255,)); img.alpha_composite(k); d = ImageDraw.Draw(img)
d.text((125, 230), "ARALIK UYARISI", font=f(B, 42), fill=LACI1)
y = yaz(d, (90, 360), "Kart puanların 31 Aralık'ta silinecek mi?", f(B, 88), BEYAZ, 900, 1.12)
y = yaz(d, (90, y + 10), "Hepsi değil:", f(B, 56), TURKUAZ, 900)
y = madde_kart(img, 90, y + 20, 900, "Risk var: MaxiPuan", "2024'te kazanılanlar 31 Aralık 2026'da silinir.", KEHRIBAR)
y = madde_kart(img, 90, y, 900, "Risk var: kampanya puanları", "Son günü kampanya metninde yazar.", KEHRIBAR)
madde_kart(img, 90, y, 900, "Standart puanlar süresiz", "Bonus, Worldpuan, chip-para.")
ilerleme(ImageDraw.Draw(img), 2)
img.convert("RGB").save(CIKTI / "hikaye-3.png")

# Kare 4 (link)
img = zemin(SW, SH); d = ImageDraw.Draw(img)
img.alpha_composite(ikon(180), (SW // 2 - 90, 330)); d = ImageDraw.Draw(img)
d.text((SW // 2, 640), "Bir dene,", font=f(B, 96), fill=BEYAZ, anchor="mm")
d.text((SW // 2, 760), "fikrini yaz", font=f(B, 96), fill=BEYAZ, anchor="mm")
d.text((SW // 2, 880), "Resmi kaynaklı tablo ve hesaplayıcılar sitede", font=f(R, 42), fill=SOLUK, anchor="mm")
k = Image.new("RGBA", img.size, (0, 0, 0, 0)); kd = ImageDraw.Draw(k)
kd.rounded_rectangle([90, 1030, 990, 1250], radius=40, outline=(255, 255, 255, 150), width=4)
img.alpha_composite(k); d = ImageDraw.Draw(img)
d.text((SW // 2, 1140), "↓  Bağlantı çıkartması  ↓", font=f(R, 40), fill=SOLUK, anchor="mm")
d.text((SW // 2, 1400), "puanpusula.com.tr", font=f(B, 66), fill=KEHRIBAR, anchor="mm")
ilerleme(d, 3)
img.convert("RGB").save(CIKTI / "hikaye-4.png")

print("Görseller:", CIKTI.resolve())
