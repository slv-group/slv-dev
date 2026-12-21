/**
 * After a production build, tell Bing (and the other IndexNow search engines: Yandex, Seznam,
 * Naver) about every URL in the sitemap so changes are picked up in days, not weeks.
 * ChatGPT's web search draws on Bing's index, so this also helps SLV appear there.
 *
 * - Runs only on Vercel production builds (VERCEL_ENV=production); skipped everywhere else.
 * - Never fails the build: any error is logged and ignored.
 * - The key file public/<key>.txt proves to the search engines that we own the site.
 */
const fs = require("fs");
const path = require("path");

const HOST = "www.slvgroup.co.in";
const ROOT = path.join(__dirname, "..");

async function main() {
  if (process.env.VERCEL_ENV !== "production") {
    console.log("[indexnow] Not a production build — skipping.");
    return;
  }
  const keyFile = fs
    .readdirSync(path.join(ROOT, "public"))
    .find((f) => /^[0-9a-f]{32}\.txt$/.test(f));
  if (!keyFile) return console.warn("[indexnow] No key file in public/ — skipping.");
  const key = keyFile.replace(/\.txt$/, "");
  const sitemap = fs.readFileSync(path.join(ROOT, "public", "sitemap.xml"), "utf8");
  const urlList = Array.from(
    sitemap.matchAll(/<loc>(https:\/\/www\.slvgroup\.co\.in[^<]*)<\/loc>/g),
    (m) => m[1],
  );
  if (urlList.length === 0) return console.warn("[indexnow] Sitemap has no URLs — skipping.");

  const res = await fetch("https://api.indexnow.org/indexnow", {
    method: "POST",
    headers: { "Content-Type": "application/json; charset=utf-8" },
    body: JSON.stringify({ host: HOST, key, keyLocation: `https://${HOST}/${keyFile}`, urlList }),
    signal: AbortSignal.timeout(15000),
  });
  console.log(`[indexnow] Submitted ${urlList.length} URLs → HTTP ${res.status}`);
}

main().catch((err) => console.warn(`[indexnow] Skipped: ${err.message}`));
