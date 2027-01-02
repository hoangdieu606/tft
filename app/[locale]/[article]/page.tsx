import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArrowRightIcon, ChevronRightIcon } from "@heroicons/react/24/outline";
import AiReading, { articleCategory } from "@/components/AiReading";
import { articleContent } from "@/content/ai";
import { Link } from "@/i18n/navigation";
import { articleAlternates, articleFor, articleRoutes } from "@/lib/aiArticles";
import { site } from "@/lib/seo";

export const dynamicParams = false;
type Props = { params: Promise<{ locale: string; article: string }> };

export function generateStaticParams({ params }: { params: { locale: string } }) {
  return articleRoutes.filter(r => r.locale === params.locale).map(r => ({ article: r.slug }));
}

async function getArticle(params: Props["params"]) {
  const { locale, article } = await params;
  const route = articleFor(locale, article);
  if (!route) notFound();
  return { route, copy: articleContent(route), alternates: articleAlternates(route, site) };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { route, copy, alternates } = await getArticle(params);
  const { title, description } = copy;
  return {
    title, description, alternates,
    openGraph: {
      type: "article", title, description, siteName: "TFT Guide", url: alternates.canonical,
      locale: route.locale === "vi" ? "vi_VN" : "en_US",
    },
    twitter: { card: "summary", title, description },
  };
}

export default async function AiArticlePage({ params }: Props) {
  const { route, copy, alternates } = await getArticle(params);
  const vi = route.locale === "vi";
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: copy.headline,
    description: copy.description,
    mainEntityOfPage: alternates.canonical,
    inLanguage: route.locale,
    publisher: { "@type": "Organization", name: "TFT Guide", url: site },
  };
  const contents = (
    <ol className="space-y-3 text-sm leading-5 text-slate-300">
      {copy.sections.map(s => (
        <li key={s.id}><a href={`#${s.id}`} className="hover:text-indigo-300">{s.heading}</a></li>
      ))}
    </ol>
  );
  const toc = vi ? "Mục lục" : "On this page";

  return (
    <div className="mx-auto my-6 max-w-5xl">
      <script type="application/ld+json" dangerouslySetInnerHTML={{
        __html: JSON.stringify(structuredData).replace(/</g, "\\u003c"),
      }} />
      <nav aria-label={vi ? "Đường dẫn" : "Breadcrumb"} className="mb-5 flex flex-wrap items-center gap-2 text-sm text-slate-400">
        <Link className="hover:text-white" href="/">TFT Guide</Link><ChevronRightIcon className="size-3"/>
        <Link className="hover:text-white" href="/ai-tft#reading">AI Coach</Link><ChevronRightIcon className="size-3"/>
        <span className="font-bold text-indigo-300">{articleCategory(route)}</span>
      </nav>
      <details className="mb-5 rounded-xl border border-white/10 bg-white/[.03] px-4 py-3 lg:hidden">
        <summary className="cursor-pointer text-sm font-bold text-indigo-200">{toc}</summary>
        <nav aria-label={toc} className="mt-4">{contents}</nav>
      </details>
      <div className="grid items-start gap-10 lg:grid-cols-[minmax(0,1fr)_15rem]">
        <article className="min-w-0 text-base leading-7 text-slate-300">
          <header className="space-y-4 border-b border-white/10 pb-6">
            <h1 className="text-3xl leading-tight font-black tracking-tight text-balance text-white sm:text-4xl">{copy.headline}</h1>
            {copy.intro.map(p => <p key={p} className="first-of-type:text-lg first-of-type:leading-8 first-of-type:text-indigo-100">{p}</p>)}
          </header>
          {copy.sections.map(s => (
            <section id={s.id} key={s.id} className="mt-8 scroll-mt-20 space-y-4">
              <h2 className="text-xl leading-snug font-bold text-pretty text-white sm:text-2xl">{s.heading}</h2>
              {s.paragraphs?.map(p => <p key={p}>{p}</p>)}
              {s.points && <ul className="list-disc space-y-3 pl-5 marker:text-indigo-400">
                {s.points.map(([label, text]) => <li key={label}>
                  <strong className="text-white">{label}</strong> {text}
                </li>)}
              </ul>}
              {s.table && <div className="overflow-hidden rounded-2xl border border-white/10">
                <table className="w-full table-fixed text-left text-xs leading-5 [overflow-wrap:anywhere] sm:text-sm sm:leading-6 [&_td]:p-2 sm:[&_td]:p-4 [&_th]:p-2 sm:[&_th]:p-4">
                  <thead className="bg-indigo-500/15 text-indigo-100">
                    <tr>{s.table[0].map(cell => <th key={cell} scope="col" className="first:w-[24%]">{cell}</th>)}</tr>
                  </thead>
                  <tbody>
                    {s.table.slice(1).map(([label, a, b]) => <tr key={label} className="border-t border-white/10 align-top odd:bg-white/[.025]">
                      <th scope="row" className="text-white">{label}</th><td>{a}</td><td>{b}</td>
                    </tr>)}
                  </tbody>
                </table>
              </div>}
              {s.tip && <p className="rounded-r-xl border-l-2 border-indigo-400 bg-indigo-400/10 p-4 text-indigo-100">{s.tip}</p>}
              {s.faq?.map(([question, answer]) => <div key={question}>
                <h3 className="mb-1 text-lg font-bold text-white">{question}</h3>
                <p>{answer}</p>
              </div>)}
            </section>
          ))}
        </article>
        <aside className="space-y-6 lg:sticky lg:top-20">
          <nav aria-label={toc} className="hidden border-l border-indigo-400/40 pl-4 lg:block">
            <h2 className="mb-3 text-sm font-bold text-indigo-200">{toc}</h2>
            {contents}
          </nav>
          <nav aria-label={vi ? "Công cụ TFT Guide" : "TFT Guide tools"} className="rounded-2xl border border-white/10 bg-[#121824] px-4 py-2">
            {[
              ["/ai-tft", vi ? "AI gợi ý đội hình" : "AI comp finder"],
              ["/ai-tier-list", "AI Tier List"],
              ["/builder", vi ? "Thử xếp đội hình" : "Team Builder"],
            ].map(([href, name]) => <Link key={href} href={href}
              className="flex items-center justify-between gap-2 py-2 text-sm font-bold text-indigo-200 hover:text-white">
              {name}<ArrowRightIcon className="size-4"/>
            </Link>)}
          </nav>
        </aside>
      </div>
      <AiReading locale={route.locale} current={route.slug} />
    </div>
  );
}
