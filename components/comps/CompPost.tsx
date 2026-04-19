import parse from "html-react-parser";
import CompHead from "@/components/comps/CompHead";
import Hexagon from "@/components/comps/Hexagon";
import IconTooltip from "@/components/IconTooltip";
import ItemCard from "@/components/items/ItemCard";
import ChessBoard from "@/components/comps/ChessBoard";
import HexagonIcons from "@/components/comps/HexagonIcons";
import TeamCode from "./TeamCode";
// import Anomalied from "./Anomalied";
import { Champion, Item, Augment, Trait, Guide } from "@/lib/types";
// import AdBanner from "../AdBanner";
import { getTranslations } from "next-intl/server";
import Image from "next/image";

interface CompPostProps {
  selectedGuide: Guide;
  championsMap: Record<string, Champion>;
  traitsMap: Record<string, Trait>;
  itemsMap: Record<string, Item>;
  augmentsMap: Record<string, Augment>;
  setNumber: number;
  currentSet: number;
  // powerups?: any;
  // powerupChampions?: any;
}
export default async function CompPost({
  selectedGuide,
  championsMap,
  traitsMap,
  itemsMap,
  augmentsMap,
  setNumber,
  currentSet,
  // powerups,
  // powerupChampions,
}: CompPostProps) {
  const {
    finalComp,
    earlyComp,
    altBuilds,
    carousel,
    tips,
    anomaliedChampions,
    anomaliesOverride,
    maxCap,
    augmentsTip,
  } = selectedGuide;
  const t = await getTranslations("tierlist.metaTitle");

  return (
    <div className="w-full mx-[auto] overflow-hidden relative">
      <CompHead
        guide={selectedGuide}
        championsMap={championsMap}
        traitsMap={traitsMap}
        itemsMap={itemsMap}
        augmentsMap={augmentsMap}
        setNumber={setNumber}
        currentSet={currentSet}
        translate={t}
        anomaliedChampions={anomaliedChampions}
      />

      {/* 2: earlyComp & itemPriority */}
      <div className="flex flex-col lg:flex-row">
        <div className="flex flex-col border-t-2 border-t-green-900 md:border-2 md:border-green-900 pt-6 pb-10 gap-4 -mt-[2px] lg:border-r-0 lg:w-1/2">
          <h2 className="uppercase text-center">{t("earlyComp")}</h2>
          <div className="flex flex-wrap justify-center items-center gap-4">
            {earlyComp.map((obj, index) => (
              <HexagonIcons
                key={index}
                apiName={obj.apiName}
                championsMap={championsMap}
                items={obj.items}
                itemsMap={itemsMap}
                traitsMap={traitsMap}
                stars={obj.stars}
                sizeHexagon="w-18 h-18"
              />
            ))}
          </div>
        </div>
        {/* 3 */}
        <div className="flex flex-col border-t-2 border-t-green-900 md:border-2 md:border-green-900 py-6 gap-8 -mt-[2px] lg:w-1/2">
          <h2 className="uppercase text-center">{t("itemPriority")}</h2>
          <div className="flex flex-wrap justify-center items-center gap-4">
            {carousel.map((obj, index) => (
              <IconTooltip
                key={index}
                tooltipContent={
                  <ItemCard item={itemsMap[obj.apiName]} itemsMap={itemsMap} />
                }
              >
                <div className="w-18 h-18">
                  <Hexagon
                    imageSrc={itemsMap[obj.apiName]?.icon}
                    iconSize={72}
                    name={itemsMap[obj.apiName]?.name}
                  />
                </div>
              </IconTooltip>
            ))}
          </div>
        </div>
      </div>

      {/* Dị thường */}
      {Array.isArray(anomaliesOverride) && anomaliesOverride.length > 0 && (
        <div className="flex flex-col border-t-2 border-t-green-900 md:border-2 md:border-green-900 py-6 md:px-6 gap-4 -mt-[2px]">
          <h2 className="uppercase text-center">{t("gods")}</h2>
          <div className="flex flex-col sm:flex-row justify-center items-center gap-8">
            {anomaliesOverride.map((anomaly, index) => {
              // 1. Tách lấy tên tướng (Ahri, Kayle, Asol...)
              const name = anomaly.split("_").pop() ?? "";

              // 2. Tạo nội dung hiển thị khi hover
              const hoverText =
                index === 0
                  ? `Đề xuất chơi ${name}`
                  : `Thích hợp để chơi ${name}`;

              return (
                <div
                  key={index}
                  className="group relative flex flex-col items-center gap-2"
                >
                  {/* Tooltip hiển thị khi hover vào vùng chứa (group-hover) */}
                  <div className="absolute -top-10 scale-0 transition-all rounded bg-gray-800 p-2 text-xs text-white group-hover:scale-100 whitespace-nowrap z-10">
                    {hoverText}
                  </div>

                  <div className="relative w-16 h-20 overflow-hidden rounded-lg border border-yellow-500 transition-colors">
                    <Image
                      src={`/assets/images/img17/${name}.webp`}
                      alt={name}
                      width={360}
                      height={450}
                      className="w-full h-full object-contain"
                    />
                  </div>

                  <span
                    className={`text-xs uppercase font-semibold ${
                      index === 0
                        ? "text-yellow-400" // Màu vàng và font cực đậm cho ảnh đầu tiên
                        : "text-white " // Màu trắng và đậm vừa cho các ảnh sau
                    }`}
                  >
                    {name}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}
      {/* Đặt component HexagonIcons vào Chess Board ở đây*/}
      <div className="flex flex-col border-t-2 border-t-green-900 md:border-2 md:border-green-900 pb-8 gap-8 pt-6 md:pt-8 -mt-[2px] relative">
        <h2 className="uppercase text-center">{t("exPosition")}</h2>
        <TeamCode
          finalComp={finalComp}
          championsMap={championsMap}
          setNumber={setNumber}
        />
        <ChessBoard
          finalComp={finalComp}
          championsMap={championsMap}
          itemsMap={itemsMap}
          traitsMap={traitsMap}
          anomaliedChampions={anomaliedChampions}
        />
      </div>

      {/* 4 */}
      <div className="flex flex-col md:flex-row">
        {altBuilds?.length > 0 && (
          <div className="flex flex-col border-t-2 border-t-green-900 md:border-2 md:border-green-900 pt-6 pb-10 gap-4 -mt-[2px] md:border-r-0 md:w-1/2">
            <h2 className="uppercase text-center">{t("artifact")}</h2>
            <div className="flex flex-wrap justify-center items-center gap-4">
              {altBuilds.map((obj, index) => (
                <HexagonIcons
                  key={index}
                  apiName={obj.apiName}
                  championsMap={championsMap}
                  items={obj.items}
                  itemsMap={itemsMap}
                  traitsMap={traitsMap}
                  stars={obj.stars}
                  sizeHexagon="w-24 h-24"
                />
              ))}
            </div>
          </div>
        )}
        {/* Flex Max Cap */}
        {maxCap?.length > 0 && (
          <div className="flex flex-col border-t-2 border-t-green-900 md:border-2 md:border-green-900 pt-6 pb-10 gap-4 -mt-[2px] md:w-1/2">
            <h2 className="uppercase text-center">Flex</h2>
            <div className="flex gap-6 flex-wrap justify-center">
              <div className="flex flex-wrap justify-center items-center gap-4">
                {maxCap.map((obj, index) => (
                  // 1. Thẻ bao ngoài cùng với class "relative" để định vị hình con
                  <div key={index} className="relative group">
                    {/* 2. Hiển thị hình Hexagon nhỏ từ mảng predecessors */}
                    {obj.predecessors && obj.predecessors.length > 0 && (
                      <div
                        className={`absolute top-0 left-0 z-10 -translate-x-1/4 -translate-y-1/4 champ-cost-${championsMap[obj.predecessors[0]]?.cost} `}
                      >
                        {/* Hình hexagon nhỏ */}
                        <div
                          className="w-10 h-10 flex justify-center items-center bg-green-900 p-[1px] [clip-path:polygon(50%_0%,_95%_25%,_95%_75%,_50%_100%,_5%_75%,_5%_25%)]"
                          style={{
                            background:
                              "var(--border-color-cost, var(--color-green-900))",
                          }}
                        >
                          <div className="w-[85%] h-[85%] bg-black [clip-path:polygon(50%_0%,_95%_25%,_95%_75%,_50%_100%,_5%_75%,_5%_25%)] overflow-hidden">
                            <Image
                              src={championsMap[obj.predecessors[0]]?.icon}
                              alt={obj.predecessors[0] || "unit"}
                              width={40}
                              height={40}
                              className="object-cover w-full h-full"
                            />
                          </div>
                        </div>
                      </div>
                    )}

                    {/* 3. Component Hexagon lớn ban đầu của bạn */}
                    <HexagonIcons
                      apiName={obj.apiName}
                      championsMap={championsMap}
                      items={obj.items}
                      itemsMap={itemsMap}
                      traitsMap={traitsMap}
                      stars={obj.stars}
                      sizeHexagon="w-24 h-24"
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* 6 */}
      <div className="flex flex-col border-t-2 border-t-green-900 md:border-2 md:border-green-900 py-8 md:px-6 gap-8 -mt-[2px]">
        <h2 className="uppercase text-center">{t("stageTips")}</h2>
        <div className="p-7 border-2 border-green-900 rounded-4xl w-full relative text-justify">
          <span className="absolute px-4 bg-green-500 -top-4 left-2/4 -translate-x-1/2 rounded-full text-black">
            {t("tip")}
          </span>
          <p>{parse(augmentsTip)}</p>
        </div>
        <div className="flex flex-col md:flex-row gap-4">
          {tips.map((obj, index) => (
            <div
              key={index}
              className="flex flex-col px-6 py-4 border-2 border-green-900 rounded-4xl items-center gap-3 text-justify flex-[1]"
            >
              <h3>{obj.stage}</h3>
              <p>{parse(obj.tip)}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
