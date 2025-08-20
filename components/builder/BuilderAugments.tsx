import { Augment } from "@/lib/types";
import clsx from "clsx";
import IconTooltip from "../IconTooltip";
import AugmentCard from "../augments/AugmentCard";
import Image from "next/image";
import FilterAugmentButtons from "./FilterAugmentButtons";
import AugmentList from "./AugmentList";
import { useTranslations } from "next-intl";


interface BuilderAugmentsProps {
  selectedAugments: Augment[];
  listAugments: Augment[];
  onAugmentClick: (augment: Augment) => void;
  onFilterClick: (type: string) => void;
  filter: string;
  onActionButton: (action: string) => void;
}

export default function BuilderAugments({
  selectedAugments,
  listAugments,
  onAugmentClick,
  onFilterClick,
  filter,
  onActionButton,
}: BuilderAugmentsProps) {
  const selectedAugsLen = selectedAugments.length;
  const t = useTranslations("builder.augments");

  return (
    <div className="fixed inset-0 top-12 max-w-5xl m-auto z-30 p-2 md:p-4 bg-gray-800">
      <div className="flex flex-col gap-4">
        <div className="flex justify-between">
          <h3 className="text-lg font-bold">
            <span className="mr-1">{t("SelectAugments")}</span>
            <span className="text-green-600">{selectedAugsLen}</span>
            <span className={clsx(selectedAugsLen === 8 && "text-green-600")}>
              -8
            </span>
          </h3>
          <div className="flex gap-2">
            <button
              className="px-4 rounded-full text-xs font-semibold bg-green-600 text-white shadow"
              onClick={() => onActionButton("clear")}
            >
              Clear
            </button>
            <button
              className="px-4 rounded-full text-xs font-semibold bg-green-600 text-white shadow"
              onClick={() => onActionButton("ok")}
            >
              OK
            </button>
          </div>
        </div>
        <div
          className={clsx(
            "bg-[#0b141e] rounded-4xl min-h-18 md:min-h-20 w-full p-4",
            selectedAugsLen > 0 && "grid grid-cols-[repeat(8,_1fr)]",
            selectedAugsLen === 8 && "bg-slate-950"
          )}
        >
          {selectedAugsLen > 0 ? (
            selectedAugments.map((aug, index) => (
              <IconTooltip
                key={index}
                tooltipContent={<AugmentCard augment={aug} />}
              >
                <Image
                  src={aug.icon}
                  width={44}
                  height={44}
                  alt={aug.name}
                  sizes="(max-width: 768px) 44px, 60px"
                  className="cursor-pointer"
                  onClick={() => onAugmentClick(aug)}
                />
              </IconTooltip>
            ))
          ) : (
            <div className="text-center text-xs">
              Click vào Augment trong danh sách để thêm vào đây (tối đa 8),
              click lần nữa để xoá. Clear để làm sạch, OK để thoát.
            </div>
          )}
        </div>
        <div className="flex flex-col gap-4 p-2 md:p-4">
          <FilterAugmentButtons
            onFilterChange={onFilterClick}
            filter={filter}
          />
          <div className="rounded-2xl h-[68vh] pt-2 pb-8 overflow-y-auto">
            <AugmentList
              augments={listAugments}
              filter={filter}
              selectedAugments={selectedAugments}
              onAugmentClick={onAugmentClick}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
