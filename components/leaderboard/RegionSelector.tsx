"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useCallback } from "react";

type Region =
  | "vn"
  | "na"
  | "kr"
  | "br"
  | "lan"
  | "las"
  | "jp"
  | "eune"
  | "euw"
  | "tr"
  | "me"
  | "ru"
  | "oce"
  | "sg"
  | "tw";

interface RegionSelectorProps {
  activeRegion: Region;
  regions: { id: Region; name: string }[];
}

export default function RegionSelector({
  activeRegion,
  regions,
}: RegionSelectorProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const handleRegionChange = useCallback(
    (regionId: Region) => {
      const newParams = new URLSearchParams();
      newParams.set("region", regionId);
      newParams.set("page", "1"); // Reset page về 1 khi thay đổi khu vực

      // Giữ tier hiện tại nếu có
      const currentTier = searchParams.get("tier");
      if (currentTier) {
        newParams.set("tier", currentTier);
      } else {
        newParams.set("tier", "challenger"); // Mặc định là challenger nếu không có tier
      }

      // Giữ mode hiện tại nếu có
      const currentMode = searchParams.get("mode");
      if (currentMode) {
        newParams.set("mode", currentMode);
      }

      router.push(`/leaderboard?${newParams.toString()}`);
    },
    [router, searchParams]
  );

  return (
    <div className="mb-4 w-full bg-slate-950 rounded-lg grid grid-cols-8 grid-rows-2 md:grid-cols-15 md:grid-rows-1 gap-2">
      {regions.map((region) => (
        <button
          key={region.id}
          onClick={() => handleRegionChange(region.id)}
          className={`py-2 transition-colors border-r-green-900 ${
            activeRegion === region.id
              ? "bg-gradient-to-r from-blue-500 to-purple-500 text-transparent bg-clip-text font-black"
              : "hover:text-purple-600"
          }`}
        >
          {region.id.toUpperCase()}
        </button>
      ))}
    </div>
  );
}
