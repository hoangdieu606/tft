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
      className={`tier-${item.tier} flex justify-center cursor-grab rounded-md transition-colors relative touch-none`}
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
        className={clsx(
          "h-auto w-7 sm:w-8 md:w-9",
          isDragging && "opacity-50",
          item.type === "craftables" &&
            "border-2 border-(--tier-color) rounded-md"
        )}
      />
    </div>
  );
}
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
    <div className="p-1 md:p-2">
      <div className="flex gap-1 my-2">
        {["craftables", "radiants", "ornns", "emblems", "other"].map(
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
      <div className="overflow-y-auto">
        <div className="grid grid-cols-[repeat(auto-fill,minmax(28px,1fr))] sm:grid-cols-[repeat(auto-fill,minmax(32px,1fr))] md:grid-cols-[repeat(auto-fill,minmax(36px,1fr))] gap-1 sm:gap-2 lg:gap-3">
          {items.map((item) => (
            <div key={item.apiName} onClick={() => onItemClick?.(item)}>
              <DraggableItem item={item} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
