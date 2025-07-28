import {
  getTFTMatchHistory,
  getTFTSummoner,
  getTFTAccount,
  getTFTRank,
  getTFTActiveGame,
  getPlayerRank,
} from "@/lib/leaderboard";
import SearchBar from "@/components/leaderboard/SearchBar";
import MatchHistoryTabs from "@/components/player/MatchHistoryTabs";
import PlayerInfo from "@/components/player/PlayerInfo";
import RankedPlacements from "@/components/player/RankedPlacements";
import Image from "next/image";
import clsx from "clsx";
import HexagonIcons from "@/components/comps/HexagonIcons";
import keyBy from "lodash/keyBy";
import MatchDetails from "@/components/player/MatchDetails";
import { cache } from "react";

export const runtime = "edge";

interface MatchHistoryPageParams {
  params: Promise<{
    region: string;
    puuid: string;
  }>;
  searchParams: Promise<{
    tab?: string;
  }>;
}

const modeName: Record<number, string> = {
  1100: "Ranked",
  1160: "Double Up",
  1090: "Normal",
  1130: "Hyperroll",
  1210: "Choncc's Treasure",
  6120: "Pengu's Party",
  0: "Special",
};

async function fetchMatchData(
  region: string,
  puuid: string,
  tab: string | undefined,
  queueId: number | null
) {
  try {
    const [matches, summoner, account, rank, activeGame] = await Promise.all([
      getTFTMatchHistory(region, puuid, 20, queueId),
      getTFTSummoner(region, puuid),
      getTFTAccount(region, puuid),
      getTFTRank(region, puuid),
      getTFTActiveGame(region, puuid),
    ]);

    const isLive = activeGame !== null;
    let playerRank: number | null = null;
    const tftRank = rank.find((r) => r.queueType === "RANKED_TFT");

    if (
      tftRank &&
      ["CHALLENGER", "GRANDMASTER", "MASTER"].includes(
        tftRank.tier.toUpperCase()
      )
    ) {
      playerRank = await getPlayerRank(
        region,
        puuid,
        tftRank.tier.toLowerCase()
      );
    }

    console.log(
      `Matches for puuid ${puuid} in region ${region}: ${matches.length}`
    );
    return {
      matches,
      summoner,
      account,
      rank,
      isLive,
      playerRank,
      error: null,
    };
  } catch (err: unknown) {
    const error =
      err instanceof Error ? err.message : "Không thể tải dữ liệu người chơi";
    console.error(error);
    return {
      matches: [],
      summoner: null,
      account: null,
      rank: [],
      isLive: false,
      playerRank: null,
      error,
    };
  }
}

async function fetchStaticData(tft_set_number?: number, currentSet?: number) {
  // Mặc định sử dụng file dữ liệu hiện tại
  let championsFile = "champions";
  let traitsFile = "traits";
  let itemsFile = "items";

  // Nếu có tft_set_number và currentSet, kiểm tra để chọn file phù hợp
  if (tft_set_number !== undefined && currentSet !== undefined) {
    if (tft_set_number + 1 === currentSet) {
      championsFile = "champions-finally";
      traitsFile = "traits-finally";
      itemsFile = "items-finally";
    } else if (tft_set_number !== currentSet) {
      championsFile = "champions-revival";
      traitsFile = "traits-revival";
      itemsFile = "items-revival";
    }
  }

  try {
    const [championsResponse, traitsResponse, itemsResponse] =
      await Promise.all([
        fetch(`https://tftguide.org/data/auto/${championsFile}.json`),
        fetch(`https://tftguide.org/data/auto/${traitsFile}.json`),
        fetch(`https://tftguide.org/data/auto/${itemsFile}.json`),
      ]);

    // Kiểm tra phản hồi
    if (!championsResponse.ok) {
      throw new Error(
        `Không thể tải tệp ${championsFile}.json: ${championsResponse.statusText}`
      );
    }
    if (!traitsResponse.ok) {
      throw new Error(
        `Không thể tải tệp ${traitsFile}.json: ${traitsResponse.statusText}`
      );
    }
    if (!itemsResponse.ok) {
      throw new Error(
        `Không thể tải tệp ${itemsFile}.json: ${itemsResponse.statusText}`
      );
    }

    const [dataChampions, dataTraits, dataItems] = await Promise.all([
      championsResponse.json(),
      traitsResponse.json(),
      itemsResponse.json(),
    ]);

    const champions = dataChampions?.data || [];
    const traits = dataTraits?.data || [];
    const items = dataItems?.data || [];

    return {
      championsMap: keyBy(champions, "apiName"),
      traitsMap: keyBy(traits, "apiName"),
      itemsMap: keyBy(items, "apiName"),
      set: dataChampions?.set || 0,
    };
  } catch (error) {
    console.error("Lỗi khi tải dữ liệu tĩnh:", error);
    return {
      championsMap: {},
      traitsMap: {},
      itemsMap: {},
      set: 0,
    };
  }
}

const fetchChibiData = cache(async () => {
  try {
    const response = await fetch("https://tftguide.org/data/auto/tft-chibi.json");
    if (!response.ok) {
      throw new Error(
        `Không thể tải tệp tft-chibi.json: ${response.statusText}`
      );
    }
    const data = await response.json();
    return data as Record<string, string>;
  } catch (error) {
    console.error("Lỗi khi tải file tft-chibi.json:", error);
    return {};
  }
});

export default async function MatchHistoryPage({
  params,
  searchParams,
}: MatchHistoryPageParams) {
  const { region, puuid } = await params;
  const { tab } = await searchParams;

  const queueIdMap: { [key: string]: number | null } = {
    all: null,
    ranked: 1100,
    doubleUp: 1160,
    normal: 1090,
  };
  const queueId = queueIdMap[tab || "all"];

  const [matchData, defaultStaticData, chibiData] = await Promise.all([
    fetchMatchData(region, puuid, tab, queueId),
    fetchStaticData(undefined, undefined), // Không cần currentSet ở đây
    fetchChibiData(), // Fetch tft-chibi.json
  ]);

  const { matches, summoner, account, rank, isLive, playerRank, error } =
    matchData;
  const {
    championsMap: defaultChampionsMap,
    traitsMap: defaultTraitsMap,
    itemsMap: defaultItemsMap,
    set: currentSet,
  } = defaultStaticData;

  if (error) {
    return (
      <div className="container mx-auto p-4">
        <SearchBar region={region} />
        <div className="text-center p-10 text-red-500">Lỗi: {error}</div>
      </div>
    );
  }

  const tftRank = rank.find((r) => r.queueType === "RANKED_TFT");

  // Gom nhóm trận đấu theo ngày
  const groupedMatches = matches.reduce((acc, match) => {
    const playerInfo = match.info.participants.find((p) => p.puuid === puuid);
    if (!playerInfo) return acc;

    const date = new Date(match.info.game_datetime).toLocaleDateString("en-US");
    if (!acc[date]) {
      acc[date] = [];
    }

    acc[date].push({ match, playerInfo });
    return acc;
  }, {} as Record<string, { match: any; playerInfo: any }[]>);

  // Tính toán thống kê cho từng nhóm
  const matchGroups = await Promise.all(
    Object.entries(groupedMatches).map(async ([date, group]) => {
      const placements = group.map((item) => item.playerInfo.placement);
      const totalMatches = placements.length;
      const top1Count = placements.filter((p) => p === 1).length;
      const top4Count = placements.filter((p) => p <= 4).length;
      const averagePlacement =
        totalMatches > 0
          ? (placements.reduce((sum, p) => sum + p, 0) / totalMatches).toFixed(
              2
            )
          : "0.00";

      // Lấy dữ liệu tĩnh cho mỗi trận đấu
      const matchesWithStaticData = await Promise.all(
        group.map(async ({ match, playerInfo }) => {
          const tft_set_number = match.info.tft_set_number || 0;
          let staticData = {
            championsMap: defaultChampionsMap,
            traitsMap: defaultTraitsMap,
            itemsMap: defaultItemsMap,
          };

          // Nếu tft_set_number khác currentSet, fetch dữ liệu mới
          if (tft_set_number !== currentSet) {
            console.log("Đang fetch dữ liệu set cũ");
            const newStaticData = await fetchStaticData(
              tft_set_number,
              currentSet
            );
            staticData = {
              championsMap: newStaticData.championsMap,
              traitsMap: newStaticData.traitsMap,
              itemsMap: newStaticData.itemsMap,
            };
          }

          return { match, playerInfo, staticData };
        })
      );

      return {
        date,
        matches: matchesWithStaticData,
        totalMatches,
        top1Count,
        top4Count,
        averagePlacement,
      };
    })
  );

  const HistoryTitle = ({ value, text }: { value: any; text?: string }) => {
    return (
      <div className="flex gap-1 justify-center items-center bg-slate-800 rounded-lg py-1 px-2">
        <span className={clsx(text && "text-lime-500")}>{value}</span>
        <span className="text-gray-300">{text}</span>
      </div>
    );
  };
  // console.log(matchGroups[0]);
  return (
    <div>
      <SearchBar region={region} />
      <MatchHistoryTabs region={region} puuid={puuid} />
      {account && summoner && (
        <div className="mb-6 flex flex-col md:flex-row gap-4 justify-center items-center">
          <PlayerInfo
            account={account}
            summoner={summoner}
            tftRank={tftRank}
            isLive={isLive}
            playerRank={playerRank}
            region={region}
          />
          <RankedPlacements matches={matches} puuid={puuid} queueId={queueId} />
        </div>
      )}
      {matches.length === 0 ? (
        <div className="text-center p-10">
          Không tìm thấy lịch sử trận đấu cho người chơi này
        </div>
      ) : (
        <div className="space-y-6">
          {matchGroups.map(
            ({
              date,
              matches,
              totalMatches,
              top1Count,
              top4Count,
              averagePlacement,
            }) => (
              <div key={date}>
                <div className="font-semibold mb-2 flex flex-wrap gap-2">
                  <HistoryTitle value={date} />
                  <HistoryTitle value={totalMatches} text="Games" />
                  <HistoryTitle value={top1Count} text="Wins" />
                  <HistoryTitle value={top4Count} text="Top 4" />
                  <HistoryTitle value={averagePlacement} text="Avg" />
                </div>
                <div className="space-y-4">
                  {matches.map(({ match, playerInfo, staticData }) => {
                    const placement = playerInfo.placement;
                    const mode = modeName[match.info.queueId || 0];
                    const gameLength = match.info.game_length
                      ? `${(match.info.game_length / 60).toFixed(2)} m`
                      : "N/A";

                    return (
                      <div key={match.metadata.match_id} className="relative">
                        <div
                          className={clsx(
                            "p-4 pt-2 bg-slate-950 text-white rounded-lg border-l-4 border-gray-400",
                            placement === 1 && "border-yellow-500",
                            placement === 2 && "border-pink-500",
                            placement === 3 && "border-sky-500",
                            placement === 4 && "border-green-500"
                          )}
                        >
                          <div className="flex flex-col gap-2">
                            <div className="flex gap-2 items-center">
                              <span className="font-bold">{mode}</span>
                              <span className="text-xs text-gray-400">
                                {gameLength}
                              </span>
                            </div>
                            <div className="flex gap-4 items-center">
                              <div className="flex flex-col md:flex-row gap-4">
                                <div
                                  className={clsx(
                                    "w-10 h-10 rounded-md text-gray-400 font-bold border-2 border-gray-400 hover:opacity-80 focus:outline-none text-3xl flex items-center justify-center shrink-0",
                                    placement === 1 &&
                                      "border-yellow-500 text-yellow-500",
                                    placement === 2 &&
                                      "border-pink-500 text-pink-500",
                                    placement === 3 &&
                                      "border-sky-500 text-sky-500",
                                    placement === 4 &&
                                      "border-green-500 text-green-500"
                                  )}
                                >
                                  {placement}
                                </div>
                                <div className="flex flex-col md:flex-row gap-1 items-center">
                                  <div className="w-11 h-11 relative">
                                    <Image
                                      src={`https://ddragon.leagueoflegends.com/cdn/15.14.1/img/profileicon/${summoner?.profileIconId}.png`}
                                      alt="profileIconId"
                                      width={100}
                                      height={100}
                                      className="rounded-full"
                                    />
                                  </div>
                                  <span className="w-5 h-5 rounded-full border border-gray-400 text-sm flex items-center justify-center">
                                    {playerInfo.level}
                                  </span>
                                </div>
                              </div>
                              <div className="flex gap-2 flex-wrap">
                                {playerInfo.units.map(
                                  (obj: any, index: any) => (
                                    <HexagonIcons
                                      key={index}
                                      apiName={obj.character_id}
                                      items={obj.itemNames.filter(
                                        (item: any) =>
                                          item !== "TFT_Item_EmptyBag"
                                      )}
                                      championsMap={staticData.championsMap}
                                      traitsMap={staticData.traitsMap}
                                      itemsMap={staticData.itemsMap}
                                      stars={obj.tier}
                                      isPlayer={true}
                                      sizeHexagon="w-14 h-14"
                                      isTooltip={false}
                                    />
                                  )
                                )}
                              </div>
                            </div>
                          </div>
                        </div>
                        {/* Detail match */}
                        <MatchDetails
                          match={match}
                          summoner={summoner}
                          playerInfo={playerInfo}
                          staticData={staticData}
                          chibiData={chibiData}
                          region={region}
                        />
                      </div>
                    );
                  })}
                </div>
              </div>
            )
          )}
        </div>
      )}
    </div>
  );
}
