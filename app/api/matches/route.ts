import { NextResponse } from "next/server";
import { getDakggMatches } from "@/lib/dakgg";
import { buildStaticData } from "@/lib/matchStatic";
import { CURRENT_SET, SEASON } from "@/lib/season";

export const runtime = "edge";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const region = searchParams.get("region") || "vn";
  const puuid = searchParams.get("puuid") || "";
  const queueId = parseInt(searchParams.get("queueId") || "0") || 0;

  // Mỗi lần "Xem thêm" lấy 2 trang của nguồn = 20 trận
  const page = Math.max(1, parseInt(searchParams.get("page") || "1") || 1);

  try {
    const [first, second] = await Promise.all([
      getDakggMatches(region, puuid, SEASON, queueId, page * 2 - 1),
      getDakggMatches(region, puuid, SEASON, queueId, page * 2),
    ]);
    const list = [...(first.matches ?? []), ...(second.matches ?? [])];
    const companions: Record<string, string> = {};

    // Đổi về đúng định dạng mà giao diện đang dùng (giống Riot API)
    const matches = list.map((m: any) => ({
      metadata: { match_id: String(m.matchId) },
      info: {
        queueId: m.queueId,
        game_datetime: m.gameCreatedAt,
        game_length: m.gameLength,
        tft_set_number: CURRENT_SET,
        participants: m.participants.map((p: any) => {
          const slug = `${p.gameName}-${p.tagLine}`;
          companions[p.companionId] = p.companionImageUrl;
          return {
            puuid: slug.toLowerCase() === puuid.toLowerCase() ? puuid : slug,
            riotIdGameName: p.gameName,
            level: p.level,
            placement: p.placement,
            traits: p.traits,
            companion: { content_ID: p.companionId },
            units: p.units.map((u: any) => ({
              character_id: u.character_id,
              tier: u.tier,
              itemNames: u.items ?? [],
            })),
          };
        }),
      },
    }));

    const grouped: Record<string, { match: any; playerInfo: any }[]> = {};
    for (const match of matches) {
      const playerInfo = match.info.participants.find((p: any) => p.puuid === puuid);
      if (!playerInfo) continue;
      const date = new Date(match.info.game_datetime).toLocaleDateString("en-US", {
        timeZone: "Asia/Ho_Chi_Minh",
      });
      (grouped[date] ??= []).push({ match, playerInfo });
    }

    const matchGroups = Object.entries(grouped).map(([date, group]) => {
      const places = group.map((item) => item.playerInfo.placement as number);
      return {
        date,
        matches: group,
        totalMatches: places.length,
        top1Count: places.filter((p) => p === 1).length,
        top4Count: places.filter((p) => p <= 4).length,
        averagePlacement: (places.reduce((s, p) => s + p, 0) / places.length).toFixed(2),
        iconUrl: companions[group[0].playerInfo.companion.content_ID],
      };
    });

    return NextResponse.json({ hasMore: list.length === 20, matchGroups, companions, staticData: buildStaticData(matches) });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 502 });
  }
}
