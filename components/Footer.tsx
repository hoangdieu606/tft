import Link from "next/link";
import Image from "next/image";
import { getLocale } from "next-intl/server";

export default async function Footer() {
  const locale = await getLocale()
  return (
    <footer className="mt-5 p-4 text-sm text-gray-400 text-justify shrink-0 flex flex-col gap-3">
      <p>
        TFTguide.org was created under Riot Games &quot;Legal Jibber Jabber&quot; policy
        using assets owned by Riot Games. Riot Games does not endorse or sponsor
        this project.
      </p>
      <div className="flex gap-4">
        <Link
          prefetch={false}
          className="hover:underline hover:text-blue-500"
          href={`/${locale}/about/privacy`}
        >
          Privacy Policy
        </Link>
        <Link
          prefetch={false}
          href="https://www.tiktok.com/@tftguideorg"
          target="_blank"
          className="flex gap-2 hover:underline hover:text-blue-500"
          title="TFTguide on TikTok"
        >
          <span>Tiktok:</span>
          <Image
            src="/assets/images/general/tiktok.svg"
            alt="tiktok logo"
            width={24}
            height={24}
            className="w-5 h-5"
          />
        </Link>
        <Link
          prefetch={false}
          className="hover:underline hover:text-blue-500"
          href={`/${locale}/donate`}
          title="Donate"
        >
          Donate
        </Link>
      </div>
    </footer>
  );
}
