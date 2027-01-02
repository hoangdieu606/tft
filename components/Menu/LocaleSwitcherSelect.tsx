"use client";

import { useParams } from "next/navigation";
import { articleFor, translationOf } from "@/lib/aiArticles";
import { Locale } from "next-intl";
import { ChangeEvent, ReactNode, useTransition } from "react";
import { usePathname, useRouter } from "@/i18n/navigation";
import { ChevronDownIcon, GlobeAltIcon } from "@heroicons/react/24/outline";

type Props = {
  children: ReactNode;
  defaultValue: string;
};

export default function LocaleSwitcherSelect({
  children,
  defaultValue,
}: Props) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const pathname = usePathname();
  const params = useParams();

  function onSelectChange(event: ChangeEvent<HTMLSelectElement>) {
    const nextLocale = event.target.value as Locale;
    startTransition(() => {
      const article = typeof params.article === "string" && articleFor(defaultValue, params.article);
      if (article) {
        const translation = translationOf(article);
        router.replace(translation ? `/${translation.slug}` : "/ai-tft#reading", { locale: nextLocale });
        return;
      }
      router.replace(
        // @ts-expect-error -- TypeScript will validate that only known `params`
        // are used in combination with a given `pathname`. Since the two will
        // always match for the current route, we can skip runtime checks.
        { pathname, params },
        { locale: nextLocale }
      );
    });
  }

  return (
    <label className="relative flex h-8 items-center gap-2 rounded-xl border border-white/10 bg-white/[.04] px-2 max-[360px]:px-1 text-xs font-bold text-slate-200 focus-within:ring-2 focus-within:ring-indigo-400 sm:px-3">
      <GlobeAltIcon className="size-4 text-indigo-400 max-[380px]:hidden" />
      <span className="md:hidden">{defaultValue.toUpperCase()}</span>
      <span className="hidden md:block">{defaultValue === "vi" ? "Tiếng Việt" : "English"}</span>
      <ChevronDownIcon className="hidden size-3 md:block" />
      <select
        aria-label={defaultValue === "vi" ? "Ngôn ngữ" : "Language"}
        className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
        defaultValue={defaultValue}
        disabled={isPending}
        onChange={onSelectChange}
      >
        {children}
      </select>
    </label>
  );
}
