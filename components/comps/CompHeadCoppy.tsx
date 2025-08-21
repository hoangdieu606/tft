"use client";
import { Menu, MenuButton, MenuItem, MenuItems } from "@headlessui/react";
import {
  EllipsisHorizontalIcon,
  XMarkIcon,
  ClipboardIcon,
  LinkIcon,
  WrenchScrewdriverIcon,
} from "@heroicons/react/16/solid";
import { FinalComp, Champion, Carousel, Augment } from "@/lib/types";
import { useRouter } from "next/navigation";
import { copyToClipboard, teamCode } from "@/lib/tools";
import Link from "next/link";
import { useLocale } from "next-intl";

interface CompHeadCoppyProps {
  finalComp: FinalComp[];
  augments: Carousel[];
  championsMap: Record<string, Champion>;
  augmentsMap: Record<string, Augment>;
  setNumber: number;
  currentSet: number;
  filterType?: string;
}
export default function CompHeadCoppy({
  finalComp,
  augments,
  championsMap,
  augmentsMap,
  setNumber,
  currentSet,
}: CompHeadCoppyProps) {
  const router = useRouter();
  const locale = useLocale()

  // handleCopyTeamCode
  const handleCopyTeamCode = () => {
    const fullCode = teamCode(finalComp, championsMap, setNumber);
    copyToClipboard(fullCode, "Team code copied!");
  };

  // handleCopyLink
  const handleCopyLink = () => {
    copyToClipboard(window.location.href, "Link copied!");
  };

  // handleDirect
  const handleDirect = () => {
    // Chuyển đổi Carousel[] thành Augment[]
    const selectedAugments = augments
      ? augments
          .map((carousel) => {
            const augment = augmentsMap[carousel.apiName];
            return augment;
          })
          .filter((aug): aug is Augment => !!aug) // Lọc ra các giá trị undefined và đảm bảo kiểu dữ liệu
      : [];

    sessionStorage.setItem("finalComp", JSON.stringify(finalComp));
    sessionStorage.setItem("augments", JSON.stringify(selectedAugments));

    // Điều hướng đến trang builder hoặc builder-revival
    if (setNumber === currentSet) {
      router.push(`/${locale}/builder`);
    } else if (setNumber + 1 === currentSet) {
      router.push(`/${locale}/builder-finally`);
    } else {
      router.push(`/${locale}/builder-revival`);
    }
  };

  return (
    <div className="absolute top-4 right-4 flex gap-3">
      <Menu>
        <MenuButton className="bg-green-500 w-full px-4 py-[2px] rounded-full focus:not-data-focus:outline-none data-focus:outline data-focus:outline-white data-hover:bg-green-700 data-open:bg-green-700 cursor-pointer">
          <EllipsisHorizontalIcon className="size-4 fill-black" />
        </MenuButton>

        <MenuItems
          transition
          className="absolute right-0 mt-8 w-48 flex flex-col gap-1 text-black rounded-xl border border-white/5 bg-slate-950 p-1 text-sm/6 transition duration-100 ease-out [--anchor-gap:--spacing(1)] focus:outline-none data-closed:scale-95 data-closed:opacity-0"
        >
          <MenuItem>
            <button
              className="bg-green-500 group flex w-full items-center gap-2 rounded-lg px-3 py-1.5 data-focus:bg-green-700 cursor-pointer"
              onClick={handleCopyTeamCode}
            >
              <ClipboardIcon className="size-4 fill-black" />
              Copy TeamCode
              <kbd className="ml-auto hidden font-sans text-xs text-white/50 group-data-focus:inline">
                ⌘C
              </kbd>
            </button>
          </MenuItem>
          <MenuItem>
            <button
              className="bg-green-500 group flex w-full items-center gap-2 rounded-lg px-3 py-1.5 data-focus:bg-green-700 cursor-pointer"
              onClick={handleCopyLink}
            >
              <LinkIcon className="size-4 fill-black" />
              Copy Link
              <kbd className="ml-auto hidden font-sans text-xs text-white/50 group-data-focus:inline">
                ⌘L
              </kbd>
            </button>
          </MenuItem>
          <MenuItem>
            <button
              className="bg-green-500 group flex w-full items-center gap-2 rounded-lg px-3 py-1.5 data-focus:bg-green-700 cursor-pointer"
              onClick={handleDirect}
            >
              <WrenchScrewdriverIcon className="size-4 fill-black" />
              Open in builder
              <kbd className="ml-auto hidden font-sans text-xs text-white/50 group-data-focus:inline">
                ⌘O
              </kbd>
            </button>
          </MenuItem>
        </MenuItems>
      </Menu>
      <Link
        href={
          setNumber === currentSet
            ? `/${locale}/tierlist/style/all`
            : setNumber + 1 === currentSet
            ? `/${locale}/tierlist-finally`
            : `/${locale}/tierlist-revival`
        }
        className="bg-green-500 w-full px-4 py-[2px] rounded-full hover:bg-green-700 data-focus:bg-green-700 cursor-pointer"
      >
        <XMarkIcon className="size-4 fill-black" />
      </Link>
    </div>
  );
}
