"use client";

import { useCallback } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Dropdown from "./Dropdown";
import { dataFilter, DataPageKeys } from "@/lib/dataFilter";

interface Props {
  page: DataPageKeys;
  filterType: string;
  setNumber: number;
  currentSet?: number;
  revivalSet?: number;
}

export default function PageMenu({
  page,
  filterType = "Show All",
  setNumber,
  currentSet = 15,
  revivalSet = 13,
}: Props) {
  const { linkList, filterList } = dataFilter(page);
  const router = useRouter();
  const params = useSearchParams();

  const handleFilterClick = useCallback(
    (type: string) => {
      const newParams = new URLSearchParams(params.toString());
      if (type === "Show All") {
        newParams.delete("type");
      } else {
        newParams.set("type", type);
      }
      router.push(`?${newParams.toString()}`);
    },
    [params, router]
  );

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

  if (
    page === "tierlist" ||
    page === "tierlist-augments" ||
    page === "tierlist-items"
  ) {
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

  /*  if (page === "tierlist-augments" || page === "tierlist-items") {
    setOptions = [
      {
        text: `Set ${currentSet}`,
        href: pageSet,
      },
    ];
  } */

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
      <div className="flex justify-end">
        <Dropdown
          label={filterType}
          options={filterList.map((text) => ({
            text,
            onClick: () => handleFilterClick(text),
          }))}
          selectedOption={filterType}
          type="filter"
        />
      </div>
    </div>
  );
}
