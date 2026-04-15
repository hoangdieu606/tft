import { toast } from "react-toastify";
import padEnd from "lodash/padEnd";
import { FinalComp, Champion, Augment, Item } from "@/lib/types";
import {
  compressToEncodedURIComponent,
  decompressFromEncodedURIComponent,
} from "lz-string";

// CopyToClipboard
export const copyToClipboard = async (
  textToCopy: string,
  successMessage: string
) => {
  try {
    await navigator.clipboard.writeText(textToCopy);
    toast.success(successMessage);
  } catch (err) {
    console.error("Failed to copy:", err);
    toast.error("Failed to copy");
  }
};

// TeamCode
export const teamCode = (
  finalComp: FinalComp[],
  championsMap: Record<string, Champion>,
  setNumber: number
) => {
  
  let hexIndexSring = "02";
  const finalFilter = finalComp.filter(
    (obj) => {
      return (championsMap[obj.apiName].traits||[]).length
    }
  );
  finalFilter.forEach((champ) => {
    const hexIndex = championsMap[champ.apiName]?.hexIndex;
    if (hexIndex) {
      hexIndexSring += hexIndex;
    } else {
      console.warn(`hexIndex not found for ${champ.apiName}`);
    }
  });
  return `${padEnd(hexIndexSring, 32, "0")}TFTSet${setNumber}`;
};

// --- URL Encoding/Decoding V2 ---

interface CompData {
  c: number; // champion index
  p: number; // position
  s: number; // stars
  i: number[]; // item indices
}

interface BuilderData {
  comps: CompData[];
  augs: number[]; // augment indices
}

export const encodeBuilderData = (
  comps: FinalComp[],
  augs: Augment[],
  allChampions: Champion[],
  allItems: Item[],
  allAugments: Augment[]
): string => {
  try {
    const champMap = new Map(allChampions.map((c, i) => [c.apiName, i]));
    const itemMap = new Map(allItems.map((it, i) => [it.apiName, i]));
    const augMap = new Map(allAugments.map((a, i) => [a.apiName, i]));

    const builderData: BuilderData = {
      comps: comps.map((comp) => ({
        c: champMap.get(comp.apiName)!,
        p: comp.boardIndex,
        s: comp.stars,
        i: comp.items
          .map((itemApiName) => itemMap.get(itemApiName)!)
          .filter((i) => i !== undefined),
      })),
      augs: augs
        .map((aug) => augMap.get(aug.apiName)!)
        .filter((a) => a !== undefined),
    };

    const jsonString = JSON.stringify(builderData);
    return compressToEncodedURIComponent(jsonString);
  } catch (error) {
    console.error("Failed to encode builder data:", error);
    return "";
  }
};

export const decodeBuilderData = (
  encodedString: string,
  allChampions: Champion[],
  allItems: Item[],
  allAugments: Augment[]
): { finalComps: FinalComp[]; selectedAugments: Augment[] } => {
  const emptyState = { finalComps: [], selectedAugments: [] };
  if (!encodedString) return emptyState;

  try {
    const jsonString = decompressFromEncodedURIComponent(encodedString);
    if (!jsonString) return emptyState;

    const builderData: BuilderData = JSON.parse(jsonString);

    const finalComps: FinalComp[] = builderData.comps
      .map((compData) => {
        const champion = allChampions[compData.c];
        if (!champion) return null;
        return {
          apiName: champion.apiName,
          boardIndex: compData.p,
          stars: compData.s,
          items: compData.i
            .map((itemIndex) => allItems[itemIndex]?.apiName)
            .filter(Boolean) as string[],
        };
      })
      .filter((c): c is FinalComp => c !== null);

    const selectedAugments: Augment[] = builderData.augs
      .map((augIndex) => allAugments[augIndex])
      .filter(Boolean);

    return { finalComps, selectedAugments };
  } catch (error) {
    console.error("Failed to decode builder data:", error);
    return emptyState;
  }
};

// format Time theo locale vn, en, ja, kr
export function formatTime(timestamp?: number, locale: string = "en") {
  if (!timestamp) return "";
  const date = new Date(timestamp);

  return new Intl.DateTimeFormat(locale, {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(date);
}