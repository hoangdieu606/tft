import { Metadata } from "next";
import Image from "next/image";

import { routing } from "@/i18n/routing";

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export const metadata: Metadata = {
  title: "Cày thuê TFT - Dịch vụ leo rank Đấu Trường Chân Lý uy tín",
  description:
    "Cày thuê TFT uy tín, nhanh chóng, bảo mật tuyệt đối. Đội ngũ Thách Đấu chuyên nghiệp, cam kết leo rank Đấu Trường Chân Lý đúng tiến độ!",
};


export default function CayThueTFTPage() {
  return (
    <main className="max-w-3xl mx-auto px-4 py-10">
      <h1 className="text-3xl font-bold mb-6">
        Cày Thuê TFT - Leo Rank Đấu Trường Chân Lý Uy Tín, An Toàn
      </h1>

      <p className="mb-4">
        Bạn đang gặp khó khăn khi leo rank TFT? Bạn muốn sở hữu tài khoản Thách
        Đấu nhưng không có thời gian? Dịch vụ <strong>cày thuê TFT</strong> của
        chúng tôi chính là giải pháp hoàn hảo cho bạn!
      </p>

      <h2 className="text-2xl font-semibold mt-8 mb-3">
        Vì Sao Nên Chọn Dịch Vụ Cày Thuê TFT?
      </h2>
      <ul className="list-disc pl-6 space-y-2 mb-6">
        <li>
          ✅ <strong>Đội ngũ top Thách Đấu:</strong> Người chơi dày dặn kinh
          nghiệm, hiểu rõ meta.
        </li>
        <li>
          🔒 <strong>Bảo mật tuyệt đối:</strong> Không đổi mật khẩu, không can
          thiệp ngoài mục đích leo rank.
        </li>
        <li>
          ⚡ <strong>Tiến độ nhanh:</strong> Cam kết hoàn thành đúng thời gian
          thỏa thuận.
        </li>
        <li>
          💬 <strong>Hỗ trợ 24/7:</strong> Tư vấn và báo tiến độ qua
          Zalo/Discord.
        </li>
      </ul>

      <h2 className="text-2xl font-semibold mt-8 mb-3">
        Dịch Vụ Cày Thuê TFT Bao Gồm
      </h2>
      <ul className="list-disc pl-6 space-y-2 mb-6">
        <li>Cày từ bất kỳ rank nào lên Cao Thủ / Thách Đấu</li>
        <li>Gói theo thời gian: ngày, đêm hoặc linh hoạt theo yêu cầu</li>
        <li>Dịch vụ kèm: huấn luyện cá nhân, tư vấn đội hình meta</li>
      </ul>

      <h2 className="text-2xl font-semibold mt-8 mb-3">
        Cam Kết Của Chúng Tôi
      </h2>
      <ul className="list-disc pl-6 space-y-2 mb-6">
        <li>100% leo rank bằng kỹ năng thật, không phần mềm</li>
        <li>Không truy cập ngoài thời gian thỏa thuận</li>
        <li>Hoàn tiền nếu không đạt yêu cầu</li>
      </ul>

      <h2 className="text-2xl font-semibold mt-8 mb-3">
        Bảng Giá Dịch Vụ (Tham Khảo)
      </h2>
      <div className="overflow-auto">
        <table className="table-auto border border-gray-300 w-full mb-6">
          <thead className="bg-green-600">
            <tr>
              <th className="border px-4 py-2">Rank</th>
              <th className="border px-4 py-2">Giá (VNĐ)</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td className="border px-4 py-2">Đồng, Bạc</td>
              <td className="border px-4 py-2">30.000</td>
            </tr>
            <tr>
              <td className="border px-4 py-2">Vàng</td>
              <td className="border px-4 py-2">40.000</td>
            </tr>
            <tr>
              <td className="border px-4 py-2">Bạch Kim</td>
              <td className="border px-4 py-2">50.000</td>
            </tr>
            <tr>
              <td className="border px-4 py-2">Lục Bảo</td>
              <td className="border px-4 py-2">60.000</td>
            </tr>
            <tr>
              <td className="border px-4 py-2">Kim Cương</td>
              <td className="border px-4 py-2">80.000 +</td>
            </tr>
            <tr>
              <td className="border px-4 py-2">Cao Thủ</td>
              <td className="border px-4 py-2">1.000/1d</td>
            </tr>
            <tr>
              <td className="border px-4 py-2">ĐCT, Thách Đấu</td>
              <td className="border px-4 py-2">Liên hệ báo giá</td>
            </tr>
          </tbody>
        </table>
      </div>

      <p className="italic text-sm mb-6">
        *Giá có thể thay đổi tùy phiên bản game, meta và thời điểm đặt dịch vụ.*
      </p>

      <h2 className="text-2xl font-semibold mt-8 mb-3">Liên Hệ Ngay!</h2>
      <p className="mb-2">
        Hãy để chúng tôi giúp bạn chạm đến <strong>top 1 TFT</strong> nhanh
        nhất!
      </p>
      <div className="flex flex-col md:flex-row gap-4">
        {/* <div className="flex gap-2 items-center">
          <Image
            src="/assets/images/zalo-icon.png"
            width={32}
            height={32}
            alt="zalo-icon"
          />
          <a
            href="https://zalo.me/0347309168"
            className="text-blue-600 underline"
            target="_blank"
            rel="noopener noreferrer"
            title="Liên hệ Zalo"
          >
            0347 309 168
          </a>
        </div> */}

        <div className="flex gap-2 items-center">
          <Image
            src="/assets/images/facebook-icon.png"
            width={32}
            height={32}
            alt="facebook-icon"
          />
          <a
            href="https://www.facebook.com/hoquocdieu606"
            className="text-blue-600 underline"
            target="_blank"
            rel="noopener noreferrer"
            title="Liên hệ Facebook"
          >
            Hoang Dieu
          </a>
        </div>
      </div>
    </main>
  );
}
