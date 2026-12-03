"""PuanPusula görselleri: uygulama ikonları ve paylaşım görseli.
Kullanım: python araclar/gorseller.py
"""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont, ImageFilter

KOK = Path(__file__).resolve().parent.parent / "assets"
LACI1, LACI2 = (11, 27, 58), (15, 76, 129)
TURKUAZ, KEHRIBAR, BEYAZ = (14, 165, 164), (245, 158, 11), (255, 255, 255)
FONT_B = "C:/Windows/Fonts/segoeuib.ttf"
FONT_R = "C:/Windows/Fonts/segoeui.ttf"


def gecis(w, h, a, b):
    img = Image.new("RGB", (w, h))
    px = img.load()
    for y in range(h):
        for x in range(w):
            t = (x / w + y / h) / 2
            px[x, y] = tuple(int(a[i] + (b[i] - a[i]) * t) for i in range(3))
    return img


def ikon(boyut):
    s = boyut * 4  # kenar yumuşatma için büyük çiz, sonra küçült
    zemin = gecis(s, s, LACI2, LACI1)
    maske = Image.new("L", (s, s), 0)
    ImageDraw.Draw(maske).rounded_rectangle([0, 0, s - 1, s - 1], radius=int(s * 0.22), fill=255)
    img = Image.new("RGBA", (s, s), (0, 0, 0, 0))
    img.paste(zemin, (0, 0), maske)
    d = ImageDraw.Draw(img)
    c, r, w = s / 2, s * 0.27, s * 0.075
    # pusula iğnesi (köşegen): kuzeydoğu ucu turkuaz, güneybatı ucu kehribar
    yan1, yan2 = (c + w, c + w), (c - w, c - w)
    d.polygon([(c + r, c - r), yan1, yan2], fill=TURKUAZ)
    d.polygon([(c - r, c + r), yan1, yan2], fill=KEHRIBAR)
    d.ellipse([c - s * 0.04, c - s * 0.04, c + s * 0.04, c + s * 0.04], fill=BEYAZ)
    return img.resize((boyut, boyut), Image.LANCZOS)


def og():
    w, h = 1200, 630
    img = gecis(w, h, LACI1, LACI2).convert("RGBA")
    parilti = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    pd = ImageDraw.Draw(parilti)
    pd.ellipse([760, -260, 1320, 260], fill=TURKUAZ + (110,))
    pd.ellipse([-200, 470, 300, 860], fill=KEHRIBAR + (60,))
    img = Image.alpha_composite(img, parilti.filter(ImageFilter.GaussianBlur(110)))
    d = ImageDraw.Draw(img)
    img.alpha_composite(ikon(120), (80, 80))
    d.text((222, 92), "Puan", font=ImageFont.truetype(FONT_B, 64), fill=BEYAZ)
    pw = d.textlength("Puan", font=ImageFont.truetype(FONT_B, 64))
    d.text((222 + pw, 92), "Pusula", font=ImageFont.truetype(FONT_B, 64), fill=TURKUAZ)
    d.text((80, 260), "Günlük hesapların pusulası", font=ImageFont.truetype(FONT_B, 68), fill=BEYAZ)
    d.text((80, 360), "Maaş · KDV · Kredi · Kıdem · Kira artışı · Yüzde", font=ImageFont.truetype(FONT_R, 40), fill=(185, 200, 224))
    cip = ImageFont.truetype(FONT_B, 30)
    katman = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    kd = ImageDraw.Draw(katman)
    x = 80
    konumlar = []
    for t in ["Ücretsiz", "Üyeliksiz", "2026 güncel"]:
        tw = d.textlength(t, font=cip)
        kd.rounded_rectangle([x, 470, x + tw + 44, 524], radius=27, fill=(255, 255, 255, 30), outline=(255, 255, 255, 70), width=2)
        konumlar.append((x + 22, 474, t))
        x += tw + 64
    img = Image.alpha_composite(img, katman)
    d = ImageDraw.Draw(img)
    for px, py, t in konumlar:
        d.text((px, py), t, font=cip, fill=BEYAZ)
    d.text((w - 80, h - 70), "puanpusula.com.tr", font=ImageFont.truetype(FONT_B, 32), fill=KEHRIBAR, anchor="ra")
    return img.convert("RGB")


if __name__ == "__main__":
    for b, ad in [(512, "icon-512.png"), (192, "icon-192.png"), (180, "apple-touch-icon.png"), (48, "favicon-48.png")]:
        ikon(b).save(KOK / ad)
    og().save(KOK / "og.png", optimize=True)
    print("Görseller üretildi:", KOK)
