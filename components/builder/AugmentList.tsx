import { Augment } from "@/lib/types";
import clsx from "clsx";
import AugmentItem from "./AugmentItem";

// Server Component: Render tất cả augments và sử dụng Tailwind CSS để hiển thị/ẩn
function AugmentList({
  augments,
  filter,
  selectedAugments,
  onAugmentClick,
}: {
  augments: Augment[];
  filter: string;
  selectedAugments: Augment[];
  onAugmentClick: (augment: Augment) => void;
}) {
  // Chuyển filter thành class Tailwind (ví dụ: filter-silver, filter-gold)
  const filterClass = `filter-${filter.toLowerCase()}`;

  return (
    <div className={clsx("augments-container", filterClass)}>
      <div className="grid grid-cols-[repeat(auto-fill,minmax(44px,1fr))] md:grid-cols-[repeat(auto-fill,minmax(60px,1fr))] gap-2">
        {augments.map((aug) => (
          <AugmentItem
            key={aug.id}
            augment={aug}
            isSelected={selectedAugments.some((a) => a.apiName === aug.apiName)}
            onAugmentClick={onAugmentClick}
            className={clsx(
              `augment-${aug.tier}`,
              aug.tier === filter ? "block" : "hidden"
            )}
          />
        ))}
      </div>
    </div>
  );
}

export default AugmentList;
