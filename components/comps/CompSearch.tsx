"use client";

import { createContext, useContext, useMemo, useState, type ReactNode } from "react";
import { MagnifyingGlassIcon, XMarkIcon } from "@heroicons/react/24/outline";
import { useLocale } from "next-intl";
import { findComps, type CompIndex } from "@/lib/compSearch";
import { Link } from "@/i18n/navigation";

const Matches = createContext<Map<string, string> | null>(null);

export function CompSearch({ index, heading, children, filtered }: {
  index: CompIndex; heading: ReactNode; children: ReactNode; filtered: boolean;
}) {
  const vi = useLocale() === "vi";
  const [query, setQuery] = useState("");
  const matches = useMemo(() => findComps(index, query), [index, query]);
  const prompt = vi ? "Tìm đội hình, tướng, tộc hệ, đồ, lõi…" : "Find comps, units, traits, items…";
  return (
    <Matches.Provider value={matches}>
      <div className="mb-6 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        {heading}
        <div className="relative shrink-0 md:w-80">
          <MagnifyingGlassIcon className="pointer-events-none absolute top-3 left-3.5 size-5 text-slate-400"/>
          <input type="search" value={query} onChange={e => setQuery(e.target.value)}
            maxLength={120} aria-label={prompt} placeholder={prompt}
            className="h-11 w-full rounded-xl border border-white/15 bg-[#0d121e]/80 pr-9 pl-11 text-sm placeholder:text-slate-400 focus:border-indigo-400 focus:ring-2 focus:ring-indigo-400/25 focus:outline-none [&::-webkit-search-cancel-button]:hidden"/>
          {query && <button className="absolute top-0 right-0 grid size-11 place-items-center"
            aria-label={vi ? "Xóa tìm kiếm" : "Clear search"} onClick={() => setQuery("")}><XMarkIcon className="size-4"/></button>}
        </div>
      </div>
      <div aria-live="polite" className="text-sm text-indigo-200">
        {matches && <p className="mb-4">
          {vi ? `${matches.size} đội hình phù hợp` : `${matches.size} matching comps`}
          {" · "}{vi ? "Dùng dấu + để kết hợp, ví dụ Qiyana + Đại Bác Hải Tặc" : "Combine with +, e.g. Qiyana + Gold Collector"}
          {filtered && <Link className="ml-2 underline" href="/">{vi ? "Xem tất cả" : "View all"}</Link>}
        </p>}
      </div>
      {children}
    </Matches.Provider>
  );
}

export function MatchingTier({ slugs, children }: { slugs: string[]; children: ReactNode }) {
  const matches = useContext(Matches);
  return !matches || slugs.some(slug => matches.has(slug)) ? children : null;
}

export function MatchingComp({ slug, children }: { slug: string; children: ReactNode }) {
  const matches = useContext(Matches);
  if (!matches) return children;
  if (!matches.has(slug)) return null;
  return (
    <div className="flex w-[90px] flex-col items-center gap-1.5">
      {children}
      <span className="order-last text-center text-[11px] leading-4 text-indigo-200">{matches.get(slug)}</span>
    </div>
  );
}
