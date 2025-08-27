"use client";

import { useRouter } from "@/i18n/navigation";
import { useSearchParams } from "next/navigation";
import { useCallback } from "react";
import { useLocale } from "next-intl";

interface Tier {
  id: string;
  name: string;
}

interface TierSelectorProps {
  activeTier: string;
  tiers: Tier[];
}

export default function TierSelector({ activeTier, tiers }: TierSelectorProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const locale = useLocale();

  const handleTierChange = useCallback(
    (tierId: string) => {
      const params = new URLSearchParams(searchParams);
      params.set("tier", tierId);
      params.set("page", "1"); // Reset về trang 1 khi thay đổi tier
      router.push(`/${locale}/leaderboard?${params.toString()}`);
    },
    [router, searchParams]
  );

  return (
    <div className="flex justify-center">
      <div className="bg-slate-950 rounded-lg p-1 flex gap-1">
        {tiers.map((tier) => (
          <button
            key={tier.id}
            onClick={() => handleTierChange(tier.id)}
            className={`px-4 py-2 text-sm font-medium rounded-md ${
              activeTier.toLowerCase() === tier.id.toLowerCase()
                ? "text-white bg-gradient-to-r from-blue-500 to-purple-500"
                : "text-gray-300 hover:bg-slate-700"
            }`}
          >
            {tier.name}
          </button>
        ))}
      </div>
    </div>
  );
}
