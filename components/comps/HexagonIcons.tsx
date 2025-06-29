import clsx from "clsx";
import { StarIcon } from "@heroicons/react/16/solid";
import { Champion, Item, Trait } from "@/lib/types";
import IconTooltip from "../IconTooltip";
import { ChampionCard } from "../champions/ChampionCard";
import ItemCard from "../items/ItemCard";
import Hexagon from "./Hexagon";

interface HexagonIconsProps {
  championSize: number;
  itemSize: number;
  apiName: string;
  championsMap: Record<string, Champion>;
  items: string[];
  itemsMap: Record<string, Item>;
  traitsMap: Record<string, Trait>;
  stars?: number;
  isTooltip?: boolean;
}

function HexagonIcons({
  championSize,
  itemSize,
  apiName,
  championsMap,
  items,
  itemsMap,
  traitsMap,
  stars,
  isTooltip = true,
}: HexagonIconsProps) {
  const champ = championsMap[apiName] ?? {};
  const itemLength = items.length;
  return (
    <div
      className={`post-cost-${champ.cost} flex relative w-full aspect-square`}
    >
      {(stars === 3 || stars === 4) && (
        <div
          className={clsx(
            "absolute h-[22%] flex justify-center items-center -top-[6px] left-2/4 -translate-x-1/2 -skew-x-[8deg] text-xs px-1 z-10",
            stars === 3 && "bg-[#ffc107] [box-shadow:0_0_10px_2px_#ffc10766] w-[75%] ",
            stars === 4 && "bg-[#00ff90] [box-shadow:0_0_10px_2px_#28cd5766] w-[80%]"
          )}
        >
          {Array.from({ length: stars }).map((_, i) => (
            <StarIcon key={i} className={clsx("text-black h-5 w-5")} />
          ))}
        </div>
      )}
      {isTooltip ? (
        <IconTooltip
          tooltipContent={
            <ChampionCard champion={champ} traitsMap={traitsMap} />
          }
        >
          <Hexagon
            iconSize={championSize}
            imageSrc={champ.icon}
            name={champ.name}
          />
        </IconTooltip>
      ) : (
        <Hexagon
          iconSize={championSize}
          imageSrc={champ.icon}
          name={champ.name}
        />
      )}

      {itemLength > 0 && (
        <div className="absolute -bottom-2 left-2/4 -translate-x-1/2 flex z-10 w-full h-[30%] justify-center select-none">
          {items.map((item, index) =>
            isTooltip ? (
              <IconTooltip
                key={index}
                tooltipContent={
                  <ItemCard item={itemsMap[item]} itemsMap={itemsMap} />
                }
              >
                <Hexagon
                  iconSize={itemSize}
                  imageSrc={itemsMap[item]?.icon}
                  name={itemsMap[item]?.name}
                  className={clsx(
                    itemLength === 3 && index === 0 && "-mt-2",
                    itemLength === 3 && index === 2 && "-mt-2"
                  )}
                />
              </IconTooltip>
            ) : (
              <Hexagon
                key={index}
                iconSize={itemSize}
                imageSrc={itemsMap[item]?.icon}
                name={itemsMap[item]?.name}
                className={clsx(
                  itemLength === 3 && index === 0 && "-mt-2",
                  itemLength === 3 && index === 2 && "-mt-2"
                )}
              />
            )
          )}
        </div>
      )}
      <div
        className={clsx(
          "absolute left-2/4 -translate-x-1/2 whitespace-nowrap z-10 [text-shadow:0px_0px_10px_black,0px_0px_10px_black,0px_0px_10px_black] pointer-events-none text-[8px] md:text-xs",
          itemLength > 0 ? "-bottom-4 md:-bottom-6" : "-bottom-3 md:-bottom-5"
        )}
      >
        {champ.name}
      </div>
    </div>
  );
}

export default HexagonIcons;
