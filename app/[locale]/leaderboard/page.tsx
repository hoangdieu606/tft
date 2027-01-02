import { alternates } from "@/lib/seo";
import { redirect } from "@/i18n/navigation";
import LeaderboardTable from "@/components/leaderboard/LeaderboardTable";
import RegionSelector from "@/components/leaderboard/RegionSelector";
import SearchBar from "@/components/leaderboard/SearchBar";
import ModeSelector from "@/components/leaderboard/ModeSelector";
import { Suspense } from "react";
import type { Metadata } from "next";

export const runtime = "edge";

export async function generateMetadata({ params }: LeaderboardPageProps): Promise<Metadata> {
  const { locale } = await params;
  const vi = locale === "vi";
  return {
    alternates: alternates(locale, "/leaderboard"),
    title: vi ? "Bảng xếp hạng ĐTCL theo khu vực | TFT Guide" : "TFT Leaderboard by Region – Challenger, Grandmaster & Master",
    description: vi
      ? "Tra cứu người chơi và xem bảng xếp hạng ĐTCL từ Cao Thủ đến Thách Đấu tại Việt Nam và các khu vực khác."
      : "Search for TFT players and compare ranked standings across NA, EUW, Korea, Vietnam and other regions.",
  };
}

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
  params: Promise<{ locale: string }>;
  searchParams: Promise<{
    region?: string;
    page?: string;
    tier?: string;
    mode?: string;
  }>;
}

export default async function LeaderboardPage({
  params: routeParams,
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
  const { locale } = await routeParams;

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
        {locale === "vi" ? "Bảng xếp hạng ĐTCL" : "TFT Ranked Leaderboard"}
      </h1>
      <div className="flex justify-center py-3"><SearchBar region={activeRegion} /></div>
      <RegionSelector activeRegion={activeRegion} regions={regions} />
      <div className="flex flex-col gap-2 md:flex-row md:justify-between mb-4">
        <ModeSelector />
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
