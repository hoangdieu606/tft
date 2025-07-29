import { cache } from "react";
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

type FetchDataReturn<T extends DataType> = T extends
  | "guides"
  | "guides-revival"
  | "guides-finally"
  ? GuidesDataResponse<DataTypeMap[T]> | null
  : GenericDataResponse<DataTypeMap[T]> | null;

function isGuidesDataResponse<T extends DataType>(
  data: unknown,
  type: T
): data is GuidesDataResponse<DataTypeMap[T]> {
  return (
    (type === "guides" ||
      type === "guides-revival" ||
      type === "guides-finally") &&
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
      const response = await fetch(`${process.env.WEB_URL}/data/auto/${type}.json`);
      if (!response.ok) {
        throw new Error(
          `Không thể tải tệp ${type}.json: ${response.statusText}`
        );
      }
      const data = await response.json();

      if (
        isGuidesDataResponse(data, type) ||
        isGenericDataResponse(data, type)
      ) {
        return data as FetchDataReturn<T>;
      }

      console.error(`Cấu trúc dữ liệu ${type} không hợp lệ`);
      return null as FetchDataReturn<T>;
    } catch (error) {
      console.error(`Lỗi khi tải file ${type}:`, error);
      return null as FetchDataReturn<T>;
    }
  }
);

// Function để lấy thông tin set version
export const getSetVersionInfo = cache(async () => {
  try {
    const response = await fetch(`${process.env.WEB_URL}/data/auto/champions.json`);
    if (!response.ok) {
      throw new Error(
        `Không thể tải tệp champions.json: ${response.statusText}`
      );
    }
    const data = await response.json();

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

    console.error("Cấu trúc dữ liệu champions.json không hợp lệ");
    return {
      currentSet: 14,
      revivalSet: 10,
      version: "unknown",
    };
  } catch (error) {
    console.error("Lỗi khi lấy thông tin set version:", error);
    return {
      currentSet: 14,
      revivalSet: 10,
      version: "unknown",
    };
  }
});
