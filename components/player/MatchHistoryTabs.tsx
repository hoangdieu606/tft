"use client";

import { useRouter } from "@/i18n/navigation";
import { useSearchParams } from "next/navigation";
import { useCallback } from "react";
import { useLocale } from "next-intl";

interface MatchHistoryTabsProps {
  region: string;
  puuid: string;
}

export default function MatchHistoryTabs({ region, puuid }: MatchHistoryTabsProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const activeTab = searchParams.get("tab") || "all";
  const locale = useLocale()

  const handleTabChange = useCallback(
    (tab: string) => {
      const newParams = new URLSearchParams(searchParams);
      newParams.set("tab", tab);
      router.push(`/${locale}/matches/${region}/${puuid}?${newParams.toString()}`);
    },
    [router, searchParams, region, puuid]
  );

  const tabs = [
    { id: "all", label: "All" },
    { id: "ranked", label: "Ranked" },
    { id: "doubleUp", label: "Double Up" },
    { id: "normal", label: "Normal" },
  ];

  return (
    <div className="flex space-x-2 my-2 mb-6">
      {tabs.map((tab) => (
        <button
          key={tab.id}
          onClick={() => handleTabChange(tab.id)}
          className={`px-2 py-1 md:px-4 md:py-2 text-sm md:text-base rounded-md font-semibold transition-colors ${
            activeTab === tab.id
              ? "bg-gradient-to-r from-blue-500 to-purple-500 text-white"
              : "bg-gray-800 text-gray-300 hover:bg-gray-700"
          }`}
        >
          {tab.label}
        </button>
      ))}
    </div>
  );
}