import { NavLink } from "./NavLink";
import Submenu from "./Submenu";
import clsx from "clsx";
import { cache } from "react";

const navLinks = [
  { href: "/", icon: "home", text: "Home" },
  { href: "/champions", icon: "book", text: "SET", hideOnMobile: true },
  { href: "/tierlist", icon: "fire", text: "TierList" },
  { href: "/builder", icon: "wrench", text: "Builder" },
];

// Fetch set number từ API thay vì DataFetcher
const fetchSetNumber = cache(async () => {
  try {
    const baseUrl = process.env.WEB_URL || process.env.VERCEL_URL || 'http://localhost:3000';
    const response = await fetch(`${baseUrl}/data/auto/traits.json`);
    
    if (!response.ok) {
      return 14; // Fallback
    }
    
    const data = await response.json();
    return data?.set || 14;
  } catch (error) {
    console.error("Error fetching set number:", error);
    return 14; // Fallback
  }
});

export default async function NavDynamic() {
  const setNumber = await fetchSetNumber();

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
        <Submenu setNumber={setNumber} />
      </div>
    </nav>
  );
} 