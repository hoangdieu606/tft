import HomeCard from "@/components/HomeCard";
import SearchBar from "@/components/leaderboard/SearchBar";
import { getTranslations } from "next-intl/server";

export const dynamicParams = false;

interface PageProps {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({ params }: PageProps) {
  const { locale} = await params;
  const t = await getTranslations({ locale, namespace: "HomePage" });

  return {
    title: t("title"),
    description: t("description"),
  };
}

export default async function Home({ params }: PageProps) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "HomePage" });
  return (
    <>
      <h1 className="font-black text-xl mb-2">{t("title")}</h1>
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
          image="/assets/images/hinh-nen-seraphine.jpg"
          alt="hình nền seraphine"
          title={t("card3.title")}
          description={t("card3.description")}
          bgColor="bg-teal-500"
        />
      </div>
    </>
  );
}
