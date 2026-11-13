const sunSigns = [
  "aries",
  "taurus",
  "gemini",
  "cancer",
  "leo",
  "virgo",
  "libra",
  "scorpio",
  "sagittarius",
  "capricorn",
  "aquarius",
  "pisces",
] as const;

export type SunSign = (typeof sunSigns)[number];

const monthLength = [0, 31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];

const starts: { month: number; day: number; sign: SunSign }[] = [
  { month: 1, day: 20, sign: "aquarius" },
  { month: 2, day: 19, sign: "pisces" },
  { month: 3, day: 21, sign: "aries" },
  { month: 4, day: 20, sign: "taurus" },
  { month: 5, day: 21, sign: "gemini" },
  { month: 6, day: 21, sign: "cancer" },
  { month: 7, day: 23, sign: "leo" },
  { month: 8, day: 23, sign: "virgo" },
  { month: 9, day: 23, sign: "libra" },
  { month: 10, day: 23, sign: "scorpio" },
  { month: 11, day: 22, sign: "sagittarius" },
  { month: 12, day: 22, sign: "capricorn" },
];

export function sunSign(month: number, day: number): SunSign | null {
  const length = monthLength[month];
  if (!length || day < 1 || day > length) {
    return null;
  }
  let sign: SunSign = "capricorn";
  for (const start of starts) {
    if (month < start.month || (month === start.month && day < start.day)) {
      break;
    }
    sign = start.sign;
  }
  return sign;
}

export function modelPerson(profile: {
  gender: "female" | "male" | null;
  birthMonth: number | null;
  birthDay: number | null;
}): { gender: "female" | "male" | null; sunSign: SunSign | null } {
  return {
    gender: profile.gender,
    sunSign:
      profile.birthMonth === null || profile.birthDay === null ? null : sunSign(profile.birthMonth, profile.birthDay),
  };
}
