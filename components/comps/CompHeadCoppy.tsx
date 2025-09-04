"use client";
import {
  XMarkIcon,
  DocumentIcon,
  LinkIcon,
  WrenchIcon,
} from "@heroicons/react/20/solid";
import { FinalComp, Champion, Carousel, Augment } from "@/lib/types";
import { copyToClipboard, teamCode } from "@/lib/tools";
import { useRouter } from "@/i18n/navigation";
import Tooltip from "@mui/material/Tooltip";

interface CompHeadCoppyProps {
  finalComp: FinalComp[];
  augments: Carousel[];
  championsMap: Record<string, Champion>;
  augmentsMap: Record<string, Augment>;
  setNumber: number;
  currentSet: number;
  filterType?: string;
}

interface ButtonListProps {
  tooltipTitle: string;
  icon: React.ComponentType<{ className: string }>;
  onClick: () => void;
  ariaLabel: string;
}

const ButtonList = ({
  tooltipTitle,
  icon: Icon,
  onClick,
  ariaLabel,
}: ButtonListProps) => {
  const buttonClasses =
    "bg-gradient-to-r from-blue-500 to-purple-500 py-1 px-4 rounded-full hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-white focus:ring-opacity-75 transition-colors cursor-pointer";
  const heroiconsStyle = "size-4 fill-white";

  return (
    <Tooltip
      title={tooltipTitle}
      placement="top"
      componentsProps={{
        tooltip: {
          sx: {
            backgroundColor: "#0f1510 !important",
            borderRadius: "4px !important",
            border: "1px solid var(--color-slate-800)",
            color: "#fff !important",
            padding: "4px 8px !important",
            fontSize: "0.6875rem !important",
            maxWidth: "300px",
            margin: "2px",
            wordWrap: "break-word",
            fontWeight: 500,
          },
        },
      }}
    >
      <button
        onClick={onClick}
        className={buttonClasses}
        aria-label={ariaLabel}
      >
        <Icon className={heroiconsStyle} />
      </button>
    </Tooltip>
  );
};

export default function CompHeadCoppy({
  finalComp,
  augments,
  championsMap,
  augmentsMap,
  setNumber,
  currentSet,
}: CompHeadCoppyProps) {
  const router = useRouter();

  // handleCopyTeamCode
  const handleCopyTeamCode = () => {
    const fullCode = teamCode(finalComp, championsMap, setNumber);
    copyToClipboard(fullCode, "Team code copied!");
  };

  // handleCopyLink
  const handleCopyLink = () => {
    copyToClipboard(window.location.href, "Link copied!");
  };

  // handleDirect
  const handleDirect = () => {
    const selectedAugments = augments
      ? augments
          .map((carousel) => augmentsMap[carousel.apiName])
          .filter((aug): aug is Augment => !!aug)
      : [];

    sessionStorage.setItem("finalComp", JSON.stringify(finalComp));
    sessionStorage.setItem("augments", JSON.stringify(selectedAugments));

    if (setNumber === currentSet) {
      router.push("/builder");
    } else if (setNumber + 1 === currentSet) {
      router.push("/builder-finally");
    } else {
      router.push("/builder-revival");
    }
  };

  // handleClose
  const handleClose = () => {
    if (setNumber === currentSet) {
      router.push("/tierlist/style/all");
    } else if (setNumber + 1 === currentSet) {
      router.push("/tierlist-finally");
    } else {
      router.push("/tierlist-revival");
    }
  };

  // Mảng cấu hình cho các nút
  const buttonConfigs = [
    {
      tooltipTitle: "Copy Team Code",
      icon: DocumentIcon,
      onClick: handleCopyTeamCode,
      ariaLabel: "Copy Team Code",
    },
    {
      tooltipTitle: "Copy Link",
      icon: LinkIcon,
      onClick: handleCopyLink,
      ariaLabel: "Copy Link",
    },
    {
      tooltipTitle: "Open in Builder",
      icon: WrenchIcon,
      onClick: handleDirect,
      ariaLabel: "Open in Builder",
    },
    {
      tooltipTitle: "Close",
      icon: XMarkIcon,
      onClick: handleClose,
      ariaLabel: "Close",
    },
  ];

  return (
    <div className="absolute top-2 right-2 md:top-4 md:right-4 flex gap-3">
      {buttonConfigs.map((config, idx) => (
        <ButtonList
          key={idx}
          tooltipTitle={config.tooltipTitle}
          icon={config.icon}
          onClick={config.onClick}
          ariaLabel={config.ariaLabel}
        />
      ))}
    </div>
  );
}
