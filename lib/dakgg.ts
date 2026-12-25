// Bảng xếp hạng lấy từ tft.dakgg.io (API nội bộ của họ, có thể thay đổi bất cứ lúc nào)
import { cachedFetch } from "./riotCache";
import { PLATFORM_MAP, type Player } from "./leaderboard";

export async function getDakggPage(region: string, queueId: number, page: number) {
  const shard = PLATFORM_MAP[region.toLowerCase()];
  if (!shard) throw new Error(`Khu vực không hợp lệ: ${region}`);
  const url = `https://tft.dakgg.io/api/v1/leaderboards/summoners/${shard}?hl=vi&tier=ALL&queueId=${queueId}&page=${page}`;
  const response = await cachedFetch(url, { headers: { "User-Agent": "Mozilla/5.0 (tftguide.org)" } });
  if (!response.ok) throw new Error(`Nguồn bảng xếp hạng trả mã ${response.status}`);
  const data: any = await response.json();
  if (!Array.isArray(data?.summonerRankings)) throw new Error("Dữ liệu bảng xếp hạng đã đổi định dạng");
  return data;
}

export function toPlayer(p: any, rank: number, region: string): Player {
  return {
    rank,
    gameName: p.gameName,
    tagLine: p.tagLine,
    name: `${p.gameName} #${p.tagLine}`,
    puuid: p.puuid,
    region,
    tier: p.tier,
    lp: p.leaguePoints,
    top4Rate: p.plays ? `${((p.tops / p.plays) * 100).toFixed(1)}%` : "0%",
    games: p.plays,
    wins: String(p.wins),
    top4: p.tops,
    icon: p.profileIconUrl,
    live: false,
  };
}
