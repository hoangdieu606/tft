function AboutPrivacyPage() {
  return (
    <div className="min-h-screen py-12 px-4 sm:px-6 lg:px-8 text-base text-gray-300 leading-relaxed">
      {/* About Section */}
      <section className="mb-12">
        <h1 className="text-3xl font-bold text-gray-300 mb-4">Giới thiệu</h1>
        <p className="mb-4">
          Chào mừng bạn đến với tftguide.org, nơi cung cấp các hướng dẫn chuyên
          sâu, mẹo chơi và chiến thuật để chinh phục game{" "}
          <strong>Teamfight Tactics (TFT)</strong>. Chúng tôi đam mê giúp người
          chơi từ mới bắt đầu đến chuyên nghiệp nâng cao kỹ năng, xây dựng đội
          hình mạnh mẽ và đạt thứ hạng cao trong mọi mùa giải TFT.
        </p>
        <p className="mb-4">
          Trang web của chúng tôi tập trung vào việc cung cấp nội dung chất
          lượng cao, từ cách xây dựng đội hình, mẹo quản lý vàng, đến các cập
          nhật mới nhất về meta và bản vá. Tất cả nội dung được tạo ra bởi đội
          ngũ yêu thích TFT, với mục tiêu mang đến trải nghiệm hữu ích và thú vị
          cho cộng đồng người chơi.
        </p>
      </section>

      {/* Privacy Policy Section */}
      <section>
        <h1 className="text-3xl font-bold text-gray-300 mb-4">
          Chính sách bảo mật
        </h1>
        <p className="mb-4">
          Tại tftguide.org, chúng tôi cam kết bảo vệ quyền riêng tư của người
          dùng. Chính sách bảo mật này giải thích cách chúng tôi thu thập, sử
          dụng và bảo vệ thông tin của bạn khi bạn truy cập trang web của chúng
          tôi.
        </p>

        <h2 className="text-2xl font-semibold text-gray-300 mb-2">
          1. Thông tin chúng tôi thu thập
        </h2>
        <div className="mb-4">
          Chúng tôi có thể thu thập các thông tin không nhận dạng cá nhân, chẳng
          hạn như:
          <ul className="list-disc pl-6">
            <li>
              Dữ liệu sử dụng: Thông tin về cách bạn tương tác với trang web,
              bao gồm các trang bạn xem và thời gian truy cập.
            </li>
            <li>
              Thông tin thiết bị: Loại trình duyệt, địa chỉ IP, và thông tin
              thiết bị khác để cải thiện trải nghiệm người dùng.
            </li>
            <li>
              Cookie: Chúng tôi sử dụng cookie để phân tích lưu lượng truy cập
              và cung cấp nội dung quảng cáo phù hợp (nếu có). Bạn có thể tắt
              cookie trong cài đặt trình duyệt của mình.
            </li>
          </ul>
        </div>

        <h2 className="text-2xl font-semibold text-gray-300 mb-2">
          2. Cách chúng tôi sử dụng thông tin
        </h2>
        <div className="mb-4">
          Thông tin thu thập được sử dụng để:
          <ul className="list-disc pl-6">
            <li>
              Cải thiện nội dung và trải nghiệm người dùng trên trang web.
            </li>
            <li>
              Phân tích dữ liệu để hiểu xu hướng và sở thích của người chơi TFT.
            </li>
            <li>
              Hiển thị quảng cáo phù hợp thông qua các đối tác như Google
              AdSense (nếu được áp dụng).
            </li>
          </ul>
        </div>

        <h2 className="text-2xl font-semibold text-gray-300 mb-2">
          3. Chia sẻ thông tin
        </h2>
        <p className="mb-4">
          Chúng tôi không bán hoặc chia sẻ thông tin cá nhân của bạn với bên thứ
          ba, trừ khi cần thiết để tuân thủ pháp luật hoặc cung cấp dịch vụ (ví
          dụ: đối tác quảng cáo như Google AdSense). Các đối tác này cũng tuân
          thủ các tiêu chuẩn bảo mật nghiêm ngặt.
        </p>

        <h2 className="text-2xl font-semibold text-gray-300 mb-2">
          4. Bảo mật thông tin
        </h2>
        <p className="mb-4">
          Chúng tôi áp dụng các biện pháp bảo mật để bảo vệ dữ liệu của bạn. Tuy
          nhiên, không có phương pháp truyền tải hoặc lưu trữ trực tuyến nào an
          toàn tuyệt đối. Chúng tôi khuyến khích bạn sử dụng các biện pháp bảo
          mật cá nhân khi truy cập internet.
        </p>

        <h2 className="text-2xl font-semibold text-gray-300 mb-2">
          5. Liên hệ với chúng tôi
        </h2>
        <p className="leading-relaxed">
          Nếu bạn có câu hỏi về chính sách bảo mật này, vui lòng liên hệ qua
          Email:{" "}
          <a
            href="mailto:hoquocdieu@gmail.com"
            className="text-blue-600 hover:underline"
          >
            hoquocdieu@gmail.com
          </a>
        </p>
        <p>Cảm ơn bạn đã đồng hành cùng tftguide.org!</p>
      </section>
    </div>
  );
}

export default AboutPrivacyPage;
