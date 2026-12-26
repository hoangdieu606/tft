import champions from "@/data/en/champions.json";

export const CURRENT_SET = Number((champions as any).set);
export const SEASON = `set${CURRENT_SET}`;
