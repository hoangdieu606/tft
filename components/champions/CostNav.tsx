"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTranslations } from "next-intl";
import { useLocale } from "next-intl";

const COSTS = ["1", "2", "3", "4", "5", "other"];

export default function CostNav() {
  const pathname = usePathname();
  const t = useTranslations("champions");
  const locale = useLocale()

  return (
    <nav className="p-1 flex gap-1 bg-slate-950 rounded-2xl overflow-x-auto">
      {COSTS.map((c) => {
        const href = `/${locale}/champions/cost/${c}`;
        const active = pathname?.includes(`/${locale}/champions/cost/${c}`);

        const label =
          c === "other"
            ? t?.("type.other") ?? "Other"
            : t?.(`type.${c}`) ?? `Cost ${c}`;

        return (
          <Link
            key={c}
            href={href}
            prefetch
            className={[
              "px-3 py-2 md:px-4 md:py-2 rounded-2xl text-sm font-semibold shadow-sm whitespace-nowrap",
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
