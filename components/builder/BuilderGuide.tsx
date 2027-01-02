import { useTranslations } from "next-intl";

export default function BuilderGuide({ set, patch }: { set: number; patch: string }) {
  const t = useTranslations("builder");
  return (
    <div className="text-xs flex flex-col min-h-14 p-2 border-2 border-green-900 rounded-sm justify-center lg:gap-4 min-w-[182px]">
      <h1>{t("title", { set, patch: `Patch ${patch}` })}</h1>
      <p>{t("description", { set, patch })}</p>
    </div>
  );
}
