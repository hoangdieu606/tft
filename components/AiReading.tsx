import { ArrowUpRightIcon, BookOpenIcon, LightBulbIcon, ShieldCheckIcon, Squares2X2Icon } from "@heroicons/react/24/outline";
import { articleContent } from "@/content/ai";
import { articleRoutes, type ArticleRoute } from "@/lib/aiArticles";
import { Link } from "@/i18n/navigation";

export function articleCategory(route: ArticleRoute) {
  const vi = route.locale === "vi";
  return {
    handbook: vi ? "Cẩm nang" : "Handbook",
    safety: "An toàn tài khoản",
    positioning: "Positioning",
    agents: vi ? "Nhập môn" : "Introduction",
  }[route.topic];
}

const icons = {
  handbook: BookOpenIcon, agents: LightBulbIcon, safety: ShieldCheckIcon, positioning: Squares2X2Icon,
};

export default function AiReading({ locale, current }: { locale: string; current?: string }) {
  const vi = locale === "vi";
  const articles = articleRoutes.filter(a => a.locale === locale && a.slug !== current);

  return (
    <section id="reading" aria-labelledby="reading-heading" className="my-8 scroll-mt-20">
      <h2 id="reading-heading" className="mb-3 text-lg font-bold text-white">
        {current ? (vi ? "Bài viết liên quan" : "Related articles")
          : (vi ? "Tìm hiểu AI trong Đấu Trường Chân Lý" : "AI in Teamfight Tactics")}
      </h2>
      <div className={`grid gap-3 ${current ? "sm:grid-cols-2" : "md:grid-cols-3"}`}>
        {articles.map(route => {
          const Icon = icons[route.topic];
          return (
            <Link key={route.slug} href={`/${route.slug}`}
              className="group rounded-2xl border border-white/10 bg-[#121824] p-4 transition-colors hover:border-indigo-400/70">
              <span className="mb-2 flex items-center gap-2 text-xs font-bold text-indigo-300">
                <Icon className="size-4" />{articleCategory(route)}
                <ArrowUpRightIcon className="ml-auto size-4 transition-transform group-hover:-translate-y-0.5" />
              </span>
              <span className="font-bold text-slate-100">{articleContent(route).card}</span>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
