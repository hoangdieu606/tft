import clsx from "clsx";
import { Champion, Item, Trait } from "@/lib/types";
import HexagonIcons from "./HexagonIcons";

interface ChessBoardProps {
  finalComp: Array<{
    boardIndex: number;
    apiName: string;
    items: string[];
    stars?: number;
  }>;
  championsMap: Record<string, Champion>;
  itemsMap: Record<string, Item>;
  traitsMap: Record<string, Trait>;
  anomaliedChampions?: string[];
}

export default function ChessBoard({
  finalComp,
  championsMap,
  itemsMap,
  traitsMap,
  anomaliedChampions,
}: ChessBoardProps) {
  return (
    <div className="chess-board grid grid-cols-7 grid-rows-4 gap-[0.5vmin] justify-center items-center max-w-3xl mx-auto">
      {Array.from({ length: 28 }).map((_, index) => {
        const comp = finalComp.find((obj) => obj.boardIndex === index);
        const row = Math.floor(index / 7);
        const staggerClass =
          row % 2 === 0 ? "-translate-x-[3vmin]" : "translate-x-[3vmin]";

        return (
          <div
            key={index}
            className={clsx(
              "flex justify-center items-center transform mb-2 md:mb-4 w-[12vmin] aspect-square",
              staggerClass,
              !comp && "bg-[#2a2a2a] [clip-path:polygon(50%_0%,_95%_25%,_95%_75%,_50%_100%,_5%_75%,_5%_25%)]"
            )}
          >
            {comp && (
              <div key={comp.boardIndex} className="w-full aspect-square">
                <HexagonIcons
                  apiName={comp.apiName}
                  championsMap={championsMap}
                  items={comp.items}
                  itemsMap={itemsMap}
                  traitsMap={traitsMap}
                  stars={comp.stars}
                  styleHasItem="-bottom-5 md:-bottom-6 text-[8px] md:text-xs"
                  styleNotItem="-bottom-3 md:-bottom-5 text-[8px] md:text-xs"
                  anomaliedChampions={anomaliedChampions}
                />
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
