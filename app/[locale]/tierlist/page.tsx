// app/tierlist/page.tsx
import keyBy from "lodash/keyBy";
import Title from "@/components/Title";
import { getChampions, getItems, getAugments, getGuides } from "@/lib/getData";
import MenuTier from "@/components/MenuTier";
import TierCompNav from "@/components/comps/TierCompNav";
import TierSection from "@/components/comps/TierSection";
import { getTranslations } from "next-intl/server";
import { routing } from "@/i18n/routing";

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

interface PageProps {
  params: Promise<{ locale: string }>;
}

// Hàm generateMetadata không thay đổi
export async function generateMetadata({ params }: PageProps) {
  const { locale } = await params;
  const data = await getChampions(locale);
  const t = await getTranslations({ locale, namespace: "tierlist" });

  if (!data || !("set" in data) || !("version" in data)) {
    // Trả về metadata mặc định nếu không có dữ liệu
    return {
      title: "Tier List",
      description: "Danh sách đội hình mạnh nhất trong Teamfight Tactics.",
    };
  }

  const set = data.set;
  const patch = data.version;

  return {
    title: t("title", { type: "", set, patch: `Patch ${patch}` }),
    description: t("description", { type: "" }),
  };
}

export default async function TierListPage({ params }: PageProps) {
  const { locale } = await params;

  // Logic fetch dữ liệu không thay đổi
  const [guidesData, dataChampions, dataItems, dataAugments] =
    await Promise.all([
      getGuides(locale),
      getChampions(locale),
      getItems(locale),
      getAugments(locale),
    ]);

  if (!guidesData?.guides || !dataChampions || !dataItems || !dataAugments) {
    throw new Error("Không thể tải dữ liệu tier list");
  }

  // Chuẩn bị dữ liệu
  const guides = guidesData.guides;
  const championsMap = keyBy(dataChampions.data, "apiName");
  const itemsMap = keyBy(dataItems.data, "apiName");
  const augmentsMap = keyBy(dataAugments.data, "apiName");

  const set = dataChampions.set || 15;
  const patch = dataChampions.version;

  // Nhóm các guides đã lọc theo tier
  const tierGroups = guides.reduce(
    (acc: any, guide: any) => {
      acc[guide.tier].push(guide);
      return acc;
    },
    { S: [], A: [], B: [], C: [], X: [] }
  );

  return (
    <>
      <Title page="tierlist" set={set} patch={patch} type="all" />
      <div className="flex flex-col md:flex-row gap-4 justify-between mb-2">
        <MenuTier />
        <TierCompNav />
      </div>
      <div className="mt-5 flex flex-col gap-5" role="navigation">
        {(["S", "A", "B", "C", "X"] as const).map(
          (tier) =>
            tierGroups[tier].length > 0 && (
              <TierSection
                key={tier}
                tier={tier}
                guides={tierGroups[tier]}
                championsMap={championsMap}
                itemsMap={itemsMap}
                augmentsMap={augmentsMap}
                page="tierlist"
              />
            )
        )}
      </div>
    </>
  );
}
