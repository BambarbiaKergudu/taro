import { canSendCode, normalizeEmail } from "./credentials";

const monthLength = [0, 31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];

export function canEditPreciseBirth(signedIn: boolean): boolean {
  return signedIn;
}

function isLeap(year: number): boolean {
  return year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
}

export function daysInMonth(month: number, year: number | null): number {
  if (month === 2) {
    return year === null || isLeap(year) ? 29 : 28;
  }
  return monthLength[month] ?? 0;
}

export function parseYear(value: string, nowYear: number): number | null {
  if (!/^\d{4}$/.test(value)) {
    return null;
  }
  const year = Number(value);
  if (year < 1900 || year > nowYear) {
    return null;
  }
  return year;
}

export function parseMonth(value: string): number | null {
  if (!/^\d{1,2}$/.test(value)) {
    return null;
  }
  const month = Number(value);
  return month >= 1 && month <= 12 ? month : null;
}

export function parseDay(value: string, month: number | null, year: number | null): number | null {
  if (!/^\d{1,2}$/.test(value)) {
    return null;
  }
  const day = Number(value);
  const limit = month === null ? 31 : daysInMonth(month, year);
  return day >= 1 && day <= limit ? day : null;
}

export function parseHour(value: string): number | null {
  if (!/^\d{1,2}$/.test(value)) {
    return null;
  }
  const hour = Number(value);
  return hour >= 0 && hour <= 23 ? hour : null;
}

export function parseMinute(value: string): number | null {
  if (!/^\d{1,2}$/.test(value)) {
    return null;
  }
  const minute = Number(value);
  return minute >= 0 && minute <= 59 ? minute : null;
}

export function coordinateDraft(value: string): string {
  const negative = value.trim().startsWith("-");
  const digits = value.replace(",", ".").replace(/[^\d.]/g, "");
  const [whole = "", ...rest] = digits.split(".");
  const body = rest.length > 0 ? `${whole}.${rest.join("")}` : whole;
  return `${negative ? "-" : ""}${body}`;
}

function parseCoordinate(value: string, min: number, max: number): number | null {
  if (!/^-?\d+(\.\d+)?$/.test(value)) {
    return null;
  }
  const number = Number(value);
  return number >= min && number <= max ? number : null;
}

export function parseLatitude(value: string): number | null {
  return parseCoordinate(value, -90, 90);
}

export function parseLongitude(value: string): number | null {
  return parseCoordinate(value, -180, 180);
}

export type ProfileDraft = {
  name: string;
  gender: "female" | "male" | null;
  year: string;
  month: string;
  day: string;
  email: string;
  hour: string;
  minute: string;
  latitude: string;
  longitude: string;
  precise: boolean;
  nowYear: number;
};

export type ProfileField =
  | "name"
  | "gender"
  | "year"
  | "month"
  | "day"
  | "email"
  | "hour"
  | "minute"
  | "latitude"
  | "longitude";

const filled = (value: string) => value.trim() !== "";

export function profileErrors(draft: ProfileDraft, emailRequired = false): ProfileField[] {
  const errors: ProfileField[] = [];
  if (!filled(draft.name)) {
    errors.push("name");
  }
  if (!draft.gender) {
    errors.push("gender");
  }
  const year = parseYear(draft.year, draft.nowYear);
  const month = parseMonth(draft.month);
  if (year === null) {
    errors.push("year");
  }
  if (month === null) {
    errors.push("month");
  }
  if (parseDay(draft.day, month, year) === null) {
    errors.push("day");
  }
  if ((emailRequired || filled(draft.email)) && !canSendCode(draft.email)) {
    errors.push("email");
  }
  if (draft.precise) {
    const hourFilled = filled(draft.hour);
    const minuteFilled = filled(draft.minute);
    if (hourFilled && parseHour(draft.hour) === null) {
      errors.push("hour");
    }
    if (!hourFilled && minuteFilled) {
      errors.push("hour");
    }
    if (minuteFilled && parseMinute(draft.minute) === null) {
      errors.push("minute");
    }
    if (!minuteFilled && hourFilled) {
      errors.push("minute");
    }
    const latitudeFilled = filled(draft.latitude);
    const longitudeFilled = filled(draft.longitude);
    if (latitudeFilled && parseLatitude(draft.latitude) === null) {
      errors.push("latitude");
    }
    if (!latitudeFilled && longitudeFilled) {
      errors.push("latitude");
    }
    if (longitudeFilled && parseLongitude(draft.longitude) === null) {
      errors.push("longitude");
    }
    if (!longitudeFilled && latitudeFilled) {
      errors.push("longitude");
    }
  }
  return errors;
}

export function savedEmail(email: string): string {
  return normalizeEmail(email);
}
