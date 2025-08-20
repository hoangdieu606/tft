type Tab = "champions" | "items" | "augments";
import { useTranslations } from "next-intl";

interface BuilderTabsProps {
  activeTab: Tab;
  onTabChange: (tab: Tab) => void;
}

const tabs: { id: Tab; label: string }[] = [
  { id: "champions", label: "champions" },
  { id: "items", label: "items" },
  { id: "augments", label: "augments" },
];

export default function BuilderTabs({
  activeTab,
  onTabChange,
}: BuilderTabsProps) {
  const t = useTranslations("builder.tabs");
  return (
    <div className="flex w-full border-b border-gray-700">
      {tabs.map((tab) => (
        <button
          key={tab.id}
          className={`flex-1 px-4 py-2 text-sm font-semibold transition-colors md:text-base ${
            activeTab === tab.id
              ? "bg-slate-800/80 text-green-500"
              : "text-gray-400 hover:bg-slate-800/50"
          }`}
          onClick={() => onTabChange(tab.id)}
        >
          {t(tab.label)}
        </button>
      ))}
    </div>
  );
}
