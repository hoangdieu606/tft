"use client";

import Image from "next/image";
import { Item } from "@/lib/types";
import { useDraggable } from "@dnd-kit/core";
import { CSS } from "@dnd-kit/utilities";
import clsx from "clsx";

function DraggableItem({ item }: { item: Item }) {
  const { attributes, listeners, setNodeRef, transform, isDragging } =
    useDraggable({
      id: item.apiName,
      data: {
        from: "list",
        type: "item",
        itemApi: item.apiName,
      },
    });

  const style = {
    transform: CSS.Translate.toString(transform),
  };

  return (
    <div
      className={clsx(
        `tier-${item.tier} flex justify-center cursor-grab rounded-md transition-colors relative touch-none`
      )}
      title={item.name}
    >
      <div
        ref={setNodeRef}
        {...listeners}
        {...attributes}
        style={style}
        className="absolute inset-0 z-30"
      ></div>
      <Image
        src={item.icon}
        alt={item.name}
        width={44}
        height={44}
        sizes="(max-width: 640px) 28px, (max-width: 768px) 32px, 36px"
        className={clsx(
          "h-auto w-7 sm:w-8 md:w-9",
          isDragging && "opacity-50",
          item.type === "craftables" &&
            "border-2 border-[var(--tier-color)] rounded-md"
        )}
      />
    </div>
  );
}

export default DraggableItem;