import keyBy from "lodash/keyBy";
import Builder from "@/components/builder/Builder";
import { DataFetcher } from "@/lib/data";
import type { Metadata } from "next";
import { metadata } from "../layout";
import { getMetadataContent } from "@/lib/metadataContent";
import { DataPageKeys } from "@/lib/dataFilter";
import { Suspense } from "react";

import {
  Augment,
  Champion,
  GenericDataResponse,
  Item,
  Trait,
} from "@/lib/types";

export async function generateMetadata(): Promise<Metadata> {
  const data = await DataFetcher("champions-revival");

  if (!data || !("set" in data) || !("version" in data)) {
    return metadata;
  }

  const set = data.set;
  const patch = data.version;
  const { title, desc } = getMetadataContent(
    "builder" as DataPageKeys,
    set,
    patch
  );

  return {
    title,
    description: desc,
  };
}

export default async function BuilderPage() {
  const [dataChampions, dataItems, dataAugments, dataTraits] =
    await Promise.all([
      DataFetcher(
        "champions-revival"
      ) as Promise<GenericDataResponse<Champion> | null>,
      DataFetcher("items-revival") as Promise<GenericDataResponse<Item> | null>,
      DataFetcher(
        "augments-revival"
      ) as Promise<GenericDataResponse<Augment> | null>,
      DataFetcher(
        "traits-revival"
      ) as Promise<GenericDataResponse<Trait> | null>,
    ]);
  if (
    !dataChampions ||
    !dataTraits ||
    !("data" in dataChampions) ||
    !("data" in dataTraits)
  ) {
    return (
      <p>Không thể tải dữ liệu tướng hoặc tộc hệ. Vui lòng thử lại sau!</p>
    );
  }
  const champions = dataChampions.data || [];
  const items = dataItems?.data || [];
  const augments = dataAugments?.data || [];
  const traits = dataTraits?.data || [];
  const setNumber =
    typeof dataChampions?.set === "number"
      ? dataChampions?.set
      : parseFloat(dataChampions?.set as string) || 0;

  const championsMap = keyBy(champions, "apiName");
  const itemsMap = keyBy(items, "apiName");
  const traitsMap = keyBy(traits, "apiName");

  // get Initial Data champions 1 cost, items type: craftables, augments tier: silver
  const initialListChampions = champions.filter((champ) => champ.cost === 1);
  const initialListItems = items.filter((item) => item.type === "craftables");
  const initialListAugments = augments.filter((augs) => augs.tier === "silver");

  return (
    <Suspense fallback={<div>Đang tải dữ liệu...</div>}>
      <Builder
        champions={champions}
        items={items}
        augments={augments}
        traits={traits}
        championsMap={championsMap}
        itemsMap={itemsMap}
        traitsMap={traitsMap}
        initialListChampions={initialListChampions}
        initialListItems={initialListItems}
        initialListAugments={initialListAugments}
        setNumber={setNumber}
      />
    </Suspense>
  );
}
