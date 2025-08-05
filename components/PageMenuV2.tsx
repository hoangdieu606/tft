// components/PageMenu.tsx

"use client";

import Dropdown from "./Dropdown";
import { dataFilter, DataPageKeys } from "@/lib/dataFilter";

interface Props {
  page: DataPageKeys;
  filterType: string;
  onFilterChange: (type: string) => void; // Prop mới để xử lý thay đổi bộ lọc
  setNumber: number;
  currentSet?: number;
  revivalSet?: number;
}

export default function PageMenu2({
  page,
  filterType,
  onFilterChange, // Sử dụng prop mới
  setNumber,
  currentSet = 15,
  revivalSet = 13,
}: Props) {
  // Bỏ đi: useRouter, useSearchParams, useCallback
  const { linkList, filterList } = dataFilter(page);

  const mapping = {
    champions: "Tướng",
    "champions-revival": "Tướng",
    traits: "Tộc Hệ",
    "traits-revival": "Tộc Hệ",
    augments: "Nâng Cấp",
    "augments-revival": "Nâng Cấp",
    items: "Trang Bị",
    "items-revival": "Trang Bị",
    tierlist: "Đội Hình",
    "tierlist-revival": "Đội Hình",
    "tierlist-finally": "Đội Hình",
    "tierlist-augments": "Nâng Cấp",
    "tierlist-items": "Trang Bị",
  };

  const pageSet = page.replace(/-revival|-finally/g, "");
  const pageRevival = pageSet + "-revival";
  const pageFinnally = pageSet + "-finally";

  let setOptions = [
    {
      text: `Set ${currentSet}`,
      href: pageSet,
    },
    {
      text: `Set ${revivalSet}`,
      href: pageRevival,
    },
  ];

  if (page.includes("tierlist")) {
    setOptions = [
      {
        text: `Set ${currentSet}`,
        href: pageSet,
      },
    ];
  }
  if (page === "tierlist") {
    setOptions = [
      {
        text: `Set ${currentSet}`,
        href: pageSet,
      },
      {
        text: `Set ${currentSet - 1}`,
        href: pageFinnally,
      },
      {
        text: `Set ${revivalSet}`,
        href: pageRevival,
      },
    ];
  }

  return (
    <div className="grid grid-cols-3 gap-4">
      <div className="flex">
        <Dropdown
          label={mapping[page]}
          options={linkList.map((option) => ({
            text: option.text,
            href: option.href,
          }))}
          selectedOption={page}
          type="link"
        />
      </div>
      <div className="flex justify-center">
        <Dropdown label={`Set ${setNumber}`} options={setOptions} type="link" />
      </div>
      {/* Dropdown bộ lọc được đơn giản hóa */}
      <div className="flex justify-end">
        <Dropdown
          label={filterType}
          options={filterList.map((text) => ({
            text,
            // Thay vì điều hướng router, gọi hàm callback onFilterChange
            onClick: () => onFilterChange(text),
          }))}
          selectedOption={filterType}
          type="filter"
        />
      </div>
    </div>
  );
}
