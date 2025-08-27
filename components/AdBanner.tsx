"use client";

import { useEffect } from "react";
import { usePathname } from "@/i18n/navigation";

type AdBannerProps = {
  className?: string;
  style?: React.CSSProperties;
  adSlot: string;
  adFormat?: string;
  adResponsive?: boolean; 
};

export default function AdBanner({
  className = "",
  style = { display: "block" },
  adSlot,
  adFormat = "auto",
  adResponsive = true,
}: AdBannerProps) {
  const pathname = usePathname();

  useEffect(() => {
    try {
      // Thử đẩy quảng cáo
      ((window as any).adsbygoogle = (window as any).adsbygoogle || []).push({});
    } catch (err) {
      console.error("Error pushing AdSense ad:", err);
    }
  }, [pathname]); 

  return (
    <div className={className} key={pathname}>
      <ins
        className="adsbygoogle"
        style={style}
        data-ad-client="ca-pub-5781463553069081"
        data-ad-slot={adSlot}
        data-ad-format={adFormat}
        data-ad-full-width-responsive={adResponsive.toString()}
      ></ins>
    </div>
  );
}