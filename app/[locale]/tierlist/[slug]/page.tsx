import { alternates } from "@/lib/seo";
import type { Guide } from "@/lib/types";
import { notFound } from "next/navigation";
import keyBy from "lodash/keyBy";
import CompPost from "@/components/comps/CompPost";
import Comments from "@/components/Comments";
import AppPromo from "@/components/matchstick/AppPromo";

import {
  getChampions,
  getItems,
  getAugments,
  getTraits,
  getGuides,
} from "@/lib/getData";

interface PageProps {
  params: Promise<{ slug: string; locale: string }>;
}

export async function generateMetadata({ params }: PageProps) {
  const { slug, locale } = await params;
  const guidesData = await getGuides(locale);
  const guide = guidesData?.guides.find((g: Guide) => g.slug === slug);
  if (!guide) notFound();

  return {
    alternates: alternates(locale, `/tierlist/${slug}`),
    title: guide.seoTitle ?? (locale === "en" ? guide.metaTitle : guide.title),
    description: guide.seoDescription ?? guide.augmentsTip,
  };
}

export async function generateStaticParams({ params }: PageProps) {
  const { locale } = await params;
  try {
    const guidesData = await getGuides(locale);
    if (!guidesData || !guidesData.guides) {
      console.error("Failed to fetch guides data for generateStaticParams");
      return [];
    }
    return guidesData.guides.map((guide: Guide) => ({
      slug: guide.slug,
    }));
  } catch (error) {
    console.error("Error in generateStaticParams:", error);
    return [];
  }
}

export default async function TierDetailPage({ params }: PageProps) {
  const { slug, locale } = await params;

  const [
    guidesData,
    dataChampions,
    dataTraits,
    dataItems,
    dataAugments,
  ] = await Promise.all([
    getGuides(locale),
    getChampions(locale),
    getTraits(locale),
    getItems(locale),
    getAugments(locale),
  ]);

  if (
    !guidesData ||
    !guidesData.guides ||
    !dataChampions ||
    !dataTraits ||
    !dataItems ||
    !dataAugments
  ) {
    throw new Error("Không thể tải dữ liệu");
  }

  const guide = guidesData.guides.find((g: Guide) => g.slug === slug);
  if (!guide) {
    return notFound();
  }

  const setNumber = dataChampions.set || 15;
  
  const traitsMap = keyBy(dataTraits.data, "name");
  const championsMap = keyBy(dataChampions.data, "apiName");
  const itemsMap = keyBy(dataItems.data, "apiName");
  const augmentsMap = keyBy(dataAugments.data, "apiName");

  return (
    <>
      <CompPost
        selectedGuide={guide}
        championsMap={championsMap}
        traitsMap={traitsMap}
        itemsMap={itemsMap}
        augmentsMap={augmentsMap}
        setNumber={setNumber}
        currentSet={setNumber}
      />

      <AppPromo />
      {/* Comments */}
      <Comments pageKey={`tierlist:${slug}`} />
    </>
  );
}
