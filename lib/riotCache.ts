// Lưu tạm kết quả Riot API: Cache API trên Cloudflare, bộ nhớ khi chạy pnpm dev
const memory = new Map<string, { body: string; expires: number }>();

function ttlFor(url: string) {
  if (url.startsWith("https://tft.dakgg.io/")) return 120; // nguồn cập nhật khoảng 2 phút/lần
  if (url.includes("/spectator/")) return 0;
  if (url.includes("/match/v1/matches/by-puuid/")) return 60;
  if (url.includes("/match/v1/matches/")) return 7 * 86400; // trận đã xong không đổi
  if (url.includes("/account/v1/")) return 86400;
  if (url.includes("/summoner/v1/")) return 3600;
  if (url.includes("/league/v1/by-puuid/")) return 120;
  if (url.includes("/league/v1/")) return 300;
  return 0;
}

export async function cachedFetch(url: string, options: RequestInit): Promise<Response> {
  const ttl = ttlFor(url);
  if (!ttl) return fetch(url, options);

  const edge = (globalThis as any).caches?.default;
  if (edge) {
    const hit = await edge.match(url);
    if (hit) return hit;
  } else {
    const hit = memory.get(url);
    if (hit && hit.expires > Date.now()) return new Response(hit.body);
  }

  const response = await fetch(url, options);
  if (!response.ok) return response;

  const body = await response.text();
  const headers = { "Content-Type": "application/json", "Cache-Control": `public, max-age=${ttl}` };
  if (edge) {
    await edge.put(url, new Response(body, { headers }));
  } else {
    if (memory.size > 500) memory.clear();
    memory.set(url, { body, expires: Date.now() + ttl * 1000 });
  }
  return new Response(body, { headers });
}
