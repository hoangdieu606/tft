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

interface PageProps {
  params: Promise<{ compSlug: string; locale: string }>;
}

export async function generateMetadata({ params }: PageProps) {
  const { compSlug, locale } = await params;
  const guidesData = await getGuides(locale);
  const championsData = await getChampions(locale);
  const guide = guidesData?.guides.find((g: any) => g.compSlug === compSlug);
  const patch = championsData?.version;

  return {
    title: `${guide?.title} - Patch ${patch}` || `Tier List - ${compSlug}`,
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
      compSlug: guide.compSlug,
    }));
  } catch (error) {
    console.error("Error in generateStaticParams:", error);
    return [];
  }
}

export default async function TierDetailPage({ params }: PageProps) {
  const { compSlug, locale } = await params;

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

  const guide = guidesData.guides.find((g: any) => g.compSlug === compSlug);
  if (!guide) {
    return notFound();
  }

  const championsMap = keyBy(dataChampions.data, "apiName");
  const championsIdMap = keyBy(dataChampions.data, "id");
  const setNumber = dataChampions.set || 15;

  const traitsMap = keyBy(dataTraits.data, "apiName");
  const itemsMap = keyBy(dataItems.data, "apiName");
  const augmentsMap = keyBy(dataAugments.data, "apiName");

  return (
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
  );
}
