import AiReading from "@/components/AiReading";
import TierList, { tierListMetadata } from "@/components/comps/TierList";
import { Link } from "@/i18n/navigation";

export const dynamicParams = false;

interface PageProps {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({ params }: PageProps) {
  const { locale } = await params;
  return tierListMetadata({ locale, style: "all" });
}

export default async function Home({ params }: PageProps) {
  const { locale } = await params;
  const vi = locale === "vi";
  return (
    <>
      <TierList locale={locale} style="all" />
      <AiReading locale={locale} />
      <nav className="my-6 flex flex-wrap gap-4 text-cyan-300">
        <Link href="/builder">{vi ? "Xây dựng đội hình" : "TFT Team Builder"}</Link>
        <Link href="/tierlist-items/radiants">{vi ? "Xếp hạng trang bị Ánh Sáng" : "Radiant item tier list"}</Link>
        <Link href="/tierlist-items/ornns">{vi ? "Xếp hạng Tạo Tác" : "Artifact tier list"}</Link>
        <Link href="/patch-notes">{vi ? "Chi tiết bản cập nhật" : "TFT patch notes"}</Link>
        <Link href="/leaderboard">{vi ? "Bảng xếp hạng" : "TFT leaderboard"}</Link>
      </nav>
    </>
  );
}
