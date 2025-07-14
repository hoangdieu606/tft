"use client";

import { useSearchParams } from "next/navigation";
import PageMenu from "@/components/PageMenu";
import ChampionList from "./ChampionList";
import { Champion, Trait } from "@/lib/types";
import {
  dataMapping,
  DataMappingKeys,
  DataMappingValue,
  DataPageKeys
} from "@/lib/dataFilter";

interface ChampionsDisplayProps {
  champions: Champion[];
  traitsMap: Record<string, Trait>;
  page: DataPageKeys;
  setNumber: number;
  currentSet?: number;
  revivalSet?: number;
}

export default function ChampionsDisplay({
  champions,
  traitsMap,
  page,
  setNumber,
  currentSet = 15,
  revivalSet = 13
}: ChampionsDisplayProps) {
  const searchParams = useSearchParams();
  const filterType = searchParams.get("type") ?? "Show All";

  const typeFilter: DataMappingValue | string =
    filterType in dataMapping
      ? dataMapping[filterType as DataMappingKeys]
      : filterType;

  const filteredChampions =
    filterType === "Show All"
      ? champions
      : champions.filter((c) => c.cost === typeFilter);

  return (
    <>
      {/* <PageMenu 
        page={page} 
        filterType={filterType} 
        setNumber={setNumber}
        currentSet={currentSet}
        revivalSet={revivalSet}
      /> */}
      <ChampionList champions={filteredChampions} traitsMap={traitsMap} />
    </>
  );
}
