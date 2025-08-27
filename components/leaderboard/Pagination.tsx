"use client";

import { useRouter } from "@/i18n/navigation";
import { useSearchParams } from "next/navigation";
import { useCallback } from "react";

interface PaginationProps {
  totalEntries: number;
  currentPage: number;
  entriesPerPage?: number;
}

export default function Pagination({
  totalEntries,
  currentPage,
  entriesPerPage = 10,
}: PaginationProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  
  const totalPages = Math.ceil(totalEntries / entriesPerPage);
  const maxVisiblePages = 5; // Số nút trang tối đa hiển thị

  const handlePageChange = useCallback(
    (page: number) => {
      const params = new URLSearchParams(searchParams);
      params.set("page", page.toString());
      router.push(`/leaderboard?${params.toString()}`);
    },
    [router, searchParams]
  );

  // Tính toán các trang hiển thị
  const pageNumbers = [];
  const startPage = Math.max(1, currentPage - Math.floor(maxVisiblePages / 2));
  const endPage = Math.min(totalPages, startPage + maxVisiblePages - 1);

  for (let i = startPage; i <= endPage; i++) {
    pageNumbers.push(i);
  }

  return (
    <div className="flex mt-4">
      <nav className="inline-flex space-x-2 m-auto">
        <button
          onClick={() => handlePageChange(currentPage - 1)}
          disabled={currentPage === 1}
          className={`px-3 py-1 rounded ${
            currentPage === 1
              ? " text-gray-500 cursor-not-allowed"
              : "bg-slate-950 text-white hover:bg-gradient-to-r from-[#657FFF] to-[#906EFF]"
          }`}
        >
          Previous
        </button>
        {startPage > 1 && (
          <>
            <button
              onClick={() => handlePageChange(1)}
              className="px-3 py-1 rounded bg-slate-950 text-white hover:bg-gradient-to-r from-[#657FFF] to-[#906EFF]"
            >
              1
            </button>
            {startPage > 2 && <span className="px-3 py-1">...</span>}
          </>
        )}
        {pageNumbers.map((page) => (
          <button
            key={page}
            onClick={() => handlePageChange(page)}
            className={`px-3 py-1 rounded ${
              page === currentPage
                ? "bg-gradient-to-r from-[#657FFF] to-[#906EFF] text-white"
                : "bg-slate-950 text-white hover:bg-gradient-to-r from-[#657FFF] to-[#906EFF]"
            }`}
          >
            {page}
          </button>
        ))}
        {endPage < totalPages && (
          <>
            {endPage < totalPages - 1 && <span className="px-3 py-1">...</span>}
            <button
              onClick={() => handlePageChange(totalPages)}
              className="px-3 py-1 rounded bg-slate-950 text-white hover:bg-gradient-to-r from-[#657FFF] to-[#906EFF]"
            >
              {totalPages}
            </button>
          </>
        )}
        <button
          onClick={() => handlePageChange(currentPage + 1)}
          disabled={currentPage === totalPages}
          className={`px-3 py-1 rounded ${
            currentPage === totalPages
              ? " text-gray-500 cursor-not-allowed"
              : "bg-slate-950 text-white hover:bg-gradient-to-r from-[#657FFF] to-[#906EFF]"
          }`}
        >
          Next
        </button>
      </nav>
    </div>
  );
}