import type { Metadata } from "next";
import { Nunito_Sans, Nunito } from "next/font/google";
import NavDynamic from "@/components/NavDynamic";
import "./globals.css";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { GoogleAnalytics } from "@next/third-parties/google";
import GoogleAdsense from "@/components/GoogleAdsense";
import AdBanner from "@/components/AdBanner";
import Footer from "@/components/Footer";
import {setRequestLocale} from 'next-intl/server';
// import AdsenseRefresher from "@/lib/AdsenseRefresher";

import { NextIntlClientProvider, hasLocale } from "next-intl";
import { notFound } from "next/navigation";
import { routing } from "@/i18n/routing";

const nunitoSans = Nunito_Sans({
  subsets: ["latin"],
  weight: ["400", "700"],
  variable: "--font-nunito-sans",
});
const nunito = Nunito({
  subsets: ["latin"],
  weight: ["400", "700"],
  variable: "--font-nunito",
});

export const runtime = 'edge';

export const metadata: Metadata = {
  title: "Hướng dẫn DTCL | TFT Guide",
  description:
    "Hướng dẫn xây dựng đội hình, mẹo chơi và thông tin chi tiết về Tướng, Tộc Hệ, Nâng Cấp và Trang Bị trong TFT.",
};

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export default async function RootLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }
  // Enable static rendering
  setRequestLocale(locale);
  
  return (
    <html
      lang={locale}
      className={`${nunitoSans.variable} ${nunito.variable} antialiased`}
    >
      <body className="flex flex-col justify-between text-base max-w-screen-lg m-auto min-h-screen">
        <NextIntlClientProvider>
          <NavDynamic />
          {/*  <div className="mt-15">
          <AdBanner adSlot="5199365442" />
        </div> */}

          <main className="mt-15 p-2 md:p-4 lg:px-0 grow">{children}</main>
          <div className="mt-5">
            <AdBanner adSlot="5199365442" />
          </div>
          <Footer />
          <ToastContainer
            position="bottom-left"
            autoClose={2000}
            theme="dark"
          />
        </NextIntlClientProvider>
      </body>
      <GoogleAdsense pId={`${process.env.GOOGLE_ADS}`} />
      {/* <AdsenseRefresher /> */}
      <GoogleAnalytics gaId="G-FE7ZMBTWRP" />
    </html>
  );
}
