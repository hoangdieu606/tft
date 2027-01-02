"use client";

import { useMemo, useState } from "react";
import {
  ArrowDownIcon, ArrowPathIcon, CheckIcon, MagnifyingGlassIcon,
  SparklesIcon, XMarkIcon,
} from "@heroicons/react/24/outline";
import { categories, recommend, type Category, type Model } from "@/lib/compRecommender";
import type { Game } from "@/lib/boardAnalysis";
import BoardAdvice from "./BoardAdvice";
import Recommendation, { Portrait } from "./Recommendation";

const normalize = (word: string) => word.toLowerCase().normalize("NFD")
  .replace(/\p{M}/gu, "").replaceAll("đ", "d").replace(/[^a-z0-9]/g, "");

function examplePicks({ profiles, choices }: Model) {
  const sample = profiles.find(p => p.slug === "renegade-qiyana-reroll") ?? profiles[0];
  if (!sample) return [];
  const ids = Object.keys(sample.signals);
  return categories.map(kind => ids.find(id => {
    const signal = sample.signals[id];
    if (choices[id].kind !== kind) return false;
    if (kind === "champion") return id === sample.carry;
    if (kind === "augment") return signal.role !== "optional";
    return signal.holder === sample.carry;
  }) ?? ids.find(id => choices[id].kind === kind)).filter(id => id !== undefined);
}

export default function CompCoach({ model, vi, game }: { model: Model; vi: boolean; game: Game }) {
  const { choices } = model;
  const [category, setCategory] = useState<Category>("champion");
  const [selected, setSelected] = useState<string[]>([]);
  const [query, setQuery] = useState("");
  const [expanded, setExpanded] = useState(0);
  const labels = vi
    ? { champion: "Tướng", augment: "Lõi", artifact: "Tạo tác", item: "Trang bị" }
    : { champion: "Units", augment: "Augments", artifact: "Artifacts", item: "Items" };
  const example = useMemo(() => examplePicks(model), [model]);
  const { results, unknown, count } = useMemo(() => recommend(model, selected), [model, selected]);
  const history = results.some(row => row.history) ? model.catBoost : undefined;
  const regionNames = vi
    ? { NA1: "Bắc Mỹ", JP1: "Nhật Bản", TW2: "Đài Loan", KR: "Hàn Quốc", VN2: "Việt Nam" }
    : { NA1: "North America", JP1: "Japan", TW2: "Taiwan", KR: "Korea", VN2: "Vietnam" };
  const regions = Object.entries(regionNames)
    .filter(([id]) => history?.regions.includes(id)).map(([, name]) => name);
  const servers = new Intl.ListFormat(vi ? "vi" : "en").format(regions);
  const location = !servers ? "" : vi
    ? ` trên ${regions.length > 1 ? "các " : ""}máy chủ ${servers}`
    : ` across ${servers}`;
  const rank = history && {
    challenger: vi ? "Thách Đấu" : "Challenger",
    grandmaster: vi ? "Đại Cao Thủ trở lên" : "Grandmaster+",
    master: vi ? "Cao Thủ trở lên" : "Master+",
  }[history.minimumTier];
  const needle = normalize(query);
  const options = useMemo(() => Object.values(choices)
    .filter(x => x.kind === category)
    .filter(x => [x.name, x.alias, x.tag].some(text => text && normalize(text).includes(needle)))
    .sort((a, b) => Number(normalize(b.name) === needle) - Number(normalize(a.name) === needle)
      || Number(!!b.weight) - Number(!!a.weight)
      || (a.cost ?? 0) - (b.cost ?? 0)
      || a.name.localeCompare(b.name, vi ? "vi" : "en")), [choices, category, needle, vi]);

  function update(ids: string[]) {
    setSelected(ids);
    setExpanded(0);
    if (!ids.length) setQuery("");
  }
  function toggle(id: string) {
    update(selected.includes(id) ? selected.filter(pick => pick !== id) : [...selected, id]);
  }

  return (
    <div className="grid items-start gap-5 text-sm text-slate-300 lg:grid-cols-[1.15fr_1fr]">
      <div className="min-w-0">
        <section className="min-w-0 rounded-2xl border border-white/10 bg-[#121827] p-3 sm:p-5">
          <div className="mb-3 flex items-center justify-between gap-2">
            <h2 className="text-base text-white">{vi ? "Bạn đang có gì?" : "What do you have?"}</h2>
            <button type="button" disabled={!selected.length} onClick={() => update([])}
              className="flex items-center gap-1.5 text-xs font-bold text-indigo-200 hover:text-white disabled:opacity-50">
              <ArrowPathIcon className="size-3.5" />{vi ? "Chọn lại" : "Reset"}
            </button>
          </div>
          <div className="mb-4 flex min-h-12 flex-wrap items-center gap-2 rounded-xl border border-dashed border-white/15 bg-slate-950/30 p-2">
            {!selected.length && <span className="px-1 text-xs text-slate-400">{vi ? "Chọn một hoặc nhiều mục bên dưới" : "Select one or more options below"}</span>}
            {selected.map(id => (
              <button key={id} onClick={() => toggle(id)} aria-label={(vi ? "Bỏ " : "Remove ") + choices[id].name}
                className="flex items-center gap-1.5 rounded-lg border border-indigo-400/30 bg-indigo-500/15 py-1 pr-2 pl-1 text-xs font-bold text-indigo-100 hover:border-rose-300">
                <Portrait choice={choices[id]} size={22} />
                {choices[id].name}<XMarkIcon className="size-3.5" />
              </button>
            ))}
          </div>
          <div className="grid grid-cols-4 gap-1 rounded-xl bg-[#0a0f1c] p-1">
            {categories.map(kind => (
              <button key={kind} aria-pressed={category === kind} type="button"
                onClick={() => { setCategory(kind); setQuery(""); }}
                className={`rounded-lg py-2.5 text-[11px] font-bold sm:text-sm ${category === kind
                  ? "bg-gradient-to-r from-indigo-600 to-violet-500 text-white" : "hover:bg-white/10"}`}>
                {labels[kind]}
              </button>
            ))}
          </div>
          <div className="relative my-3">
            <MagnifyingGlassIcon className="pointer-events-none absolute top-3 left-3 size-4 text-slate-400"/>
            <input type="search" value={query} onChange={e => setQuery(e.target.value)}
              placeholder={vi ? "Tìm tên tiếng Việt hoặc tiếng Anh…" : "Search English or Vietnamese names…"}
              aria-label={(vi ? "Tìm " : "Search ") + labels[category]}
              className="h-10 w-full rounded-xl border border-white/10 bg-slate-950/50 pr-3 pl-10 text-sm outline-none placeholder:text-slate-400 focus:border-indigo-400" />
          </div>
          <div key={category + needle} className="grid max-h-72 grid-cols-2 content-start gap-1.5 overflow-y-auto overscroll-contain pr-1 sm:grid-cols-3 lg:max-h-96">
            {options.map(x => {
              const active = selected.includes(x.id);
              return (
                <button key={x.id} type="button" aria-pressed={active} title={x.name}
                  onClick={() => toggle(x.id)}
                  className={`relative flex min-h-14 items-center gap-2 rounded-xl border p-1.5 text-left text-xs font-semibold ${active
                    ? "border-emerald-400/70 bg-emerald-400/10 text-white"
                    : "border-white/5 bg-white/[.025] hover:border-indigo-400/60 hover:bg-indigo-400/10"}`}>
                  <Portrait choice={x} size={32} />
                  <span className="min-w-0 break-words">
                    {x.name}
                    <span className="block text-[10px] leading-4 font-medium text-slate-400">
                      {!x.weight ? (vi ? "Chưa có điểm" : "Unscored")
                        : x.cost ? (vi ? `${x.cost} vàng` : `${x.cost}-cost`) : x.tag}
                    </span>
                  </span>
                  {active && <CheckIcon className="absolute top-0.5 right-0.5 size-3 rounded-full bg-emerald-300 text-slate-950" />}
                </button>
              );
            })}
            {!options.length && <p className="col-span-full py-6 text-center">{vi ? "Không tìm thấy. Thử tên khác hoặc đổi nhóm." : "No matches. Try another name or category."}</p>}
          </div>
          <div className="mt-3 flex items-center justify-between gap-2 text-xs">
            <span className="text-slate-400">{options.length} {labels[category].toLowerCase()}</span>
            {selected.length > 0 && <a href="#recommendations" className="flex items-center gap-1 rounded-lg bg-indigo-500/20 px-3 py-2 font-bold text-indigo-100 lg:hidden">
              {vi ? "Xem gợi ý" : "See results"} <ArrowDownIcon className="size-4" />
            </a>}
          </div>
        </section>
        {selected.length > 0 && <BoardAdvice game={game} choices={choices} selected={selected} vi={vi} onAdd={toggle} />}
      </div>
      <section id="recommendations" className="min-w-0 scroll-mt-20 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="flex items-center gap-2 text-base text-white">
            <SparklesIcon className="size-5 text-indigo-300" />
            {vi ? "Đội hình gợi ý" : "Suggested comps"}
          </h2>
          <span role="status" className="text-xs text-slate-400">
            {count > 0 && (vi ? `Hiển thị ${results.length}/${count} bài` : `${results.length} of ${count} matches`)}
          </span>
        </div>
        {!selected.length && (
          <div className="rounded-2xl border border-indigo-400/25 bg-gradient-to-br from-indigo-500/15 via-[#151b2b] to-slate-900 p-5 sm:p-7">
            <h3 className="text-lg text-white">{vi ? "Chưa biết nên xoay sang bài nào?" : "Not sure which comp to play?"}</h3>
            <p className="mt-2 leading-6">{vi
              ? "Bắt đầu với tướng hoặc lõi bạn muốn giữ. Thêm tạo tác và trang bị để so sánh tối đa ba đội hình, xem ai cầm đồ và nên tìm tướng nào."
              : "Start with a unit or augment you want to keep. Add artifacts and items to compare up to three builds, see item holders and plan your next move."}</p>
            {example.length > 0 && (
              <div className="mt-5 border-t border-white/10 pt-5">
                <div className="flex gap-2">{example.map(id => <Portrait key={id} choice={choices[id]} size={42} />)}</div>
                <p className="my-3 text-xs leading-5 text-slate-300">{example.map(id => choices[id].name).join(" + ")}</p>
                <button className="rounded-xl bg-indigo-600 px-4 py-2.5 font-bold text-white hover:bg-indigo-500"
                  onClick={() => update(example)}>{vi ? "Thử ví dụ này" : "Try this example"}</button>
              </div>
            )}
          </div>
        )}
        {unknown.length > 0 && (
          <p className="rounded-xl border border-amber-400/20 bg-amber-400/5 p-3 leading-6 text-amber-200">
            {vi ? "Chưa đủ dữ liệu để tính vào điểm đội hình" : "Insufficient data for comp scoring"} · {unknown.map(id => choices[id].name).join(", ")}
          </p>
        )}
        {selected.length > 0 && !results.length && (
          <p>{vi ? "Hãy thêm tướng hoặc trang bị khác để nhận gợi ý." : "Add a different unit or item to get suggestions."}</p>
        )}
        {results.length > 0 && <p className="text-xs leading-5 text-slate-400">
          {vi ? "Điểm thể hiện độ khớp, không dự đoán tỷ lệ thắng. " : "Scores measure fit, not win probability. "}
          {history ? (vi
            ? `Khi các đội hình bằng điểm, AI ưu tiên kết quả từ CatBoost, sau đó xét bảng xếp hạng của TFT Academy. CatBoost học từ ${history.matches} trận của người chơi ${rank}${location}.`
            : `CatBoost breaks ties first, followed by TFT Academy’s tier list. CatBoost learned from ${history.matches} matches played by ${rank} players${location}.`)
            : (vi ? "Các gợi ý này dùng k-NN. Khi các đội hình bằng điểm, AI tham khảo bảng xếp hạng của TFT Academy."
              : "These suggestions use k-NN. TFT Academy’s tier list breaks ties.")}
        </p>}
        {results.map((result, i) => (
          <Recommendation key={result.profile.slug} result={result} game={game} choices={choices} vi={vi}
            rank={i + 1} expanded={expanded === i} onToggle={() => setExpanded(expanded === i ? -1 : i)} />
        ))}
        <details className="rounded-xl border border-white/10 px-4 py-3 text-xs leading-5">
          <summary className="cursor-pointer font-bold text-indigo-200">{vi ? "AI tính điểm thế nào?" : "How does scoring work?"}</summary>
          <p className="mt-2">{vi
            ? "Mô hình k-NN so sánh các lựa chọn với từng hướng dẫn. Lõi và tạo tác được ưu tiên. Tướng, kỹ năng và các mốc tộc hệ ở phần phân tích lấy từ dữ liệu mùa hiện tại. Chủ lực và đồ cuối trận được ưu tiên hơn tướng đầu trận hay mảnh đồ. Điểm tăng khi bạn có đúng tướng cầm đồ và được giảm khi có ít thông tin."
            : "A k-NN model compares your picks with each guide. Augments and artifacts carry more weight. Board analysis uses current set data for units, abilities and traits. Carries and final items outweigh early units and components. Matching holders earn a bonus. Sparse inputs reduce the score."}</p>
          <p className="mt-2">{vi
            ? "Khi có đủ trận cùng phiên bản, CatBoost học từ các tướng trên bàn cuối trận và kết quả Top 4. Khi điểm khớp bằng nhau, AI so sánh tín hiệu này trước Tier. Bài thiếu dữ liệu được coi là trung tính. Lõi và trang bị vẫn do k-NN đánh giá."
            : "With enough current patch data, CatBoost learns from final units and top-four finishes. It breaks fit ties before tier, treating missing data as neutral. k-NN handles augments and items."}</p>
          <p className="mt-2">{vi
            ? "Mỗi loại chỉ tính một lần. AI không được huấn luyện bằng thứ hạng Tier List. Công cụ không biết số bản sao, lượng vàng hay đối thủ đang tranh bài. Các lựa chọn được xử lý ngay trên trình duyệt."
            : "Each distinct pick counts once. Tier labels are not used for training. Copies, gold and opponents are not tracked. Recommendations run in your browser."}</p>
        </details>
      </section>
    </div>
  );
}
