// TierItemsDisplay.tsx
"use client";

import { useState, useMemo } from "react";
import PageMenu2 from "../PageMenuV2";
import { dataMapping, DataMappingKeys, DataPageKeys } from "@/lib/dataFilter";
import { Item, TierItemsGroup } from "@/lib/types";
import TierItemsSection from "./TierItemsSection";

interface TierItemsDisplayProps {
  items: Item[];
  itemsMap: Record<string, Item>;
  page: DataPageKeys;
  setNumber: number;
  currentSet?: number;
  revivalSet?: number;
}

export default function TierItemsDisplay({
  items,
  itemsMap,
  page,
  setNumber,
  currentSet = 15,
  revivalSet = 13,
}: TierItemsDisplayProps) {
  // 1. Quản lý trạng thái bộ lọc tại client
  const [filterType, setFilterType] = useState("Show All");

  // 2. Lọc danh sách trang bị bằng useMemo
  const filteredItems = useMemo(() => {
    if (filterType === "Show All") {
      return items;
    }
    const typeFilter = dataMapping[filterType as DataMappingKeys];
    return items.filter((item) => item.type === typeFilter);
  }, [items, filterType]);

  // 3. Nhóm các trang bị đã lọc theo tier bằng useMemo
  const tierGroups = useMemo(() => {
    return filteredItems.reduce(
      (acc: TierItemsGroup, item: Item) => {
        if (item.tier) {
          acc[item.tier as keyof TierItemsGroup].push(item);
        } else {
          // Xử lý các trang bị không có tier (ví dụ: trang bị thành phần)
          acc.X.push(item);
        }
        return acc;
      },
      { S: [], A: [], B: [], C: [], X: [] }
    );
  }, [filteredItems]);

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
        {(["S", "A", "B", "C", "X"] as const).map(
          (tier) =>
            tierGroups[tier].length > 0 && (
              <TierItemsSection
                key={tier}
                tier={tier}
                items={tierGroups[tier]}
                itemsMap={itemsMap}
              />
            )
        )}
      </div>
    </>
  );
}
