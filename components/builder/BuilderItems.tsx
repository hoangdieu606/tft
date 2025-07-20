import { Item } from "@/lib/types";
import clsx from "clsx";
import DraggableItem from "./DraggableItem";

// Server Component: Render tất cả items và sử dụng Tailwind CSS để hiển thị/ẩn
function BuilderItems({
  items,
  filter,
  onItemClick,
}: {
  items: Item[];
  filter: string;
  onItemClick?: (item: Item) => void;
}) {
  // Chuyển filter thành class Tailwind (ví dụ: filter-craftables, filter-radiants)
  const filterClass = `filter-${filter.toLowerCase()}`;

  return (
    <div className="p-1 md:p-2">
      <div className={clsx("items-container", filterClass)}>
        <div className="overflow-y-auto">
          <div className="grid grid-cols-[repeat(auto-fill,minmax(28px,1fr))] sm:grid-cols-[repeat(auto-fill,minmax(32px,1fr))] md:grid-cols-[repeat(auto-fill,minmax(36px,1fr))] gap-1 sm:gap-2 lg:gap-3">
            {items.map((item) => (
              <div
                key={item.apiName}
                onClick={() => onItemClick?.(item)}
                className={clsx(
                  item.type === filter ||
                    (filter === "other" &&
                      !["craftables", "radiants", "ornns", "emblems"].includes(
                        item.type
                      ))
                    ? "block"
                    : "hidden"
                )}
              >
                <DraggableItem item={item} />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export default BuilderItems;
