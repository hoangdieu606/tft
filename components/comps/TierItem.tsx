import { Link } from "@/i18n/navigation";
import Hexagon from "@/components/comps/Hexagon";
import { Guide, Champion, Item, Augment } from "@/lib/types";
import {
  ArrowUpCircleIcon,
  ArrowDownCircleIcon,
  PlusCircleIcon,
} from "@heroicons/react/24/outline";
import Tooltip from "@mui/material/Tooltip";
import parse from "html-react-parser";
import { getLocale } from "next-intl/server";
import { getCommentCounts } from "@/lib/commentCounts";
import clsx from "clsx";
import { ChatBubbleOvalLeftIcon } from "@heroicons/react/24/outline";

interface TierItemProps {
  guide: Guide;
  championsMap: Record<string, Champion>;
  itemsMap: Record<string, Item>;
  augmentsMap: Record<string, Augment>;
  page: string;
}

// Sub-components - Xóa TierBadge

// Sticker
interface StickerProps {
  sticker: number;
}

const Sticker = ({ sticker }: StickerProps) => {
  const style =
    "absolute w-7 h-7 z-10 right-[10px] -top-[2px] flex justify-center items-center";
  let tooltipTitle = "";
  let icon = null;

  if (sticker === 2) {
    tooltipTitle = "Rising";
    icon = (
      <ArrowUpCircleIcon className="absolute inset-0 h-full w-full text-lime-500 fill-[#0f1510]" />
    );
  } else if (sticker === 3) {
    tooltipTitle = "Falling";
    icon = (
      <ArrowDownCircleIcon className="absolute inset-0 h-full w-full text-red-500 fill-[#0f1510]" />
    );
  } else if (sticker === 1) {
    tooltipTitle = "New";
    icon = (
      <PlusCircleIcon className="absolute inset-0 h-full w-full text-yellow-500 fill-[#0f1510]" />
    );
  } else {
    return null;
  }

  return (
    <Tooltip
      title={tooltipTitle}
      placement="top"
      componentsProps={{
        tooltip: {
          sx: {
            backgroundColor: "#0f1510 !important",
            borderRadius: "4px !important",
            border: "1px solid var(--color-slate-800)",
            color: "#fff !important",
            padding: "4px 8px !important",
            fontSize: "0.6875rem !important",
            maxWidth: "300px",
            margin: "2px 2px 4px !important",
            wordWrap: "break-word",
            fontWeight: 500,
          },
        },
      }}
    >
      <div className={style}>{icon}</div>
    </Tooltip>
  );
};

const CommentBadge = ({
  count,
  className,
}: {
  count: number;
  className?: string;
}) => {
  if (count < 1) return null;
  return (
    <div
      className={clsx("absolute -right-1 bottom-0 z-10 h-7 w-7", className)}
      title={`${count} bình luận`}
    >
      <ChatBubbleOvalLeftIcon
        className="absolute inset-0 h-full w-full fill-[#0f1510]"
        strokeWidth={1.75}
        style={{ color: "var(--border-color-cost, #38bdf8)" }}
      />
      <span className="absolute inset-0 flex items-center justify-center pb-[3px] text-[11px] font-bold leading-none text-white">
        {count > 99 ? "99+" : count}
      </span>
    </div>
  );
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

export default async function TierItem({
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
    title,
    metaTitle,
    slug,
    sticker,
  } = guide; // Bỏ destruct tier ra khỏi đây vì không còn dùng tới

  const iconChamp = championsMap[mainChampion?.apiName]?.icon;
  const costChamp = championsMap[mainChampion?.apiName]?.cost;
  const iconItem = itemsMap[mainItem?.apiName]?.icon;
  const nameItem = itemsMap[mainItem?.apiName]?.name;
  const iconAugment = augmentsMap[mainAugment?.apiName]?.icon;
  const nameAugment = augmentsMap[mainAugment?.apiName]?.name;

  const locale = await getLocale();
  const titleLocale = locale === "en" ? metaTitle : title;
  const counts = await getCommentCounts();
const commentCount = counts[`${page}:${slug}`] ?? 0;

  return (
    <Link
      className={`champ-cost-${costChamp} w-[90px] hover:[filter:drop-shadow(0_0_10px_var(--border-color-cost))_drop-shadow(0_0_20px_var(--border-color-cost))] visited:text-purple-600 relative`}
      href={`/${page}/${slug}`}
    >
      <Sticker sticker={sticker} />
      <div className="flex relative w-[90px] h-[90px]">
        <Hexagon
          iconSize={90}
          imageSrc={iconChamp}
          name={titleLocale}
          classNameImage="hover:scale-110"
        />

        {/* Render augment or item, prioritize augment */}
        {iconAugment && <SubItem iconSrc={iconAugment} name={nameAugment} />}
        {iconItem && (
          <SubItem iconSrc={iconItem} name={nameItem} isItem={true} />
        )}
        <CommentBadge count={commentCount} className="-right-1 bottom-0 h-7 w-7" />
      </div>

      <div className="text-center text-xs mt-2.5">{parse(titleLocale)}</div>
    </Link>
  );
}