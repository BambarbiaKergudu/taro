import { type PositionId } from "@/kernel/catalog";

export const SCHEME_IDS = ["day", "yesNo", "three", "question"] as const;

export type SchemeId = (typeof SCHEME_IDS)[number];

export const SCHEMES: Record<SchemeId, { positions: readonly PositionId[]; asksQuestion: boolean }> = {
  day: { positions: ["day"], asksQuestion: false },
  yesNo: { positions: ["yesNo"], asksQuestion: true },
  three: { positions: ["past", "present", "future"], asksQuestion: true },
  question: { positions: ["situation", "obstacle", "advice"], asksQuestion: true },
};

export function isSchemeId(value: string): value is SchemeId {
  return (SCHEME_IDS as readonly string[]).includes(value);
}
