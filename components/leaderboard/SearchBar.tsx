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

  return (
    <div className="w-full sm:w-80">
      <form
        role="search"
        onSubmit={(e) => {
          e.preventDefault();
          if (!isLoading) handleSearch();
        }}
        className="flex items-center bg-[#0A0D18] border border-[#262C47] focus-within:border-teal-400 rounded-xl overflow-hidden text-white transition-colors"
      >
        <div className="relative shrink-0 border-r border-[#262C47]">
          <select
            aria-label="Chọn khu vực"
            value={selectedRegion}
            onChange={(e) => setSelectedRegion(e.target.value as Region)}
            className="appearance-none bg-[#121526] hover:bg-[#191D34] text-teal-400 font-bold text-sm pl-3.5 pr-7 py-2.5 outline-none cursor-pointer"
          >
            {regions.map((r) => (
              <option key={r.id} value={r.id} className="bg-slate-950 text-gray-100">
                {r.id.toUpperCase()}
              </option>
            ))}
          </select>
          <svg className="absolute right-2 top-1/2 -translate-y-1/2 w-3 h-3 text-teal-400 pointer-events-none" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
            <path d="M2 4l4 4 4-4" />
          </svg>
        </div>
        <button type="submit" aria-label="Tìm kiếm" className="pl-3 text-slate-400 hover:text-teal-400">
          {isLoading ? (
            <span className="block w-4 h-4 rounded-full border-2 border-teal-400 border-t-transparent animate-spin" />
          ) : (
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden>
              <circle cx="11" cy="11" r="7" />
              <path d="M20 20l-4-4" />
            </svg>
          )}
        </button>
        <input
          type="text"
          enterKeyHint="search"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          aria-label="Tên người chơi và tag"
          placeholder="Tìm người chơi #Tag..."
          className="min-w-0 flex-1 bg-transparent px-2.5 py-2.5 text-sm placeholder-slate-500 outline-none"
        />
      </form>
      {error && <p role="alert" className="mt-2 text-rose-400 text-sm">{error}</p>}
    </div>
  );
}
