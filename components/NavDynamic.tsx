import { NavLink } from "./NavLink";
import Submenu from "./Submenu";
import clsx from "clsx";
import { getLocale } from "next-intl/server";
import { getTraits } from "@/lib/getData";
import LocaleSwitcher from "./Menu/LocaleSwitcher";
import IqVietBanner from "./IqVietBanner";



export default async function NavDynamic() {
  const locale = await getLocale();
  const dataTraits = await getTraits(locale);
  const setNumber = dataTraits.set || 15;

  const navLinks = [
  { href: "/", icon: "home", text: "Home" },
  { href: "/champions/cost/1", icon: "book", text: "SET", hideOnMobile: true },
  { href: "/tierlist/style/all", icon: "fire", text: "TierList" },
];

  return (
    <>
    <nav className="fixed top-0 md:[max-width:1024px] w-full z-50">
      <div className="flex bg-gradient-to-r from-[#657FFF] to-[#906EFF]">
        {setNumber !== null &&
          navLinks.map((link) => (
            <NavLink
              key={link.href}
              href={link.href}
              icon={link.icon}
              text={link.text === "SET" ? `SET ${setNumber}` : link.text}
              setNumber={setNumber}
              className={clsx({ "hidden md:flex": link.hideOnMobile })}
            />
          ))}
        <LocaleSwitcher />
        <Submenu />
      </div>
    </nav>
    <IqVietBanner />
    </>
  );
}
