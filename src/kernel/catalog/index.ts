import { cupCards } from "./cups-cards";
import { cups } from "./cups";
import { majorCards } from "./major-cards";
import { majorArcana } from "./major";
import { pentacleCards } from "./pentacles-cards";
import { pentacles } from "./pentacles";
import { swordCards } from "./swords-cards";
import { swords } from "./swords";
import { type Card, type CardId, type CardIdentity } from "./types";
import { wandCards } from "./wands-cards";
import { wands } from "./wands";

export const roster: CardIdentity[] = [
  ...majorArcana,
  ...wands,
  ...cups,
  ...swords,
  ...pentacles,
];

export const cards = [...majorCards, ...wandCards, ...cupCards, ...swordCards, ...pentacleCards];

const cardsById = new Map<CardId, Card>(cards.map((card) => [card.id, card]));

export function getCard(id: CardId): Card {
  const card = cardsById.get(id);
  if (!card) {
    throw new Error(`Unknown card: ${id}`);
  }
  return card;
}

export function isCardId(value: string): value is CardId {
  return cardsById.has(value as CardId);
}

export { catalogErrors, publish } from "./publish";
export { POSITION_IDS, SUITS } from "./types";
export type { Card, CardId, CardIdentity, Localized, PositionId, Suit, YesNo } from "./types";
