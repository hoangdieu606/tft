"use client";

import { useEffect, useState } from "react";
import { ArrowLongUpIcon } from "@heroicons/react/24/outline";
import Image from "next/image";

interface RankCutoffProps {
  region: string;
}

interface CutoffData {
  challengerCutoff: number | null;
  grandmasterCutoff: number | null;
}

export default function RankCutoff({ region }: RankCutoffProps) {
  const [cutoffs, setCutoffs] = useState<CutoffData | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchData() {
      setError(null);
      try {
        const response = await fetch(`/api/rank-cutoffs?region=${region}`, {
          next: { revalidate: 3600 }, // Cache 1 tiếng
        });
        if (!response.ok) {
          throw new Error(`Failed to fetch rank cutoffs: ${response.statusText}`);
        }
        const result = await response.json();
        if (result.error) {
          throw new Error(result.error);
        }
        setCutoffs(result);
      } catch (err: any) {
        setError(err.message);
      }
    }
    fetchData();
  }, [region]);

  if (error) {
    return <p className="text-red-500">Lỗi: {error}</p>;
  }

  if (!cutoffs) {
    return null; // Suspense fallback sẽ hiển thị
  }

  const { challengerCutoff, grandmasterCutoff } = cutoffs;

  return (
    <div className="flex gap-2 justify-center">
      {grandmasterCutoff !== null && (
        <div className="flex gap-1 px-2 py-1 items-center">
          <Image
            src="/assets/images/grandmaster_solo.avif"
            alt="grandmaster logo"
            width={30}
            height={30}
          />
          <span>
            <span className="font-semibold bg-gradient-to-r from-purple-500 to-blue-500 text-transparent bg-clip-text">
              {grandmasterCutoff}
            </span>{" "}
            LP
          </span>
          <ArrowLongUpIcon className="h-4 w-4" />
        </div>
      )}
      {challengerCutoff !== null && (
        <div className="flex gap-1 px-2 py-1 items-center">
          <Image
            src="/assets/images/challenger_solo.avif"
            alt="challenger logo"
            width={30}
            height={30}
          />
          <span>
            <span className="font-semibold bg-gradient-to-r from-purple-500 to-blue-500 text-transparent bg-clip-text">
              {challengerCutoff}
            </span>{" "}
            LP
          </span>
          <ArrowLongUpIcon className="h-4 w-4" />
        </div>
      )}
      {(grandmasterCutoff === null || challengerCutoff === null) && (
        <p className="text-red-500">Không thể lấy dữ liệu điểm chuẩn</p>
      )}
    </div>
  );
}