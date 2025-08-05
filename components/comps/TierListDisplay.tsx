// app/tierlist/TierListDisplay.tsx

"use client";

import { useState, useMemo } from "react";
import PageMenu2 from "../PageMenuV2";
import TierSection from "@/components/comps/TierSection"; // Giữ nguyên
import { Guide, Champion, Augment, Item, TierGroup } from "@/lib/types";
import { DataPageKeys } from "@/lib/dataFilter";

interface TierListDisplayProps {
  guides: Guide[];
  championsMap: Record<string, Champion>;
  itemsMap: Record<string, Item>;
  augmentsMap: Record<string, Augment>;
  page: DataPageKeys;
  setNumber: number;
  currentSet: number;
  revivalSet: number;
}

export default function TierListDisplay({
  guides,
  championsMap,
  augmentsMap,
  itemsMap,
  page,
  setNumber,
  currentSet,
  revivalSet,
}: TierListDisplayProps) {
  // Sử dụng useState để quản lý trạng thái bộ lọc ngay tại client
  const [filterType, setFilterType] = useState("Show All");

  // Sử dụng useMemo để tối ưu, chỉ lọc lại khi 'guides' hoặc 'filterType' thay đổi
  const filteredGuides = useMemo(() => {
    if (filterType === "Show All") {
      return guides;
    }
    return guides.filter((guide) => guide.style === filterType);
  }, [guides, filterType]);

  // Nhóm các guides đã lọc theo tier
  const tierGroups = useMemo(() => {
    return filteredGuides.reduce(
      (acc: TierGroup, guide: Guide) => {
        acc[guide.tier].push(guide);
        return acc;
      },
      { S: [], A: [], B: [], C: [], X: [] }
    );
  }, [filteredGuides]);

  return (
    <>
      <PageMenu2
        page={page}
        filterType={filterType}
        onFilterChange={setFilterType} // Truyền hàm cập nhật state xuống PageMenu
        setNumber={setNumber}
        currentSet={currentSet}
        revivalSet={revivalSet}
      />
      <div className="mt-5 flex flex-col gap-5" role="navigation">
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