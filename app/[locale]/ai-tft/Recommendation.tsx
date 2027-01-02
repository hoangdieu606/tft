import { useState } from "react";
import Image from "next/image";
import { ArrowRightIcon, CheckCircleIcon, ChevronDownIcon } from "@heroicons/react/24/outline";
import { Link } from "@/i18n/navigation";
import type { Game } from "@/lib/boardAnalysis";
import type { Choice, Evidence, Model, recommend } from "@/lib/compRecommender";

export type Result = ReturnType<typeof recommend>["results"][number];

export function Portrait({ choice, size = 36 }: { choice?: Choice; size?: number }) {
  const [failed, setFailed] = useState<string>();
  const icon = choice?.icon;
  return (
    <Image src={icon && icon !== failed ? icon : "/assets/images/icon-unknown.png"}
      onError={() => setFailed(icon)} width={size} height={size} unoptimized
      style={{ width: size, height: size }} className="shrink-0 rounded-lg bg-slate-950 object-cover"
      title={choice?.name} alt="" />
  );
}

function explain(game: Game, signal: Evidence, choices: Model["choices"], vi: boolean) {
  const holder = signal.holder && choices[signal.holder]?.name;
  const target = signal.target && choices[signal.target]?.name;
  const trait = signal.target && game.traits[signal.target]?.name;
  const reasons: Record<Evidence["role"], string> = vi ? {
    carry: "là tướng chủ lực của đội hình.",
    final: "có mặt trong đội hình hoàn thiện.",
    early: "giúp giữ bàn đầu trận, có thể thay về sau.",
    flex: "là lựa chọn linh hoạt khi đổi bài hoặc lên cấp.",
    hero: `thay đổi kỹ năng hoặc vai trò của ${target} có trong bài.`,
    trait: `liên quan đến ${trait}, đủ mốc cơ bản trong đội hình hoàn thiện.`,
    signature: "là lõi chủ đạo của hướng dẫn này.",
    augment: "nằm trong nhóm lõi được đề xuất.",
    optional: "là lõi bổ sung, không bắt buộc.",
    essential: "là trang bị then chốt của đội hình.",
    equipped: `được đề xuất cho ${holder} cuối trận.`,
    alternative: `là lựa chọn thay thế cho ${holder}.`,
    starter: `có thể cho ${holder} cầm đầu trận.`,
    priority: "nằm trong danh sách ưu tiên lấy đồ.",
    radiant: `là bản Ánh Sáng của ${target}, có thể dùng cho ${holder}.`,
    component: `là một mảnh ghép ${target} cho ${holder}.`,
  } : {
    carry: "is the main carry.",
    final: "is on the final board.",
    early: "helps stabilize early and can be replaced later.",
    flex: "is a flexible swap or level-up option.",
    hero: `modifies ${target}, a unit on this board.`,
    trait: `relates to ${trait}, active on the final board.`,
    signature: "is the signature augment for this build.",
    augment: "is a recommended augment.",
    optional: "is an optional augment.",
    essential: "is a key item for this comp.",
    equipped: `goes on ${holder} on the final board.`,
    alternative: `is an alternative item for ${holder}.`,
    starter: `can be held by ${holder} in the early game.`,
    priority: "is on the carousel priority list.",
    radiant: `is the Radiant version of ${target}, suggested for ${holder}.`,
    component: `builds into ${target} for ${holder}.`,
  };
  return reasons[signal.role];
}

export default function Recommendation({ result, game, choices, vi, rank, expanded, onToggle }: {
  game: Game; result: Result; choices: Model["choices"]; vi: boolean; rank: number;
  expanded: boolean; onToggle: () => void;
}) {
  const { profile, matched, missed, score, history } = result;
  const trend = history && Math.sign(history.signal);
  const label = trend === 1 ? (vi ? "tích cực" : "positive")
    : trend === -1 ? (vi ? "tiêu cực" : "negative") : (vi ? "trung tính" : "neutral");
  const carry = choices[profile.carry];
  const carryItems = matched.filter(id => {
    const signal = profile.signals[id];
    return signal.holder === profile.carry && signal.role !== "component";
  });
  const coreItem = carryItems.length < 3 && Object.keys(profile.signals).find(id => {
    const signal = profile.signals[id];
    return signal.holder === profile.carry && signal.role === "equipped" && !matched.includes(id) &&
      !carryItems.some(item => profile.signals[item].target === id);
  });
  const next = !matched.includes(profile.carry) && carry
    ? (vi ? `Tìm ${carry.name} để hoàn thiện vị trí chủ lực.` : `Look for ${carry.name} as your carry.`)
    : coreItem && carry
      ? (vi ? `Cân nhắc ghép ${choices[coreItem].name} cho ${carry.name}.` : `Consider building ${choices[coreItem].name} for ${carry.name}.`)
      : (vi ? "Kiểm tra vị trí tướng và các lựa chọn thay thế trong hướng dẫn." : "Check positioning and alternative units in the guide.");
  const style = vi ? profile.style.replace(/(\d+)-Cost Reroll/, "Reroll $1 vàng").replace("4-Cost Fast 8", "Fast 8") : profile.style;
  return (
    <div className={`overflow-hidden rounded-2xl border ${expanded ? "border-indigo-400/40 bg-gradient-to-br from-[#20233e] to-[#101623]" : "border-white/10 bg-white/[.025]"}`}>
      <button type="button" className="flex w-full items-center gap-3 p-4 text-left hover:bg-white/[.035]"
        onClick={onToggle} aria-expanded={expanded}>
        <Portrait choice={carry} size={42} />
        <span className="min-w-0 flex-1">
          <span className="block text-xs font-bold text-indigo-300">#{rank} · Tier {profile.tier} · {style}</span>
          <span className="block font-bold text-white">{profile.title}</span>
        </span>
        <span className="text-xl font-black text-emerald-300">{score}<span className="text-xs text-slate-400">/100</span></span>
        <ChevronDownIcon className={`size-4 shrink-0 text-slate-400 ${expanded ? "rotate-180" : ""}`} />
      </button>
      {expanded && (
        <div className="space-y-4 px-4 pb-4 text-sm leading-6">
          <div className="h-1 overflow-hidden rounded-full bg-white/10">
            <div className="h-full rounded-full bg-gradient-to-r from-indigo-400 to-emerald-300" style={{ width: score + "%" }}/>
          </div>
          {history && <p className="text-xs text-indigo-200">
            {vi ? `CatBoost · Tín hiệu ${label} · ${history.support} trận có đội hình tương tự`
              : `CatBoost · ${label} signal · ${history.support} matches with similar boards`}
          </p>}
          <div>
            <p className="mb-2 text-xs font-semibold text-slate-400">{vi ? "Đội hình hoàn thiện" : "Final board"}</p>
            <div className="flex flex-wrap gap-1.5">
              {profile.board.map((id, i) => (
                <div key={id + i} className={matched.includes(id) ? "rounded-lg ring-2 ring-emerald-300" : ""}>
                  <Portrait choice={choices[id]} size={32} />
                  <span className="sr-only">{choices[id].name}</span>
                </div>
              ))}
            </div>
          </div>
          <div>
            <h3 className="mb-1 text-white">{vi ? "Vì sao phù hợp?" : "Why this comp?"} ({matched.length}/{matched.length + missed.length})</h3>
            <ul className="space-y-1.5">
              {matched.map(id => (
                <li key={id} className="flex items-start gap-2">
                  <CheckCircleIcon className="mt-1 size-4 shrink-0 text-emerald-300" />
                  <span><strong className="text-white">{choices[id].name}</strong> {explain(game, profile.signals[id], choices, vi)}</span>
                </li>
              ))}
            </ul>
          </div>
          {missed.length > 0 && <p className="text-amber-200">
            {vi ? "Chưa khớp với bài này" : "Not listed for this comp"} · {missed.map(id => choices[id].name).join(", ")}
          </p>}
          <p className="border-l-2 border-indigo-400 pl-3 text-indigo-100">{next}</p>
          <Link href={`/tierlist/${profile.slug}`} className="flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-3 py-2 font-bold text-white hover:bg-indigo-500">
            {vi ? "Xem cách chơi và xếp bài" : "Open build & positioning"} <ArrowRightIcon className="size-4" />
          </Link>
        </div>
      )}
    </div>
  );
}
