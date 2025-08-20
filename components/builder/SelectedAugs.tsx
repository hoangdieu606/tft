import { Augment } from "@/lib/types";
import { memo } from "react";
import clsx from "clsx";
import Image from "next/image";
import IconTooltip from "../IconTooltip";
import AugmentCard from "../augments/AugmentCard";
import { useTranslations } from "next-intl";

interface SelectedAugsProps {
  selectedAugments: Augment[];
}

function SelectedAugs({ selectedAugments }: SelectedAugsProps) {
  const selectedAugsLen = selectedAugments.length;
  const t = useTranslations("builder.guide");
  return (
    <div
      className={clsx(
        "w-full p-2 gap-4 border-2 border-green-900 rounded-sm relative",
        selectedAugsLen > 0
          ? "grid grid-cols-[repeat(8,_1fr)] lg:grid-cols-[repeat(2,_1fr)] lg:h-full"
          : "hidden lg:flex",
        selectedAugsLen === 8 && "bg-slate-950"
      )}
    >
      {selectedAugsLen > 0 ? (
        selectedAugments.map((aug, index) => (
          <IconTooltip
            key={index}
            tooltipContent={<AugmentCard augment={aug} />}
            className="flex flex-col items-center"
          >
            <Image src={aug.icon} width={44} height={44} alt={aug.name} />
            <span className="text-[10px] hidden lg:flex text-center">
              {aug.name}
            </span>
          </IconTooltip>
        ))
      ) : (
        <div className="text-xs flex flex-col gap-4 justify-center max-w-[182px]">
          <h2>{t("p1")}</h2>
          <p>{t("p2")}</p>
          <p>{t("p3")}</p>
          <p>{t("p4")}</p>
          <p>{t("p5")}</p>
          <p>{t("p6")}</p>
        </div>
      )}
      <div className="hidden md:flex absolute left-1/2 -translate-x-1/2 bottom-1 bg-gradient-to-r from-blue-500 to-purple-500 text-transparent bg-clip-text font-black">
        tftguide.org
      </div>
    </div>
  );
}

export default memo(SelectedAugs);
