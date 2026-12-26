"use client";

import { useState } from "react";

// Phần đầu trang người chơi: trái là hồ sơ + 6 ô lục giác, phải là biểu đồ LP + 20 trận gần nhất
const TIER_COLOR: Record<string, string> = {
  CHALLENGER: "#fb7185", GRANDMASTER: "#fb923c", MASTER: "#c084fc", DIAMOND: "#60a5fa",
  EMERALD: "#34d399", PLATINUM: "#5eead4", GOLD: "#facc15", SILVER: "#cbd5e1", BRONZE: "#d6a37c",
};
const PLACE_COLOR = ["#facc15", "#f472b6", "#38bdf8", "#4ade80"]; // hạng 1-4
const HEX = "polygon(50% 0, 100% 25%, 100% 75%, 50% 100%, 0 75%, 0 25%)";
const number = (v: number) => v.toLocaleString("vi-VN");

export interface ProfileViewProps {
  name: string;
  tagLine: string;
  avatar: string;
  tier?: string;
  division?: string;
  lp?: number;
  playerRank: number | null;
  season: { plays: number; wins: number; tops: number; average: string | null } | null;
  lpHistory: [number, number][];
  cutoff?: number;
  placements: number[] | null; // null = đang tải
  modeLabel: string;
}

function HexStat({ value, label, color }: { value: string; label: string; color: string }) {
  return (
    <div className="w-[88px] h-[100px] p-[2px]" style={{ clipPath: HEX, background: `linear-gradient(160deg, ${color}, #1e293b 70%)` }}>
      <div className="w-full h-full flex flex-col items-center justify-center bg-[#0f1b29]" style={{ clipPath: HEX }}>
        <span className="text-lg font-black leading-tight tabular-nums">{value}</span>
        <span className="text-[11px] text-slate-400">{label}</span>
      </div>
    </div>
  );
}

function LpChart({ points, cutoff }: { points: [number, number][]; cutoff?: number }) {
  const [active, setActive] = useState<number | null>(null);
  if (points.length < 2) return <p className="text-sm text-slate-400 py-10 text-center">Chưa đủ trận để vẽ biểu đồ.</p>;

  const values = points.map((p) => p[1]);
  const low = Math.min(...values);
  const high = Math.max(...values);
  const pad = Math.max(30, (high - low) * 0.15);
  const min = Math.max(0, low - pad);
  const max = high + pad;
  const last = points.length - 1;
  const x = (i: number) => 44 + (i / last) * 540;
  const y = (lp: number) => 12 + (1 - (lp - min) / (max - min)) * 150;
  const line = points.map((p, i) => `${x(i)},${y(p[1])}`).join(" ");
  const format = (t: number, options: Intl.DateTimeFormatOptions) =>
    new Date(t).toLocaleString("vi-VN", { ...options, timeZone: "Asia/Ho_Chi_Minh" });
  const day = (t: number) => format(t, { day: "2-digit", month: "2-digit" });

  // Rê hoặc chạm vào bất kỳ đâu đều bắt điểm gần nhất theo chiều ngang
  const pick = (event: React.PointerEvent<SVGSVGElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    const position = ((event.clientX - box.left) / box.width) * 600;
    setActive(Math.max(0, Math.min(last, Math.round(((position - 44) / 540) * last))));
  };
  const onKey = (event: React.KeyboardEvent) => {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    const step = event.key === "ArrowLeft" ? -1 : 1;
    setActive((i) => Math.max(0, Math.min(last, (i ?? last) + step)));
  };

  const point = active === null ? null : points[active];
  const change = active ? points[active][1] - points[active - 1][1] : 0;

  return (
    <div className="relative">
      <svg viewBox="0 0 600 190" className="w-full cursor-crosshair touch-pan-y rounded-lg focus-visible:outline-2 focus-visible:outline-teal-400"
        role="img" aria-label="Biểu đồ LP, dùng phím mũi tên để xem từng trận" tabIndex={0}
        onPointerMove={pick} onPointerDown={pick} onKeyDown={onKey} onBlur={() => setActive(null)}
        onPointerLeave={(e) => e.pointerType === "mouse" && setActive(null)}>
        <defs>
          <linearGradient id="lp-line" x1="44" y1="0" x2="584" y2="0" gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor="#0AC8B9" />
            <stop offset="0.45" stopColor="#38BDF8" />
            <stop offset="0.7" stopColor="#C084FC" />
            <stop offset="1" stopColor="#F43F5E" />
          </linearGradient>
          <linearGradient id="lp-fill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#0AC8B9" stopOpacity="0.28" />
            <stop offset="0.5" stopColor="#C084FC" stopOpacity="0.12" />
            <stop offset="1" stopColor="#090A12" stopOpacity="0" />
          </linearGradient>
        </defs>
        {[low, Math.round((low + high) / 2), high].map((v, i) => (
          <g key={i}>
            <line x1="44" x2="584" y1={y(v)} y2={y(v)} stroke="#ffffff0d" />
            <text x="36" y={y(v) + 4} textAnchor="end" fontSize="11" fill="#64748B">{v}</text>
          </g>
        ))}
        {cutoff !== undefined && cutoff > min && cutoff < max && (
          <line x1="44" x2="584" y1={y(cutoff)} y2={y(cutoff)} stroke="#f87171" strokeDasharray="5 4" />
        )}
        <polygon points={`44,162 ${line} 584,162`} fill="url(#lp-fill)" />
        <polyline points={line} fill="none" stroke="url(#lp-line)" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" />
        {points.map((p, i) => (
          <circle key={p[0]} cx={x(i)} cy={y(p[1])} r="4" fill="#090A12" stroke="#0AC8B9" strokeWidth="2" />
        ))}
        {point && (
          <g pointerEvents="none">
            <line x1={x(active!)} x2={x(active!)} y1="8" y2="162" stroke="#0AC8B9" strokeOpacity="0.45" strokeDasharray="3 3" />
            <circle cx={x(active!)} cy={y(point[1])} r="12" fill="#E84057" fillOpacity="0.2" />
            <circle cx={x(active!)} cy={y(point[1])} r="7" fill="#F0E6D2" stroke="#E84057" strokeWidth="2.5" />
          </g>
        )}
        <text x="44" y="184" fontSize="11" fill="#64748B">{day(points[0][0])}</text>
        <text x="584" y="184" textAnchor="end" fontSize="11" fill="#64748B">{day(points[last][0])}</text>
      </svg>
      {point && (
        <div aria-live="polite" className="pointer-events-none absolute z-10 whitespace-nowrap rounded-lg border border-teal-400 bg-[#101425]/95 px-3 py-2 text-xs shadow-xl"
          style={{
            left: `${(x(active!) / 600) * 100}%`,
            top: `${(y(point[1]) / 190) * 100}%`,
            // Lật sang trái hoặc xuống dưới để không tràn khỏi khung
            transform: `translate(${x(active!) > 314 ? "calc(-100% - 14px)" : "14px"}, ${y(point[1]) < 70 ? "0" : "-100%"})`,
          }}>
          <div className="font-bold text-teal-400">
            {format(point[0], { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" })}
          </div>
          <div className="text-base font-black">
            {number(point[1])} LP
            {active! > 0 && (
              <span className={`ml-2 text-xs ${change >= 0 ? "text-emerald-400" : "text-rose-400"}`}>
                {change >= 0 ? "▲" : "▼"} {Math.abs(change)}
              </span>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default function ProfileView(p: ProfileViewProps) {
  const color = TIER_COLOR[p.tier ?? ""] ?? "#94a3b8";
  const apex = ["CHALLENGER", "GRANDMASTER", "MASTER"].includes(p.tier ?? "");
  const s = p.season;
  const percent = (n: number) => (s?.plays ? `${((n / s.plays) * 100).toFixed(1)}%` : "0%");
  const points = p.lpHistory.slice(-20);
  const change = points.length > 1 ? points[points.length - 1][1] - points[0][1] : 0;
  const places = p.placements ?? [];
  const average = places.length ? (places.reduce((a, b) => a + b, 0) / places.length).toFixed(2) : "–";

  return (
    <section className="grid gap-4 lg:grid-cols-[340px_minmax(0,1fr)] text-white">
      <div className="rounded-2xl bg-slate-950/70 px-2 py-5 flex flex-col items-center"
        style={{ backgroundImage: `radial-gradient(120% 60% at 50% 0%, ${color}22, transparent 70%)` }}>
        <div className="relative w-48 h-48">
          {p.tier && (
            <video key={p.tier} className="absolute inset-0 w-full h-full object-contain motion-reduce:hidden" loop autoPlay muted playsInline aria-hidden>
              <source src={`/assets/videos/emblem-wings-magic-${p.tier.toLowerCase()}.webm`} type="video/webm" />
            </video>
          )}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={p.avatar} alt="" className="absolute left-1/2 -translate-x-1/2 bottom-[10%] w-[42%] aspect-square rounded-full object-cover" />
        </div>
        <h2 className="text-2xl font-black text-center break-all">
          {p.name} <span className="text-sm font-normal text-slate-500">#{p.tagLine}</span>
        </h2>
        <p className="mt-1 flex items-center gap-2 font-bold">
          {p.tier ? (
            <>
              <span style={{ color }}>{p.tier}{!apex && ` ${p.division}`}</span>
              <span>{number(p.lp ?? 0)} LP</span>
              {p.playerRank && (
                <>
                  <span className="text-slate-600" aria-hidden>|</span>
                  <span className="text-slate-300">#{p.playerRank}</span>
                </>
              )}
            </>
          ) : (
            <span className="text-slate-400">Chưa có bậc</span>
          )}
        </p>
        {s && (
          <div className="mt-5">
            <div className="flex gap-1 -translate-x-[23px]">
              <HexStat color={color} label="Số trận" value={number(s.plays)} />
              <HexStat color={color} label="Thắng" value={number(s.wins)} />
              <HexStat color={color} label="Top 4" value={number(s.tops)} />
            </div>
            <div className="flex gap-1 -mt-[21px] translate-x-[23px]">
              <HexStat color={color} label="Tỉ lệ thắng" value={percent(s.wins)} />
              <HexStat color={color} label="Tỉ lệ top 4" value={percent(s.tops)} />
              <HexStat color={color} label="Hạng TB" value={s.average ? `#${s.average}` : "–"} />
            </div>
          </div>
        )}
      </div>

      <div className="min-w-0 flex flex-col gap-4">
        <div className="rounded-2xl bg-slate-950/70 p-4">
          <div className="flex justify-between items-baseline gap-2 mb-2">
            <h3 className="font-bold">LP 20 trận gần nhất</h3>
            {points.length > 1 && (
              <span className={change >= 0 ? "text-emerald-400 font-bold" : "text-rose-400 font-bold"}>
                {change >= 0 ? "+" : ""}{change} LP
              </span>
            )}
          </div>
          <LpChart points={points} cutoff={p.cutoff} />
        </div>

        <div className="rounded-2xl bg-slate-950/70 p-4">
          <div className="flex flex-wrap justify-between gap-2 mb-3">
            <h3 className="font-bold">{places.length || 20} trận gần nhất ({p.modeLabel})</h3>
            {places.length > 0 && (
              <p className="text-sm text-slate-400">
                Hạng TB <b className="text-white">{average}</b>
                <span className="ml-3">Top 4 <b className="text-white">{places.filter((n) => n <= 4).length}</b></span>
                <span className="ml-3">Thắng <b className="text-white">{places.filter((n) => n === 1).length}</b></span>
              </p>
            )}
          </div>
          {p.placements === null ? (
            <div className="h-10 rounded bg-slate-800 animate-pulse" />
          ) : places.length === 0 ? (
            <p className="text-sm text-slate-400">Chưa có trận nào ở chế độ này.</p>
          ) : (
            <ol className="grid grid-cols-[repeat(10,minmax(0,1fr))] gap-1 max-w-[520px]" aria-label="Thứ hạng từng trận, mới nhất trước">
              {places.map((n, i) => (
                <li key={i} className="aspect-[0.88] flex items-center justify-center font-black"
                  style={{ clipPath: HEX, background: n <= 4 ? PLACE_COLOR[n - 1] : "#334155", color: n <= 4 ? "#0b141e" : "#cbd5e1" }}>
                  {n}
                </li>
              ))}
            </ol>
          )}
        </div>
      </div>
    </section>
  );
}
