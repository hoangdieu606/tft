// Ghép ID trong trận đấu (Riot) với dữ liệu mùa hiện tại của web
import champions from "@/data/en/champions.json";
import items from "@/data/en/items.json";

const UNKNOWN = "/assets/images/icon-unknown.png";
const normalize = (id: string) =>
  id.replace(/^(TFT\d*_Item_|TFT\d*_|DA_)/i, "").replace(/\d+$/, "").toLowerCase();

function indexOf(list: any[]) {
  const map = new Map<string, any>();
  for (const x of list) map.set(normalize(x.apiName), x);
  for (const x of list) map.set(x.apiName.toLowerCase(), x);
  return map;
}
const championIndex = indexOf((champions as any).data);
const itemIndex = indexOf((items as any).data);
const currentSet = Number((champions as any).set);

// Chỉ trả về những tướng/trang bị có trong các trận, để phản hồi nhỏ
export function buildStaticData(matches: any[]) {
  const championsMap: Record<string, any> = {};
  const itemsMap: Record<string, any> = {};

  for (const match of matches) {
    for (const player of match.info.participants) {
      for (const unit of player.units) {
        const id: string = unit.character_id;
        const set = id.match(/^TFT(\d+)_/i)?.[1];
        const oldSet = set !== undefined && Number(set) !== currentSet;
        const found = oldSet ? undefined : championIndex.get(id.toLowerCase()) ?? championIndex.get(normalize(id));
        championsMap[id] ??= found
          ? { apiName: id, name: found.name, icon: found.icon, cost: found.cost }
          : { apiName: id, name: normalize(id), icon: UNKNOWN, cost: 1 };

        for (const item of unit.itemNames as string[]) {
          const data = itemIndex.get(item.toLowerCase()) ?? itemIndex.get(normalize(item));
          itemsMap[item] ??= data
            ? { apiName: item, name: data.name, icon: data.icon }
            : { apiName: item, name: normalize(item), icon: UNKNOWN };
        }
      }
    }
  }
  return { championsMap, itemsMap, traitsMap: {} };
}
