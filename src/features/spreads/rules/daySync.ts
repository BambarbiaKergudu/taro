export type DayRecord = {
  date: string;
  cardId: string;
  opened: boolean;
  shortText: string | null;
  fullText: string | null;
};

export function reconcileDay(
  local: DayRecord | null,
  remote: DayRecord | null,
): { next: DayRecord | null; upload: boolean; markOpened: boolean } {
  if (remote) {
    return {
      next: {
        date: remote.date,
        cardId: remote.cardId,
        opened: remote.opened || Boolean(local?.opened),
        shortText: remote.shortText,
        fullText: remote.fullText,
      },
      upload: false,
      markOpened: Boolean(local?.opened) && !remote.opened,
    };
  }
  if (local) {
    return { next: local, upload: true, markOpened: false };
  }
  return { next: null, upload: false, markOpened: false };
}
