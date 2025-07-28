"use client";

import { useState } from "react";
import clsx from "clsx";
import Image from "next/image";
import HexagonIcons from "@/components/comps/HexagonIcons";
import {
  ChevronDoubleDownIcon,
  ChevronDoubleUpIcon,
} from "@heroicons/react/20/solid";
import Link from "next/link";

interface MatchDetailsProps {
  match: any;
  summoner: any;
  playerInfo: any;
  staticData: {
    championsMap: Record<string, any>;
    traitsMap: Record<string, any>;
    itemsMap: Record<string, any>;
  };
  chibiData: Record<string, string>;
  region: string;
}

export default function MatchDetails({
  match,
  playerInfo,
  staticData,
  chibiData,
  region,
}: MatchDetailsProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [loadingStates, setLoadingStates] = useState<Record<string, boolean>>({}); // Trạng thái tải cho từng puuid

  // Sắp xếp participants theo placement
  const sortedParticipants = [...match.info.participants].sort(
    (a, b) => a.placement - b.placement
  );

  // Hàm xử lý khi nhấp vào Link
  const handleLinkClick = (puuid: string) => {
    setLoadingStates((prev) => ({ ...prev, [puuid]: true }));
  };

  return (
    <>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="absolute top-0 md:top-8 right-0 p-2"
      >
        {isOpen ? (
          <ChevronDoubleUpIcon className="h-6 w-6 text-gray-500" />
        ) : (
          <ChevronDoubleDownIcon className="h-6 w-6 text-gray-500" />
        )}
      </button>
      {isOpen && (
        <div className="flex flex-col gap-4 bg-slate-800 p-4 rounded-lg">
          {sortedParticipants.map(
            (
              {
                puuid,
                level,
                placement,
                riotIdGameName,
                units,
                companion,
              }: {
                puuid: string;
                level: number;
                placement: number;
                riotIdGameName: string;
                units: any;
                companion: { content_ID: string };
              },
              index: number
            ) => (
              <div
                key={index}
                className={clsx(
                  "flex flex-col items-start md:flex-row gap-4 md:items-center",
                  index > 0 && "mt-3 pt-3 border-t border-slate-950"
                )}
              >
                <div className="flex gap-4 items-center">
                  <div className="flex gap-4 items-center">
                    <div
                      className={clsx(
                        "w-6 h-6 rounded-md text-gray-400 font-bold border-2 border-gray-400 hover:opacity-80 focus:outline-none text-xl flex items-center justify-center shrink-0",
                        placement === 1 && "border-yellow-500 text-yellow-500",
                        placement === 2 && "border-pink-500 text-pink-500",
                        placement === 3 && "border-sky-500 text-sky-500",
                        placement === 4 && "border-green-500 text-green-500"
                      )}
                    >
                      {placement}
                    </div>
                    <div className="flex gap-1 items-center">
                      <div className="w-8 h-8 rounded-full overflow-hidden relative">
                        <Image
                          src={
                            chibiData[companion?.content_ID] ??
                            "/default-chibi.png"
                          }
                          alt="chibi"
                          width={44}
                          height={44}
                          className="object-cover w-full h-full"
                        />
                      </div>
                      <span className="w-4 h-4 rounded-full border border-gray-400 text-sm flex items-center justify-center">
                        {level}
                      </span>
                    </div>
                  </div>
                  <Link
                    href={`/matches/${region}/${puuid}`}
                    className={clsx(
                      "w-30 truncate text-sm hover:text-lime-500 hover:underline",
                      playerInfo.puuid === puuid &&
                        "text-lime-500 font-semibold"
                    )}
                    onClick={() => handleLinkClick(puuid)}
                  >
                    {loadingStates[puuid] ? (
                      <span>
                        <span className="animate-spin">⏳</span> Loading...
                      </span>
                    ) : (
                      riotIdGameName
                    )}
                  </Link>
                </div>
                <div className="flex gap-2 flex-wrap">
                  {units.map((obj: any, index: number) => (
                    <HexagonIcons
                      key={index}
                      apiName={obj.character_id}
                      items={obj.itemNames.filter(
                        (item: any) => item !== "TFT_Item_EmptyBag"
                      )}
                      championsMap={staticData.championsMap}
                      traitsMap={staticData.traitsMap}
                      itemsMap={staticData.itemsMap}
                      stars={obj.tier}
                      isPlayer={true}
                      sizeHexagon="w-10 h-10"
                      isTooltip={false}
                    />
                  ))}
                </div>
              </div>
            )
          )}
        </div>
      )}
    </>
  );
}