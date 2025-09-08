export interface ChampionCardStyles {
  container?: string;
  padding?: string;
  nameText?: string;
  goldManaIcon?: string;
  traitIcon?: string;
  championIcon?: string;
  abilityIcon?: string;
  iconSize?: number;
  iconAbilitySize?: number;
}

export interface TraitCardStyles {
  container?: string;
  padding?: string;
  nameText?: string;
  traitIconSize?: number;
  champIconSize?: number;
}
export interface AugmentCardStyles {
  container?: string;
  iconSize?: number;
}
export interface ItemCardStyles {
  container?: string;
  IconSize?: number;
  compIconSize?: number;
}
/* Augment */
export const augmentCardListStyles: AugmentCardStyles = {
  container: "w-full md:w-90 text-sm bg-gray-900",
  iconSize: 64,
};
export const augmentCardTooltipStyles: AugmentCardStyles = {
  container: "w-2xs bg-zinc-950 text-sm border border-(--tier-color)",
  iconSize: 52,
};
/* Item */
export const itemCardListStyles: ItemCardStyles = {
  container: "w-full md:max-w-xs p-4 gap-4 bg-gray-900 text-sm",
  IconSize: 44,
  compIconSize: 20,
};
export const itemCardTooltipStyles: ItemCardStyles = {
  container: "w-2xs p-4 gap-4 bg-zinc-950 text-xs border border-(--tier-color)",
  IconSize: 36,
  compIconSize: 16,
};
/* Trait */
export const traitCardListStyles: TraitCardStyles = {
  container: "text-sm bg-stone-900 rounded-lg w-full sm:w-72",
  padding: "p-4",
  nameText: "text-base",
  traitIconSize: 30,
  champIconSize: 44,
};

export const traitCardTooltipStyles: TraitCardStyles = {
  container: "text-xs md:text-sm bg-slate-900 rounded-lg w-62",
  padding: "p-3",
  nameText: "text-sm",
  traitIconSize: 24,
  champIconSize: 36,
};

/* Champion */
export const championCardListStyles: ChampionCardStyles = {
  container: "text-sm bg-slate-950 w-full sm:w-70",
  padding: "p-4",
  nameText: "text-base",
  goldManaIcon: "w-5 h-5",
  traitIcon: "w-4 h-4",
  championIcon: "w-17 h-17",
  abilityIcon: "w-10 h-10",
  iconSize: 68,
  iconAbilitySize: 40,
};

export const championCardTooltipStyles: ChampionCardStyles = {
  container: "text-xs md:text-sm bg-slate-900 w-62",
  padding: "p-3",
  nameText: "text-sm",
  goldManaIcon: "w-4 h-4",
  traitIcon: "w-4 h-4",
  championIcon: "w-11 h-11",
  abilityIcon: "w-7 h-7",
  iconSize: 48,
  iconAbilitySize: 28,
};
