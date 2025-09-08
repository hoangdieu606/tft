import Image from "next/image";
import { Augment } from "@/lib/types";
import {
  AugmentCardStyles,
  augmentCardTooltipStyles,
} from "@/lib/allCardStyles";
import parse from "html-react-parser";

interface AugmentCardProps {
  augment: Augment;
  styles?: AugmentCardStyles;
}

export default function AugmentCard({
  augment,
  styles = augmentCardTooltipStyles,
}: AugmentCardProps) {
  const { icon, name, desc, tier2, tags } = augment ?? {};
  if (!name || !icon) {
    return "augment undefined";
  }
  return (
    <div
      className={`tier-${tier2} flex rounded-lg p-4 gap-4 ${styles.container}`}
    >
      <div className="flex items-center justify-center flex-col gap-2">
        <Image
          src={icon}
          alt={name}
          width={styles.iconSize}
          height={styles.iconSize}
          className="max-w-none"
        />
        <span className="tier-color font-black">{tier2}</span>
      </div>
      <div className="flex flex-col gap-2">
        <div className="font-black text-base">{name}</div>
        <div className="flex flex-wrap gap-2">
          {(tags || [])
            .filter((stage) => ["2-1", "3-2", "4-2"].includes(stage))
            .map((stage, index) => (
              <span
                key={index}
                className="rounded-lg px-3 py-0.5 text-xs font-bold bg-white/10"
              >
                {stage}
              </span>
            ))}
        </div>
        <div className="font-bold text-xs opacity-90">{parse(desc)}</div>
      </div>
    </div>
  );
}
