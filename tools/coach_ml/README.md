# CatBoost cho TFT Coach

Web và GitHub Actions mặc định dùng dữ liệu DAK.GG, không cần cấu hình khóa Riot.
Trang `/vi/ai-tft` và `/ai-tft` đọc kết quả đã tính sẵn trong
`data/coach-catboost.json`. Chạy web như bình thường bằng `pnpm dev`.
Tab **AI CatBoost** ở `/vi/ai-tier-list` và `/ai-tier-list` đọc
`data/ai-tier-list.json`. Cả hai dùng chung lịch sử đấu và cách chia mẫu,
nhưng mỗi mô hình phải vượt qua kiểm định riêng. Giá trị `null` biểu thị chưa có
bản xuất đạt yêu cầu. Tab **TFT Academy** vẫn hiển thị bảng gốc ở `/vi` và `/`.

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
và chỉ thay tệp JSON nếu kết quả vượt qua kiểm định. Mô hình CatBoost của AI Coach được
lưu ở `.coach/model.cbm`, đã được Git bỏ qua. Không cần cài Python lên Cloudflare.

Nếu muốn lấy trực tiếp từ Riot, đặt `RIOT_API_KEY` trong môi trường của terminal
và chạy `python tools/coach_ml/train.py --source riot`. Trình huấn luyện mặc định
bỏ qua biến này. Nguồn DAK.GG dùng các endpoint trong `lib/dakgg.ts` và có thể
thay đổi định dạng hoặc giới hạn truy cập. Chỉ sử dụng nguồn dữ liệu mà bạn
có quyền dùng cho mục đích huấn luyện và công bố kết quả.

## Dữ liệu và giới hạn

Mỗi lần chạy sẽ lấy lịch sử của tối đa 73 người. Số người được chọn ngẫu
nhiên từ bảng xếp hạng mỗi khu vực theo hạn mức sau.

| Khu vực | Thách Đấu | Đại Cao Thủ | Cao Thủ |
| --- | ---: | ---: | ---: |
| Bắc Mỹ (NA1) | 16 | 2 | 1 |
| Nhật Bản (JP1) | 16 | 2 | 1 |
| Đài Loan (TW2) | 16 | 2 | 1 |
| Việt Nam (VN2) | 6 | 1 | 1 |
| Hàn Quốc (KR) | 6 | 1 | 1 |

- Lấy tối đa 10 trận gần nhất mỗi người với DAK.GG hoặc 7 trận với Riot.
  Các yêu cầu cách nhau ít nhất 1,3 giây. Một trận có thể có nhiều người
  thuộc bảng xếp hạng. Hạng được xác định lúc thu thập dữ liệu.
- Lọc riêng từng người trên cả tập huấn luyện và kiểm định. Ưu tiên chỉ dùng
  Thách Đấu. Nếu không đủ mẫu mới thêm Đại Cao Thủ, cuối cùng là Cao Thủ.
  Khi đã kiểm định, nếu mô hình không đạt thì giữ bản cũ. Tệp JSON ghi lại
  bậc thấp nhất được chọn (`minimumTier`), số trận theo khu vực
  (`matchesByRegion`) và số bàn theo bậc (`boardsByTier`).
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

## Cách xếp hạng AI

1. Từ các bàn cuối trận, mô hình cơ sở ước tính xác suất Top 4 theo số tướng,
   tổng giá tướng, cấp độ, sao và số trang bị nhận diện được. CatBoost học
   phần chênh lệch khi biết thêm danh sách tướng, tướng cầm từng món, sao,
   mốc tộc hệ suy ra từ đội hình và lõi nếu nguồn có cung cấp và ghép được mã.
   Không có dữ liệu diễn biến từng vòng. Tộc hệ suy ra có thể thiếu ấn.
2. Chỉ sau khi kiểm định mới ghép từng bàn với tối đa một khung đội hình.
   Cần trùng ít nhất 2/3 số tướng của bàn lớn hơn. Ưu tiên tỷ lệ trùng cao,
   số tướng trùng rồi mới xét số đồ và sao của chủ lực khi bằng nhau.
   Không đưa Tier, sticker, tiêu đề hay lượt xem vào mô hình.
3. HDBSCAN nhóm những bàn chưa ghép được trong tập huấn luyện theo khoảng
   cách Jaccard. Giới hạn 2.400 bàn lấy mẫu để kiểm soát bộ nhớ. Mỗi nhóm
   chọn một bàn đại diện có thật. Đó có thể là biến thể của một bài đã có,
   không nhất thiết là chiến thuật chưa từng xuất hiện.
4. Chỉ xếp hạng khi đủ 12 trận riêng biệt. Tính chênh lệch Top 4 ước tính
   so với mức cơ sở trên từng bàn, lấy trung bình rồi nhân với
   `số trận / (số trận + 20)`. Ngưỡng S từ +4,5 điểm phần trăm, A từ 0,
   B từ −4,5 và C dưới −4,5. Không yêu cầu mỗi bậc phải có đội hình.
   Bảng hiển thị số liệu mô tả trên toàn mẫu, gồm cả tập huấn luyện.
   Top 1, Top 4 và hạng trung bình tính theo bàn, tỷ lệ chơi tính theo tổng
   số bàn đã lọc. Chênh lệch tỷ lệ chơi so sánh hai nửa mẫu theo thời gian.
   Biểu tượng lửa đánh dấu tăng từ 1 điểm phần trăm. Mũi tên so với lần
   xếp hạng trước của cùng bản vá. Mẫu nhỏ có thể biến động mạnh.
5. Tướng cầm đồ được gợi ý theo tần suất. Với các nhóm mới, chủ lực và
   chống chịu được ước lượng theo trang bị. Ba món phổ biến có thể đến từ
   các bàn khác nhau. Gợi ý thay tướng chỉ xuất hiện khi ít nhất ba bàn
   thay đúng một vị trí. Các bộ lọc lối chơi của biến thể mới là ước lượng
   từ cấp cuối trận, giá chủ lực và tỷ lệ lên ba sao.

Các bàn cờ xếp hạng được tổng hợp từ trận kết thúc. Chênh lệch do mô hình
ước tính là tương quan. Chỉ số này không đo hiệu quả nhân quả khi đổi bài
giữa trận hoặc dự đoán xác suất thắng của người chơi cụ thể.

## Tự động hóa

Workflow [Train TFT Coach](../../.github/workflows/train-coach.yml) dùng CPU trên
runner Ubuntu tiêu chuẩn của GitHub. Với repo công khai, runner tiêu chuẩn hiện
được miễn phí. Trên nhánh `seo-search-console`, khi đẩy thay đổi workflow này
hoặc mã Python huấn luyện, GitHub chạy thử. Khi workflow có trên nhánh
mặc định, lịch chạy theo giờ Việt Nam là 04 giờ 37, 10 giờ 37, 16 giờ 37,
22 giờ 37 mỗi ngày. Lượt 04 giờ 37 và lượt chạy thủ công vừa thu thập vừa
huấn luyện. Ba lượt còn lại chỉ cập nhật lịch sử. Lịch GitHub có thể trễ.

Tùy chọn `python tools/coach_ml/train.py --collect-only` chỉ thu thập.
Dữ liệu đã lọc trong `.coach/history` được lưu tạm bằng GitHub Actions cache.
Cache chứa dấu băm để loại trùng mã trận, mốc thời gian, khu vực và bảng tướng
đã loại thông tin người chơi. Không lưu khóa API, PUUID hoặc tên người chơi.
Mỗi lượt đọc lại dữ liệu tối đa 10 ngày cùng phiên bản, giữ nhiều nhất
30.000 trận và lấy hạng khi trận xuất hiện lần đầu. Không bảo đảm đạt
10.000 trận mỗi bản vá vì còn phụ thuộc số trận mới, tốc độ cập nhật và
việc cache còn tồn tại. Nếu mất cache, lượt tiếp theo lấy mẫu lại từ đầu.

Kết quả đạt yêu cầu sẽ được bot commit vào cùng nhánh. Cần cho phép
`GITHUB_TOKEN` ghi nội dung và quy tắc bảo vệ nhánh cho phép bot push.
Nếu nhánh đã tiến lên, push có thể bị từ chối. Chạy lại với mã mới nhất.
Commit của bot bắt đầu bằng `[CF-Pages-Skip]` để [Cloudflare Pages bỏ qua lần
build riêng](https://developers.cloudflare.com/pages/configuration/git-integration/github-integration/#skipping-a-build-via-a-commit-message).
Trang web nhận kết quả mới ở lần build thông thường tiếp theo có chứa commit đó.
Các workflow cập nhật dữ liệu khác không bị thay đổi.
