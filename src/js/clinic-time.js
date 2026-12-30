// Час і дні клініки. Рахуємо за Києвом, навіть якщо клієнт в іншому поясі.
import {
  CALLBACK_MINUTES,
  CLOSED_DATES,
  GRACE_MINUTES,
  OPENING_HOURS,
  WEEKS_AHEAD,
} from './booking-config';
import { texts } from './texts';

const DAY_MS = 24 * 60 * 60 * 1000;

// Клієнтові байдуже, о котрій: адміністратор запропонує сам
export const ANY_TIME = 'any';

const createClock = () => {
  const options = {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  };
  try {
    return new Intl.DateTimeFormat('en-GB', {
      ...options,
      timeZone: 'Europe/Kyiv',
    });
  } catch {
    // Старі браузери знають лише попередню назву поясу
    return new Intl.DateTimeFormat('en-GB', {
      ...options,
      timeZone: 'Europe/Kiev',
    });
  }
};

const clock = createClock();

// Дата — це рядок 'РРРР-ММ-ДД'; для обчислень беремо її опівночі за UTC
const toDate = key => new Date(`${key}T00:00:00Z`);
const toKey = date => date.toISOString().slice(0, 10);
const addDays = (key, days) => toKey(new Date(+toDate(key) + days * DAY_MS));

export const getKyivNow = () => {
  const parts = Object.fromEntries(
    clock.formatToParts(new Date()).map(({ type, value }) => [type, value])
  );
  return {
    key: `${parts.year}-${parts.month}-${parts.day}`,
    minutes: Number(parts.hour) * 60 + Number(parts.minute),
  };
};

export const getHours = key =>
  CLOSED_DATES.includes(key) || CLOSED_DATES.includes(key.slice(5))
    ? null
    : OPENING_HOURS[toDate(key).getUTCDay()];

// Створити Intl.DateTimeFormat дорого, тому кожен варіант робимо один раз
const formatters = new Map();

export const formatDate = (key, options) => {
  const id = JSON.stringify(options);
  if (!formatters.has(id)) {
    formatters.set(
      id,
      new Intl.DateTimeFormat(texts.locale, { timeZone: 'UTC', ...options })
    );
  }
  // У шрифті немає окремого знака «ʼ», яким Intl пише «пʼятниця»
  return formatters.get(id).format(toDate(key)).replace(/ʼ/g, '’');
};

export const formatLongDate = key =>
  formatDate(key, { weekday: 'long', day: 'numeric', month: 'long' });

export const formatHour = hour => `${hour}:00`;

// Мить, до якої клініка точно встигне передзвонити
const getCallbackDeadline = (minutes = CALLBACK_MINUTES) => {
  const now = getKyivNow();
  let left = minutes;
  for (let i = 0; i <= WEEKS_AHEAD * 7; i += 1) {
    const key = addDays(now.key, i);
    const hours = getHours(key);
    if (hours) {
      const start = Math.max(hours[0] * 60, i === 0 ? now.minutes : 0);
      const open = Math.max(hours[1] * 60 - start, 0);
      if (open >= left) return { key, minutes: start + left };
      left -= open;
    }
  }
  return null;
};

// Години, на які ще можна записатися цього дня
export const getTimes = (key, deadline = getCallbackDeadline()) => {
  const hours = getHours(key);
  if (!hours || !deadline || key < deadline.key) return [];

  const [open, close] = hours;
  return Array.from({ length: close - open }, (_, i) => open + i).filter(
    hour => key > deadline.key || hour * 60 >= deadline.minutes
  );
};

// Що не так із уже обраним часом: '' — усе гаразд, 'soon' — не встигнемо
// передзвонити, 'past' — він минув. До 'soon' лишаємо запас, щоб час не зник,
// поки людина набирає номер.
export const getTimeIssue = (date, time) => {
  if (!date) return '';
  const now = getKyivNow();
  const hours = getHours(date);
  if (!hours || date < now.key) return 'past';

  const isWholeDay = !time || time === ANY_TIME;
  const hour = isWholeDay ? hours[1] - 1 : Number.parseInt(time, 10);
  if (hour < hours[0] || hour >= hours[1]) return 'past';
  if (date === now.key && hour * 60 <= now.minutes) return 'past';

  const deadline = getCallbackDeadline(CALLBACK_MINUTES - GRACE_MINUTES);
  return getTimes(date, deadline).includes(hour) ? '' : 'soon';
};

// Повні тижні з понеділка, щоб календар збігався з днями тижня
export const getCalendar = () => {
  const deadline = getCallbackDeadline();
  // У неділю починаємо одразу з робочого тижня, а не з семи мертвих клітинок
  const start = deadline?.key ?? getKyivNow().key;
  const weekday = (toDate(start).getUTCDay() + 6) % 7;
  const monday = addDays(start, -weekday);
  return Array.from({ length: WEEKS_AHEAD * 7 }, (_, i) => {
    const key = addDays(monday, i);
    return { key, isOpen: getTimes(key, deadline).length > 0 };
  });
};

// Частини дати, з яких кожна мова складає «у середу, 6 січня» по-своєму
const getDayParts = key => ({
  index: toDate(key).getUTCDay(),
  weekday: formatDate(key, { weekday: 'long' }),
  dayMonth: formatDate(key, { day: 'numeric', month: 'long' }),
});

const getDay = key => {
  const { key: today } = getKyivNow();
  if (key === today) return { day: texts.time.today, isNear: true };
  if (key === addDays(today, 1)) {
    return { day: texts.time.tomorrow, isNear: true };
  }
  return { day: texts.time.onDate(getDayParts(key)), isNear: false };
};

// Найближча година, на яку ще можна записатися
export const getSoonest = () => {
  const { key } = getCalendar().find(({ isOpen }) => isOpen) ?? {};
  if (!key) return null;
  const [hour] = getTimes(key);
  return {
    date: key,
    time: formatHour(hour),
    text: texts.time.dayAndHour({ ...getDay(key), hour }),
  };
};

// «протягом 2 годин», а ввечері чи у вихідний — конкретний день і година
export const getCallbackText = () => {
  const deadline = getCallbackDeadline();
  const now = getKyivNow();
  if (!deadline) return texts.time.callbackLater;
  if (
    deadline.key === now.key &&
    deadline.minutes - now.minutes <= CALLBACK_MINUTES
  ) {
    return texts.time.callbackWithin(CALLBACK_MINUTES / 60);
  }
  const hour = Math.ceil(deadline.minutes / 60);
  return texts.time.callbackBy({ ...getDay(deadline.key), hour });
};

export const isSunday = () => toDate(getKyivNow().key).getUTCDay() === 0;

export const getClinicStatus = () => {
  const now = getKyivNow();
  const hours = getHours(now.key);

  if (hours && now.minutes < hours[0] * 60) {
    const text = texts.time.opens({ day: texts.time.today, hour: hours[0] });
    return { isOpen: false, text };
  }
  if (hours && now.minutes < hours[1] * 60) {
    return { isOpen: true, text: texts.time.openUntil(hours[1]) };
  }
  for (let i = 1; i <= 14; i += 1) {
    const key = addDays(now.key, i);
    const next = getHours(key);
    if (next) {
      const day =
        i === 1 ? texts.time.tomorrow : texts.time.onWeekday(getDayParts(key));
      return { isOpen: false, text: texts.time.opens({ day, hour: next[0] }) };
    }
  }
  return { isOpen: false, text: texts.time.closed };
};
