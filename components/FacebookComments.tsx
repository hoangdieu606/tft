//components/FacebookComments.tsx
"use client";

import { useEffect } from "react";
import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";

const FacebookComments = () => {
  const pathname = usePathname();
  useEffect(() => {
    const loadFacebookSDK = () => {
      if ((window as any).FB) {
        // Sử dụng type assertion
        (window as any).FB.XFBML.parse();
        return;
      }

      const facebookScript = document.createElement("script");
      facebookScript.async = true;
      facebookScript.defer = true;
      facebookScript.crossOrigin = "anonymous";
      facebookScript.src = `https://connect.facebook.net/en_US/sdk.js#xfbml=1&version=v22.0&appId=${process.env.NEXT_PUBLIC_FACEBOOK_APP_ID}`;
      document.body.appendChild(facebookScript);

      facebookScript.onload = () => {
        (window as any).FB.init({
          appId: process.env.NEXT_PUBLIC_FACEBOOK_APP_ID ?? "",
          xfbml: true,
          version: "v22.0",
        });
        (window as any).FB.XFBML.parse();
      };
    };

    loadFacebookSDK();

  }, [pathname]);

  const pageUrl = `${window.location.origin}${pathname}`;

  return (
    <div>
      <div id="fb-root"></div>
      <div
        className="fb-comments"
        data-href={pageUrl}
        data-numposts="10"
        data-width="100%"
        data-colorscheme="light"
      ></div>
    </div>
  );
};

export default dynamic(() => Promise.resolve(FacebookComments), { ssr: false });
