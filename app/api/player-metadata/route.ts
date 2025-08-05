import { NextResponse } from "next/server";
import { getTFTAccount } from "@/lib/leaderboard";

export const runtime = 'edge';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const region = searchParams.get("region") || "vn";
  const puuid = searchParams.get("puuid") || "";

  if (!puuid) {
    return NextResponse.json({ error: "PUUID is required" }, { status: 400 });
  }

  try {
    const account = await getTFTAccount(region, puuid);
    
    if (!account) {
      return NextResponse.json({ error: "Player not found" }, { status: 404 });
    }

    // Trả về thông tin cần thiết cho metadata
    return NextResponse.json({
      gameName: account.gameName,
      tagLine: account.tagLine,
      puuid: account.puuid
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
} 