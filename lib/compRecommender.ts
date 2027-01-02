import type { Game } from "./boardAnalysis";
import type { Augment, Champion, Guide, Item } from "./types";

export const categories = ["champion", "augment", "artifact", "item"] as const;
export type Category = typeof categories[number];
export type Choice = {
  id: string;
  kind: Category;
  name: string;
  alias?: string;
  icon: string;
  cost?: number;
  tag?: string;
  weight: number;
};

type Catalog = { champions: Champion[]; augments: Augment[]; items: Item[] };
type Reference = { apiName: string; disabled?: boolean };
type SourceGuide = Omit<Guide, "mainAugment" | "augments"> & {
  mainAugment?: Reference;
  augments: Reference[];
  overlayAugments?: Reference[];
};

// Relative strength of each signal. A possible pivot isn't a core unit.
const strength = {
  carry: 1, final: 0.85, early: 0.55, flex: 0.4,
  signature: 1, augment: 0.92, optional: 0.45, hero: 0.7, trait: 0.65,
  essential: 1, equipped: 0.94, alternative: 0.82, starter: 0.58,
  priority: 0.55, radiant: 0.72, component: 0.38,
};
export type Evidence = {
  role: keyof typeof strength;
  holder?: string;
  target?: string;
};
export type Profile = {
  slug: string;
  title: string;
  style: string;
  tier: string;
  carry: string;
  board: string[];
  signals: Record<string, Evidence>;
};
type BoardSignal = { signal: number; support: number };
type CatBoost = {
  regions: string[];
  minimumTier: "challenger" | "grandmaster" | "master";
  latest: number;
  matches: number;
  boards: Record<string, BoardSignal>;
};

export function readCatBoost(raw: unknown, season: string, patch: string): CatBoost | undefined {
  const data = raw as (Omit<CatBoost, "regions"> & {
    source: "dakgg" | "riot"; matchesByRegion?: Record<string, number>;
    schema: number; season: string; patch: string; loss: number; baseline: number;
    trainingRows: number; validationRows: number;
  }) | null;
  if (data?.schema !== 1 || data.season !== season || data.patch !== patch ||
      !["dakgg", "riot"].includes(data.source) || !Number.isSafeInteger(data.latest) ||
      !(data.matches >= 150 && data.trainingRows >= 300 && data.validationRows >= 75) ||
      !(Number.isFinite(data.loss) && data.loss >= 0 && data.loss + 0.002 < data.baseline) ||
      !data.boards || !Object.keys(data.boards).length) return;
  for (const entry of Object.values(data.boards)) {
    if (!Number.isFinite(entry?.signal) || !Number.isInteger(entry.support) ||
        entry.support < 5 || entry.support > data.matches) return;
  }
  // Older exports sampled all three tiers without recording the breakdown.
  const minimumTier = data.minimumTier ?? "master";
  if (!["challenger", "grandmaster", "master"].includes(minimumTier)) return;
  const regions = Object.keys(data.matchesByRegion ?? {}).filter(id => (data.matchesByRegion?.[id] ?? 0) > 0);
  return { regions, minimumTier, latest: data.latest, matches: data.matches, boards: data.boards };
}

export type Model = {
  catBoost?: CatBoost;
  choices: Record<string, Choice>;
  profiles: Profile[];
};

const importance = { champion: 1, augment: 1.5, artifact: 1.35, item: 1 };

// Build a sparse set of reference boards. No training on editorial labels.
// Only IDs and display fields cross the server/client boundary.
export function buildModel(guides: SourceGuide[], local: Catalog, other: Catalog, vi: boolean, game: Game): Model {
  const aliases = new Map([...other.champions, ...other.augments, ...other.items]
    .map(x => [x.apiName, x.name]));
  const choices: Model["choices"] = {};
  function add(x: Champion | Augment | Item, kind: Category, tag?: string) {
    const id = x.apiName;
    const alias = aliases.get(id);
    choices[id] = {
      id, kind, name: x.name, icon: x.icon, tag, weight: 0,
      alias: alias !== x.name ? alias : undefined,
      cost: "cost" in x ? x.cost : undefined,
    };
  }
  for (const c of local.champions) {
    if (c.cost > 0) add(c, "champion", c.traits?.join(" · "));
  }
  const metals: Record<string, string> = vi
    ? { silver: "Bạc", gold: "Vàng", prism: "Kim cương" }
    : { silver: "Silver", gold: "Gold", prism: "Prismatic" };
  for (const a of local.augments) {
    const variant = a.apiName.endsWith("PlusPlus") ? " ++" : a.apiName.endsWith("Plus") ? " +" : "";
    add(a, "augment", (metals[a.tier] || a.tier) + variant);
  }
  const subtype: Record<string, string> = vi
    ? { components: "Mảnh", emblems: "Ấn", radiants: "Ánh sáng" }
    : { components: "Component", emblems: "Emblem", radiants: "Radiant" };
  const recipes = new Map<string, string[]>();
  const radiant = new Map<string, string>();
  for (const item of local.items) {
    add(item, item.type === "ornns" ? "artifact" : "item", subtype[item.type]);
    if (item.composition?.length) recipes.set(item.apiName, item.composition);
    if (item.type === "radiants") {
      const base = item.apiName.replace(/_?Radiant$/, "");
      if (base !== item.apiName) radiant.set(base, item.apiName);
    }
  }

  const conditional = local.augments.filter(a => {
    const effect = game.effects[a.apiName];
    return effect?.hero || effect?.trait;
  });
  const profiles = guides.filter(g => g.isPublic !== false).map(g => {
    const signals: Profile["signals"] = {};
    const carry = String(g.mainChampion?.apiName);
    function register(id: string, entry: Evidence) {
      if (!choices[id]) return;
      const old = signals[id];
      if (!old || strength[entry.role] > strength[old.role]) signals[id] = entry;
    }
    register(carry, { role: "carry" });
    if (g.mainItem) register(String(g.mainItem.apiName), { role: "essential" });
    if (g.mainAugment && !g.mainAugment.disabled) register(g.mainAugment.apiName, { role: "signature" });
    for (const a of g.augments) if (!a.disabled) register(a.apiName, { role: "augment" });
    for (const a of g.overlayAugments ?? []) if (!a.disabled) register(a.apiName, { role: "optional" });

    const boards = [
      [g.finalComp, "final", "equipped"],
      [g.earlyComp, "early", "starter"],
      [g.altBuilds, "flex", "alternative"],
      [g.maxCap, "flex", "alternative"],
      [g.levelUpUnits, "flex", "alternative"],
    ] as const;
    for (const [units, phase, role] of boards) {
      // For a shared item, show the carry first when several units can use it.
      for (const unit of [...(units ?? [])].sort((a, b) =>
        Number(b.apiName === carry) - Number(a.apiName === carry))) {
        const holder = unit.apiName;
        if (!choices[holder]) continue;
        register(holder, { role: phase });
        for (const id of unit.items ?? []) {
          register(id, { role, holder });
          if (phase !== "final") continue;
          const upgrade = radiant.get(id);
          if (upgrade) register(upgrade, { role: "radiant", target: id, holder });
          for (const part of recipes.get(id) ?? []) {
            register(part, { role: "component", target: id, holder });
          }
        }
      }
    }
    for (const part of g.carousel ?? []) {
      if (!signals[part.apiName]) register(part.apiName, { role: "priority" });
    }
    const board = [...new Set(g.finalComp.map(x => x.apiName).filter(id => game.units[id]))];
    for (const aug of conditional) {
      const id = aug.apiName;
      if (g.augments.some(a => a.apiName === id && a.disabled)) continue;
      const { hero, trait } = game.effects[id];
      if (hero && board.includes(hero)) register(id, { role: "hero", target: hero });
      if (trait) {
        const count = board.filter(unit => game.units[unit].traits.includes(trait)).length;
        const threshold = game.traits[trait].levels[0];
        if (count >= threshold) register(id, { role: "trait", target: trait });
      }
    }
    const tier = g.tier === "X" ? ["S", "A", "B", "C"][g.sticker - 8] ?? "X" : g.tier;
    return {
      slug: g.slug, title: vi ? g.title : g.metaTitle || g.title,
      style: g.style, tier, carry, signals,
      board,
    };
  });

  // Weights do not depend on the number, order or tier of guides.
  for (const p of profiles) {
    for (const id of Object.keys(p.signals)) choices[id].weight = importance[choices[id].kind];
  }
  return { choices, profiles };
}

export function recommend(model: Model, selected: string[], now = Date.now()) {
  // Check age at selection time, even on pages generated by an older static build.
  const snapshot = model.catBoost;
  const active = snapshot && snapshot.latest <= now && now - snapshot.latest <= 7 * 86400000
    ? snapshot : undefined;
  const { profiles, choices } = model;
  const ids = [...new Set(selected)].filter(id => Object.hasOwn(choices, id));
  const known = ids.filter(id => choices[id].weight > 0);
  const unknown = ids.filter(id => !choices[id].weight);
  // Weighted L1 distance on observed dimensions only. Unselected units are
  // unknown, not absent. Shrink sparse scores to avoid 100/100 on one pick.
  const total = known.reduce((sum, id) => sum + choices[id].weight, 0);
  const results = profiles.map(profile => {
    const matched = known.filter(id => profile.signals[id]);
    const missed = known.filter(id => !profile.signals[id]);
    function contribution(id: string) {
      const { role, holder } = profile.signals[id];
      const bonus = holder && known.includes(holder) ? 0.1 : 0;
      return choices[id].weight * Math.min(1, strength[role] + bonus);
    }
    matched.sort((a, b) => contribution(b) - contribution(a));
    const similarity = matched.reduce((sum, id) => sum + contribution(id), 0) / (total + 0.5);
    const history = active?.boards[[...profile.board].sort().join("|")];
    return { profile, matched, missed, similarity, history, score: Math.round(100 * similarity) };
  }).filter(row => row.matched.length);
  const tiers = ["S", "A", "B", "C", "X"];
  // Never trade away fit for historical outcomes. Missing evidence is neutral.
  results.sort((a, b) => b.score - a.score ||
    (b.history?.signal ?? 0) - (a.history?.signal ?? 0) ||
    tiers.indexOf(a.profile.tier) - tiers.indexOf(b.profile.tier) ||
    a.profile.slug.localeCompare(b.profile.slug));
  return { results: results.slice(0, 3), unknown, count: results.length };
}
