import { useTranslations } from "next-intl";
import clsx from "clsx";

function FilterButtons({
  filter,
  onFilterChange,
}: {
  filter: string;
  onFilterChange: (type: string) => void;
}) {
  const t = useTranslations("champions");
  return (
    <div className="flex flex-wrap gap-1 my-2 px-2 py-1">
      {["1", "2", "3", "4", "5"].map((label) => (
        <button
          key={label}
          onClick={() => onFilterChange(label)}
          className={clsx(
            "px-2 py-1 rounded-full text-[10px] sm:text-xs font-semibold hover:bg-green-500 transition-colors uppercase",
            filter === label && "bg-green-600 text-white shadow"
          )}
        >
          {t(`type.${label}`)}
        </button>
      ))}
    </div>
  );
}

export default FilterButtons;