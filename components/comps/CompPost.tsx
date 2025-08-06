import parse from "html-react-parser";
import CompHead from "@/components/comps/CompHead";
import Hexagon from "@/components/comps/Hexagon";
import IconTooltip from "@/components/IconTooltip";
import ItemCard from "@/components/items/ItemCard";
import ChessBoard from "@/components/comps/ChessBoard";
import HexagonIcons from "@/components/comps/HexagonIcons";
import TeamCode from "./TeamCode";
import Anomalied from "./Anomalied";
import { Champion, Item, Augment, Trait, Guide } from "@/lib/types";
import AdBanner from "../AdBanner";

interface CompPostProps {
  selectedGuide: Guide;
  championsMap: Record<string, Champion>;
  traitsMap: Record<string, Trait>;
  itemsMap: Record<string, Item>;
  augmentsMap: Record<string, Augment>;
  setNumber: number;
  currentSet: number;
  powerups?: any;
  powerupChampions?: any;
  championsIdMap?: Record<string, Champion>;
}
export default function CompPost({
  selectedGuide,
  championsMap,
  traitsMap,
  itemsMap,
  augmentsMap,
  setNumber,
  currentSet,
  powerups,
  powerupChampions,
  championsIdMap,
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
  } = selectedGuide;
  const finalFilter = finalComp.filter(
    (obj) => championsMap[obj.apiName].hexIndex
  );
  console.log(anomaliedChampions)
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
      />
      <div className="flex flex-col border-t-2 border-t-green-900 md:border-2 md:border-green-900 pt-6 pb-10 gap-4 -mt-[2px]">
        <h2 className="uppercase text-center">Đội hình hoàn thiện</h2>
        <div className="flex flex-wrap justify-center items-center gap-6">
          {finalFilter.map((obj, index) => (
            <HexagonIcons
              key={index}
              apiName={obj.apiName}
              championsMap={championsMap}
              items={obj.items}
              itemsMap={itemsMap}
              traitsMap={traitsMap}
              stars={obj.stars}
              sizeHexagon="w-24 h-24"
              anomaliedChampions={anomaliedChampions}
            />
          ))}
        </div>
      </div>
      {/* 2 */}
      <div className="flex flex-col border-t-2 border-t-green-900 md:border-2 md:border-green-900 pt-6 pb-10 gap-4 -mt-[2px]">
        <h2 className="uppercase text-center">Đội hình đầu trận</h2>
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
      <div className="flex flex-col border-t-2 border-t-green-900 md:border-2 md:border-green-900 py-6 gap-8 -mt-[2px]">
        <h2 className="uppercase text-center">Ưu tiên trang bị</h2>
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

      {/* Dị thường */}
      {anomaliedChampions.length > 0 && powerups && championsIdMap && (
        <div className="flex flex-col border-t-2 border-t-green-900 md:border-2 md:border-green-900 pt-6 pb-10 gap-4 -mt-[2px]">
          <h2 className="uppercase text-center">THỨC TỈNH</h2>
          <div className="flex flex-wrap justify-center items-center gap-4">
            {anomaliedChampions.map((anomolied, index) => (
              <Anomalied
                key={anomolied}
                anomalied={anomolied}
                championsMap={championsMap}
                championsIdMap={championsIdMap}
                traitsMap={traitsMap}
                powerups={powerups}
                powerupChampions={powerupChampions}
                anomaliesOverride={anomaliesOverride}
                style={index === 0 ? "order-1" : "order-3"}
              />
            ))}
            <div className="border-2 border-green-900 rounded-lg w-full min-h-40 md:w-80 order-2">
              <AdBanner adSlot="2629058338" />
            </div>
          </div>
        </div>
      )}
      {/* 4 */}
      {altBuilds?.length > 0 && (
        <div className="flex flex-col border-t-2 border-t-green-900 md:border-2 md:border-green-900 pt-6 pb-10 gap-4 -mt-[2px]">
          <h2 className="uppercase text-center">Tạo tác nếu có</h2>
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
      {/* Đặt component HexagonIcons vào Chess Board ở đây*/}
      <div className="flex flex-col border-t-2 border-t-green-900 md:border-2 md:border-green-900 pb-8 gap-8 pt-6 md:pt-8 -mt-[2px] relative">
        <h2 className="uppercase text-center">Ví dụ về xếp đội hình</h2>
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

      {/* Flex Max Cap */}
      {maxCap?.length > 0 && (
        <div className="flex flex-col border-t-2 border-t-green-900 md:border-2 md:border-green-900 pt-6 pb-10 gap-4 -mt-[2px]">
          <h2 className="uppercase text-center">Flex</h2>
          <div className="flex gap-6 flex-wrap justify-center">
            <div className="flex flex-wrap justify-center items-center gap-4">
              {maxCap.map((obj, index) => (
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
            <div className="border-2 border-green-900 rounded-lg w-full min-h-40 md:w-80">
              <AdBanner adSlot="1260120431" />
            </div>
          </div>
        </div>
      )}

      {/* 6 */}
      <div className="flex flex-col border-t-2 border-t-green-900 md:border-2 md:border-green-900 py-8 gap-8 -mt-[2px]">
        <h2 className="uppercase text-center">Tips các giai đoạn</h2>
        <div className="flex flex-col md:flex-row md:px-8 gap-4">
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
