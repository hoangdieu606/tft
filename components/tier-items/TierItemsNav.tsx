"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTranslations } from "next-intl";

const TYPES = ["craftables", "radiants", "ornns", "emblems", "other"];

export default function TierItemsNav() {
  const pathname = usePathname();
  const t = useTranslations("tierlist-items");

  return (
    <nav className="p-1 flex gap-1 bg-slate-950 rounded-2xl">
      {TYPES.map((x) => {
        const href = `/tierlist-items/${x}`;
        const active = pathname?.includes(`/tierlist-items/${x}`);

        const label =
          x === "other"
            ? t?.("type.other") ?? "Other"
            : t?.(`type.${x}`) ?? `Type ${x}`;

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
