"use client";

import { useState } from "react";
import { ClipboardDocumentIcon } from "@heroicons/react/24/outline";

export default function CopyPrompt({ prompt, vi }: { prompt: string; vi: boolean }) {
  const [status, setStatus] = useState("");
  async function copy() {
    try {
      await navigator.clipboard.writeText(prompt);
      setStatus(vi ? "Đã sao chép" : "Copied");
    } catch {
      setStatus(vi ? "Hãy chọn và sao chép đoạn trên." : "Select and copy the text above.");
    }
  }
  return (
    <div className="space-y-3 rounded-2xl border border-indigo-400/25 bg-indigo-400/5 p-5">
      <p className="whitespace-pre-line select-all">{prompt}</p>
      <div className="flex flex-wrap items-center gap-3 text-sm">
        <button onClick={copy} className="flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 font-bold text-white hover:bg-indigo-500">
          <ClipboardDocumentIcon className="size-5" />
          {vi ? "Sao chép câu hỏi" : "Copy prompt"}
        </button>
        <span role="status">{status}</span>
      </div>
    </div>
  );
}
