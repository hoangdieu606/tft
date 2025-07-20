"use client";

import Image from "next/image";
import { Champion } from "@/lib/types";
import { useDraggable } from "@dnd-kit/core";
import { CSS } from "@dnd-kit/utilities";
import clsx from "clsx";
import { memo } from "react";

function DraggableChampion({
  champion,
  onChampionClick,
  className,
}: {
  champion: Champion;
  onChampionClick?: (champion: Champion) => void;
  className?: string;
}) {
  const { attributes, listeners, setNodeRef, transform, isDragging } =
    useDraggable({
      id: champion.apiName,
      data: {
        from: "list",
        championApi: champion.apiName,
      },
    });

  const style = {
    transform: CSS.Translate.toString(transform),
  };

  return (
    <div
      className={clsx(
        `champ-cost-${champion.cost} flex group touch-none cursor-grab flex-col items-center rounded-md transition-colors hover:bg-gray-700/70 active:bg-gray-700/50 relative`,
        className
      )}
      title={champion.name}
    >
      <div
        ref={setNodeRef}
        {...listeners}
        {...attributes}
        style={style}
        onClick={() => onChampionClick && onChampionClick(champion)}
        className="absolute inset-0 z-30"
      ></div>
      <Image
        src={champion.icon}
        alt={champion.name}
        width={56}
        height={56}
        sizes="(max-width: 640px) 36px, (max-width: 768px) 40px, 48px"
        className={clsx(
          "champ-border h-auto w-9 sm:w-10 md:w-12 rounded-md border-2",
          isDragging && "opacity-50"
        )}
      />
      <span className="mt-1 truncate text-center text-[10px] md:text-xs text-white group-hover:text-blue-300">
        {champion.name}
      </span>
    </div>
  );
}

export default memo(DraggableChampion);