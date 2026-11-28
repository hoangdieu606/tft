export default function IqVietBanner() {
  return (
    <div className="mt-16 flex items-center justify-between py-2">
      {/* Link Thử thách IQ */}
      <a
        href="https://iqviet.net/thu-thach-iq"
        target="_blank"
        className="rounded-lg bg-gradient-to-r from-violet-500 to-indigo-500 px-3 py-2 text-xs sm:text-sm font-semibold text-white shadow-sm transition hover:brightness-110"
      >
        🔥 Thử thách IQ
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