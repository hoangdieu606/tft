import Image from "next/image";
import { getLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { getTraits } from "@/lib/getData";
import LocaleSwitcher from "./Menu/LocaleSwitcher";
import { MainLinks } from "./NavLink";
import Submenu from "./Submenu";

export default async function NavDynamic() {
  const locale = await getLocale();
  const { set } = await getTraits(locale);
  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-white/10 bg-[#0c0f18]/95 backdrop-blur-xl">
      <div className="mx-auto flex h-15 max-w-[1056px] items-center justify-between gap-2 px-4 max-[360px]:gap-1 max-[360px]:px-1">
        <Link href="/" className="flex shrink-0 items-center gap-2.5" aria-label="TFT Guide">
          <Image src="/favicon.ico" alt="" width={36} height={36} unoptimized
            className="max-[360px]:size-7 rounded-[11px] shadow-[0_4px_16px_#6849fc44]" />
          <div className="hidden sm:block">
            <div className="text-sm leading-5 font-black tracking-tight">TFTGUIDE<span className="text-indigo-400">.ORG</span></div>
            <div className="text-[10px] font-bold tracking-widest text-slate-400">SET {set} META</div>
          </div>
        </Link>
        <MainLinks set={set} />
        <div className="flex items-center gap-1.5">
          <LocaleSwitcher />
          <Submenu />
        </div>
      </div>
    </header>
  );
}
