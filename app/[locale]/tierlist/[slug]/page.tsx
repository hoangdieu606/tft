import { notFound } from "next/navigation";
import keyBy from "lodash/keyBy";
import CompPost from "@/components/comps/CompPost";
import {
  getChampions,
  getItems,
  getAugments,
  getTraits,
  getGuides,
  getPowerUps,
  getPowerUpsChamp,
  getPowerUpsChampApi,
} from "@/lib/getData";
// import FacebookComments from "@/components/FacebookComments";

interface PageProps {
  params: Promise<{ slug: string; locale: string }>;
}

export async function generateMetadata({ params }: PageProps) {
  const { slug, locale } = await params;
  const guidesData = await getGuides(locale);
  const championsData = await getChampions(locale);
  const guide = guidesData?.guides.find((g: any) => g.slug === slug);
  const patch = championsData?.version;
  const titleLocale = locale === "en" ? guide.metaTitle : guide.title;

  return {
    title: `${titleLocale} - Patch ${patch}` || `Tier List - ${slug}`,
    description: guide?.augmentsTip,
  };
}

export async function generateStaticParams({ params }: PageProps) {
  const { locale } = await params;
  try {
    const guidesData = await getGuides(locale);
    if (!guidesData || !guidesData.guides) {
      console.error("Failed to fetch guides data for generateStaticParams");
      return [];
    }
    return guidesData.guides.map((guide: any) => ({
      slug: guide.slug,
    }));
  } catch (error) {
    console.error("Error in generateStaticParams:", error);
    return [];
  }
}

export default async function TierDetailPage({ params }: PageProps) {
  const { slug, locale } = await params;

  const [
    guidesData,
    dataChampions,
    dataTraits,
    dataItems,
    dataAugments,
    powerups,
    powerupChamp,
    powerupChampApi,
  ] = await Promise.all([
    getGuides(locale),
    getChampions(locale),
    getTraits(locale),
    getItems(locale),
    getAugments(locale),
    getPowerUps(locale),
    getPowerUpsChamp(locale),
    getPowerUpsChampApi(locale),
  ]);

  if (
    !guidesData ||
    !guidesData.guides ||
    !dataChampions ||
    !dataTraits ||
    !dataItems ||
    !dataAugments
  ) {
    throw new Error("Không thể tải dữ liệu");
  }

  const guide = guidesData.guides.find((g: any) => g.slug === slug);
  if (!guide) {
    return notFound();
  }

  const championsMap = keyBy(dataChampions.data, "apiName");
  const championsIdMap = keyBy(dataChampions.data, "id");
  const setNumber = dataChampions.set || 15;

  const traitsMap = keyBy(dataTraits.data, "name");
  const itemsMap = keyBy(dataItems.data, "apiName");
  const augmentsMap = keyBy(dataAugments.data, "apiName");

  return (
    <>
      <CompPost
        selectedGuide={guide}
        championsMap={championsMap}
        traitsMap={traitsMap}
        itemsMap={itemsMap}
        augmentsMap={augmentsMap}
        setNumber={setNumber}
        currentSet={setNumber}
        powerups={powerups}
        powerupChampions={{ powerupChamp, powerupChampApi }}
        championsIdMap={championsIdMap}
      />
      {/* Thêm phần bình luận Facebook */}
      {/* <div className="mt-8 bg-white rounded-sm">
        <FacebookComments />
      </div> */}
    </>
  );
}
