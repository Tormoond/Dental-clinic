// Знахідний відмінок для «у середу, 6 січня». 0 — неділя.
const ON_WEEKDAY = [
  'у неділю',
  'у понеділок',
  'у вівторок',
  'у середу',
  'у четвер',
  'у п’ятницю',
  'у суботу',
];

// «Об 11:00», але «о 10:00»
const at = hour => `${hour === 11 ? 'об' : 'о'}\u00a0${hour}:00`;

const PHONE_EXAMPLE = 'наприклад 067 123 45 67';

export default {
  locale: 'uk-UA',

  time: {
    today: 'сьогодні',
    tomorrow: 'завтра',
    onWeekday: ({ index }) => ON_WEEKDAY[index],
    onDate: ({ index, dayMonth }) => `${ON_WEEKDAY[index]}, ${dayMonth}`,
    dayAndHour: ({ day, hour, isNear }) =>
      `${day}${isNear ? '' : ','} ${at(hour)}`,
    monthRange: (first, last) => `${first} і ${last}`,
    openUntil: hour => `Відчинено до ${hour}:00`,
    opens: ({ day, hour }) => `Працюємо ${day} з ${hour}:00`,
    closed: 'Зачинено',
    callbackWithin: hours =>
      `протягом ${hours === 1 ? 'години' : `${hours} годин`}`,
    callbackBy: ({ day, hour, isNear }) =>
      `${day}${isNear ? '' : ','} до ${hour}:00`,
    callbackLater: 'щойно клініка відчиниться',
  },

  calendar: {
    morning: 'Ранок',
    afternoon: 'День',
    evening: 'Вечір',
    timeGroup: title => `Час, ${title.toLowerCase()}`,
    todayShort: 'Сьог.',
    pickDay: 'Виберіть день, щоб побачити години.',
    anyTimeOption: 'Будь-який час цього дня',
    anyTime: 'будь-який час',
    timesOnDay: (count, day) => `Годин на вибір: ${count}, ${day}`,
    soonest: when => `Найближчий час: ${when}`,
  },

  booking: {
    send: 'Надіслати заявку',
    sendByEmail: 'Надіслати листом',
    sending: 'Надсилаємо…',
    empty: 'Ще не вибрано',
    chooseService: 'Виберіть причину візиту.',
    chooseDay: 'Виберіть день.',
    chooseTime: 'Виберіть час.',
    timePast: 'Цей час уже минув. Виберіть інший.',
    timeSoon:
      'До цього часу ми вже не встигнемо передзвонити. Виберіть пізніший або зателефонуйте нам.',
    timeMoved: when => `Попередній час уже минув. Тепер найближчий: ${when}.`,
    dayTaken: 'Цей день уже недоступний. Виберіть інший.',
    urgentOpen: status =>
      `Треба сьогодні? ${status}, із гострим болем приймаємо в день звернення. Телефонуйте:`,
    urgentSunday: 'У неділю з гострим болем допомагаємо телефоном:',
    urgentClosed: callback =>
      `Клініка зараз зачинена. Залиште заявку, і ми зателефонуємо ${callback}.`,
    callback: callback => `Зателефонуємо ${callback} і підтвердимо візит.`,
    callbackByEmail: callback =>
      `Відкриється ваша пошта з готовим листом. Натисніть у ній «Надіслати», і ми зателефонуємо ${callback}.`,
    nameError: 'Введіть ім’я.',
    consentError: 'Поставте позначку, щоб ми могли вам зателефонувати.',
    chooseHour: 'Вибрати час',
    book: 'Записатися',
  },

  phone: {
    empty: 'Введіть номер телефону.',
    digits: `Лише цифри, ${PHONE_EXAMPLE}.`,
    short: `Номер закороткий. Введіть його повністю, ${PHONE_EXAMPLE}.`,
    wrong: `Перевірте номер, ${PHONE_EXAMPLE}. Якщо він не український, почніть із +.`,
  },

  request: {
    reason: 'Причина',
    tooth: number => `(зуб ${number})`,
    time: 'Бажаний час',
    name: 'Ім’я',
    phone: 'Телефон',
    comment: 'Коментар',
    cut: '(не вмістилося, допишіть, будь ласка)',
    subject: ({ name, when }) => `Заявка на візит: ${name}, ${when}`,
  },

  result: {
    readyTitle: 'Ще не надіслано',
    readyText:
      'Ви змінили заявку, тож потрібен новий лист. Або зателефонуйте, і ми запишемо вас телефоном.',
    failedTitle: 'Заявка не надіслалася',
    failedText:
      'Ваші дані нікуди не зникли. Надішліть їх листом або зателефонуйте, і ми запишемо вас телефоном.',
    mailedTitle: 'Залишився один крок',
    mailedText:
      'Натисніть «Надіслати» у листі, який відкрився у вашій пошті. Без цього заявка до нас не дійде.',
    confirmedTitle: 'Дякуємо',
    confirmedText: (phone, callback) =>
      `Щойно отримаємо ваш лист, зателефонуємо на ${phone} ${callback} і підтвердимо візит.`,
    sentTitle: 'Заявку надіслано',
    sentText: (phone, callback) =>
      `Зателефонуємо на ${phone} ${callback} і підтвердимо візит.`,
    openEmailAgain: 'Відкрити лист ще раз',
    sendEmail: 'Надіслати листом',
    another: 'Записатися ще раз',
    edit: 'Змінити заявку',
    copied: 'Скопійовано. Вставте текст у лист або повідомлення.',
    copyFailed: 'Браузер не дозволив копіювати. Виділіть текст вище вручну.',
  },

  menu: { open: 'Відкрити меню', close: 'Закрити меню' },

  video: { pause: 'Зупинити відео', play: 'Увімкнути відео' },

  compare: (before, after) => `${before}% до, ${after}% після`,
};
