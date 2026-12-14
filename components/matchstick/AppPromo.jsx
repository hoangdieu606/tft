import Image from "next/image";

// Đổi cho đúng tên ứng dụng hiển thị trên CH Play
const APP_NAME = "Đố Vui Que Diêm: Toán Logic";

// Tham số referrer giúp Google Play ghi nhận lượt truy cập đến từ website của bạn
const PLAY_URL =
  "https://play.google.com/store/apps/details?id=com.hoquocdieu.matchstickapp&hl=vi" +
  "&referrer=utm_source%3Diqviet.net%26utm_medium%3Dweb%26utm_campaign%3Dpuzzle_detail";

export default function AppPromo() {
  return (
    <aside
      aria-label={`Ứng dụng ${APP_NAME}`}
      className="mt-6 overflow-hidden rounded-2xl border border-violet-100 bg-linear-to-br from-violet-50 via-white to-indigo-50 shadow-sm"
    >
      <div className="grid sm:grid-cols-5">
        {/* Ảnh: nền cùng màu với ảnh chụp để không bị lộ viền khi co giãn */}
        <div className="relative aspect-2400/1080 w-full bg-[#0a0f1e] sm:order-2 sm:col-span-3 sm:aspect-auto sm:min-h-52">
          <Image
            src="/matchstick-app/screenshot.webp"
            alt={`Ảnh chụp màn hình ứng dụng ${APP_NAME}: kéo đúng 1 que diêm để tạo thành phép tính đúng`}
            fill
            sizes="(max-width: 640px) 100vw, 460px"
            className="object-contain"
          />
        </div>

        <div className="flex flex-col justify-center p-5 sm:order-1 sm:col-span-2 sm:p-6">
          <p className="text-xs font-bold uppercase tracking-wider text-violet-600">
            Ứng dụng trên điện thoại
          </p>

          <h2 className="mt-2 text-lg font-extrabold leading-snug text-slate-900">
            {APP_NAME}
          </h2>

          <p className="mt-2 text-sm leading-6 text-slate-600">
            Một câu đố que diêm tưởng dễ như ăn kẹo nhưng có thể khiến cả những
            người tự tin vào khả năng toán học của mình phải vò đầu bứt tóc.
            Nhận ra phép tính trong hình là sai chẳng có gì khó, nhưng tìm cách
            sửa lại cho đúng mới là thử thách thực sự.
          </p>

          {/* Huy hiệu chính thức của Google Play */}
          <a
            href={PLAY_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-4 inline-block w-fit transition-opacity hover:opacity-90"
            aria-label={`Tải ${APP_NAME} trên Google Play`}
          >
            <Image
              src="/badges/google-play-vi.svg"
              alt="Tải nội dung trên Google Play"
              width={180}
              height={54}
              className="h-12 w-auto"
            />
          </a>

          <p className="mt-2 text-xs text-slate-400">Dành cho Android</p>
        </div>
      </div>
    </aside>
  );
}