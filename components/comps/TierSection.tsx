import { MatchingComp } from "./CompSearch";
import Image from "next/image";
import TierItem from "@/components/comps/TierItem";
import { Champion, Item, Augment, Guide } from "@/lib/types";

interface TierSectionProps {
  tier: string;
  guides: Guide[];
  championsMap: Record<string, Champion>;
  itemsMap: Record<string, Item>;
  augmentsMap: Record<string, Augment>;
  page: string;
}

export default function TierSection({
  tier,
  guides,
  championsMap,
  itemsMap,
  augmentsMap,
  page,
}: TierSectionProps) {
  return (
    <TierFrame tier={tier}>
      {guides.map(guide => (
        <MatchingComp key={guide.slug} slug={guide.slug}>
          <TierItem
            guide={guide}
            championsMap={championsMap}
            itemsMap={itemsMap}
            augmentsMap={augmentsMap}
            page={page}
          />
        </MatchingComp>
      ))}
    </TierFrame>
  );
}

export function TierFrame({ tier, children }: { tier: string; children: React.ReactNode }) {
  return (
    <div className={`tier-${tier} flex flex-col gap-2.5 mt-5`}>
      <div className="flex flex-col items-center gap-3 lg:flex-row">
        <div className="w-full h-14 flex relative bg-[image:var(--tier-image)] lg:w-[130px] lg:h-[130px]">
          <Image
            src={`/assets/images/${tier}-Tier.webp`}
            alt={`Tier ${tier} icon for ranking`}
            width={500}
            height={500}
            priority
            className="hidden lg:flex w-[130px] h-[130px] object-cover"
          />
          <Image
            src={`/assets/images/${tier}-Tier-Wide.webp`}
            alt={`Wide Tier ${tier} icon for mobile`}
            width={630}
            height={182}
            className="flex lg:hidden absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[160px] h-[46px]"
          />
          <Image
            src={`/assets/images/${tier}-Tier-Texture.webp`}
            alt={`Tier ${tier} texture background`}
            width={1842}
            height={239}
            priority={true}
            className="lg:hidden object-cover w-full h-auto"
          />
        </div>
        <div className="flex-1 bg-[#0f1510] relative shadow-[15px_12px_20px_#061b1266] w-full min-h-[132px] rounded-3xl before:content-[''] before:absolute before:-top-[1.5px] before:-left-[1.5px] before:-right-[1.5px] before:bottom-[2px] before:-z-[5] before:pointer-events-none before:[border-radius:inherit] before:bg-[linear-gradient(to_bottom,var(--tier-bg),transparent)]">
          <div className="p-4 gap-2.5 justify-items-center grid grid-cols-[repeat(auto-fill,minmax(90px,1fr))]">
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}