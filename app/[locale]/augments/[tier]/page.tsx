import { alternates, augmentTiers } from "@/lib/seo";
import Title from "@/components/Title";
import { metadata } from "../../layout";
import { getAugments } from "@/lib/getData";
import AugsList from "@/components/augments/AugsList";
import MenuSet from "@/components/MenuSet";
import AugsNav from "@/components/augments/AugsNav";
import { getTranslations } from "next-intl/server";

const ALLOWED = augmentTiers;
export const dynamicParams = false; 

interface PageProps {
  params: Promise<{ locale: string; tier: string }>;
}

/** Giới hạn SSG chỉ 3 trang */
export function generateStaticParams() {
  return ALLOWED.map((tier) => ({ tier }));
}

/** SEO theo từng type */
export async function generateMetadata({ params }: PageProps) {
  const { locale, tier } = await params;
  const data = await getAugments(locale);
  const t = await getTranslations({ locale, namespace: "augments" });

  if (!data || !("set" in data) || !("version" in data)) {
    return metadata;
  }

  const set = data.set;
  const patch = data.version;
  const typeTrans = t(`type.${tier}`);

  return {
    alternates: alternates(locale, `/augments/${tier}`),
    title: t("title", { type: typeTrans, set, patch: `Patch ${patch}` }),
    description: t("description", { type: typeTrans, set, patch }),
  };
}

export default async function AugsPage({ params }: PageProps) {
  const { locale, tier } = await params;
  const mainData = await getAugments(locale);

  if (!mainData || !("data" in mainData)) {
    return <p>Không thể tải dữ liệu. Vui lòng thử lại sau!</p>;
  }

  //   Lọc theo type
  const augments = (mainData.data || []).filter((x: any) => {
    return x.tier === tier;
  });

  const setNumber = mainData.set || 15;

  return (
    <>
      <Title
        page="augments"
        set={setNumber}
        patch={mainData.version}
        type={tier}
      />
      <div className="flex flex-col md:flex-row gap-4 justify-between mb-6">
        <MenuSet />
        <AugsNav />
      </div>
      <AugsList augments={augments} />
    </>
  );
}
