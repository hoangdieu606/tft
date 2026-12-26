"use client";

import { useEffect, useState } from "react";
import { getPlayer } from "@/lib/matchesClient";

function Stat({ label, value, percent, color = "bg-slate-300" }: { label: string; value: string | number; percent: number; color?: string }) {
  return (
    <div>
      <div className="flex justify-between text-sm">
        <span className="text-gray-300">{label}</span>
        <span className="font-bold">{value}</span>
      </div>
      <div className="h-1.5 rounded bg-slate-700 mt-1">
        <div className={`h-1.5 rounded ${color}`} style={{ width: `${Math.min(100, percent)}%` }} />
      </div>
    </div>
  );
}

function LpChart({ points, cutoff }: { points: [number, number][]; cutoff?: number }) {
  if (points.length < 2) return <div className="text-sm text-gray-400">Chưa đủ dữ liệu để vẽ biểu đồ.</div>;
  const values = points.map((p) => p[1]).concat(cutoff ?? []);
  const min = Math.floor(Math.min(...values) / 100) * 100;
  const max = Math.max(Math.ceil(Math.max(...values) / 100) * 100, min + 100);
  const x = (i: number) => 36 + (i / (points.length - 1)) * 278;
  const y = (lp: number) => 10 + (1 - (lp - min) / (max - min)) * 140;
  const date = (t: number) => new Date(t).toLocaleDateString("vi-VN", { day: "2-digit", month: "2-digit" });

  return (
    <svg viewBox="0 0 320 176" className="w-full" role="img" aria-label="Biểu đồ LP">
      {[min, (min + max) / 2, max].map((v) => (
        <g key={v}>
          <line x1="36" x2="314" y1={y(v)} y2={y(v)} stroke="#334155" />
          <text x="30" y={y(v) + 3} textAnchor="end" fontSize="9" fill="#94a3b8">{Math.round(v)}</text>
        </g>
      ))}
      {cutoff !== undefined && (
        <line x1="36" x2="314" y1={y(cutoff)} y2={y(cutoff)} stroke="#f87171" strokeDasharray="4 3" />
      )}
      <polyline fill="none" stroke="#38bdf8" strokeWidth="2" points={points.map((p, i) => `${x(i)},${y(p[1])}`).join(" ")} />
      {points.map((p, i) => (
        <circle key={p[0]} cx={x(i)} cy={y(p[1])} r="2.5" fill="#38bdf8">
          <title>{`${date(p[0])}: ${p[1]} LP`}</title>
        </circle>
      ))}
      <text x="36" y="170" fontSize="9" fill="#94a3b8">{date(points[0][0])}</text>
      <text x="314" y="170" textAnchor="end" fontSize="9" fill="#94a3b8">{date(points[points.length - 1][0])}</text>
    </svg>
  );
}

export default function PlayerStats({ region, puuid }: { region: string; puuid: string }) {
  const [data, setData] = useState<any>(null);

  useEffect(() => {
    let active = true;
    setData(null);
    getPlayer(region, puuid)
      .then((r) => active && setData(r))
      .catch(() => {}); // lỗi đã hiện ở khung hồ sơ
    return () => {
      active = false;
    };
  }, [region, puuid]);

  if (!data) return null;
  const rank = data.rank[0];
  const s = data.season;
  const winRate = s ? (s.wins / s.plays) * 100 : 0;
  const topRate = s ? (s.tops / s.plays) * 100 : 0;
  const cutoff = data.cutoffs.find((c: any) => c.tier === "CHALLENGER")?.leaguePoints;

  return (
    <div className="space-y-4 text-white">
      <div className="bg-slate-950 rounded-lg p-4">
        <div className="font-semibold mb-2">Đấu xếp hạng</div>
        {rank ? (
          <div className="mb-3">
            <span className="text-xl font-black text-rose-400">{rank.tier}</span>{" "}
            <span className="font-bold">{rank.leaguePoints.toLocaleString("vi-VN")} LP</span>
            {data.playerRank && <span className="text-gray-400"> · #{data.playerRank}</span>}
          </div>
        ) : (
          <div className="mb-3 text-gray-400">Chưa có bậc</div>
        )}
        {s && (
          <div className="grid grid-cols-2 gap-x-4 gap-y-3">
            <Stat label="Thắng" value={s.wins} percent={winRate} color="bg-emerald-500" />
            <Stat label="Tỉ lệ thắng" value={`${winRate.toFixed(1)}%`} percent={winRate} />
            <Stat label="Top 4" value={s.tops} percent={topRate} color="bg-sky-500" />
            <Stat label="Tỉ lệ top 4" value={`${topRate.toFixed(1)}%`} percent={topRate} />
            <Stat label="Số trận" value={s.plays} percent={100} />
            <Stat label="Hạng trung bình" value={`#${s.average}`} percent={((8 - Number(s.average)) / 7) * 100} />
          </div>
        )}
      </div>
      <div className="bg-slate-950 rounded-lg p-4">
        <div className="font-semibold mb-2">Biểu đồ LP ({data.lpHistory.length} lần gần nhất)</div>
        <LpChart points={data.lpHistory} cutoff={cutoff} />
      </div>
    </div>
  );
}
