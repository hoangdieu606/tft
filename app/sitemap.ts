import type { MetadataRoute } from "next";
import { routing } from "@/i18n/routing";
import snapshot from "@/data/ai-tier-list.json";
import { readRanking } from "@/lib/aiTierList";
import { getChampions, getGuides, getPatchNotes } from "@/lib/getData";
import { articleAlternates, articleRoutes } from "@/lib/aiArticles";
import { site, alternates, augmentTiers, costs, itemTypes, traitTypes, styles } from "@/lib/seo";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const entries: MetadataRoute.Sitemap = [];
  for (const locale of routing.locales) {
    const { guides } = await getGuides(locale);
    const patches = await getPatchNotes(locale);
    const paths = new Set<string>(["", "/ai-tft", "/builder", "/leaderboard", "/patch-notes"]);
    const { set, version } = await getChampions(locale);
    if (readRanking(snapshot, String(set), version)) paths.add("/ai-tier-list");
    for (const cost of costs) paths.add(`/champions/cost/${cost}`);
    for (const type of traitTypes) paths.add(`/traits/${type}`);
    for (const type of itemTypes) {
      paths.add(`/items/${type}`);
      paths.add(`/tierlist-items/${type}`);
    }
    for (const tier of augmentTiers) {
      paths.add(`/augments/${tier}`);
      paths.add(`/tierlist-augments/${tier}`);
    }
    for (const guide of guides) {
      paths.add(`/tierlist/${guide.slug}`);
      const style = guide.style.replaceAll(" ", "-");
      if (style !== "all" && styles.includes(style)) paths.add(`/tierlist/style/${style}`);
    }
    for (const patch of patches) paths.add(`/patch-notes/${patch.patchVersion}`);
    for (const path of paths) {
      const { canonical, languages } = alternates(locale, path);
      entries.push({ url: canonical, alternates: { languages } });
    }
  }
  for (const article of articleRoutes) {
    const { canonical, languages } = articleAlternates(article, site);
    entries.push({ url: canonical, alternates: languages ? { languages } : undefined });
  }
  return entries;
}
