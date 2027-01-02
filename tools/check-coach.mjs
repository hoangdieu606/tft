// Node 24: node tools/check-coach.mjs
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { localizeRanking, readRanking } from "../lib/aiTierList.ts";
import { buildCompIndex, findComps } from "../lib/compSearch.ts";
import { buildGame, analyzeBoard } from "../lib/boardAnalysis.ts";
import { buildModel, recommend, readCatBoost } from "../lib/compRecommender.ts";

const require = createRequire(import.meta.url);
const patch = locale => Object.fromEntries(["champions", "augments", "items", "traits"]
  .map(key => [key, require(`../data/${locale}/${key}.json`).data]));

const en = patch("en");
const vi = patch("vi");
for (const locale of ["vi", "en"]) {
  const local = locale === "vi" ? vi : en;
  const other = locale === "vi" ? en : vi;
  const { guides } = require(`../data/${locale}/guides.json`);
  const game = buildGame(local, en);
  const build = rows => buildModel(rows, local, other, locale === "vi", game);
  const model = build(guides);
  assert.ok(model.profiles.length);
  assert.deepEqual(recommend(model, []).results, []);

  // All supported single selections must return a real, grounded explanation.
  let checked = 0;
  for (const { id, weight } of Object.values(model.choices)) {
    const { results, unknown } = recommend(model, [id]);
    if (!weight) {
      assert.deepEqual(unknown, [id]);
      assert.equal(results.length, 0);
      continue;
    }
    checked++;
    assert.ok(results.length && results.length <= 3);
    for (const row of results) {
      assert.ok(row.score > 0 && row.score < 100);
      const { holder, target, role } = row.profile.signals[id];
      if (holder) assert.ok(model.choices[holder]);
      if (target) assert.ok(role === "trait" ? game.traits[target] : model.choices[target]);
    }
  }

  const [seed] = guides.filter(g => g.isPublic !== false);
  const carry = seed.mainChampion.apiName;
  const alternatives = ["C", "S"].map(tier => ({ ...seed, tier, slug: "equal-" + tier }));
  const tie = recommend(build(alternatives), [carry]).results;
  assert.equal(tie[0].score, tie[1].score);
  assert.equal(tie[0].profile.tier, "S");
  assert.deepEqual(recommend(model, [carry]), recommend(model, [carry, carry]));

  // The historical signal is bound to an exact lineup and can only break a tie.
  const pair = build(alternatives);
  pair.profiles[1].board = model.profiles.find(p => p.slug !== seed.slug &&
    !p.board.includes(carry)).board;
  const { set, version } = require(`../data/${locale}/champions.json`);
  const snapshot = require("../data/ai-tier-list.json");
  if (snapshot && snapshot.patch === version && snapshot.season === String(set)) {
    const read = raw => readRanking(raw, String(set), version, snapshot.latest);
    const ranking = read(snapshot);
    assert.ok(ranking);
    assert.equal(read({ ...snapshot, loss: snapshot.baseline }), undefined);
    assert.equal(read({ ...snapshot, patch: "old" }), undefined);
    assert.equal(read({ ...snapshot, latest: snapshot.latest - 8 * 86400000 }), undefined);
    const samples = ranking.trainingRows + ranking.validationRows;
    assert.ok(ranking.comps.reduce((n, c) => n + c.boards, 0) <= samples);
    const rows = localizeRanking(ranking, guides, local, locale === "vi");
    assert.ok(rows.some(row => row.comp.tier));
    const search = buildCompIndex(rows.map(row => row.search), local, other, locale === "vi");
    const names = new Map(local.champions.map(c => [c.apiName, c.name]));
    for (const { comp, title } of rows) {
      assert.ok(title && comp.units.length > 0);
      assert.equal(Boolean(comp.tier), comp.matches >= ranking.minMatches);
      if (comp.discovered) assert.ok(comp.tier && comp.slug.startsWith("ai-"));
      if (comp.tier) {
        assert.ok(Number.isFinite(comp.pick) && Number.isFinite(comp.shareDelta));
        // Export rounds lift to five places after assigning the tier.
        const [min, max] = { S: [.045, 1], A: [0, .045], B: [-.045, 0], C: [-1, -.045] }[comp.tier];
        assert.ok(comp.lift >= min && comp.lift <= max);
      }
      assert.ok(findComps(search, names.get(comp.carry)).has(comp.slug));
      for (const [from, to, n] of comp.swaps) {
        assert.ok(comp.units.includes(from) && !comp.units.includes(to) && names.has(to) && n >= 3);
      }
    }
    console.log(locale, rows.length, "AI profiles,", rows.filter(r => r.comp.discovered).length, "discovered");
  }

  const key = [...pair.profiles[0].board].sort().join("|");
  const now = 1800000000000;
  const raw = { schema: 1, source: "dakgg", season: String(set), patch: version,
    latest: now, loss: 0.61, baseline: 0.65, matches: 250, trainingRows: 500, validationRows: 100,
    boards: { [key]: { signal: 0.2, support: 10 } } };
  const read = data => readCatBoost(data, String(set), version);
  for (const invalid of [null, {}, { ...raw, patch: "old" }, { ...raw, season: "old" },
    { ...raw, loss: 0.66 }, { ...raw, boards: { [key]: { support: 4, signal: 1 } } }]) {
    assert.equal(read(invalid), undefined);
  }
  assert.equal(read(raw).minimumTier, "master");
  assert.deepEqual(read(raw).regions, []);
  assert.deepEqual(read({ ...raw, matchesByRegion: { JP1: 100, TW2: 150, NA1: 0 } }).regions, ["JP1", "TW2"]);
  assert.equal(read({ ...raw, minimumTier: "diamond" }), undefined);
  pair.catBoost = read({ ...raw, minimumTier: "challenger" });
  assert.equal(pair.catBoost.minimumTier, "challenger");
  const rank = time => recommend(pair, [carry], time).results;
  assert.equal(rank(now)[0].profile.tier, "C");
  assert.equal(rank(now)[0].score, tie[0].score);
  assert.equal(rank(now)[0].history.support, 10);
  assert.equal(rank(now + 8 * 86400000)[0].profile.tier, "S");
  assert.equal(rank(now - 1)[0].profile.tier, "S");
  pair.profiles[0].signals[carry] = { role: "early" };
  assert.equal(rank(now)[0].profile.tier, "S");
  const exported = require("../data/coach-catboost.json");
  if (exported && exported.season === String(set) && exported.patch === version) {
    assert.ok(read(exported));
    if (exported.minimumTier) {
      const sum = counts => Object.values(counts).reduce((total, n) => total + n, 0);
      assert.equal(sum(exported.matchesByRegion), exported.matches);
      assert.equal(sum(exported.boardsByTier), exported.trainingRows + exported.validationRows);
      const ranks = ["challenger", "grandmaster", "master"];
      const allowed = ranks.slice(0, ranks.indexOf(exported.minimumTier) + 1);
      assert.ok(Object.keys(exported.boardsByTier).every(t => allowed.includes(t)));
    }
    assert.ok(model.profiles.some(p => exported.boards[[...p.board].sort().join("|")]));
  }

  // Swapping the source order and all ratings must not change any fit score.
  const rerated = build([...guides].reverse().map(g => ({ ...g, tier: g.tier === "S" ? "C" : "S" })));
  for (const p of model.profiles) {
    const inputs = [p.carry, ...Object.keys(p.signals).slice(0, 5)];
    const score = (m) => recommend({ ...m, profiles: m.profiles.filter(x => x.slug === p.slug) }, inputs).results[0].score;
    assert.equal(score(model), score(rerated), p.slug);
  }
  console.log(locale, checked, "supported choices,", model.profiles.length, "tier-independent profiles");

  // This scenario is specific to Set 19. General checks above run every set.
  if (seed.set === 19 && model.profiles.some(p => p.slug === "renegade-qiyana-reroll")) {
    const picks = ["DA_Qiyana19", "DA_Renegade19_HighRolling", "DA_Artifact_GoldCollector", "DA_HandOfJustice"];
    const first = recommend(model, picks).results[0];
    assert.equal(first.profile.slug, "renegade-qiyana-reroll");
    assert.equal(first.matched.length, 4);
    assert.ok(first.score > recommend(model, [picks[0]]).results[0].score);
    assert.equal(first.profile.signals[picks[2]].holder, picks[0]);
    const current = analyzeBoard(game, picks);
    const grave = current.additions.find(x => x.id === "DA_Graves19");
    assert.ok(grave.thresholds.some(t => t.id === "DA_Renegade19" && t.count === 1 && t.next === 2));
    assert.deepEqual(current.existing[0].critItems, picks.slice(2));
    const added = analyzeBoard(game, [...picks, grave.id, grave.id]);
    assert.equal(added.traits.find(t => t.id === "DA_Renegade19").active, 2);
    assert.ok(!added.additions.some(x => x.id === grave.id));
    const emblem = analyzeBoard(game, ["DA_Qiyana19", "DA_Jazz19_Emblem"]);
    assert.equal(emblem.emblems[0].holder, "DA_Qiyana19");
    const parts = local.items.find(x => x.apiName === picks[3]).composition;
    assert.ok(analyzeBoard(game, parts).craftable.includes(picks[3]));
    const hero = analyzeBoard(game, ["DA_Kennen19_HeroAugment"]);
    assert.equal(hero.additions[0].id, "DA_Kennen19");
    console.log(locale, first.profile.title, first.score, "board changes, items, augments OK");
  }
}
