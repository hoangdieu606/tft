// TraitsDisplay.tsx

"use client";

import { useState, useMemo } from "react";
import PageMenu2 from "../PageMenuV2";
import TraitList from "./TraitList";
import { Champion, Trait } from "@/lib/types";
import {
  dataMapping,
  DataMappingKeys,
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
  // 1. Quản lý trạng thái bộ lọc tại client
  const [filterType, setFilterType] = useState("Show All");

  // 2. Lọc danh sách tộc/hệ bằng useMemo
  const filteredTraits = useMemo(() => {
    if (filterType === "Show All") {
      return traits;
    }
    const typeFilter = dataMapping[filterType as DataMappingKeys];
    return traits.filter((trait) => trait.type === typeFilter);
  }, [traits, filterType]);

  return (
    <>
      {/* 3. Truyền filterType và hàm onFilterChange xuống PageMenu */}
      <PageMenu2
        page={page}
        filterType={filterType}
        onFilterChange={setFilterType}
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
