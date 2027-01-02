import { alternates, traitTypes } from "@/lib/seo";
import Title from "@/components/Title";
import { metadata } from "../../layout";
import keyBy from "lodash/keyBy";
import { getTraits, getChampions } from "@/lib/getData";
import TraitList from "@/components/traits/TraitList";
import MenuSet from "@/components/MenuSet";
import TraitsNav from "@/components/traits/TraitsNav";
import { getTranslations } from "next-intl/server";

const ALLOWED = traitTypes;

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
  const data = await getTraits(locale);
  const t = await getTranslations({ locale, namespace: "traits" });

  if (!data || !("set" in data) || !("version" in data)) {
    return metadata;
  }

  const set = data.set;
  const patch = data.version;
  const typeTrans = t(`type.${type}`);

  return {
    alternates: alternates(locale, `/traits/${type}`),
    title: t("title", { type: typeTrans, set, patch: `Patch ${patch}` }),
    description: t("description", { type: typeTrans, set, patch }),
  };
}

export default async function TraitsPage({ params }: PageProps) {
  const { locale, type } = await params;
  const mainData = await getTraits(locale);
  const dataChampions = await getChampions(locale);

  if (
    !mainData ||
    !dataChampions ||
    !("data" in mainData) ||
    !("data" in dataChampions)
  ) {
    return (
      <p>Không thể tải dữ liệu tướng hoặc tộc hệ. Vui lòng thử lại sau!</p>
    );
  }

  //   Lọc theo type
  const traits = (mainData.data || []).filter((x: any) => {
    return x.type === type;
  });

  const traitsMap = keyBy(mainData.data, "name");
  const championsMap = keyBy(dataChampions.data, "apiName");
  const setNumber = mainData.set || 15;

  return (
    <>
      <Title
        page="traits"
        set={setNumber}
        patch={mainData.version}
        type={type}
      />
      <div className="flex flex-col md:flex-row gap-4 justify-between mb-6">
        <MenuSet />
        <TraitsNav />
      </div>
      <TraitList
        traits={traits}
        championsMap={championsMap}
        traitsMap={traitsMap}
      />
    </>
  );
}
