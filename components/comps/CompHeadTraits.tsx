import Image from "next/image";
import { FinalComp, Champion, Trait, Item } from "@/lib/types";
import IconTooltip from "../IconTooltip";
import TraitCard from "../traits/TraitCard";
import clsx from "clsx";

// Định nghĩa kiểu cho kết quả của mỗi trait
interface TraitResult {
  apiName: string;
  name: string;
  icon: string;
  maxTraits: number;
  colors: number;
  breakpoints: number[];
}

interface CompHeadTraitsProps {
  finalComp: FinalComp[];
  championsMap: Record<string, Champion>;
  traitsMap: Record<string, Trait>;
  itemsMap: Record<string, Item>;
  isBuilder?: boolean;
}

export default function CompHeadTraits({
  finalComp,
  championsMap,
  traitsMap,
  itemsMap,
  isBuilder = false,
}: CompHeadTraitsProps) {
  // Định nghĩa kiểu cho traitCounts
  const traitCounts: Record<string, number> = {};
  const processedApiNames: Set<string> = new Set();
  finalComp.forEach((comp) => {
    // Tìm tướng trong championsMap
    const champion = championsMap[comp.apiName];
    if (champion && !processedApiNames.has(comp.apiName)) {
      // Thêm apiName vào danh sách đã xử lý
      processedApiNames.add(comp.apiName);
      // Thêm đặc điểm của tướng
      champion.traits?.forEach((traitName) => {
        const trait = traitsMap[traitName];
        if (trait) {
          traitCounts[trait.name] = (traitCounts[trait.name] || 0) + 1;
        }
      });
    }
    // Thêm đặc điểm từ vật phẩm
    comp.items?.forEach((itemApiName) => {
      const item = itemsMap[itemApiName];
      if (item && item.trait) {
        
        // Tìm trait object tương ứng với item.trait
        const traitObj = traitsMap[item.trait] || Object.values(traitsMap).find(t => t.apiName === item.trait || t.name === item.trait);

        if (traitObj) {
          // Sử dụng traitObj.name để đồng bộ với logic cộng điểm của tướng
          traitCounts[traitObj.name] = (traitCounts[traitObj.name] || 0) + 1;
        } else {
          // Fallback nếu không tìm thấy mapping
          traitCounts[item.trait] = (traitCounts[item.trait] || 0) + 1;
        }
      }
    });
  });

  // Bước 2: Ánh xạ đặc điểm sang định dạng kết quả
  const result: TraitResult[] = Object.keys(traitCounts)
    .map((traitName) => {
      const trait = traitsMap[traitName];
      if (!trait) return null;

      const maxTraits = traitCounts[traitName];
      // Tìm breakpoint cao nhất <= maxTraits
      let colorIndex = -1;
      for (let i = 0; i < (trait.breakpoints?.length || 0); i++) {
        if (maxTraits >= (trait.breakpoints?.[i] || 0)) {
          colorIndex = i;
        } else {
          break;
        }
      }
      const colors = colorIndex >= 0 ? trait.colors?.[colorIndex] || 0 : 0;

      return {
        apiName: trait.apiName,
        name: trait.name,
        icon: trait.icon,
        maxTraits,
        colors,
        breakpoints: trait.breakpoints,
      };
    })
    .filter(
      (trait): trait is TraitResult =>
        trait !== null && (isBuilder ? true : trait.colors > 0)
    );

  // Bước 3: Sắp xếp theo colors giảm dần, nếu colors bằng nhau thì theo maxTraits giảm dần
  result.sort((a, b) => {
    if (b.colors !== a.colors) {
      return b.colors - a.colors; // Sắp xếp theo colors giảm dần
    }
    return b.maxTraits - a.maxTraits; // Nếu colors bằng nhau, sắp xếp theo maxTraits giảm dần
  });
  const styleColor: { [key: string]: string } = {
    0: "bg-gray-800",
    1: "bg-[radial-gradient(#884F31ff,_#8F5433ff,_#935635ff,_#8B5132ff,_#935635ff)]",
    3: "bg-[radial-gradient(#6B717Fff,_#8B919Fff,_#7A808Eff)]",
    5: "bg-[radial-gradient(#F6A51Cff,_#F6A41Bff,_#F7B23Eff,_#F6A825ff,_#F6A723ff)]",
    6: "bg-[radial-gradient(#25B6F8ff,_#23BBF8ff,_#6CCCFBff,_#35C3FAff,_#8EC6FBff)]",
    4: "bg-[radial-gradient(#F6A717ff,_#F45905ff,_#CC3333ff,_#F47706ff,_#F43C07ff)]",
  };
  const styleComp: { [key: string]: string } = {
    0: "bg-gray-800",
    1: "bg-yellow-700",
    3: "bg-slate-400",
    5: "bg-yellow-400",
    6: "bg-blue-300",
    4: "bg-orange-500",
  };

  // Render kết quả
  return isBuilder ? (
    <div className="flex min-h-14 overflow-auto p-2 gap-2 border-2 border-green-900 rounded-sm lg:flex-col lg:overflow-x-hidden lg:w-full lg:h-full bg-slate-950">
      {result.map((trait) => (
        <IconTooltip
          key={trait.apiName}
          tooltipContent={
            <TraitCard
              trait={traitsMap[trait.name]}
              championsMap={championsMap}
            />
          }
        >
          <div className="flex items-center gap-2 w-max">
            <div className="flex w-8 h-8 md:w-10 md:h-10 relative shrink-0">
              <Image
                src={trait.icon}
                alt={`${trait.name} icon`}
                width={40}
                height={40}
                className=" absolute inset-0 w-[50%] h-auto m-auto z-10"
              />
              <span
                className={clsx(
                  "absolute inset-0 h-full [clip-path:polygon(50%_0%,_95%_25%,_95%_75%,_50%_100%,_5%_75%,_5%_25%)]",
                  styleColor[trait.colors ?? 0] || styleColor[0]
                )}
              ></span>
            </div>
            <div className="flex flex-col text-xs">
              <div className="flex gap-1 font-extrabold items-center">
                <span className="text-sm">{trait.maxTraits}</span>
                <span>-</span>
                <span>{trait.name}</span>
              </div>
              <div className="opacity-50 flex gap-1">
                {trait.breakpoints.map((num, i) =>
                  i === 0 ? num : ` - ${num}`
                )}
              </div>
            </div>
          </div>
        </IconTooltip>
      ))}
    </div>
  ) : (
    <div
      className={clsx(
        "flex flex-wrap gap-4 w-71",
        result.length < 5 && "justify-center"
      )}
    >
      {result.map((trait) => (
        <IconTooltip
          key={trait.apiName}
          tooltipContent={
            <TraitCard
              trait={traitsMap[trait.name]}
              championsMap={championsMap}
            />
          }
        >
          <div
            className={clsx(
              "flex justify-center items-center w-11 gap-1 text-xl text-black px-1 rounded-sm",
              styleComp[trait.colors ?? 0] || styleComp[0]
            )}
          >
            <Image
              src={trait.icon}
              alt={`${trait.name} icon`}
              width={20}
              height={20}
              className="invert"
            />
            <span className="leading-[normal]">{trait.maxTraits}</span>
          </div>
        </IconTooltip>
      ))}
    </div>
  );
}
