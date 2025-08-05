// app/api/get-puuid/route.ts
import { NextResponse } from "next/server";
import { REGIONAL_MAP_3 } from "@/lib/leaderboard";

export const runtime = 'edge';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const gameName = searchParams.get("gameName");
  const tagLine = searchParams.get("tagLine");
  const region = searchParams.get("region")?.toLowerCase();

  if (!gameName || !tagLine || !region) {
    return NextResponse.json(
      { error: "Missing gameName, tagLine, or region" },
      { status: 400 }
    );
  }

  if (!REGIONAL_MAP_3[region]) {
    return NextResponse.json(
      { error: `Invalid region: ${region}` },
      { status: 400 }
    );
  }

  const regionalPlatform = REGIONAL_MAP_3[region];
  const riotApiKey = process.env.RIOT_API_KEY;

  if (!riotApiKey) {
    return NextResponse.json(
      { error: "API key is missing" },
      { status: 500 }
    );
  }

  try {
    const url = `https://${regionalPlatform}.api.riotgames.com/riot/account/v1/accounts/by-riot-id/${encodeURIComponent(gameName)}/${encodeURIComponent(tagLine)}`;
    const response = await fetch(url, {
      headers: { "X-Riot-Token": riotApiKey },
      cache: "no-store",
    });

    if (!response.ok) {
      return NextResponse.json(
        { error: `Failed to fetch PUUID: ${response.statusText}` },
        { status: response.status }
      );
    }

    const data = await response.json();
    return NextResponse.json({ puuid: data.puuid });
  } catch (error) {
    // Log the error for internal debugging
    console.error("Error fetching PUUID:", error);
    return NextResponse.json(
      { error: `Internal server error: ${error instanceof Error ? error.message : "An unknown error occurred"}` },
      { status: 500 }
    );
  }
}