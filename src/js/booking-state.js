// Один спільний стан запису: його читають карта зубів, форма і талон.
import { WHOLE_MOUTH_SERVICES } from './booking-config';
import { ANY_TIME } from './clinic-time';

const STORAGE_KEY = 'denta-booking';
const EMPTY = { service: '', tooth: '', date: '', time: '' };

// Чернетка могла лишитися від старої версії сайту: беремо лише те, що впізнаємо
const VALID = {
  service: value =>
    [...document.querySelectorAll('[name="service"]')].some(
      ref => ref.value === value
    ),
  tooth: value => /^[1-4][1-8]$/.test(value),
  date: value =>
    /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(value)),
  time: value => value === ANY_TIME || /^\d{1,2}:00$/.test(value),
};

const readDraft = () => {
  try {
    const draft = JSON.parse(sessionStorage.getItem(STORAGE_KEY)) ?? {};
    return Object.fromEntries(
      Object.entries(VALID)
        .map(([name, isValid]) => [name, draft[name], isValid])
        .filter(
          ([, value, isValid]) => typeof value === 'string' && isValid(value)
        )
        .map(([name, value]) => [name, value])
    );
  } catch {
    return {};
  }
};

// Зуб і послуга не мають суперечити одне одному: «огляд, зуб 36» — це помилка
const settleTooth = (next, patch) => {
  const isWholeMouth = WHOLE_MOUTH_SERVICES.includes(next.service);
  if (patch.tooth && (isWholeMouth || !next.service)) {
    return { ...next, service: 'pain' };
  }
  if (isWholeMouth) return { ...next, tooth: '' };
  return next;
};

let booking = settleTooth({ ...EMPTY, ...readDraft() }, {});
const listeners = new Set();

export const getBooking = () => booking;

export const updateBooking = patch => {
  booking = settleTooth({ ...booking, ...patch }, patch);
  try {
    // Чернетка живе до закриття вкладки. Ім'я й телефон не зберігаємо.
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(booking));
  } catch {
    // Приватний режим: просто без чернетки
  }
  listeners.forEach(listener => listener(booking));
};

export const resetBooking = () => updateBooking(EMPTY);

export const onBookingChange = listener => {
  listeners.add(listener);
  listener(booking);
};
