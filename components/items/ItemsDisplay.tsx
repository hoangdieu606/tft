// app/items/ItemsDisplay.tsx

"use client";

import { useState, useMemo } from "react";
import PageMenu2 from "../PageMenuV2";
import ItemsList from "@/components/items/ItemsList";
import { Item } from "@/lib/types";
import {
  dataMapping,
  DataMappingKeys,
  DataPageKeys,
} from "@/lib/dataFilter";
import keyBy from "lodash/keyBy";

interface ItemsDisplayProps {
  items: Item[];
  page: DataPageKeys;
  setNumber: number;
  currentSet?: number;
  revivalSet?: number;
}

export default function ItemsDisplay({
  items,
  page,
  setNumber,
  currentSet = 15,
  revivalSet = 13
}: ItemsDisplayProps) {
  // 1. Quản lý trạng thái bộ lọc tại client
  const [filterType, setFilterType] = useState("Show All");

  // Memoize itemsMap để tránh tính toán lại không cần thiết
  const itemsMap = useMemo(() => keyBy(items, "apiName"), [items]);

  // 2. Lọc danh sách trang bị bằng useMemo
  const filteredItems = useMemo(() => {
    if (filterType === "Show All") {
      return items;
    }
    const typeFilter = dataMapping[filterType as DataMappingKeys];
    return items.filter((item) => item.type === typeFilter);
  }, [items, filterType]);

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
      <ItemsList items={filteredItems} itemsMap={itemsMap} />
    </>
  );
}
