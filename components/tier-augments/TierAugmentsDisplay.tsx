// TierAugmentsDisplay.tsx

"use client";

import { useState, useMemo } from "react";
import PageMenu2 from "../PageMenuV2";
import {
  dataMapping,
  DataMappingKeys,
  DataPageKeys,
} from "@/lib/dataFilter";
import { Augment, TierAugmentsGroup } from "@/lib/types";
import TierAugmentsSection from "./TierAugmentsSection";

interface TierAugmentsDisplayProps {
  augments: Augment[];
  page: DataPageKeys;
  setNumber: number;
  currentSet?: number;
  revivalSet?: number;
}

export default function TierAugmentsDisplay({
  augments,
  page,
  setNumber,
  currentSet = 15,
  revivalSet = 13,
}: TierAugmentsDisplayProps) {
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

  // 3. Nhóm các nâng cấp đã lọc theo tier bằng useMemo
  const tierGroups = useMemo(() => {
    return filteredAugments.reduce(
      (acc: TierAugmentsGroup, augment: Augment) => {
        if (augment.tier2) {
          acc[augment.tier2 as keyof TierAugmentsGroup].push(augment);
        }
        return acc;
      },
      { S: [], A: [], B: [], C: [] }
    );
  }, [filteredAugments]);

  return (
    <>
      {/* 4. Truyền filterType và hàm onFilterChange xuống PageMenu */}
      <PageMenu2
        page={page}
        filterType={filterType}
        onFilterChange={setFilterType}
        setNumber={setNumber}
        currentSet={currentSet}
        revivalSet={revivalSet}
      />
      <div
        className="tier-comp-container mt-5 flex flex-col gap-5"
        role="navigation"
      >
        {(["S", "A", "B", "C"] as const).map(
          (tier) =>
            tierGroups[tier].length > 0 && (
              <TierAugmentsSection
                key={tier}
                tier={tier}
                augments={tierGroups[tier]}
              />
            )
        )}
      </div>
    </>
  );
}
