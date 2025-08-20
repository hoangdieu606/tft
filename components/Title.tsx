import { useTranslations } from "next-intl";

interface TitleProps {
  page: string;
  set: string | number;
  patch: string;
  type: string | number;
}

function highlightPatch(text: string, patch: string) {
  const regex = new RegExp(`(PATCH|Patch) ${patch}`);
  const match = text.match(regex);
  if (!match) return text;
  const [fullMatch] = match;
  const parts = text.split(regex);
  const before = parts[0];
  return [
    before,
    <span key="patch" className="text-green-500 font-black">
      {fullMatch}
    </span>,
  ];
}

export default function Title({ page, set, patch, type }: TitleProps) {
  const t = useTranslations(page);
  const typeTrans = t(`type.${type}`);
  const title = t("title", { type: typeTrans, set, patch: `Patch ${patch}` });
  const description = t("description", { type: typeTrans, set, patch });

  return (
    <div className="flex flex-col gap-2.5 mb-6">
      <h1 className="text-lg text-gray-300 capitalize">
        {highlightPatch(title, patch)}
      </h1>
      <p className="text-sm text-gray-300">{description}</p>
    </div>
  );
}
