import { MAJOR_IDS, type CardIdentity } from "./types";

export const majorArcana: CardIdentity[] = MAJOR_IDS.map((id) => ({
  id,
  arcana: "major",
}));
