import { alternates, styles } from "@/lib/seo";
import keyBy from "lodash/keyBy";
import Title from "@/components/Title";
import { getChampions, getItems, getAugments, getGuides } from "@/lib/getData";
import MenuTier from "@/components/MenuTier";
import TierCompNav from "@/components/comps/TierCompNav";
import TierSection from "@/components/comps/TierSection";
import { getTranslations } from "next-intl/server";
import Comments from "@/components/Comments";
import AppPromo from "@/components/matchstick/AppPromo";

const ALLOWED = styles;

export const dynamicParams = false;

interface PageProps {
  params: Promise<{ locale: string; style: string }>;
}

export function generateStaticParams() {
  return ALLOWED.map((style) => ({ style }));
}

export async function generateMetadata({ params }: PageProps) {
  const { locale, style } = await params;
  const data = await getChampions(locale);
  const t = await getTranslations({ locale, namespace: "tierlist" });

  if (!data || !("set" in data) || !("version" in data)) {
    return {
      title: "Tier List",
      description: "Danh sách đội hình mạnh nhất trong Teamfight Tactics.",
    };
  }

  const set = data.set;
  const patch = data.version;
  const typeTrans = t(`type.${style}`);

  return {
    alternates: alternates(locale, `/tierlist/style/${style}`),
    title: t("title", { type: typeTrans, set, patch: `Patch ${patch}` }),
    description: t("description", { type: typeTrans, set, patch }),
  };
}

export default async function TierListPage({ params }: PageProps) {
  const { locale, style } = await params;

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

  const guides = (guidesData.guides || []).filter((x: any) => {
    if ((style === "all")) {
      return x;
    }
    return x.style.replaceAll(" ", "-") === style;
  });

  const championsMap = keyBy(dataChampions.data, "apiName");
  const itemsMap = keyBy(dataItems.data, "apiName");
  const augmentsMap = keyBy(dataAugments.data, "apiName");

  const set = dataChampions.set || 15;
  const patch = dataChampions.version;

  // Nhóm các guides đã lọc theo tier và gộp Tier X
  const tierGroups = guides.reduce(
    (acc: any, guide: any) => {
      let currentTier = guide.tier;

      // Logic chuyển đổi tier X sang các tier S, A, B, C dựa vào sticker
      if (currentTier === "X") {
        switch (guide.sticker) {
          case 8:
            currentTier = "S";
            break;
          case 9:
            currentTier = "A";
            break;
          case 10:
            currentTier = "B";
            break;
          case 11:
            currentTier = "C";
            break;
        }
      }

      // Đẩy guide vào đúng tier
      if (acc[currentTier]) {
        acc[currentTier].push(guide);
      }
      return acc;
    },
    { S: [], A: [], B: [], C: [] } // Đã xóa mảng khởi tạo X
  );

  return (
    <>
      <Title page="tierlist" set={set} patch={patch} type={style} />
      <div className="flex flex-col md:flex-row gap-4 justify-between mb-2">
        <MenuTier />
        <TierCompNav />
      </div>
      <div className="mt-5 flex flex-col gap-5" role="navigation">
        {/* Đã xóa "X" khỏi mảng map */}
        {(["S", "A", "B", "C"] as const).map(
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
      <AppPromo />
      <Comments pageKey={`tierlist:${style}`} />
    </>
  );
}