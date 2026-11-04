export const locales = ["ru", "en"] as const;

export type Locale = (typeof locales)[number];

type Entry = Record<Locale, string>;

export const dictionary = {
  "nav.spreads": { ru: "Расклады", en: "Spreads" },
  "nav.reference": { ru: "Справочник", en: "Reference" },
  "nav.journal": { ru: "Журнал", en: "Journal" },

  "language.ru": { ru: "Русский", en: "Russian" },
  "language.en": { ru: "Английский", en: "English" },
  "language.title": { ru: "Язык", en: "Language" },

  "spread.day.title": { ru: "Карта дня", en: "Card of the Day" },
  "spread.day.summary": {
    ru: "Одна карта на сегодня: на что обратить внимание и какой тон задать дню.",
    en: "One card for today: what to notice and what tone to set.",
  },
  "spread.yesNo.title": { ru: "Да/нет", en: "Yes/No" },
  "spread.yesNo.summary": {
    ru: "Короткий ответ на закрытый вопрос: да, нет или да с оговоркой.",
    en: "A short answer to a closed question: yes, no, or yes with a caveat.",
  },
  "spread.three.title": { ru: "Три карты", en: "Three Cards" },
  "spread.three.summary": {
    ru: "Прошлое, настоящее и будущее одного вопроса.",
    en: "The past, present, and future of one question.",
  },
  "spread.question.title": { ru: "Свой вопрос", en: "Your Question" },
  "spread.question.summary": {
    ru: "Расклад с толкованием под ситуацию.",
    en: "A spread read for your situation.",
  },

  "yesNo.yes": { ru: "Да", en: "Yes" },
  "yesNo.no": { ru: "Нет", en: "No" },
  "yesNo.yesWithCaveat": { ru: "Да с оговоркой", en: "Yes, with a caveat" },

  "position.day": { ru: "Этот день", en: "This day" },
  "position.yesNo": { ru: "Ответ", en: "Answer" },
  "position.past": { ru: "Прошлое", en: "Past" },
  "position.present": { ru: "Настоящее", en: "Present" },
  "position.future": { ru: "Будущее", en: "Future" },
  "position.situation": { ru: "Ситуация", en: "Situation" },
  "position.obstacle": { ru: "Препятствие", en: "Obstacle" },
  "position.advice": { ru: "Совет", en: "Advice" },

  "reference.major": { ru: "Старшие арканы", en: "Major arcana" },
  "reference.minor": { ru: "Младшие арканы", en: "Minor arcana" },
  "reference.symbolism": { ru: "Символика", en: "Symbolism" },
  "reference.shortMeaning": { ru: "Краткое значение", en: "Short meaning" },

  "journal.pastReadings": { ru: "Прошлые расклады", en: "Past readings" },
  "journal.repeatingCards": { ru: "Повторяющиеся карты", en: "Repeating cards" },
  "journal.delete": { ru: "Удалить запись", en: "Delete entry" },
  "journal.empty": { ru: "Пока нет записей", en: "No readings yet" },
  "journal.noRepeats": { ru: "Повторов пока нет", en: "No repeating cards yet" },
  "journal.count": { ru: "В записях", en: "In readings" },

  "common.question": { ru: "Здесь Вы можете задать картам вопрос", en: "Here you can ask the cards a question" },
  "spread.questionLimit": { ru: "Не больше 100 символов", en: "Up to 100 characters" },
  "common.today": { ru: "Сегодня", en: "Today" },
  "spread.ask": { ru: "Спросить", en: "Ask" },
  "spread.reading": { ru: "Толкование", en: "Reading" },
  "spread.flip": { ru: "Коснитесь карты, чтобы открыть", en: "Tap a card to open it" },
} as const satisfies Record<string, Entry>;

export type DictionaryKey = keyof typeof dictionary;

export function translate(locale: Locale, key: DictionaryKey): string {
  return dictionary[key][locale];
}
