import { BookOpenIcon, SparklesIcon } from "@heroicons/react/24/outline";
import { Link } from "@/i18n/navigation";

export default function TierSources({ vi, ai = false }: { vi: boolean; ai?: boolean }) {
  return (
    <nav aria-label={vi ? "Nguồn xếp hạng" : "Ranking source"}
      className="mb-3 inline-flex gap-1 rounded-full border border-white/10 bg-[#0d121e]/80 p-1">
      {[
        { href: "/", label: "TFT Academy", icon: BookOpenIcon, active: !ai },
        { href: "/ai-tier-list", label: "AI CatBoost", icon: SparklesIcon, active: ai },
      ].map(({ href, label, icon: Icon, active }) => (
        <Link key={href} href={href} aria-current={active ? "page" : undefined}
          className={`inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-xs font-bold transition-colors sm:px-4 sm:text-sm ${active
            ? "bg-indigo-400/15 text-indigo-200 ring-1 ring-inset ring-indigo-400/70"
            : "text-slate-300 hover:bg-white/5"}`}>
          <Icon className="size-4" />{label}
        </Link>
      ))}
    </nav>
  );
}
