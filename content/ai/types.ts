import type { ArticleRoute } from "@/lib/aiArticles";

type Section = {
  id: string;
  heading: string;
  paragraphs?: string[];
  points?: [string, string][];
  table?: [string, string, string][];
  tip?: string;
  faq?: [string, string][];
};

export type Article = {
  title: string;
  description: string;
  headline: string;
  card: string;
  intro: string[];
  sections: Section[];
};

export type ArticlesFor<L extends string> = Record<Extract<ArticleRoute, { locale: L }>["topic"], Article>;
