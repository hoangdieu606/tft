import Image from "next/image";
import { getTranslations } from "next-intl/server";

interface PageProps {
  params: Promise<{ locale: string }>;
}

 export const runtime = 'edge';

export default async function DonatePage({ params }: PageProps) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Footer" });
  return (
    <div className="flex flex-col gap-10">
      <p>{t("donate")}</p>
      <div className="flex flex-col gap-8 md:flex-row">
        <div className="flex justify-center w-full py-8 relative border-2 border-pink-900 rounded-xl font-semibold">
    
          <Image
            priority
            src="/assets/images/general/momo-qr.jpg"
            alt="momo qr icon"
            width={459}
            height={459}
            className="w-70 h-70 rounded-xl"
          />
        </div>
       
      </div>
    </div>
  );
}
