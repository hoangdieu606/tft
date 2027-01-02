import { alternates, augmentTiers } from "@/lib/seo";
import Title from "@/components/Title";
import { metadata } from "../../layout";
import TierAugmentsSection from "@/components/tier-augments/TierAugmentsSection";
import { getTranslations } from "next-intl/server";
import { getAugments } from "@/lib/getData";
import MenuTier from "@/components/MenuTier";
import TierAugsNav from "@/components/tier-augments/TierAugsNav";
import Comments from "@/components/Comments";
import AppPromo from "@/components/matchstick/AppPromo";

const ALLOWED = augmentTiers;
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
  const data = await getAugments(locale);
  const t = await getTranslations({ locale, namespace: "tierlist-augments" });

  if (!data || !("set" in data) || !("version" in data)) {
    return metadata;
  }

  const set = data.set;
  const patch = data.version;
  const typeTrans = t(`type.${type}`);

  return {
    alternates: alternates(locale, `/tierlist-augments/${type}`),
    title: t("title", { type: typeTrans, set, patch: `Patch ${patch}` }),
    description: t("description", { type: typeTrans, set, patch }),
  };
}

export default async function TierAugments({ params }: PageProps) {
  const { locale, type } = await params;
  const dataAugments = await getAugments(locale);
  if (!dataAugments) {
    throw new Error("Không thể tải dữ liệu tier list");
  }

  //   Lọc theo type
  const augments = (dataAugments.data || []).filter((x: any) => {
    return x.tier === type;
  });

  const setNumber = dataAugments.set || 15;
  const patch = dataAugments.version;

  // Nhóm các augments đã lọc theo tier
  const tierGroups = augments.reduce(
    (acc: any, augment: any) => {
      if (augment.tier2) {
        acc[augment.tier2].push(augment);
      }
      return acc;
    },
    { S: [], A: [], B: [], C: [] }
  );

  return (
    <>
      <Title
        page="tierlist-augments"
        set={setNumber}
        patch={patch}
        type={type}
      />
      <div className="flex flex-col md:flex-row gap-4 justify-between mb-6">
        <MenuTier />
        <TierAugsNav />
      </div>

      <div
        className="tier-comp-container mt-5 flex flex-col gap-5"
        role="navigation"
      >
        {(["S", "A", "B", "C"] as const).map(
          (tier) =>
            tierGroups[tier].length > 0 && (
              <TierAugmentsSection
                key={tier}
                tier={tier}
                augments={tierGroups[tier]}
              />
            )
        )}
      </div>
      <AppPromo />
      <Comments pageKey={`tierlist-augments:${type}`} />
    </>
  );
}
