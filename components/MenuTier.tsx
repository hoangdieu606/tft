"use client";

import { Link, usePathname } from "@/i18n/navigation";
import { useTranslations } from "next-intl";

const MENU: Record<string, string> = {
  tierlist: "/",
  "tierlist-items": "/tierlist-items/craftables",
  "tierlist-augments": "/tierlist-augments/silver",
};

export default function MenuTier() {
  const pathname = usePathname();
  const t = useTranslations("MenuTierList");

  return (
    <nav className="flex flex-wrap gap-1">
      {Object.entries(MENU).map(([type, defaultHref]) => {
        const href = type === "tierlist" && pathname === "/ai-tier-list" ? pathname : defaultHref;
        const active = pathname.startsWith(`/${type}/`) || pathname === href;

        return (
          <Link
            key={type}
            href={href}
            prefetch
            className={[
              "px-2 py-2 md:px-3 rounded-xl text-xs sm:text-sm font-bold shadow-sm transition-colors whitespace-nowrap",
              active
                ? "text-white bg-gradient-to-r from-indigo-500 to-violet-500"
                : "text-slate-300 hover:bg-white/5",
            ].join(" ")}
          >
            {t(type)}
          </Link>
        );
      })}
    </nav>
  );
}
