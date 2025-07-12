"use client";

import PageMenu from "@/components/PageMenu";
import TierSection from "./TierSection";
import {
  dataMapping,
  DataMappingKeys,
  DataMappingValue,
  DataPageKeys,
} from "@/lib/dataFilter";

import { useSearchParams } from "next/navigation";
import { Guide, Champion, Augment, Item, TierGroup } from "@/lib/types";

interface TierListDisplayProps {
  guides: Guide[];
  championsMap: Record<string, Champion>;
  itemsMap: Record<string, Item>;
  augmentsMap: Record<string, Augment>;
  page: DataPageKeys;
  setNumber: number;
  currentSet?: number;
  revivalSet?: number;
}
export default function TierListDisplay({
  guides,
  championsMap,
  augmentsMap,
  itemsMap,
  page,
  setNumber,
  currentSet = 15,
  revivalSet = 13
}: TierListDisplayProps) {
  const searchParams = useSearchParams();
  const filterType = searchParams.get("type") ?? "Show All";

  const typeFilter: DataMappingValue | string =
    filterType in dataMapping
      ? dataMapping[filterType as DataMappingKeys]
      : filterType;

  const filteredGuides =
    filterType === "Show All"
      ? guides
      : guides.filter((guide) => guide.style === typeFilter);

  const tierGroups = filteredGuides.reduce(
    (acc: TierGroup, guide: Guide) => {
      acc[guide.tier].push(guide);
      return acc;
    },
    { S: [], A: [], B: [], C: [], X: [] }
  );

  return (
    <>
      <PageMenu 
        page={page} 
        filterType={filterType} 
        setNumber={setNumber}
        currentSet={currentSet}
        revivalSet={revivalSet}
      />
      <div className="flex flex-col gap-5" role="navigation">
        {(["S", "A", "B", "C", "X"] as const).map(
          (tier) =>
            tierGroups[tier].length > 0 && (
              <TierSection
                key={tier}
                tier={tier}
                guides={tierGroups[tier]}
                championsMap={championsMap}
                itemsMap={itemsMap}
                augmentsMap={augmentsMap}
                page={page}
              />
            )
        )}
      </div>
    </>
  );
}
