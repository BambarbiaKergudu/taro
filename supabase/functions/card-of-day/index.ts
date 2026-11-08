import cardIds from "./card-ids.json" with { type: "json" };
import { dayProfileReady, personalCardId, type DayProfile } from "./personalDay.ts";

type CardBrief = { id: string; name: string; shortMeaning: string; symbolism: string };

type RequestBody = {
  localDate?: unknown;
  locale?: unknown;
  profile?: unknown;
  card?: unknown;
};

const ids = cardIds as readonly string[];

Deno.serve(async (request) => {
  if (request.method === "OPTIONS") {
    return new Response(null, { status: 204, headers: cors() });
  }
  if (request.method !== "POST") {
    return json({ message: "Method not allowed" }, 405);
  }

  const supabaseUrl = Deno.env.get("SUPABASE_URL") ?? "";
  const anonKey = Deno.env.get("SUPABASE_ANON_KEY") ?? "";
  const authorization = request.headers.get("Authorization") ?? "";
  if (!supabaseUrl || !anonKey || !authorization) {
    return json({ message: "The account server is not configured" }, 401);
  }

  const user = await currentUser(supabaseUrl, anonKey, authorization);
  if (!user) {
    return json({ message: "Sign in to keep the card of the day" }, 401);
  }

  let body: RequestBody;
  try {
    body = (await request.json()) as RequestBody;
  } catch {
    return json({ message: "Invalid request" }, 400);
  }

  const localDate = typeof body.localDate === "string" ? body.localDate : "";
  const locale = body.locale === "ru" || body.locale === "en" ? body.locale : null;
  const profile = readProfile(body.profile);
  const card = readCard(body.card);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(localDate) || !locale || !profile || !dayProfileReady(profile) || !card) {
    return json({ message: "The profile, date, and card are required" }, 400);
  }

  const existing = await selectDay(supabaseUrl, anonKey, authorization, localDate);
  if (existing === "error") {
    return json({ message: "Could not read the card of the day" }, 502);
  }
  if (existing?.short_text && existing.full_text) {
    return json({ cardId: existing.card_id, shortText: existing.short_text, fullText: existing.full_text });
  }

  const targetId = existing?.card_id ?? personalCardId(ids, profile, localDate);
  if (card.id !== targetId) {
    return json({ cardId: targetId, mismatch: true });
  }

  const reading = await writeReading(locale, profile, card);
  if (!reading) {
    return json({ message: "Could not write the reading" }, 502);
  }

  const saved = existing
    ? await updateReading(supabaseUrl, anonKey, authorization, localDate, reading, locale)
    : await insertReading(supabaseUrl, anonKey, authorization, user.id, localDate, targetId, reading, locale);
  if (!saved) {
    const again = await selectDay(supabaseUrl, anonKey, authorization, localDate);
    if (again && again !== "error" && again.short_text && again.full_text) {
      return json({ cardId: again.card_id, shortText: again.short_text, fullText: again.full_text });
    }
    return json({ message: "Could not store the reading" }, 502);
  }
  return json({ cardId: targetId, shortText: reading.short, fullText: reading.full });
});

function cors(): HeadersInit {
  return {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers": "authorization, apikey, content-type",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
  };
}

function json(value: unknown, status = 200): Response {
  return new Response(JSON.stringify(value), {
    status,
    headers: { ...cors(), "Content-Type": "application/json" },
  });
}

async function currentUser(url: string, anonKey: string, authorization: string): Promise<{ id: string } | null> {
  const response = await fetch(`${url}/auth/v1/user`, {
    headers: { apikey: anonKey, Authorization: authorization },
  });
  if (!response.ok) {
    return null;
  }
  const body = (await response.json()) as { id?: unknown };
  return typeof body.id === "string" ? { id: body.id } : null;
}

function readProfile(value: unknown): DayProfile | null {
  if (!value || typeof value !== "object") {
    return null;
  }
  const profile = value as Record<string, unknown>;
  const gender = profile.gender === "female" || profile.gender === "male" ? profile.gender : profile.gender === null ? null : undefined;
  if (typeof profile.name !== "string" || gender === undefined) {
    return null;
  }
  return {
    name: profile.name,
    gender,
    birthYear: optionalInt(profile.birthYear, 1900, 2100),
    birthMonth: optionalInt(profile.birthMonth, 1, 12),
    birthDay: optionalInt(profile.birthDay, 1, 31),
    birthHour: optionalInt(profile.birthHour, 0, 23),
    birthMinute: optionalInt(profile.birthMinute, 0, 59),
    latitude: optionalCoord(profile.latitude, -90, 90),
    longitude: optionalCoord(profile.longitude, -180, 180),
  };
}

function optionalInt(value: unknown, min: number, max: number): number | null {
  if (value === null || value === undefined) {
    return null;
  }
  return typeof value === "number" && Number.isInteger(value) && value >= min && value <= max ? value : null;
}

function optionalCoord(value: unknown, min: number, max: number): number | null {
  if (value === null || value === undefined) {
    return null;
  }
  return typeof value === "number" && Number.isFinite(value) && value >= min && value <= max ? value : null;
}

function readCard(value: unknown): CardBrief | null {
  if (!value || typeof value !== "object") {
    return null;
  }
  const card = value as Record<string, unknown>;
  if (
    typeof card.id !== "string" ||
    !ids.includes(card.id) ||
    !text(card.name) ||
    !text(card.shortMeaning) ||
    !text(card.symbolism)
  ) {
    return null;
  }
  return {
    id: card.id,
    name: (card.name as string).trim(),
    shortMeaning: (card.shortMeaning as string).trim(),
    symbolism: (card.symbolism as string).trim(),
  };
}

function text(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0 && value.length <= 2000;
}

type DayRow = { card_id: string; short_text: string | null; full_text: string | null };

async function selectDay(url: string, anonKey: string, authorization: string, localDate: string): Promise<DayRow | null | "error"> {
  const response = await fetch(
    `${url}/rest/v1/cards_of_day?select=card_id,short_text,full_text&local_date=eq.${localDate}`,
    { headers: { apikey: anonKey, Authorization: authorization } },
  );
  if (!response.ok) {
    return "error";
  }
  const rows = (await response.json()) as DayRow[];
  return rows[0] ?? null;
}

async function insertReading(
  url: string,
  anonKey: string,
  authorization: string,
  userId: string,
  localDate: string,
  cardId: string,
  reading: { short: string; full: string },
  locale: string,
): Promise<boolean> {
  const response = await fetch(`${url}/rest/v1/cards_of_day`, {
    method: "POST",
    headers: {
      apikey: anonKey,
      Authorization: authorization,
      "Content-Type": "application/json",
      Prefer: "return=minimal",
    },
    body: JSON.stringify({
      user_id: userId,
      local_date: localDate,
      card_id: cardId,
      opened: false,
      short_text: reading.short,
      full_text: reading.full,
      locale,
    }),
  });
  return response.ok;
}

async function updateReading(
  url: string,
  anonKey: string,
  authorization: string,
  localDate: string,
  reading: { short: string; full: string },
  locale: string,
): Promise<boolean> {
  const response = await fetch(`${url}/rest/v1/cards_of_day?local_date=eq.${localDate}`, {
    method: "PATCH",
    headers: {
      apikey: anonKey,
      Authorization: authorization,
      "Content-Type": "application/json",
      Prefer: "return=minimal",
    },
    body: JSON.stringify({ short_text: reading.short, full_text: reading.full, locale }),
  });
  return response.ok;
}

const readingMessages = (locale: "ru" | "en", profile: DayProfile, card: CardBrief) => {
  const language = locale === "ru" ? "Russian" : "English";
  return [
    {
      role: "system",
      content: [
        "You write the card of the day for one person.",
        "The card is already chosen. Do not name a different card.",
        `Write in ${language}.`,
        'Return only JSON with two string fields: "short" and "full".',
        '"short" is one or two sentences.',
        '"full" is three or four paragraphs of plain text, without a title or a list.',
        "Use the person's details only to make the tone specific.",
        "Do not invent events from their life.",
        "Do not give medical, legal, or financial instructions.",
      ].join(" "),
    },
    {
      role: "user",
      content: JSON.stringify({
        name: profile.name.trim(),
        gender: profile.gender,
        birthDate: [profile.birthYear, profile.birthMonth, profile.birthDay],
        birthTime: profile.birthHour === null ? null : [profile.birthHour, profile.birthMinute],
        birthPlace: profile.latitude === null ? null : [profile.latitude, profile.longitude],
        card: { name: card.name, meaning: card.shortMeaning, symbolism: card.symbolism },
      }),
    },
  ];
};

async function writeReading(
  locale: "ru" | "en",
  profile: DayProfile,
  card: CardBrief,
): Promise<{ short: string; full: string } | null> {
  const response = await postReading(readingMessages(locale, profile, card));
  if (!response?.ok) {
    return null;
  }
  const payload = (await response.json()) as { choices?: { message?: { content?: string } }[] };
  return parseReading(payload.choices?.[0]?.message?.content ?? "");
}

async function postReading(messages: { role: string; content: string }[]): Promise<Response | null> {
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

function parseReading(content: string): { short: string; full: string } | null {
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
