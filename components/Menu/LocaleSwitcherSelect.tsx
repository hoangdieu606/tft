"use client";

import clsx from "clsx";
import { useParams } from "next/navigation";
import { Locale } from "next-intl";
import { ChangeEvent, ReactNode, useTransition } from "react";
import { usePathname, useRouter } from "@/i18n/navigation";
import { GlobeAltIcon } from "@heroicons/react/24/outline";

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
    <label
      className={clsx(
        "flex flex-col w-full h-[50px] justify-center items-center gap-1 text-xs sm:text-sm md:text-lg md:flex-row md:gap-2 text-white",
        isPending && "transition-opacity [&:disabled]:opacity-30"
      )}
    >
      <GlobeAltIcon className="h-5 w-5 md:h-6 md:w-6" />
      <select
        className="inline-flex bg-transparent w-16 md:w-28 text-white rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer md:pr-1"
        defaultValue={defaultValue}
        disabled={isPending}
        onChange={onSelectChange}
      >
        {children}
      </select>
    </label>
  );
}
