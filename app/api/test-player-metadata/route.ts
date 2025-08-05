import { NextResponse } from "next/server";

export const runtime = 'edge';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const region = searchParams.get("region") || "vn";
  const puuid = searchParams.get("puuid") || "";

  // Trả về dữ liệu test để kiểm tra
  return NextResponse.json({
    gameName: "TestPlayer",
    tagLine: "TAG123",
    summonerLevel: 100,
    profileIconId: 1,
    region,
    puuid
  });
} 