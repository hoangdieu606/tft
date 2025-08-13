import { Champion, Trait } from "@/lib/types";
import HexagonIcons from "./HexagonIcons";
import clsx from "clsx";
import PowerCard from "./PowerCard";
import IconTooltip from "../IconTooltip";
import { FetchAny } from "@/lib/fetchAny";
import { fetchServerResponse } from "next/dist/client/components/router-reducer/fetch-server-response";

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

  let anomalieChamp = powerupChampions[anomalied];

  if(!anomalieChamp) {
    const powerupChampApi:any = FetchAny("powerup-champions-api")
    anomalieChamp = powerupChampApi[anomalied];
  }

  let anomaliedId = championsIdMap[anomalied]?.apiName;

  if (!anomaliedId) {
    anomaliedId = championsMap[anomalied.apiName]?.apiName;
  }

  if (Array.isArray(anomaliesOverride)) {
    anomaliesOverride.forEach((obj) => {
      if (obj?.apiName === anomaliedId) {
        anomalieChamp = obj?.powerups;
      }
    });
  }
  console.log(anomalied,anomaliesOverride,anomaliedId)
  return (
    <div
      className={clsx(
        "flex gap-4 p-4 border-2 border-green-900 rounded-lg justify-center items-center w-full md:w-80",
        style
      )}
    >
      <div>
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
          <div key={index} className="flex flex-col gap-2 p-3 text-sm">
            <span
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
                  />
                }
                className="grow text-center"
              >
                {powerups[id].name}
              </IconTooltip>
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
