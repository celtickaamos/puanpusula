/* PuanPusula site denetimi: node _kaynak/denetim.js
 * İç bağlantılar, h1 sayısı, title/description uzunluğu, canonical, og, alt etiketi, sitemap tutarlılığı */
const fs = require("fs");
const path = require("path");
const KOK = path.join(__dirname, "..");
const html = fs.readdirSync(KOK).filter((f) => f.endsWith(".html") && !/^google[0-9a-f]+\.html$/.test(f));
const sorun = [];
const CF = (JSON.parse(fs.readFileSync(path.join(__dirname, "ayarlar.json"), "utf8")).cloudflareAnalyticsToken || "").trim();
const varMi = (h) => {
  const p = h.split("#")[0].split("?")[0];
  if (!p || p === "/") return true;
  return fs.existsSync(path.join(KOK, p.replace(/^\//, "")));
};
for (const f of html) {
  const t = fs.readFileSync(path.join(KOK, f), "utf8");
  const h1 = (t.match(/<h1[\s>]/g) || []).length;
  if (h1 !== 1) sorun.push(`${f}: ${h1} adet h1`);
  const title = (t.match(/<title>([^<]*)<\/title>/) || [])[1] || "";
  if (title.length > 70) sorun.push(`${f}: başlık uzun (${title.length})`);
  const desc = (t.match(/name="description" content="([^"]*)"/) || [])[1] || "";
  if (!desc) sorun.push(`${f}: description yok`);
  else if (desc.length > 165) sorun.push(`${f}: description uzun (${desc.length})`);
  if (!/noindex/.test(t) && !/rel="canonical"/.test(t)) sorun.push(`${f}: canonical yok`);
  if (!/og:image/.test(t)) sorun.push(`${f}: og:image yok`);
  for (const m of t.matchAll(/href="([^"]+)"/g)) {
    const h = m[1];
    if (/^(https?:|mailto:|#|data:)/.test(h)) continue;
    if (!varMi(h)) sorun.push(`${f}: kırık bağlantı → ${h}`);
  }
  for (const m of t.matchAll(/src="([^"]+)"/g)) if (!/^https?:/.test(m[1]) && !varMi(m[1])) sorun.push(`${f}: eksik dosya → ${m[1]}`);
  if (/<img(?![^>]*alt=)/.test(t)) sorun.push(`${f}: alt etiketi olmayan görsel`);
  if (CF && !t.includes(CF)) sorun.push(`${f}: Cloudflare analitik etiketi yok`);
}
const sm = fs.readFileSync(path.join(KOK, "sitemap.xml"), "utf8");
for (const m of sm.matchAll(/<loc>https:\/\/puanpusula\.com\.tr\/([^<]*)<\/loc>/g)) if (m[1] && !fs.existsSync(path.join(KOK, m[1]))) sorun.push(`sitemap: olmayan sayfa → ${m[1]}`);
if (!fs.existsSync(path.join(KOK, "robots.txt"))) sorun.push("robots.txt yok");
console.log(`${html.length} sayfa denetlendi, ${sorun.length} sorun:`);
sorun.forEach((s) => console.log(" - " + s));
