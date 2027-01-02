import { useMemo } from "react";
import { PlusIcon } from "@heroicons/react/24/outline";
import { analyzeBoard, type Game } from "@/lib/boardAnalysis";
import type { Model } from "@/lib/compRecommender";
import { Portrait } from "./Recommendation";

export default function BoardAdvice({ game, choices, selected, vi, onAdd }: {
  game: Game; choices: Model["choices"]; selected: string[]; vi: boolean; onAdd: (id: string) => void;
}) {
  const board = useMemo(() => analyzeBoard(game, selected), [game, selected]);
  const fitText = vi ? {
    attack: "công kích và kỹ năng gây sát thương vật lý", magic: "sức mạnh phép thuật và kỹ năng gây sát thương phép",
    tank: "giáp hoặc kháng phép cho tướng cận chiến", speed: "tốc đánh cho tướng đánh xa", mana: "hồi năng lượng cho tướng dùng mana",
  } : {
    attack: "attack damage with a physical spell", magic: "ability power with a magic spell",
    tank: "resists on a melee unit", speed: "attack speed on a ranged unit", mana: "mana regeneration for a mana user",
  };
  const name = (id: string) => choices[id].name;
  const holders = board.existing.filter(u => u.fits.length || u.triggers.length);
  return (
    <section className="mt-4 space-y-3 rounded-2xl border border-white/10 bg-[#101625] p-4 text-sm leading-6 text-slate-300">
      <h2 className="text-base text-white">{vi ? "Phân tích bàn cờ" : "Board analysis"}</h2>
      <p className="text-xs leading-5 text-slate-400">
        {vi ? "Giả định các tướng đã chọn cùng ra sân. Thử thêm một tướng để xem mốc thay đổi. Chưa tính ấn hoặc hiệu ứng đặc biệt."
          : "Assumes all selected units are fielded. Try adding a unit to compare breakpoints. Emblems and special effects are not counted."}
      </p>
      <div className="flex flex-wrap gap-1.5">
        {board.traits.map(t => (
          <span key={t.id} className={`rounded-lg px-2 py-1 text-xs font-semibold ${t.active ? "bg-emerald-400/10 text-emerald-200" : "bg-white/5"}`}>
            {t.name} {t.count}{t.next ? "/" + t.next : ""}
            {t.active > 0 && ` · ${vi ? "mốc" : "active"} ${t.active}`}
          </span>
        ))}
      </div>
      {board.emblems.map(({ id, holder, count, trait }) => (
        <p key={id}>{name(id)} · {holder
          ? (vi ? `Nếu gắn cho ${name(holder)}, ${game.traits[trait].name} tăng từ ${count} lên ${count + 1}.`
            : `On ${name(holder)}, ${game.traits[trait].name} rises from ${count} to ${count + 1}.`)
          : (vi ? "Cần tướng chưa có tộc hệ này." : "Needs a unit without this trait.")}</p>
      ))}
      {board.craftable.length > 0 && (
        <p>{vi ? "Các cách ghép từ hai mảnh khác nhau" : "Options from two different components"} · {board.craftable.map(name).join(", ")}</p>
      )}
      {holders.length > 0 && (
        <div className="space-y-1.5">
          <h3 className="text-indigo-200">{vi ? "Tương tác trên sân" : "Current interactions"}</h3>
          {holders.map(unit => (
            <p key={unit.id}>
              <strong className="text-white">{name(unit.id)}</strong> · {[...unit.triggers.map(name),
                ...unit.fits.map(f => `${name(f.key)} (${fitText[f.reason]})`)].join(", ")}
              {unit.critAugment && unit.critItems.length > 0 && (
                <span className="mt-1 block text-indigo-200">
                  {vi ? `${name(unit.critAugment)} mạnh hơn khi tăng tỷ lệ chí mạng. ` : `${name(unit.critAugment)} scales with critical strike chance. `}
                  {unit.critItems.map(id => `${name(id)} (+${game.effects[id].stats?.crit}%)`).join(", ")}
                  {vi ? ` bổ sung chỉ số này cho ${name(unit.id)} nếu được trang bị.` : ` can boost that stat on ${name(unit.id)} when equipped.`}
                </span>
              )}
            </p>
          ))}
        </div>
      )}
      {!!board.additions.length && (
        <div className="space-y-2">
          <h3 className="text-indigo-200">{vi ? "Nếu còn một ô trống" : "If you have one open slot"}</h3>
          {board.additions.map(unit => (
            <button key={unit.id} onClick={() => onAdd(unit.id)}
              aria-label={(vi ? "Thử thêm " : "Try adding ") + name(unit.id)}
              className="flex w-full items-center gap-3 rounded-xl border border-white/10 bg-white/[.03] p-2 text-left hover:border-indigo-400">
              <Portrait choice={choices[unit.id]} />
              <span className="flex-1">
                <strong className="text-white">{name(unit.id)}</strong> · {game.units[unit.id].cost} {vi ? "vàng" : "gold"}
                <span className="block text-xs leading-5">
                  {[
                    ...unit.thresholds.map(t => `${t.name} ${t.count} → ${t.next}`),
                    ...unit.triggers.map(name),
                    ...unit.fits.slice(0, 1).map(f => `${name(f.key)} (${fitText[f.reason]})`),
                  ].join(" · ")}
                </span>
              </span>
              <PlusIcon className="size-4 shrink-0 text-indigo-300" />
            </button>
          ))}
        </div>
      )}
      <details>
        <summary className="cursor-pointer font-bold text-indigo-200">{vi ? "Xem kỹ năng và hiệu ứng đã chọn" : "Selected abilities and effects"}</summary>
        {selected.map(id => (
          <div key={id} className="mt-3">
            <strong className="text-white">{name(id)}</strong>
            <p className="text-xs leading-5">{game.effects[id]?.description}</p>
          </div>
        ))}
      </details>
      <p className="text-xs leading-5 text-slate-400">{vi
        ? "Gợi ý dựa vào mốc tộc hệ, lõi nhận diện được và chỉ số cơ bản. Cần kiểm tra điều kiện kích hoạt trong mô tả, nhất là với tạo tác."
        : "Suggestions use breakpoints, recognized augments and basic stats. Check the activation conditions in each description, especially for artifacts."}</p>
    </section>
  );
}
