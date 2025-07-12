import { DataFetcher } from "@/lib/data";
import {
  Champion,
  Item,
  Augment,
  Guide,
  GenericDataResponse,
  GuidesDataResponse,
} from "@/lib/types";
import keyBy from "lodash/keyBy";
import TierListDisplay from "@/components/comps/TierListDisplay";
import Title from "@/components/Title";
import { Suspense } from "react";
import type { Metadata } from "next";
import { metadata } from "../layout";
import { getMetadataContent } from "@/lib/metadataContent";
import { DataPageKeys } from "@/lib/dataFilter";

export async function generateMetadata(): Promise<Metadata> {
  const data = await DataFetcher("champions-revival");

  if (!data || !("set" in data) || !("version" in data)) {
    return metadata;
  }

  const set = data.set;
  const patch = data.version;
  const { title, desc } = getMetadataContent(
    "tierlist" as DataPageKeys,
    set,
    patch
  );

  return {
    title,
    description: desc,
  };
}

export default async function TierListRevivalPage() {
  const [guidesData, dataChampions, dataItems, dataAugments] =
    await Promise.all([
      DataFetcher("guides-revival") as Promise<
        GuidesDataResponse<Guide> | undefined
      >,
      DataFetcher(
        "champions-revival"
      ) as Promise<GenericDataResponse<Champion> | null>,
      DataFetcher("items-revival") as Promise<GenericDataResponse<Item> | null>,
      DataFetcher(
        "augments-revival"
      ) as Promise<GenericDataResponse<Augment> | null>,
    ]);

  if (
    !guidesData ||
    !guidesData.guides ||
    !dataChampions ||
    !dataItems ||
    !dataAugments
  ) {
    throw new Error("Không thể tải dữ liệu tier list");
  }

  const guides: Guide[] = guidesData.guides || [];
  const champions: Champion[] = dataChampions.data || [];
  const items: Item[] = dataItems.data || [];
  const augments: Augment[] = dataAugments.data || [];

  const championsMap = keyBy(champions, "apiName");
  const itemsMap = keyBy(items, "apiName");
  const augmentsMap = keyBy(augments, "apiName");

  const setNumber = dataChampions.set || 13;
  const currentSet = dataChampions.currentSet;
  const patch = dataChampions.version;

  return (
    <>
      <Title page="tierlist" set={setNumber} patch={patch} />
      <Suspense fallback={<div>Đang tải dữ liệu...</div>}>
        <TierListDisplay
          guides={guides}
          championsMap={championsMap}
          itemsMap={itemsMap}
          augmentsMap={augmentsMap}
          page="tierlist-revival"
          setNumber={setNumber}
          currentSet={currentSet}
          revivalSet={setNumber}
        />
      </Suspense>
    </>
  );
}
