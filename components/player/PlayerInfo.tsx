import Image from "next/image";
import clsx from "clsx";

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

interface PlayerInfoProps {
  account: Account | null;
  summoner: Summoner | null;
  tftRank: RankEntry | undefined;
  isLive: boolean;
  playerRank: number | null;
  region: string;
  stats: {
    total: number;
    topRate: string;
  } | null;
}

export default function PlayerInfo({
  account,
  summoner,
  tftRank,
  isLive,
  playerRank,
  region,
  stats,
}: PlayerInfoProps) {
  const { tier, rank, leaguePoints } = tftRank || {};
  const regionUpperCase = region.toUpperCase();

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-2 items-center">
        <div className="relative w-50 h-50 flex justify-center shrink-0">
          <video
            className="absolute w-full"
            id="background-video"
            loop
            autoPlay
            muted
            playsInline
          >
            <source
              src={`/assets/videos/emblem-wings-magic-${tier?.toLowerCase()}.webm`}
              type="video/webm"
            />
          </video>
          <Image
            src={`/assets/images/wings2_${tier?.toLowerCase()}.avif`}
            alt="Profile Icon"
            width={206}
            height={270}
            className="absolute w-full"
          />
          <Image
            src={`https://ddragon.leagueoflegends.com/cdn/15.15.1/img/profileicon/${summoner?.profileIconId}.png`}
            alt="Profile Icon"
            width={100}
            height={100}
            className="absolute rounded-full w-[40%] bottom-[11.5%]"
          />
        </div>
        <h2 className="text-2xl font-semibold flex gap-2 items-center z-10">
          {account?.gameName}
          {account?.tagLine && (
            <span className="text-gray-500 text-sm"> #{account.tagLine}</span>
          )}
          {isLive && (
            <span className="flex justify-center items-center w-12 h-5 rounded-4xl bg-gradient-to-r from-blue-500 to-violet-500 text-[10px] font-extrabold text-white">
              LIVE
            </span>
          )}
        </h2>
        <p className="z-10">
          {tftRank ? (
            <span>
              <span
                className={clsx(
                  "text-green-500",
                  tier === "CHALLENGER" && "text-rose-500",
                  tier === "GRANDMASTER" && "text-orange-500",
                  tier === "MASTER" && "text-purple-500",
                  tier === "DIAMOND" && "text-blue-500",
                  tier === "EMERALD" && "text-green-500",
                  tier === "PLATINUM" && "text-lime-500",
                  tier === "GOLD" && "text-yellow-500"
                )}
              >
                {tier}{" "}
                {tier !== "CHALLENGER" &&
                  tier !== "GRANDMASTER" &&
                  tier !== "MASTER" &&
                  rank}
              </span>{" "}
              {leaguePoints} LP
            </span>
          ) : (
            "Unrank"
          )}
        </p>
      </div>
      <div className="flex gap-3 justify-center">
        <div className="flex flex-col justify-center items-center bg-slate-800 rounded-lg py-1 px-2">
          <span className="bg-gradient-to-r from-blue-500 to-purple-500 text-transparent bg-clip-text font-black text-xl">
            {stats?.total || 0}
          </span>
          <span>Games</span>
        </div>
        <div className="flex flex-col justify-center items-center bg-slate-800 rounded-lg py-1 px-2">
          <span className="bg-gradient-to-r from-blue-500 to-purple-500 text-transparent bg-clip-text font-black text-xl">
            #{playerRank || "N/A"}
          </span>
          <span>{regionUpperCase}</span>
        </div>
        <div className="flex flex-col justify-center items-center bg-slate-800 rounded-lg py-1 px-2">
          <span className="bg-gradient-to-r from-blue-500 to-purple-500 text-transparent bg-clip-text font-black text-xl">
            {stats?.topRate || "0.0"}%
          </span>
          <span>Top 4%</span>
        </div>
      </div>
    </div>
  );
}