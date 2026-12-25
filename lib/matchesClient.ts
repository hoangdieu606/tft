// Hai khung (hồ sơ và lịch sử đấu) dùng chung một lượt gọi /api/matches
const cache = new Map<string, { at: number; data: Promise<any> }>();

export function getMatches(region: string, puuid: string, queueId: number | null) {
  const url = `/api/matches?region=${region}&puuid=${puuid}&queueId=${queueId || ""}&count=10`;
  const hit = cache.get(url);
  if (hit && Date.now() - hit.at < 60_000) return hit.data;

  const data = fetch(url).then(async (response) => {
    const result = await response.json().catch(() => null);
    if (!response.ok || !result || result.error) {
      throw new Error(`Không tải được lịch sử đấu (mã ${response.status}). ${result?.error ?? ""}`);
    }
    return result;
  });
  data.catch(() => cache.delete(url));
  cache.set(url, { at: Date.now(), data });
  return data;
}
