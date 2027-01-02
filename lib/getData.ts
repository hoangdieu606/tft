// lib/getData.ts
import "server-only";
import { notFound } from "next/navigation";

async function getData(locale: string, fileName: string) {
  try {
    return (await import(`@/data/${locale}/${fileName}.json`)).default;
  } catch (error) {
    console.error(
      `${error}. Không tìm thấy file ${fileName} cho locale: ${locale}`
    );
    notFound();
  }
}

export async function getChampions(locale: string) {
  return getData(locale, "champions");
}

export async function getItems(locale: string) {
  return getData(locale, "items");
}

export async function getAugments(locale: string) {
  return getData(locale, "augments");
}

export async function getTraits(locale: string) {
  return getData(locale, "traits");
}

export async function getGuides(locale: string) {
  return getData(locale, "guides");
}

export async function getPowerUps(locale: string) {
  return getData(locale, "powerups");
}
export async function getPowerUpsChamp(locale: string) {
  return getData(locale, "powerup-champions");
}
export async function getPowerUpsChampApi(locale: string) {
  return getData(locale, "powerup-champions-api");
}
export async function getPatchNotes(locale: string) {
  const data = await getData(locale, "patch-notes");
  if (!Array.isArray(data)) {
    console.error(
      `Dữ liệu patch-notes.json không đúng định dạng cho locale: ${locale}`
    );
    return [];
  }
  // Chỉ giữ các bản cập nhật của mùa mới nhất
  const setOf = (p: { season?: string }) => Number(p.season?.replace(/\D/g, "") || 0);
  const latest = Math.max(0, ...data.map(setOf));
  // The upstream index may include releases without a local translation.
  const current = data.filter((p) => setOf(p) === latest);
  const available = await Promise.all(current.map(async ({ patchVersion }) => {
    try {
      const note = await import(`@/data/${locale}/${patchVersion}.json`);
      return note.default?.patchVersion === patchVersion;
    } catch {
      return false;
    }
  }));
  return current.filter((_, index) => available[index]);
}

export async function getPatchNotesContent(locale: string, patch: string) {
  const data = await getData(locale, patch);
  if (!data || typeof data !== "object" || !data.patchVersion) {
    console.error(
      `Dữ liệu ${patch}.json không đúng định dạng cho locale: ${locale}`
    );
    return null;
  }
  return data;
}
