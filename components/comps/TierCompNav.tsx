"use client";

import { Link, usePathname } from "@/i18n/navigation";
import { useLocale, useTranslations } from "next-intl";
import { styles } from "@/lib/seo";

type Props = { available: string[]; current?: string; onChange?: (style: string) => void };

export default function TierCompNav({ available, current, onChange }: Props) {
  const pathname = usePathname();
  const t = useTranslations("tierlist");
  const vi = useLocale() === "vi";
  return (
    <nav aria-label={vi ? "Lối chơi" : "Playstyle"} className="flex flex-wrap gap-1.5">
      {[...styles, "Flex"].filter(x => x === "all" || available.includes(x)).map(x => {
        const href = x === "all" ? "/" : `/tierlist/style/${x}`;
        const active = onChange ? current === x : pathname === href;
        const className = `rounded-full border px-2.5 py-1 text-xs font-bold whitespace-nowrap transition-colors hover:border-indigo-400 ${active
          ? "border-indigo-400/70 bg-indigo-400/15 text-indigo-200"
          : "border-white/10 bg-white/[.035] text-slate-300"}`;
        const label = x === "all" ? (vi ? "Tất cả" : "All") : x === "Flex" ? (vi ? "Linh hoạt" : "Flex") : t(`type.${x}`);
        return onChange
          ? <button key={x} type="button" aria-pressed={active} className={className} onClick={() => onChange(x)}>{label}</button>
          : <Link key={x} href={href} aria-current={active ? "page" : undefined} className={className}>{label}</Link>;
      })}
    </nav>
  );
}
