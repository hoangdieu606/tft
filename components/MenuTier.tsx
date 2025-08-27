"use client";

import { Link, usePathname } from "@/i18n/navigation";
import { useTranslations } from "next-intl";

const MENU: Record<string, string> = {
  tierlist: "/tierlist/style/all",
  "tierlist-items": "/tierlist-items/craftables",
  "tierlist-augments": "/tierlist-augments/silver",
};

export default function MenuTier() {
  const pathname = usePathname();
  const t = useTranslations("MenuTierList");

  // Hàm lấy prefix của href (lên đến segment thứ hai)
  const getPrefix = (href: string) => {
    const segments = href.split("/").filter(Boolean);
    return `/${segments[0]}/`;
  };

  return (
    <nav className="bg-slate-950 rounded-lg p-1 flex gap-1">
      {Object.entries(MENU).map(([type, href]) => {
        // Lấy prefix của href (ví dụ: /tierlist/style/, /tierlist-items/, ...)
        const prefix = getPrefix(href);
        // Active nếu pathname bắt đầu bằng prefix
        const active = pathname.startsWith(prefix);

        return (
          <Link
            key={type}
            href={href}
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
