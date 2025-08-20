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

async function getDataPatch(locale: string, fileName: string) {
  try {
    return (await import(`@/data/${locale}/patch-notes/${fileName}.json`))
      .default;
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
  const data = await getDataPatch(locale, "patch-notes");
  if (!Array.isArray(data)) {
    console.error(
      `Dữ liệu patch-notes.json không đúng định dạng cho locale: ${locale}`
    );
    return [];
  }
  return data;
}

export async function getPatchNotesContent(locale: string, patch: string) {
  const data = await getDataPatch(locale, patch);
  if (!data || typeof data !== "object" || !data.patchVersion) {
    console.error(
      `Dữ liệu ${patch}.json không đúng định dạng cho locale: ${locale}`
    );
    return null;
  }
  return data;
}
