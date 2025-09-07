import parse from "html-react-parser";
import Image from "next/image";

interface PowerCardProps {
  name: string;
  desc: string;
  set15_mechanic: Record<string, string | number>;
}

// 1. Tạo một mảng cấu hình cho các mechanic
// Đặt ở ngoài component để không phải khởi tạo lại mỗi lần render
const mechanicConfig = [
  {
    key: "Weight",
    label: (value: any) => `Weight: ${value}`,
    className:
      "rounded-lg px-2 py-0.5 text-xs bg-gradient-to-r from-blue-500 to-purple-500 transition-colors",
  },
  { key: "AllowMultiple", label: "Multiple" },
  { key: "IsCommon", label: "Common" },
  { key: "IsWeird", label: "Weird" },
  { key: "IsStacking", label: "Stacking" },
  { key: "IsChampion", label: "Champion Specific" },
  { key: "IsTrait", label: "Trait" },
  { key: "IsDuo", label: "Duo" },
  { key: "TraitLevel", label: (value: any) => `Trait Min: lvl ${value}` },
  { key: "MinStage", label: (value: any) => `Min Stage: ${value}` },
  { key: "MaxStage", label: (value: any) => `Max Stage: ${value}` },
  { key: "MinLevel", label: (value: any) => `Min Level: ${value}` },
  { key: "MaxLevel", label: (value: any) => `Max Level: ${value}` },
  {
    key: "MinPlayerHealth",
    label: (value: any) => `Min HP: ${value}`,
  },
];

const defaultMechanicClassName =
  "rounded-lg bg-slate-800 px-2 py-0.5 text-xs";

export default function PowerCard({
  name,
  desc,
  set15_mechanic,
}: PowerCardProps) {
  return (
    <div className="py-2 px-4 bg-slate-950 rounded-lg w-80 flex flex-col gap-2 border border-slate-600">
      <div className="flex gap-3 items-center">
        <Image
          src="/assets/images/powerup-icon.png"
          alt="powerup icon"
          width={24}
          height={24}
          className="w-6 h-6 rounded-sm"
        />
        <span className="font-black">{name}</span>
      </div>
      <div className="flex flex-wrap gap-1 font-bold">
        {/* 2. Render trực tiếp từ JSX */}
        {set15_mechanic &&
          mechanicConfig.map((config) => {
            // Lấy giá trị tương ứng từ prop
            const value = set15_mechanic[config.key];

            // Nếu không có giá trị thì không render gì cả
            if (!value) return null;

            // Xác định nội dung và class cho thẻ span
            const label =
              typeof config.label === "function"
                ? config.label(value)
                : config.label;
            const className = config.className || defaultMechanicClassName;

            return (
              <span key={config.key} className={className}>
                {label}
              </span>
            );
          })}
      </div>
      <div className="font-semibold text-xs opacity-90">{parse(desc)}</div>
    </div>
  );
}