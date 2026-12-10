"use client";

import { useCallback, useEffect, useState } from "react";
import type { User } from "@supabase/supabase-js";
import { supabase } from "@/lib/supabase";

const REACTIONS = [
  { type: "like", emoji: "👍", label: "Thích" },
  { type: "love", emoji: "❤️", label: "Yêu thích" },
  { type: "care", emoji: "🥰", label: "Thương thương" },
  { type: "haha", emoji: "😆", label: "Haha" },
  { type: "wow", emoji: "😮", label: "Wow" },
  { type: "sad", emoji: "😢", label: "Buồn" },
  { type: "angry", emoji: "😡", label: "Phẫn nộ" },
] as const;
type ReactionType = (typeof REACTIONS)[number]["type"];

type Row = {
  id: string;
  user_id: string;
  parent_id: string | null;
  content: string;
  created_at: string;
  tft_profiles: {
    display_name: string | null;
    avatar_url: string | null;
  } | null;
  tft_comment_reactions: { user_id: string; type: ReactionType }[];
};

export default function Comments({ pageKey }: { pageKey: string }) {
  const [user, setUser] = useState<User | null>(null);
  const [rows, setRows] = useState<Row[]>([]);
  const [text, setText] = useState("");
  const [replyTo, setReplyTo] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    const { data: comments, error } = await supabase
      .from("tft_comments")
      .select("id,user_id,parent_id,content,created_at")
      .eq("page_key", pageKey)
      .order("created_at", { ascending: false })
      .limit(200);

    if (error) {
      console.error("load comments:", error);
      return;
    }
    if (!comments?.length) {
      setRows([]);
      return;
    }

    const ids = comments.map((c) => c.id);
    const userIds = [...new Set(comments.map((c) => c.user_id))];

    const [profilesRes, reactionsRes] = await Promise.all([
      supabase
        .from("tft_profiles")
        .select("id,display_name,avatar_url")
        .in("id", userIds),
      supabase
        .from("tft_comment_reactions")
        .select("comment_id,user_id,type")
        .in("comment_id", ids),
    ]);
    if (profilesRes.error) console.error("load profiles:", profilesRes.error);
    if (reactionsRes.error)
      console.error("load reactions:", reactionsRes.error);

    const profileMap = new Map((profilesRes.data ?? []).map((p) => [p.id, p]));
    setRows(
      comments.map((c) => ({
        ...c,
        tft_profiles: profileMap.get(c.user_id) ?? null,
        tft_comment_reactions: (reactionsRes.data ?? []).filter(
          (r) => r.comment_id === c.id,
        ),
      })) as Row[],
    );
  }, [pageKey]);

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => setUser(data.user));
    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) =>
      setUser(s?.user ?? null),
    );
    load();
    return () => sub.subscription.unsubscribe();
  }, [load]);

  const login = () =>
    supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: window.location.href },
    });

  const logout = () => supabase.auth.signOut();

  const submit = async () => {
    const content = text.trim();
    if (!user || !content || busy) return;
    setBusy(true);
    const { error } = await supabase.from("tft_comments").insert({
      page_key: pageKey,
      user_id: user.id,
      parent_id: replyTo,
      content,
    });
    if (!error) {
      setText("");
      setReplyTo(null);
      await load();
    }
    setBusy(false);
  };

  const remove = async (id: string) => {
    await supabase.from("tft_comments").delete().eq("id", id);
    load();
  };

  const react = async (c: Row, type: ReactionType) => {
    if (!user) return login();
    const mine = c.tft_comment_reactions.find((r) => r.user_id === user.id);
    if (mine?.type === type) {
      await supabase
        .from("tft_comment_reactions")
        .delete()
        .match({ comment_id: c.id, user_id: user.id });
    } else {
      await supabase
        .from("tft_comment_reactions")
        .upsert({ comment_id: c.id, user_id: user.id, type });
    }
    load();
  };

  const roots = rows.filter((r) => !r.parent_id);
  const repliesOf = (id: string) =>
    rows.filter((r) => r.parent_id === id).reverse();

  const renderItem = (c: Row, isReply = false) => {
    const mine = user
      ? c.tft_comment_reactions.find((r) => r.user_id === user.id)
      : null;
    const counts = REACTIONS.map((r) => ({
      ...r,
      n: c.tft_comment_reactions.filter((x) => x.type === r.type).length,
    })).filter((r) => r.n > 0);
    const current = REACTIONS.find((r) => r.type === mine?.type);

    return (
      <div
        key={c.id}
        className={`flex gap-3 ${isReply ? "ml-10 mt-3" : "mt-5"}`}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={c.tft_profiles?.avatar_url || "/assets/images/icon-unknown.png"}
          alt=""
          referrerPolicy="no-referrer"
          className="h-9 w-9 shrink-0 rounded-full object-cover"
        />
        <div className="min-w-0 flex-1">
          <div className="inline-block max-w-full rounded-2xl bg-white/10 px-3 py-2">
            <div className="text-sm font-semibold">
              {c.tft_profiles?.display_name || "Ẩn danh"}
            </div>
            <div className="whitespace-pre-wrap break-words text-sm">
              {c.content}
            </div>
          </div>

          {counts.length > 0 && (
            <div className="mt-1 flex items-center gap-1 text-xs">
              {counts.map((r) => (
                <span key={r.type} title={r.label}>
                  {r.emoji}
                  {r.n}
                </span>
              ))}
            </div>
          )}

          <div className="mt-1 flex items-center gap-4 text-xs text-gray-400">
            <div className="group relative">
              <button
                onClick={() => react(c, current ? current.type : "like")}
                className={
                  current ? "font-semibold text-yellow-400" : "hover:underline"
                }
              >
                {current ? current.label : "Thích"}
              </button>
              <div className="absolute bottom-full left-0 hidden gap-1 rounded-full bg-neutral-800 p-1 shadow-lg group-hover:flex">
                {REACTIONS.map((r) => (
                  <button
                    key={r.type}
                    title={r.label}
                    onClick={() => react(c, r.type)}
                    className="text-xl transition-transform hover:scale-125"
                  >
                    {r.emoji}
                  </button>
                ))}
              </div>
            </div>
            {!isReply && (
              <button
                className="hover:underline"
                onClick={() => setReplyTo(c.id)}
              >
                Trả lời
              </button>
            )}
            {user?.id === c.user_id && (
              <button className="hover:underline" onClick={() => remove(c.id)}>
                Xóa
              </button>
            )}
            <span>{new Date(c.created_at).toLocaleString("vi-VN")}</span>
          </div>

          {!isReply && repliesOf(c.id).map((r) => renderItem(r, true))}
        </div>
      </div>
    );
  };
  const meta = user?.user_metadata;
  const myName = meta?.full_name || meta?.name || user?.email || "";
  const myAvatar =
    meta?.avatar_url || meta?.picture || "/assets/images/icon-unknown.png";
  return (
    <section className="mt-8 rounded-xl bg-black/20 p-4">
      <h3 className="mb-3 text-lg font-bold">Bình luận ({rows.length})</h3>

      {user ? (
        <div>
          <div className="mb-2 flex items-center gap-2">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={myAvatar}
              alt=""
              referrerPolicy="no-referrer"
              className="h-8 w-8 rounded-full object-cover"
            />
            <span className="text-sm font-semibold">{myName}</span>
          </div>
          {replyTo && (
            <div className="mb-1 text-xs text-gray-400">
              Đang trả lời…{" "}
              <button className="underline" onClick={() => setReplyTo(null)}>
                Hủy
              </button>
            </div>
          )}
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            maxLength={2000}
            rows={3}
            placeholder="Viết bình luận..."
            className="w-full rounded-lg bg-white/10 p-3 text-sm outline-none"
          />
          <div className="mt-2 flex items-center justify-between">
            <button
              onClick={logout}
              className="text-xs text-gray-400 underline"
            >
              Đăng xuất
            </button>
            <button
              onClick={submit}
              disabled={busy || !text.trim()}
              className="rounded-lg bg-blue-600 px-4 py-1.5 text-sm font-semibold disabled:opacity-50"
            >
              Gửi
            </button>
          </div>
        </div>
      ) : (
        <button
          onClick={login}
          className="rounded-lg bg-white px-4 py-2 text-sm font-semibold text-black"
        >
          Đăng nhập bằng Google để bình luận
        </button>
      )}

      {roots.map((c) => renderItem(c))}
      {roots.length === 0 && (
        <p className="mt-4 text-sm text-gray-400">Chưa có bình luận nào.</p>
      )}
    </section>
  );
}
