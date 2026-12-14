"use client";

import { useEffect, useState } from "react";
import Image from "next/image";

const APP_NAME = "Đố Vui Que Diêm: Toán Logic";

const PLAY_URL =
  "https://play.google.com/store/apps/details?id=com.hoquocdieu.matchstickapp&hl=vi" +
  "&referrer=utm_source%3Diqviet.net%26utm_medium%3Dweb%26utm_campaign%3Dpuzzle_detail";

const WEB_URL = "https://iqviet.net/matchstick-puzzle";

const SCREENSHOTS = [
  {
    src: "/puzzles/screenshot.webp",
    alt: `Ảnh chụp màn hình ứng dụng ${APP_NAME}: phép tính 9 + 1 = 6, kéo đúng 1 que diêm`,
  },
  {
    src: "/puzzles/screenshot-2.webp",
    alt: `Ảnh chụp màn hình ứng dụng ${APP_NAME}: thử thách phép tính que diêm 2`,
  },
  {
    src: "/puzzles/screenshot-3.webp",
    alt: `Ảnh chụp màn hình ứng dụng ${APP_NAME}: thử thách phép tính que diêm 3`,
  },
  {
    src: "/puzzles/screenshot-4.webp",
    alt: `Ảnh chụp màn hình ứng dụng ${APP_NAME}: thử thách phép tính que diêm 4`,
  },
  {
    src: "/puzzles/screenshot-5.webp",
    alt: `Ảnh chụp màn hình ứng dụng ${APP_NAME}: thử thách phép tính que diêm 5`,
  },
];

export default function AppPromo() {
  const [current, setCurrent] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused || SCREENSHOTS.length <= 1) return;
    const timer = setInterval(() => {
      setCurrent((prev) => (prev + 1) % SCREENSHOTS.length);
    }, 3500);
    return () => clearInterval(timer);
  }, [paused]);

  const prevSlide = () =>
    setCurrent((prev) => (prev - 1 + SCREENSHOTS.length) % SCREENSHOTS.length);
  const nextSlide = () =>
    setCurrent((prev) => (prev + 1) % SCREENSHOTS.length);

  return (
    <aside
      aria-label={`Ứng dụng ${APP_NAME}`}
      className="my-4 overflow-hidden rounded-2xl border-2 border-green-900 shadow-sm md:my-8"
    >
      <div className="grid sm:grid-cols-5">
        {/* Khu vực trình chiếu nhiều ảnh chụp màn hình */}
        <div
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
          className="group relative aspect-2400/1080 w-full bg-[#0a0f1e] sm:order-2 sm:col-span-3 sm:aspect-auto sm:min-h-52"
        >
          {SCREENSHOTS.map((item, idx) => {
            const isActive = idx === current;
            return (
              <div
                key={item.src}
                className={`absolute inset-0 transition-opacity duration-500 ${
                  isActive ? "opacity-100" : "pointer-events-none opacity-0"
                }`}
              >
                <Image
                  src={item.src}
                  alt={item.alt}
                  fill
                  sizes="(max-width: 640px) 100vw, 460px"
                  className="object-contain"
                  priority={idx === 0}
                  loading={idx === 0 ? "eager" : "lazy"}
                />
              </div>
            );
          })}

          {SCREENSHOTS.length > 1 && (
            <>
              <button
                type="button"
                onClick={prevSlide}
                aria-label="Phép tính trước"
                className="absolute left-2 top-1/2 -translate-y-1/2 rounded-full bg-black/50 p-1.5 text-white opacity-80 transition hover:bg-black/75 sm:opacity-0 sm:group-hover:opacity-100 focus:opacity-100"
              >
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                >
                  <path d="M15 18l-6-6 6-6" />
                </svg>
              </button>

              <button
                type="button"
                onClick={nextSlide}
                aria-label="Phép tính tiếp theo"
                className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full bg-black/50 p-1.5 text-white opacity-80 transition hover:bg-black/75 sm:opacity-0 sm:group-hover:opacity-100 focus:opacity-100"
              >
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                >
                  <path d="M9 18l6-6-6-6" />
                </svg>
              </button>

              <div className="absolute bottom-2 left-1/2 flex -translate-x-1/2 gap-1.5 rounded-full bg-black/40 px-2.5 py-1 backdrop-blur-xs">
                {SCREENSHOTS.map((item, idx) => (
                  <button
                    key={item.src}
                    type="button"
                    onClick={() => setCurrent(idx)}
                    aria-label={`Xem phép tính ${idx + 1}`}
                    className={`h-1.5 rounded-full transition-all ${
                      idx === current
                        ? "w-4 bg-amber-400"
                        : "w-1.5 bg-white/40 hover:bg-white/70"
                    }`}
                  />
                ))}
              </div>
            </>
          )}
        </div>

        <div className="flex flex-col justify-center p-5 sm:order-1 sm:col-span-2 sm:p-6">
          <p className="text-xs font-bold uppercase tracking-wider text-violet-600">
            Ứng dụng trên điện thoại
          </p>

          <h2 className="mt-2 text-lg font-extrabold leading-snug">
            {APP_NAME}
          </h2>

          <p className="mt-2 text-sm leading-6">
            Một câu đố que diêm tưởng dễ như ăn kẹo nhưng có thể khiến cả những
            người tự tin vào khả năng toán học của mình phải vò đầu bứt tóc.
            Nhận ra phép tính trong hình là sai chẳng có gì khó, nhưng tìm cách
            sửa lại cho đúng mới là thử thách thực sự.
          </p>

          {/* Huy hiệu Google Play bên trái & link web góc phải */}
          <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
            <a
              href={PLAY_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-block shrink-0 transition-opacity hover:opacity-90"
              aria-label={`Tải ${APP_NAME} trên Google Play`}
            >
              <Image
                src="/puzzles/google-play-vi.svg"
                alt="Tải nội dung trên Google Play"
                width={180}
                height={54}
                className="h-12 w-auto"
              />
            </a>

            <a
              href={WEB_URL}
              className="inline-flex items-center gap-1 text-sm font-semibold text-green-900 underline decoration-green-900/40 underline-offset-4 transition hover:text-green-700 hover:decoration-green-700"
            >
              <span>Chơi trên web</span>
              <span aria-hidden="true">→</span>
            </a>
          </div>
        </div>
      </div>
    </aside>
  );
}