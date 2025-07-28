"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useCallback } from "react";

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

  const handleTierChange = useCallback(
    (tierId: string) => {
      const params = new URLSearchParams(searchParams);
      params.set("tier", tierId);
      params.set("page", "1"); // Reset về trang 1 khi thay đổi tier
      router.push(`/leaderboard?${params.toString()}`);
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
            //first:rounded-l-md last:rounded-r-md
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
