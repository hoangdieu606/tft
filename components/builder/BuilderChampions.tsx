import Image from "next/image";
import { Champion } from "@/lib/types";
import { useDraggable } from "@dnd-kit/core";
import { CSS } from "@dnd-kit/utilities";
import clsx from "clsx";
import { memo } from "react";


function DraggableChampion({
  champion,
  onChampionClick,
}: {
  champion: Champion;
  onChampionClick?: (champion: Champion) => void;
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
      className={`champ-cost-${champion.cost} flex group touch-none cursor-grab flex-col items-center rounded-md transition-colors hover:bg-gray-700/70 active:bg-gray-700/50 relative`}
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

function BuilderChampions({
  champions,
  onChampionClick,
  onFilterClick,
  filter,
}: {
  champions: Champion[];
  onChampionClick?: (champion: Champion) => void;
  onFilterClick: (type: string) => void;
  filter: string;
}) {
  return (
    <div className="px-1 md:px-2 mb-2">
      <div className="flex gap-1 my-2">
        {["1 cost", "2 cost", "3 cost", "4 cost", "5 cost", "Other"].map(
          (label) => (
            <button
              key={label}
              onClick={() => onFilterClick(label)}
              className={clsx(
                "px-2 py-1 rounded-full text-[10px] sm:text-xs font-semibold hover:bg-green-500 transition-colors uppercase",
                filter === label && "bg-green-600 text-white shadow"
              )}
            >
              {label}
            </button>
          )
        )}
      </div>
      <div className="grid grid-cols-[repeat(auto-fill,minmax(36px,1fr))] sm:grid-cols-[repeat(auto-fill,minmax(40px,1fr))] md:grid-cols-[repeat(auto-fill,minmax(48px,1fr))] gap-1 md:gap-2 lg:gap-3">
        {champions.map((champion) => (
          <DraggableChampion
            key={champion.apiName}
            champion={champion}
            onChampionClick={onChampionClick}
          />
        ))}
      </div>
    </div>
  );
}
export default memo(BuilderChampions)