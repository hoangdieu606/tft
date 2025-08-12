import clsx from "clsx";

function FilterButtons({
  filter,
  onFilterChange,
}: {
  filter: string;
  onFilterChange: (type: string) => void;
}) {
  return (
    <div className="flex gap-1 my-2 px-2 py-1">
      {["1 cost", "2 cost", "3 cost", "4 cost", "5 cost"].map((label) => (
        <button
          key={label}
          onClick={() => onFilterChange(label)}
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

export default FilterButtons;