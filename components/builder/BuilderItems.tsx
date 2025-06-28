import Image from "next/image";
import { Item } from "@/lib/types";
import { useDraggable } from "@dnd-kit/core";
import { CSS } from "@dnd-kit/utilities";
import clsx from "clsx";

// ... existing code ...
interface BuilderItemsProps {
  items: Item[];
  onItemClick?: (item: Item) => void;
  onFilterClick: (type: string) => void;
  filter: string;
}
export default function BuilderItems({
  items,
  onItemClick,
  onFilterClick,
  filter,
}: BuilderItemsProps) {
  return (
    <div className="px-1 md:px-2">
      <div className="flex gap-1 my-2">
        {[
          "All",
          "craftables",
          "radiants",
          "ornns",
          "emblems",
          "supports",
          "set_items",
        ].map((label, index) => (
          <button
            key={label}
            onClick={() => onFilterClick(label)}
            className={clsx(
              "px-2 py-1 rounded-full text-[10px] sm:text-xs font-semibold hover:bg-green-500 transition-colors uppercase",
              filter === label && "bg-green-600 text-white shadow",
              index >= 5 && "hidden md:flex"
            )}
          >
            {label}
          </button>
        ))}
      </div>
      <div className="grid grid-cols-[repeat(auto-fill,minmax(44px,1fr))] md:grid-cols-[repeat(auto-fill,minmax(56px,1fr))] pr-6 md:pr-0 max-h-[300px] overflow-y-auto">
        {items.map((item) => (
          <div key={item.apiName} onClick={() => onItemClick?.(item)}>
            <DraggableItem item={item} />
          </div>
        ))}
      </div>
    </div>
  );
}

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
      className={`tier-${item.tier} touch-none flex w-11 h-11 md:w-14 md:h-14 cursor-grab items-center rounded-md p-1 transition-colors hover:bg-gray-700/70 active:bg-gray-700/50 relative`}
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
        width={56}
        height={56}
        className={clsx(
          "h-auto w-11 md:w-12",
          isDragging && "opacity-50",
          item.type === "craftables" &&
            "border-2 border-(--tier-color) rounded-md"
        )}
      />
    </div>
  );
}
