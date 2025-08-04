"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

type AdBannerProps = {
  className?: string;
  style?: React.CSSProperties;
  adSlot: string;
  adFormat?: string; // Mặc định là 'auto'
  adResponsive?: boolean; // Mặc định là true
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
  }, [pathname]); // Chạy lại hiệu ứng mỗi khi URL thay đổi

  return (
    <div className={className} key={pathname}>
      <ins
        className="adsbygoogle"
        style={style}
        data-ad-client="ca-pub-5781463553069081" // Thay bằng Publisher ID của bạn
        data-ad-slot={adSlot}
        data-ad-format={adFormat}
        data-ad-full-width-responsive={adResponsive.toString()}
      ></ins>
    </div>
  );
}