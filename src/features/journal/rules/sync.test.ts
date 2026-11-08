import { mergeJournal, type RemoteJournalRow } from "./sync";

const local = {
  id: "local",
  scheme: "three" as const,
  cards: [{ cardId: "cups-01", position: "past" }],
  completedAt: "2026-11-04T10:00:00.000Z",
};

const remoteRow = (id: string, deletedAt: string | null = null): RemoteJournalRow => ({
  id,
  scheme: "yesNo",
  question: null,
  cards: [{ cardId: "major-00-fool", position: "yesNo" }],
  completed_at: "2026-11-03T10:00:00.000Z",
  deleted_at: deletedAt,
});

describe("journal sync", () => {
  it("keeps a local entry and adds a remote one", () => {
    const merged = mergeJournal([local], [remoteRow("remote")]);
    expect(merged.map((entry) => entry.id)).toEqual(["local", "remote"]);
  });

  it("keeps a deletion from either side", () => {
    const merged = mergeJournal([{ ...local, deletedAt: "2026-11-05T00:00:00.000Z" }], [remoteRow("local")]);
    expect(merged[0]?.deletedAt).toBe("2026-11-05T00:00:00.000Z");
    const fromServer = mergeJournal([local], [remoteRow("local", "2026-11-05T00:00:00.000Z")]);
    expect(fromServer[0]?.deletedAt).toBe("2026-11-05T00:00:00.000Z");
  });
});
