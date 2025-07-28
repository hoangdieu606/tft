import { cache } from "react";
import { readFileSync } from "fs";
import { join } from "path";
import {
  Champion,
  Trait,
  Augment,
  Item,
  Guide,
  GenericDataResponse,
  GuidesDataResponse,
} from "./types";

export type DataType =
  | "champions"
  | "traits"
  | "items"
  | "augments"
  | "champions-revival"
  | "traits-revival"
  | "items-revival"
  | "augments-revival"
  | "champions-finally"
  | "traits-finally"
  | "items-finally"
  | "augments-finally"
  | "guides"
  | "guides-finally"
  | "guides-revival";

type DataTypeMap = {
  champions: Champion;
  "champions-revival": Champion;
  "champions-finally": Champion;
  traits: Trait;
  "traits-revival": Trait;
  "traits-finally": Trait;
  items: Item;
  "items-revival": Item;
  "items-finally": Item;
  augments: Augment;
  "augments-revival": Augment;
  "augments-finally": Augment;
  guides: Guide;
  "guides-finally": Guide;
  "guides-revival": Guide;
};

type FetchDataReturn<T extends DataType> = T extends "guides" | "guides-revival"| "guides-finally"
  ? GuidesDataResponse<DataTypeMap[T]> | null
  : GenericDataResponse<DataTypeMap[T]> | null;

function isGuidesDataResponse<T extends DataType>(
  data: unknown,
  type: T
): data is GuidesDataResponse<DataTypeMap[T]> {
  return (
    (type === "guides" || type === "guides-revival"|| type === "guides-finally") &&
    !!data &&
    typeof data === "object" &&
    "guides" in data &&
    Array.isArray((data as Record<string, unknown>).guides) &&
    "status" in data &&
    typeof (data as Record<string, unknown>).status === "string" &&
    "totalGuides" in data &&
    typeof (data as Record<string, unknown>).totalGuides === "number" &&
    "updated" in data &&
    typeof (data as Record<string, unknown>).updated === "string"
  );
}

function isGenericDataResponse<T extends DataType>(
  data: unknown,
  type: T
): data is GenericDataResponse<DataTypeMap[T]> {
  return (
    !["guides", "guides-revival", "guides-finally"].includes(type) &&
    !!data &&
    typeof data === "object" &&
    "set" in data &&
    (typeof (data as Record<string, unknown>).set === "string" ||
      typeof (data as Record<string, unknown>).set === "number") &&
    "version" in data &&
    typeof (data as Record<string, unknown>).version === "string" &&
    "data" in data &&
    Array.isArray((data as Record<string, unknown>).data)
  );
}

export const DataFetcher = cache(
  async <T extends DataType>(type: T): Promise<FetchDataReturn<T>> => {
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

      if (
        isGuidesDataResponse(data, type) ||
        isGenericDataResponse(data, type)
      ) {
        return data as FetchDataReturn<T>;
      }

      console.error(`Cấu trúc dữ liệu ${type} không hợp lệ`);
      return null as FetchDataReturn<T>;
    } catch (error) {
      console.error(`Lỗi khi đọc file ${type}:`, error);
      return null as FetchDataReturn<T>;
    }
  }
);

// Function để lấy thông tin set version
export const getSetVersionInfo = cache(async () => {
  try {
    // Đọc từ file champions.json để lấy metadata
    const filePath = join(
      process.cwd(),
      "public",
      "data",
      "auto",
      "champions.json"
    );
    const fileContent = readFileSync(filePath, "utf-8");
    const data = JSON.parse(fileContent);

    if (
      data &&
      typeof data.set === "number" &&
      typeof data.revivalSet === "number"
    ) {
      return {
        currentSet: data.set,
        revivalSet: data.revivalSet,
        version: data.version || "unknown",
      };
    }

    // Fallback: đọc từ file riêng biệt
    try {
      const setVersionPath = join(
        process.cwd(),
        "public",
        "data",
        "auto",
        "setVersion"
      );
      const revivalSetPath = join(
        process.cwd(),
        "public",
        "data",
        "auto",
        "revivalSet"
      );

      const currentSet = parseInt(readFileSync(setVersionPath, "utf-8").trim());
      const revivalSet = parseInt(readFileSync(revivalSetPath, "utf-8").trim());

      return {
        currentSet,
        revivalSet,
        version: "unknown",
      };
    } catch (fallbackError) {
      console.error("Lỗi khi đọc file fallback:", fallbackError);
      return {
        currentSet: 14,
        revivalSet: 10,
        version: "unknown",
      };
    }
  } catch (error) {
    console.error("Lỗi khi lấy thông tin set version:", error);
    return {
      currentSet: 14,
      revivalSet: 10,
      version: "unknown",
    };
  }
});
