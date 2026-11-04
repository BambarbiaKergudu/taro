import { publish } from "./publish";
import { type Card, type Localized, type MinorRank, type PositionId, type Suit, type YesNo } from "./types";

type Readings = Record<PositionId, Localized>;

export function minorCard(
  suit: Suit,
  rank: MinorRank,
  yesNo: YesNo,
  name: Localized,
  shortMeaning: Localized,
  symbolism: Localized,
  readings: Readings,
): Card {
  return publish({
    id: `${suit}-${rank}`,
    arcana: "minor",
    suit,
    yesNo,
    name,
    shortMeaning,
    symbolism,
    readings,
  });
}
