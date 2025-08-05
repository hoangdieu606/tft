// AugmentsDisplay.tsx

"use client";

import { useState, useMemo } from "react";
import PageMenu2 from "../PageMenuV2";
import AugsList from "@/components/augments/AugsList";
import { Augment } from "@/lib/types";
import {
  dataMapping,
  DataMappingKeys,
  DataPageKeys,
} from "@/lib/dataFilter";

interface AugmentsDisplayProps {
  augments: Augment[];
  page: DataPageKeys;
  setNumber: number;
  currentSet?: number;
  revivalSet?: number;
}

export default function AugmentsDisplay({
  augments,
  page,
  setNumber,
  currentSet = 15,
  revivalSet = 13,
}: AugmentsDisplayProps) {
  // 1. Quản lý trạng thái bộ lọc tại client
  const [filterType, setFilterType] = useState("Show All");

  // 2. Lọc danh sách nâng cấp bằng useMemo
  const filteredAugments = useMemo(() => {
    if (filterType === "Show All") {
      return augments;
    }
    const tierFilter = dataMapping[filterType as DataMappingKeys];
    return augments.filter((augment) => augment.tier === tierFilter);
  }, [augments, filterType]);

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
      <AugsList augments={filteredAugments} />
    </>
  );
}
