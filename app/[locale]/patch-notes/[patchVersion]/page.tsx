import { alternates } from "@/lib/seo";
import { notFound } from "next/navigation";
import { Link } from "@/i18n/navigation";
import { getPatchNotes, getPatchNotesContent } from "@/lib/getData";
import { getTranslations } from "next-intl/server";
import { formatTime } from "@/lib/tools";

interface PatchContent {
  title: string;
  descs: string[];
}

interface PatchNoteMeta {
  patchVersion: string;
  registeredAt?: number;
  season?: string;
}

interface PageProps {
  params: Promise<{ locale: string; patchVersion: string }>;
}

export async function generateStaticParams({ params }: PageProps) {
  const { locale } = await params;
  try {
    const patchNotes = await getPatchNotes(locale);
    if (!patchNotes || patchNotes.length === 0) {
      console.error("Failed to fetch guides data for generateStaticParams");
      return [];
    }
    return patchNotes.map((patch: PatchNoteMeta) => ({
      patchVersion: patch.patchVersion,
    }));
  } catch (error) {
    console.error("Error in generateStaticParams:", error);
    return [];
  }
}

export async function generateMetadata({ params }: PageProps) {
  const { patchVersion, locale } = await params;
  const patchNotes = await getPatchNotes(locale);
  const sortedPatchNotes = patchNotes.sort(
    (a: PatchNoteMeta, b: PatchNoteMeta) =>
      (b.registeredAt || 0) - (a.registeredAt || 0)
  );
  const patch = sortedPatchNotes.find(
    (p: PatchNoteMeta) => p.patchVersion === patchVersion
  );
  if (!patch) return {};

  const patchContent = await getPatchNotesContent(locale, patchVersion);
  if (!patchContent) return {};

  const t = await getTranslations({ locale, namespace: "patchNotes" });

  const isLatest =
    sortedPatchNotes.length > 0 &&
    sortedPatchNotes[0].patchVersion === patchVersion;
  const title = isLatest
    ? t("patchVersion.titleLatest", { patch: patch.patchVersion })
    : t("patchVersion.title", { patch: patch.patchVersion });
  let description = t("patchVersion.description");
  if (patchContent.content && patchContent.content.length > 0) {
    const descArr = patchContent.content[0].descs || [];
    description = descArr.join(" ").slice(0, 200);
    if (description.length < 160 && patchContent.content.length > 1) {
      description +=
        " " +
        (patchContent.content[1].descs || [])
          .join(" ")
          .slice(0, 200 - description.length);
    }
    description = description.trim();
  }
  return {
    alternates: alternates(locale, `/patch-notes/${patchVersion}`),
    title,
    description,
  };
}

export default async function PatchNotePage({
  params,
}: {
  params: Promise<{ patchVersion: string; locale: string }>;
}) {
  const { patchVersion, locale } = await params;
  const patchNotes = await getPatchNotes(locale);
  const sortedPatchNotes = patchNotes.sort(
    (a: PatchNoteMeta, b: PatchNoteMeta) =>
      (b.registeredAt || 0) - (a.registeredAt || 0)
  );
  const patch = sortedPatchNotes.find(
    (p: PatchNoteMeta) => p.patchVersion === patchVersion
  );
  if (!patch) return notFound();

  const patchContent = await getPatchNotesContent(locale, patchVersion);
  if (!patchContent) return notFound();

  const t = await getTranslations("patchNotes");

  const isLatest =
    sortedPatchNotes.length > 0 &&
    sortedPatchNotes[0].patchVersion === patchVersion;
  return (
    <div className="max-w-2xl mx-auto p-4">
      <h1 className="text-2xl font-bold mb-2">
        {isLatest
          ? t("patchVersion.titleLatest", { patch: patch.patchVersion })
          : t("patchVersion.title", { patch: patch.patchVersion })}
      </h1>
      <div className="text-sm text-gray-500 mb-6">
        {t("set")}: {patch.season?.replace("set", "") || "-"} -{" "}
        {t("updateDate")}: {formatTime(patch.registeredAt, locale)}
      </div>
      {patchContent.content.map((section: PatchContent, idx: number) => (
        <div key={idx} className="mb-6">
          <h2 className="text-xl font-semibold mb-2">{section.title}</h2>
          <ul className="list-disc list-inside space-y-1">
            {section.descs.map((desc: string, i: number) => (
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
          {t("patchVersion.back")}
        </Link>
      </div>
    </div>
  );
}
