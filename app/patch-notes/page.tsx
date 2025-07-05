import { readFileSync } from "fs";
import { join } from "path";
import Link from "next/link";
import clsx from "clsx";
import type { Metadata } from "next";

export const metadata: Metadata = {
    title: "Danh sách các bản cập nhật TFT các mùa",
    description:
      "Tổng hợp đầy đủ các bản cập nhật TFT mới nhất qua từng mùa. Xem nhanh thay đổi, meta, cập nhật tướng, hệ, trang bị và các thông tin quan trọng cho mọi kỳ thủ Đấu Trường Chân Lý.",
};

interface PatchNoteMeta {
  patchVersion: string;
  registeredAt?: number;
  season?: string;
}

function getPatchNotesMeta(): PatchNoteMeta[] {
  const filePath = join(process.cwd(), "public", "data", "patch-notes", "patch-notes.json");
  const fileContent = readFileSync(filePath, "utf-8");
  return JSON.parse(fileContent) as PatchNoteMeta[];
}

function formatVNTime(timestamp?: number) {
  if (!timestamp) return "";
  const date = new Date(timestamp);
  return date.toLocaleString("vi-VN", { hour12: false });
}

function groupBySeason(patchNotes: PatchNoteMeta[]) {
  const groups: Record<string, PatchNoteMeta[]> = {};
  patchNotes.forEach((patch) => {
    const season = patch.season || "Khác";
    if (!groups[season]) groups[season] = [];
    groups[season].push(patch);
  });
  return groups;
}

export default function PatchNotesPage() {
  const patchNotes = getPatchNotesMeta();
  const grouped = groupBySeason(patchNotes);
  const seasonOrder = Object.keys(grouped).sort((a, b) => b.localeCompare(a));
  return (
    <div className="max-w-2xl mx-auto p-4">
      <h1 className="text-2xl md:text-3xl font-bold text-center mb-4 text-white drop-shadow">Danh sách các bản cập nhật TFT các mùa</h1>
      <div className="space-y-8">
        {seasonOrder.map((season) => (
          <div key={season}>
            <div className="text-gray-600 font-semibold text-xl uppercase p-3">
                <em className="flex w-[max-content] items-center gap-1 px-2 py-1 text-xs font-black uppercase text-white bg-purple-500 rounded-full">Mùa {season.replace("set","")}</em>
                
            </div>
            <ul className="bg-gray-900 rounded-2xl">
              {grouped[season].map((patch, idx) => (
                <li
                  key={patch.patchVersion}
                  className={clsx("p-3 border-t border-gray-800", idx===0 && "border-t-0")}
                >
                  <h2>
                    <Link
                      href={`/patch-notes/${patch.patchVersion}`}
                      className={`font-semibold text-gray-200 hover:underline text-lg ${idx === 0 && seasonOrder[0] === season ? "text-pink-500" : ""}`}
                    >
                      {idx === 0 && seasonOrder[0] === season
                        ? `Patch mới nhất ${patch.patchVersion}`
                        : `Patch ${patch.patchVersion}`}
                    </Link>
                  </h2>
                  <div className="text-xs text-gray-500">
                    Ngày cập nhật: {formatVNTime(patch.registeredAt)}
                  </div>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
} 