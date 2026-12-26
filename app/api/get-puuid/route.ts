import { NextResponse } from "next/server";
import { getDakggLeague } from "@/lib/dakgg";
import { SEASON } from "@/lib/season";

export const runtime = "edge";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const gameName = searchParams.get("gameName")?.trim();
  const tagLine = searchParams.get("tagLine")?.trim();
  const region = searchParams.get("region") || "vn";

  if (!gameName || !tagLine) {
    return NextResponse.json({ error: "Cần nhập Tên#Tag" }, { status: 400 });
  }

  const slug = `${gameName}-${tagLine}`;
  try {
    await getDakggLeague(region, slug, SEASON);
    return NextResponse.json({ puuid: slug });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 404 });
  }
}
