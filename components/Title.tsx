import { getMetadataContent } from "@/lib/metadataContent";
import { DataPageKeys } from "@/lib/dataFilter";

interface TitleProps {
  page: DataPageKeys;
  set: string | number;
  patch: string;
}

function highlightPatch(text: string, patch: string) {
  // Regex: (PATCH|Patch) {patch}
  const regex = new RegExp(`(PATCH|Patch) ${patch}`);
  const match = text.match(regex);
  if (!match) return text;
  const [fullMatch] = match;
  const parts = text.split(regex);
  // css animate: drop-shadow-[0_0_6px_rgba(34,211,238,0.7)] animate-pulse
  const before = parts[0];
  return [
    before,
    <span
      key="patch"
      className="text-green-500 font-black"
    >
      {fullMatch}
    </span>,
  ];
}

export default function Title({ page, set, patch }: TitleProps) {
  const { title, desc } = getMetadataContent(page, set, patch);

  return (
    <div className="flex flex-col gap-2.5 mb-6">
      <h1 className="text-lg text-gray-300 capitalize">
        {highlightPatch(title, patch)}
      </h1>
      <p className="text-sm text-gray-300">{desc}</p>
    </div>
  );
}
