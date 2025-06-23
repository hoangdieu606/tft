import { notFound } from "next/navigation";
import { DataFetcher } from "@/lib/data";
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
    "guides-revival"
  )) as GuidesDataResponse<Guide> | null;
  const guide = guidesData?.guides.find((g) => g.compSlug === compSlug);

  return {
    title: guide?.title || `Tier List - ${compSlug}`,
    description: guide?.augmentsTip,
  };
}

export async function generateStaticParams() {
  const guidesData = (await DataFetcher(
    "guides-revival"
  )) as GuidesDataResponse<Guide> | null;
  return (
    guidesData?.guides.map((guide) => ({
      compSlug: encodeURIComponent(guide.compSlug),
    })) || []
  );
}

interface TierDetailPageProps {
  params: Promise<{ compSlug: string }>;
}

export default async function TierDetailRevivalPage({
  params,
}: TierDetailPageProps) {
  const { compSlug } = await params;

  const [guidesData, dataChampions, dataTraits, dataItems, dataAugments] =
    await Promise.all([
      DataFetcher(
        "guides-revival"
      ) as Promise<GuidesDataResponse<Guide> | null>,
      DataFetcher(
        "champions-revival"
      ) as Promise<GenericDataResponse<Champion> | null>,
      DataFetcher(
        "traits-revival"
      ) as Promise<GenericDataResponse<Trait> | null>,
      DataFetcher("items-revival") as Promise<GenericDataResponse<Item> | null>,
      DataFetcher(
        "augments-revival"
      ) as Promise<GenericDataResponse<Augment> | null>,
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
    console.log(guide);
    return notFound();
  }

  const championsMap = keyBy(dataChampions.data, "apiName");
  const setNumber =
    typeof dataChampions.set === "number"
      ? dataChampions.set
      : parseFloat(dataChampions.set as string) || 0;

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
    />
  );
}
