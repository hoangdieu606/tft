// Gửi yêu cầu đăng ngay lên TikTok qua Buffer.
const { sendTikTokPost } = require("./buffer-tiktok-draft");

sendTikTokPost({
  file: process.argv[2],
  token: process.env.BUFFER_API_KEY,
  channelId: process.env.BUFFER_TIKTOK_CHANNEL_ID,
  publishNow: true,
})
  .then((id) => console.log("BUFFER_ID=" + id))
  .catch((e) => { console.error(e.message); process.exitCode = 1; });
