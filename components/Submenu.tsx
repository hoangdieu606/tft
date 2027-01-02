"use client";

import { useEffect, useRef, useState } from "react";
import { Bars3Icon, XMarkIcon } from "@heroicons/react/24/outline";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";

const links = [
  ["/tierlist-items/craftables", "tierItems"],
  ["/tierlist-augments/silver", "tierAugments"],
  ["/champions/cost/1", "champions"],
  ["/traits/origin", "traits"],
  ["/items/craftables", "items"],
  ["/augments/silver", "augments"],
  ["/builder", "builder"],
  ["/leaderboard", "leaderboard"],
  ["/patch-notes", "patchNotes"],
] as const;

export default function Submenu() {
  const t = useTranslations("Nav.subMenu");
  const vi = useLocale() === "vi";
  const [open, setOpen] = useState(false);
  const menu = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!open) return;
    const outside = (event: PointerEvent) => {
      if (!menu.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", outside);
    return () => document.removeEventListener("pointerdown", outside);
  }, [open]);
  const Icon = open ? XMarkIcon : Bars3Icon;
  return (
    <div ref={menu} className="relative" onKeyDown={event => {
      if (event.key === "Escape") {
        setOpen(false);
        trigger.current?.focus();
      }
    }} onBlur={event => {
      if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
    }}>
      <button ref={trigger} aria-label="Menu" aria-expanded={open} aria-controls="submenu"
        onClick={() => setOpen(!open)} className="grid size-8 place-items-center rounded-xl border border-white/10 bg-white/5 hover:bg-white/10">
        <Icon className="size-4" />
      </button>
      <nav hidden={!open} id="submenu" aria-label={vi ? "Công cụ và dữ liệu" : "Tools and data"}
        className="absolute top-11 right-0 max-h-[75vh] w-56 overflow-auto rounded-2xl border border-white/10 bg-[#141926] p-2 shadow-2xl">
        {links.map(([href, key]) => (
          <Link key={href} href={href} onClick={() => setOpen(false)}
            className="block rounded-lg px-4 py-2 text-sm font-semibold text-slate-200 hover:bg-indigo-400/15 hover:text-indigo-200">
            {t(key)}
          </Link>
        ))}
      </nav>
    </div>
  );
}
