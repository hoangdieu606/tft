import Image from "next/image";
import { Champion, Trait } from "@/lib/types";
import {
  ChampionCardStyles,
  championCardTooltipStyles,
} from "@/lib/allCardStyles";
import parse from "html-react-parser";

interface ChampionCardProps {
  champion: Champion;
  traitsMap: Record<string, Trait>;
  styles?: ChampionCardStyles;
}

export function ChampionCard({
  champion,
  traitsMap,
  styles = championCardTooltipStyles,
}: ChampionCardProps) {
  const {
    name,
    icon,
    abilityIcon,
    cost,
    traits,
    ability,
    abilityName,
    apiName,
    stats,
  } = champion ?? {};
  if (!name) {
    return "champion undefined";
  }
  const mana = stats ? `${stats.initialMana} / ${stats.mana}` : 0;
  const champTraits = (traits || []).map((name) => traitsMap[name]);

  return (
    <div
      className={`champ-cost-${cost} flex flex-col text-white text-sm rounded-lg overflow-hidden ${styles.container}`}
      aria-labelledby={`champ-${apiName}`}
    >
      <div
        className={`champ-bg flex justify-between items-center font-black ${styles.padding}`}
      >
        <div className={styles.nameText}>{name}</div>
        <span
          className={`flex items-center font-semibold gap-1 ${styles.nameText}`}
        >
          {cost}
          <Image
            src="/assets/images/gold.png"
            alt="gold icon"
            width={20}
            height={20}
            className={styles.goldManaIcon}
          />
        </span>
      </div>
      <div className={styles.padding}>
        <div className="flex justify-between mb-4">
          {icon ? (
            <Image
              src={icon}
              alt={name}
              width={styles.iconSize}
              height={styles.iconSize}
              className={`champ-border rounded-lg ${styles.championIcon}`}
            />
          ) : (
            <span className="text-red-500">Không có icon</span>
          )}
          <div className="flex flex-col gap-1">
            {champTraits.map((trait, index) =>
              trait ? (
                <span key={index} className={`flex items-center gap-1`}>
                  {trait.icon && (
                    <Image
                      src={trait.icon}
                      alt={trait.name}
                      width={18}
                      height={18}
                      className={styles.traitIcon}
                    />
                  )}
                  {trait.name}
                </span>
              ) : (
                <span key={index} className="text-red-500">
                  Trait không tồn tại
                </span>
              )
            )}
          </div>
        </div>
        <div>
          <div className="flex items-center gap-4 mb-4">
            <div>
              <Image
                src={abilityIcon || icon}
                alt={abilityName}
                width={styles.iconAbilitySize}
                height={styles.iconAbilitySize}
                className={`${styles.abilityIcon} rounded-lg`}
              />
            </div>
            <div>
              <div className="font-bold">{abilityName}</div>
              <div className="flex items-center gap-1 mt-1">
                <Image
                  src="/assets/images/Mana.png"
                  alt="mana"
                  width={16}
                  height={16}
                  className="w-4 h-4"
                />
                {mana}
              </div>
            </div>
          </div>
          <div className="font-bold text-xs opacity-80">{parse(ability)}</div>
        </div>
      </div>
    </div>
  );
}
