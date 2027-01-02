export const site = "https://tftguide.org";

export function alternates(locale: string, path: string) {
  const en = site + (path || "/");
  const vi = site + "/vi" + path;
  return {
    canonical: locale === "vi" ? vi : en,
    languages: { en, vi, "x-default": en },
  };
}

export const itemTypes = ["craftables", "radiants", "ornns", "emblems", "other"] as const;
export const augmentTiers = ["silver", "gold", "prism"] as const;
export const costs = ["1", "2", "3", "4", "5", "other"] as const;
export const traitTypes = ["origin", "class"] as const;
export const styles = [
  "all", "1-Cost-Reroll", "2-Cost-Reroll", "3-Cost-Reroll",
  "4-Cost-Fast-8", "Fast-9", "Lose-Streak",
] as const;
