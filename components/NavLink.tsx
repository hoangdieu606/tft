"use client";

import { BookOpenIcon, FireIcon, SquaresPlusIcon, SparklesIcon } from "@heroicons/react/24/outline";
import { useLocale, useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import clsx from "clsx";

export function MainLinks({ set }: { set: number }) {
  const path = usePathname();
  const t = useTranslations("Nav");
  const vi = useLocale() === "vi";
  const links = [
    { href: "/", label: "Tier List", Icon: FireIcon, active: path === "/" || path === "/ai-tier-list" || path.startsWith("/tierlist") },
    { href: "/champions/cost/1", label: t("set", { set }), Icon: BookOpenIcon, active: /^\/(champions|items|traits|augments)\//.test(path) },
    { href: "/builder", label: t("subMenu.builder"), Icon: SquaresPlusIcon, active: path === "/builder" },
    { href: "/ai-tft", label: vi ? "AI xếp bài" : "AI Coach", Icon: SparklesIcon, active: path === "/ai-tft" },
  ];
  return (
    <nav aria-label={vi ? "Điều hướng chính" : "Main navigation"}
      className="flex rounded-full border border-white/10 bg-white/[.035] p-1">
      {links.map(({ href, label, Icon, active }) => (
        <Link key={href} href={href} aria-current={active ? "page" : undefined}
          className={clsx("flex items-center gap-1.5 rounded-full px-2 max-[360px]:px-1 py-1.5 text-xs font-bold whitespace-nowrap sm:px-2 sm:text-sm lg:px-3",
            href === "/builder" && "hidden md:flex",
            active ? "bg-indigo-400/15 text-indigo-200 ring-1 ring-indigo-400/50" : "text-slate-300 hover:bg-white/5 hover:text-white")}>
          <Icon className={clsx("hidden size-4 sm:block", active && "text-indigo-400")} />
          {label}
        </Link>
      ))}
    </nav>
  );
}
