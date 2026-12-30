// Доставка заявки: на сервер або готовим листом.
import { BOOKING_ENDPOINT, CLINIC_EMAIL } from './booking-config';
import { getRequestRows } from './booking-summary';
import { texts } from './texts';

const TIMEOUT_MS = 15000;

// Chrome у Windows не відкриває посилань, довших за 2048 знаків, а кожна
// українська літера займає в них шість
const MAX_LINK_LENGTH = 2000;

export const hasEndpoint = () => Boolean(BOOKING_ENDPOINT);

export const sendRequest = async request => {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    // text/plain — щоб Apps Script прийняв запит без попередньої перевірки CORS
    const response = await fetch(BOOKING_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(request),
      signal: controller.signal,
    });
    const result = await response.json();
    if (!response.ok || !result.ok) throw new Error('Request was not accepted');
  } finally {
    clearTimeout(timer);
  }
};

export const createRequestText = request =>
  getRequestRows(request)
    .map(([title, value]) => `${title}: ${value}`)
    .join('\r\n');

const buildEmailLink = request => {
  const subject = texts.request.subject(request);
  return `mailto:${CLINIC_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(createRequestText(request))}`;
};

// Задовгий коментар обрізаємо й прямо в листі просимо його дописати
export const createEmailLink = request => {
  const letters = [...request.comment];
  let link = buildEmailLink(request);
  while (link.length > MAX_LINK_LENGTH && letters.length) {
    letters.splice(-10);
    const comment = `${letters.join('')}… ${texts.request.cut}`;
    link = buildEmailLink({ ...request, comment });
  }
  return link;
};
