import { GenericDataResponse, Trait, Champion } from "@/lib/types";
import { DataFetcher } from "@/lib/data";
import keyBy from "lodash/keyBy";

// Hàm sinh đội hình bằng thuật toán đệ quy
function generateValidTeamCompositions(
  dataChampions: GenericDataResponse<Champion>,
  dataTraits: GenericDataResponse<Trait>,
  maxResults: number = 500, // Tổng số đội hình tối đa
  batchSize: number = 5 // Số đội hình mỗi đợt
): string[][] {
  // Lọc các đặc điểm không độc nhất (breakpoints.length > 1)
  const nonUniqueTraits = dataTraits.data.filter(
    (trait) => trait.breakpoints.length > 1
  );
  const nonUniqueTraitApiNames = new Set(nonUniqueTraits.map((trait) => trait.apiName));

  // Debug: Log số đặc điểm không độc nhất
  console.log(`Số đặc điểm không độc nhất: ${nonUniqueTraits.length}`);

  // Tạo map từ apiName của tướng đến danh sách đặc điểm không độc nhất
  const championToTraits: Record<string, string[]> = {};
  for (const champion of dataChampions.data) {
    championToTraits[champion.apiName] = champion.traits.filter((trait) =>
      nonUniqueTraitApiNames.has(trait)
    );
  }

  // Khởi tạo danh sách tướng khả dụng
  let allChampions = Object.keys(championToTraits)
    .filter((champion) => championToTraits[champion].length > 0)
    .sort((a, b) => championToTraits[b].length - championToTraits[a].length);

  // Debug: Log số tướng ban đầu
  console.log(`Số tướng khả dụng ban đầu: ${allChampions.length}`);

  // Hàm kiểm tra số đặc điểm được kích hoạt bởi một đội hình
  function countActivatedTraits(team: string[]): number {
    const traitCounts: Record<string, number> = {};
    for (const champion of team) {
      const traits = championToTraits[champion] || [];
      for (const trait of traits) {
        traitCounts[trait] = (traitCounts[trait] || 0) + 1;
      }
    }

    let activatedTraits = 0;
    for (const trait of nonUniqueTraits) {
      const count = traitCounts[trait.apiName] || 0;
      if (count >= trait.breakpoints[0]) {
        activatedTraits++;
      }
    }
    return activatedTraits;
  }

  // Hàm ước lượng số đặc điểm tối đa có thể đạt được
  function estimateMaxTraits(team: string[], remainingChampions: string[]): number {
    const traitCounts: Record<string, number> = {};
    for (const champion of team) {
      const traits = championToTraits[champion] || [];
      for (const trait of traits) {
        traitCounts[trait] = (traitCounts[trait] || 0) + 1;
      }
    }

    const usedTraits = new Set(Object.keys(traitCounts));
    let maxTraits = Object.keys(traitCounts).length;

    for (const champion of remainingChampions) {
      for (const trait of championToTraits[champion]) {
        if (!usedTraits.has(trait)) {
          maxTraits++;
          usedTraits.add(trait);
          break;
        }
      }
    }
    return maxTraits;
  }

  // Hàm sinh tổ hợp đội hình với cắt tỉa
  function generateCombinations(
    champions: string[],
    start: number,
    currentTeam: string[],
    result: string[][],
    maxResults: number
  ) {
    if (result.length >= maxResults) return;

    if (currentTeam.length === 8) {
      if (countActivatedTraits(currentTeam) >= 8) {
        result.push([...currentTeam]);
      }
      return;
    }

    const remainingChampions = champions.slice(start);
    if (remainingChampions.length < 8 - currentTeam.length) return;
    if (estimateMaxTraits(currentTeam, remainingChampions) < 8) return;

    for (let i = start; i < champions.length; i++) {
      currentTeam.push(champions[i]);
      generateCombinations(champions, i + 1, currentTeam, result, maxResults);
      currentTeam.pop();
    }
  }

  const finalResult: string[][] = [];
  let batchCount = 0;

  while (finalResult.length < maxResults && allChampions.length >= 8) {
    batchCount++;
    console.log(`Đợt ${batchCount} - Số tướng khả dụng: ${allChampions.length}`);

    // Sinh 5 đội hình trong đợt này
    const batchResult: string[][] = [];
    generateCombinations(allChampions, 0, [], batchResult, batchSize);

    if (batchResult.length === 0) {
      console.log(`Đợt ${batchCount}: Không tìm được đội hình hợp lệ`);
      break;
    }

    // Thêm đội hình từ đợt này vào kết quả cuối
    finalResult.push(...batchResult);

    // Đếm số lần xuất hiện của mỗi tướng trong đợt
    const championCountInBatch: Record<string, number> = {};
    allChampions.forEach((champion) => {
      championCountInBatch[champion] = 0;
    });
    for (const team of batchResult) {
      for (const champion of team) {
        championCountInBatch[champion]++;
      }
    }

    // Loại bỏ các tướng xuất hiện trong cả 5 đội hình
    const championsToRemove = Object.keys(championCountInBatch).filter(
      (champion) => championCountInBatch[champion] >= 5
    );
    allChampions = allChampions.filter(
      (champion) => !championsToRemove.includes(champion)
    );

    console.log(`Đợt ${batchCount}: Loại bỏ ${championsToRemove.length} tướng:`, championsToRemove);
    console.log(`Số đội hình hiện tại: ${finalResult.length}`);
  }

  // Debug: Log số lần xuất hiện của tướng trong toàn bộ kết quả
  const finalChampionCount: Record<string, number> = {};
  allChampions.forEach((champion) => {
    finalChampionCount[champion] = 0;
  });
  for (const team of finalResult) {
    for (const champion of team) {
      finalChampionCount[champion] = (finalChampionCount[champion] || 0) + 1;
    }
  }
  console.log("Số lần xuất hiện của tướng:", finalChampionCount);

  return finalResult;
}

export default async function Trait8Page() {
  const dataTraits = await DataFetcher("traits");
  const dataChampions = await DataFetcher("champions");

  if (
    !dataTraits ||
    !dataChampions ||
    !("data" in dataTraits) ||
    !("data" in dataChampions)
  ) {
    return (
      <p>Không thể tải dữ liệu tướng hoặc tộc hệ. Vui lòng thử lại sau!</p>
    );
  }

  const start = performance.now();
  const result = generateValidTeamCompositions(dataChampions, dataTraits, 10, 5);
  const totalComp = result.length;
  console.log(`Tổng số đội hình: ${totalComp}`);
  console.log(`Thời gian chạy: ${(performance.now() - start) / 1000} giây`);
  const championsMap = keyBy(dataChampions.data, "apiName");

  return (
    <div className="p-4">
      <h1 className="text-2xl font-bold mb-4">
        Đội hình với ít nhất 8 đặc điểm (Tổng: {totalComp})
      </h1>
      {result.length > 0 ? (
        <ul className="space-y-4">
          {result.map((team, index) => (
            <li key={index} className="border p-4 rounded-lg">
              <h2 className="text-lg font-semibold">Đội hình {index + 1}</h2>
              <div className="flex flex-wrap gap-4 mt-2">
                {team.map((apiName) => {
                  const champion = championsMap[apiName];
                  return (
                    <div
                      key={apiName}
                      className="flex items-center space-x-2 border p-2 rounded"
                    >
                      <img
                        src={champion?.icon || "/placeholder.png"}
                        alt={champion?.name || "Unknown"}
                        className="w-12 h-12 object-cover rounded"
                      />
                      <span>{champion?.name || apiName}</span>
                    </div>
                  );
                })}
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <p>Không tìm thấy đội hình nào thỏa mãn điều kiện!</p>
      )}
    </div>
  );
}