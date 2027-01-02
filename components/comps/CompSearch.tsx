"use client";

import { createContext, useContext, useMemo, useState, type ReactNode } from "react";
import { MagnifyingGlassIcon, SparklesIcon, XMarkIcon } from "@heroicons/react/24/outline";
import { useLocale } from "next-intl";
import { findComps, type CompIndex } from "@/lib/compSearch";
import { Link } from "@/i18n/navigation";

import TierSources from "./TierSources";
import TierCompNav from "./TierCompNav";
import MenuTier from "../MenuTier";

const Matches = createContext<Map<string, string> | null>(null);

export function CompSearch({ index, heading, children, filtered, aiStyles, discoveries }: {
  index: CompIndex; heading: ReactNode; children: ReactNode; filtered: boolean; aiStyles?: Record<string, string>; discoveries?: string[];
}) {
  const vi = useLocale() === "vi";
  const [query, setQuery] = useState("");
  const [style, setStyle] = useState("all");
  const [onlyNew, setOnlyNew] = useState(false);
  const matches = useMemo(() => {
    const hits = findComps(index, query);
    if (!aiStyles || (style === "all" && !onlyNew)) return hits;
    return new Map(index.rows.filter(r => (style === "all" || aiStyles[r.slug] === style)
      && (!onlyNew || discoveries?.includes(r.slug)) && (!hits || hits.has(r.slug)))
      .map(r => [r.slug, hits?.get(r.slug) ?? ""]));
  }, [index, query, aiStyles, style, discoveries, onlyNew]);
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
          {query && (vi ? " · Dùng dấu + để kết hợp tướng và trang bị" : " · Combine champions and items with +")}
          {filtered && <Link className="ml-2 underline" href="/">{vi ? "Xem tất cả" : "View all"}</Link>}
        </p>}
      </div>
      <TierSources vi={vi} ai={!!aiStyles} />
      {aiStyles && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/10 bg-[#121824] p-3">
          <MenuTier />
          <TierCompNav available={Object.values(aiStyles)} current={style} onChange={setStyle} />
        </div>
      )}
      {discoveries && (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
          {discoveries.length > 0 && <button type="button" onClick={() => setOnlyNew(!onlyNew)} aria-pressed={onlyNew}
            className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1.5 text-amber-200 ${onlyNew
              ? "border-amber-300/70 bg-amber-400/15" : "border-amber-300/15 hover:border-amber-300/40"}`}>
            <SparklesIcon className="size-4" />{vi ? `${discoveries.length} biến thể do AI phát hiện` : `${discoveries.length} AI-discovered variants`}
            {onlyNew && <XMarkIcon className="size-3.5"/>}
          </button>}
          <a href="#method" className="text-indigo-300 hover:underline">{vi ? "AI xếp hạng thế nào?" : "How are comps ranked?"} ↓</a>
        </div>
      )}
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
  if (!matches.get(slug)) return children;
  return (
    <div className="flex w-[90px] flex-col items-center gap-1.5">
      {children}
      <span className="order-last text-center text-[11px] leading-4 text-indigo-200">{matches.get(slug)}</span>
    </div>
  );
}
