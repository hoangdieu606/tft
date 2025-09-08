import Image from "next/image";
import clsx from "clsx";
import { Item } from "@/lib/types";
import StatsDisplay from "./StatsDisplay";
import { ItemCardStyles, itemCardTooltipStyles } from "@/lib/allCardStyles";
import parse from "html-react-parser";

interface ItemCardProps {
  item: Item;
  itemsMap: Record<string, Item>;
  styles?: ItemCardStyles;
}

export default function ItemCard({
  item,
  itemsMap,
  styles = itemCardTooltipStyles,
}: ItemCardProps) {
  const { name, icon, type, desc, tier, composition, stats } =
    item ?? {};
  if (!name || !icon) {
    return "item undefined";
  }
  const itemComps = composition?.length
    ? composition.map((compoApi) => itemsMap[compoApi])
    : [];
  const itemCompIcon1 = itemComps[0]?.icon
    ? itemComps[0]?.icon
    : "/assets/images/icon-unknown.png";
  const itemCompName1 = itemComps[0]?.name ? itemComps[0]?.name : "unknow";
  const itemCompIcon2 = itemComps[1]?.icon
    ? itemComps[1]?.icon
    : "/assets/images/icon-unknown.png";
  const itemCompName2 = itemComps[1]?.name ? itemComps[1]?.name : "unknow";

  return (
    <div className={`tier-${tier} flex rounded-lg ${styles.container}`}>
      <div className="flex flex-col items-center gap-2 justify-around">
        <Image
          src={icon}
          alt={name}
          width={styles.IconSize}
          height={styles.IconSize}
          className={clsx(
            "rounded-lg max-w-none",
            type === "craftables" && "border border-[var(--tier-color)]"
          )}
        />

        <span className="tier-color font-black">{tier}</span>
        {itemComps.length > 0 && (
          <span className="flex flex-col items-center p-1 gap-0.5 rounded-sm bg-white/10">
            <span>
              <Image
                src={itemCompIcon1}
                alt={itemCompName1}
                width={styles.compIconSize}
                height={styles.compIconSize}
                className="max-w-none"
              />
            </span>
            <span>+</span>
            <span>
              <Image
                src={itemCompIcon2}
                alt={itemCompName2}
                width={styles.compIconSize}
                height={styles.compIconSize}
              />
            </span>
          </span>
        )}
      </div>
      <div className="flex flex-col gap-2">
        <div className="flex flex-col gap-1">
          <div>
            <div className="font-black text-base">{name}</div>
          </div>
          <StatsDisplay stats={stats} />
        </div>
        <div className="font-bold text-xs opacity-80">{parse(desc)}</div>
      </div>
    </div>
  );
}
