// ChampionsDisplay.tsx

"use client";

import { useState, useMemo } from "react";
import PageMenuV2 from "@/components/PageMenuV2";
import ChampionList from "./ChampionList";
import { Champion, Trait } from "@/lib/types";
import {
  dataMapping,
  DataMappingKeys,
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
  // 1. Quản lý trạng thái bộ lọc tại client
  const [filterType, setFilterType] = useState("Show All");

  // 2. Lọc danh sách tướng bằng useMemo để tối ưu hiệu năng
  const filteredChampions = useMemo(() => {
    if (filterType === "Show All") {
      return champions;
    }
    // Lấy giá trị số từ dataMapping
    const costFilter = dataMapping[filterType as DataMappingKeys];
    return champions.filter((c) => c.cost === costFilter);
  }, [champions, filterType]);

  return (
    <>
      {/* 3. Truyền filterType và hàm onFilterChange xuống PageMenu */}
      <PageMenuV2
        page={page}
        filterType={filterType}
        onFilterChange={setFilterType}
        setNumber={setNumber}
        currentSet={currentSet}
        revivalSet={revivalSet}
      />
      <ChampionList champions={filteredChampions} traitsMap={traitsMap} />
    </>
  );
}
