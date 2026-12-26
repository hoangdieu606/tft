import { NextResponse } from "next/server";
import { parseSlug } from "@/lib/dakgg";

export const runtime = "edge";

export async function GET(request: Request) {
  const puuid = new URL(request.url).searchParams.get("puuid") || "";
  const player = parseSlug(puuid);
  if (!player) return NextResponse.json({ error: "Player not found" }, { status: 404 });
  return NextResponse.json({ ...player, puuid });
}
