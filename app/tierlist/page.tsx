// app/tierlist/page.tsx

import { DataFetcher } from "@/lib/data";
import { Champion, Item, Augment, Guide } from "@/lib/types";
import keyBy from "lodash/keyBy";
import Title from "@/components/Title";
import TierListDisplay from "@/components/comps/TierListDisplay";
import type { Metadata } from "next";
import { getMetadataContent } from "@/lib/metadataContent";
import { DataPageKeys } from "@/lib/dataFilter";

// Hàm generateMetadata không thay đổi
export async function generateMetadata(): Promise<Metadata> {
  const data = await DataFetcher("champions");

  if (!data || !("set" in data) || !("version" in data)) {
    // Trả về metadata mặc định nếu không có dữ liệu
    return {
      title: "Tier List",
      description: "Danh sách đội hình mạnh nhất trong Teamfight Tactics.",
    };
  }

  const set = data.set;
  const patch = data.version;
  const { title, desc } = getMetadataContent("tierlist" as DataPageKeys, set, patch);

  return { title, description: desc };
}

export default async function TierListPage() {
  // Logic fetch dữ liệu không thay đổi
  const [guidesData, dataChampions, dataItems, dataAugments] = await Promise.all([
    DataFetcher("guides") as Promise<{ guides: Guide[] } | undefined>,
    DataFetcher("champions") as Promise<{ data: Champion[]; set: string | number; version: string; revivalSet?: number } | undefined>,
    DataFetcher("items") as Promise<{ data: Item[] } | undefined>,
    DataFetcher("augments") as Promise<{ data: Augment[] } | undefined>,
  ]);

  if (!guidesData?.guides || !dataChampions || !dataItems || !dataAugments) {
    throw new Error("Không thể tải dữ liệu tier list");
  }

  // Chuẩn bị dữ liệu
  const guides: Guide[] = guidesData.guides;
  const championsMap = keyBy(dataChampions.data, "apiName");
  const itemsMap = keyBy(dataItems.data, "apiName");
  const augmentsMap = keyBy(dataAugments.data, "apiName");

  const set = typeof dataChampions.set === 'number' ? dataChampions.set : parseFloat(dataChampions.set as string) || 15;
  const patch = dataChampions.version;
  const revivalSet = dataChampions.revivalSet || 13;

  return (
    <>
      <Title page="tierlist" set={set} patch={patch} />
      <TierListDisplay
        guides={guides}
        championsMap={championsMap}
        itemsMap={itemsMap}
        augmentsMap={augmentsMap}
        page="tierlist"
        setNumber={set}
        currentSet={set}
        revivalSet={revivalSet}
      />
    </>
  );
}