// Останній екран запису: повна заявка перед очима і способи її передати.
import { formatPhone } from './booking-phone';
import { createEmailLink, createRequestText } from './booking-request';
import { getRequestRows } from './booking-summary';
import { getCallbackText } from './clinic-time';
import { scrollToElement } from './scroll';
import { texts } from './texts';

const resultRef = document.querySelector('.js-booking-result');
const formRef = document.querySelector('.js-booking-form');
const cardRef = document.querySelector('.js-booking-card');
const titleRef = resultRef?.querySelector('.js-result-title');
const textRef = resultRef?.querySelector('.js-result-text');
const listRef = resultRef?.querySelector('.js-result-list');
const sendRef = resultRef?.querySelector('.js-result-send');
const emailRef = resultRef?.querySelector('.js-result-email');
const confirmRef = resultRef?.querySelector('.js-result-confirm');
const copyRef = resultRef?.querySelector('.js-result-copy');
const copyStatusRef = resultRef?.querySelector('.js-result-copy-status');
const editRef = resultRef?.querySelector('.js-result-edit');

const MESSAGES = {
  ready: () => ({
    title: texts.result.readyTitle,
    text: texts.result.readyText,
  }),
  failed: () => ({
    title: texts.result.failedTitle,
    text: texts.result.failedText,
  }),
  mailed: () => ({
    title: texts.result.mailedTitle,
    text: texts.result.mailedText,
  }),
  confirmed: ({ phone }) => ({
    title: texts.result.confirmedTitle,
    text: texts.result.confirmedText(formatPhone(phone), getCallbackText()),
  }),
  sent: ({ phone }) => ({
    title: texts.result.sentTitle,
    text: texts.result.sentText(formatPhone(phone), getCallbackText()),
  }),
};

const DONE = ['sent', 'confirmed'];

let status = '';
let request = null;
let onDone = () => {};

const isDone = () => DONE.includes(status);

// Заявка на екрані, але до клініки ще не дійшла
export const isResultPending = () => Boolean(status) && !isDone();

const render = () => {
  const { title, text } = MESSAGES[status](request);
  titleRef.textContent = title;
  textRef.textContent = text;
  // textContent, а не innerHTML: ім'я й коментар пише клієнт
  listRef.replaceChildren(
    ...getRequestRows({ ...request, phone: formatPhone(request.phone) }).map(
      ([name, value]) => {
        const rowRef = document.createElement('div');
        const nameRef = document.createElement('dt');
        const valueRef = document.createElement('dd');
        rowRef.className = 'booking-result-row';
        nameRef.textContent = name;
        valueRef.textContent = value;
        rowRef.append(nameRef, valueRef);
        return rowRef;
      }
    )
  );
  sendRef.hidden = isDone();
  confirmRef.hidden = status !== 'mailed';
  emailRef.textContent =
    status === 'mailed' ? texts.result.openEmailAgain : texts.result.sendEmail;
  emailRef.classList.toggle('button-light', status === 'mailed');
  emailRef.href = createEmailLink(request);
  copyStatusRef.textContent = '';
  editRef.textContent = isDone() ? texts.result.another : texts.result.edit;
};

export const showResult = (nextStatus, nextRequest) => {
  status = nextStatus;
  request = nextRequest;
  render();
  formRef.hidden = true;
  cardRef.hidden = true;
  resultRef.hidden = false;
  scrollToElement(resultRef);
  titleRef.focus({ preventScroll: true });
  // Наступний запис починаємо з чистого аркуша
  if (isDone()) onDone();
};

// Одразу відкриває пошту з готовим листом, а на екрані лишає запасні шляхи
export const openEmail = nextRequest => {
  showResult('mailed', nextRequest);
  window.location.href = emailRef.href;
};

// Клієнт змінив зуб на карті, коли заявка вже на екрані
export const updateResult = nextRequest => {
  request = nextRequest;
  // Лист, який уже відкрили, застарів
  if (status === 'mailed') status = 'ready';
  render();
};

export const hideResult = () => {
  status = '';
  formRef.hidden = false;
  cardRef.hidden = false;
  resultRef.hidden = true;
};

export const onResultDone = listener => {
  onDone = listener;
};

export const onResultEdit = listener => {
  editRef.addEventListener('click', () => listener(isDone()));
};

emailRef?.addEventListener('click', () => {
  // Після переходу за mailto, щоб не підмінити посилання під пальцем
  setTimeout(() => showResult('mailed', request), 400);
});

confirmRef?.addEventListener('click', () => showResult('confirmed', request));

copyRef?.addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(createRequestText(request));
    copyStatusRef.textContent = texts.result.copied;
  } catch {
    copyStatusRef.textContent = texts.result.copyFailed;
  }
});
