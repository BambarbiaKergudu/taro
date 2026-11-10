export async function postReading(messages: { role: string; content: string }[]): Promise<Response | null> {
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
    });
  const first = await send();
  if (first.status !== 402) {
    return first;
  }
  const waitSec = Number(first.headers.get("Retry-After") ?? "30");
  if (!Number.isFinite(waitSec) || waitSec <= 0 || waitSec > 35) {
    return first;
  }
  await new Promise((resolve) => setTimeout(resolve, waitSec * 1000));
  return send();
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
