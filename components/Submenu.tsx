"use client";

import { useState } from "react";
import { Bars3Icon } from "@heroicons/react/24/solid";
import { NavLink } from "./NavLink";
import { useTranslations } from "next-intl";

const Submenu = ({locale}:any) => {
  const t = useTranslations("Nav.subMenu");
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const submenuLinks = [
    {
      group: "Tierlist",
      items: [
        { href: `/${locale}/tierlist/style/all`, text: t("tierComp") },
        { href: `/${locale}/tierlist-augments/silver`, text: t("tierAugments") },
        { href: `/${locale}/tierlist-items/craftables`, text: t("tierItems") },
      ],
    },
    {
      group: "Champions",
      items: [
        { href: `/${locale}/champions/cost/1`, text: t("champions") },
        { href: `/${locale}/traits/origin`, text: t("traits") },
        { href: `/${locale}/items/craftables`, text: t("items") },
        { href: `/${locale}/augments/silver`, text: t("augments") },
      ],
    },
    {
      group: "Khác",
      items: [
        { href: `/${locale}/builder`, icon: "wrench", text: t("builder") },
        { href: `/${locale}/leaderboard`, text: t("leaderboard") },
        { href: `/${locale}/patch-notes`, text: t("patchNotes") },
      ],
    },
  ];
  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen);
  };

  const handleSubmenuClick = () => {
    setIsMenuOpen(false);
  };

  return (
    <>
      <button
        className="flex flex-col w-full h-[50px] gap-1 justify-center items-center text-white text-xs sm:text-sm md:text-lg md:flex-row md:gap-2 cursor-pointer hover:text-blue-300"
        onClick={toggleMenu}
        aria-expanded={isMenuOpen}
        aria-controls="submenu"
      >
        <Bars3Icon className="h-5 w-5" />
        <span>Menu</span>
      </button>
      <div
        className={`absolute w-full left-0 top-[50px] bg-gradient-to-r from-blue-500 to-purple-500 transition-all duration-500 ease-in-out ${
          isMenuOpen
            ? "max-h-[1000px] opacity-100"
            : "max-h-0 opacity-0 overflow-hidden"
        }`}
        id="submenu"
        onClick={handleSubmenuClick}
      >
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4 py-2 px-3">
          {submenuLinks.map((group) => (
            <div key={group.group} className="space-y-2">
              {group.items.map((item, index) => (
                <NavLink key={index} href={item.href} text={item.text} />
              ))}
            </div>
          ))}
        </div>
      </div>
    </>
  );
};

export default Submenu;
