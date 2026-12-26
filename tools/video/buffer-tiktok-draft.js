const fs = require("node:fs/promises");
const path = require("node:path");

const GRAPHQL = "https://api.buffer.com";
const UPLOAD = "https://uploads.buffer.com/uploads";
const SIZE_LIMIT = 100 * 1024 * 1024;

async function jsonRequest(fetchImpl, url, options, label, status) {
  const response = await fetchImpl(url, {
    ...options, redirect: "error", signal: AbortSignal.timeout(120_000),
  });
  if (!response.ok || (status && response.status !== status)) {
    throw new Error(label + " trả HTTP " + response.status + ".");
  }
  return response.json();
}

function nextSlot(tier, runCreatedAt) {
  if (tier !== "easy" && tier !== "medium") throw new Error("Chỉ hỗ trợ Easy/Medium.");
  if (!runCreatedAt) throw new Error("Thiếu thời điểm tạo GitHub run.");
  const timestamp = Date.parse(runCreatedAt);
  if (!Number.isFinite(timestamp)) throw new Error("Thời điểm tạo GitHub run không hợp lệ.");
  const localTomorrow = new Date(timestamp + (24 + 7) * 3_600_000);
  localTomorrow.setUTCHours(tier === "easy" ? 1 : 13, 0, 0, 0);
  return localTomorrow.toISOString(); // 01:00/13:00 UTC = 08:00/20:00 ở Việt Nam
}

async function sendDraft({ file, token, channelId, dueAt, fetchImpl = fetch }) {
  if (!token) throw new Error("Thiếu GitHub secret BUFFER_API_KEY.");
  const auth = { Authorization: "Bearer " + token };
  async function gql(query, variables) {
    const { data, errors } = await jsonRequest(fetchImpl, GRAPHQL, {
      method: "POST", headers: { ...auth, "Content-Type": "application/json" },
      body: JSON.stringify({ query, variables }),
    }, "Buffer API");
    if (errors?.length || !data) throw new Error("Buffer API từ chối yêu cầu. Kiểm tra quyền của API key.");
    return data;
  }
  const fileInfo = await fs.stat(file);
  if (!fileInfo.isFile() || fileInfo.size === 0 || fileInfo.size > SIZE_LIMIT ||
      path.extname(file).toLowerCase() !== ".mp4") {
    throw new Error("Cần một file MP4 không rỗng, tối đa 100 MB.");
  }
  const caption = await fs.readFile(file + ".caption.txt", "utf8").catch((err) => {
    if (err.code !== "ENOENT") throw err;
    throw new Error("Thiếu mô tả YouTube đi kèm MP4; chưa gửi gì cho Buffer.");
  });
  if (!caption.trim()) throw new Error("Mô tả YouTube trống; chưa gửi gì cho Buffer.");
  const account = await gql("query { account { organizations { id } } }");
  const candidates = [];
  for (const { id: org } of account.account?.organizations || []) {
    const literal = JSON.stringify(org);
    const { channels } = await gql("query { channels(input: { organizationId: " + literal +
      " }) { id service } }");
    for (const channel of channels || []) {
      if (channel.service.toLowerCase() === "tiktok" && (!channelId || channel.id === channelId)) {
        candidates.push({ id: channel.id, org });
      }
    }
  }
  if (candidates.length !== 1) {
    throw new Error(candidates.length
      ? "Có nhiều kênh TikTok: đặt GitHub variable BUFFER_TIKTOK_CHANNEL_ID_EN để chọn đúng kênh."
      : "Không tìm thấy kênh TikTok phù hợp trong Buffer. Kiểm tra kết nối và ID kênh.");
  }
  const [{ id, org }] = candidates;
  if (dueAt) {
    // Dùng cùng khung giờ khi rerun; dừng trước upload nếu Buffer đã có bài.
    const date = JSON.stringify(dueAt);
    const { posts } = await gql("query { posts(first: 10, input: { organizationId: " +
      JSON.stringify(org) + ", filter: { channelIds: [" + JSON.stringify(id) +
      "], dueAt: { start: " + date + ", end: " + date +
      " } } }) { edges { node { id status } } } }");
    if (!Array.isArray(posts?.edges)) throw new Error("Không kiểm tra được hàng chờ Buffer.");
    if (posts.edges.length) {
      const existing = posts.edges[0].node;
      if (!["scheduled", "sending", "sent"].includes(existing?.status)) {
        throw new Error("Khung giờ đã có bài cần kiểm tra trong Buffer; không tạo bài mới.");
      }
      return existing.id;
    }
    if (Date.parse(dueAt) <= Date.now()) throw new Error("Khung giờ đã qua; không đăng bù tự động.");
  }
  const b64 = (v) => Buffer.from(v).toString("base64");
  const asset = await jsonRequest(fetchImpl, UPLOAD, {
    method: "POST", headers: {
      ...auth, "Tus-Resumable": "1.0.0", "Content-Type": "application/offset+octet-stream",
      "Upload-Length": String(fileInfo.size),
      "Upload-Metadata": "filename " + b64(path.basename(file)) + ",organizationId " + b64(org),
    }, body: await fs.readFile(file),
  }, "Tải video lên Buffer", 201);
  if (!asset.id || asset.type !== "video" || asset.status !== "ready") {
    throw new Error("Buffer chưa xác nhận video sẵn sàng; chưa tạo bản nháp.");
  }
  const query = `mutation CreateTikTokDraft($input: CreatePostInput!) {
    createPost(input: $input) {
      __typename
      ... on PostActionSuccess { post { id status } }
    }
  }`;
  const { createPost } = await gql(query, { input: {
    channelId: id, text: caption,
    assets: [{
      video: { id: asset.id, metadata: { thumbnailOffset: 1000 } },
    }],
    schedulingType: "automatic", ...(dueAt ? { mode: "customScheduled", dueAt }
      : { mode: "addToQueue", saveToDraft: true }),
    metadata: { tiktok: { isBrandOrganic: true } },
  } });
  const expectedStatus = dueAt ? "scheduled" : "draft";
  if (!createPost?.post?.id || createPost.post.status !== expectedStatus) {
    throw new Error("Buffer chưa xác nhận " + expectedStatus + ". Kiểm tra Buffer trước khi chạy lại.");
  }
  return createPost.post.id;
}

module.exports = { sendDraft, nextSlot };
if (require.main === module) {
  (async () => {
    const dueAt = process.argv[3] === "--schedule" ? nextSlot(process.argv[4], process.argv[5]) : undefined;
    const id = await sendDraft({ file: process.argv[2] || "", token: process.env.BUFFER_API_KEY,
      channelId: process.env.BUFFER_TIKTOK_CHANNEL_ID_EN, dueAt });
    console.log(dueAt ? "Buffer TikTok: đã có lịch " + dueAt + " (ID " + id + "). Chưa xác nhận đăng."
      : "Đã lưu bản nháp TikTok trong Buffer. ID: " + id);
  })().catch((error) => { console.error(error.message); process.exitCode = 1; });
}
