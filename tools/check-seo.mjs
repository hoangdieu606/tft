// Run against a local Next.js server: node tools/check-seo.mjs
import assert from "node:assert/strict";

const origin = "https://tftguide.org";
const local = process.argv[2] ?? "http://127.0.0.1:3000";

async function read(path) {
  const response = await fetch(new URL(path, local), {
    redirect: "manual",
    headers: { "User-Agent": "Googlebot" },
  });
  assert.equal(response.status, 200, path);
  return response.text();
}

assert.ok((await read("/robots.txt")).includes("Sitemap: " + origin + "/sitemap.xml"));
const xml = await read("/sitemap.xml");
const paths = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(([, url]) => {
  assert.equal(new URL(url).origin, origin);
  return new URL(url).pathname;
});
const urls = new Set(paths);
assert.equal(urls.size, paths.length, "Duplicate sitemap URLs");
for (const path of paths) {
  assert.match(path, /^\/(en|vi)(\/|$)/);
  assert.ok(urls.has((path.startsWith("/en") ? "/vi" : "/en") + path.slice(3)), path);
}
console.log(urls.size, "unique paired sitemap URLs");

const guide = paths.find(path => /^\/en\/tierlist\/[^/]+$/.test(path));
assert.ok(guide, "Missing comp guides");
for (const path of ["/en", "/vi", "/en/builder", "/en/tierlist/style/all",
  "/en/tierlist-items/radiants", "/vi/tierlist-items/radiants", "/en/patch-notes",
  guide, guide.replace("/en/", "/vi/")]) {
  assert.ok(urls.has(path), path);
  const html = await read(path);
  assert.match(html, /<title>[^<]+<\/title>/, path);
  assert.match(html, /<meta name="description" content="[^"]+"/, path);
  assert.doesNotMatch(html, /<meta name="robots" content="[^"]*noindex/i, path);
  assert.equal(html.match(/<link rel="canonical"/g)?.length, 1, path);
  assert.ok(html.includes(`rel="canonical" href="${origin}${path}"`), path);
  for (const lang of ["en", "vi", "x-default"]) {
    const target = origin + (lang === "vi" ? "/vi" : "/en") + path.slice(3);
    assert.ok(html.toLowerCase().includes(`hreflang="${lang}" href="${target.toLowerCase()}"`), path);
  }
  console.log("OK", path);
}
