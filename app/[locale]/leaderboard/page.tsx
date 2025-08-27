import { redirect } from "@/i18n/navigation";
import LeaderboardTable from "@/components/leaderboard/LeaderboardTable";
import RegionSelector from "@/components/leaderboard/RegionSelector";
import SearchBar from "@/components/leaderboard/SearchBar";
import TierSelector from "@/components/leaderboard/TierSelector";
import ModeSelector from "@/components/leaderboard/ModeSelector";
import { Suspense } from "react";
import type { Metadata } from "next";

export const runtime = "edge";

export const metadata: Metadata = {
  title: "LeaderBoard | TFT Guide",
  description: "Bảng xếp hạng người chơi trong TFT.",
};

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

interface LeaderboardPageProps {
  searchParams: Promise<{
    region?: string;
    page?: string;
    tier?: string;
    mode?: string;
    locale: string;
  }>;
}

export default async function LeaderboardPage({
  searchParams,
}: LeaderboardPageProps) {
  const regions: { id: Region; name: string }[] = [
    { id: "vn", name: "Việt Nam" },
    { id: "na", name: "Bắc Mỹ" },
    { id: "kr", name: "Hàn Quốc" },
    { id: "br", name: "Brazil" },
    { id: "lan", name: "Nam Mỹ Latin" },
    { id: "las", name: "Bắc Mỹ Latin" },
    { id: "jp", name: "Nhật Bản" },
    { id: "eune", name: "Đông Âu" },
    { id: "euw", name: "Tây Âu" },
    { id: "tr", name: "Thổ Nhĩ Kỳ" },
    { id: "me", name: "Trung Đông" },
    { id: "ru", name: "Nga" },
    { id: "oce", name: "Châu Đại Dương" },
    { id: "sg", name: "Singapore" },
    { id: "tw", name: "Đài Loan" },
  ];

  const tiers: { id: string; name: string }[] = [
    { id: "challenger", name: "Challenger" },
    { id: "grandmaster", name: "Grandmaster" },
    { id: "master", name: "Master" },
  ];

  const params = await searchParams;
  const activeRegion = (params.region || "vn") as Region;
  const activeTier = (params.tier || "challenger").toLowerCase();
  const activeMode = (params.mode || "RANKED_TFT").toUpperCase();
  const page = parseInt(params.page || "1", 10);
  const locale = params.locale;

  if (!regions.some((r) => r.id === activeRegion)) {
    redirect({ href: "/leaderboard?region=vn&tier=challenger", locale });
  }

  // Kiểm tra tier hợp lệ
  if (!tiers.some((t) => t.id.toLowerCase() === activeTier)) {
    redirect({
      href: `/leaderboard?region=${activeRegion}&tier=challenger`,
      locale,
    });
  }

  if (isNaN(page) || page < 1) {
    redirect({
      href: `/leaderboard?region=${activeRegion}&tier=${activeTier}&page=1`,
      locale,
    });
  }

  return (
    <div className="text-sm md:text-base">
      <h1 className="text-xl font-bold text-center">
        TFT Ranked Leaderboard - Beta
      </h1>
      <SearchBar region={activeRegion} />
      <RegionSelector activeRegion={activeRegion} regions={regions} />
      <div className="flex flex-col gap-2 md:flex-row md:justify-between mb-4">
        <ModeSelector />
        <TierSelector activeTier={activeTier} tiers={tiers} />
      </div>

      <Suspense
        fallback={
          <div className="flex items-center gap-2 text-blue-500">
            <span className="animate-spin">⏳</span> Đang xử lý vui lòng đợi...
          </div>
        }
      >
        <LeaderboardTable
          region={activeRegion}
          tier={activeTier}
          page={page}
          mode={activeMode}
        />
      </Suspense>
    </div>
  );
}
