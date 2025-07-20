import { Champion } from "@/lib/types";
import clsx from "clsx";
import DraggableChampion from "./DraggableChampion";

// Server Component: Render tất cả champions và sử dụng Tailwind CSS để hiển thị/ẩn
function BuilderChampions({
  champions,
  filter,
  onChampionClick,
}: {
  champions: Champion[];
  filter: string;
  onChampionClick?: (champion: Champion) => void;
}) {
  // Chuyển filter thành class Tailwind (ví dụ: filter-1-cost, filter-Other)
  const filterClass = `filter-${filter.replace(" ", "-").toLowerCase()}`;

  return (
    <div className="px-1 md:px-2 mb-2">
      <div className={clsx("champions-container", filterClass)}>
        <div className="grid grid-cols-[repeat(auto-fill,minmax(36px,1fr))] sm:grid-cols-[repeat(auto-fill,minmax(40px,1fr))] md:grid-cols-[repeat(auto-fill,minmax(48px,1fr))] gap-1 md:gap-2 lg:gap-3">
          {champions.map((champion) => (
            <DraggableChampion
              key={champion.apiName}
              champion={champion}
              onChampionClick={onChampionClick}
              className={clsx(
                champion.cost === parseInt(filter.split(" ")[0]) ||
                  (filter === "Other" && champion.cost > 5)
                  ? "block"
                  : "hidden"
              )}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

export default BuilderChampions;
