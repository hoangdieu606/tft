import Image from "next/image";
import { Guide, Champion, Trait, Item, Augment } from "@/lib/types";
import toLower from "lodash/toLower";
import CompHeadCoppy from "./CompHeadCoppy";
import CompHeadTraits from "./CompHeadTraits";
import IconTooltip from "../IconTooltip";
import AugmentCard from "../augments/AugmentCard";
import ItemCard from "../items/ItemCard";
import parse from "html-react-parser";
import clsx from "clsx";
import HexagonIcons from "./HexagonIcons";
import { getLocale } from "next-intl/server";

interface CompHeadProps {
  guide: Guide;
  championsMap: Record<string, Champion>;
  traitsMap: Record<string, Trait>;
  itemsMap: Record<string, Item>;
  augmentsMap: Record<string, Augment>;
  setNumber: number;
  currentSet: number;
  translate: any;
  anomaliedChampions?: Record<string, string>[];
}
export default async function CompHead({
  guide,
  championsMap,
  traitsMap,
  itemsMap,
  augmentsMap,
  setNumber,
  currentSet,
  translate,
  anomaliedChampions,
}: CompHeadProps) {
  const {
    mainChampion,
    mainItem,
    mainAugment,
    tier,
    title,
    metaTitle,
    style,
    augments,
    augmentTypes,
    finalComp,
  } = guide;

  const iconChamp = championsMap[mainChampion?.apiName]?.icon;
  const iconItem = itemsMap[mainItem?.apiName]?.icon;
  const nameItem = itemsMap[mainItem?.apiName]?.name;
  const iconAugment = augmentsMap[mainAugment?.apiName]?.icon;
  const nameAugment = augmentsMap[mainAugment?.apiName]?.name;

  const locale = await getLocale();
  const titleLocale = locale === "en" ? metaTitle : title;
  const finalFilter = finalComp.filter((obj) => {
    // Kiểm tra xem tướng có tồn tại trong map và có mảng traits không
    return (championsMap[obj.apiName]?.traits?.length ?? 0) > 0;
  });
  return (
    <div
      className={`tier-${tier} flex flex-col gap-8 md:border-2 md:border-green-900 md:px-8 py-8 md:py-6  relative`}
    >
      <div className="flex flex-col sm:flex-row">
        <div className="flex flex-col gap-3 p-4 justify-center items-center font-semibold sm:w-1/2">
          <div className="absolute w-[400px] h-[450px] bg-[image:radial-gradient(ellipse_at_top_left,var(--tier-gradient)_400px)] pointer-events-none z-0 top-0 left-0" />
          <div className="w-[150px] h-[150px] relative flex [filter:drop-shadow(var(--tier-bg)_0px_0px_10px)]">
            <div className="text-(--tier-bg) text-[10rem] leading-none opacity-[.4] font-black absolute h-full -left-[90px]">
              {tier}
            </div>
            <div className="flex justify-center items-center w-[150px] h-[150px] [clip-path:polygon(25%_5%,75%_5%,100%_50%,75%_95%,25%_95%,0%_50%)] bg-[var(--tier-bg)]">
              <Image
                src={iconChamp}
                alt={titleLocale}
                width={150 * 0.85}
                height={150 * 0.85}
                className="[clip-path:polygon(25%_5%,75%_5%,100%_50%,75%_95%,25%_95%,0%_50%)]"
              />
            </div>
            {iconAugment && nameAugment && (
              <IconTooltip
                tooltipContent={
                  <AugmentCard augment={augmentsMap[mainAugment.apiName]} />
                }
                className="flex justify-center items-center absolute w-10 h-10 rounded-full bottom-5 right-0 border-4 border-[var(--tier-bg)] bg-slate-900 [filter:drop-shadow(var(--tier-bg)_0px_0px_10px)] overflow-hidden"
              >
                <Image
                  src={iconAugment}
                  width={32}
                  height={32}
                  alt={nameAugment}
                />
              </IconTooltip>
            )}
            {iconItem && nameItem && (
              <IconTooltip
                tooltipContent={
                  <ItemCard
                    item={itemsMap[mainItem.apiName]}
                    itemsMap={itemsMap}
                  />
                }
                className="flex justify-center items-center absolute w-10 h-10 rounded-full bottom-5 right-0 border-4 border-[var(--tier-bg)] bg-slate-900 [filter:drop-shadow(var(--tier-bg)_0px_0px_10px)] overflow-hidden"
              >
                <Image src={iconItem} width={32} height={32} alt={nameItem} />
              </IconTooltip>
            )}
          </div>
          <h1 className="uppercase text-lime-500">{parse(titleLocale)}</h1>
          <div className="uppercase text-xs leading-4 font-bold">
            {translate("style")}: {style}
          </div>
          <CompHeadTraits
            finalComp={finalComp}
            championsMap={championsMap}
            traitsMap={traitsMap}
            itemsMap={itemsMap}
          />
        </div>
        <div className="flex flex-col gap-4 justify-center items-center font-semibold sm:w-1/2">
          <div className="flex flex-col gap-2 justify-center items-center sm:mt-6 md:mt-10">
            <h2 className="uppercase text-center">
              {translate("bestAugments")}
            </h2>
            <div className="flex flex-wrap justify-center gap-3 w-[300px]">
              {augments.map(({ apiName }) => (
                <IconTooltip
                  key={apiName}
                  tooltipContent={
                    <AugmentCard augment={augmentsMap[apiName]} />
                  }
                >
                  <Image
                    src={augmentsMap[apiName]?.icon || "/fallback-image.png"} // Thêm ảnh mặc định nếu cần
                    width={60}
                    height={60}
                    alt={augmentsMap[apiName]?.name || "Augment Icon"}
                  />
                </IconTooltip>
              ))}
            </div>
          </div>
          <div className="flex flex-col gap-4">
            <h2 className="uppercase text-center">
              {translate("augsPriority")}
            </h2>
            <div className="flex gap-2">
              {augmentTypes.map((value, index) => (
                <div
                  key={index}
                  className="flex justify-center items-center gap-2"
                >
                  <div
                    className={clsx(
                      "flex gap-2 items-center px-2 py-1 rounded-xl text-xs font-bold border-1",
                      value === "ECON" && "border-yellow-600 text-yellow-600",
                      value === "COMBAT" && "border-red-600 text-red-600",
                      value === "ITEMS" && "border-green-600 text-green-600",
                      value === "HERO" && "border-blue-600 text-blue-600",
                      value === "EMBLEM" && "border-teal-600 text-teal-600",
                    )}
                  >
                    <Image
                      src={`/assets/images/${toLower(value)}.webp`}
                      width={16}
                      height={16}
                      alt={value}
                      className={clsx(
                        "h-3 w-3",
                        value === "EMBLEM" && "h-4 w-4",
                      )}
                    />
                    <span>{value}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="mt-2 mb-4">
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
      <CompHeadCoppy
        finalComp={finalComp}
        augments={augments}
        championsMap={championsMap}
        augmentsMap={augmentsMap}
        setNumber={setNumber}
        currentSet={currentSet}
      />
    </div>
  );
}
