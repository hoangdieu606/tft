// Các khung trên trang người chơi dùng chung một lượt gọi API
const cache = new Map<string, { at: number; data: Promise<any> }>();

function getJson(url: string, label: string) {
  const hit = cache.get(url);
  if (hit && Date.now() - hit.at < 60_000) return hit.data;

  const data = fetch(url).then(async (response) => {
    const result = await response.json().catch(() => null);
    if (!response.ok || !result || result.error) {
      throw new Error(`${label} (mã ${response.status}). ${result?.error ?? ""}`);
    }
    return result;
  });
  data.catch(() => cache.delete(url));
  cache.set(url, { at: Date.now(), data });
  return data;
}

export const getPlayer = (region: string, puuid: string) =>
  getJson(`/api/player?region=${region}&puuid=${puuid}`, "Không tải được hồ sơ");

export const getMatches = (region: string, puuid: string, queueId: number | null, page = 1) =>
  getJson(
    `/api/matches?region=${region}&puuid=${puuid}&queueId=${queueId || ""}&page=${page}`,
    "Không tải được lịch sử đấu"
  );
