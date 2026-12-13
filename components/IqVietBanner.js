export default function IqVietBanner() {
  return (
    <div className="mt-16 flex items-center justify-between px-2 lg:px-0 py-2">
      {/* Link Câu đố Que Diêm */}
      <a
        href="https://iqviet.net/matchstick-puzzle"
        target="_blank"
        className="rounded-lg bg-gradient-to-r from-violet-500 to-indigo-500 px-3 py-2 text-xs sm:text-sm font-semibold text-white shadow-sm transition hover:brightness-110"
      >
        🔥 Câu đố Que Diêm
      </a>

      {/* Link Donate */}
      <a
        href="https://iqviet.net/topup"
        target="_blank"
        className="rounded-lg bg-gradient-to-r from-violet-500 to-indigo-500 px-3 py-2 text-xs sm:text-sm font-semibold text-white shadow-sm transition hover:brightness-110"
      >
        💛 Donate
      </a>
    </div>
  );
}