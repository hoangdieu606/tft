import { notFound } from "next/navigation";
import { readFileSync } from "fs";
import { join } from "path";
import Link from "next/link";

interface PatchContent {
  title: string;
  descs: string[];
}

interface PatchNote {
  patchVersion: string;
  content: PatchContent[];
  registeredAt?: number;
  season?: string;
}

interface PatchNoteMeta {
  patchVersion: string;
  registeredAt?: number;
  season?: string;
}

function getPatchNotesMeta(): PatchNoteMeta[] {
  const filePath = join(
    process.cwd(),
    "public",
    "data",
    "patch-notes",
    "patch-notes.json"
  );
  const fileContent = readFileSync(filePath, "utf-8");
  return JSON.parse(fileContent) as PatchNoteMeta[];
}

function getPatchNoteContent(patchVersion: string): PatchNote | null {
  try {
    const filePath = join(
      process.cwd(),
      "public",
      "data",
      "patch-notes",
      `${patchVersion}.json`
    );
    const fileContent = readFileSync(filePath, "utf-8");
    return JSON.parse(fileContent) as PatchNote;
  } catch {
    return null;
  }
}

function formatVNTime(timestamp?: number) {
  if (!timestamp) return "";
  const date = new Date(timestamp);
  return date.toLocaleString("vi-VN", { hour12: false });
}

export async function generateStaticParams() {
  const patchNotes = getPatchNotesMeta();
  return patchNotes.map((patch) => ({ patchVersion: patch.patchVersion }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ patchVersion: string }>; // Định nghĩa params là Promise
}) {
  const { patchVersion } = await params; // Await params để truy cập patchVersion
  const patchNotes = getPatchNotesMeta();
  const patch = patchNotes.find((p) => p.patchVersion === patchVersion);
  if (!patch) return {};
  
  const patchContent = getPatchNoteContent(patchVersion);
  if (!patchContent) return {};
  
  const isLatest = patchNotes.length > 0 && patchNotes[0].patchVersion === patchVersion;
  const title = `${isLatest ? "Bản cập nhật TFT mới nhất Patch " : "Bản cập nhật TFT Patch "}${patch.patchVersion}`;
  let description = "";
  if (patchContent.content && patchContent.content.length > 0) {
    const descArr = patchContent.content[0].descs || [];
    description = descArr.join(" ").slice(0, 200);
    if (description.length < 160 && patchContent.content.length > 1) {
      description += " " + (patchContent.content[1].descs || []).join(" ").slice(0, 200 - description.length);
    }
    description = description.trim();
  }
  return {
    title,
    description,
  };
}

export default async function PatchNotePage({
  params,
}: {
  params: Promise<{ patchVersion: string }>; // Định nghĩa params là Promise
}) {
  const { patchVersion } = await params; // Await params để truy cập patchVersion
  const patchNotes = getPatchNotesMeta();
  const patch = patchNotes.find((p) => p.patchVersion === patchVersion);
  if (!patch) return notFound();
  
  const patchContent = getPatchNoteContent(patchVersion);
  if (!patchContent) return notFound();
  
  const isLatest = patchNotes.length > 0 && patchNotes[0].patchVersion === patchVersion;
  return (
    <div className="max-w-2xl mx-auto p-4">
      <h1 className="text-2xl font-bold mb-2">
        {isLatest ? "Bản cập nhật TFT mới nhất Patch " : "Bản cập nhật TFT Patch "}
        {patch.patchVersion}
      </h1>
      <div className="text-sm text-gray-500 mb-6">
        Mùa: {patch.season?.replace("set", "") || "-"} - Ngày cập nhật:{" "}
        {formatVNTime(patch.registeredAt)}
      </div>
      {patchContent.content.map((section, idx) => (
        <div key={idx} className="mb-6">
          <h2 className="text-xl font-semibold mb-2">{section.title}</h2>
          <ul className="list-disc list-inside space-y-1">
            {section.descs.map((desc, i) => (
              <li key={i}>{desc}</li>
            ))}
          </ul>
        </div>
      ))}
      <div className="mt-6">
        <Link
          href="/patch-notes"
          className="text-indigo-700 font-semibold shadow hover:underline"
        >
          ← Quay lại danh sách bản cập nhật
        </Link>
      </div>
    </div>
  );
}