import clsx from "clsx";
import { useTranslations } from "next-intl";

function FilterAugmentButtons({
  filter,
  onFilterChange,
}: {
  filter: string;
  onFilterChange: (type: string) => void;
}) {
  const t = useTranslations("builder.augments");
  return (
    <div className="flex gap-1">
      {["silver", "gold", "prism"].map((label) => (
        <button
          key={label}
          onClick={() => onFilterChange(label)}
          className={clsx(
            "px-2 py-1 rounded-full text-xs font-semibold hover:bg-green-500 transition-colors uppercase",
            filter === label && "bg-green-600 text-white shadow"
          )}
        >
          {t(label)}
        </button>
      ))}
    </div>
  );
}

export default FilterAugmentButtons;
