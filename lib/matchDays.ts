// Gộp trận theo ngày (giờ Việt Nam) và chỉ hiện những ngày đã tải đủ
export interface Entry {
  match: any;
  playerInfo: any;
  staticData: any;
}

const dayOf = (time: number) =>
  new Date(time).toLocaleDateString("en-US", { timeZone: "Asia/Ho_Chi_Minh" });

export function visibleDays(entries: Entry[], hasMore: boolean, target: number) {
  const days: { date: string; matches: Entry[] }[] = [];
  for (const entry of entries) {
    const date = dayOf(entry.match.info.game_datetime);
    if (days.at(-1)?.date === date) days.at(-1)!.matches.push(entry);
    else days.push({ date, matches: [entry] });
  }

  // Ngày cũ nhất có thể còn trận ở trang sau nên chưa hiện
  const complete = hasMore ? days.slice(0, -1) : days;
  const shown: typeof days = [];
  let count = 0;
  for (const day of complete) {
    if (count >= target) break;
    shown.push(day);
    count += day.matches.length;
  }
  return { days, shown, count, ready: !hasMore || count >= target };
}

export function mergeEntries(old: Entry[], next: Entry[]) {
  const byId = new Map(old.map((e) => [e.match.metadata.match_id, e]));
  for (const e of next) byId.set(e.match.metadata.match_id, e);
  return [...byId.values()].sort((a, b) => b.match.info.game_datetime - a.match.info.game_datetime);
}
