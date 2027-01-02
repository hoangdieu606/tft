import { alternates, costs } from "@/lib/seo";
import Title from "@/components/Title";
import { metadata } from "../../../layout";
import keyBy from "lodash/keyBy";
import { getChampions, getTraits } from "@/lib/getData";
import ChampionList from "@/components/champions/ChampionList";
import MenuSet from "@/components/MenuSet";
import CostNav from "@/components/champions/CostNav";
import { getTranslations } from "next-intl/server";

const ALLOWED = costs;
// type AllowedCost = (typeof ALLOWED)[number];

export const dynamicParams = false; // chặn các cost lạ -> 404

interface PageProps {
  params: Promise<{ locale: string; cost: any }>;
}

/** Giới hạn trang SSG trong ALLOWED */
export function generateStaticParams() {
  return ALLOWED.map((cost) => ({ cost }));
}

/** SEO theo từng cost */
export async function generateMetadata({ params }: PageProps) {
  const { locale, cost } = await params;
  const data = await getChampions(locale);
  const t = await getTranslations({ locale, namespace: "champions" });

  if (!data || !("set" in data) || !("version" in data)) {
    return metadata;
  }

  const set = data.set;
  const patch = data.version;
  const type = t(`type.${cost}`);

  return {
    alternates: alternates(locale, `/champions/cost/${cost}`),
    title: t("title", { type, set, patch: `Patch ${patch}` }),
    description: t("description", { type, set, patch }),
  };
}

export default async function ChampionsCostPage({ params }: PageProps) {
  const { locale, cost } = await params;

  const dataChampions = await getChampions(locale);
  const dataTraits = await getTraits(locale);

  if (
    !dataChampions ||
    !dataTraits ||
    !("data" in dataChampions) ||
    !("data" in dataTraits)
  ) {
    return <p>Không thể tải dữ liệu. Vui lòng thử lại sau!</p>;
  }

  // Lọc theo cost (other = ngoài 1..5)
  const champions = (dataChampions.data || []).filter((c: any) => {
    if (cost === "other") return c.cost < 1 || c.cost > 5;
    return c.cost === Number(cost);
  });

  const traits = dataTraits.data || [];
  const traitsMap = keyBy(traits, "name");
  const setNumber = dataChampions.set || 15;

  return (
    <>
      <Title
        page="champions"
        set={setNumber}
        patch={dataChampions.version}
        type={cost}
      />
      <div className="flex flex-col md:flex-row gap-4 justify-between mb-6">
        <MenuSet />
        <CostNav />
      </div>
      <ChampionList champions={champions} traitsMap={traitsMap} />
    </>
  );
}
