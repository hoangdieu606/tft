"use client";

import { copyToClipboard, teamCode } from "@/lib/tools";
import { FinalComp, Champion } from "@/lib/types";
import { DocumentIcon  } from "@heroicons/react/20/solid";
import Tooltip from "@mui/material/Tooltip";

interface TeamCodeProps {
  finalComp: FinalComp[];
  championsMap: Record<string, Champion>;
  setNumber: number;
}

export default function TeamCode({
  finalComp,
  championsMap,
  setNumber,
}: TeamCodeProps) {
  const handleCopyTeamCode = () => {
    const fullCode = teamCode(finalComp, championsMap, setNumber);
    copyToClipboard(fullCode, "Team code copied!");
  };

  return (
    <Tooltip
      title="Copy TeamCode"
      placement="bottom"
      componentsProps={{
        tooltip: {
          sx: {
            backgroundColor: "#0f1510 !important",
            borderRadius: "4px !important",
            border: "1px solid var(--color-slate-800)",
            color: "#fff !important",
            padding: "4px 8px !important",
            fontSize: "0.75rem !important",
            maxWidth: "300px",
            wordWrap: "break-word",
            fontWeight: 500,
          },
        },
      }}
    >
      <div
        onClick={handleCopyTeamCode}
        className="absolute right-1 top-2 md:right-3 md:top-3 p-2 cursor-pointer hover:[filter:drop-shadow(0_0_4px_var(--color-lime-400))_drop-shadow(0_0_8px_var(--color-lime-400))]"
      >
        <DocumentIcon  className="size-5 fill-white" />
      </div>
    </Tooltip>
  );
}
