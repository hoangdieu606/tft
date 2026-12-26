"use client";

import { useRouter } from "@/i18n/navigation";
import { useSearchParams } from "next/navigation";

interface MatchHistoryTabsProps {
  region: string;
  puuid: string;
}

const tabs = [
  { id: "all", label: "All" },
  { id: "ranked", label: "Ranked" },
  { id: "doubleUp", label: "Double Up" },
  { id: "normal", label: "Normal" },
];

export default function MatchHistoryTabs({ region, puuid }: MatchHistoryTabsProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const activeTab = searchParams.get("tab") || "all";

  const open = (tab: string) => {
    const params = new URLSearchParams(searchParams);
    params.set("tab", tab);
    router.push(`/matches/${region}/${puuid}?${params.toString()}`, { scroll: false });
  };

  return (
    <nav className="flex items-center gap-1.5 overflow-x-auto" aria-label="Chế độ chơi">
      {tabs.map((tab) => (
        <button
          key={tab.id}
          type="button"
          onClick={() => open(tab.id)}
          aria-current={activeTab === tab.id}
          className={`px-4 py-2 rounded-xl text-sm font-semibold whitespace-nowrap transition-colors ${
            activeTab === tab.id
              ? "bg-gradient-to-r from-violet-600 to-teal-500 text-white shadow-[0_0_15px_rgba(10,200,185,0.4)]"
              : "text-slate-400 hover:text-white hover:bg-white/5"
          }`}
        >
          {tab.label}
        </button>
      ))}
    </nav>
  );
}
