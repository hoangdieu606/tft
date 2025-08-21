import Image from "next/image";
import { getTranslations } from "next-intl/server";

interface PageProps {
  params: Promise<{ locale: string }>;
}

export const dynamicParams = false;
export function generateStaticParams() {
  return [{}]; 
}

export default async function DonatePage({ params }: PageProps) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Footer" });
  return (
    <div className="flex flex-col gap-10">
      <p>{t("donate")}</p>
      <div className="flex flex-col gap-8 md:flex-row">
        <div className="flex justify-center w-full py-8 relative border-2 border-pink-900 rounded-xl font-semibold">
          <div className="absolute text-black bg-gradient-to-r from-pink-500 to-pink-800 rounded-2xl w-20 h-7 flex justify-center items-center left-1/2 -top-4 -translate-x-1/2 ">
            MOMO
          </div>
          <Image
            priority
            src="/assets/images/general/momo-qr.jpg"
            alt="momo qr icon"
            width={459}
            height={459}
            className="w-70 h-70 rounded-xl"
          />
        </div>
        <div className="flex justify-center w-full py-8 relative border-2 border-blue-900 rounded-xl font-semibold">
          <div className="absolute text-black bg-gradient-to-r from-blue-500 to-blue-800 rounded-2xl w-20 h-7 flex justify-center items-center left-1/2 -top-4 -translate-x-1/2 ">
            ZALO
          </div>
          <Image
            src="/assets/images/general/zalo-pay-qr.jpg"
            alt="zalo pay qr icon"
            width={459}
            height={459}
            className="w-70 h-70 rounded-xl"
          />
        </div>
      </div>
    </div>
  );
}
