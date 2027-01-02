import { alternates, itemTypes } from "@/lib/seo";
import Title from "@/components/Title";
import { metadata } from "../../layout";
import { getItems } from "@/lib/getData";
import keyBy from "lodash/keyBy";
import ItemsList from "@/components/items/ItemsList";
import MenuSet from "@/components/MenuSet";
import ItemsNav from "@/components/items/ItemsNav";
import { getTranslations } from "next-intl/server";

const ALLOWED = itemTypes;

interface PageProps {
  params: Promise<{ locale: string; type: string }>;
}

export const dynamicParams = false; // chặn url lỗi trả về trang 404
/** Giới hạn SSG chỉ 5 trang */
export function generateStaticParams() {
  return ALLOWED.map((type) => ({ type }));
}

/** SEO theo từng type */
export async function generateMetadata({ params }: PageProps) {
  const { locale, type } = await params;
  const data = await getItems(locale);
  const t = await getTranslations({ locale, namespace: "items" });

  if (!data || !("set" in data) || !("version" in data)) {
    return metadata;
  }

  const set = data.set;
  const patch = data.version;
  const typeTrans = t(`type.${type}`);

  return {
    alternates: alternates(locale, `/items/${type}`),
    title: t("title", { type: typeTrans, set, patch: `Patch ${patch}` }),
    description: t("description", { type: typeTrans, set, patch }),
  };
}

export default async function ItemsPage({ params }: PageProps) {
  const { locale, type } = await params;
  const mainData = await getItems(locale);

  if (!mainData || !("data" in mainData)) {
    return <p>Không thể tải dữ liệu. Vui lòng thử lại sau!</p>;
  }

  //   Lọc theo type
  const items = (mainData.data || []).filter((x: any) => {
    if (type === "other") {
      return !ALLOWED.includes(x.type); // lấy tất cả những item không thuộc các type chính
    }
    return x.type === type;
  });

  const setNumber = mainData.set || 15;
  const itemsMap = keyBy(mainData.data, "apiName");

  return (
    <>
      <Title page="items" set={setNumber} patch={mainData.version} type={type} />
      <div className="flex flex-col md:flex-row gap-4 justify-between mb-6">
        <MenuSet />
        <ItemsNav />
      </div>
      <ItemsList items={items} itemsMap={itemsMap} />
    </>
  );
}
