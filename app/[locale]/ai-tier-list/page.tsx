import { ArrowRightIcon } from "@heroicons/react/24/outline";
import Comments from "@/components/Comments";
import AiCompCard from "@/components/comps/AiCompCard";
import { CompSearch, MatchingComp, MatchingTier } from "@/components/comps/CompSearch";
import { TierFrame } from "@/components/comps/TierSection";
import TierSources from "@/components/comps/TierSources";
import { Link } from "@/i18n/navigation";
import { getAugments, getChampions, getGuides, getItems, getTraits } from "@/lib/getData";
import { buildCompIndex, type Catalog } from "@/lib/compSearch";
import { localizeRanking, readRanking, tiers } from "@/lib/aiTierList";
import { alternates } from "@/lib/seo";
import type { Trait } from "@/lib/types";
import snapshot from "@/data/ai-tier-list.json";

export const dynamicParams = false;
type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  const vi = locale === "vi";
  const { set, version } = await getChampions(locale);
  return {
    alternates: alternates(locale, "/ai-tier-list"),
    title: vi ? `AI xếp hạng đội hình ĐTCL mùa ${set} | Patch ${version} · TFT Guide`
      : `TFT AI Tier List Set ${set} | Patch ${version} · TFT Guide`,
    description: vi
      ? "So sánh các đội hình TFT theo xếp hạng AI CatBoost, tỷ lệ Top 4, Top 1 và hạng trung bình. Khám phá biến thể, trang bị và tướng thay thế từ trận đấu hạng cao."
      : "Explore TFT comps ranked by CatBoost. Compare top four rates, wins, average placement, common items and new variations from high-ranked matches.",
    robots: readRanking(snapshot, String(set), version) ? undefined : { index: false, follow: true },
  };
}

export default async function AiTierList({ params }: Props) {
  const { locale } = await params;
  const vi = locale === "vi";
  const other = vi ? "en" : "vi";
  const [champions, items, augments, traits, { guides }, altChamps, altItems, altAugs] = await Promise.all([
    getChampions(locale), getItems(locale), getAugments(locale), getTraits(locale), getGuides(locale),
    getChampions(other), getItems(other), getAugments(other),
  ]);
  const { set, version } = champions;
  const data = readRanking(snapshot, String(set), version);
  const local: Catalog = { champions: champions.data, items: items.data, augments: augments.data };
  const rows = data ? localizeRanking(data, guides, local, vi) : [];
  const ranked = rows.filter(r => r.comp.tier);
  const title = vi ? `AI xếp hạng đội hình ĐTCL mùa ${set}` : `TFT AI Tier List · Set ${set}`;
  if (!data || !ranked.length) {
    return (
      <section className="my-6">
        <h1 className="mb-4 text-3xl font-black text-white">{title}</h1>
        <TierSources ai vi={vi} />
        <p className="mt-3 text-slate-300">{vi
          ? `Chưa có bảng AI đủ dữ liệu kiểm định cho bản ${version}. Bạn có thể xem bảng TFT Academy trong lúc chờ cập nhật.`
          : `No validated AI rankings for patch ${version} yet. Check TFT Academy while the sample grows.`}</p>
      </section>
    );
  }
  const index = buildCompIndex(rows.map(r => r.search), local,
    { champions: altChamps.data, items: altItems.data, augments: altAugs.data }, vi);
  const units = Object.fromEntries(local.champions.map(({ apiName, name, icon, cost }) =>
    [apiName, { name, icon, cost }]));
  const gear = Object.fromEntries(local.items.map(({ apiName, name, icon }) => [apiName, { name, icon }]));
  const activeTraits = (board: string[]) => (traits.data as Trait[]).flatMap(t => {
    const count = t.champions.filter(u => board.includes(u)).length;
    return t.breakpoints.some(n => n > 0 && count >= n) ? [`${t.name} ${count}`] : [];
  });
  const rank = {
    challenger: vi ? "Thách Đấu" : "Challenger",
    grandmaster: vi ? "Đại Cao Thủ trở lên" : "Grandmaster+",
    master: vi ? "Cao Thủ trở lên" : "Master+",
  }[data.minimumTier];
  const updated = new Intl.DateTimeFormat(vi ? "vi-VN" : "en-US", {
    year: "numeric", month: "short", day: "numeric", timeZone: "UTC",
  }).format(data.latest);
  const heading = (
    <div>
      <div className="flex flex-wrap items-center gap-3 text-xs">
        <Link href="/patch-notes" className="inline-flex items-center gap-2 rounded-full border border-emerald-400/30 bg-emerald-400/5 px-3 py-1 font-bold text-emerald-300 hover:bg-emerald-400/15">
          <span className="size-1.5 rounded-full bg-emerald-400"/>Patch {version}
        </Link>
        <span className="text-slate-400">{vi ? "Trận gần nhất" : "Latest game"} · {updated}</span>
      </div>
      <h1 className="mt-3 text-2xl leading-tight font-black tracking-tight text-balance md:text-4xl">{title}</h1>
      <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-300 md:text-base">{vi
        ? `CatBoost xếp hạng ${ranked.length} đội hình từ ${data.matches} trận có người chơi ${rank}. Chọn một bài để xem tỷ lệ Top 4, trang bị và tướng thay thế.`
        : `CatBoost ranks ${ranked.length} comps from ${data.matches} matches featuring ${rank} players. Select a comp for top four rates, items and swaps.`}</p>
    </div>
  );

  const minMatches = data.minMatches;
  function cards(group: typeof rows) {
    return group.map(({ comp, title }) => {
      const ids = [...comp.units, ...comp.swaps.map(([, id]) => id)];
      return (
        <MatchingComp key={comp.slug} slug={comp.slug}>
          <AiCompCard comp={comp} title={title} vi={vi} traits={activeTraits(comp.units)}
            minMatches={minMatches}
            units={Object.fromEntries(ids.map(id => [id, units[id]]))}
            items={Object.fromEntries(Object.values(comp.items).flat().map(id => [id, gear[id]]))} />
        </MatchingComp>
      );
    });
  }
  const waiting = rows.filter(r => !r.comp.tier).sort((a, b) => b.comp.matches - a.comp.matches);
  const discoveries = ranked.filter(r => r.comp.discovered).map(r => r.comp.slug);

  return (
    <>
      <div className="pt-4 lg:pt-5">
        <CompSearch index={index} heading={heading} filtered={false} discoveries={discoveries}
          aiStyles={Object.fromEntries(rows.map(r => [r.comp.slug, r.style]))}>
          <div className="mt-1 flex flex-col gap-4">
            {tiers.map(tier => {
              const group = ranked.filter(r => r.comp.tier === tier);
              return group.length > 0 && (
                <MatchingTier key={tier} slugs={group.map(r => r.comp.slug)}>
                  <TierFrame tier={tier}>{cards(group)}</TierFrame>
                </MatchingTier>
              );
            })}
          </div>
          {waiting.length > 0 && <MatchingTier slugs={waiting.map(r => r.comp.slug)}>
            <section className="mt-8 rounded-3xl border border-white/10 bg-white/[.015] p-4">
              <h2 className="text-lg font-bold text-slate-200">{vi ? "Chưa đủ trận để xếp hạng" : "Not enough matches to rank"}</h2>
              <p className="mt-1 text-sm text-slate-400">{vi
                ? `Những đội hình này xuất hiện trong ít hơn ${data.minMatches} trận. Số bên dưới cho biết tiến độ thu thập mẫu.`
                : `These comps appeared in fewer than ${data.minMatches} matches. Counts show progress toward that threshold.`}</p>
              <div className="mt-4 grid grid-cols-[repeat(auto-fill,minmax(90px,1fr))] justify-items-center gap-2.5">
                {cards(waiting)}
              </div>
            </section>
          </MatchingTier>}
        </CompSearch>
      </div>
      <section id="method" className="mt-8 scroll-mt-20 space-y-3 text-sm leading-6 text-slate-300">
        <h2 className="text-xl font-bold text-white">{vi ? "Cách CatBoost xếp hạng đội hình" : "How CatBoost ranks comps"}</h2>
        <p>{vi
          ? `Mẫu gồm ${data.trainingRows} bàn cờ để huấn luyện và ${data.validationRows} bàn từ các trận mới hơn để kiểm định. AI so sánh cơ hội vào Top 4 giữa các bàn cuối trận có mức đầu tư tương tự về cấp độ, số lượng và giá tướng, số sao và trang bị. Với bài ít trận, AI giảm mức chênh lệch ước tính về gần 0. Để đạt bậc S, cơ hội vào Top 4 phải cao hơn mức cơ sở ít nhất 4,5 điểm phần trăm.`
          : `Training used ${data.trainingRows} boards and validation used ${data.validationRows} boards from later games. CatBoost compares top four potential at similar levels, unit counts, costs, stars and item counts. Estimates shrink toward zero for smaller samples. S tier requires an estimated top four lift of at least 4.5 percentage points above the baseline.`}</p>
        <p>{vi
          ? "Tỷ lệ Top 4, Top 1 và hạng trung bình là kết quả thực tế của các bàn tương tự. Tỷ lệ chơi tính trên toàn bộ bàn trong mẫu. Mỗi bàn chỉ thuộc một nhóm. Các con số này có thể khác thứ tự do AI xếp và không bảo đảm kết quả trận tiếp theo."
          : "Top four rate, wins and average placement are observed results for similar boards. Play rate uses all sampled boards. A board can belong to only one group. These figures can differ from the AI ranking and do not guarantee future results."}</p>
        <p>{vi
          ? "AI dùng khung tướng của TFT Academy để nhận diện đội hình. Thứ hạng của TFT Academy không tham gia huấn luyện. HDBSCAN nhóm các bàn còn lại theo tướng chung để tìm biến thể mới. Lõi trong tìm kiếm lấy từ hướng dẫn. Trang bị được gợi ý theo tần suất xuất hiện trên từng tướng."
          : "AI uses TFT Academy lineups to identify comps and excludes editorial ranks from training. HDBSCAN groups unmatched boards by shared champions to discover variants. Augment searches use the guides. Item suggestions reflect how often each unit held them."}</p>
        <Link href="/ai-tft" className="inline-flex items-center gap-2 font-bold text-indigo-300 hover:underline">
          {vi ? "Tìm đội hình phù hợp với tướng và đồ bạn có" : "Find a comp for your units and items"} <ArrowRightIcon className="size-4"/>
        </Link>
      </section>
      <Comments pageKey="ai-tier-list" />
    </>
  );
}
