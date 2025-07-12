"use client";

import { useSearchParams } from "next/navigation";
import PageMenu from "@/components/PageMenu";
import TraitList from "./TraitList";
import { Champion, Trait } from "@/lib/types";
import {
  dataMapping,
  DataMappingKeys,
  DataMappingValue,
  DataPageKeys,
} from "@/lib/dataFilter";

interface TraitsDisplayProps {
  traits: Trait[];
  championsMap: Record<string, Champion>;
  traitsMap: Record<string, Trait>;
  page: DataPageKeys;
  setNumber: number;
  currentSet?: number;
  revivalSet?: number;
}

export default function TraitsDisplay({
  traits,
  championsMap,
  traitsMap,
  page,
  setNumber,
  currentSet = 15,
  revivalSet = 13,
}: TraitsDisplayProps) {
  const searchParams = useSearchParams();
  const filterType = searchParams.get("type") ?? "Show All";

  // Logic lọc tộc/hệ
  const typeFilter: DataMappingValue | string =
    filterType in dataMapping
      ? dataMapping[filterType as DataMappingKeys]
      : filterType;

  const filteredTraits =
    filterType === "Show All"
      ? traits
      : traits.filter((trait) => trait.type === typeFilter);

  return (
    <>
      <PageMenu 
        page={page} 
        filterType={filterType} 
        setNumber={setNumber}
        currentSet={currentSet}
        revivalSet={revivalSet}
      />
      <TraitList
        traits={filteredTraits}
        championsMap={championsMap}
        traitsMap={traitsMap}
      />
    </>
  );
}
