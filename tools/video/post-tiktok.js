// Lên lịch TikTok qua Buffer, đăng sau 15 phút. Dùng nguyên module của dự án cũ.
const { sendDraft } = require("./buffer-tiktok-draft");

sendDraft({
  file: process.argv[2],
  token: process.env.BUFFER_API_KEY,
  channelId: process.env.BUFFER_TIKTOK_CHANNEL_ID,
  dueAt: new Date(Date.now() + 15 * 60_000).toISOString(),
})
  .then((id) => console.log("BUFFER_ID=" + id))
  .catch((e) => { console.error(e.message); process.exitCode = 1; });
