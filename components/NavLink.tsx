"use client";

// Link, redirect, usePathname, useRouter, getPathname from "@/i18n/navigation"
import { Link, usePathname } from "@/i18n/navigation";
import { useState } from "react";
import {
  HomeIcon,
  BookOpenIcon,
  FireIcon,
  WrenchScrewdriverIcon,
} from "@heroicons/react/24/solid";
import clsx from "clsx";

interface NavLinkProps {
  href: string;
  text: string;
  icon?: string;
  iconSize?: string;
  className?: string;
  onClick?: () => void;
  setNumber?: number;
}

const iconMap = {
  home: HomeIcon,
  book: BookOpenIcon,
  fire: FireIcon,
  wrench: WrenchScrewdriverIcon,
};

const getPrefix = (href: string) => {
  const segments = href.split("/").filter(Boolean);
  return `/${segments[0]}${segments.length === 1 ? "" : "/"}`;
};

export const NavLink = ({
  href,
  text,
  icon,
  iconSize = "h-5 w-5",
  className = "",
  onClick,
}: NavLinkProps) => {
  const [active, setActive] = useState(false);
  const pathname = usePathname();
  const prefix = getPrefix(href);
  // Active nếu pathname bắt đầu bằng prefix
  const isActive =
    href === "/"
      ? icon !== "home" && (pathname === "/" || pathname.startsWith("/tierlist/"))
      : pathname.startsWith(prefix);
  const Icon = icon ? iconMap[icon as keyof typeof iconMap] : null;

  return (
    <Link
      href={href}
      prefetch={href === "/" ? (active ? null : false) : undefined}
      onMouseEnter={() => setActive(true)}
      className={clsx(
        "flex flex-col w-full h-[50px] justify-center items-center gap-1 text-xs sm:text-sm md:text-lg md:flex-row md:gap-2 text-white",
        {
          "bg-white/10 drop-shadow-[0_0_10px_#ffffff]": isActive,
        },
        className
      )}
      aria-current={isActive ? "page" : undefined}
      onClick={onClick}
    >
      {Icon && <Icon className={iconSize} />}
      <span>{text}</span>
    </Link>
  );
};
