import clsx from "clsx";

interface Match {
  info: {
    game_datetime: number;
    queueId: number;
    participants: {
      puuid: string;
      placement: number;
      traits: any[];
      units: any[];
    }[];
  };
  metadata: {
    match_id: string;
  };
}

interface RankedPlacementsProps {
  stats: {
    totalMatches: number;
    top1Count: number;
    top4Count: number;
    averagePlacement: string;
    queueId: number | null;
  } | null;
  matches: Match[] | null;
  puuid: string;
}

export default function RankedPlacements({ stats, matches, puuid }: RankedPlacementsProps) {
  if (!stats || !matches) {
    return (
      <div className="text-center p-4 text-blue-500">
        Đang tải thống kê xếp hạng...
      </div>
    );
  }

  const displayedMatches = matches.slice(0, 20);
  const { totalMatches, top1Count, top4Count, averagePlacement, queueId } = stats;
  const mode = queueId === 1100 ? "Ranked" : queueId === 1160 ? "Double Up" : queueId === 1090 ? "Normal" : "All";

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-2">
        <div className="font-extrabold">Recent {totalMatches} Games ({mode})</div>
        <div className="grid grid-cols-10 gap-1 h-15">
          {displayedMatches.map((match, index) => {
            const playerInfo = match.info.participants.find((p) => p.puuid === puuid);
            if (!playerInfo) return null;

            const placement = playerInfo.placement;

            return (
              <button
                key={match.metadata.match_id || index}
                className={clsx(
                  "w-7 h-7 rounded-md text-gray-400 font-bold border-2 border-gray-400 hover:opacity-80 focus:outline-none",
                  placement === 1 && "border-yellow-500 text-yellow-500",
                  placement === 2 && "border-pink-500 text-pink-500",
                  placement === 3 && "border-sky-500 text-sky-500",
                  placement === 4 && "border-green-500 text-green-500"
                )}
              >
                {placement}
              </button>
            );
          })}
        </div>
      </div>
      <div className="flex gap-3 justify-center">
        <div className="flex flex-col justify-center items-center bg-slate-800 rounded-lg py-1 px-2">
          <span className="bg-gradient-to-r from-blue-500 to-purple-500 text-transparent bg-clip-text font-black text-xl">
            {averagePlacement}
          </span>
          <span>Avg.</span>
        </div>
        <div className="flex flex-col justify-center items-center bg-slate-800 rounded-lg py-1 px-2">
          <span className="bg-gradient-to-r from-blue-500 to-purple-500 text-transparent bg-clip-text font-black text-xl">
            {top4Count}
          </span>
          <span>Top 4</span>
        </div>
        <div className="flex flex-col justify-center items-center bg-slate-800 rounded-lg py-1 px-2">
          <span className="bg-gradient-to-r from-blue-500 to-purple-500 text-transparent bg-clip-text font-black text-xl">
            {top1Count}
          </span>
          <span>Won</span>
        </div>
      </div>
    </div>
  );
}