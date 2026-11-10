import { postReading } from "../_shared/reading.ts";
import cardIds from "../card-of-day/card-ids.json" with { type: "json" };
import { type DayProfile } from "../card-of-day/personalDay.ts";

const positions = ["situation", "obstacle", "advice"] as const;
type Position = (typeof positions)[number];
type CardBrief = { id: string; position: Position; name: string; shortMeaning: string; symbolism: string };
type Written = { position: Position; short: string; full: string };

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
    return json({ message: "Sign in to keep the reading" }, 401);
  }

  let body: { locale?: unknown; question?: unknown; profile?: unknown; cards?: unknown };
  try {
    body = await request.json();
  } catch {
    return json({ message: "Invalid request" }, 400);
  }

  const locale = body.locale === "ru" || body.locale === "en" ? body.locale : null;
  const question = typeof body.question === "string" ? body.question.trim() : "";
  const profile = readProfile(body.profile);
  const cards = readCards(body.cards);
  if (!locale || question.length === 0 || question.length > 100 || !profile || !cards) {
    return json({ message: "The question and three cards are required" }, 400);
  }

  const reading = await writeReading(locale, question, profile, cards);
  if (!reading) {
    return json({ message: "Could not write the reading" }, 502);
  }

  const saved = await insertReading(supabaseUrl, anonKey, authorization, user.id, question, cards, reading, locale);
  if (!saved) {
    return json({ message: "Could not store the reading" }, 502);
  }
  return json({
    cards: reading.map((item) => ({ position: item.position, shortText: item.short, fullText: item.full })),
  });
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

function readCards(value: unknown): CardBrief[] | null {
  if (!Array.isArray(value) || value.length !== 3) {
    return null;
  }
  const cards: CardBrief[] = [];
  for (const item of value) {
    if (!item || typeof item !== "object") {
      return null;
    }
    const card = item as Record<string, unknown>;
    if (
      typeof card.id !== "string" ||
      !ids.includes(card.id) ||
      typeof card.position !== "string" ||
      !positions.includes(card.position as Position) ||
      !text(card.name) ||
      !text(card.shortMeaning) ||
      !text(card.symbolism)
    ) {
      return null;
    }
    cards.push({
      id: card.id,
      position: card.position as Position,
      name: (card.name as string).trim(),
      shortMeaning: (card.shortMeaning as string).trim(),
      symbolism: (card.symbolism as string).trim(),
    });
  }
  const found = new Set(cards.map((card) => card.position));
  const distinct = new Set(cards.map((card) => card.id));
  if (found.size !== 3 || distinct.size !== 3) {
    return null;
  }
  return positions.map((position) => cards.find((card) => card.position === position) as CardBrief);
}

function text(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0 && value.length <= 2000;
}

async function writeReading(
  locale: "ru" | "en",
  question: string,
  profile: DayProfile,
  cards: CardBrief[],
): Promise<Written[] | null> {
  const language = locale === "ru" ? "Russian" : "English";
  const response = await postReading([
    {
      role: "system",
      content: [
        "You write a three-card tarot reading for one person's own question.",
        "The cards and their positions are already chosen: situation, obstacle, advice.",
        "Do not name a different card or swap the positions.",
        `Write in ${language}.`,
        'Return only JSON: {"cards":[{"position":"situation","short":"...","full":"..."},{"position":"obstacle","short":"...","full":"..."},{"position":"advice","short":"...","full":"..."}]}',
        "Each short is one or two sentences. Each full is two or three paragraphs of plain text, without a title or a list.",
        "Use the question and the person's details only to make the tone specific.",
        "Do not invent events from their life.",
        "Do not give medical, legal, or financial instructions.",
      ].join(" "),
    },
    {
      role: "user",
      content: JSON.stringify({
        question,
        name: profile.name.trim(),
        gender: profile.gender,
        birthDate: [profile.birthYear, profile.birthMonth, profile.birthDay],
        birthTime: profile.birthHour === null ? null : [profile.birthHour, profile.birthMinute],
        birthPlace: profile.latitude === null ? null : [profile.latitude, profile.longitude],
        cards: cards.map((card) => ({
          position: card.position,
          name: card.name,
          meaning: card.shortMeaning,
          symbolism: card.symbolism,
        })),
      }),
    },
  ]);
  if (!response?.ok) {
    return null;
  }
  const payload = (await response.json()) as { choices?: { message?: { content?: string } }[] };
  return parseCards(payload.choices?.[0]?.message?.content ?? "");
}

function parseCards(content: string): Written[] | null {
  const trimmed = content.trim().replace(/^```json\s*/i, "").replace(/```$/, "").trim();
  try {
    const value = JSON.parse(trimmed) as { cards?: unknown };
    if (!Array.isArray(value.cards)) {
      return null;
    }
    const written: Written[] = [];
    for (const item of value.cards) {
      if (!item || typeof item !== "object") {
        return null;
      }
      const row = item as { position?: unknown; short?: unknown; full?: unknown };
      if (typeof row.position !== "string" || typeof row.short !== "string" || typeof row.full !== "string") {
        return null;
      }
      const short = row.short.trim();
      const full = row.full.trim();
      if (!positions.includes(row.position as Position) || !short || !full || short.length > 800 || full.length > 4000) {
        return null;
      }
      written.push({ position: row.position as Position, short, full });
    }
    if (new Set(written.map((item) => item.position)).size !== 3) {
      return null;
    }
    return positions.map((position) => written.find((item) => item.position === position) as Written);
  } catch {
    return null;
  }
}

async function insertReading(
  url: string,
  anonKey: string,
  authorization: string,
  userId: string,
  question: string,
  cards: CardBrief[],
  reading: Written[],
  locale: string,
): Promise<boolean> {
  const response = await fetch(`${url}/rest/v1/your_question_readings`, {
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
      locale,
      cards: cards.map((card) => {
        const text = reading.find((item) => item.position === card.position) as Written;
        return { card_id: card.id, position: card.position, short_text: text.short, full_text: text.full };
      }),
    }),
  });
  return response.ok;
}
