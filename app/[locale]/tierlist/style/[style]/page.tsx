import TierList, { tierListMetadata } from "@/components/comps/TierList";
import { styles } from "@/lib/seo";

export const dynamicParams = false;

interface PageProps {
  params: Promise<{ locale: string; style: string }>;
}

export function generateStaticParams() {
  return styles.filter(style => style !== "all").map(style => ({ style }));
}

export async function generateMetadata({ params }: PageProps) {
  return tierListMetadata(await params);
}

export default async function TierListPage({ params }: PageProps) {
  return <TierList {...await params} />;
}
