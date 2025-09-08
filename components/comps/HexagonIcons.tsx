import clsx from "clsx";
import { StarIcon } from "@heroicons/react/16/solid";
import { Champion, Item, Trait } from "@/lib/types";
import IconTooltip from "../IconTooltip";
import { ChampionCard } from "../champions/ChampionCard";
import ItemCard from "../items/ItemCard";
import Hexagon from "./Hexagon";

interface HexagonIconsProps {
  apiName: string;
  championsMap: Record<string, Champion>;
  items: string[];
  itemsMap?: Record<string, Item>;
  traitsMap: Record<string, Trait>;
  stars?: number;
  isTooltip?: boolean;
  styleHasItem?: string;
  styleNotItem?: string;
  sizeHexagon?: string;
  isPlayer?: boolean;
  anomaliedChampions?: Record<string, string>[];
}

function HexagonIcons({
  apiName,
  championsMap,
  items,
  itemsMap = {},
  traitsMap,
  stars,
  isTooltip = true,
  styleHasItem = "-bottom-6 md:-bottom-6",
  styleNotItem = "-bottom-5 md:-bottom-5",
  sizeHexagon,
  isPlayer = false,
  anomaliedChampions,
}: HexagonIconsProps) {
  switch (apiName) {
    case "tft15_leesin":
      apiName = "TFT15_LeeSin";
      break;
    case "tft15_smolder":
      apiName = "TFT15_Smolder";
      break;
    case "tft15_rammus":
      apiName = "TFT15_Rammus";
      break;
    case "tft15_kogmaw":
      apiName = "TFT15_KogMaw";
      break;
  }

  const champ = championsMap[apiName] ?? {};

  if (!champ) {
    console.log(`${apiName} not found`);
    return;
  }

  const itemLength = items.length;
  return (
    <div
      className={clsx(
        `champ-cost-${champ.cost} flex relative text-xs`,
        sizeHexagon ? sizeHexagon : "w-full aspect-square",
        anomaliedChampions &&
          champ &&
          (anomaliedChampions||[]).some(obj=>obj.apiName === champ.apiName) &&
          "[filter:drop-shadow(0_0_2px_var(--color-lime-400))_drop-shadow(0_0_4px_var(--color-lime-400))]"
      )}
    >
      {(stars === 3 || stars === 4) && (
        <div
          className={clsx(
            "absolute h-[22%] flex justify-center items-center -top-1 left-2/4 -translate-x-1/2 -skew-x-[12deg] text-xs px-1 rounded-sm z-10",
            stars === 3 &&
              "bg-yellow-500 [box-shadow:0_0_10px_2px_#ffc10766] w-[72%]",
            stars === 4 &&
              "bg-teal-400 [box-shadow:0_0_10px_2px_#28cd5766] w-[78%]"
          )}
        >
          {Array.from({ length: stars }).map((_, i) => (
            <StarIcon key={i} className={clsx("text-black size-4")} />
          ))}
        </div>
      )}
      {isPlayer && stars === 2 && (
        <div
          className={clsx(
            "absolute h-[18%] flex justify-center items-center -top-1 left-2/4 -translate-x-1/2 -skew-x-[8deg] text-xs px-1 z-10 bg-gray-400 rounded-sm"
          )}
        >
          <StarIcon className="text-black h-2 w-2" />
          <StarIcon className="text-black h-2 w-2" />
        </div>
      )}

      {isTooltip ? (
        <IconTooltip
          tooltipContent={
            <ChampionCard champion={champ} traitsMap={traitsMap} />
          }
        >
          <Hexagon iconSize={90} imageSrc={champ.icon} name={champ.name} />
        </IconTooltip>
      ) : (
        <Hexagon iconSize={90} imageSrc={champ.icon} name={champ.name} />
      )}

      {itemLength > 0 && (
        <div className="absolute -bottom-2 flex z-10 w-full h-[30%] justify-center text-center select-none">
          {items.map((item, index) => {
            const itemData = itemsMap[item];
            if (!itemData) {
              console.log(`${item} not found`);
              return;
            }
            return isTooltip ? (
              <IconTooltip
                key={index}
                tooltipContent={
                  <ItemCard item={itemData} itemsMap={itemsMap} />
                }
              >
                <Hexagon
                  iconSize={30}
                  imageSrc={itemData.icon}
                  name={itemData.name}
                  className={clsx(
                    itemLength === 3 && index === 0 && "-mt-2",
                    itemLength === 3 && index === 2 && "-mt-2"
                  )}
                />
              </IconTooltip>
            ) : (
              <Hexagon
                key={index}
                iconSize={30}
                imageSrc={itemData.icon}
                name={itemData.name}
                className={clsx(
                  itemLength === 3 && index === 0 && "-mt-2",
                  itemLength === 3 && index === 2 && "-mt-2"
                )}
              />
            );
          })}
        </div>
      )}
      {!isPlayer && (
        <div
          className={clsx(
            "absolute left-2/4 -translate-x-1/2 whitespace-nowrap z-10 [text-shadow:0px_0px_10px_black,0px_0px_10px_black,0px_0px_10px_black] pointer-events-none",
            itemLength > 0 ? styleHasItem : styleNotItem
          )}
        >
          {champ.name}
        </div>
      )}
    </div>
  );
}

export default HexagonIcons;
