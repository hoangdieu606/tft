"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTranslations } from "next-intl";
import { useLocale } from "next-intl";

const TYPES = [
  "all",
  "1-Cost-Reroll",
  "2-Cost-Reroll",
  "3-Cost-Reroll",
  "4-Cost-Fast-8",
  "Fast-9",
  "Lose-Streak",
];

export default function TierCompNav() {
  const pathname = usePathname().replaceAll("%20", " ");
  const t = useTranslations("tierlist");
  const locale = useLocale();

  return (
    <nav className="p-1 flex gap-1 bg-slate-950 rounded-2xl overflow-x-auto">
      {TYPES.map((x) => {
        const href = `/${locale}/tierlist/style/${x}`;
        const active = pathname?.includes(`/${locale}/tierlist/style/${x}`);

        const label = x === "all" ? "All" : t?.(`type.${x}`);

        return (
          <Link
            key={x}
            href={href}
            className={[
              "px-3 py-2 md:px-4 md:py-2 rounded-2xl text-xs md:text-sm font-semibold shadow-sm whitespace-nowrap",
              active
                ? "text-white bg-slate-700"
                : "text-gray-300 hover:bg-slate-700",
            ].join(" ")}
          >
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
