import { Augment } from "@/lib/types";
import { memo } from "react";
import clsx from "clsx";
import Image from "next/image";

interface SelectedAugsProps {
  selectedAugments: Augment[];
}

function SelectedAugs({ selectedAugments }: SelectedAugsProps) {
  const selectedAugsLen = selectedAugments.length;
  return (
    <div
      className={clsx(
        "w-full p-2 gap-4 border-2 border-green-900 rounded-sm",
        selectedAugsLen > 0
          ? "grid grid-cols-[repeat(8,_1fr)] lg:grid-cols-[repeat(2,_1fr)] lg:h-full"
          : "hidden lg:flex",
        selectedAugsLen === 8 && "bg-green-700"
      )}
    >
      {selectedAugsLen > 0 ? (
        selectedAugments.map((aug, index) => (
          <div key={index} className="flex flex-col items-center">
            <Image src={aug.icon} width={44} height={44} alt={aug.name} />
            <span className="text-[10px] text-center hidden lg:flex">
              {aug.name}
            </span>
          </div>
        ))
      ) : (
        <h3>Augments</h3>
      )}
    </div>
  );
}

export default memo(SelectedAugs);
