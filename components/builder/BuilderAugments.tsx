import { Augment } from "@/lib/types";
import Image from "next/image";
import clsx from "clsx";
import IconTooltip from "../IconTooltip";
import AugmentCard from "../augments/AugmentCard";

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

  return (
    <div className="fixed inset-0 top-12 max-w-5xl m-auto z-30 p-2 md:p-4 bg-gray-800">
      <div className="flex flex-col gap-4">
        <div className="flex justify-between">
          <h3 className="text-lg font-bold">
            <span className="mr-1">Select Augments</span>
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
            selectedAugsLen === 8 && "bg-green-700"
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
        <div className="flex flex-col gap-4 p-2 md-p4">
          <div className="flex gap-1">
            {["silver", "gold", "prism"].map((label) => (
              <button
                key={label}
                onClick={() => onFilterClick(label)}
                className={clsx(
                  "px-2 py-1 rounded-full text-xs font-semibold hover:bg-green-500 transition-colors uppercase",
                  filter === label && "bg-green-600 text-white shadow"
                )}
              >
                {label}
              </button>
            ))}
          </div>
          <div className="rounded-2xl h-[68vh] pt-2 pb-8 overflow-y-auto">
            <div className="grid grid-cols-[repeat(auto-fill,minmax(44px,1fr))] md:grid-cols-[repeat(auto-fill,minmax(60px,1fr))] gap-2">
              {listAugments.map((aug, index) => {
                const isSelected = selectedAugments.some(
                  (a) => a.apiName === aug.apiName
                );
                return (
                  <div
                    key={index}
                    className={clsx(
                      `tier-${aug.tier2} text-[10px] text-center cursor-pointer`,
                      isSelected && "border-2  border-(--tier-color) rounded-md"
                    )}
                    onClick={() => onAugmentClick(aug)}
                  >
                    <IconTooltip tooltipContent={<AugmentCard augment={aug} />}>
                      <Image
                        src={aug.icon}
                        width={60}
                        height={60}
                        alt={aug.name}
                      />

                      <span>{aug.name}</span>
                    </IconTooltip>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
