import type { ArticleRoute } from "@/lib/aiArticles";
import { en } from "./en";
import { vi } from "./vi";
import type { Article } from "./types";

export function articleContent(route: ArticleRoute): Article {
  return route.locale === "vi" ? vi[route.topic] : en[route.topic];
}
