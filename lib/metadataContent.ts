import { DataPageKeys } from "@/lib/dataFilter";

interface MetadataContent {
  title: string;
  desc: string;
}

export function getMetadataContent(
  page: DataPageKeys,
  set: string | number,
  patch: string
): MetadataContent {
  const content: Record<string, MetadataContent> = {
    champions: {
      title: `Tướng ĐTCL Mùa ${set} - PATCH ${patch}`,
      desc: `Khám phá toàn bộ danh sách tướng Đấu Trường Chân Lý (TFT) Mùa ${set} - Patch ${patch} với thông tin chi tiết về chỉ số, kỹ năng, tộc hệ mới nhất!.`,
    },
    traits: {
      title: `Tộc Hệ ĐTCL Mùa ${set} - PATCH ${patch}`,
      desc: `Khám phá tộc hệ DTCL - TFT Mùa ${set} - Patch ${patch} với hiệu ứng chi tiết, cách kết hợp đội hình mạnh nhất. Cập nhật liên tục theo Meta mới nhất!`,
    },
    augments: {
      title: `Lõi ĐTCL Mùa ${set} - PATCH ${patch}`,
      desc: `Danh sách Nâng Cấp ĐTCL - TFT được xếp theo tier S bởi các nhà vô địch thế giới. Cập nhật mới nhất theo Meta hiện tại!`,
    },
    items: {
      title: `Trang bị ĐTCL Mùa ${set} - PATCH ${patch}`,
      desc: `Danh sách trang bị Đấu Trường Chân Lý được xếp theo tier S bởi các nhà vô địch thế giới. Cập nhật liên tục theo Meta mới nhất!`,
    },
    tierlist: {
      title: `TOP Đội Hình ĐTCL Mùa ${set} - PATCH ${patch}`,
      desc: `TOP đội hình mạnh nhất ĐTCL - TFT tier S, được tuyển chọn kỹ lưỡng bởi nhà vô địch thế giới 2 lần Dishsoap và HLV Thách Đấu Frodan. Chơi theo trang bị, lõi, tier C vẫn có thể Top 4.`,
    },
    "tierlist-revival": {
      title: `TOP đội hình ĐTCL Mùa ${set} - PATCH ${patch}`,
      desc: `Giới thiệu TOP đội hình mạnh nhất ĐTCL - TFT tier S, được tuyển chọn bởi nhà vô địch thế giới Dishsoap(2 lần) và HLV Thách Đấu Frodan.`,
    },
    "tierlist-augments": {
      title: `TOP Nâng Cấp ĐTCL Mùa ${set} - PATCH ${patch}`,
      desc: `TOP Nâng Cấp mạnh nhất TFT, được xếp theo tier S bởi nhà vô địch thế giới: Dishsoap, Frodan và nhiều TOP Thách Đấu TFT khác.`,
    },
    "tierlist-items": {
      title: `TOP Trang Bị ĐTCL Mùa ${set} - PATCH ${patch}`,
      desc: `TOP Trang Bị mạnh nhất TFT, được xếp theo tier S bởi nhà vô địch thế giới: Dishsoap(2 lần) và Frodan cùng nhiều TOP Thách Đấu khác.`,
    },
    builder: {
      title: `Team Builder - Xây dựng đội hình TFT Set ${set} - PATCH ${patch}`,
      desc: `Xây đội hình TFT dễ dàng: kéo thả unit, chọn augments, item. TFT Team Builder Siêu Tốc Set ${set} - Patch ${patch}, chia sẻ đội hình copy Team Code nhanh.`,
    },
    "builder-revival": {
      title: `Team Builder - Xây dựng đội hình TFT Set ${set} - PATCH ${patch}`,
      desc: `Xây đội hình TFT dễ dàng: kéo thả unit, chọn augments, item. TFT Team Builder Siêu Tốc Set ${set} - Patch ${patch}, chia sẻ Link, copy Team Code nhanh.`,
    },
  };

  return (
    content[page] || {
      title: `TFT Guide ${set} - PATCH ${patch} - TOP Meta TFT`,
      desc: `Nơi chia sẻ những TOP Đội Hình, TOP Nâng Cấp, TOP Trang Bị Meta, mẹo chơi và thông tin chi tiết về Tướng, Tộc Hệ, Nâng Cấp và Trang Bị trong TFT Set ${set} - PATCH ${patch}.`,
    }
  );
}
