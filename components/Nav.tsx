import { NavLink } from "./NavLink";
import Submenu from "./Submenu";
import clsx from "clsx";
import { DataFetcher } from "@/lib/data";

const navLinks = [
  { href: "/", icon: "home", text: "Home" },
  { href: "/champions", icon: "book", text: "SET", hideOnMobile: true },
  { href: "/tierlist", icon: "fire", text: "TierList" },
  { href: "/builder", icon: "wrench", text: "Builder" },
];

export default async function Nav() {
  const data = await DataFetcher("traits");
  const setNumber = data && typeof data.set === "number" ? data.set : null;

  return (
    <nav className="fixed top-0 md:[max-width:1024px] w-full z-50">
      <div className="flex bg-gradient-to-r from-[#657FFF] to-[#906EFF]">
        {setNumber !== null && navLinks.map((link) => (
          <NavLink
            key={link.href}
            href={link.href}
            icon={link.icon}
            text={link.text === "SET" ? `SET ${setNumber}` : link.text}
            setNumber={setNumber}
            className={clsx({ "hidden md:flex": link.hideOnMobile })}
          />
        ))}
        <Submenu />
      </div>
    </nav>
  );
}
