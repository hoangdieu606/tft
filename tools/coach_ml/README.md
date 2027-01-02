# CatBoost cho TFT Coach

Web và GitHub Actions mặc định dùng dữ liệu DAK.GG, không cần cấu hình khóa Riot.
Trang `/vi/ai-tft` và `/ai-tft` đọc kết quả đã tính sẵn trong
`data/coach-catboost.json`. Chạy web như bình thường bằng `pnpm dev`.
Nếu tệp có giá trị `null`, chưa có mô hình đạt yêu cầu.

## Huấn luyện trên máy cá nhân

Dùng Python 3.12 và Node 24 tại thư mục gốc của repo.

```sh
python3 -m venv .coach/venv
source .coach/venv/bin/activate
python -m pip install -r tools/coach_ml/requirements.txt
python -m unittest discover -s tools/coach_ml -v
python tools/coach_ml/train.py
node tools/check-coach.mjs
```

Với PowerShell, kích hoạt môi trường bằng `.coach\venv\Scripts\Activate.ps1`.
Bộ kiểm thử Python dùng dữ liệu giả trong thư mục tạm. Lệnh `train.py` gọi mạng
và chỉ thay tệp JSON nếu kết quả vượt qua kiểm định. Mô hình CatBoost gốc được
lưu ở `.coach/model.cbm`, đã được Git bỏ qua. Không cần cài Python lên Cloudflare.

Nếu muốn lấy trực tiếp từ Riot, đặt `RIOT_API_KEY` trong môi trường của terminal
và chạy `python tools/coach_ml/train.py --source riot`. Trình huấn luyện mặc định
bỏ qua biến này. Nguồn DAK.GG dùng các endpoint trong `lib/dakgg.ts` và có thể
thay đổi định dạng hoặc giới hạn truy cập. Chỉ sử dụng nguồn dữ liệu mà bạn
có quyền dùng cho mục đích huấn luyện và công bố kết quả.

## Dữ liệu và giới hạn

- Lấy mẫu từ bảng xếp hạng VN2, KR, NA1 ở các bậc Cao Thủ, Đại Cao Thủ,
  Thách Đấu. Mỗi khu vực lấy tối đa 8 người mỗi bậc, 10 trận gần nhất mỗi
  người với DAK.GG hoặc 7 trận với Riot. Các yêu cầu cách nhau ít nhất 1,3 giây.
  Lọc theo hạng tại thời điểm thu thập, không xác định hạng lúc đánh từng trận.
- Chỉ lấy xếp hạng đơn, queue 1100, đúng mùa. Lấy tối đa 10 ngày gần nhất,
  từ mốc đăng ghi chú bản vá hiện tại. Khi có phiên bản game từ nguồn, chỉ
  giữ nhóm phiên bản lớn/nhỏ mới nhất. Mốc đăng bài có thể lệch giờ cập nhật
  máy chủ. Loại trận trùng, chỉ giữ người thuộc danh sách hạng cao đã lấy.
  Không ghi tên, PUUID, mã trận hay lịch sử thô vào repo.
- Huấn luyện lại từ đầu bằng sự hiện diện của tướng trên bàn cuối trận,
  nhãn là lọt Top 4. Chia theo thời gian, giữ khoảng 20% trận mới nhất để
  kiểm định. Cần ít nhất 150 trận, 300 bàn huấn luyện, 75 bàn kiểm định,
  và trận mới nhất trong vòng 48 giờ. Log loss phải giảm hơn 0,002 so với
  ước lượng theo số tướng. Thiếu dữ liệu hoặc kiểm định kém sẽ giữ bản cũ.
- CatBoost tính phần chênh lệch so với mức cơ sở theo số tướng. Với mỗi
  đội hình hướng dẫn, cần ít nhất 5 trận huấn luyện có chung ít nhất 70%
  số tướng của bàn lớn hơn. Giảm tín hiệu theo hệ số `n / (n + 10)` với
  `n` là số trận tương tự. Đội hình đổi tướng, khác mùa, khác bản vá, thiếu
  mẫu hoặc dữ liệu quá 7 ngày sẽ không nhận tín hiệu.
- Thứ tự ưu tiên là điểm phù hợp k-NN, tín hiệu CatBoost, rồi Tier của
  Dishsoap và Frodan. Tier không tham gia huấn luyện. Lõi, đồ và tạo tác
  do k-NN đánh giá. Kết quả một bàn cuối trận có thể phản ánh việc người
  chơi đã sống lâu và đủ vàng nâng cấp. Không thể dùng tín hiệu này làm xác
  suất thắng hay kết luận rằng đổi sang đội hình đó sẽ cải thiện thứ hạng.

## Tự động hóa

Workflow [Train TFT Coach](../../.github/workflows/train-coach.yml) dùng CPU trên
runner Ubuntu tiêu chuẩn của GitHub. Với repo công khai, runner tiêu chuẩn hiện
được miễn phí. Trên nhánh `seo-search-console`, khi đẩy thay đổi workflow này
hoặc mã Python huấn luyện, GitHub chạy thử. Lịch 04 giờ 37 sáng thứ Ba, Năm,
Bảy theo giờ Việt Nam và nút **Run workflow** có hiệu lực khi tệp workflow
đã có trên nhánh mặc định. Lịch của GitHub có thể trễ.

Kết quả đạt yêu cầu sẽ được bot commit vào cùng nhánh. Cần cho phép
`GITHUB_TOKEN` ghi nội dung và quy tắc bảo vệ nhánh cho phép bot push.
Nếu nhánh đã tiến lên, push có thể bị từ chối. Chạy lại với mã mới nhất.
Workflow không triển khai Cloudflare. Bản web đang chạy nhận dữ liệu mới
sau khi build lại với commit của bot.
