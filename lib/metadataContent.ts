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
      title: `Danh Sách Tướng ĐTCL - TFT Set ${set} - PATCH ${patch}`,
      desc: `Khám phá toàn bộ danh sách tướng Đấu Trường Chân Lý (TFT) Mùa ${set} - Patch ${patch} với thông tin chi tiết về chỉ số, kỹ năng, tộc hệ mới nhất!.`,
    },
    traits: {
      title: `Tộc Hệ TFT Chi tiết mới nhất Mùa ${set} - PATCH ${patch}`,
      desc: `Khám phá tộc hệ TFT Mùa ${set} - Patch ${patch} với hiệu ứng chi tiết, cách kết hợp đội hình mạnh nhất. Cập nhật liên tục theo Meta mới nhất!`,
    },
    augments: {
      title: `Nâng Cấp TFT Set ${set} - Danh Sách & Cách Chọn Tối Ưu - PATCH ${patch}`,
      desc: `Danh sách Nâng Cấp Rồng Thần TFT Set ${set} - Patch ${patch} với hiệu ứng chi tiết và cách lựa chọn tối ưu. Cập nhật mới nhất theo Meta hiện tại!`,
    },
    items: {
      title: `Trang bị TFT Set ${set} - Danh Sách đầy đủ và chi tiết nhất - PATCH ${patch}`,
      desc: `Danh sách trang bị Đấu Trường Chân Lý Set ${set} - Patch ${patch} cùng công thức ghép đồ, chỉ số chi tiết. Cập nhật liên tục theo Meta mới nhất!`,
    },
    tierlist: {
      title: `TOP Đội Hình Meta mạnh nhất ĐTCL Set ${set} - PATCH ${patch}`,
      desc: `TOP đội hình Meta mạnh nhất ĐTCL - TFT Set ${set} - Patch ${patch}, được tuyển chọn kỹ lưỡng bởi Dishsoap(vô địch thế giới 2 lần) và Frodan(caster kiêm HLV Thách Đấu).`,
    },
    "tierlist-revival": {
      title: `TOP đội hình Meta mạnh nhất ĐTCL Mùa ${set} - PATCH ${patch}`,
      desc: `Giới thiệu TOP đội hình Meta mạnh nhất ĐTCL - TFT Set ${set} - Patch ${patch}, được tuyển chọn bởi nhà vô địch thế giới Dishsoap(2 lần) và HLV Frodan.`,
    },
    "tierlist-augments": {
      title: `TOP Nâng Cấp Meta mạnh nhất ĐTCL Mùa ${set} - PATCH ${patch}`,
      desc: `TOP Nâng Cấp mạnh nhất TFT Set ${set} - PATCH ${patch}, được chọn kỹ lưỡng bởi các nhà vô địch thế giới: Dishsoap, Frodan và nhiều TOP Thách Đấu TFT khác.`,
    },
    "tierlist-items": {
      title: `TOP Trang Bị Meta mạnh nhất ĐTCL Mùa ${set} - PATCH ${patch}`,
      desc: `TOP Trang Bị Meta mạnh nhất TFT Set ${set} - Patch ${patch}, được tuyển chọn bởi các nhà vô địch thế giới: Dishsoap(2 lần) và Frodan cùng nhiều TOP Thách Đấu khác.`,
    },
    builder: {
      title: `Team Builder Siêu Tốc - Lên đội hình TFT Set ${set} - PATCH ${patch}`,
      desc: `Xây đội hình TFT dễ dàng: kéo thả unit, chọn augments, item. TFT Team Builder Siêu Tốc Set ${set} - Patch ${patch}, chia sẻ đội hình copy Team Code nhanh.`,
    },
    "builder-revival": {
      title: `Team Builder Siêu Tốc - Lên đội hình TFT Set ${set} - PATCH ${patch}`,
      desc: `Xây đội hình TFT dễ dàng: kéo thả unit, chọn augments, item. TFT Team Builder Siêu Tốc Set ${set} - Patch ${patch}, chia sẻ Link, copy Team Code nhanh.`,
    },
  };

  return (
    content[page] || {
      title: `TFT Guide ${set} - PATCH ${patch} - TOP Meta`,
      desc: `Nơi chia sẻ những TOP Đội Hình, TOP Nâng Cấp, TOP Trang Bị Meta, mẹo chơi và thông tin chi tiết về Tướng, Tộc Hệ, Nâng Cấp và Trang Bị trong TFT Set ${set} - PATCH ${patch}.`,
    }
  );
}
