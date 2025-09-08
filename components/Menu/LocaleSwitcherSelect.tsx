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
        "flex flex-col w-full h-[50px] justify-center items-center gap-1 text-xs sm:text-sm md:text-lg md:flex-row md:gap-2 text-white relative",
        isPending && "transition-opacity [&:disabled]:opacity-30"
      )}
    >
      <GlobeAltIcon className="size-5 md:size-6 absolute top-1 left-1/2 transform -translate-x-1/2 md:top-1/2 md:left-2 lg:left-6 md:translate-x-0 md:-translate-y-1/2 pointer-events-none" />
      <select
        className="flex text-center items-end md:items-center bg-transparent w-full h-full py-1 md:px-2 text-white rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer"
        defaultValue={defaultValue}
        disabled={isPending}
        onChange={onSelectChange}
      >
        {children}
      </select>
    </label>
  );
}
