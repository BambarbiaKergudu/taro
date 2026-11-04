import { MINOR_RANKS, type CardIdentity, type Suit } from "./types";

export function minorArcana(suit: Suit): CardIdentity[] {
  return MINOR_RANKS.map((rank) => ({
    id: `${suit}-${rank}`,
    arcana: "minor",
    suit,
  }));
}
