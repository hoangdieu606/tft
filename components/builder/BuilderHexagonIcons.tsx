// "use client"

import clsx from "clsx";
import { StarIcon } from "@heroicons/react/16/solid";
import { Champion, Item, Trait } from "@/lib/types";
import Hexagon from "../comps/Hexagon";
import { useDraggable } from "@dnd-kit/core";
import { CSS } from "@dnd-kit/utilities";
import React from "react";

interface BuilderHexagonIconsProps {
  championSize: number;
  itemSize: number;
  apiName: string;
  championsMap: Record<string, Champion>;
  items: string[];
  itemsMap: Record<string, Item>;
  traitsMap: Record<string, Trait>;
  stars?: number;
  onClick?: () => void;
  onRightClick?: () => void;
  boardIndex?: number;
  onItemRightClick?: (boardIndex: number, itemApiName: string) => void;
}

function BuilderHexagonIcons({
  championSize,
  itemSize,
  apiName,
  championsMap,
  items,
  itemsMap,
  // traitsMap,
  stars,
  onClick,
  onRightClick,
  boardIndex,
  onItemRightClick,
}: BuilderHexagonIconsProps) {
  const champ = championsMap[apiName] ?? {};
  const itemLength = items.length;

  const { setNodeRef, listeners, attributes, transform, isDragging } =
    useDraggable({
      id: typeof boardIndex === "number" ? boardIndex : apiName,
      data: {
        from: typeof boardIndex === "number" ? "board" : "list",
        boardIndex,
        championApi: champ.apiName,
      },
    });

  const style = {
    transform: CSS.Translate.toString(transform),
  };

  return (
    <div
      className={clsx(
        `post-cost-${champ.cost} flex relative cursor-grab w-full aspect-square`,
        isDragging && "opacity-50"
      )}
    >
      {(stars === 3 || stars === 4) && (
        <div
          className={clsx(
            "absolute w-[80%] h-[24%] flex justify-center items-center -top-1 left-2/4 -translate-x-1/2 -skew-x-[12deg] text-xs px-1 rounded-sm z-10",
            stars === 3 && "bg-yellow-500 [box-shadow:0_0_10px_2px_#ffc10766]",
            stars === 4 && "bg-teal-400 [box-shadow:0_0_10px_2px_#28cd5766]"
          )}
        >
          {Array.from({ length: stars }).map((_, i) => (
            <StarIcon key={i} className="text-black size-4" />
          ))}
        </div>
      )}
      {/* Phần tử giả để kéo */}
      <div
        onClick={onClick}
        onContextMenu={(e) => {
          e.preventDefault();
          onRightClick?.();
        }}
        ref={setNodeRef}
        {...listeners}
        {...attributes}
        style={style}
        className="absolute inset-0 touch-none w-full h-full z-30 [clip-path:polygon(50%_0%,_95%_25%,_95%_75%,_50%_100%,_5%_75%,_5%_25%)]"
      ></div>
      <Hexagon
        iconSize={championSize}
        imageSrc={champ.icon}
        name={champ.name}
      />

      {itemLength > 0 && (
        <div className="absolute -bottom-2 left-2/4 -translate-x-1/2 flex z-10 w-full h-[30%] justify-center select-none">
          {typeof boardIndex === "number" &&
            items.map((itemApi, index) => (
              <DraggableHexagonItem
                key={index}
                itemApi={itemApi}
                boardIndex={boardIndex as number}
                itemsMap={itemsMap}
                itemSize={itemSize}
                itemLength={itemLength}
                index={index}
                onItemRightClick={onItemRightClick}
              />
            ))}
        </div>
      )}
      <div
        className={clsx(
          "absolute left-2/4 -translate-x-1/2 whitespace-nowrap z-10 [text-shadow:0px_0px_10px_black,0px_0px_10px_black,0px_0px_10px_black] pointer-events-none text-[8px] md:text-xs",
          itemLength > 0 ? "-bottom-5 md:-bottom-6" : "-bottom-3 md:-bottom-5"
        )}
      >
        {champ.name}
      </div>
    </div>
  );
}

// Thêm component con để wrap Hexagon bằng draggable
type DraggableHexagonItemProps = {
  itemApi: string;
  boardIndex: number;
  itemsMap: Record<string, Item>;
  itemSize: number;
  itemLength: number;
  index: number;
  onItemRightClick?: (boardIndex: number, itemApiName: string) => void;
};

function DraggableHexagonItem({
  itemApi,
  boardIndex,
  itemsMap,
  itemSize,
  itemLength,
  index,
  onItemRightClick,
}: DraggableHexagonItemProps) {
  const { setNodeRef, listeners, attributes, transform, isDragging } =
    useDraggable({
      id: `item-${index}-${boardIndex}`,
      data: {
        from: "board-item",
        itemApi,
        boardIndex,
      },
    });

  const handleRightClick = (e: React.MouseEvent<HTMLDivElement>) => {
    e.preventDefault();
    if (onItemRightClick) {
      onItemRightClick(boardIndex, itemApi);
    }
  };

  return (
    <div onContextMenu={handleRightClick}>
      <div
        ref={setNodeRef}
        {...listeners}
        {...attributes}
        style={{
          transform: CSS.Translate.toString(transform),
          zIndex: 30,
          touchAction: "none",
        }}
        className={clsx(
          "absolute h-full aspect-square z-30",
          itemLength === 3 && index === 0 && "-mt-2",
          itemLength === 3 && index === 2 && "-mt-2"
        )}
      ></div>
      <Hexagon
        iconSize={itemSize}
        imageSrc={itemsMap[itemApi]?.icon}
        name={itemsMap[itemApi]?.name}
        className={clsx(
          isDragging && "opacity-50",
          itemLength === 3 && index === 0 && "-mt-2",
          itemLength === 3 && index === 2 && "-mt-2"
        )}
      />
    </div>
  );
}

export default BuilderHexagonIcons;
