import { Champion, Trait } from "@/lib/types";
import HexagonIcons from "./HexagonIcons";
import clsx from "clsx";
import PowerCard from "./PowerCard";
import IconTooltip from "../IconTooltip";

interface AnomaliedProps {
  anomalied: any;
  powerups: any;
  powerupChampions: any;
  anomaliesOverride: Record<string, any>[];
  championsMap: Record<string, Champion>;
  championsIdMap: Record<string, Champion>;
  traitsMap: Record<string, Trait>;
  style?: string;
}
/* 
anomalied: {apiName:string}
anomaliesOverride: []
 */
export default function Anomalied({
  anomalied,
  powerups,
  powerupChampions,
  anomaliesOverride,
  championsMap,
  championsIdMap,
  traitsMap,
  style,
}: AnomaliedProps) {
  if (!championsIdMap) {
    return;
  }

  // Nếu anomalied là id
  let anomalieChamp = powerupChampions.powerupChamp[anomalied];

  // Nếu anomalied không phải id mà object có key apiName
  if (!anomalieChamp) {
    anomalieChamp = powerupChampions.powerupChampApi[anomalied.apiName];
  }

  // Nếu anomalied là id
  let anomaliedId = championsIdMap[anomalied]?.apiName;

  // Nếu anomalied không phải id mà object có key apiName
  if (!anomaliedId) {
    anomaliedId = championsMap[anomalied.apiName]?.apiName;
  }

  // Nếu có anomaliesOverride riêng
  if (Array.isArray(anomaliesOverride)) {
    anomaliesOverride.forEach((obj) => {
      if (obj?.apiName === anomaliedId) {
        anomalieChamp = obj?.powerups;
      }
    });
  }

  return (
    <div
      className={clsx(
        "flex gap-4 p-4 border-2 border-green-900 rounded-lg justify-center items-center w-full md:w-80",
        style
      )}
    >
      <div className="py-4">
        <HexagonIcons
          apiName={championsIdMap && anomaliedId}
          championsMap={championsMap}
          traitsMap={traitsMap}
          items={[]}
          sizeHexagon="w-20 h-20"
        />
      </div>
      <div className="flex flex-col grow">
        {anomalieChamp.map((id: any, index: any) => (
          <div key={index} className="flex flex-col gap-2 py-3 text-sm">
            <h3
              className={clsx(
                "flex justify-center bg-slate-800 py-2 px-2 rounded-lg",
                index === 0 &&
                  "bg-gradient-to-r from-blue-500 to-purple-500 transition-colors"
              )}
            >
              <IconTooltip
                tooltipContent={
                  <PowerCard
                    name={powerups[id].name}
                    desc={powerups[id].desc}
                    set15_mechanic={powerups[id].set15_mechanic}
                  />
                }
                className="grow text-center"
              >
                {powerups[id].name}
              </IconTooltip>
            </h3>
          </div>
        ))}
      </div>
    </div>
  );
}
