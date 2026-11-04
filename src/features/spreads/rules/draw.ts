export function drawDistinct<T>(items: readonly T[], count: number, random: () => number): T[] {
  if (count < 0 || count > items.length) {
    throw new Error(`Cannot draw ${count} from ${items.length}`);
  }
  const pool = [...items];
  const drawn: T[] = [];
  for (let index = 0; index < count; index += 1) {
    const raw = random();
    const pick = Math.min(pool.length - 1, Math.floor(raw * pool.length));
    const [item] = pool.splice(pick, 1);
    if (item === undefined) {
      throw new Error("Draw missed the pool");
    }
    drawn.push(item);
  }
  return drawn;
}
