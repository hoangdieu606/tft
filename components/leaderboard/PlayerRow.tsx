"use client";

import Image from "next/image";
import { useRouter } from "@/i18n/navigation";
import { Player } from "@/lib/leaderboard";
import clsx from "clsx";

interface PlayerRowProps {
  player: Player;
}

export default function PlayerRow({ player }: PlayerRowProps) {
  const tier = player.tier;
  const rank = player.rank;
  const router = useRouter();

  const openProfile = async () => {
    const query = new URLSearchParams({ gameName: player.gameName, tagLine: player.tagLine, region: player.region });
    const response = await fetch(`/api/get-puuid?${query}`);
    if (!response.ok) return;
    const { puuid } = await response.json();
    router.push(`/matches/${player.region}/${puuid}`);
  };

  return (
    <tr className="border-b border-gray-800">
      <td className="p-1 md:p-3 text-center font-bold">{rank}</td>
      <td className="p-2 md:py-3 md:px-6 font-medium flex gap-2 items-center">
        <Image
          src={player.icon}
          alt={`${player.gameName} icon`}
          width={40}
          height={40}
          className="rounded-full shadow-md"
        />
        <button
          type="button"
          onClick={openProfile}
          className={clsx(
            "px-1 text-xs md:text-base text-gray-100 hover:text-purple-600 hover:underline truncate",
            rank === 1 &&
              "bg-gradient-to-r from-orange-500 to-green-500 text-transparent bg-clip-text font-black"
          )}
        >
          {player.gameName}{" "}
          <span className="text-gray-400 text-xs">#{player.tagLine}</span>
        </button>
        {player.live && (
          <span className="flex justify-center items-center w-12 h-5 rounded-4xl bg-gradient-to-r from-[#657FFF] to-[#906EFF] text-[10px] font-extrabold text-white">
            LIVE
          </span>
        )}
      </td>
      <td className="py-1 px-2 md:py-3 md:px-4">
        <span className="font-semibold text-xs md:text-sm flex gap-1 md:gap-2 items-center pr-2">
          {tier === "CHALLENGER" ? (
            <Image
              src="/assets/images/challenger_solo.avif"
              alt="challenger logo"
              width={30}
              height={30}
            />
          ) : tier === "GRANDMASTER" ? (
            <Image
              src="/assets/images/grandmaster_solo.avif"
              alt="grandmaster logo"
              width={30}
              height={30}
            />
          ) : tier === "MASTER" ? (
            <Image
              src="/assets/images/master_solo.avif"
              alt="master logo"
              width={30}
              height={30}
            />
          ) : (
            // Hiển thị text cho các tier khác (diamond, emerald, platinum, etc.)
            <span className="text-xs md:text-sm font-bold text-yellow-500">
              {tier.charAt(0).toUpperCase() + tier.slice(1).toLowerCase()}
            </span>
          )}
          <span className="block md:hidden">{tier.charAt(0)}</span>
          <span className="hidden md:block">{tier}</span>
        </span>
      </td>
      <td className="py-1 px-2 md:py-3 md:px-4 font-semibold bg-gradient-to-r from-purple-500 to-blue-500 text-transparent bg-clip-text">
        {player.lp}
      </td>
      <td className="py-1 px-2 md:py-3 md:px-4 text-center font-medium">
        {player.top4Rate}
      </td>
      <td className="py-1 px-2 md:py-3 md:px-4 text-center">{player.top4}</td>
      <td className="py-1 px-2 md:py-3 md:px-4 text-center">{player.games}</td>
    </tr>
  );
}
