import { notFound } from "next/navigation";
import { DataFetcher } from "@/lib/data";
import { FetchAny } from "@/lib/fetchAny";
import {
  Guide,
  Champion,
  Trait,
  Item,
  Augment,
  GenericDataResponse,
  GuidesDataResponse,
} from "@/lib/types";
import keyBy from "lodash/keyBy";
import CompPost from "@/components/comps/CompPost";

export async function generateMetadata({ params }: TierDetailPageProps) {
  const { compSlug } = await params;
  const guidesData = (await DataFetcher(
    "guides"
  )) as GuidesDataResponse<Guide> | null;
  const championsData = (await DataFetcher(
    "champions"
  )) as GenericDataResponse<Champion> | null;
  const guide = guidesData?.guides.find((g) => g.compSlug === compSlug);
  const patch = championsData?.version;

  return {
    title: `${guide?.title} - Patch ${patch}` || `Tier List - ${compSlug}`,
    description: guide?.augmentsTip,
  };
}

export async function generateStaticParams() {
  try {
    const guidesData = (await DataFetcher(
      "guides"
    )) as GuidesDataResponse<Guide> | null;
    if (!guidesData || !guidesData.guides) {
      console.error("Failed to fetch guides data for generateStaticParams");
      return [];
    }
    return guidesData.guides.map((guide) => ({
      compSlug: guide.compSlug,
    }));
  } catch (error) {
    console.error("Error in generateStaticParams:", error);
    return [];
  }
}

interface TierDetailPageProps {
  params: Promise<{ compSlug: string }>;
}

export default async function TierDetailPage({ params }: TierDetailPageProps) {
  const { compSlug } = await params;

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
    DataFetcher("guides") as Promise<GuidesDataResponse<Guide> | null>,
    DataFetcher("champions") as Promise<GenericDataResponse<Champion> | null>,
    DataFetcher("traits") as Promise<GenericDataResponse<Trait> | null>,
    DataFetcher("items") as Promise<GenericDataResponse<Item> | null>,
    DataFetcher("augments") as Promise<GenericDataResponse<Augment> | null>,
    FetchAny("powerups"),
    FetchAny("powerup-champions"),
    FetchAny("powerup-champions-api"),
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

  const guide = guidesData.guides.find((g) => g.compSlug === compSlug);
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
