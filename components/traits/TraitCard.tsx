import Image from "next/image";
import clsx from "clsx";
import { Champion, Trait } from "@/lib/types";
import IconTooltip from "../IconTooltip";
import { ChampionCard } from "../champions/ChampionCard";
import {
  championCardTooltipStyles,
  TraitCardStyles,
  traitCardTooltipStyles,
} from "@/lib/allCardStyles";
import parse from "html-react-parser";

interface TraitCardProps {
  trait: Trait;
  championsMap: Record<string, Champion>;
  traitsMap?: Record<string, Trait>;
  styles?: TraitCardStyles;
}

export default function TraitCard({
  trait,
  championsMap,
  traitsMap,
  styles = traitCardTooltipStyles,
}: TraitCardProps) {
  const { icon, name, desc, champions, type } = trait ?? {};
  if (!name) {
    return "trait undefined";
  }
  return (
    <div
      className={clsx(
        `trait-${type} overflow-hidden border-2`,
        styles.container,
        type === "origin" ? "border-yellow-300" : "border-pink-400"
      )}
    >
      <div
        className={clsx(
          "flex justify-start items-center gap-2 text-gray-900 font-black p-2",
          type === "origin" ? "bg-yellow-300" : "bg-pink-400"
        )}
      >
        <Image
          src={icon}
          alt={name}
          width={styles.traitIconSize}
          height={styles.traitIconSize}
          className="filter brightness-[0.1] invert-0"
        />
        <div className={styles.nameText}>{name}</div>
      </div>
      <div className={styles.padding}>
        <div className="flex flex-wrap gap-2 pb-4">
          {champions.length > 0
            ? champions.map(
                (champApi) =>
                  championsMap[champApi] &&
                  (traitsMap ? (
                    <IconTooltip
                      key={champApi}
                      tooltipContent={
                        <ChampionCard
                          champion={championsMap[champApi]}
                          traitsMap={traitsMap}
                          styles={championCardTooltipStyles}
                        />
                      }
                      className={`champ-cost-${championsMap[champApi].cost}`}
                    >
                      <Image
                        src={championsMap[champApi].icon}
                        alt={championsMap[champApi].name}
                        width={styles.champIconSize}
                        height={styles.champIconSize}
                        className="champ-border rounded-lg"
                      />
                    </IconTooltip>
                  ) : (
                    <div
                      key={championsMap[champApi].id}
                      className={`champ-cost-${championsMap[champApi].cost}`}
                    >
                      <Image
                        src={championsMap[champApi].icon}
                        alt={championsMap[champApi].name}
                        width={styles.champIconSize}
                        height={styles.champIconSize}
                        className="champ-border rounded-lg"
                      />
                    </div>
                  ))
              )
            : null}
        </div>
        <div>
          <p className="font-bold text-xs opacity-80">{parse(desc)}</p>
        </div>
      </div>
    </div>
  );
}
