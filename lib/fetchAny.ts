import { cache } from "react";
import { readFileSync } from "fs";
import { join } from "path";

export const FetchAny = cache(
  async (type: string): Promise<any | null> => {
    try {
      const filePath = join(
        process.cwd(),
        "public",
        "data",
        "auto",
        `${type}.json`
      );
      const fileContent = readFileSync(filePath, "utf-8");
      const data = JSON.parse(fileContent);
      return data;
    } catch (error) {
      console.error(`Lỗi khi đọc file ${type}:`, error);
      return null;
    }
  }
);