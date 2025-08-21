"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTranslations } from "next-intl";
import { useLocale } from "next-intl";

const MENU: Record<string, string> = {
  tierlist: "/tierlist/style/all",
  "tierlist-items": "/tierlist-items/craftables",
  "tierlist-augments": "/tierlist-augments/silver",
};

export default function MenuTier() {
  const pathname = usePathname();
  const t = useTranslations("MenuTierList");
  const locale = useLocale()

  return (
    <nav className="bg-slate-950 rounded-lg p-1 flex gap-1">
      {Object.entries(MENU).map(([type, href]) => {
        const pathnameSplit = pathname.split('/')
        const active = pathnameSplit[2] === type;
        
        return (
          <Link
            key={type}
            href={`/${locale}${href}`}
            prefetch
            className={[
              "px-3 py-2 md:px-4 md:py-2 rounded-md text-sm font-semibold shadow-sm transition-colors whitespace-nowrap",
              active
                ? "text-white bg-gradient-to-r from-blue-500 to-purple-500"
                : "text-gray-300 hover:bg-slate-700",
            ].join(" ")}
          >
            {t(type)}
          </Link>
        );
      })}
    </nav>
  );
}
