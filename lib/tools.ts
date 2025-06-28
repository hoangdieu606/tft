import { toast } from "react-toastify";
import padEnd from "lodash/padEnd";
import { FinalComp, Champion } from "@/lib/types";

// CopyToClipboard
export const copyToClipboard = async (
  textToCopy: string,
  successMessage: string
) => {
  try {
    await navigator.clipboard.writeText(textToCopy);
    toast.success(successMessage);
  } catch (err) {
    console.error("Failed to copy:", err);
    toast.error("Failed to copy");
  }
};

// TeamCode
export const teamCode = (
  finalComp: FinalComp[],
  championsMap: Record<string, Champion>,
  setNumber: number
) => {
  let hexIndexSring = "02";
  finalComp.forEach((champ) => {
    const hexIndex = championsMap[champ.apiName]?.hexIndex;
    if (hexIndex) {
      hexIndexSring += hexIndex;
    } else {
      console.warn(`hexIndex not found for ${champ.apiName}`);
    }
  });
  return `${padEnd(hexIndexSring, 32, "0")}TFTSet${setNumber}`;
};
