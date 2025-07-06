"use client";

import { useState, useCallback, useEffect } from "react";
import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
  DragStartEvent,
  DragOverlay,
} from "@dnd-kit/core";
import BuilderChampions from "./BuilderChampions";
import BuilderItems from "./BuilderItems";
import BuilderAugments from "./BuilderAugments";
import BuilderChessboard from "./BuilderChessboard";
import HexagonIcons from "../comps/HexagonIcons";
import { Champion, Item, Trait, Augment, FinalComp } from "@/lib/types";
import CompHeadTraits from "../comps/CompHeadTraits";
import Image from "next/image";
import findIndex from "lodash/findIndex";
import SelectedAugs from "./SelectedAugs";
import BuilderTabs from "./BuilderTabs";
import {
  copyToClipboard,
  teamCode,
  encodeBuilderData,
  decodeBuilderData,
} from "@/lib/tools";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

interface BuilderProps {
  champions: Champion[];
  items: Item[];
  augments: Augment[];
  traits: Trait[];
  championsMap: Record<string, Champion>;
  traitsMap: Record<string, Trait>;
  itemsMap: Record<string, Item>;
  augmentsMap: Record<string, Augment>;
  initialListChampions: Champion[];
  initialListItems: Item[];
  initialListAugments: Augment[];
  setNumber: number;
}

export default function Builder({
  champions,
  items,
  augments,
  // traits,
  championsMap,
  traitsMap,
  itemsMap,
  augmentsMap,
  initialListChampions,
  initialListItems,
  initialListAugments,
  setNumber,
}: BuilderProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  // Hàm thuần tuý lấy finalComps khởi tạo
  function getInitialFinalComp(): FinalComp[] {
    if (typeof window === "undefined") return [];
    const params = new URLSearchParams(window.location.search);
    const query = params.get("b");
    if (query) {
      try {
        return decodeBuilderData(query, champions, items, augments).finalComps;
      } catch {
        return [];
      }
    }
    const storedComps = sessionStorage.getItem("finalComp");
    if (storedComps) {
      return JSON.parse(storedComps);
    }
    return [];
  }

  // Hàm thuần tuý lấy selectedAugments khởi tạo
  function getInitialSelectedAugments(): Augment[] {
    if (typeof window === "undefined") return [];
    const params = new URLSearchParams(window.location.search);
    const query = params.get("b");
    if (query) {
      try {
        return decodeBuilderData(query, champions, items, augments)
          .selectedAugments;
      } catch {
        return [];
      }
    }
    const storedAugs = sessionStorage.getItem("augments");
    if (storedAugs) {
      return JSON.parse(storedAugs);
    }
    return [];
  }

  const [finalComps, setFinalComps] =
    useState<FinalComp[]>(getInitialFinalComp);
  const [selectedAugments, setSelectedAugments] = useState<Augment[]>(
    getInitialSelectedAugments
  );

  // State để track việc đã load từ sessionStorage
  const [hasLoadedFromStorage, setHasLoadedFromStorage] = useState(false);

  // Xóa sessionStorage sau khi đã load dữ liệu thành công
  useEffect(() => {
    if (!hasLoadedFromStorage) {
      // Kiểm tra xem có dữ liệu từ sessionStorage không
      const hasStoredComps = sessionStorage.getItem("finalComp");
      const hasStoredAugs = sessionStorage.getItem("augments");
      
      // Nếu có dữ liệu từ sessionStorage thì xóa sessionStorage
      if ((hasStoredComps || hasStoredAugs)) {
        // Đợi một frame để đảm bảo component đã render xong
        requestAnimationFrame(() => {
          sessionStorage.removeItem("finalComp");
          sessionStorage.removeItem("augments");
        });
      }
      setHasLoadedFromStorage(true);
    }
  }, [hasLoadedFromStorage]);


  const [activeTab, setActiveTab] = useState<
    "champions" | "items" | "augments"
  >("champions");
  const [activeChampion, setActiveChampion] = useState<{
    apiName: string;
    boardIndex?: number | undefined;
    items: string[];
    stars?: number;
  } | null>(null);
  const [activeItem, setActiveItem] = useState<string | null>(null);
  const [listChampions, setListChampions] =
    useState<Champion[]>(initialListChampions);
  const [filterCost, setFilterCost] = useState("1 cost");
  const [listItems, setListItems] = useState<Item[]>(initialListItems);
  const [filterTypeItem, setFilterTypeItem] = useState("craftables");
  const [listAugments, setListAugments] =
    useState<Augment[]>(initialListAugments);
  const [filterTierAugment, setFilterTierAugment] = useState("silver");

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    }),
    useSensor(KeyboardSensor)
  );

  function handleDragStart(event: DragStartEvent) {
    const activeComp = finalComps.find(
      (c) => c.boardIndex === Number(event.active.id)
    ) || { apiName: event.active.data.current?.championApi, items: [] };
    const itemApi = event.active.data.current?.itemApi;
    if (itemApi) {
      setActiveItem(itemApi);
      setActiveChampion(null);
      return;
    }
    if (activeComp) {
      setActiveChampion({ ...activeComp });
      setActiveItem(null);
    }
  }

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    setActiveChampion(null);
    setActiveItem(null);

    const sourceIsFromBoard = active.data.current?.from === "board";
    const sourceIsFromList = active.data.current?.from === "list";
    const typeItem = active.data.current?.type === "item";

    // Trường hợp 1: Thả ra ngoài để xóa tướng
    if (sourceIsFromBoard && !over) {
      setFinalComps((prev) =>
        prev.filter((c) => c.boardIndex !== Number(active.id))
      );
      return;
    }

    // Trường hợp 2: Kéo tướng mới từ danh sách vào ô lục giác trống
    if (sourceIsFromList && !typeItem && over) {
      const targetPosition = Number(over.id);
      const championOnTarget = finalComps.find(
        (c) => c.boardIndex === targetPosition
      );
      if (!championOnTarget) {
        const newChampionApi = active.data.current?.championApi;
        if (newChampionApi) {
          setFinalComps((prev) => [
            ...prev,
            {
              apiName: newChampionApi,
              boardIndex: targetPosition,
              stars: 1,
              items: [],
            },
          ]);
        }
      }
      return;
    }

    // Trường hợp 3: Thả trang bị vào tướng trên bàn cờ

    if (typeItem && over) {
      const targetPosition = Number(over.id);
      const championOnTarget = finalComps.find(
        (c) => c.boardIndex === targetPosition
      );
      if (championOnTarget) {
        const newItemApi = active.data.current?.itemApi;
        if (newItemApi) {
          setFinalComps((prev) =>
            prev.map((c) => {
              if (c.boardIndex === championOnTarget.boardIndex) {
                if (c.items.length >= 3) {
                  return c;
                }
                return {
                  ...c,
                  items: [...c.items, newItemApi],
                };
              }
              return c;
            })
          );
        }
      }
      return;
    }

    // Trường hợp 4: Di chuyển hoặc hoán đổi tướng trên bàn cờ
    if (sourceIsFromBoard && over) {
      const sourcePosition = Number(active.id);
      const targetPosition = Number(over.id);
      const championOnTarget = finalComps.find(
        (c) => c.boardIndex === targetPosition
      );

      if (championOnTarget) {
        // Hoán đổi vị trí của hai tướng
        setFinalComps((prev) =>
          prev.map((c) => {
            if (c.boardIndex === sourcePosition) {
              return { ...c, boardIndex: targetPosition };
            }
            if (c.boardIndex === targetPosition) {
              return { ...c, boardIndex: sourcePosition };
            }
            return c;
          })
        );
      } else {
        // Di chuyển tướng đến ô lục giác trống
        setFinalComps((prev) =>
          prev.map((c) =>
            c.boardIndex === sourcePosition
              ? { ...c, boardIndex: targetPosition }
              : c
          )
        );
      }
    }
    // --- XỬ LÝ KÉO-THẢ ITEM TRÊN BÀN CỜ ---
    // 1. Kéo item từ tướng trên bàn cờ ra ngoài để xóa
    if (active.data.current?.from === "board-item" && !over) {
      const boardIndex = active.data.current?.boardIndex;
      const itemApiName = active.data.current?.itemApi;
      setFinalComps((prev) =>
        prev.map((c) =>
          c.boardIndex === boardIndex
            ? {
                ...c,
                items: (() => {
                  const index = findIndex(c.items, (i) => i === itemApiName);
                  if (index !== -1) {
                    return [
                      ...c.items.slice(0, index),
                      ...c.items.slice(index + 1),
                    ];
                  }
                  return c.items;
                })(),
              }
            : c
        )
      );
      return;
    }

    // 2. Kéo item từ tướng này sang tướng khác
    if (
      active.data.current?.from === "board-item" &&
      over &&
      over.data?.current?.type === "hexagon"
    ) {
      const fromBoardIndex = active.data.current?.boardIndex;
      const itemApiName = active.data.current?.itemApi;
      const toBoardIndex = Number(over.id);
      setFinalComps((prev) => {
        let newComps = prev;
        // Xóa item đầu tiên khỏi tướng gốc
        newComps = newComps.map((c) =>
          c.boardIndex === fromBoardIndex
            ? {
                ...c,
                items: (() => {
                  const index = findIndex(c.items, (i) => i === itemApiName);
                  if (index !== -1) {
                    return [
                      ...c.items.slice(0, index),
                      ...c.items.slice(index + 1),
                    ];
                  }
                  return c.items;
                })(),
              }
            : c
        );
        // Thêm item vào tướng mới nếu còn slot
        newComps = newComps.map((c) =>
          c.boardIndex === toBoardIndex && c.items.length < 3
            ? { ...c, items: [...c.items, itemApiName] }
            : c
        );
        return newComps;
      });
      return;
    }
    // --- HẾT XỬ LÝ KÉO-THẢ ITEM TRÊN BÀN CỜ ---
  }

  // handleChampionsListClick với useCallback
  const handleChampionsListClick = useCallback((champion: Champion) => {
    setFinalComps((prev) => {
      const usedIndexes = prev.map((c) => c.boardIndex);
      let priorityIndexes: number[] = [];
      const range = champion.stats?.range || 1;
      const rows = [
        Array.from({ length: 7 }, (_, i) => i),
        Array.from({ length: 7 }, (_, i) => i + 7),
        Array.from({ length: 7 }, (_, i) => i + 14),
        Array.from({ length: 7 }, (_, i) => i + 21),
      ];
      if (range === 1) {
        priorityIndexes = [...rows[0], ...rows[1], ...rows[2], ...rows[3]];
      } else if (range === 2) {
        priorityIndexes = [...rows[1], ...rows[2], ...rows[3], ...rows[0]];
      } else {
        priorityIndexes = [...rows[3], ...rows[2], ...rows[1], ...rows[0]];
      }
      const idx = priorityIndexes.find((i) => !usedIndexes.includes(i));
      if (typeof idx !== "number") return prev;
      return [
        ...prev,
        { apiName: champion.apiName, boardIndex: idx, stars: 1, items: [] },
      ];
    });
  }, []);

  // handleItemsListClick với useCallback
  const handleItemsListClick = useCallback((item: Item) => {
    setFinalComps((prev) => {
      // Tìm tướng được thêm vào gần nhất (từ cuối mảng về đầu) chưa đủ 3 item
      const idx = findIndex([...prev].reverse(), (c) => c.items.length < 3);
      if (idx === -1) return prev;
      // idx là index trong mảng đảo ngược, cần chuyển về index gốc
      const realIdx = prev.length - 1 - idx;
      // Thêm item vào tướng đó
      return prev.map((c, i) =>
        i === realIdx ? { ...c, items: [...c.items, item.apiName] } : c
      );
    });
  }, []);

  // handleAugmentClick với useCallback
  const handleAugmentClick = useCallback((augment: Augment) => {
    setSelectedAugments((prev) => {
      const exists = prev.some((a) => a.apiName === augment.apiName);
      if (exists) {
        // Nếu đã có thì loại bỏ (toggle)
        return prev.filter((a) => a.apiName !== augment.apiName);
      } else {
        // Nếu chưa có thì thêm vào, nhưng chỉ tối đa 8 augment
        if (prev.length >= 8) return prev;
        return [...prev, augment];
      }
    });
  }, []);

  // handleActionBuilderAgs với useCallback
  const handleActionBuilderAgs = useCallback((action: string) => {
    if (action === "clear") {
      setSelectedAugments([]);
    }
    if (action === "ok") {
      setActiveTab("champions");
    }
  }, []);

  // handleFilterChampions với useCallback
  const handleFilterChampions = useCallback(
    (type: string) => {
      const match = type.match(/^(\d) cost$/);
      if (match) {
        const cost = parseInt(match[1]);
        setListChampions(champions.filter((champ) => champ.cost === cost));
        setFilterCost(type);
      } else {
        // Lọc các champions có cost khác với các giá trị đã matched trước đó
        const matchedCosts = [1, 2, 3, 4, 5];
        setListChampions(
          champions.filter((champ) => !matchedCosts.includes(champ.cost))
        );
        setFilterCost("Other");
      }
    },
    [champions]
  );

  // handleFilterItems với useCallback
  const handleFilterItems = useCallback(
    (type: string) => {
      const validTypes = ["craftables", "radiants", "ornns", "emblems"];
      if (validTypes.includes(type)) {
        setListItems(items.filter((item) => item.type === type));
        setFilterTypeItem(type);
      } else {
        setListItems(items.filter((item) => !validTypes.includes(item.type)));
        setFilterTypeItem("other");
      }
    },
    [items]
  );

  // handleFilterAugments với useCallback
  const handleFilterAugments = useCallback(
    (type: string) => {
      const validTypes = ["prism", "gold", "silver"];
      if (validTypes.includes(type)) {
        setListAugments(augments.filter((augment) => augment.tier === type));
        setFilterTierAugment(type);
      } else {
        setListAugments(augments);
        setFilterTierAugment("All");
      }
    },
    [augments]
  );

  // handleHexagonClick với useCallback
  const handleHexagonClick = useCallback((boardIndex: number) => {
    setFinalComps((prev) =>
      prev.map((c) => {
        if (c.boardIndex !== boardIndex) return c;
        let newStars = c.stars;
        if (c.stars === 1) newStars = 3;
        else if (c.stars === 3) newStars = 4;
        else if (c.stars === 4) newStars = 1;
        return { ...c, stars: newStars };
      })
    );
  }, []);

  // handleRightClick với useCallback
  const handleRightClick = useCallback((boardIndex: number) => {
    setFinalComps((prev) => prev.filter((c) => c.boardIndex !== boardIndex));
  }, []);

  // handleItemRightClick với useCallback
  const handleItemRightClick = useCallback(
    (boardIndex: number, itemApiName: string) => {
      setFinalComps((prev) =>
        prev.map((c) => {
          if (c.boardIndex === boardIndex) {
            const itemIndex = c.items.indexOf(itemApiName);
            if (itemIndex > -1) {
              const newItems = [...c.items];
              newItems.splice(itemIndex, 1);
              return { ...c, items: newItems };
            }
          }
          return c;
        })
      );
    },
    []
  );

  // handleClear với useCallback
  const handleClear = useCallback(() => setFinalComps([]), []);

  // handleCopyUrl với useCallback
  const handleCopyUrl = useCallback(() => {
    copyToClipboard(window.location.href, "Link copied!");
  }, []);

  // handleCopyTeamCode với useCallback
  const handleCopyTeamCode = useCallback(() => {
    const fullCode = teamCode(finalComps, championsMap, setNumber);
    copyToClipboard(fullCode, "Team code copied!");
  }, [finalComps, championsMap, setNumber]);

  // handleTabClick
  const handleTabClick = useCallback(
    (tab: "champions" | "items" | "augments") => {
      setActiveTab(tab);
    },
    []
  );

  useEffect(() => {
    const params = new URLSearchParams(searchParams.toString());
    // Dọn dẹp các params cũ không còn sử dụng
    params.delete("comps");
    params.delete("augs");

    // Chỉ mã hóa và đặt param nếu có dữ liệu
    if (finalComps.length > 0 || selectedAugments.length > 0) {
      const encodedData = encodeBuilderData(
        finalComps,
        selectedAugments,
        champions,
        items,
        augments
      );
      params.set("b", encodedData);
    } else {
      // Nếu không có dữ liệu, đảm bảo param 'b' bị xóa
      params.delete("b");
    }

    // Chỉ push khi có sự thay đổi thực sự để tránh vòng lặp render
    if (params.toString() !== searchParams.toString()) {
      router.replace(`${pathname}?${params.toString()}`, { scroll: false });
    }
  }, [
    finalComps,
    selectedAugments,
    pathname,
    router,
    searchParams,
    champions,
    items,
    augments,
  ]);

  return (
    <DndContext
      sensors={sensors}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
    >
      <div className="flex flex-col gap-4 overflow-hidden">
        <div className="flex flex-col gap-3 h-auto lg:flex-row lg:h-118">
          {finalComps.length > 0 ? (
            <CompHeadTraits
              finalComp={finalComps}
              championsMap={championsMap}
              traitsMap={traitsMap}
              itemsMap={itemsMap}
              augmentsMap={augmentsMap}
              isBuilder={true}
            />
          ) : (
            <div className="text-xs flex flex-col min-h-14 p-2 border-2 border-green-900 rounded-sm justify-center lg:gap-4 min-w-[182px]">
              <h1>Tool xây dựng đội hình DTCL siêu tốc</h1>
              <p>
                Dễ dàng kéo thả unit, item, augment và Copy TeamCode dán vào
                game.
              </p>
            </div>
          )}
          <BuilderChessboard
            finalComps={finalComps}
            championsMap={championsMap}
            itemsMap={itemsMap}
            traitsMap={traitsMap}
            onHexagonClick={handleHexagonClick}
            onRightClick={handleRightClick}
            onClearClick={handleClear}
            onCopyClick={handleCopyUrl}
            onCopyTeamCodeClick={handleCopyTeamCode}
            onItemRightClick={handleItemRightClick}
          />

          <SelectedAugs selectedAugments={selectedAugments} />
        </div>
        <div className="border-2 border-green-900 rounded-sm">
          <BuilderTabs activeTab={activeTab} onTabChange={handleTabClick} />
          {/* Render Champions, Items, Augments */}
          {activeTab === "champions" && (
            <BuilderChampions
              champions={listChampions}
              onChampionClick={handleChampionsListClick}
              onFilterClick={handleFilterChampions}
              filter={filterCost}
            />
          )}
          {activeTab === "items" && (
            <BuilderItems
              items={listItems}
              onItemClick={handleItemsListClick}
              onFilterClick={handleFilterItems}
              filter={filterTypeItem}
            />
          )}
          {activeTab === "augments" && (
            <BuilderAugments
              selectedAugments={selectedAugments}
              listAugments={listAugments}
              onAugmentClick={handleAugmentClick}
              onFilterClick={handleFilterAugments}
              filter={filterTierAugment}
              onActionButton={handleActionBuilderAgs}
            />
          )}
        </div>
      </div>
      {/* DragOverlay */}
      {activeChampion && (
        <DragOverlay>
          {!activeChampion?.stars ? (
            <div
              className={`champ-cost-${
                championsMap[activeChampion.apiName].cost
              }`}
            >
              <Image
                src={championsMap[activeChampion.apiName].icon}
                alt={championsMap[activeChampion.apiName].name}
                width={56}
                height={56}
                className={`champ-border h-auto w-10 rounded-md border-2 md:w-12`}
              />
            </div>
          ) : (
            <HexagonIcons
              apiName={activeChampion.apiName}
              championsMap={championsMap}
              items={activeChampion.items}
              itemsMap={itemsMap}
              traitsMap={traitsMap}
              stars={activeChampion.stars}
              isTooltip={false}
              styleHasItem="-bottom-5 md:-bottom-6 text-[8px] md:text-xs"
              styleNotItem="-bottom-3 md:-bottom-5 text-[8px] md:text-xs"
            />
          )}
        </DragOverlay>
      )}
      {activeItem && (
        <DragOverlay>
          <div className={`tier-${itemsMap[activeItem].tier}`}>
            <Image
              src={itemsMap[activeItem].icon}
              alt={itemsMap[activeItem].name}
              width={40}
              height={40}
              className="rounded-md border-2 border-[var(--tier-color)] w-10 h-auto"
            />
          </div>
        </DragOverlay>
      )}
    </DndContext>
  );
}
