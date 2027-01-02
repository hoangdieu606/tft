// Node 24: node tools/check-comp-search.mjs
import assert from "node:assert/strict";
import { buildCompIndex, findComps } from "../lib/compSearch.ts";

const vi = {
  champions: [
    { apiName: "v", name: "Vi", traits: ["Đấu Sĩ"] },
    { apiName: "q", name: "Qiyana", traits: ["Ngoại Đạo"] },
  ],
  items: [
    { apiName: "collector", name: "Đại Bác Hải Tặc", type: "ornns" },
    { apiName: "visage", name: "Giáp Tâm Linh" },
  ],
  augments: [{ apiName: "trade", name: "Khu Giao Dịch" }],
};
const en = {
  champions: [
    { apiName: "v", name: "Vi", traits: ["Bruiser"] },
    { apiName: "q", name: "Qiyana", traits: ["Renegade"] },
  ],
  items: [
    { apiName: "collector", name: "Gold Collector", type: "ornns" },
    { apiName: "visage", name: "Spirit Visage" },
  ],
  augments: [{ apiName: "trade", name: "Trade Sector" }],
};
const guides = [
  {
    slug: "comp-a", title: "Ngoại Đạo", metaTitle: "Renegade", style: "2-Cost Reroll",
    finalComp: [{ apiName: "q", items: ["visage"] }],
    altBuilds: [{ apiName: "q", items: ["collector"] }],
    augments: [{ apiName: "trade" }],
  },
  {
    slug: "comp-b", title: "Đấu Sĩ", metaTitle: "Bruiser", style: "Fast 9",
    earlyComp: [{ apiName: "v", items: [] }],
    augments: [{ apiName: "trade", disabled: true }],
  },
];
for (const locale of ["vi", "en"]) {
  const index = buildCompIndex(guides, locale === "vi" ? vi : en, locale === "vi" ? en : vi, locale === "vi");
  assert.equal(findComps(index, "  "), null);
  for (const term of ["dai bac hai tac", "Qiyana + Gold Collector", "Khu Giao Dịch", "trade sector", "Renegade", "Ngoai Dao", "2 vang"]) {
    assert.deepEqual([...findComps(index, term).keys()], ["comp-a"], term);
  }
  assert.deepEqual([...findComps(index, "Vi").keys()], ["comp-b"]);
  assert.equal(findComps(index, "Vi + Gold Collector").size, 0);
  assert.match(findComps(index, "Gold Collector").get("comp-a"), /→ Qiyana/);
  console.log("OK", locale);
}
