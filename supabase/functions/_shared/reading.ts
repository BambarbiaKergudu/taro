export async function postReading(
  messages: { role: string; content: string }[],
  signal?: AbortSignal,
): Promise<Response | null> {
  if (signal?.aborted) {
    return null;
  }
  const body = JSON.stringify({
    model: "openai-fast",
    temperature: 0.7,
    response_format: { type: "json_object" },
    messages,
  });
  const send = () =>
    fetch("https://text.pollinations.ai/openai/chat/completions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body,
      signal,
    });
  try {
    const first = await send();
    if (signal?.aborted || first.status !== 402) {
      return signal?.aborted ? null : first;
    }
    const waitSec = Number(first.headers.get("Retry-After") ?? "30");
    if (!Number.isFinite(waitSec) || waitSec <= 0 || waitSec > 35) {
      return first;
    }
    await pause(waitSec * 1000, signal);
    if (signal?.aborted) {
      return null;
    }
    return await send();
  } catch {
    return null;
  }
}

function pause(ms: number, signal?: AbortSignal): Promise<void> {
  return new Promise((resolve) => {
    if (signal?.aborted) {
      resolve();
      return;
    }
    const timer = setTimeout(() => {
      signal?.removeEventListener("abort", onAbort);
      resolve();
    }, ms);
    const onAbort = () => {
      clearTimeout(timer);
      resolve();
    };
    signal?.addEventListener("abort", onAbort);
  });
}

export function parseReading(content: string): { short: string; full: string } | null {
  const trimmed = content.trim().replace(/^```json\s*/i, "").replace(/```$/, "").trim();
  try {
    const value = JSON.parse(trimmed) as { short?: unknown; full?: unknown };
    if (typeof value.short !== "string" || typeof value.full !== "string") {
      return null;
    }
    const short = value.short.trim();
    const full = value.full.trim();
    if (!short || !full || short.length > 800 || full.length > 4000) {
      return null;
    }
    return { short, full };
  } catch {
    return null;
  }
}
