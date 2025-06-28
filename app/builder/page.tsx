import Builder from "@/components/builder/Builder";
import { DataFetcher } from "@/lib/data";
import {
  Augment,
  Champion,
  GenericDataResponse,
  Item,
  Trait,
} from "@/lib/types";
import keyBy from "lodash/keyBy";

export default async function BuilderPage() {
  const [dataChampions, dataItems, dataAugments, dataTraits] =
    await Promise.all([
      DataFetcher("champions") as Promise<GenericDataResponse<Champion> | null>,
      DataFetcher("items") as Promise<GenericDataResponse<Item> | null>,
      DataFetcher("augments") as Promise<GenericDataResponse<Augment> | null>,
      DataFetcher("traits") as Promise<GenericDataResponse<Trait> | null>,
    ]);
  const champions = dataChampions?.data || [];
  const items = dataItems?.data || [];
  const augments = dataAugments?.data || [];
  const traits = dataTraits?.data || [];
  const setNumber =
    typeof dataChampions?.set === "number"
      ? dataChampions?.set
      : parseFloat(dataChampions?.set as string) || 0;

  const championsMap = keyBy(champions, "apiName");
  const itemsMap = keyBy(items, "apiName");
  const augmentsMap = keyBy(augments, "apiName");
  const traitsMap = keyBy(traits, "apiName");

  return (
      <Builder
        champions={champions}
        items={items}
        augments={augments}
        traits={traits}
        championsMap={championsMap}
        itemsMap={itemsMap}
        traitsMap={traitsMap}
        augmentsMap={augmentsMap}
        setNumber={setNumber}
      />
  );
}
