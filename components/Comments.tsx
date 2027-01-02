"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { User } from "@supabase/supabase-js";
import { supabase } from "@/lib/supabase";

const MAX_LEN = 1000;
const FALLBACK_AVATAR = "/assets/images/icon-unknown.png";
const GRADIENT_BTN =
  "rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 px-5 py-2 text-sm font-semibold text-white shadow-lg shadow-purple-950/40 transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50";

const REACTIONS = [
  { type: "like", emoji: "👍", label: "Thích", code: "1f44d" },
  { type: "love", emoji: "❤️", label: "Yêu thích", code: "2764_fe0f" },
  { type: "care", emoji: "🥰", label: "Thương thương", code: "1f970" },
  { type: "haha", emoji: "😆", label: "Haha", code: "1f606" },
  { type: "wow", emoji: "😮", label: "Wow", code: "1f62e" },
  { type: "sad", emoji: "😢", label: "Buồn", code: "1f622" },
  { type: "angry", emoji: "😡", label: "Phẫn nộ", code: "1f621" },
] as const;
type ReactionType = (typeof REACTIONS)[number]["type"];

const animatedUrl = (code: string) => `/assets/reactions/${code}.webp`;

function AnimatedEmoji({
  code,
  emoji,
  className,
}: {
  code: string;
  emoji: string;
  className?: string;
}) {
  const [failed, setFailed] = useState(false);
  if (failed) {
    return (
      <span
        className={`inline-block text-center leading-none ${className ?? ""}`}
      >
        {emoji}
      </span>
    );
  }
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={animatedUrl(code)}
      alt={emoji}
      draggable={false}
      onError={() => setFailed(true)}
      className={`max-w-none shrink-0 object-contain ${className ?? ""}`}
    />
  );
}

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
  tft_comment_reactions: {
    comment_id?: string;
    user_id: string;
    type: ReactionType;
  }[];
};

function timeAgo(iso: string) {
  const s = Math.max(
    1,
    Math.floor((Date.now() - new Date(iso).getTime()) / 1000),
  );
  if (s < 60) return "vừa xong";
  const m = Math.floor(s / 60);
  if (m < 60) return `${m} phút trước`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h} giờ trước`;
  const d = Math.floor(h / 24);
  if (d < 30) return `${d} ngày trước`;
  const mo = Math.floor(d / 30);
  if (mo < 12) return `${mo} tháng trước`;
  return `${Math.floor(mo / 12)} năm trước`;
}

/* ---------- Ô nhập dùng chung cho bình luận và trả lời ---------- */
function Composer({
  avatar,
  placeholder,
  submitLabel,
  note,
  autoFocus,
  onSubmit,
  onCancel,
}: {
  avatar: string;
  placeholder: string;
  submitLabel: string;
  note?: string;
  autoFocus?: boolean;
  onSubmit: (content: string) => Promise<boolean>;
  onCancel?: () => void;
}) {
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);

  const handle = async () => {
    const content = text.trim();
    if (!content || busy) return;
    setBusy(true);
    const ok = await onSubmit(content);
    setBusy(false);
    if (ok) setText("");
  };

  return (
    <div className="flex gap-3">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={avatar}
        alt=""
        referrerPolicy="no-referrer"
        className="h-9 w-9 shrink-0 rounded-full object-cover"
      />
      <div className="min-w-0 flex-1">
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          maxLength={MAX_LEN}
          rows={3}
          autoFocus={autoFocus}
          placeholder={placeholder}
          className="w-full resize-y rounded-xl border border-white/10 bg-white/5 p-3 text-sm text-white outline-none transition placeholder:text-gray-500 focus:border-purple-500 focus:ring-2 focus:ring-purple-500/30"
        />
        <div className="mt-2 flex items-center justify-between gap-3">
          <span className="text-xs text-gray-500">
            {text.length}/{MAX_LEN}
          </span>
          <div className="flex items-center gap-2">
            {onCancel && (
              <button
                type="button"
                onClick={onCancel}
                className="px-3 py-2 text-sm font-medium text-gray-400 hover:text-white"
              >
                Hủy
              </button>
            )}
            <button
              type="button"
              onClick={handle}
              disabled={busy || !text.trim()}
              className={GRADIENT_BTN}
            >
              {submitLabel}
            </button>
          </div>
        </div>
        {note && <p className="mt-2 text-xs text-gray-500">{note}</p>}
      </div>
    </div>
  );
}

/* ---------- Component chính ---------- */
export default function Comments({ pageKey }: { pageKey: string }) {
  if (!supabase) return null;
  return <CommentThread pageKey={pageKey} supabase={supabase} />;
}

function CommentThread({ pageKey, supabase }: {
  pageKey: string;
  supabase: NonNullable<typeof import("@/lib/supabase").supabase>;
}) {
  const [user, setUser] = useState<User | null>(null);
  const [rows, setRows] = useState<Row[]>([]);
  const [replyTo, setReplyTo] = useState<string | null>(null);
  const [pickerId, setPickerId] = useState<string | null>(null);

  const pressTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const longPressed = useRef(false);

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
  }, [pageKey, supabase]);

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => setUser(data.user));
    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) =>
      setUser(s?.user ?? null),
    );
    load();
    return () => sub.subscription.unsubscribe();
  }, [load, supabase]);

  // Chạm ra ngoài thì đóng bảng chọn cảm xúc
  useEffect(() => {
    const close = (e: PointerEvent) => {
      const root = (e.target as HTMLElement).closest("[data-reaction-root]");
      const id = root?.getAttribute("data-reaction-root");
      setPickerId((cur) => (id && id === cur ? cur : null));
    };
    document.addEventListener("pointerdown", close);
    return () => document.removeEventListener("pointerdown", close);
  }, []);

  const login = () =>
    supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: window.location.href },
    });

  const logout = () => supabase.auth.signOut();

  const post = async (content: string, parentId: string | null) => {
    if (!user) return false;
    const { error } = await supabase.from("tft_comments").insert({
      page_key: pageKey,
      user_id: user.id,
      parent_id: parentId,
      content,
    });
    if (error) {
      console.error("insert comment:", error);
      return false;
    }
    await load();
    return true;
  };

  const remove = async (id: string) => {
    await supabase.from("tft_comments").delete().eq("id", id);
    load();
  };

  const react = async (c: Row, type: ReactionType) => {
    setPickerId(null);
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

  // Nhấn giữ (cảm ứng) để mở bảng cảm xúc
  const startPress = (e: React.PointerEvent, id: string) => {
    longPressed.current = false;
    if (e.pointerType === "mouse") return;
    cancelPress();
    pressTimer.current = setTimeout(() => {
      longPressed.current = true;
      setPickerId(id);
    }, 400);
  };
  const cancelPress = () => {
    if (pressTimer.current) clearTimeout(pressTimer.current);
    pressTimer.current = null;
  };

  const meta = user?.user_metadata;
  const myAvatar = meta?.avatar_url || meta?.picture || FALLBACK_AVATAR;

  const roots = rows.filter((r) => !r.parent_id);
  const repliesOf = (id: string) =>
    rows.filter((r) => r.parent_id === id).reverse();

  const renderItem = (c: Row, isReply = false) => {
    const mine = user
      ? c.tft_comment_reactions.find((r) => r.user_id === user.id)
      : null;
    const current = REACTIONS.find((r) => r.type === mine?.type);
    const counts = REACTIONS.map((r) => ({
      ...r,
      n: c.tft_comment_reactions.filter((x) => x.type === r.type).length,
    })).filter((r) => r.n > 0);

    return (
      <div key={c.id} className="flex gap-3">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={c.tft_profiles?.avatar_url || FALLBACK_AVATAR}
          alt=""
          referrerPolicy="no-referrer"
          className={`shrink-0 rounded-full object-cover ${isReply ? "h-7 w-7" : "h-9 w-9"}`}
        />
        <div className="min-w-0 flex-1">
          {/* Bong bóng rộng hết chiều ngang */}
          <div className="w-full rounded-2xl bg-white/3 px-4 py-3">
            <div className="flex flex-wrap items-baseline gap-x-2">
              <span className="text-sm font-semibold text-white">
                {c.tft_profiles?.display_name || "Ẩn danh"}
              </span>
              <span className="text-xs text-gray-500">
                {timeAgo(c.created_at)}
              </span>
            </div>
            <p className="mt-1 whitespace-pre-wrap break-words text-sm text-gray-200">
              {c.content}
            </p>
          </div>

          {counts.length > 0 && (
            <div className="mt-1.5 flex flex-wrap gap-1 px-1">
              {counts.map((r) => (
                <span
                  key={r.type}
                  title={r.label}
                  className="rounded-full bg-white/5 px-1.5 py-0.5 text-xs"
                >
                  {r.emoji} {r.n}
                </span>
              ))}
            </div>
          )}

          <div className="mt-1 flex items-center gap-4 px-1 text-xs font-medium text-gray-400">
            {/* Nút Thích + bảng cảm xúc */}
            <div
              className="relative"
              data-reaction-root={c.id}
              onPointerEnter={(e) => {
                if (e.pointerType === "mouse") setPickerId(c.id);
              }}
              onPointerLeave={(e) => {
                if (e.pointerType === "mouse")
                  setPickerId((cur) => (cur === c.id ? null : cur));
              }}
            >
              <button
                type="button"
                className={`select-none py-1.5 [-webkit-touch-callout:none] [touch-action:manipulation] ${
                  current ? "font-semibold text-purple-400" : "hover:text-white"
                }`}
                onPointerDown={(e) => startPress(e, c.id)}
                onPointerUp={cancelPress}
                onPointerLeave={cancelPress}
                onPointerCancel={cancelPress}
                onContextMenu={(e) => e.preventDefault()}
                onClick={() => {
                  if (longPressed.current) {
                    longPressed.current = false;
                    return;
                  }
                  react(c, current ? current.type : "like");
                }}
              >
                {current ? `${current.emoji} ${current.label}` : "Thích"}
              </button>

              {pickerId === c.id && (
                <div className="absolute bottom-full left-0 z-20 w-max pb-1">
                  <div className="flex w-max gap-0.5 rounded-full border border-white/10 bg-slate-950 p-1 shadow-xl">
                    {REACTIONS.map((r, i) => (
                      <button
                        key={r.type}
                        type="button"
                        title={r.label}
                        onClick={() => react(c, r.type)}
                        style={{ animationDelay: `${i * 40}ms` }}
                        className="reaction-pop shrink-0 origin-bottom p-0.5 transition-transform duration-150 hover:-translate-y-1 hover:scale-125 active:scale-125"
                      >
                        <AnimatedEmoji
                          code={r.code}
                          emoji={r.emoji}
                          className="h-7 w-7 sm:h-10 sm:w-10"
                        />
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {!isReply && (
              <button
                type="button"
                className="py-1.5 hover:text-white"
                onClick={() =>
                  user ? setReplyTo(replyTo === c.id ? null : c.id) : login()
                }
              >
                Trả lời
              </button>
            )}
            {user?.id === c.user_id && (
              <button
                type="button"
                className="py-1.5 hover:text-red-400"
                onClick={() => remove(c.id)}
              >
                Xóa
              </button>
            )}
          </div>

          {/* Ô trả lời ngay dưới bình luận */}
          {replyTo === c.id && user && (
            <div className="mt-3 border-l-2 border-purple-500/40 pl-3">
              <Composer
                avatar={myAvatar}
                placeholder="Viết câu trả lời..."
                submitLabel="Trả lời"
                autoFocus
                onCancel={() => setReplyTo(null)}
                onSubmit={async (content) => {
                  const ok = await post(content, c.id);
                  if (ok) setReplyTo(null);
                  return ok;
                }}
              />
            </div>
          )}

          {/* Danh sách trả lời */}
          {!isReply && repliesOf(c.id).length > 0 && (
            <div className="mt-3 space-y-3 border-l-2 border-white/10 pl-3">
              {repliesOf(c.id).map((r) => renderItem(r, true))}
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <section className="mt-8 rounded-2xl bg-black/20 p-4 sm:p-6">
      <div className="mb-4 flex items-center justify-between gap-3">
        <h3 className="text-lg font-bold text-white">
          Bình luận ({rows.length})
        </h3>
        {user && (
          <button
            type="button"
            onClick={logout}
            className="text-xs text-gray-400 underline hover:text-white"
          >
            Đăng xuất
          </button>
        )}
      </div>

      {user ? (
        <Composer
          avatar={myAvatar}
          placeholder="Chia sẻ suy nghĩ của bạn..."
          submitLabel="Gửi"
          note="Tên và ảnh đại diện Google của bạn sẽ hiển thị công khai cùng bình luận."
          onSubmit={(content) => post(content, null)}
        />
      ) : (
        <button
          type="button"
          onClick={login}
          className={`${GRADIENT_BTN} w-full sm:w-auto`}
        >
          Đăng nhập bằng Google để bình luận
        </button>
      )}

      <div className="mt-6 space-y-5">{roots.map((c) => renderItem(c))}</div>
      {roots.length === 0 && (
        <p className="mt-4 text-sm text-gray-500">Chưa có bình luận nào.</p>
      )}
    </section>
  );
}
