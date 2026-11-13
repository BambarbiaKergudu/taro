import { cancelReadingAttempt, readingAttemptIsCurrent, startReadingAttempt } from "./readingRequest";

describe("reading cancellation", () => {
  it("cancels only the spread that asked for another question", () => {
    const three = startReadingAttempt("three");
    const yesNo = startReadingAttempt("yesNo");
    cancelReadingAttempt("three");
    expect(three.signal.aborted).toBe(true);
    expect(readingAttemptIsCurrent("three", three.id)).toBe(false);
    expect(yesNo.signal.aborted).toBe(false);
    expect(readingAttemptIsCurrent("yesNo", yesNo.id)).toBe(true);
  });
});
