export function localDateKey(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

export function resolveCardOfDay<T extends string>(input: {
  ids: readonly T[];
  today: string;
  stored: { date: string; cardId: T } | null;
  random: () => number;
}): { date: string; cardId: T; reused: boolean } {
  if (input.stored?.date === input.today && input.ids.includes(input.stored.cardId)) {
    return { date: input.today, cardId: input.stored.cardId, reused: true };
  }
  const [cardId] = drawOne(input.ids, input.random);
  return { date: input.today, cardId, reused: false };
}

function drawOne<T extends string>(ids: readonly T[], random: () => number): [T] {
  const pick = Math.min(ids.length - 1, Math.floor(random() * ids.length));
  const cardId = ids[pick];
  if (cardId === undefined) {
    throw new Error("Cannot draw a card of the day from an empty catalog");
  }
  return [cardId];
}
