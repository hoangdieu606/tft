import { Champion, Trait } from "@/lib/types";
import HexagonIcons from "./HexagonIcons";
import clsx from "clsx";
import PowerCard from "./PowerCard";
import IconTooltip from "../IconTooltip";

interface AnomaliedProps {
  anomalied: string;
  powerups: any;
  powerupChampions: any;
  championsMap: Record<string, Champion>;
  championsIdMap: Record<string, Champion>;
  traitsMap: Record<string, Trait>;
}

export default function Anomalied({
  anomalied,
  powerups,
  powerupChampions,
  championsMap,
  championsIdMap,
  traitsMap,
}: AnomaliedProps) {
  if (!championsIdMap) {
    return;
  }
  // bg-gradient-to-r from-blue-500 to-purple-500 text-transparent bg-clip-text font-black
  return (
    <div className="flex  gap-4 p-4 border-2 border-green-900 rounded-lg justify-center items-center w-full md:w-80">
      <div className="">
        <HexagonIcons
          apiName={championsIdMap && championsIdMap[anomalied].apiName}
          championsMap={championsMap}
          traitsMap={traitsMap}
          items={[]}
          sizeHexagon="w-20 h-20"
        />
      </div>
      <div className="flex flex-col grow">
        {powerupChampions[anomalied].map((apiName: any, index: any) => (
          <div
            key={index}
            className="flex flex-col gap-2 p-3 text-sm"
          >
            <span
              className={clsx(
                "flex justify-center bg-slate-800 py-2 px-2 rounded-lg",
                index === 0 &&
                  "bg-gradient-to-r from-blue-500 to-purple-500 transition-colors"
              )}
            >
              <IconTooltip
                tooltipContent={<PowerCard name={powerups[apiName].name} desc={powerups[apiName].desc} />}
              >
                {powerups[apiName].name}
              </IconTooltip>
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
