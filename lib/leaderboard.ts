
export const PLATFORM_MAP: { [key: string]: string } = {
  vn: "vn2",
  na: "na1",
  kr: "kr",
  br: "br1",
  lan: "la1",
  las: "la2",
  jp: "jp1",
  eune: "eun1",
  euw: "euw1",
  tr: "tr1",
  me: "me1",
  ru: "ru",
  oce: "oc1",
  sg: "sg2",
  tw: "tw2",
};

const REGIONAL_MAP: { [key: string]: string } = {
  na: "americas",
  br: "americas",
  lan: "americas",
  las: "americas",
  kr: "asia",
  jp: "asia",
  eune: "europe",
  euw: "europe",
  tr: "europe",
  me: "europe",
  ru: "europe",
  vn: "sea",
  oce: "sea",
  sg: "sea",
  tw: "sea",
};

export const REGIONAL_MAP_3: { [key: string]: string } = {
  vn: "asia",
  na: "americas",
  kr: "asia",
  br: "americas",
  lan: "americas",
  las: "americas",
  jp: "asia",
  eune: "europe",
  euw: "europe",
  tr: "europe",
  me: "europe",
  ru: "europe",
  oce: "asia",
  sg: "asia",
  tw: "asia",
};

export interface Player {
  rank: number;
  gameName: string;
  tagLine: string;
  name: string;
  puuid: string;
  region: string;
  tier: string;
  lp: number;
  top4Rate: string;
  games: number;
  wins: string;
  top4: number;
  icon: string;
  live: boolean;
}

interface Trait {
  name: string;
  num_units: number;
  style: number;
  tier_current: number;
  tier_total: number;
}

export interface Match {
  info: {
    tft_set_number: number;
    game_datetime: number;
    queueId: number;
    queue_id: number;
    participants: {
      level: number;
      puuid: string;
      placement: number;
      traits: Trait[];
      units: {
        character_id: string;
        itemNames: string[];
        tier: number;
      }[];
    }[];
  };
  metadata: {
    match_id: string;
  };
}

interface Summoner {
  puuid: string;
  profileIconId: number;
  revisionDate: number;
  summonerLevel: number;
}

interface Account {
  puuid: string;
  gameName: string;
  tagLine: string;
}

interface RankEntry {
  puuid: string;
  leagueId: string;
  queueType: string;
  tier: string;
  rank: string;
  leaguePoints: number;
  wins: number;
  losses: number;
  veteran: boolean;
  inactive: boolean;
  freshBlood: boolean;
  hotStreak: boolean;
}

interface ActiveGame {
  gameId: number;
  gameStartTime: number;
}

import { cachedFetch } from "./riotCache";

// Hàm retry để xử lý rate limit
export async function fetchWithRetry(
  url: string,
  options: RequestInit,
  retries = 3,
  delay = 2000
): Promise<Response> {
  for (let i = 0; i < retries; i++) {
    const response = await cachedFetch(url, options);
    if (response.status === 429 && i < retries - 1) {
      console.log(
        `Rate limit hit for ${url}, retrying after ${delay * (i + 1)}ms...`
      );
      await new Promise((resolve) => setTimeout(resolve, delay * (i + 1)));
      continue;
    }
    if (!response.ok && response.status !== 404) {
      console.log(
        `Failed to fetch ${url}: ${response.status} ${response.statusText}`
      );
    }
    return response;
  }
  throw new Error("Max retries reached for rate limit");
}

// Hàm chờ để giới hạn tốc độ yêu cầu
async function delay(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function getTFTLeaderboard(
  region: string,
  start: number = 0,
  count: number = 10,
  tier: string = "challenger",
  mode: string = "RANKED_TFT"
): Promise<Player[]> {
  const platform = PLATFORM_MAP[region.toLowerCase()];
  const regionalPlatform = REGIONAL_MAP[region.toLowerCase()];
  const regionalPlatform3 = REGIONAL_MAP_3[region.toLowerCase()];

  if (!platform || !regionalPlatform) {
    throw new Error(`Invalid region: ${region}`);
  }

  const validTiers = ["challenger", "grandmaster", "master"];
  if (!validTiers.includes(tier.toLowerCase())) {
    throw new Error(`Invalid tier: ${tier}`);
  }

  const validModes = ["RANKED_TFT", "RANKED_TFT_DOUBLE_UP"];
  if (!validModes.includes(mode)) {
    throw new Error(`Invalid mode: ${mode}`);
  }

  const riotApiKey = process.env.RIOT_API_KEY;
  if (!riotApiKey) {
    throw new Error("API key is missing");
  }

  try {
    const leagueUrl = `https://${platform}.api.riotgames.com/tft/league/v1/${tier.toLowerCase()}?queue=${mode}`;
    const leagueResponse = await fetchWithRetry(leagueUrl, {
      headers: { "X-Riot-Token": riotApiKey },
    });

    if (!leagueResponse.ok) {
      throw new Error(
        `Riot API trả mã ${leagueResponse.status} khi lấy danh sách ${tier}`
      );
    }
    const leagueData = await leagueResponse.json();

    // Phải xếp theo LP trước rồi mới cắt trang
    const playerDetailsPromises = [...leagueData.entries]
      .sort((a: any, b: any) => b.leaguePoints - a.leaguePoints)
      .slice(start, start + count) // Sử dụng start và count để lấy dữ liệu
      .map(async (player: any) => {
        const summonerUrl = `https://${platform}.api.riotgames.com/tft/summoner/v1/summoners/by-puuid/${player.puuid}`;
        let summonerName = "Unknown Player";
        let profileIconId = 0;

        const summonerResponse = await fetchWithRetry(summonerUrl, {
          headers: { "X-Riot-Token": riotApiKey },
        });

        if (summonerResponse.ok) {
          const summonerData = await summonerResponse.json();
          summonerName = summonerData.name || "Unknown Player";
          profileIconId = summonerData.profileIconId || 0;
        }

        const accountUrl = `https://${regionalPlatform3}.api.riotgames.com/riot/account/v1/accounts/by-puuid/${player.puuid}`;
        const accountResponse = await fetchWithRetry(accountUrl, {
          headers: { "X-Riot-Token": riotApiKey },
        });

        let gameName = summonerName;
        let tagLine = "";

        if (accountResponse.ok) {
          const accountData = await accountResponse.json();
          gameName = accountData.gameName || summonerName;
          tagLine = accountData.tagLine || "";
        }

        const live = false; // bỏ kiểm tra LIVE để giảm 10 lượt gọi mỗi trang
        const iconUrl = `https://ddragon.leagueoflegends.com/cdn/15.15.1/img/profileicon/${profileIconId}.png`;

        return {
          ...player,
          gameName,
          tagLine,
          icon: iconUrl,
          live,
        };
      });

    const combinedData = await Promise.all(playerDetailsPromises);

    const sortedPlayers = combinedData
      .sort((a: any, b: any) => b.leaguePoints - a.leaguePoints)
      .map((player: any, index: number): Player => {
        const totalGames = player.wins + player.losses;
        const top4Count = player.wins;

        return {
          rank: start + index + 1, // Cập nhật rank dựa trên start
          gameName: player.gameName,
          tagLine: player.tagLine,
          name: `${player.gameName}${
            player.tagLine ? ` #${player.tagLine}` : ""
          }`,
          puuid: player.puuid,
          region: region,
          tier: leagueData.tier,
          lp: player.leaguePoints,
          top4Rate:
            totalGames > 0
              ? ((top4Count / totalGames) * 100).toFixed(1) + "%"
              : "0%",
          games: totalGames,
          wins: "N/A",
          top4: top4Count,
          icon: player.icon,
          live: player.live,
        };
      });

    return sortedPlayers;
  } catch (error) {
    console.error("Error in getTFTLeaderboard:", error);
    throw error instanceof Error ? error : new Error("Failed to fetch TFT leaderboard data");
  }
}

export async function getTFTMatchHistory(
  region: string,
  puuid: string,
  count: number = 20,
  queueId: number | null = null // null để lấy tất cả trận
): Promise<Match[]> {
  const regionalPlatform = REGIONAL_MAP[region.toLowerCase()];
  if (!regionalPlatform) {
    console.log(`Invalid region: ${region}`);
    throw new Error(`Invalid region for match history: ${region}`);
  }

  if (!puuid || puuid.length < 10) {
    console.log(`Invalid puuid: ${puuid}`);
    throw new Error("Invalid puuid");
  }

  const riotApiKey = process.env.RIOT_API_KEY;
  if (!riotApiKey) {
    console.log("API key is missing");
    throw new Error("API key is missing");
  }

  try {
    // Fetch tối đa 1.5 * count match IDs để đảm bảo đủ trận cần thiết
    const maxFetchCount = queueId === 1100 ? Math.ceil(count * 1.5) : count;
    const matchIdsUrl = `https://${regionalPlatform}.api.riotgames.com/tft/match/v1/matches/by-puuid/${puuid}/ids?start=0&count=${maxFetchCount}`;
    const idsResponse = await fetchWithRetry(matchIdsUrl, {
      headers: { "X-Riot-Token": riotApiKey },
      next: { revalidate: 120 },
    });

    if (!idsResponse.ok) {
      console.log(
        `Failed to fetch match IDs for puuid ${puuid} in region ${region}: ${idsResponse.status} ${idsResponse.statusText}`
      );
      return [];
    }

    const matchIds: string[] = await idsResponse.json();

    if (!Array.isArray(matchIds) || matchIds.length === 0) {
      console.log(`No match IDs found for puuid ${puuid} in region ${region}`);
      return [];
    }

    const matches: Match[] = [];
    // Tải song song 5 trận một lượt
    for (let i = 0; i < matchIds.length && matches.length < count; i += 5) {
      const batch = await Promise.all(
        matchIds.slice(i, i + 5).map(async (matchId) => {
          const matchResponse = await fetchWithRetry(
            `https://${regionalPlatform}.api.riotgames.com/tft/match/v1/matches/${matchId}`,
            { headers: { "X-Riot-Token": riotApiKey } }
          );
          return matchResponse.ok ? await matchResponse.json() : null;
        })
      );
      for (const matchData of batch) {
        if (matches.length >= count) break;
        if (!matchData?.info || !matchData.metadata) continue;
        // queueId null = lấy tất cả
        if (queueId === null || matchData.info.queueId === queueId) {
          matches.push(matchData);
        }
      }
    }

    // Sắp xếp theo game_datetime (mới nhất trước)
    return matches
  } catch (error) {
    console.error(
      `Error fetching match history for puuid ${puuid} in region ${region}:`,
      error
    );
    return [];
  }
}

export async function getTFTActiveGame(
  region: string,
  puuid: string
): Promise<ActiveGame | null> {
  const platform = PLATFORM_MAP[region.toLowerCase()];
  if (!platform) {
    throw new Error(`Invalid region: ${region}`);
  }

  const riotApiKey = process.env.RIOT_API_KEY;
  if (!riotApiKey) {
    throw new Error("API key is missing");
  }

  // Thêm độ trễ 100ms trước mỗi yêu cầu
  // await delay(100);

  const activeGameUrl = `https://${platform}.api.riotgames.com/lol/spectator/tft/v5/active-games/by-puuid/${puuid}`;
  const response = await fetchWithRetry(activeGameUrl, {
    headers: { "X-Riot-Token": riotApiKey },
  });

  if (response.status === 404) {
    return null; // Không có trận đấu đang diễn ra
  }

  if (!response.ok) {
    console.log(
      `Failed to fetch active game: ${response.status} ${response.statusText}`
    );
    return null;
  }

  return await response.json();
}

export async function getTFTSummoner(
  region: string,
  puuid: string
): Promise<Summoner> {
  const platform = PLATFORM_MAP[region.toLowerCase()];
  if (!platform) {
    throw new Error(`Invalid region: ${region}`);
  }

  const riotApiKey = process.env.RIOT_API_KEY;
  if (!riotApiKey) {
    throw new Error("API key is missing");
  }

  const summonerUrl = `https://${platform}.api.riotgames.com/tft/summoner/v1/summoners/by-puuid/${puuid}`;
  const response = await fetchWithRetry(summonerUrl, {
    headers: { "X-Riot-Token": riotApiKey },
    next: { revalidate: 120 },
  });

  if (!response.ok) {
    throw new Error(
      `Failed to fetch summoner data: ${response.status} ${response.statusText}`
    );
  }

  return await response.json();
}

export async function getTFTAccount(
  region: string,
  puuid: string
): Promise<Account> {
  const regionalPlatform3 = REGIONAL_MAP_3[region.toLowerCase()];
  if (!regionalPlatform3) {
    throw new Error(`Invalid region: ${region}`);
  }

  const riotApiKey = process.env.RIOT_API_KEY;
  if (!riotApiKey) {
    throw new Error("API key is missing");
  }

  const accountUrl = `https://${regionalPlatform3}.api.riotgames.com/riot/account/v1/accounts/by-puuid/${puuid}`;
  const response = await fetchWithRetry(accountUrl, {
    headers: { "X-Riot-Token": riotApiKey },
    next: { revalidate: 120 },
  });

  if (!response.ok) {
    throw new Error(
      `Failed to fetch account data: ${response.status} ${response.statusText}`
    );
  }

  return await response.json();
}

export async function getTFTRank(
  region: string,
  puuid: string
): Promise<RankEntry[]> {
  const platform = PLATFORM_MAP[region.toLowerCase()];
  if (!platform) {
    throw new Error(`Invalid region: ${region}`);
  }

  const riotApiKey = process.env.RIOT_API_KEY;
  if (!riotApiKey) {
    throw new Error("API key is missing");
  }

  const rankUrl = `https://${platform}.api.riotgames.com/tft/league/v1/by-puuid/${puuid}`;
  const response = await fetchWithRetry(rankUrl, {
    headers: { "X-Riot-Token": riotApiKey },
    next: { revalidate: 120 },
  });

  if (!response.ok) {
    console.log(
      `Failed to fetch rank data: ${response.status} ${response.statusText}`
    );
    return [];
  }

  return await response.json();
}

// Hàm lấy vị trí xếp hạng của người chơi

export async function getPlayerRank(
  region: string,
  puuid: string,
  tier: string,
  mode: string = "RANKED_TFT"
): Promise<any | null> {
  const platform = PLATFORM_MAP[region.toLowerCase()];

  if (!platform) {
    throw new Error(`Invalid region: ${region}`);
  }
  const riotApiKey = process.env.RIOT_API_KEY;
  if (!riotApiKey) {
    throw new Error("API key is missing");
  }

  const tierLower = tier.toLowerCase();
  let rankOffset = 0;

  // Fetch tier hiện tại
  const leagueUrl = `https://${platform}.api.riotgames.com/tft/league/v1/${tierLower}?queue=${mode}`;
  const response = await fetchWithRetry(leagueUrl, {
    headers: { "X-Riot-Token": riotApiKey },
  });

  if (!response.ok) {
    console.log(
      `Failed to fetch league data for ${tierLower}: ${response.status} ${response.statusText}`
    );
    return null;
  }

  const leagueData = await response.json();
  const rank =
    leagueData.entries.findIndex((entry: any) => entry.puuid === puuid);

  if (rank === -1) {
    return "+10.000"; // Không tìm thấy người chơi trong leaderboard
  }


  // Fetch danh sách các tier cao hơn nếu cần
  if (tierLower === "master") {
    // Fetch Challenger
    const challengerUrl = `https://${platform}.api.riotgames.com/tft/league/v1/challenger?queue=${mode}`;
    const challengerResponse = await fetchWithRetry(challengerUrl, {
      headers: { "X-Riot-Token": riotApiKey },
    });
    if (challengerResponse.ok) {
      const challengerData = await challengerResponse.json();
      rankOffset += challengerData.entries.length;
    }

    // Fetch Grandmaster
    const grandmasterUrl = `https://${platform}.api.riotgames.com/tft/league/v1/grandmaster?queue=${mode}`;
    const grandmasterResponse = await fetchWithRetry(grandmasterUrl, {
      headers: { "X-Riot-Token": riotApiKey },
    });
    if (grandmasterResponse.ok) {
      const grandmasterData = await grandmasterResponse.json();
      rankOffset += grandmasterData.entries.length;
    }
  } else if (tierLower === "grandmaster") {
    // Fetch Challenger
    const challengerUrl = `https://${platform}.api.riotgames.com/tft/league/v1/challenger?queue=${mode}`;
    const challengerResponse = await fetchWithRetry(challengerUrl, {
      headers: { "X-Riot-Token": riotApiKey },
    });
    if (challengerResponse.ok) {
      const challengerData = await challengerResponse.json();
      rankOffset += challengerData.entries.length;
    }
  }


  return rank + 1 + rankOffset;


}
