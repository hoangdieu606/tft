import type { Augment, Champion, Item, Trait } from "./types";

type Spell = "physical" | "magic" | "mixed" | "other";
type Unit = { traits: string[]; range: number; mana: number; spell: Spell; cost: number };
type Effect = {
  description: string;
  hero?: string;
  override?: Spell;
  trait?: string;
  scalesWithCrit?: boolean;
  emblem?: string;
  stats?: Item["stats"];
  parts?: string[];
};
export type Game = {
  units: Record<string, Unit>;
  traits: Record<string, { name: string; levels: number[] }>;
  effects: Record<string, Effect>;
};
type Patch = { champions: Champion[]; augments: Augment[]; items: Item[]; traits: Trait[] };

// Only infer spell damage where the English tooltip identifies a damage type.
// No inference from guide tier, attack damage alone or the unit's name.
function spellType(text: string): Spell {
  const physical = /physical damage/i.test(text);
  const magic = /magic damage/i.test(text);
  return physical && magic ? "mixed" : physical ? "physical" : magic ? "magic" : "other";
}

function plain(text = "") {
  return text.replace(/<[^>]*>/g, "").replace(/\s+/g, " ").trim();
}

export function buildGame(local: Patch, en: Patch): Game {
  const game: Game = { units: {}, traits: {}, effects: {} };
  const spells = new Map(en.champions.map(c => [c.apiName, c.ability]));
  const augments = new Map(en.augments.map(a => [a.apiName, a]));
  for (const t of local.traits) {
    const levels = [...new Set(t.breakpoints.filter(n => n > 0))].sort((a, b) => a - b);
    game.traits[t.apiName] = { name: t.name, levels };
  }
  for (const c of local.champions) {
    if (c.cost <= 0) continue;
    game.units[c.apiName] = {
      traits: local.traits.filter(t => c.traits.includes(t.name)).map(t => t.apiName),
      range: c.stats.range, mana: c.stats.mana, cost: c.cost,
      spell: spellType(spells.get(c.apiName) ?? ""),
    };
    game.effects[c.apiName] = { description: plain(c.ability) };
  }
  for (const a of local.augments) {
    const effect: Effect = { description: plain(a.desc) };
    const source = augments.get(a.apiName);
    if (/scal(?:ing|es) with Critical Strike Chance/i.test(source?.desc ?? "")) {
      effect.scalesWithCrit = true;
    }
    if (source?.tags?.includes("Augment.Category.Trait")) {
      const exact = en.traits.find(t => a.apiName.startsWith(t.apiName + "_"));
      const mentions = en.traits.filter(t => t.champions.length > 1 &&
        new RegExp("\\b" + t.name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "\\b", "i").test(source.desc));
      const trait = exact ?? (mentions.length === 1 ? mentions[0] : undefined);
      if (trait && game.traits[trait.apiName]) effect.trait = trait.apiName;
    }
    if (source?.tags?.includes("Augment.Category.Hero")) {
      const hero = a.apiName.replace(/_HeroAugment$/, "");
      if (game.units[hero]) {
        effect.hero = hero;
        effect.override = /becomes (?:an? )?(?:ranged )?Magic /i.test(source.desc) ? "magic"
          : /becomes (?:an? )?(?:ranged )?Attack /i.test(source.desc) ? "physical" : "other";
      }
    }
    game.effects[a.apiName] = effect;
  }
  for (const item of local.items) {
    game.effects[item.apiName] = {
      description: plain(item.desc),
      stats: item.stats,
      parts: item.composition,
      emblem: item.type === "emblems" && game.traits[item.trait] ? item.trait : undefined,
    };
  }
  return game;
}

type Fit = "attack" | "magic" | "tank" | "speed" | "mana";
function itemFit(unit: Unit, stats: Item["stats"], spell: Spell): Fit | undefined {
  if (Number(stats.ad) > 0 && spell === "physical") return "attack";
  if (Number(stats.ap) > 0 && spell === "magic") return "magic";
  if (unit.range === 1 && (Number(stats.ar) > 0 || Number(stats.mr) > 0)) return "tank";
  if (unit.range >= 3 && Number(stats.as) > 0) return "speed";
  if (unit.mana > 0 && Number(stats.manaRegen) > 0) return "mana";
}

export function analyzeBoard(game: Game, selected: string[]) {
  const picks = [...new Set(selected)];
  const field = picks.filter(id => game.units[id]);
  const counts = new Map<string, number>();
  for (const id of field) {
    for (const trait of game.units[id].traits) counts.set(trait, (counts.get(trait) ?? 0) + 1);
  }
  const traits = [...counts].map(([id, count]) => {
    const { levels, name } = game.traits[id];
    const active = levels.filter(n => n <= count).at(-1) ?? 0;
    return { id, name, count, active, next: levels.find(n => n > count) };
  }).sort((a, b) => b.active - a.active || b.count - a.count);
  const effects = picks.filter(id => game.effects[id] && !game.units[id]);
  function evaluate(id: string) {
    const unit = game.units[id];
    const spell = effects.map(key => game.effects[key]).find(e => e.hero === id)?.override ?? unit.spell;
    const triggers = effects.filter(key => {
      const e = game.effects[key];
      return e.hero === id || (e.trait && unit.traits.includes(e.trait));
    });
    const critAugment = triggers.find(key => game.effects[key].scalesWithCrit);
    const critItems = critAugment ? effects.filter(key => Number(game.effects[key].stats?.crit) > 0) : [];
    const fits = effects.flatMap(key => {
      const e = game.effects[key];
      if (!e.stats || e.emblem) return [];
      const reason = itemFit(unit, e.stats, spell);
      return reason ? [{ key, reason }] : [];
    });
    const thresholds = traits.filter(t => unit.traits.includes(t.id) && t.next === t.count + 1);
    // A hero conversion targets one unit. Exact breakpoints beat broad stat affinities.
    const priority = triggers.reduce((sum, key) => sum + (game.effects[key].hero ? 10 : 3), 0)
      + thresholds.length * 4 + Math.min(fits.length, 2);
    return { id, thresholds, triggers, fits, priority, critAugment, critItems };
  }
  const additions = Object.keys(game.units).filter(id => !field.includes(id))
    .map(evaluate).filter(x => x.priority > 0)
    .sort((a, b) => b.priority - a.priority ||
      game.units[a.id].cost - game.units[b.id].cost || a.id.localeCompare(b.id));
  // Emblems are optional until assigned to an eligible champion; never count them twice.
  const emblems = effects.flatMap(id => {
    const trait = game.effects[id].emblem;
    if (!trait) return [];
    const holder = field.find(unit => !game.units[unit].traits.includes(trait));
    return [{ id, trait, holder, count: counts.get(trait) ?? 0 }];
  });
  const craftable = Object.keys(game.effects).filter(id => {
    const parts = game.effects[id].parts;
    return parts?.length === 2 && parts[0] !== parts[1] && parts.every(part => effects.includes(part));
  });
  return { traits, additions: additions.slice(0, 3), existing: field.map(evaluate), emblems, craftable };
}
