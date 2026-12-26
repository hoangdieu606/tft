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

async function sendTikTokPost({ file, token, channelId, publishNow = false, fetchImpl = fetch }) {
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
  const b64 = (v) => Buffer.from(v).toString("base64");
  const asset = await jsonRequest(fetchImpl, UPLOAD, {
    method: "POST", headers: {
      ...auth, "Tus-Resumable": "1.0.0", "Content-Type": "application/offset+octet-stream",
      "Upload-Length": String(fileInfo.size),
      "Upload-Metadata": "filename " + b64(path.basename(file)) + ",organizationId " + b64(org),
    }, body: await fs.readFile(file),
  }, "Tải video lên Buffer", 201);
  if (!asset.id || asset.type !== "video" || asset.status !== "ready") {
    throw new Error("Buffer chưa xác nhận video sẵn sàng; chưa tạo bài.");
  }
  const query = `mutation CreateTikTokPost($input: CreatePostInput!) {
    createPost(input: $input) {
      __typename
      ... on PostActionSuccess { post { id status shareMode } }
      ... on MutationError { message }
    }
  }`;
  const { createPost } = await gql(query, { input: {
    channelId: id, text: caption,
    assets: [{
      video: { id: asset.id, metadata: { thumbnailOffset: 1000 } },
    }],
    schedulingType: "automatic",
    mode: publishNow ? "shareNow" : "addToQueue",
    saveToDraft: !publishNow,
    metadata: { tiktok: { isBrandOrganic: true } },
  } });
  const post = createPost?.post;
  const accepted = publishNow
    ? post?.shareMode === "shareNow" && ["scheduled", "sending", "sent"].includes(post.status)
    : post?.status === "draft";
  if (!post?.id || !accepted) {
    const detail = createPost?.message || "Buffer chưa xác nhận tạo bài.";
    throw new Error(detail + " Kiểm tra Buffer trước khi chạy lại.");
  }
  return post.id;
}

module.exports = { sendTikTokPost };
if (require.main === module) {
  (async () => {
    const [, , file, option] = process.argv;
    if (option && option !== "--publish-now") throw new Error("Tùy chọn không hợp lệ: " + option);
    const publishNow = option === "--publish-now";
    const id = await sendTikTokPost({ file: file || "", token: process.env.BUFFER_API_KEY,
      channelId: process.env.BUFFER_TIKTOK_CHANNEL_ID, publishNow });
    console.log(publishNow ? "Buffer đã nhận yêu cầu đăng ngay lên TikTok. ID: " + id
      : "Đã lưu bản nháp TikTok trong Buffer. ID: " + id);
  })().catch((error) => { console.error(error.message); process.exitCode = 1; });
}
