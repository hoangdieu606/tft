import { alternates } from "@/lib/seo";
import { Link } from "@/i18n/navigation";
import { getGuides } from "@/lib/getData";
import HomeCard from "@/components/HomeCard";
import SearchBar from "@/components/leaderboard/SearchBar";
import { getTranslations } from "next-intl/server";

export const dynamicParams = false;

interface PageProps {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({ params }: PageProps) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "HomePage" });

  return {
    alternates: alternates(locale, ""),
    title: t("title"),
    description: t("description"),
  };
}

export default async function Home({ params }: PageProps) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "HomePage" });
  const { guides } = await getGuides(locale);
  const vi = locale === "vi";
  return (
    <>
      <h1 className="font-black text-xl mb-2">{t("title")}</h1>
      <p className="mb-4">{t("description")}</p>
      <div className="mb-6">
        <div className="flex justify-center py-3"><SearchBar /></div>
      </div>
      <div className="flex md:gap-8 gap-4 overflow-x-auto">
        <HomeCard
          href="/tierlist/style/all"
          image="/assets/images/hinh-nen-yone.jpg"
          alt="hình nền hinh-nen-yone"
          title={t("card1.title")}
          description={t("card1.description")}
          bgColor="bg-yellow-500"
          priority={true}
        />
        <HomeCard
          href="/champions/cost/1"
          image="/assets/images/hinh-nen-janna.jpg"
          alt="hình nền hinh-nen-janna"
          title={t("card2.title")}
          description={t("card2.description")}
          bgColor="bg-cyan-500"
        />
        <HomeCard
          href="/builder"
          image="/assets/images/hinh-nen-seraphine.jpg"
          alt="hình nền seraphine"
          title={t("card3.title")}
          description={t("card3.description")}
          bgColor="bg-teal-500"
        />
      </div>
      <section className="my-6">
        <h2 className="font-bold text-lg">{vi ? "Đội hình bậc S" : "S-tier TFT builds"}</h2>
        <ul className="grid sm:grid-cols-2 gap-2 my-3">
          {guides.filter((guide: { tier: string }) => guide.tier === "S").map(
            (guide: { slug: string; title: string; metaTitle: string }) => (
              <li key={guide.slug}>
                <Link className="underline" href={`/tierlist/${guide.slug}`}>
                  {vi ? guide.title : guide.metaTitle || guide.title}
                </Link>
              </li>
            )
          )}
        </ul>
        <nav className="flex flex-wrap gap-4 text-cyan-300">
          <Link href="/tierlist-items/radiants">{vi ? "Xếp hạng trang bị Ánh Sáng" : "Radiant item tier list"}</Link>
          <Link href="/tierlist-items/ornns">{vi ? "Xếp hạng Tạo Tác" : "Artifact tier list"}</Link>
          <Link href="/patch-notes">{vi ? "Chi tiết bản cập nhật" : "TFT patch notes"}</Link>
          <Link href="/leaderboard">{vi ? "Bảng xếp hạng" : "TFT leaderboard"}</Link>
        </nav>
      </section>
    </>
  );
}
