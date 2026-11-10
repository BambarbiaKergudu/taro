import { parseReading, postReading } from "../_shared/reading.ts";
import cardIds from "../card-of-day/card-ids.json" with { type: "json" };
import { type DayProfile } from "../card-of-day/personalDay.ts";

type CardBrief = { id: string; name: string; shortMeaning: string; symbolism: string };
type Answer = "yes" | "no" | "caveat";

type RequestBody = {
  locale?: unknown;
  question?: unknown;
  answer?: unknown;
  profile?: unknown;
  card?: unknown;
};

const ids = cardIds as readonly string[];
const answers: Record<Answer, string> = {
  yes: "yes",
  no: "no",
  caveat: "yes, with a caveat",
};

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
    return json({ message: "Sign in to keep the reading" }, 401);
  }

  let body: RequestBody;
  try {
    body = (await request.json()) as RequestBody;
  } catch {
    return json({ message: "Invalid request" }, 400);
  }

  const locale = body.locale === "ru" || body.locale === "en" ? body.locale : null;
  const question = typeof body.question === "string" ? body.question.trim() : "";
  const answer = body.answer === "yes" || body.answer === "no" || body.answer === "caveat" ? body.answer : null;
  const profile = readProfile(body.profile);
  const card = readCard(body.card);
  if (!locale || question.length === 0 || question.length > 100 || !answer || !profile || !card) {
    return json({ message: "The question, answer, and card are required" }, 400);
  }

  const reading = await writeReading(locale, question, answer, profile, card);
  if (!reading) {
    return json({ message: "Could not write the reading" }, 502);
  }

  const saved = await insertReading(supabaseUrl, anonKey, authorization, user.id, question, card.id, answer, reading, locale);
  if (!saved) {
    return json({ message: "Could not store the reading" }, 502);
  }
  return json({ cardId: card.id, shortText: reading.short, fullText: reading.full });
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
  const gender = profile.gender === "female" || profile.gender === "male" ? profile.gender : null;
  if (typeof profile.name !== "string") {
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

async function writeReading(
  locale: "ru" | "en",
  question: string,
  answer: Answer,
  profile: DayProfile,
  card: CardBrief,
): Promise<{ short: string; full: string } | null> {
  const language = locale === "ru" ? "Russian" : "English";
  const response = await postReading([
    {
      role: "system",
      content: [
        "You explain a yes/no tarot answer for one person.",
        "The card and the answer are already chosen. Do not name a different card or change the answer.",
        `Write in ${language}.`,
        'Return only JSON with two string fields: "short" and "full".',
        '"short" is one or two sentences.',
        '"full" is three or four paragraphs of plain text, without a title or a list.',
        "Use the question and the person's details only to make the tone specific.",
        "Do not invent events from their life.",
        "Do not give medical, legal, or financial instructions.",
      ].join(" "),
    },
    {
      role: "user",
      content: JSON.stringify({
        question,
        answer: answers[answer],
        name: profile.name.trim(),
        gender: profile.gender,
        birthDate: [profile.birthYear, profile.birthMonth, profile.birthDay],
        birthTime: profile.birthHour === null ? null : [profile.birthHour, profile.birthMinute],
        birthPlace: profile.latitude === null ? null : [profile.latitude, profile.longitude],
        card: { name: card.name, meaning: card.shortMeaning, symbolism: card.symbolism },
      }),
    },
  ]);
  if (!response?.ok) {
    return null;
  }
  const payload = (await response.json()) as { choices?: { message?: { content?: string } }[] };
  return parseReading(payload.choices?.[0]?.message?.content ?? "");
}

async function insertReading(
  url: string,
  anonKey: string,
  authorization: string,
  userId: string,
  question: string,
  cardId: string,
  answer: Answer,
  reading: { short: string; full: string },
  locale: string,
): Promise<boolean> {
  const response = await fetch(`${url}/rest/v1/yes_no_readings`, {
    method: "POST",
    headers: {
      apikey: anonKey,
      Authorization: authorization,
      "Content-Type": "application/json",
      Prefer: "return=minimal",
    },
    body: JSON.stringify({
      id: crypto.randomUUID(),
      user_id: userId,
      question,
      card_id: cardId,
      answer,
      short_text: reading.short,
      full_text: reading.full,
      locale,
    }),
  });
  return response.ok;
}
