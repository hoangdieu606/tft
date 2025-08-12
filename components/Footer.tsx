import Link from "next/link";
import Image from "next/image";

export default function Footer() {
  return (
    <footer className="mt-5 p-4 text-sm text-gray-400 text-justify shrink-0 flex flex-col gap-3">
      <p>
        TFTguide không được Riot Games xác nhận và không phản ánh quan điểm hay
        ý kiến của Riot Games hoặc bất kỳ cá nhân/tổ chức nào tham gia vào việc
        phát triển, sản xuất hoặc quản lý League of Legends. League of Legends
        và Riot Games là thương hiệu hoặc nhãn hiệu đã đăng ký của © Riot Games,
        Inc.
      </p>
      <div className="flex gap-4">
        <Link
          prefetch={false}
          className="hover:underline hover:text-blue-500"
          href="/about/privacy"
          title="Chính sách bảo mật"
        >
          Privacy Policy
        </Link>
        <Link
          prefetch={false}
          href="https://www.tiktok.com/@hocvientft"
          target="_blank"
          className="flex gap-2 hover:underline hover:text-blue-500"
          title="Kết nối với TFTguide trên TikTok"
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
          href="/donate"
          title="Donate"
        >
          Donate
        </Link>
      </div>
    </footer>
  );
}
