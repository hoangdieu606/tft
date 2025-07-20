// "use client";

import Image from "next/image";
import { Augment } from "@/lib/types";
import clsx from "clsx";
import IconTooltip from "../IconTooltip";
import AugmentCard from "../augments/AugmentCard";

function AugmentItem({
  augment,
  isSelected,
  onAugmentClick,
  className,
}: {
  augment: Augment;
  isSelected: boolean;
  onAugmentClick: (augment: Augment) => void;
  className?: string;
}) {
  const isVisible = !className?.includes("hidden");

  return (
    <div
      className={clsx(
        `tier-${augment.tier2} text-[10px] text-center cursor-pointer`,
        isSelected && "border-2 border-[var(--tier-color)] rounded-md",
        className
      )}
      onClick={() => onAugmentClick(augment)}
    >
      {isVisible ? (
        <IconTooltip tooltipContent={<AugmentCard augment={augment} />}>
          <Image
            src={augment.icon}
            width={60}
            height={60}
            alt={augment.name}
            sizes="(max-width: 768px) 44px, 60px"
            className="cursor-pointer"
          />
          <span>{augment.name}</span>
        </IconTooltip>
      ) : (
        <>
          <Image
            src={augment.icon}
            width={60}
            height={60}
            alt={augment.name}
            sizes="(max-width: 768px) 44px, 60px"
            className="cursor-pointer"
          />
          <span>{augment.name}</span>
        </>
      )}
    </div>
  );
}

export default AugmentItem;