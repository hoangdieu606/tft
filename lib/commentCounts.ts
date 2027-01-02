import { createClient } from "@supabase/supabase-js";
import { unstable_cache } from "next/cache";

export const getCommentCounts = unstable_cache(
  async (): Promise<Record<string, number>> => {
    if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) return {};
    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
    );
    const { data, error } = await supabase.rpc("tft_comment_counts");
    if (error || !data) {
      console.error("getCommentCounts:", error);
      return {};
    }
    return Object.fromEntries(
      (data as { page_key: string; total: number }[]).map((r) => [
        r.page_key,
        Number(r.total),
      ])
    );
  },
  ["tft-comment-counts"],
  { revalidate: 60 } // số bình luận cập nhật tối đa sau 60 giây
);