"use client";

import clsx from "clsx";
import { useState } from "react";

function FilterAugmentButtons({
  onFilterChange,
}: {
  onFilterChange: (type: string) => void;
}) {
  const [filter, setFilter] = useState("silver"); // Mặc định là "silver"

  const handleFilterClick = (type: string) => {
    setFilter(type);
    onFilterChange(type);
  };

  return (
    <div className="flex gap-1">
      {["silver", "gold", "prism"].map((label) => (
        <button
          key={label}
          onClick={() => handleFilterClick(label)}
          className={clsx(
            "px-2 py-1 rounded-full text-xs font-semibold hover:bg-green-500 transition-colors uppercase",
            filter === label && "bg-green-600 text-white shadow"
          )}
        >
          {label}
        </button>
      ))}
    </div>
  );
}

export default FilterAugmentButtons;