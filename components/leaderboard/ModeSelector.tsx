"use client";

import { useRouter } from "@/i18n/navigation";
import { useSearchParams } from "next/navigation";
import { useCallback } from "react";

export default function ModeSelector() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const currentMode = searchParams.get("mode") || "RANKED_TFT";

  const handleModeChange = useCallback(
    (mode: string) => {
      const params = new URLSearchParams(searchParams.toString());
      params.set("mode", mode);
      router.push(`?${params.toString()}`);
    },
    [router, searchParams]
  );

  return (
    <div className="flex justify-center">
      <div className="bg-slate-950 rounded-lg p-1 flex gap-1">
        <button
          onClick={() => handleModeChange("RANKED_TFT")}
          className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
            currentMode === "RANKED_TFT"
              ? "bg-purple-600 text-white"
              : "text-gray-300 hover:bg-slate-700"
          }`}
        >
          Ranked
        </button>
        <button
          onClick={() => handleModeChange("RANKED_TFT_DOUBLE_UP")}
          className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
            currentMode === "RANKED_TFT_DOUBLE_UP"
              ? "bg-purple-600 text-white"
              : "text-gray-300 hover:bg-slate-700"
          }`}
        >
          Double Up
        </button>
      </div>
    </div>
  );
}
