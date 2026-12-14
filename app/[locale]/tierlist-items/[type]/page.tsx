import keyBy from "lodash/keyBy";
import Title from "@/components/Title";
import { metadata } from "../../layout";
import TierItemsSection from "@/components/tier-items/TierItemsSection";
import MenuTier from "@/components/MenuTier";
import TierItemsNav from "@/components/tier-items/TierItemsNav";
import { getTranslations } from "next-intl/server";
import { getItems } from "@/lib/getData";
import Comments from "@/components/Comments";
import AppPromo from "@/components/matchstick/AppPromo";

const ALLOWED = [
  "craftables",
  "radiants",
  "ornns",
  "emblems",
  "other",
] as const;

interface PageProps {
  params: Promise<{ locale: string; type: string }>;
}
export const dynamicParams = false;

/** Giới hạn trang SSG trong ALLOWED */
export function generateStaticParams() {
  return ALLOWED.map((type) => ({ type }));
}

/** SEO theo từng type */
export async function generateMetadata({ params }: PageProps) {
  const { locale, type } = await params;
  const data = await getItems(locale);
  const t = await getTranslations({ locale, namespace: "tierlist-items" });

  if (!data || !("set" in data) || !("version" in data)) {
    return metadata;
  }

  const set = data.set;
  const patch = data.version;

  const typeTrans = t(`type.${type}`);

  return {
    title: t("title", { type: typeTrans, set, patch: `Patch ${patch}` }),
    description: t("description", { type: typeTrans }),
  };
}

export default async function TierItems({ params }: PageProps) {
  const { locale, type } = await params;
  const dataItems = await getItems(locale);
  if (!dataItems) {
    throw new Error("Không thể tải dữ liệu tier list");
  }
  //   Lọc theo type
  const items = (dataItems.data || []).filter((x: any) => {
    if (type === "other") {
      return !ALLOWED.includes(x.type); // lấy tất cả những item không thuộc các type chính
    }
    return x.type === type;
  });

  const itemsMap = keyBy(dataItems.data, "apiName");

  const setNumber = dataItems.set || 15;
  const patch = dataItems.version;

  // Nhóm các trang bị đã lọc theo tier bằng useMemo
  const tierGroups = items.reduce(
    (acc: any, item: any) => {
      if (item.tier) {
        acc[item.tier].push(item);
      } else {
        acc.X.push(item);
      }
      return acc;
    },
    { S: [], A: [], B: [], C: [], X: [] }
  );

  return (
    <>
      <Title page="tierlist-items" set={setNumber} patch={patch} type={type} />
      <div className="flex flex-col md:flex-row gap-4 justify-between mb-6">
        <MenuTier />
        <TierItemsNav />
      </div>
      <div
        className="tier-comp-container mt-5 flex flex-col gap-5"
        role="navigation"
      >
        {(["S", "A", "B", "C", "X"] as const).map(
          (tier) =>
            tierGroups[tier].length > 0 && (
              <TierItemsSection
                key={tier}
                tier={tier}
                items={tierGroups[tier]}
                itemsMap={itemsMap}
              />
            )
        )}
      </div>
      <AppPromo />
      <Comments pageKey={`tierlist-items:${type}`} />
    </>
  );
}
