import { publish } from "./publish";
import { type Card, type Localized, type MajorId, type PositionId, type YesNo } from "./types";

type Copy = Localized;

function card(
  id: MajorId,
  yesNo: YesNo,
  name: Copy,
  shortMeaning: Copy,
  symbolism: Copy,
  readings: Record<PositionId, Copy>,
): Card {
  return publish({ id, arcana: "major", yesNo, name, shortMeaning, symbolism, readings });
}

export const majorCards: Card[] = [
  card(
    "major-00-fool",
    "caveat",
    { ru: "Шут", en: "The Fool" },
    { ru: "Первый шаг ещё не знает дороги.", en: "The first step does not yet know the road." },
    {
      ru: "Белая роза, узелок на палке, собака у пят и обрыв под ногой.",
      en: "A white rose, a bindle, a dog at the heel, and a cliff under one foot.",
    },
    {
      day: {
        ru: "Сегодняшний тон — начать, не требуя гарантии.",
        en: "Today's tone is to begin without asking for a guarantee.",
      },
      yesNo: {
        ru: "Ответ не закрыт: шаг возможен, если вы принимаете край.",
        en: "The answer stays open: the step is possible if you accept the edge.",
      },
      past: {
        ru: "Раньше вы уже сходили с привычной тропы, и этот уход всё ещё задаёт вопрос.",
        en: "You already left a familiar path, and that departure still frames the question.",
      },
      present: {
        ru: "Сейчас вы стоите на краю и ещё можете выбрать, ставить ли ногу.",
        en: "You are standing at the edge and can still choose whether to step.",
      },
      future: {
        ru: "Дальше будет движение без карты, а не готовый итог.",
        en: "What follows is movement without a map, not a finished result.",
      },
      situation: {
        ru: "Дело только открывается, правил у него ещё нет.",
        en: "The matter is only just opening. It has no rules yet.",
      },
      obstacle: {
        ru: "Мешает желание знать конец до первого шага.",
        en: "The block is wanting the ending before the first step.",
      },
      advice: {
        ru: "Возьмите с собой только лёгкое и смотрите под ногу.",
        en: "Carry only what is light, and watch where you place your foot.",
      },
    },
  ),
  card(
    "major-01-magician",
    "yes",
    { ru: "Маг", en: "The Magician" },
    {
      ru: "Средства уже на столе, не хватает только жеста.",
      en: "The means are already on the table. Only the gesture is missing.",
    },
    {
      ru: "Поднятая и опущенная рука, четыре предмета стихий и знак бесконечности над головой.",
      en: "One hand raised and one lowered, the four elemental tools, and an infinity sign overhead.",
    },
    {
      day: {
        ru: "Сегодня действуйте тем, что уже есть под рукой.",
        en: "Today, act with what is already in reach.",
      },
      yesNo: {
        ru: "Да: вопрос решается вашим умением, а не внешним разрешением.",
        en: "Yes: the question turns on your skill, not on outside permission.",
      },
      past: {
        ru: "Раньше инструменты уже лежали перед вами, но жест так и не был сделан.",
        en: "The tools were already in front of you, and the gesture was never made.",
      },
      present: {
        ru: "Сейчас всё нужное собрано на столе.",
        en: "Everything required is gathered on the table now.",
      },
      future: {
        ru: "Дальше результат повторит то, куда вы направите волю.",
        en: "What follows will repeat the direction you give your will.",
      },
      situation: {
        ru: "Дело ждёт не нового ресурса, а собранного действия.",
        en: "The matter is waiting for one gathered action, not a new resource.",
      },
      obstacle: {
        ru: "Мешает рассеянность: сила уходит сразу во все стороны.",
        en: "The block is scattering. The force leaves in every direction at once.",
      },
      advice: {
        ru: "Выберите один предмет на столе и доведите жест до конца.",
        en: "Choose one tool on the table and finish the gesture.",
      },
    },
  ),
  card(
    "major-02-high-priestess",
    "caveat",
    { ru: "Верховная жрица", en: "The High Priestess" },
    {
      ru: "Знание есть, но оно ещё не сказано вслух.",
      en: "The knowledge is there, and it has not been spoken aloud.",
    },
    {
      ru: "Свиток, лунная корона, два столпа и завеса с гранатами.",
      en: "A scroll, a lunar crown, two pillars, and a veil marked with pomegranates.",
    },
    {
      day: {
        ru: "Сегодня слушайте тишину дольше, чем чужой совет.",
        en: "Today, listen to the quiet longer than to someone else's advice.",
      },
      yesNo: {
        ru: "Да с оговоркой: ответ уже есть, но его рано произносить как решение.",
        en: "Yes, with a caveat: the answer exists, and it is too early to speak it as a decision.",
      },
      past: {
        ru: "Раньше вы уже знали больше, чем позволяли себе сказать.",
        en: "You already knew more than you allowed yourself to say.",
      },
      present: {
        ru: "Сейчас правда за завесой, а не за нехваткой фактов.",
        en: "The truth is behind the veil now, not behind a lack of facts.",
      },
      future: {
        ru: "Дальше ясность придёт изнутри, если не вытягивать её силой.",
        en: "Clarity comes from within if you do not drag it out by force.",
      },
      situation: {
        ru: "Дело держится на скрытом знании, а не на публичной версии.",
        en: "The matter rests on hidden knowledge, not on the public version.",
      },
      obstacle: {
        ru: "Мешает спешка сделать тайное явным.",
        en: "The block is the rush to make a secret public.",
      },
      advice: {
        ru: "Посидите между двумя столпами и дочитайте свиток.",
        en: "Sit between the two pillars and read the scroll through.",
      },
    },
  ),
  card(
    "major-03-empress",
    "yes",
    { ru: "Императрица", en: "The Empress" },
    {
      ru: "Живое растёт, когда у него есть тепло и время.",
      en: "What is alive grows when it has warmth and time.",
    },
    {
      ru: "Колосья, щит с знаком Венеры, лес, река и венец из звёзд.",
      en: "Grain, a shield marked with Venus, a forest, a river, and a crown of stars.",
    },
    {
      day: {
        ru: "Сегодня питайте то, что уже проросло.",
        en: "Today, feed what has already sprouted.",
      },
      yesNo: {
        ru: "Да: дело хочет роста, а не отказа.",
        en: "Yes: the matter wants growth, not refusal.",
      },
      past: {
        ru: "Раньше вы уже приготовили почву, и она до сих пор плодоносит.",
        en: "You already prepared the soil, and it is still bearing.",
      },
      present: {
        ru: "Сейчас вопрос живой и просит ухода, не приказа.",
        en: "The question is alive now and asks for care, not for an order.",
      },
      future: {
        ru: "Дальше будет урожай того, что вы согреете.",
        en: "What follows is a harvest of what you keep warm.",
      },
      situation: {
        ru: "Дело в росте: тело, дом или замысел набирают плоть.",
        en: "The matter is growing: a body, a home, or a plan is taking on flesh.",
      },
      obstacle: {
        ru: "Мешает скупость на время и тепло.",
        en: "The block is being stingy with time and warmth.",
      },
      advice: {
        ru: "Дайте росту место и не срывайте колос раньше срока.",
        en: "Give the growth room, and do not cut the grain early.",
      },
    },
  ),
  card(
    "major-04-emperor",
    "caveat",
    { ru: "Император", en: "The Emperor" },
    {
      ru: "Порядок держит дело, пока правило служит жизни.",
      en: "Order holds the matter while the rule still serves life.",
    },
    {
      ru: "Каменный трон с головами баранов, горы, доспех под плащом и жезл.",
      en: "A stone throne with rams' heads, mountains, armor under the cloak, and a scepter.",
    },
    {
      day: {
        ru: "Сегодня задайте границу и сами её держите.",
        en: "Today, set a boundary and keep it yourself.",
      },
      yesNo: {
        ru: "Да с оговоркой: да, если есть ясное правило и тот, кто за него отвечает.",
        en: "Yes, with a caveat: yes, if there is a clear rule and someone who answers for it.",
      },
      past: {
        ru: "Раньше структуру задали вы или тот, у кого была власть.",
        en: "The structure was set by you, or by the one who held authority.",
      },
      present: {
        ru: "Сейчас вопрос упирается в порядок, а не в чувство.",
        en: "The question now comes down to order, not to feeling.",
      },
      future: {
        ru: "Дальше устоит только то, чему дан каркас.",
        en: "Only what is given a frame will hold.",
      },
      situation: {
        ru: "Дело требует хозяина, срока и границы.",
        en: "The matter needs an owner, a term, and a boundary.",
      },
      obstacle: {
        ru: "Мешает либо жёсткость без заботы, либо власть, которую никто не взял.",
        en: "The block is either hardness without care, or authority that nobody took.",
      },
      advice: {
        ru: "Назовите правило вслух и проверьте, защищает ли оно живое.",
        en: "Name the rule aloud and check whether it protects what is alive.",
      },
    },
  ),
  card(
    "major-05-hierophant",
    "caveat",
    { ru: "Иерофант", en: "The Hierophant" },
    {
      ru: "Ответ ищут в общем обряде, а не в личной прихоти.",
      en: "The answer is sought in a shared rite, not in a private whim.",
    },
    {
      ru: "Тройная корона, два ключа, двое учеников и поднятая рука.",
      en: "A triple crown, two keys, two students, and a raised hand.",
    },
    {
      day: {
        ru: "Сегодня сверьтесь с традицией, которой вы правда доверяете.",
        en: "Today, consult a tradition you actually trust.",
      },
      yesNo: {
        ru: "Да с оговоркой: да внутри принятого порядка, не как личный бунт.",
        en: "Yes, with a caveat: yes inside an accepted order, not as a private revolt.",
      },
      past: {
        ru: "Раньше вас так научили, и это учение всё ещё говорит в вопросе.",
        en: "You were taught this way, and that teaching still speaks inside the question.",
      },
      present: {
        ru: "Сейчас дело проходит через школу, род или учреждение.",
        en: "The matter is passing through a school, a lineage, or an institution.",
      },
      future: {
        ru: "Дальше путь откроет ключ, который передают, а не тот, что выточен в одиночку.",
        en: "The way ahead opens with a key that is handed on, not one cut alone.",
      },
      situation: {
        ru: "Вопрос в том, входите ли вы в общий смысл или стоите у двери.",
        en: "The question is whether you enter a shared meaning or stay at the door.",
      },
      obstacle: {
        ru: "Мешает слепое подчинение или отказ слышать любой устав.",
        en: "The block is blind obedience, or a refusal to hear any rule.",
      },
      advice: {
        ru: "Возьмите ключ у того, кто хранит обряд, и проверьте, ваш ли это порог.",
        en: "Take the key from the one who keeps the rite, and test whether the threshold is yours.",
      },
    },
  ),
  card(
    "major-06-lovers",
    "yes",
    { ru: "Влюблённые", en: "The Lovers" },
    {
      ru: "Выбор верен, когда двое смотрят в одну сторону.",
      en: "The choice is true when two people look the same way.",
    },
    {
      ru: "Ангел над парой, дерево с плодами, дерево с пламенем и гора между ними.",
      en: "An angel above a pair, a fruiting tree, a tree of flame, and a mountain between them.",
    },
    {
      day: {
        ru: "Сегодня выбирайте по согласию, не по привычке.",
        en: "Today, choose by consent, not by habit.",
      },
      yesNo: {
        ru: "Да: соединение возможно, если выбор взаимный.",
        en: "Yes: a union is possible if the choice is mutual.",
      },
      past: {
        ru: "Раньше выбор уже был сделан, и он до сих пор связывает вас с человеком или с дорогой.",
        en: "A choice was already made, and it still binds you to a person or a road.",
      },
      present: {
        ru: "Сейчас вопрос стоит между двумя живыми тягами.",
        en: "The question now stands between two living pulls.",
      },
      future: {
        ru: "Дальше будет союз или честный отказ. Середины мало.",
        en: "What follows is a union or an honest refusal. There is little middle ground.",
      },
      situation: {
        ru: "Дело про связь людей, ценностей или двух путей.",
        en: "The matter is a bond of people, of values, or of two paths.",
      },
      obstacle: {
        ru: "Мешает выбор, сделанный за вас, или желание взять оба плода.",
        en: "The block is a choice made for you, or the wish to take both fruits.",
      },
      advice: {
        ru: "Назовите, с чем вы стоите, и оставьте второе дерево.",
        en: "Name what you stand with, and leave the other tree.",
      },
    },
  ),
  card(
    "major-07-chariot",
    "yes",
    { ru: "Колесница", en: "The Chariot" },
    {
      ru: "Движение удаётся, когда поводья в одной руке.",
      en: "Movement succeeds when the reins are in one hand.",
    },
    {
      ru: "Два сфинкса, звёздный балдахин, доспех и город за спиной.",
      en: "Two sphinxes, a starry canopy, armor, and a city behind.",
    },
    {
      day: {
        ru: "Сегодня ведите и не давайте двум силам тянуть врозь.",
        en: "Today, drive, and do not let two forces pull apart.",
      },
      yesNo: {
        ru: "Да: путь проходим, если вы держите направление.",
        en: "Yes: the way can be traveled if you hold the direction.",
      },
      past: {
        ru: "Раньше вас уже вынесло из прежнего города, и этот выезд не закончен.",
        en: "You were already carried out of the old city, and that departure is not finished.",
      },
      present: {
        ru: "Сейчас две воли запряжены вместе и ждут одного приказа.",
        en: "Two wills are harnessed together now and are waiting for one command.",
      },
      future: {
        ru: "Дальше будет дорога, а не стоянка.",
        en: "What follows is a road, not a stop.",
      },
      situation: {
        ru: "Дело требует проезда через противоречие.",
        en: "The matter needs a passage through a contradiction.",
      },
      obstacle: {
        ru: "Мешает спор двух тяг, если каждая берёт свою сторону.",
        en: "The block is two pulls arguing, if each takes its own side.",
      },
      advice: {
        ru: "Смотрите вперёд и не оборачивайтесь на город, который уже позади.",
        en: "Look ahead, and do not turn back toward the city already behind you.",
      },
    },
  ),
  card(
    "major-08-strength",
    "yes",
    { ru: "Сила", en: "Strength" },
    {
      ru: "Мягкая рука закрывает пасть лучше, чем удар.",
      en: "A soft hand closes the jaws better than a blow.",
    },
    {
      ru: "Женщина в белом, лев, цветочная гирлянда и знак бесконечности.",
      en: "A woman in white, a lion, a garland of flowers, and an infinity sign.",
    },
    {
      day: {
        ru: "Сегодня действуйте тихо и не отпускайте то, что рычит.",
        en: "Today, act quietly and do not let go of what is roaring.",
      },
      yesNo: {
        ru: "Да: справитесь, если сила останется терпеливой.",
        en: "Yes: you can meet it if your strength stays patient.",
      },
      past: {
        ru: "Раньше вы уже умеряли этот пыл лаской, не клеткой.",
        en: "You already gentled this heat with kindness, not with a cage.",
      },
      present: {
        ru: "Сейчас страсть и страх рядом, и их можно держать без насилия.",
        en: "Passion and fear are side by side now, and they can be held without violence.",
      },
      future: {
        ru: "Дальше удержит постоянство, а не вспышка.",
        en: "What follows will be held by steadiness, not by a flare.",
      },
      situation: {
        ru: "Дело горячее, но оно поддаётся мягкому присутствию.",
        en: "The matter is hot, and it yields to a gentle presence.",
      },
      obstacle: {
        ru: "Мешает желание победить силой там, где нужно выдержать.",
        en: "The block is wanting to win by force where endurance is needed.",
      },
      advice: {
        ru: "Положите руку на то, что рычит, и не отдёргивайте её.",
        en: "Lay a hand on what is roaring, and do not pull it away.",
      },
    },
  ),
  card(
    "major-09-hermit",
    "caveat",
    { ru: "Отшельник", en: "The Hermit" },
    {
      ru: "Свет маленький и годится только на одну тропу.",
      en: "The light is small, and it serves only one path.",
    },
    {
      ru: "Фонарь, посох, серый плащ и вершина, где больше никого нет.",
      en: "A lantern, a staff, a grey cloak, and a peak with nobody else on it.",
    },
    {
      day: {
        ru: "Сегодня убавьте шум и идите по своему фонарю.",
        en: "Today, lower the noise and walk by your own lantern.",
      },
      yesNo: {
        ru: "Да с оговоркой: не сейчас и не в толпе. Ответ созреет в уединении.",
        en: "Yes, with a caveat: not now, and not in a crowd. The answer ripens in solitude.",
      },
      past: {
        ru: "Раньше вы уже отходили в сторону, чтобы увидеть вопрос заново.",
        en: "You already stepped aside once, so you could see the question again.",
      },
      present: {
        ru: "Сейчас вам нужен свой свет, а не чужой костёр.",
        en: "You need your own light now, not somebody else's fire.",
      },
      future: {
        ru: "Дальше тропа узкая, по ней идут по одному.",
        en: "The path ahead is narrow. People walk it one at a time.",
      },
      situation: {
        ru: "Дело просит паузы и честного взгляда без зрителей.",
        en: "The matter asks for a pause and an honest look, without an audience.",
      },
      obstacle: {
        ru: "Мешает шум советов и страх остаться одному с фонарём.",
        en: "The block is the noise of advice, and the fear of being alone with the lantern.",
      },
      advice: {
        ru: "Остановитесь на подъёме и посветите только на следующий шаг.",
        en: "Stop on the climb and shine the light only on the next step.",
      },
    },
  ),
  card(
    "major-10-wheel-of-fortune",
    "caveat",
    { ru: "Колесо фортуны", en: "Wheel of Fortune" },
    {
      ru: "Колесо уже крутится, и центр спокойнее обода.",
      en: "The wheel is already turning, and the center is calmer than the rim.",
    },
    {
      ru: "Колесо с письменами, сфинкс с мечом, змея, шакал и четыре существа по углам.",
      en: "A lettered wheel, a sphinx with a sword, a snake, a jackal, and four creatures in the corners.",
    },
    {
      day: {
        ru: "Сегодня не цепляйтесь за положение: оно сдвинется.",
        en: "Today, do not clutch your position. It will shift.",
      },
      yesNo: {
        ru: "Да с оговоркой: исход повернётся, но не по вашей команде.",
        en: "Yes, with a caveat: the outcome will turn, and not at your command.",
      },
      past: {
        ru: "Раньше удача или спад уже повернули дело, и след поворота ещё здесь.",
        en: "Luck or a downturn already turned the matter, and the mark of that turn is still here.",
      },
      present: {
        ru: "Сейчас вы на ободе и чувствуете движение сильнее, чем смысл.",
        en: "You are on the rim now, and you feel the movement more than the meaning.",
      },
      future: {
        ru: "Дальше будет другой сектор колеса, не продолжение этого.",
        en: "What follows is another part of the wheel, not more of this one.",
      },
      situation: {
        ru: "Дело крутит чужой ритм: срок, случай или чужая воля.",
        en: "A rhythm that is not yours turns the matter: a term, chance, or someone else's will.",
      },
      obstacle: {
        ru: "Мешает попытка остановить колесо руками.",
        en: "The block is trying to stop the wheel with your hands.",
      },
      advice: {
        ru: "Держитесь ближе к оси и не путайте поворот с приговором.",
        en: "Stay closer to the axle, and do not mistake a turn for a verdict.",
      },
    },
  ),
  card(
    "major-11-justice",
    "caveat",
    { ru: "Справедливость", en: "Justice" },
    {
      ru: "Весы показывают правду, когда меч держат прямо.",
      en: "The scales show the truth when the sword is held straight.",
    },
    {
      ru: "Весы, меч, корона и два столпа без завесы.",
      en: "Scales, a sword, a crown, and two pillars with no veil.",
    },
    {
      day: {
        ru: "Сегодня назовите факты и снимите украшения с рассказа.",
        en: "Today, name the facts and take the ornaments off the story.",
      },
      yesNo: {
        ru: "Да с оговоркой: да, если счёт честный. Кривой вес даёт нет.",
        en: "Yes, with a caveat: yes, if the account is fair. A tilted weight means no.",
      },
      past: {
        ru: "Раньше решение уже было, и его следствие всё ещё лежит на чаше.",
        en: "A decision was already made, and its consequence is still resting on the scale.",
      },
      present: {
        ru: "Сейчас вопрос — это сверка, а не просьба о милости.",
        en: "The question now is an audit, not a plea for mercy.",
      },
      future: {
        ru: "Дальше придёт последствие, соразмерное поступку.",
        en: "What follows is a consequence measured to the act.",
      },
      situation: {
        ru: "Дело просит точного слова: кто что дал и кто что должен.",
        en: "The matter asks for an exact word: who gave what, and who owes what.",
      },
      obstacle: {
        ru: "Мешает самооправдание или чужой пристрастный суд.",
        en: "The block is self-justification, or somebody else's biased court.",
      },
      advice: {
        ru: "Положите оба факта на чаши и не торопите меч.",
        en: "Set both facts on the pans, and do not rush the sword.",
      },
    },
  ),
  card(
    "major-12-hanged-man",
    "no",
    { ru: "Повешенный", en: "The Hanged Man" },
    {
      ru: "Дело висит, и рывок только сильнее затягивает верёвку.",
      en: "The matter is hanging, and a jerk only tightens the rope.",
    },
    {
      ru: "Живая перекладина, нимб, спокойное лицо и нога, заложенная за ногу.",
      en: "A living crossbeam, a halo, a calm face, and one ankle crossed behind the other.",
    },
    {
      day: {
        ru: "Сегодня не двигайте вопрос. Смените точку взгляда.",
        en: "Do not move the question today. Change where you look from.",
      },
      yesNo: {
        ru: "Нет, не сейчас: ответ придёт через паузу, а не через действие.",
        en: "No, not now: the answer comes through a pause, not through action.",
      },
      past: {
        ru: "Раньше вы уже зависли между двумя решениями, и пауза ещё длится.",
        en: "You were already suspended between two decisions, and the pause is still going on.",
      },
      present: {
        ru: "Сейчас усилие бесполезно, пока взгляд остаётся привычным.",
        en: "Effort is useless now while your view stays the usual one.",
      },
      future: {
        ru: "Дальше сдвиг будет после того, как вы перестанете тянуть.",
        en: "The shift ahead comes after you stop pulling.",
      },
      situation: {
        ru: "Дело остановлено, и эта остановка — часть пути.",
        en: "The matter is stopped, and the stop is part of the path.",
      },
      obstacle: {
        ru: "Мешает отказ подождать и увидеть дело с другой стороны.",
        en: "The block is refusing to wait and see the matter from the other side.",
      },
      advice: {
        ru: "Не дёргайте верёвку. Побудьте так, пока мысль не станет ясной.",
        en: "Do not yank the rope. Stay like this until the thought is clear.",
      },
    },
  ),
  card(
    "major-13-death",
    "no",
    { ru: "Смерть", en: "Death" },
    {
      ru: "Прежняя форма кончается, даже если жизнь продолжается.",
      en: "The old form is ending, even if life goes on.",
    },
    {
      ru: "Всадник-скелет, белая роза на знамени, восход и люди, которые падают или встречают его.",
      en: "A skeleton rider, a white rose on a banner, a sunrise, and people who fall or meet him.",
    },
    {
      day: {
        ru: "Сегодня отпустите то, что в этом вопросе уже умерло.",
        en: "Today, let go of what has already died in this question.",
      },
      yesNo: {
        ru: "Нет в той форме, в какой вы спрашиваете: эта форма заканчивается.",
        en: "No, in the form you are asking about: that form is ending.",
      },
      past: {
        ru: "Раньше конец уже случился, а вы ещё говорите с ним как с живым.",
        en: "An ending already happened, and you are still speaking to it as if it were alive.",
      },
      present: {
        ru: "Сейчас старое имя дела больше не держится.",
        en: "The old name of the matter no longer holds.",
      },
      future: {
        ru: "Дальше у того же вопроса будет другое тело.",
        en: "The same question will have another body ahead.",
      },
      situation: {
        ru: "Дело стоит на пороге перемены, которую не повернуть назад.",
        en: "The matter stands at a change that does not turn back.",
      },
      obstacle: {
        ru: "Мешает попытка сохранить вид, из которого жизнь уже вышла.",
        en: "The block is trying to keep a shape that life has already left.",
      },
      advice: {
        ru: "Опустите старое знамя и не торгуйтесь со сроком конца.",
        en: "Lower the old banner, and do not bargain with the time of the ending.",
      },
    },
  ),
  card(
    "major-14-temperance",
    "caveat",
    { ru: "Умеренность", en: "Temperance" },
    {
      ru: "Две струи становятся одной, только если лить медленно.",
      en: "Two streams become one only when the pour is slow.",
    },
    {
      ru: "Ангел, два кубка, одна нога в воде и одна на земле, тропа к дальнему свету.",
      en: "An angel, two cups, one foot in the water and one on the ground, a path toward a far light.",
    },
    {
      day: {
        ru: "Сегодня смешивайте и не выбирайте крайность.",
        en: "Today, mix, and do not choose an extreme.",
      },
      yesNo: {
        ru: "Да с оговоркой: да, если идти по капле, а не вылить всё сразу.",
        en: "Yes, with a caveat: yes, if you go drop by drop and do not empty the cup at once.",
      },
      past: {
        ru: "Раньше две силы уже встретились, и смешение ещё не закончено.",
        en: "Two forces have already met, and the mixing is not finished.",
      },
      present: {
        ru: "Сейчас вопрос просит меры между чувством и делом.",
        en: "The question now asks for a measure between feeling and action.",
      },
      future: {
        ru: "Дальше дорога ровная, если сохранить этот темп.",
        en: "The road ahead stays even if you keep this pace.",
      },
      situation: {
        ru: "Дело лечится соединением, а не победой одной стороны.",
        en: "The matter is healed by joining, not by one side winning.",
      },
      obstacle: {
        ru: "Мешает спешка или отказ смешать то, что кажется чужим.",
        en: "The block is haste, or a refusal to mix what seems foreign.",
      },
      advice: {
        ru: "Переливайте из кубка в кубок, пока струя не станет ровной.",
        en: "Pour from cup to cup until the stream runs even.",
      },
    },
  ),
  card(
    "major-15-devil",
    "no",
    { ru: "Дьявол", en: "The Devil" },
    {
      ru: "Цепь на шее сидит свободно, но рука держит её сама.",
      en: "The chain sits loose at the neck, and the hand still holds it.",
    },
    {
      ru: "Рогатая фигура на кубе, перевёрнутый факел, двое с кольцами на шеях.",
      en: "A horned figure on a cube, an inverted torch, and two figures with rings at their necks.",
    },
    {
      day: {
        ru: "Сегодня заметьте, какую связку вы называете необходимостью.",
        en: "Today, notice which tie you are calling a necessity.",
      },
      yesNo: {
        ru: "Нет: согласие здесь куплено зависимостью, и это не настоящее да.",
        en: "No: the consent here is bought by a dependency, and it is not a true yes.",
      },
      past: {
        ru: "Раньше сделка уже была заключена, и плата до сих пор снимается.",
        en: "A bargain was already struck, and the payment is still being taken.",
      },
      present: {
        ru: "Сейчас вопрос держат привычка, стыд или выгода, а не желание.",
        en: "Habit, shame, or advantage holds the question now, not desire.",
      },
      future: {
        ru: "Дальше будет то же кольцо, если не снять руку с цепи.",
        en: "The same ring continues unless you take your hand off the chain.",
      },
      situation: {
        ru: "Дело выглядит сладким и при этом тесным.",
        en: "The matter looks sweet and tight at the same time.",
      },
      obstacle: {
        ru: "Мешает страх потерять то, что вас уже уменьшает.",
        en: "The block is the fear of losing the thing that is already making you smaller.",
      },
      advice: {
        ru: "Посмотрите на свободное звено и шагните из круга.",
        en: "Look at the loose link and step out of the circle.",
      },
    },
  ),
  card(
    "major-16-tower",
    "no",
    { ru: "Башня", en: "The Tower" },
    {
      ru: "Удар снимает корону с того, что и так треснуло.",
      en: "The strike lifts the crown off what was already cracked.",
    },
    {
      ru: "Молния, падающая корона, двое в падении и огонь из окон.",
      en: "Lightning, a falling crown, two people falling, and fire in the windows.",
    },
    {
      day: {
        ru: "Сегодня не надстраивайте то, что уже горит.",
        en: "Today, do not add another storey to what is already burning.",
      },
      yesNo: {
        ru: "Нет: прежняя конструкция не устоит.",
        en: "No: the old structure will not stand.",
      },
      past: {
        ru: "Раньше трещина уже была, и вы держали на ней крышу.",
        en: "The crack was already there, and you kept a roof on it.",
      },
      present: {
        ru: "Сейчас удар делает скрытый разлом видимым.",
        en: "The blow is making a hidden break visible.",
      },
      future: {
        ru: "Дальше строить придётся заново и не в этой башне.",
        en: "What follows has to be built again, and not in this tower.",
      },
      situation: {
        ru: "Дело стоит на гордыне или на лжи, и высота ему не поможет.",
        en: "The matter stands on pride or on a lie, and height will not save it.",
      },
      obstacle: {
        ru: "Мешает попытка удержать корону во время молнии.",
        en: "The block is trying to keep the crown on during the lightning.",
      },
      advice: {
        ru: "Выйдите из башни и не собирайте обломки в новый план.",
        en: "Leave the tower, and do not gather the rubble into a new plan.",
      },
    },
  ),
  card(
    "major-17-star",
    "yes",
    { ru: "Звезда", en: "The Star" },
    {
      ru: "После жара остаётся чистая вода и тихий свет.",
      en: "After the heat, clear water and a quiet light remain.",
    },
    {
      ru: "Фигура с двумя кувшинами, водоём, восемь звёзд и птица на дереве.",
      en: "A figure with two jugs, a pool, eight stars, and a bird in a tree.",
    },
    {
      day: {
        ru: "Сегодня восстановитесь и делитесь тем, что есть, без страха опустеть.",
        en: "Today, recover, and share what you have without fearing that you will run dry.",
      },
      yesNo: {
        ru: "Да: надежда здесь не украшение, а сам ответ.",
        en: "Yes: hope is not a decoration here. It is the answer.",
      },
      past: {
        ru: "Раньше уже была утрата, и после неё остался источник.",
        en: "A loss already happened, and a spring remained after it.",
      },
      present: {
        ru: "Сейчас можно наливать и в водоём, и на землю.",
        en: "You can pour into the pool and onto the earth now.",
      },
      future: {
        ru: "Дальше свет слабый, но он не гаснет и ведёт.",
        en: "The light ahead is faint. It does not go out, and it leads.",
      },
      situation: {
        ru: "Дело после бури: ему нужна вода, а не новая стена.",
        en: "The matter comes after a storm. It needs water, not a new wall.",
      },
      obstacle: {
        ru: "Мешает недоверие к тихому восстановлению.",
        en: "The block is distrust of a quiet recovery.",
      },
      advice: {
        ru: "Лейте ровно, часть себе и часть земле, и не закрывайте кувшин.",
        en: "Pour evenly, some for yourself and some for the ground, and do not close the jug.",
      },
    },
  ),
  card(
    "major-18-moon",
    "caveat",
    { ru: "Луна", en: "The Moon" },
    {
      ru: "Дорога видна кусками, и не каждый силуэт — угроза.",
      en: "The road appears in pieces, and not every silhouette is a threat.",
    },
    {
      ru: "Две башни, собака и волк, рак из воды, капли и луна с лицом.",
      en: "Two towers, a dog and a wolf, a crayfish from the water, falling drops, and a moon with a face.",
    },
    {
      day: {
        ru: "Сегодня не доверяйте ни панике, ни слишком гладкому объяснению.",
        en: "Today, trust neither the panic nor an explanation that is too smooth.",
      },
      yesNo: {
        ru: "Да с оговоркой: идти можно, но середину пути вы ещё не видите.",
        en: "Yes, with a caveat: you can walk, and you still cannot see the middle of the path.",
      },
      past: {
        ru: "Раньше страх уже подменил факт, и эта подмена всё ещё туманит вопрос.",
        en: "Fear already replaced a fact, and that swap still fogs the question.",
      },
      present: {
        ru: "Сейчас знакомое и дикое звучат вместе, и трудно понять, где вы.",
        en: "The familiar and the wild are sounding together, and it is hard to tell where you are.",
      },
      future: {
        ru: "Дальше путь есть: он идёт между башнями и через неясную воду.",
        en: "There is a path ahead. It runs between the towers and through unclear water.",
      },
      situation: {
        ru: "Дело плохо освещено, часть правды ещё под водой.",
        en: "The matter is badly lit. Part of the truth is still under the water.",
      },
      obstacle: {
        ru: "Мешает принять сон или догадку за карту.",
        en: "The block is taking a dream, or a guess, for a map.",
      },
      advice: {
        ru: "Идите по видимому отрезку и не называйте тень врагом, пока она далеко.",
        en: "Walk the stretch you can see, and do not name a shadow an enemy while it is still far.",
      },
    },
  ),
  card(
    "major-19-sun",
    "yes",
    { ru: "Солнце", en: "The Sun" },
    {
      ru: "При дневном свете вопрос проще, чем казался ночью.",
      en: "In daylight the question is simpler than it seemed at night.",
    },
    {
      ru: "Ребёнок на белом коне, подсолнухи, невысокая стена и красное знамя.",
      en: "A child on a white horse, sunflowers, a low wall, and a red banner.",
    },
    {
      day: {
        ru: "Сегодня говорите прямо и не прячьте радость, если она есть.",
        en: "Today, speak plainly, and do not hide joy if it is there.",
      },
      yesNo: {
        ru: "Да, без тумана: дело видно, и оно живое.",
        en: "Yes, without fog: the matter is visible, and it is alive.",
      },
      past: {
        ru: "Раньше уже было ясное согласие, и его тепло ещё греет вопрос.",
        en: "There was already a clear agreement, and its warmth still heats the question.",
      },
      present: {
        ru: "Сейчас дело можно показать на свету: стена больше не закрывает его целиком.",
        en: "The matter can be shown in the light now. The wall no longer covers all of it.",
      },
      future: {
        ru: "Дальше рост будет открытым, как ряд подсолнухов.",
        en: "The growth ahead will be open, like a row of sunflowers.",
      },
      situation: {
        ru: "В сути дело простое. Сложность пришла из тени.",
        en: "At its core the matter is simple. The complexity came from the shadow.",
      },
      obstacle: {
        ru: "Мешает привычка сомневаться в том, что уже ясно.",
        en: "The block is the habit of doubting what is already clear.",
      },
      advice: {
        ru: "Выпрямитесь, поднимите знамя и езжайте так, чтобы вас было видно.",
        en: "Sit up straight, raise the banner, and ride where you can be seen.",
      },
    },
  ),
  card(
    "major-20-judgement",
    "caveat",
    { ru: "Суд", en: "Judgement" },
    {
      ru: "Труба зовёт подняться, а не оставаться под прежней крышкой.",
      en: "The trumpet calls you to rise, not to stay under the old lid.",
    },
    {
      ru: "Ангел с трубой, знамя, люди из открытых гробов и горы на дальнем плане.",
      en: "An angel with a trumpet, a banner, people rising from open coffins, and mountains in the distance.",
    },
    {
      day: {
        ru: "Сегодня ответьте на зов, который вы уже слышали и откладывали.",
        en: "Today, answer a call you have already heard and put off.",
      },
      yesNo: {
        ru: "Да с оговоркой: да, если вы готовы встать и назвать себя заново.",
        en: "Yes, with a caveat: yes, if you are willing to stand and name yourself again.",
      },
      past: {
        ru: "Раньше жизнь уже звала вас, и тот зов не отменён.",
        en: "Life already called you, and that call has not been cancelled.",
      },
      present: {
        ru: "Сейчас выбор в том, вставать или делать вид, что труба звучит для других.",
        en: "The choice now is to rise, or to pretend the trumpet is sounding for other people.",
      },
      future: {
        ru: "Дальше подъём к горам, а не возвращение в ящик.",
        en: "What follows is a rise toward the mountains, not a return to the box.",
      },
      situation: {
        ru: "Дело требует ответа всей жизни, а не мелкой правки.",
        en: "The matter asks for an answer from the whole of a life, not a small correction.",
      },
      obstacle: {
        ru: "Мешает стыд за прошлое: он держит крышку.",
        en: "Shame about the past is the block. It holds the lid down.",
      },
      advice: {
        ru: "Откройте то, что считали законченным, и выйдите на зов.",
        en: "Open what you thought was finished, and step out toward the call.",
      },
    },
  ),
  card(
    "major-21-world",
    "yes",
    { ru: "Мир", en: "The World" },
    {
      ru: "Круг замыкается, и внутри него можно танцевать.",
      en: "The circle closes, and there is room to dance inside it.",
    },
    {
      ru: "Венок, танцующая фигура с двумя жезлами, четыре существа по углам и ленты.",
      en: "A wreath, a dancing figure with two wands, four creatures in the corners, and ribbons.",
    },
    {
      day: {
        ru: "Сегодня доведите круг до конца и отметьте это.",
        en: "Today, bring the circle to its end and mark that ending.",
      },
      yesNo: {
        ru: "Да: дело может завершиться целым.",
        en: "Yes: the matter can come to a whole ending.",
      },
      past: {
        ru: "Долгий путь уже пройден, и этот вопрос — его последний стежок.",
        en: "A long road has already been walked, and this question is its last stitch.",
      },
      present: {
        ru: "Сейчас у вас оба жезла: опыт и место, где его применить.",
        en: "You hold both wands now: the experience, and a place to use it.",
      },
      future: {
        ru: "Дальше завершение, и только потом новый круг.",
        en: "Completion comes next, and only after that a new circle.",
      },
      situation: {
        ru: "Дело созрело для конца, который собирает, а не обрывает.",
        en: "The matter is ripe for an ending that gathers it, rather than cutting it off.",
      },
      obstacle: {
        ru: "Мешает нежелание поставить последнюю точку.",
        en: "The block is not wanting to set the final point.",
      },
      advice: {
        ru: "Сделайте последний шаг внутри венка и не открывайте новый круг сегодня.",
        en: "Take the last step inside the wreath, and do not open a new circle today.",
      },
    },
  ),
];
