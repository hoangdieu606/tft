"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTranslations } from "next-intl";
import { useLocale } from "next-intl";

const TYPES = ["silver", "gold", "prism"];

export default function TierAugsNav() {
  const pathname = usePathname();
  const t = useTranslations("tierlist-augments");
  const locale = useLocale()

  return (
    <nav className="p-1 flex gap-1 bg-slate-950 rounded-2xl overflow-x-auto">
      {TYPES.map((x) => {
        const href = `/${locale}/tierlist-augments/${x}`;
        const active = pathname?.includes(`/${locale}/tierlist-augments/${x}`);

        const label = t?.(`type.${x}`) ?? `Tier ${x}`;

        return (
          <Link
            key={x}
            href={href}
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
