"use client";

import clsx from "clsx";
import { useState } from "react";

function FilterItemButtons({
  onFilterChange,
}: {
  onFilterChange: (type: string) => void;
}) {
  const [filter, setFilter] = useState("craftables"); // Mặc định là "craftables"

  const handleFilterClick = (type: string) => {
    setFilter(type);
    onFilterChange(type);
  };

  return (
    <div className="flex gap-1 my-2">
      {["craftables", "radiants", "ornns", "emblems", "other"].map((label) => (
        <button
          key={label}
          onClick={() => handleFilterClick(label)}
          className={clsx(
            "px-2 py-1 rounded-full text-[10px] sm:text-xs font-semibold hover:bg-green-500 transition-colors uppercase",
            filter === label && "bg-green-600 text-white shadow"
          )}
        >
          {label}
        </button>
      ))}
    </div>
  );
}

export default FilterItemButtons;
