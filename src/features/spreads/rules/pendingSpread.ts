export function openingSavedSpread(input: { hasSaved: boolean; sameCards: boolean }): "keep" | "restore" | "fresh" {
  if (!input.hasSaved) {
    return "fresh";
  }
  if (input.sameCards) {
    return "keep";
  }
  return "restore";
}
