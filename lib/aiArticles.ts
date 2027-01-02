// Only equivalent articles share a topic. English links use the unprefixed route.
export const articleRoutes = [
  { locale: "vi", topic: "handbook", slug: "ai-choi-tft-cam-nang-ai-coach-toan-tap" },
  { locale: "vi", topic: "safety", slug: "phan-biet-tro-ly-ai-tft-va-tool-auto-roll" },
  { locale: "vi", topic: "agents", slug: "ai-choi-tft-tool-ai-coach" },
  { locale: "en", topic: "handbook", slug: "ai-plays-tft-complete-guide" },
  { locale: "en", topic: "positioning", slug: "tft-ai-rank-1-china-positioning-secrets" },
  { locale: "en", topic: "agents", slug: "ai-plays-tft-ai-coach-guide" },
] as const;

export type ArticleRoute = typeof articleRoutes[number];

export function articleFor(locale: string, slug: string) {
  return articleRoutes.find(article => article.locale === locale && article.slug === slug);
}

export function translationOf(article: ArticleRoute) {
  return articleRoutes.find(other => other.locale !== article.locale && other.topic === article.topic);
}

export function articleAlternates(article: ArticleRoute, site: string) {
  const url = (route: ArticleRoute) => site + (route.locale === "vi" ? "/vi/" : "/") + route.slug;
  const canonical = url(article);
  const translation = translationOf(article);
  if (!translation) return { canonical };
  const other = url(translation);
  const en = article.locale === "en" ? canonical : other;
  const vi = article.locale === "vi" ? canonical : other;
  return { canonical, languages: { en, vi, "x-default": en } };
}
