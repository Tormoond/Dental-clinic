// Приймає заявки з сайту: додає рядок у Google Таблицю й пише клініці листа.
//
// Як увімкнути:
// 1. Створіть Google Таблицю. Меню «Розширення» → «Apps Script».
// 2. Вставте туди весь цей файл і збережіть.
// 3. «Розгорнути» → «Нове розгортання» → тип «Вебзастосунок».
//    Виконувати від імені: я. Хто має доступ: усі. Підтвердьте дозволи.
// 4. Скопіюйте адресу, яка закінчується на /exec, у BOOKING_ENDPOINT
//    (файл src/js/booking-config.js) і зберіть сайт: npm run build.
// Після цього кнопка на сайті сама зміниться на «Надіслати заявку».

const CLINIC_EMAIL = 'hello@denta.clinic';

const COLUMNS = [
  ['Причина', 'reason'],
  ['Бажаний час', 'when'],
  ['Ім’я', 'name'],
  ['Телефон', 'phone'],
  ['Коментар', 'comment'],
];

const reply = isAccepted =>
  ContentService.createTextOutput(
    JSON.stringify({ ok: isAccepted })
  ).setMimeType(ContentService.MimeType.JSON);

// Адреса відкрита для всіх, тому довжину обмежуємо
const read = (request, name) => String(request[name] || '').slice(0, 500);

// Апостроф не дає Таблиці сприйняти «+380…» чи «=…» як формулу
const toCell = value => (/^[=+\-@]/.test(value) ? `'${value}` : value);

const saveRow = cells => {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
    if (sheet.getLastRow() === 0) {
      sheet.appendRow([
        'Отримано',
        ...COLUMNS.map(([title]) => title),
        'Примітка',
      ]);
    }
    sheet.appendRow(cells);
  } finally {
    lock.releaseLock();
  }
};

function doPost(event) {
  try {
    const request = JSON.parse(event.postData.contents);
    const rows = COLUMNS.map(([title, name]) => [title, read(request, name)]);
    if (!read(request, 'name') || !read(request, 'phone')) return reply(false);

    const note = request.suspicious ? 'Можливо, спам' : '';
    saveRow([new Date(), ...rows.map(([, value]) => toCell(value)), note]);

    try {
      MailApp.sendEmail({
        to: CLINIC_EMAIL,
        subject: `Заявка із сайту: ${read(request, 'name')}`,
        body: rows
          .filter(([, value]) => value)
          .map(([title, value]) => `${title}: ${value}`)
          .join('\n'),
      });
    } catch (error) {
      // Денний ліміт листів вичерпано, але заявка вже в таблиці
      console.error(error);
    }
    return reply(true);
  } catch (error) {
    console.error(error);
    return reply(false);
  }
}
