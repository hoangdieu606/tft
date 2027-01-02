import type { Augment, Champion, Guide, Item } from "./types";

export type Catalog = { champions: Champion[]; items: Item[]; augments: Augment[] };
type SearchGuide = Pick<Guide, "slug" | "title" | "metaTitle" | "style" | "finalComp" | "augments">
  & Partial<Pick<Guide, "earlyComp" | "maxCap" | "levelUpUnits" | "altBuilds" | "mainChampion" | "mainItem" | "mainAugment" | "carousel">>;
type Term = { label: string; alias?: string; name?: string };
export type CompIndex = { terms: Term[]; rows: { slug: string; ids: number[] }[] };

// Index the recommendations that appear in the guide, not every possible item
// or the longer list of overlay-only augments.
export function buildCompIndex(guides: SearchGuide[], local: Catalog, other: Catalog, vi: boolean): CompIndex {
  const byId = <T extends { apiName: string }>(values: T[]) =>
    new Map(values.map(value => [value.apiName, value]));
  const champs = byId(local.champions);
  const items = byId(local.items);
  const augments = byId(local.augments);
  const aliases = byId([...other.champions, ...other.items, ...other.augments]);
  const terms: Term[] = [];
  const lookup = new Map<string, number>();

  const rows = guides.map(guide => {
    const ids = new Set<number>();
    function add(label?: string, alias?: string, name?: string) {
      if (!label) return;
      const key = label + "|" + (alias || "");
      if (!lookup.has(key)) {
        lookup.set(key, terms.length);
        terms.push({ label, alias: alias === name ? undefined : alias, name });
      }
      ids.add(lookup.get(key)!);
    }
    add(guide.title, guide.metaTitle);
    const reroll = /^(\d+)-Cost Reroll$/.exec(guide.style);
    add(guide.style, reroll ? `Reroll ${reroll[1]} vàng` : undefined);
    for (const aug of [guide.mainAugment, ...guide.augments]) {
      if (!aug || ("disabled" in aug && aug.disabled)) continue;
      const id = String(aug.apiName);
      const name = augments.get(id)?.name;
      if (name) add((vi ? "Lõi · " : "Augment · ") + name, aliases.get(id)?.name, name);
    }
    function item(id: string, holder?: string) {
      const entry = items.get(id);
      if (!entry) return;
      const kind = entry.type === "ornns" ? (vi ? "Tạo tác · " : "Artifact · ") : "";
      add(kind + entry.name + (holder ? " → " + holder : ""), aliases.get(id)?.name, entry.name);
    }
    const boards = [
      [guide.finalComp, vi ? "Cuối trận" : "Final"],
      [guide.earlyComp, vi ? "Đầu trận" : "Early"],
      [guide.altBuilds, vi ? "Thay thế" : "Alternative"],
      [guide.maxCap, "Flex"],
      [guide.levelUpUnits, vi ? "Lên cấp" : "Level up"],
    ] as const;
    for (const [units, phase] of boards) {
      for (const unit of units ?? []) {
        const champ = champs.get(unit.apiName);
        const alias = aliases.get(unit.apiName);
        if (champ) {
          add(champ.name + " · " + phase, alias?.name, champ.name);
          for (const trait of champ.traits) add(trait);
          if (alias && "traits" in alias) for (const trait of alias.traits) add(trait);
        }
        for (const id of unit.items ?? []) item(id, champ?.name);
      }
    }
    if (guide.mainChampion) {
      const name = champs.get(String(guide.mainChampion.apiName))?.name;
      add(name, undefined, name);
    }
    if (guide.mainItem) item(String(guide.mainItem.apiName));
    for (const part of guide.carousel ?? []) item(part.apiName);
    return { slug: guide.slug, ids: [...ids] };
  });
  return { terms, rows };
}

function normalize(value: string) {
  return value.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "")
    .replaceAll("đ", "d").replace(/[^a-z0-9]/g, "");
}

export function findComps(index: CompIndex, query: string) {
  const parts = query.split(/[+,]/).map(normalize).filter(Boolean);
  if (!parts.length) return null;
  // Prefer an exact entity over unrelated substrings (Vi vs Spirit Visage).
  const terms = index.terms.map(({ label, alias, name }) => ({
    text: [normalize(label), normalize(alias ?? "")],
    exact: name ? [normalize(name), normalize(alias ?? "")] : [],
  }));
  const candidates = parts.map(part => {
    const exact = terms.some(term => term.exact.includes(part));
    const ids = new Set<number>();
    terms.forEach((term, id) => {
      if (exact ? term.exact.includes(part) : term.text.some(text => text.includes(part))) {
        ids.add(id);
      }
    });
    return ids;
  });
  const matches = new Map<string, string>();
  for (const { slug, ids } of index.rows) {
    const hits = candidates.map(set => ids.find(id => set.has(id)));
    if (hits.every(id => id !== undefined)) {
      matches.set(slug, [...new Set(hits.map(id => index.terms[id].label))].join(" + "));
    }
  }
  return matches;
}
