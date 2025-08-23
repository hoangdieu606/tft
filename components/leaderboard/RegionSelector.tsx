"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useLocale } from "next-intl";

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
  const searchParams = useSearchParams();
  const locale = useLocale()

  // Hàm tạo URL mới dựa trên region được chọn
  const createRegionUrl = (regionId: Region) => {
    const newParams = new URLSearchParams(searchParams.toString());
    newParams.set("region", regionId);
    newParams.set("page", "1"); // Reset page về 1 khi thay đổi khu vực

    // Giữ tier hiện tại nếu có, mặc định là challenger
    const currentTier = searchParams.get("tier");
    newParams.set("tier", currentTier || "challenger");

    // Giữ mode hiện tại nếu có
    const currentMode = searchParams.get("mode");
    if (currentMode) {
      newParams.set("mode", currentMode);
    }

    return `/${locale}/leaderboard?${newParams.toString()}`;
  };

  return (
    <div className="mb-4 w-full bg-slate-950 rounded-lg grid grid-cols-8 grid-rows-2 md:grid-cols-15 md:grid-rows-1 gap-2 text-center">
      {regions.map((region) => (
        <Link
          key={region.id}
          href={createRegionUrl(region.id)}
          className={`py-2 text-center transition-colors border-r-green-900 ${
            activeRegion === region.id
              ? "bg-gradient-to-r from-blue-500 to-purple-500 text-transparent bg-clip-text font-black"
              : "hover:text-purple-600"
          }`}
        >
          {region.id.toUpperCase()}
        </Link>
      ))}
    </div>
  );
}
