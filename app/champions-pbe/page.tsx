import { DataFetcher } from "@/lib/data";
import Title from "@/components/Title";
import type { Metadata } from "next";
import { metadata } from "../layout";
import { getMetadataContent } from "@/lib/metadataContent";
import { DataPageKeys } from "@/lib/dataFilter";
import ChampionsDisplay from "@/components/champions/ChampionsDisplay";
import { Suspense } from "react";
import keyBy from "lodash/keyBy";

export async function generateMetadata(): Promise<Metadata> {
  const data = await DataFetcher("champions-pbe");

  if (!data) {
    return metadata;
  }

  const set = data.set;
  const patch = data.version;
  const { title, desc } = getMetadataContent(
    "champions" as DataPageKeys,
    set,
    patch
  );

  return {
    title,
    description: desc,
  };
}

export default async function ChampionsPage() {
  const dataChampions = await DataFetcher("champions-pbe");
  const dataTraits = await DataFetcher("traits-pbe");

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
  const traits = dataTraits.data || [];
  const traitsMap = keyBy(traits, "apiName");
  const setNumber = dataChampions.set || 15;
  const currentSet = dataChampions.currentSet
  const revivalSet = dataChampions.revivalSet || 13;

  return (
    <>
      <Title page="champions" set={setNumber} patch={dataChampions.version} />
      <Suspense fallback={<div>Đang tải dữ liệu...</div>}>
        <ChampionsDisplay
          page="champions-pbe"
          champions={champions}
          traitsMap={traitsMap}
          setNumber={setNumber}
          currentSet={currentSet}
          revivalSet={revivalSet}
        />
      </Suspense>
    </>
  );
}
