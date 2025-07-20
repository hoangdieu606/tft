"use client";

import clsx from "clsx";
import { useState } from "react";

function FilterButtons({
  onFilterChange,
}: {
  onFilterChange: (type: string) => void;
}) {
  const [filter, setFilter] = useState("1 cost"); // Mặc định là "1 cost"

  const handleFilterClick = (type: string) => {
    setFilter(type);
    onFilterChange(type);
  };

  return (
    <div className="flex gap-1 my-2">
      {["1 cost", "2 cost", "3 cost", "4 cost", "5 cost", "Other"].map(
        (label) => (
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
        )
      )}
    </div>
  );
}

export default FilterButtons;