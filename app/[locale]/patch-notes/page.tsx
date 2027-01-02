import { alternates } from "@/lib/seo";
import { Link } from "@/i18n/navigation";
import clsx from "clsx";
import { getPatchNotes } from "@/lib/getData";
import { getTranslations } from "next-intl/server";
import { formatTime } from "@/lib/tools";

 export const runtime = 'edge';

interface PageProps {
  params: Promise<{ locale: string }>;
}

// SEO meta
export async function generateMetadata({ params }: PageProps) {
  const { locale } = await params;
  try {
    const t = await getTranslations({locale, namespace: "patchNotes"});
    return {
      alternates: alternates(locale, `/patch-notes`),
      title: t("title"),
      description: t("description"),
    };
  } catch (error) {
    console.error(
      "Failed to get translations, returning default metadata.",
      error
    );
    return {
      title: "Danh sách các bản cập nhật TFT các mùa",
      description: "Các bản cập nhật TFT mới nhất qua từng mùa.",
    };
  }
}

interface PatchNoteMeta {
  patchVersion: string;
  registeredAt?: number;
  season?: string;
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

export default async function PatchNotesPage({ params }: PageProps) {
  const { locale } = await params;
  const patchNotes = await getPatchNotes(locale);
  const grouped = groupBySeason(patchNotes);
  const seasonOrder = Object.keys(grouped).sort((a, b) => b.localeCompare(a));
  const t = await getTranslations({locale, namespace: "patchNotes"});

  return (
    <div className="max-w-2xl mx-auto p-4">
      <h1 className="text-2xl md:text-3xl font-bold text-center mb-4 text-white drop-shadow">
        {t("title")}
      </h1>
      <div className="space-y-8">
        {seasonOrder.map((season) => (
          <div key={season}>
            <div className="text-gray-600 font-semibold text-xl uppercase p-3">
              <em className="flex w-[max-content] items-center gap-1 px-2 py-1 text-xs font-black uppercase text-white bg-purple-500 rounded-full">
                {t("set")} {season.replace("set", "")}
              </em>
            </div>
            <ul className="bg-gray-900 rounded-2xl">
              {grouped[season].map((patch, idx) => (
                <li
                  key={patch.patchVersion}
                  className={clsx(
                    "p-3 border-t border-gray-800",
                    idx === 0 && "border-t-0"
                  )}
                >
                  <h2>
                    <Link
                      href={`/patch-notes/${patch.patchVersion}`}
                      className={`font-semibold text-gray-200 hover:underline text-lg ${
                        idx === 0 && seasonOrder[0] === season
                          ? "text-pink-500"
                          : ""
                      }`}
                    >
                      {idx === 0 && seasonOrder[0] === season
                        ? `${t("newPatch")} ${patch.patchVersion}`
                        : `Patch ${patch.patchVersion}`}
                    </Link>
                  </h2>
                  <div className="text-xs text-gray-500">
                    {t("updateDate")}: {formatTime(patch.registeredAt, locale)}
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
