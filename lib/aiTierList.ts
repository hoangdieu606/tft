import type { Catalog } from "./compSearch";
import type { Guide } from "./types";

export const tiers = ["S", "A", "B", "C"] as const;
type Tier = typeof tiers[number];
export type RankedComp = {
  slug: string;
  units: string[];
  discovered: boolean;
  style?: string;
  tier: Tier | null;
  previousTier?: Tier;
  carry: string;
  tank: string | null;
  items: Record<string, string[]>;
  swaps: [string, string, number][];
  boards: number;
  matches: number;
  top4?: number;
  wins?: number;
  average?: number;
  level?: number;
  pick?: number;
  shareDelta?: number;
  lift?: number;
};

type Snapshot = {
  schema: number;
  season: string;
  patch: string;
  latest: number;
  minimumTier: "challenger" | "grandmaster" | "master";
  matches: number;
  matchesByRegion: Record<string, number>;
  trainingRows: number;
  validationRows: number;
  loss: number;
  baseline: number;
  minMatches: number;
  comps: RankedComp[];
};

export function readRanking(raw: unknown, season: string, patch: string, now = Date.now()) {
  const data = raw as Snapshot | null;
  if (data?.schema !== 1 || data.season !== season || data.patch !== patch ||
    !Number.isSafeInteger(data.latest) || data.latest > now || now - data.latest > 7 * 86400000 ||
    !(data.matches >= 150 && data.trainingRows >= 300 && data.validationRows >= 75) ||
    !(data.loss >= 0 && data.loss + 0.002 < data.baseline && data.minMatches >= 12) ||
    !Array.isArray(data.comps) || !data.comps.length) return;
  const slugs = new Set<string>();
  for (const c of data.comps) {
    if (slugs.has(c.slug) || !c.units.includes(c.carry) || c.matches > c.boards ||
        (c.tier && (!tiers.includes(c.tier) || c.matches < data.minMatches || !Number.isFinite(c.lift))) ||
        (c.boards && !(c.wins! >= 0 && c.wins! <= c.top4! && c.top4! <= c.boards &&
          c.average! >= 1 && c.average! <= 8))) return;
    slugs.add(c.slug);
  }
  return data;
}

// Keep a ranking attached to the exact board it was computed for, across both languages.
export function localizeRanking(snapshot: Snapshot, guides: Guide[], local: Catalog, vi: boolean) {
  const bySlug = new Map(guides.filter(g => g.isPublic !== false).map(g => [g.slug, g]));
  const champions = new Map(local.champions.filter(c => c.cost > 0).map(c => [c.apiName, c]));
  const items = new Set(local.items.map(item => item.apiName));
  return snapshot.comps.flatMap(comp => {
    const guide = comp.discovered ? undefined : bySlug.get(comp.slug);
    if (!comp.units.every(u => champions.has(u))) return [];
    if (!comp.discovered) {
      const ids = new Set(guide?.finalComp.map(u => u.apiName).filter(u => champions.has(u)));
      if (ids.size !== comp.units.length || !comp.units.every(u => ids.has(u))) return [];
    }
    const secondary = comp.tank ?? comp.units[1];
    const title = guide ? (vi ? guide.title : guide.metaTitle || guide.title)
      : [comp.carry, secondary].map(u => champions.get(u)?.name).join(" + ");
    const style = guide?.style ?? comp.style ?? "Flex";
    const finalComp = comp.units.map((apiName, boardIndex) => ({
      apiName, boardIndex, items: (comp.items[apiName] ?? []).filter(id => items.has(id)), stars: 0,
    }));
    const altBuilds = comp.swaps.map(([, apiName]) => ({ apiName, items: [], stars: 0 }));
    const search = {
      slug: comp.slug, title, style, metaTitle: guide?.metaTitle ?? title,
      finalComp, altBuilds, augments: guide?.augments ?? [], mainAugment: guide?.mainAugment,
    };
    return [{ comp, title, search, style: style.replaceAll(" ", "-") }];
  });
}
