export const locales = ["ru", "en"] as const;

export type Locale = (typeof locales)[number];

type Entry = Record<Locale, string>;

export const dictionary = {
  "nav.spreads": { ru: "Расклады", en: "Spreads" },
  "nav.reference": { ru: "Справочник", en: "Reference" },
  "nav.journal": { ru: "Журнал", en: "Journal" },
  "nav.settings": { ru: "Настройки", en: "Settings" },

  "language.ru": { ru: "Русский", en: "Russian" },
  "language.en": { ru: "Английский", en: "English" },
  "language.title": { ru: "Язык", en: "Language" },

  "spread.day.title": { ru: "Карта дня", en: "Card of the Day" },
  "spread.day.summary": {
    ru: "Одна карта на сегодня: на что обратить внимание и какой тон задать дню.",
    en: "One card for today: what to notice and what tone to set.",
  },
  "spread.day.profile": {
    ru: "Заполните анкету: имя, пол и дату рождения. По ним выбирается карта дня.",
    en: "Fill in your profile: name, gender, and birth date. They choose the card of the day.",
  },
  "spread.day.short": { ru: "Коротко", en: "In short" },
  "spread.day.full": { ru: "Полностью", en: "In full" },
  "spread.day.preparing": { ru: "Готовим личное толкование", en: "Preparing your reading" },
  "spread.day.failed": { ru: "Не удалось получить толкование", en: "The reading did not come through" },
  "spread.day.retry": { ru: "Попробовать ещё раз", en: "Try again" },
  "spread.day.signIn": {
    ru: "Войдите, чтобы получить и сохранить толкование",
    en: "Sign in to receive and keep the reading",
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
  "spread.anotherQuestion": { ru: "Задать другой вопрос", en: "Ask another question" },
  "spread.reading": { ru: "Толкование", en: "Reading" },
  "spread.more": { ru: "Подробнее", en: "Read more" },
  "spread.getReading": { ru: "Получить толкование", en: "Get the reading" },
  "spread.flip": { ru: "Коснитесь карты, чтобы открыть", en: "Tap a card to open it" },

  "account.title": { ru: "Аккаунт", en: "Account" },
  "account.email": { ru: "Почта", en: "Email" },
  "account.code": { ru: "Код из письма", en: "Code from the email" },
  "account.sendCode": { ru: "Получить код", en: "Send code" },
  "account.signIn": { ru: "Войти", en: "Sign in" },
  "account.signedIn": { ru: "Вы вошли", en: "You are signed in" },
  "account.signOut": { ru: "Выйти", en: "Sign out" },
  "account.signOutAsk": { ru: "Выйти из аккаунта?", en: "Sign out?" },
  "account.sent": { ru: "Код отправлен на почту", en: "The code was sent to your email" },
  "account.missingServer": { ru: "Сервер аккаунта ещё не подключён", en: "The account server is not connected yet" },
  "account.failed": { ru: "Не удалось войти. Попробуйте ещё раз", en: "Could not sign in. Try again" },
  "account.name": { ru: "Имя", en: "Name" },
  "account.female": { ru: "Женский", en: "Female" },
  "account.male": { ru: "Мужской", en: "Male" },
  "account.year": { ru: "Год", en: "Year" },
  "account.month": { ru: "Месяц", en: "Month" },
  "month.january": { ru: "Январь", en: "January" },
  "month.february": { ru: "Февраль", en: "February" },
  "month.march": { ru: "Март", en: "March" },
  "month.april": { ru: "Апрель", en: "April" },
  "month.may": { ru: "Май", en: "May" },
  "month.june": { ru: "Июнь", en: "June" },
  "month.july": { ru: "Июль", en: "July" },
  "month.august": { ru: "Август", en: "August" },
  "month.september": { ru: "Сентябрь", en: "September" },
  "month.october": { ru: "Октябрь", en: "October" },
  "month.november": { ru: "Ноябрь", en: "November" },
  "month.december": { ru: "Декабрь", en: "December" },
  "account.day": { ru: "День", en: "Day" },
  "account.hour": { ru: "Час", en: "Hour" },
  "account.minute": { ru: "Минута", en: "Minute" },
  "account.latitude": { ru: "Широта", en: "Latitude" },
  "account.longitude": { ru: "Долгота", en: "Longitude" },
  "account.save": { ru: "Сохранить", en: "Save" },
  "account.saved": { ru: "Сохранено", en: "Saved" },
  "account.mailSent": {
    ru: "Ссылка для подтверждения авторизации была выслана Вам на почту",
    en: "A link to confirm sign-in was sent to your email",
  },
  "account.ok": { ru: "ОК", en: "OK" },
  "account.invalidName": { ru: "Введите имя", en: "Enter a name" },
  "account.invalidGender": { ru: "Выберите пол", en: "Choose a gender" },
  "account.invalidDate": { ru: "Введите дату рождения", en: "Enter a birth date" },
  "account.invalidEmail": { ru: "Введите почту", en: "Enter an email" },
  "account.invalidHour": { ru: "Выберите час", en: "Choose an hour" },
  "account.invalidMinute": { ru: "Выберите минуту", en: "Choose a minute" },
  "account.needLatitude": { ru: "Введите широту", en: "Enter a latitude" },
  "account.needLongitude": { ru: "Введите долготу", en: "Enter a longitude" },
  "account.invalidLatitude": { ru: "Широта от −90 до 90", en: "Latitude from −90 to 90" },
  "account.invalidLongitude": { ru: "Долгота от −180 до 180", en: "Longitude from −180 to 180" },
  "account.coordinatesHint": {
    ru: "Чем больше знаков после запятой, тем лучше",
    en: "More decimal places are better",
  },
  "account.cardPrecision": {
    ru: "Чем больше данных Вы укажете, тем точнее будут с Вами карты.",
    en: "The more details you enter, the more closely the cards will meet you.",
  },

  "settings.title": { ru: "Настройки", en: "Settings" },
  "settings.reading.lead": {
    ru: "Толкование готовит сервис text.pollinations.ai. Ему отправляются знак зодиака, пол и текст вопроса, если вы его задали.",
    en: "A reading is prepared by text.pollinations.ai. It receives your zodiac sign, gender, and the question text when you ask one.",
  },
  "settings.reading.granted": {
    ru: "Согласие дано. Отправка толкований разрешена.",
    en: "Consent is on. Readings can be sent.",
  },
  "settings.reading.absent": {
    ru: "Согласия нет. Перед следующей отправкой приложение спросит его снова.",
    en: "Consent is off. The app will ask again before the next reading is sent.",
  },
  "settings.reading.consent": { ru: "Согласие на использование ИИ", en: "Consent to use AI" },
  "settings.consent.title": { ru: "Отправка толкования", en: "Sending a reading" },
  "settings.consent.body": {
    ru: "Чтобы написать толкование, приложение отправит сервису text.pollinations.ai ваш знак зодиака, пол и текст вопроса, если вы его задали. Другие данные анкеты этому сервису не отправляются.",
    en: "To write the reading, the app will send your zodiac sign, gender, and the question text, if you asked one, to text.pollinations.ai. Other profile details are not sent to that service.",
  },
  "settings.consent.agree": { ru: "Соглашаюсь", en: "I agree" },
  "settings.consent.decline": { ru: "Не сейчас", en: "Not now" },
  "settings.consent.waiting": {
    ru: "Толкование ждёт согласия на отправку",
    en: "The reading is waiting for consent to send",
  },
  "settings.consent.review": { ru: "Показать согласие", en: "Show the consent" },

  "sign.aries": { ru: "Овен", en: "Aries" },
  "sign.taurus": { ru: "Телец", en: "Taurus" },
  "sign.gemini": { ru: "Близнецы", en: "Gemini" },
  "sign.cancer": { ru: "Рак", en: "Cancer" },
  "sign.leo": { ru: "Лев", en: "Leo" },
  "sign.virgo": { ru: "Дева", en: "Virgo" },
  "sign.libra": { ru: "Весы", en: "Libra" },
  "sign.scorpio": { ru: "Скорпион", en: "Scorpio" },
  "sign.sagittarius": { ru: "Стрелец", en: "Sagittarius" },
  "sign.capricorn": { ru: "Козерог", en: "Capricorn" },
  "sign.aquarius": { ru: "Водолей", en: "Aquarius" },
  "sign.pisces": { ru: "Рыбы", en: "Pisces" },
} as const satisfies Record<string, Entry>;

export type DictionaryKey = keyof typeof dictionary;

export function translate(locale: Locale, key: DictionaryKey): string {
  return dictionary[key][locale];
}
