// components/AdsenseRefresher.tsx

"use client"; // Bắt buộc phải có để sử dụng hooks phía client trong App Router

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';

// Khai báo adsbygoogle trên window để TypeScript không báo lỗi
declare global {
  interface Window {
    adsbygoogle?: { [key: string]: unknown }[];
  }
}

const AdsenseRefresher = () => {
  const pathname = usePathname(); // Hook để lấy đường dẫn URL hiện tại

  useEffect(() => {
    // Chạy lại hiệu ứng này mỗi khi `pathname` thay đổi
    try {
      if (typeof window !== "undefined" && window.adsbygoogle) {
        console.log("🚀 AdSense: Refreshing ads for path:", pathname);
        // Đẩy một object rỗng vào mảng adsbygoogle để kích hoạt làm mới
        window.adsbygoogle.push({});
      }
    } catch (err) {
      console.error("Adsense refresh error:", err);
    }
  }, [pathname]); // Mảng phụ thuộc, chỉ chạy lại khi pathname thay đổi

  return null; // Component này không render ra bất cứ thứ gì trên giao diện
};

export default AdsenseRefresher;