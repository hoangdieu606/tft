import { unstable_cache } from "next/cache";
import { PLATFORM_MAP } from "@/lib/leaderboard";
import { ArrowLongUpIcon } from "@heroicons/react/24/outline";
import Image from "next/image";

interface RankCutoffProps {
  region: string;
}

interface CutoffData {
  challengerCutoff: number | null;
  grandmasterCutoff: number | null;
}

interface SpotsFilled {
  [key: string]: {
    challenger: number;
    grandmaster: number;
  };
}

const spotsFilled: SpotsFilled = {
  vn: {
    challenger: 450,
    grandmaster: 900,
  },
  br: {
    challenger: 50,
    grandmaster: 100,
  },
  lan: {
    challenger: 30,
    grandmaster: 60,
  },
  euw: {
    challenger: 200,
    grandmaster: 400,
  },
  me: {
    challenger: 30,
    grandmaster: 60,
  },
  eune: {
    challenger: 100,
    grandmaster: 200,
  },
  jp: {
    challenger: 50,
    grandmaster: 100,
  },
  kr: {
    challenger: 300,
    grandmaster: 600,
  },
  las: {
    challenger: 30,
    grandmaster: 60,
  },
  na: {
    challenger: 250,
    grandmaster: 500,
  },
  oce: {
    challenger: 100,
    grandmaster: 200,
  },
  ru: {
    challenger: 20,
    grandmaster: 40,
  },
  sg: {
    challenger: 50,
    grandmaster: 100,
  },
  tr: {
    challenger: 50,
    grandmaster: 100,
  },
  tw: {
    challenger: 50,
    grandmaster: 100,
  },
};

async function fetchRankCutoffs(region: string): Promise<CutoffData> {
  const platform = PLATFORM_MAP[region.toLowerCase()];
  if (!platform) {
    throw new Error(`Invalid region: ${region}`);
  }

  const riotApiKey = process.env.RIOT_API_KEY;
  if (!riotApiKey) {
    throw new Error("API key is missing");
  }

  let challengerCutoff: number | null = null;
  let grandmasterCutoff: number | null = null;

  try {
    // Lấy danh sách Challenger
    const challengerUrl = `https://${platform}.api.riotgames.com/tft/league/v1/challenger`;
    const challengerResponse = await fetch(challengerUrl, {
      headers: { "X-Riot-Token": riotApiKey },
      // Không cache yêu cầu API
    });
    if (!challengerResponse.ok) {
      throw new Error(
        `Failed to fetch Challenger data: ${challengerResponse.statusText}`
      );
    }
    const challengerData = await challengerResponse.json();
    const challengerEntries = challengerData.entries;

    // Lấy danh sách Grandmaster
    const grandmasterUrl = `https://${platform}.api.riotgames.com/tft/league/v1/grandmaster`;
    const grandmasterResponse = await fetch(grandmasterUrl, {
      headers: { "X-Riot-Token": riotApiKey },
      // Không cache yêu cầu API
    });
    if (!grandmasterResponse.ok) {
      throw new Error(
        `Failed to fetch Grandmaster data: ${grandmasterResponse.statusText}`
      );
    }
    const grandmasterData = await grandmasterResponse.json();
    const grandmasterEntries = grandmasterData.entries;
    const challengerLimit = challengerEntries.length;

    // Tính điểm chuẩn Challenger
    if (challengerLimit > 0) {
      if (challengerLimit < spotsFilled[region].challenger) {
        challengerCutoff = 500;
      } else {
        const combinedChallengerEntries = [
          ...challengerEntries,
          ...grandmasterEntries,
        ].sort((a, b) => b.leaguePoints - a.leaguePoints);

        challengerCutoff =
          combinedChallengerEntries.length > challengerLimit
            ? combinedChallengerEntries[challengerLimit - 1].leaguePoints + 1
            : challengerEntries[challengerEntries.length - 1].leaguePoints + 1;
      }
    }

    // Lấy danh sách Master
    const masterUrl = `https://${platform}.api.riotgames.com/tft/league/v1/master`;
    const masterResponse = await fetch(masterUrl, {
      headers: { "X-Riot-Token": riotApiKey },
      // Không cache yêu cầu API
    });
    if (!masterResponse.ok) {
      throw new Error(
        `Failed to fetch Master data: ${masterResponse.statusText}`
      );
    }
    const masterData = await masterResponse.json();
    const masterEntries = masterData.entries;
    const grandmasterLimit = grandmasterEntries.length;

    // Tính điểm chuẩn Grandmaster
    if (grandmasterLimit > 0) {
      if (grandmasterLimit < spotsFilled[region].grandmaster) {
        grandmasterCutoff = 200;
      } else {
        const combinedGrandmasterEntries = [
          ...grandmasterEntries,
          ...masterEntries,
        ].sort((a, b) => b.leaguePoints - a.leaguePoints);

        grandmasterCutoff =
          combinedGrandmasterEntries.length > grandmasterLimit
            ? combinedGrandmasterEntries[grandmasterLimit - 1].leaguePoints + 1
            : grandmasterEntries[grandmasterEntries.length - 1].leaguePoints +
              1;
      }
    }

    return { challengerCutoff, grandmasterCutoff };
  } catch (err: any) {
    console.error("Error in fetchRankCutoffs:", err);
    return { challengerCutoff: null, grandmasterCutoff: null };
  }
}

// Cache kết quả của fetchRankCutoffs trong 12 tiếng
const getRankCutoffs = unstable_cache(
  fetchRankCutoffs,
  ["rank-cutoffs", "region"], // Cache key bao gồm region
  { revalidate: 43200 } // 12 tiếng
);

export default async function RankCutoff({ region }: RankCutoffProps) {
  const { challengerCutoff, grandmasterCutoff } = await getRankCutoffs(region);

  return (
    <div className="flex gap-2 justify-center">
      {grandmasterCutoff !== null && (
        <div className="flex gap-1 px-2 py-1 items-center">
          <Image
            src="/assets/images/grandmaster_solo.avif"
            alt="grandmaster logo"
            width={30}
            height={30}
          />
          <span>
            <span className="font-semibold bg-gradient-to-r from-purple-500 to-blue-500 text-transparent bg-clip-text">
              {grandmasterCutoff}
            </span>{" "}
            LP
          </span>
          <ArrowLongUpIcon className="h-4 w-4" />
        </div>
      )}
      {challengerCutoff !== null && (
        <div className="flex gap-1 px-2 py-1 items-center">
          <Image
            src="/assets/images/challenger_solo.avif"
            alt="challenger logo"
            width={30}
            height={30}
          />
          <span>
            <span className="font-semibold bg-gradient-to-r from-purple-500 to-blue-500 text-transparent bg-clip-text">
              {challengerCutoff}
            </span>{" "}
            LP
          </span>
          <ArrowLongUpIcon className="h-4 w-4" />
        </div>
      )}
      {(grandmasterCutoff === null || challengerCutoff === null) && (
        <p className="text-red-500">Không thể lấy dữ liệu điểm chuẩn</p>
      )}
    </div>
  );
}
