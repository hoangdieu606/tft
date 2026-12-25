import { NextResponse } from "next/server";
import { getDakggPage } from "@/lib/dakgg";

export const runtime = "edge";

export async function GET(request: Request) {
  const region = new URL(request.url).searchParams.get("region") || "vn";
  try {
    const data = await getDakggPage(region, 1100, 1);
    const cutoff = (tier: string) =>
      data.summonerTierCutoffs?.find((c: any) => c.tier === tier)?.leaguePoints ?? null;
    return NextResponse.json({
      challengerCutoff: cutoff("CHALLENGER"),
      grandmasterCutoff: cutoff("GRANDMASTER"),
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 502 });
  }
}
