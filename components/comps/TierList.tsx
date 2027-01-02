import { ArrowRightIcon, SparklesIcon } from "@heroicons/react/24/outline";
import { alternates } from "@/lib/seo";
import keyBy from "lodash/keyBy";
import { buildCompIndex } from "@/lib/compSearch";
import type { Guide } from "@/lib/types";
import { Link } from "@/i18n/navigation";
import { CompSearch, MatchingTier } from "./CompSearch";
import { getChampions, getItems, getAugments, getGuides } from "@/lib/getData";
import MenuTier from "@/components/MenuTier";
import TierCompNav from "@/components/comps/TierCompNav";
import TierSection from "@/components/comps/TierSection";
import { getTranslations } from "next-intl/server";
import Comments from "@/components/Comments";
import AppPromo from "@/components/matchstick/AppPromo";

interface TierListProps {
  locale: string;
  style: string;
}

export async function tierListMetadata({ locale, style }: TierListProps) {
  const [data, { guides }] = await Promise.all([getChampions(locale), getGuides(locale)]);
  const t = await getTranslations({ locale, namespace: "tierlist" });

  if (!data || !("set" in data) || !("version" in data)) {
    return {
      title: "Tier List",
      description: "Danh sách đội hình mạnh nhất trong Teamfight Tactics.",
    };
  }

  const set = data.set;
  const patch = data.version;
  const typeTrans = t(`type.${style}`);

  return {
    robots: style !== "all" && !guides.some((g: Guide) => g.style.replaceAll(" ", "-") === style)
      ? { index: false, follow: true } : undefined,
    alternates: alternates(locale, style === "all" ? "" : `/tierlist/style/${style}`),
    title: t("title", { type: typeTrans, set, patch: `Patch ${patch}` }),
    description: t("description", { type: typeTrans, set, patch }),
  };
}

export default async function TierList({ locale, style }: TierListProps) {

  const vi = locale === "vi";
  const other = vi ? "en" : "vi";
  const [guidesData, dataChampions, dataItems, dataAugments, otherChamps, otherItems, otherAugs, t] =
    await Promise.all([
      getGuides(locale),
      getChampions(locale),
      getItems(locale),
      getAugments(locale),
      getChampions(other),
      getItems(other),
      getAugments(other),
      getTranslations({ locale, namespace: "tierlist" }),
    ]);

  if (!guidesData?.guides || !dataChampions || !dataItems || !dataAugments) {
    throw new Error("Không thể tải dữ liệu tier list");
  }

  const allGuides: Guide[] = guidesData.guides;
  const available = [...new Set(allGuides.map(g => g.style.replaceAll(" ", "-")))];
  const guides = allGuides.filter(g => style === "all" || g.style.replaceAll(" ", "-") === style);
  const index = buildCompIndex(guides,
    { champions: dataChampions.data, items: dataItems.data, augments: dataAugments.data },
    { champions: otherChamps.data, items: otherItems.data, augments: otherAugs.data }, vi);

  const championsMap = keyBy(dataChampions.data, "apiName");
  const itemsMap = keyBy(dataItems.data, "apiName");
  const augmentsMap = keyBy(dataAugments.data, "apiName");

  const set = dataChampions.set || 15;
  const patch = dataChampions.version;

  const tiers = ["S", "A", "B", "C"] as const;
  const tierGroups: Record<string, Guide[]> = { S: [], A: [], B: [], C: [] };
  for (const guide of guides) {
    const tier = guide.tier === "X" ? tiers[guide.sticker - 8] : guide.tier;
    tierGroups[tier]?.push(guide);
  }

  const type = t(`type.${style}`);
  const heading = (
    <div>
      <Link href="/patch-notes" className="inline-flex items-center gap-2 rounded-full border border-emerald-400/30 bg-emerald-400/5 px-3 py-1 text-xs font-bold text-emerald-300 hover:bg-emerald-400/15">
        <span className="size-1.5 rounded-full bg-emerald-400" />Patch {patch}
      </Link>
      <h1 className="mt-3 text-2xl text-balance leading-tight font-black tracking-tight md:text-4xl">
        {t("heading", { type, set })}
      </h1>
      <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-300 md:text-base">
        {t("intro", { count: guides.length })}
      </p>
    </div>
  );

  return (
    <>
      <div className="pt-4 lg:pt-5">
        <CompSearch index={index} heading={heading} filtered={style !== "all"}>
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/10 bg-[#121824] p-3">
            <MenuTier />
            <TierCompNav available={available} />
          </div>
          {!guides.length && (
            <Link href="/" className="mt-6 block text-center text-indigo-300 underline">
              {vi ? "Chưa có đội hình cho lối chơi này. Xem tất cả đội hình" : "No builds for this style yet. View all comps"}
            </Link>
          )}
          <div className="mt-3 flex flex-col gap-4">
            {tiers.map(tier => tierGroups[tier].length > 0 && (
              <MatchingTier key={tier} slugs={tierGroups[tier].map(g => g.slug)}>
                <TierSection
                  tier={tier}
                  guides={tierGroups[tier]}
                  championsMap={championsMap}
                  itemsMap={itemsMap}
                  augmentsMap={augmentsMap}
                  page="tierlist"
                />
              </MatchingTier>
            ))}
          </div>
        </CompSearch>
      </div>
      {style === "all" && (
        <Link href="/ai-tft" className="my-8 flex items-center gap-4 rounded-2xl border border-indigo-400/25 bg-gradient-to-r from-indigo-500/15 to-sky-500/5 p-5 hover:border-indigo-400">
          <SparklesIcon className="hidden size-8 shrink-0 text-indigo-300 sm:block" />
          <div>
            <h2 className="text-lg text-white">{vi ? "AI Coach TFT: chọn đội hình và xếp bài" : "TFT AI coaching: comps and positioning"}</h2>
            <p className="mt-1 text-sm text-slate-300">
              {vi ? "Giữ bài hay xoay khi có tạo tác? Xem ví dụ vòng 3-2 và sao chép mẫu câu hỏi phân tích trận đấu."
                : "Stay or pivot after finding an artifact? Review a Stage 3-2 example and copy a match analysis prompt."}
            </p>
          </div>
          <ArrowRightIcon className="ml-auto size-5 shrink-0 text-indigo-300" />
        </Link>
      )}
      <AppPromo />
      <Comments pageKey={`tierlist:${style}`} />
    </>
  );
}
