export type DayProfile = {
  name: string;
  gender: "female" | "male" | null;
  birthYear: number | null;
  birthMonth: number | null;
  birthDay: number | null;
  birthHour: number | null;
  birthMinute: number | null;
  latitude: number | null;
  longitude: number | null;
};

export function dayProfileReady(profile: DayProfile): boolean {
  return (
    profile.name.trim().length > 0 &&
    profile.gender !== null &&
    profile.birthYear !== null &&
    profile.birthMonth !== null &&
    profile.birthDay !== null
  );
}

export function dayProfileSeed(profile: DayProfile, localDate: string): string {
  const name = profile.name.trim().replace(/\s+/g, " ").toLowerCase();
  const num = (value: number | null) => (value === null || Number.isNaN(value) ? "" : String(value));
  const coord = (value: number | null) => (value === null || Number.isNaN(value) ? "" : value.toFixed(4));
  return [
    "v1",
    name,
    profile.gender ?? "",
    num(profile.birthYear),
    num(profile.birthMonth),
    num(profile.birthDay),
    num(profile.birthHour),
    num(profile.birthMinute),
    coord(profile.latitude),
    coord(profile.longitude),
    localDate,
  ].join("|");
}

export function personalCardId<T extends string>(ids: readonly T[], profile: DayProfile, localDate: string): T {
  if (ids.length === 0) {
    throw new Error("Cannot draw a card of the day from an empty catalog");
  }
  const seed = dayProfileSeed(profile, localDate);
  let hash = 2166136261;
  for (let index = 0; index < seed.length; index += 1) {
    hash ^= seed.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  const card = ids[(hash >>> 0) % ids.length];
  if (card === undefined) {
    throw new Error("Cannot draw a card of the day from an empty catalog");
  }
  return card;
}
