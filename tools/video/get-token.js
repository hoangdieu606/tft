#!/usr/bin/env node
// Lấy "refresh token" cho 1 kênh YouTube hoặc 1 tài khoản TikTok. Chạy trên máy của bạn, mỗi kênh 1 lần.
//
//   node get-token.js youtube      (cần YouTube client ID + secret, loại "Desktop app")
//   node get-token.js facebook     (cần Meta App ID + secret và 1 user token ngắn hạn từ Graph API Explorer)
//   node get-token.js tiktok       (cần TikTok client key + secret, và Redirect URI đã khai báo trong app)
//
// Script hỏi từng thông tin, mở trình duyệt để bạn đăng nhập ĐÚNG kênh/tài khoản muốn đăng, rồi in refresh token ra màn hình.
// Token KHÔNG được lưu vào file: bạn tự copy vào GitHub Secrets. Đừng gửi token cho ai và đừng commit nó.
const http = require("http");
const readline = require("readline");
const { spawn } = require("child_process");
const crypto = require("crypto");

const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
const ask = (q, def) =>
  new Promise((res) => rl.question(def ? `${q} [${def}]: ` : `${q}: `, (a) => res((a || "").trim() || def || "")));

function openBrowser(url) {
  if (process.env.GET_TOKEN_NO_OPEN) return;
  try {
    const p = process.platform;
    const child =
      p === "win32" ? spawn("cmd", ["/c", "start", '""', url.replace(/&/g, "^&")], { stdio: "ignore", detached: true })
      : p === "darwin" ? spawn("open", [url], { stdio: "ignore", detached: true })
      : spawn("xdg-open", [url], { stdio: "ignore", detached: true });
    child.on("error", () => {});
    child.unref();
  } catch {}
}

async function youtube() {
  const clientId = process.env.YT_CLIENT_ID || (await ask("YouTube Client ID"));
  const clientSecret = process.env.YT_CLIENT_SECRET || (await ask("YouTube Client secret"));
  if (!clientId || !clientSecret) throw new Error("Thiếu Client ID hoặc Client secret.");

  const state = crypto.randomBytes(8).toString("hex");
  const server = http.createServer();
  await new Promise((r) => server.listen(Number(process.env.GET_TOKEN_PORT || 0), "127.0.0.1", r));
  const redirect = `http://127.0.0.1:${server.address().port}`;
  const url =
    "https://accounts.google.com/o/oauth2/v2/auth?" +
    new URLSearchParams({
      client_id: clientId,
      redirect_uri: redirect,
      response_type: "code",
      scope: "https://www.googleapis.com/auth/youtube.upload",
      access_type: "offline",
      prompt: "consent",
      state,
    });

  console.log("\nMở link sau trong trình duyệt (script cũng tự mở), đăng nhập và CHỌN ĐÚNG KÊNH YouTube muốn đăng:\n\n" + url + "\n");
  openBrowser(url);
  console.log("Đang chờ bạn đồng ý trong trình duyệt...");

  const code = await new Promise((resolve, reject) => {
    server.on("request", (req, res) => {
      const u = new URL(req.url, redirect);
      const c = u.searchParams.get("code");
      const err = u.searchParams.get("error");
      if (!c && !err) {
        res.writeHead(404);
        return res.end();
      }
      res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
      res.end(`<meta charset="utf-8"><body style="font-family:sans-serif;padding:40px"><h2>${c ? "Xong! Quay lại cửa sổ terminal." : "Bị từ chối: " + err}</h2></body>`);
      if (u.searchParams.get("state") !== state) return reject(new Error("Sai mã state (có thể là yêu cầu giả mạo)."));
      if (err) return reject(new Error(`Google từ chối: ${err}`));
      resolve(c);
    });
  });
  server.close();

  const tokenUrl = process.env.YT_TOKEN_URL || "https://oauth2.googleapis.com/token";
  const res = await fetch(tokenUrl, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ code, client_id: clientId, client_secret: clientSecret, redirect_uri: redirect, grant_type: "authorization_code" }),
  });
  const json = await res.json().catch(() => ({}));
  if (!json.refresh_token) {
    throw new Error(`Không nhận được refresh token: ${json.error || res.status} ${json.error_description || ""}\n(Nếu đã từng cấp quyền: vào https://myaccount.google.com/permissions gỡ quyền của app rồi chạy lại.)`);
  }
  console.log("\n✓ Thành công. REFRESH TOKEN của kênh này (copy toàn bộ dòng dưới, dán vào GitHub Secret YT_REFRESH_TOKEN_EN hoặc _VI):\n");
  console.log(json.refresh_token + "\n");
}

async function tiktok() {
  const clientKey = process.env.TIKTOK_CLIENT_KEY || (await ask("TikTok Client key"));
  const clientSecret = process.env.TIKTOK_CLIENT_SECRET || (await ask("TikTok Client secret"));
  const redirect = await ask("Redirect URI (đúng như đã khai báo trong app TikTok)", "https://localhost/callback");
  const inbox = (await ask("Chế độ: direct (đăng thẳng) hay inbox (vào Bản nháp)", "direct")).toLowerCase() === "inbox";
  if (!clientKey || !clientSecret) throw new Error("Thiếu Client key hoặc Client secret.");

  const state = crypto.randomBytes(8).toString("hex");
  const url =
    "https://www.tiktok.com/v2/auth/authorize/?" +
    new URLSearchParams({
      client_key: clientKey,
      scope: `user.info.basic,${inbox ? "video.upload" : "video.publish"}`,
      response_type: "code",
      redirect_uri: redirect,
      state,
    });
  console.log("\nMở link sau, đăng nhập ĐÚNG TÀI KHOẢN TikTok muốn đăng rồi bấm Authorize:\n\n" + url + "\n");
  openBrowser(url);
  console.log("Sau khi đồng ý, trình duyệt chuyển tới " + redirect + " (trang có thể báo lỗi, KHÔNG sao).");
  console.log("Hãy copy TOÀN BỘ địa chỉ trên thanh địa chỉ (có dạng ...?code=...&state=...) và dán vào đây.\n");
  const pasted = await ask("Dán địa chỉ");
  let u;
  try {
    u = new URL(pasted);
  } catch {
    throw new Error("Không đọc được địa chỉ vừa dán. Cần dán cả đoạn bắt đầu bằng https://");
  }
  const code = u.searchParams.get("code"); // URL đã tự giải mã %2A -> *
  if (!code) throw new Error(`Địa chỉ không có tham số code (${u.searchParams.get("error_description") || u.searchParams.get("error") || "không rõ lý do"}).`);
  if (u.searchParams.get("state") !== state) throw new Error("Sai mã state: hãy chạy lại từ đầu và dùng đúng link vừa in ra.");

  const base = process.env.TIKTOK_API_BASE || "https://open.tiktokapis.com";
  const res = await fetch(`${base}/v2/oauth/token/`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded", "Cache-Control": "no-cache" },
    body: new URLSearchParams({ client_key: clientKey, client_secret: clientSecret, code, grant_type: "authorization_code", redirect_uri: redirect }),
  });
  const json = await res.json().catch(() => ({}));
  if (!json.refresh_token) {
    throw new Error(`Không nhận được refresh token: ${json.error || res.status} ${json.error_description || ""}\n(Mã code chỉ dùng được 1 lần và hết hạn sau vài phút: chạy lại và dán nhanh.)`);
  }
  console.log(`\n✓ Thành công (quyền: ${json.scope}). REFRESH TOKEN của tài khoản này (hạn ~${Math.round((json.refresh_expires_in || 0) / 86400)} ngày), dán vào GitHub Secret TIKTOK_REFRESH_TOKEN_EN hoặc _VI:\n`);
  console.log(json.refresh_token + "\n");
}

async function facebook() {
  const appId = process.env.FB_APP_ID || (await ask("Meta App ID"));
  const appSecret = process.env.FB_APP_SECRET || (await ask("Meta App Secret"));
  const shortToken = await ask("User access token ngắn hạn (lấy từ Graph API Explorer, xem SETUP.md)");
  if (!appId || !appSecret || !shortToken) throw new Error("Thiếu App ID, App Secret hoặc token.");
  const base = process.env.FB_GRAPH_BASE || "https://graph.facebook.com";
  const version = process.env.FB_API_VERSION || "v25.0";

  // 1. đổi token ngắn hạn -> dài hạn (~60 ngày)
  const ex = await fetch(
    `${base}/${version}/oauth/access_token?` +
      new URLSearchParams({ grant_type: "fb_exchange_token", client_id: appId, client_secret: appSecret, fb_exchange_token: shortToken }),
  );
  const exj = await ex.json().catch(() => ({}));
  if (!exj.access_token) throw new Error(`Không đổi được token: ${exj.error?.message || ex.status}`);

  // 2. liệt kê các Page của bạn: Page token lấy từ user token dài hạn thì KHÔNG hết hạn
  const acc = await fetch(`${base}/${version}/me/accounts?` + new URLSearchParams({ fields: "id,name,access_token,tasks", access_token: exj.access_token }));
  const accj = await acc.json().catch(() => ({}));
  const pages = accj.data || [];
  if (!pages.length) throw new Error(`Không thấy Page nào (${accj.error?.message || "hãy chắc chắn đã TÍCH CHỌN Page trong hộp thoại cấp quyền và có quyền pages_show_list"}).`);

  console.log("\nCác Page bạn quản lý:");
  pages.forEach((p, i) => console.log(`  ${i + 1}. ${p.name}  (ID ${p.id})  quyền: ${(p.tasks || []).join(", ")}`));
  const n = Number(await ask("Chọn số thứ tự của Page muốn đăng", pages.length === 1 ? "1" : ""));
  const page = pages[n - 1];
  if (!page) throw new Error("Lựa chọn không hợp lệ.");
  if (!(page.tasks || []).includes("CREATE_CONTENT")) console.log("\n⚠ Tài khoản này chưa có quyền CREATE_CONTENT trên Page: việc đăng có thể bị từ chối. Hãy cấp vai trò Admin/Editor.");

  console.log(`\n✓ Thành công cho Page "${page.name}".\n\nPage ID  (dán vào GitHub Secret FB_PAGE_ID_EN):\n${page.id}\n\nPage token (dán vào FB_PAGE_TOKEN_EN):\n${page.access_token}\n`);
}

(async () => {
  const which = process.argv[2];
  if (!["youtube", "tiktok", "facebook"].includes(which)) {
    console.error("Cách dùng: node get-token.js youtube | tiktok | facebook");
    process.exit(1);
  }
  try {
    await (which === "youtube" ? youtube() : which === "tiktok" ? tiktok() : facebook());
  } catch (e) {
    console.error("\n✗ " + e.message);
    process.exitCode = 1;
  } finally {
    rl.close();
  }
})();
