import HomeCard from "../components/HomeCard";
// import SearchBar from "@/components/leaderboard/SearchBar";
// 
export default function Home() {
  return (
    <>
      <h1 className="font-black text-xl mb-2">
        Đấu trường chân lý - TFT Guide
      </h1>
      {/* <div className="mb-6">
        <SearchBar />
      </div> */}
      <div className="flex md:gap-8 gap-4 overflow-x-auto">
        <HomeCard
          href="/tierlist"
          image="/assets/images/hinh-nen-yone.jpg"
          alt="hình nền hinh-nen-yone"
          title="Tierlist Đội Hình"
          description="Những đội hình mạnh nhất meta được build bởi các nhà vô địch thế giới."
          bgColor="bg-yellow-500"
          priority={true}
        />
        <HomeCard
          href="/champions"
          image="/assets/images/hinh-nen-janna.jpg"
          alt="hình nền hinh-nen-janna"
          title="Tướng, Tộc Hệ, Nâng Cấp và Trang Bị"
          description="Xem chi tiết tướng, tộc hệ, nâng cấp, trang bị trong bản TFT mới nhất."
          bgColor="bg-cyan-500"
        />
        <HomeCard
          image="/assets/images/hinh-nen-seraphine.jpg"
          alt="hình nền seraphine"
          title="Và còn nhiều thứ khác..."
          description="Và còn nhiều tính năng vô cùng hấp dẫn sắp ra mắt."
          bgColor="bg-teal-500"
        />
      </div>
    </>
  );
}
