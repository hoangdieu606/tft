// components/SearchBar.tsx
"use client";

import { useState, useEffect } from "react";
import { useRouter } from "@/i18n/navigation";

type Region =
  | "vn"
  | "na"
  | "kr"
  | "br"
  | "lan"
  | "las"
  | "jp"
  | "eune"
  | "euw"
  | "tr"
  | "me"
  | "ru"
  | "oce"
  | "sg"
  | "tw";

interface RegionOption {
  id: Region;
  name: string;
}

const regions: RegionOption[] = [
  { id: "vn", name: "Việt Nam" },
  { id: "na", name: "Bắc Mỹ" },
  { id: "kr", name: "Hàn Quốc" },
  { id: "br", name: "Brazil" },
  { id: "lan", name: "Nam Mỹ Latin" },
  { id: "las", name: "Bắc Mỹ Latin" },
  { id: "jp", name: "Nhật Bản" },
  { id: "eune", name: "Đông Âu" },
  { id: "euw", name: "Tây Âu" },
  { id: "tr", name: "Thổ Nhĩ Kỳ" },
  { id: "me", name: "Trung Đông" },
  { id: "ru", name: "Nga" },
  { id: "oce", name: "Châu Đại Dương" },
  { id: "sg", name: "Singapore" },
  { id: "tw", name: "Đài Loan" },
];

interface SearchBarProps {
  region?: string;
}

export default function SearchBar({ region = "vn" }: SearchBarProps) {
  const [input, setInput] = useState("");
  const [selectedRegion, setSelectedRegion] = useState<Region>(
    region as Region
  );
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false); // Thêm trạng thái loading
  const router = useRouter();

  // Đồng bộ selectedRegion với prop region khi region thay đổi
  useEffect(() => {
    if (regions.some((r) => r.id === region) && region !== selectedRegion) {
      setSelectedRegion(region as Region);
    }
  }, [region]);

  const fetchPuuid = async (
    gameName: string,
    tagLine: string,
    region: Region
  ) => {
    const url = `/api/get-puuid?gameName=${encodeURIComponent(
      gameName
    )}&tagLine=${encodeURIComponent(tagLine)}&region=${region}`;
    const response = await fetch(url);

    if (!response.ok) {
      if (response.status === 404) {
        throw new Error(`Không tìm thấy người chơi ${gameName}#${tagLine} ở khu vực ${region.toUpperCase()}.`);
      }
      const body = await response.json().catch(() => null);
      throw new Error(`Không tra cứu được (mã ${response.status}). ${body?.error ?? ""}`);
    }

    const data = await response.json();
    return data.puuid;
  };

  const handleSearch = async () => {
    setError(null);
    setIsLoading(true); // Bắt đầu trạng thái loading

    const [gameName, tagLine] = input.split("#").map((s) => s.trim());

    if (!gameName || !tagLine) {
      setError(
        "Vui lòng nhập đúng định dạng: gameName#tagLine (ví dụ: TLN Asta1#0497)"
      );
      setIsLoading(false);
      return;
    }

    try {
      const puuid = await fetchPuuid(gameName, tagLine, selectedRegion);
      router.push(`/matches/${selectedRegion}/${puuid}`);
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Không tìm thấy người chơi";
      setError(message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      handleSearch();
    }
  };

  return (
    <div className="flex flex-col gap-4 justify-center items-center py-4">
      <div className="flex w-full max-w-lg space-x-2 relative rounded-md bg-slate-950 text-gray-100 overflow-hidden">
        <select
          value={selectedRegion}
          onChange={(e) => setSelectedRegion(e.target.value as Region)}
          className="p-2 focus:outline-none w-18 bg-gradient-to-r from-blue-500 to-purple-500 text-transparent bg-clip-text font-black cursor-pointer"
        >
          {regions.map((region) => (
            <option
              key={region.id}
              value={region.id}
              className="bg-slate-950 text-gray-100"
            >
              {region.id.toUpperCase()}
            </option>
          ))}
        </select>
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Search Player#Tag"
          className="grow p-2 placeholder-gray-500 focus:outline-none text-center"
        />
        <button
          onClick={handleSearch}
          className="w-18 p-2 bg-gradient-to-r from-blue-500 to-purple-500 transition-colors"
          disabled={isLoading} // Vô hiệu hóa button khi loading
        >
          {isLoading ? "Đang tải..." : "Search"}
        </button>
      </div>
      {isLoading && (
        <div className="flex items-center gap-2 text-blue-500">
          <span className="animate-spin">⏳</span> Đang xử lý vui lòng đợi...
        </div>
      )}
      {error && <p className="mt-2 text-red-500 text-sm">{error}</p>}
    </div>
  );
}
