// Run against a local Next.js server: node tools/check-seo.mjs
import assert from "node:assert/strict";

const origin = "https://tftguide.org";
const local = process.argv[2] ?? "http://127.0.0.1:3000";

async function read(path, headers = {}) {
  const response = await fetch(new URL(path, local), {
    redirect: "manual",
    headers: { "User-Agent": "Googlebot", ...headers },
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
function localized(path, lang) {
  const suffix = path.replace(/^\/vi(?=\/|$)/, "");
  if (lang === "vi") return suffix === "/" ? "/vi" : "/vi" + suffix;
  return suffix || "/";
}

for (const path of paths) {
  assert.doesNotMatch(path, /^\/en(\/|$)|\/tierlist\/style\/all$/);
  for (const lang of ["en", "vi"]) assert.ok(urls.has(localized(path, lang)), path);
}
console.log(urls.size, "unique paired sitemap URLs");

async function redirect(path, status, target, headers = {}) {
  const response = await fetch(new URL(path, local), { redirect: "manual", headers });
  assert.equal(response.status, status, path);
  assert.equal(new URL(response.headers.get("location"), local).href, new URL(target, local).href);
}

for (const [from, to] of [
  ["/en", "/"], ["/en/builder", "/builder"], ["/en/tierlist/style/all", "/"],
  ["/tierlist/style/all", "/"], ["/vi/tierlist/style/all", "/vi"],
]) {
  await redirect(from + "?ref=test", 308, to + "?ref=test");
}
const vi = { "Accept-Language": "vi-VN,vi;q=0.9,en;q=0.8" };
await redirect("/?ref=test", 307, "/vi?ref=test", vi);
await redirect("/", 307, "/vi", { "Accept-Language": "en", Cookie: "NEXT_LOCALE=vi" });
assert.match(await read("/", { ...vi, Cookie: "NEXT_LOCALE=en" }), /<html lang="en"/);
console.log("OK redirects and locale preference");

const guide = paths.find(path => /^\/tierlist\/[^/]+$/.test(path));
assert.ok(guide, "Missing comp guides");
const stylePages = ["/vi/tierlist/style/1-Cost-Reroll", "/tierlist/style/Fast-9"].filter(path => urls.has(path));
const aiPages = ["/ai-tier-list", "/vi/ai-tier-list"];
for (const path of aiPages) {
  if (!urls.has(path)) {
    assert.match(await read(path), /<meta name="robots" content="[^"]*noindex/i, path);
  }
}
for (const path of ["/", "/vi", ...aiPages.filter(path => urls.has(path)), "/ai-tft", "/vi/ai-tft", "/vi/champions/cost/1", "/builder", ...stylePages,
  "/tierlist-items/radiants", "/vi/tierlist-items/radiants", "/patch-notes",
  guide, "/vi" + guide]) {
  assert.ok(urls.has(path), path);
  const vietnamese = path === localized(path, "vi");
  const headers = vietnamese ? { Cookie: "NEXT_LOCALE=en" } : { ...vi, Cookie: "NEXT_LOCALE=vi" };
  const html = await read(path, path === "/" ? {} : headers);
  assert.ok(html.includes(`<html lang="${vietnamese ? "vi" : "en"}"`), path);
  if (path === "/" || path === "/vi") {
    assert.ok(html.includes(`href="${localized("/ai-tier-list", vietnamese ? "vi" : "en")}"`));
    assert.ok(html.includes(`href="${vietnamese ? "/vi" : ""}${guide}"`), path);
    assert.ok(html.includes(`href="${localized("/ai-tft", vietnamese ? "vi" : "en")}"`));
    assert.doesNotMatch(html, /href="(?:\/vi)?\/tierlist\/style\/all"/);
  }
  assert.doesNotMatch(html, /<title>[^<]*🪙/);
  assert.match(html, /<title>[^<]+<\/title>/, path);
  assert.match(html, /<meta name="description" content="[^"]+"/, path);
  assert.doesNotMatch(html, /<meta name="robots" content="[^"]*noindex/i, path);
  assert.equal(html.match(/<link rel="canonical"/g)?.length, 1, path);
  assert.ok(html.includes(`rel="canonical" href="${origin}${path}"`), path);
  for (const lang of ["en", "vi", "x-default"]) {
    const target = origin + localized(path, lang);
    assert.ok(html.toLowerCase().includes(`hreflang="${lang}" href="${target.toLowerCase()}"`), path);
  }
  console.log("OK", path);
}
