import clsx from "clsx";
import { useTranslations } from "next-intl";


function FilterItemButtons({
  filter,
  onFilterChange,
}: {
  filter: string;
  onFilterChange: (type: string) => void;
}) {
  const t = useTranslations("builder.items");
  // const t = await getTranslations("builder.items");
  return (
    <div className="flex gap-1 px-2 my-2">
      {["craftables", "radiants", "ornns", "emblems", "other"].map((label) => (
        <button
          key={label}
          onClick={() => onFilterChange(label)}
          className={clsx(
            "px-2 py-1 rounded-full text-[10px] sm:text-xs font-semibold hover:bg-green-500 transition-colors uppercase",
            filter === label && "bg-green-600 text-white shadow"
          )}
        >
          {t(label)}
        </button>
      ))}
    </div>
  );
}

export default FilterItemButtons;