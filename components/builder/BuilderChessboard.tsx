import clsx from "clsx";
import BuilderHexagonIcons from "./BuilderHexagonIcons";
import { useDroppable } from "@dnd-kit/core";
import { FinalComp, Champion, Item, Trait } from "@/lib/types";
import { TrashIcon, LinkIcon, ClipboardIcon } from "@heroicons/react/20/solid";
import Button from "./Button";

interface BuilderChessboardProps {
  finalComps: FinalComp[];
  championsMap: Record<string, Champion>;
  itemsMap: Record<string, Item>;
  traitsMap: Record<string, Trait>;
  onHexagonClick: (boardIndex: number) => void;
  onRightClick: (boardIndex: number) => void;
  onClearClick: () => void;
  onCopyClick: () => void;
  onCopyTeamCodeClick: () => void;
  onItemRightClick: (boardIndex: number, itemApiName: string) => void;
}

function HexagonDroppable({
  index,
  className,
  children,
}: {
  index: number;
  className?: string;
  children?: React.ReactNode;
}) {
  const { setNodeRef } = useDroppable({
    id: index,
    data: { type: "hexagon" },
  });
  return (
    <div ref={setNodeRef} className={className}>
      {children}
    </div>
  );
}

export default function BuilderChessboard({
  finalComps,
  championsMap,
  itemsMap,
  traitsMap,
  onHexagonClick,
  onRightClick,
  onClearClick,
  onCopyClick,
  onCopyTeamCodeClick,
  onItemRightClick,
}: BuilderChessboardProps) {
  return (
    <div className="flex flex-col gap-4 p-4 pb-2 border-2 border-green-900 rounded-sm lg:w-[62%] bg-slate-950">
      <div className="flex flex-col gap-[0.5vmin] w-full mx-auto lg:px-4 transform translate-x-[1vmin] sm:translate-x-[3vmin] md:translate-x-[4vmin] lg:translate-x-0">
        {Array.from({ length: 4 }).map((_, rowIndex) => {
          const rowTranslateClass =
            rowIndex % 2 === 0
              ? "transform -translate-x-[3vmin] lg:-translate-x-[2.4vmin]"
              : "transform translate-x-[3vmin] lg:translate-x-[2.4vmin]";
          return (
            <div key={rowIndex} className={clsx("flex", rowTranslateClass)}>
              {Array.from({ length: 7 }).map((_, colIndex) => {
                const index = rowIndex * 7 + colIndex;
                const comp = finalComps.find((obj) => obj.boardIndex === index);
                return (
                  <HexagonDroppable
                    key={index}
                    index={index}
                    className={clsx(
                      "flex justify-center items-center transform mb-2 md:mb-4 w-[12vmin] aspect-square",
                      !comp &&
                        "bg-slate-800 [clip-path:polygon(50%_0%,_95%_25%,_95%_75%,_50%_100%,_5%_75%,_5%_25%)]"
                    )}
                  >
                    {comp && (
                      <div
                        key={comp.boardIndex}
                        className="w-full aspect-square"
                      >
                        <BuilderHexagonIcons
                          championSize={100}
                          itemSize={30}
                          apiName={comp.apiName}
                          championsMap={championsMap}
                          items={comp.items}
                          itemsMap={itemsMap}
                          traitsMap={traitsMap}
                          stars={comp.stars}
                          onClick={() => onHexagonClick(index)}
                          onRightClick={() => onRightClick(index)}
                          boardIndex={index}
                          onItemRightClick={onItemRightClick}
                        />
                      </div>
                    )}
                  </HexagonDroppable>
                );
              })}
            </div>
          );
        })}
      </div>
      <div className="flex justify-between text-[10px] md:text-xs">
        <Button icon={TrashIcon} text="Clear" onClick={onClearClick} />
        <Button icon={LinkIcon} text="Copy URL" onClick={onCopyClick} />
        <Button
          icon={ClipboardIcon}
          text="Copy TeamCode"
          onClick={onCopyTeamCodeClick}
        />
      </div>
    </div>
  );
}
