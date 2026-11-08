export function localDateKey(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

export function resolveCardOfDay<T extends string>(input: {
  ids: readonly T[];
  today: string;
  stored: { date: string; cardId: T } | null;
  pick: (ids: readonly T[]) => T;
}): { date: string; cardId: T; reused: boolean } {
  if (input.stored?.date === input.today && input.ids.includes(input.stored.cardId)) {
    return { date: input.today, cardId: input.stored.cardId, reused: true };
  }
  const cardId = input.pick(input.ids);
  if (!input.ids.includes(cardId)) {
    throw new Error("The card of the day is not in the catalog");
  }
  return { date: input.today, cardId, reused: false };
}
