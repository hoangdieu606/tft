import clsx from "clsx";
import Link from "next/link";
import Hexagon from "@/components/comps/Hexagon";
import { DataPageKeys } from "@/lib/dataFilter";
import { Guide, Champion, Item, Augment } from "@/lib/types";
import {
  ArrowUpCircleIcon,
  ArrowDownCircleIcon,
  PlusCircleIcon,
} from "@heroicons/react/24/solid";

interface TierItemProps {
  guide: Guide;
  championsMap: Record<string, Champion>;
  itemsMap: Record<string, Item>;
  augmentsMap: Record<string, Augment>;
  page: DataPageKeys;
}

// Sub-components
interface TierBadgeProps {
  tier: string;
  tierAugment?: string;
}

const TierBadge = ({ tier, tierAugment }: TierBadgeProps) => {
  if (tier !== "X" || !tierAugment) return null;

  return (
    <div
      className={clsx(
        `tier-${tierAugment}`,
        "absolute w-[30px] h-[30px] z-20 right-[10px] -top-[5px]",
        "flex justify-center items-center bg-[var(--tier-color)] rounded-[50%] text-black"
      )}
    >
      {tierAugment}
    </div>
  );
};

// Sticker
interface StickerProps {
  sticker: number;
}

const Sticker = ({ sticker }: StickerProps) => {
  if (sticker === 2) {
    return (
      <div className="absolute w-[30px] h-[30px] z-40 right-[10px] -top-[5px]">
        <ArrowUpCircleIcon className="h-6 w-6 text-lime-500" />
      </div>
    );
  }
  if (sticker === 3) {
    return (
      <div className="absolute w-[30px] h-[30px] z-40 right-[10px] -top-[5px]">
        <ArrowDownCircleIcon className="h-6 w-6 text-red-500" />
      </div>
    );
  }
  if (sticker === 1) {
    return (
      <div className="absolute w-[30px] h-[30px] z-40 right-[10px] -top-[5px]">
        <PlusCircleIcon className="h-6 w-6 text-yellow-400" />
      </div>
    );
  }
  return null;
};

interface SubItemProps {
  iconSrc?: string;
  name?: string;
  isItem?: boolean;
}

const SubItem = ({ iconSrc, name, isItem = false }: SubItemProps) => {
  if (!iconSrc || !name) return null;

  return (
    <div className="flex w-[27px] h-[27px] absolute top-[70px] left-2/4 -translate-x-1/2 m-auto">
      <Hexagon
        iconSize={27}
        imageSrc={iconSrc}
        name={name}
        classNameImage={isItem ? undefined : "bg-black"}
      />
    </div>
  );
};

export default function TierItem({
  guide,
  championsMap,
  itemsMap,
  augmentsMap,
  page,
}: TierItemProps) {
  const {
    mainChampion,
    mainItem,
    mainAugment,
    tier,
    title,
    compSlug,
    sticker,
  } = guide;

  const iconChamp = championsMap[mainChampion?.apiName]?.icon;
  const costChamp = championsMap[mainChampion?.apiName]?.cost;
  const iconItem = itemsMap[mainItem?.apiName]?.icon;
  const nameItem = itemsMap[mainItem?.apiName]?.name;
  const iconAugment = augmentsMap[mainAugment?.apiName]?.icon;
  const tierAugment = augmentsMap[mainAugment?.apiName]?.tier2;
  const nameAugment = augmentsMap[mainAugment?.apiName]?.name;

  return (
    <Link
      className={`champ-cost-${costChamp} w-[90px] hover:[filter:drop-shadow(0_0_10px_var(--border-color-cost))_drop-shadow(0_0_20px_var(--border-color-cost))] visited:text-purple-600 relative`}
      href={`/${page}/${compSlug}`}
    >
      <TierBadge tier={tier} tierAugment={tierAugment} />
      <Sticker sticker={sticker || 0} />
      <div className="flex relative w-[90px] h-[90px]">
        <Hexagon
          iconSize={90}
          imageSrc={iconChamp}
          name={title}
          classNameImage="hover:scale-110"
        />

        {/* Render augment or item, prioritize augment */}
        {iconAugment && <SubItem iconSrc={iconAugment} name={nameAugment} />}
        {iconItem && (
          <SubItem iconSrc={iconItem} name={nameItem} isItem={true} />
        )}
      </div>

      <div className="text-center text-xs mt-2.5">{title}</div>
    </Link>
  );
}
