"use client";

import { useRef, useState, useEffect } from "react";
import { ArrowDownCircleIcon, ArrowUpCircleIcon, FireIcon, SparklesIcon, XMarkIcon } from "@heroicons/react/24/outline";
import { Link } from "@/i18n/navigation";
import { tiers, type RankedComp } from "@/lib/aiTierList";
import Hexagon from "./Hexagon";

type Icon = { name: string; icon: string };
type Props = {
  comp: RankedComp;
  title: string;
  vi: boolean;
  units: Record<string, Icon & { cost: number }>;
  items: Record<string, Icon>;
  traits: string[];
  minMatches: number;
};

export default function AiCompCard({ comp, title, vi, units, items, traits, minMatches }: Props) {
  const modal = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (open) modal.current?.showModal();
  }, [open]);
  const carry = units[comp.carry];
  const firstItem = items[comp.items[comp.carry]?.[0]];
  const movement = comp.previousTier && comp.tier ? tiers.indexOf(comp.previousTier) - tiers.indexOf(comp.tier) : 0;
  const rising = (comp.shareDelta ?? 0) >= 0.01;
  const Badge = movement > 0 ? ArrowUpCircleIcon : movement < 0 ? ArrowDownCircleIcon
    : comp.discovered ? SparklesIcon : rising ? FireIcon : null;
  const badgeLabel = movement ? (movement > 0 ? (vi ? "Tăng hạng" : "Moved up") : (vi ? "Giảm hạng" : "Moved down"))
    : comp.discovered ? (vi ? "AI phát hiện" : "AI discovery") : (vi ? "Đang nổi" : "Trending");
  const pct = (value: number) => (100 * value).toFixed(1) + "%";
  const stats = comp.boards ? [
    ["Top 4", pct(comp.top4! / comp.boards)], ["Top 1", pct(comp.wins! / comp.boards)],
    [vi ? "Hạng TB" : "Avg. place", comp.average!.toFixed(2)],
    [vi ? "Tỷ lệ chơi" : "Play rate", pct(comp.pick!)],
  ] : [];

  return (
    <div className="w-[90px]">
      <button type="button" aria-haspopup="dialog" onClick={() => setOpen(true)}
        className="group relative block w-full rounded-lg text-center focus-visible:outline-2 focus-visible:outline-indigo-300">
        <span className={`champ-cost-${carry.cost} relative block size-[90px]`}>
          <Hexagon iconSize={90} imageSrc={carry.icon} name={carry.name} classNameImage="group-hover:scale-110" />
          {firstItem && <span className="absolute top-[70px] left-1/2 size-[27px] -translate-x-1/2">
            <Hexagon iconSize={27} imageSrc={firstItem.icon} name={firstItem.name} />
          </span>}
          {Badge && <span className="absolute -top-0.5 right-1 rounded-full bg-[#0f1510] p-0.5" title={badgeLabel}>
            <Badge aria-label={badgeLabel} className={`size-5 ${movement < 0 ? "text-rose-400" : movement > 0 ? "text-lime-300" : "text-amber-300"}`} />
          </span>}
        </span>
        <span className="mt-2.5 block text-xs leading-4 text-slate-100 group-hover:text-indigo-200">{title}</span>
        <span className={`mt-1 block text-[11px] font-bold tabular-nums ${comp.tier ? "text-emerald-300" : "text-slate-400"}`}>
          {comp.tier ? `Top 4 · ${stats[0][1]}` : `${comp.matches}/${minMatches} ${vi ? "trận" : "games"}`}
        </span>
        {comp.tier && <span className="block text-[10px] tabular-nums text-slate-400">
          {comp.matches} {vi ? "trận" : "matches"}
        </span>}
      </button>
      {open && <dialog ref={modal} aria-label={title} onClose={() => setOpen(false)}
        onClick={e => { if (e.target === e.currentTarget) modal.current?.close(); }}
        className="fixed inset-0 m-auto max-h-[88dvh] w-[min(35rem,94vw)] overflow-y-auto overscroll-contain rounded-2xl border border-indigo-300/20 bg-[#101624] p-0 text-left text-sm text-slate-200 shadow-2xl backdrop:bg-black/75">
        <div className="space-y-4 p-4 sm:p-6">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs font-bold text-indigo-300">
                AI CatBoost · {comp.tier ? `Tier ${comp.tier}` : (vi ? "Chưa xếp hạng" : "Unranked")}
                {movement !== 0 && ` · ${comp.previousTier} → ${comp.tier}`}
                {comp.discovered && (vi ? " · AI phát hiện" : " · AI discovery")}
              </p>
              <h2 className="mt-1 text-xl font-black text-white">{title}</h2>
            </div>
            <button type="button" aria-label={vi ? "Đóng" : "Close"} onClick={() => modal.current?.close()}
              className="shrink-0 rounded-full bg-white/5 p-2 hover:bg-white/10"><XMarkIcon className="size-5"/></button>
          </div>
          {comp.tier ? (
            <>
              <dl className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
                {stats.map(([key, value]) => <div key={key} className="rounded-xl bg-white/5 px-2 py-3 text-center">
                  <dt className="text-xs text-slate-400">{key}</dt>
                  <dd className="text-lg font-bold tabular-nums text-white">{value}</dd>
                </div>)}
              </dl>
              <p className="text-xs leading-5 text-slate-300">
                {vi ? `${comp.boards} bàn cờ trong ${comp.matches} trận · Cấp trung bình ${comp.level}`
                  : `${comp.boards} boards in ${comp.matches} matches · Average level ${comp.level}`}
                <br />
                {vi ? "Chênh lệch Top 4 do CatBoost ước tính" : "Estimated CatBoost top four lift"}
                {` ${comp.lift! > 0 ? "+" : ""}${(100 * comp.lift!).toFixed(2)} ${vi ? "điểm %" : "pp"}`}
                <br />
                {vi ? "Tỷ lệ chơi so với nửa đầu mẫu" : "Play rate vs. first half of sample"}
                {` ${comp.shareDelta! > 0 ? "+" : ""}${(100 * comp.shareDelta!).toFixed(2)} ${vi ? "điểm %" : "pp"}`}
                {rising && (vi ? " · Đang nổi" : " · Trending")}
              </p>
            </>
          ) : <p className="text-amber-200">{vi
            ? `Mới ghi nhận ${comp.matches} trận tương tự. Cần ít nhất ${minMatches} trận để xếp hạng.`
            : `Found ${comp.matches} similar matches. Ranking requires at least ${minMatches}.`}</p>}
          <div>
            <h3 className="text-sm font-bold text-white">{vi ? "Đội hình và trang bị thường gặp" : "Lineup and common items"}</h3>
            <p className="mt-1 text-xs text-slate-400">{traits.join(" · ")}</p>
            <div className="mt-3 grid gap-1.5 sm:grid-cols-2">
              {comp.units.map(id => (
                <div key={id} className="flex flex-wrap items-center gap-x-2 gap-y-1 rounded-lg bg-white/[.035] px-2 py-1.5">
                  <div className={`champ-cost-${units[id].cost} size-9 shrink-0`} style={{ order: 0 }}><Hexagon iconSize={36} name={units[id].name} imageSrc={units[id].icon}/></div>
                  <div className="min-w-0">
                    <p className="text-xs font-bold">{units[id].name}</p>
                    <p className="text-[10px] text-indigo-300">{id === comp.carry ? (vi ? "Chủ lực" : "Carry")
                      : id === comp.tank ? (vi ? "Chống chịu" : "Tank") : ""}</p>
                  </div>
                  <div className="ml-auto flex shrink-0 gap-0.5">
                    {comp.items[id]?.map(k => items[k] && <span key={k} title={items[k].name} className="size-6">
                      <Hexagon iconSize={24} name={items[k].name} imageSrc={items[k].icon} />
                    </span>)}
                  </div>
                  {comp.items[id]?.length > 0 && <p className="w-full text-[11px] leading-4 text-slate-400">
                    {comp.items[id].map(k => items[k]?.name).filter(Boolean).join(" · ")}
                  </p>}
                </div>
              ))}
            </div>
          </div>
          {comp.swaps.length > 0 && <div>
            <h3 className="mb-1 text-sm font-bold">{vi ? "Phương án thay tướng" : "Observed swaps"}</h3>
            {comp.swaps.map(([a, b, n]) => <p key={a+b} className="text-sm text-slate-300">
              {units[a]?.name} → {units[b]?.name} · {n} {vi ? "bàn" : "boards"}
            </p>)}
          </div>}
          {!comp.discovered && <Link href={`/tierlist/${comp.slug}`}
            className="block rounded-xl bg-indigo-600 px-3 py-2.5 text-center font-bold text-white hover:bg-indigo-500">
            {vi ? "Xem hướng dẫn và vị trí của TFT Academy" : "See TFT Academy guide and positioning"} →
          </Link>}
        </div>
      </dialog>}
    </div>
  );
}
