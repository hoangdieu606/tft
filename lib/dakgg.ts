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

// Người chơi được nhận diện bằng "Tên-Tag" (puuid của nguồn khác không tra được)
export function parseSlug(slug: string) {
  const i = slug.lastIndexOf("-");
  if (i < 1 || i === slug.length - 1) return null;
  return { gameName: slug.slice(0, i), tagLine: slug.slice(i + 1) };
}

async function dakggSummoner(region: string, slug: string, path: string) {
  const shard = PLATFORM_MAP[region.toLowerCase()];
  if (!shard || !parseSlug(slug)) throw new Error("Không tìm thấy người chơi.");
  const url = `https://tft.dakgg.io/api/v1/summoners/${shard}/${encodeURIComponent(slug)}/${path}`;
  const response = await cachedFetch(url, { headers: { "User-Agent": "Mozilla/5.0 (tftguide.org)" } });
  if (!response.ok) throw new Error(`Không tìm thấy dữ liệu người chơi (mã ${response.status}).`);
  return response.json() as Promise<any>;
}

export const getDakggLeague = (region: string, slug: string, season: string) =>
  dakggSummoner(region, slug, `league-logs?queueId=1100&season=${season}&page=1&size=50&sort=desc`);

export const getDakggMatches = (region: string, slug: string, season: string, queueId: number, page = 1) =>
  dakggSummoner(region, slug, `matches?season=${season}&page=${page}&queueId=${queueId}&size=10`);

export const getDakggOverview = (region: string, slug: string, season: string) =>
  dakggSummoner(region, slug, `overviews?season=${season}`);

// Thứ hạng khu vực: dò trong bảng xếp hạng (top 2000), 5 trang một lượt
export async function getDakggRank(region: string, slug: string, lp: number) {
  const target = slug.toLowerCase();
  for (let first = 1; first <= 20; first += 5) {
    const pages = await Promise.all([0, 1, 2, 3, 4].map((i) => getDakggPage(region, 1100, first + i)));
    for (const [i, data] of pages.entries()) {
      const index = data.summonerRankings.findIndex(
        (p: any) => `${p.gameName}-${p.tagLine}`.toLowerCase() === target
      );
      if (index >= 0) return (first + i - 1) * 100 + index + 1;
    }
    const last = pages[4].summonerRankings.at(-1);
    if (!last || last.leaguePoints < lp - 100) break; // đã đi qua mức điểm của người này
  }
  return null;
}
