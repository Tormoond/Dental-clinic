import { getMonthTitle, renderDays, renderTimes } from './booking-calendar';
import { formatPhone, parsePhone } from './booking-phone';
import { hasEndpoint, sendRequest } from './booking-request';
import {
  hideResult,
  isResultPending,
  onResultDone,
  onResultEdit,
  openEmail,
  showResult,
  updateResult,
} from './booking-result';
import {
  getBooking,
  onBookingChange,
  resetBooking,
  updateBooking,
} from './booking-state';
import {
  getCurrentStep,
  getOpenStep,
  getStepError,
  goNext,
  openStep,
  showStepAnswers,
  showStepError,
} from './booking-steps';
import {
  getReasonText,
  getServiceLabel,
  getToothName,
  getToothText,
  getWhenText,
} from './booking-summary';
import {
  ANY_TIME,
  formatHour,
  formatLongDate,
  getCallbackText,
  getClinicStatus,
  getKyivNow,
  getSoonest,
  getTimeIssue,
  getTimes,
  isSunday,
} from './clinic-time';
import { scrollToElement } from './scroll';
import { texts } from './texts';

const formRef = document.querySelector('.js-booking-form');

if (formRef) {
  const monthRef = formRef.querySelector('.js-booking-month');
  const daysRef = formRef.querySelector('.js-booking-days');
  const timesRef = formRef.querySelector('.js-booking-times');
  const soonestRef = formRef.querySelector('.js-booking-soonest');
  const timesStatusRef = formRef.querySelector('.js-times-status');
  const urgentRef = formRef.querySelector('.js-booking-urgent');
  const urgentTextRef = formRef.querySelector('.js-urgent-text');
  const urgentPhoneRef = formRef.querySelector('.js-urgent-phone');
  const callbackRef = formRef.querySelector('.js-booking-callback');
  const toothRef = formRef.querySelector('.js-booking-tooth');
  const toothNameRef = formRef.querySelector('.js-booking-tooth-name');
  const submitRef = formRef.querySelector('.js-booking-submit');
  const fields = formRef.elements;

  // Без сервера кнопка відкриває готовий лист, тож так і каже
  const submitText = hasEndpoint()
    ? texts.booking.send
    : texts.booking.sendByEmail;
  submitRef.textContent = submitText;

  const createRequest = () => {
    const booking = getBooking();
    return {
      service: getServiceLabel(booking.service),
      tooth: getToothText(booking),
      date: booking.date,
      time: booking.time,
      reason: getReasonText(booking, getToothText(booking)),
      when: getWhenText(booking),
      name: fields.name.value.trim(),
      phone: parsePhone(fields.phone.value).phone ?? '',
      comment: fields.comment.value.trim(),
    };
  };

  // ---------- Відображення вибору ----------

  onBookingChange(booking => {
    const { service, date, time } = booking;
    const toothName = getToothName(booking.tooth);

    if (timesRef.dataset.date !== date) {
      timesRef.dataset.date = date;
      timesRef.innerHTML = renderTimes(date, time);
    }

    Object.entries({ service, date, time }).forEach(([name, value]) => {
      formRef.querySelectorAll(`[name="${name}"]`).forEach(ref => {
        ref.checked = ref.value === value;
      });
    });

    urgentRef.hidden = service !== 'pain';
    toothRef.hidden = !toothName;
    toothNameRef.textContent = toothName;

    showStepAnswers({
      service: getReasonText(booking, toothName),
      time: getWhenText(booking),
    });

    if (isResultPending()) updateResult(createRequest());
  });

  // ---------- Календар ----------

  const ISSUES = {
    past: texts.booking.timePast,
    soon: texts.booking.timeSoon,
  };

  // Прибирає час, на який уже не записати. Повертає пояснення для клієнта.
  const dropStaleTime = () => {
    const { date, time } = getBooking();
    const issue = getTimeIssue(date, time);
    if (!issue) return '';
    updateBooking({ date: getTimes(date).length ? date : '', time: '' });
    return time ? ISSUES[issue] : '';
  };

  // Підказки, які залежать від того, котра зараз година в Києві
  const showTimeHints = () => {
    const { isOpen, text } = getClinicStatus();
    const callback = getCallbackText();
    if (isOpen) {
      urgentTextRef.textContent = texts.booking.urgentOpen(text);
    } else if (isSunday()) {
      urgentTextRef.textContent = texts.booking.urgentSunday;
    } else {
      urgentTextRef.textContent = texts.booking.urgentClosed(callback);
    }
    urgentPhoneRef.hidden = !isOpen && !isSunday();
    callbackRef.textContent = hasEndpoint()
      ? texts.booking.callback(callback)
      : texts.booking.callbackByEmail(callback);
  };

  let scheduleId = '';

  // Вкладку могли лишити відкритою: оновлюємо дні й години, коли вони змінились
  const refreshSchedule = () => {
    const soonest = getSoonest();
    const id = JSON.stringify([getKyivNow().key, soonest]);
    if (id === scheduleId) return false;
    scheduleId = id;

    const focused = formRef.querySelector(
      '[name="date"]:focus, [name="time"]:focus'
    );
    const { date, time } = getBooking();
    monthRef.textContent = getMonthTitle();
    daysRef.innerHTML = renderDays(date);
    timesRef.innerHTML = renderTimes(date, time);
    soonestRef.hidden = !soonest;
    if (soonest) {
      soonestRef.textContent = texts.calendar.soonest(soonest.text);
    }
    // Розмітка нова, тож повертаємо фокус туди, де він був
    if (focused) {
      formRef
        .querySelector(`[name="${focused.name}"][value="${focused.value}"]`)
        ?.focus({ preventScroll: true });
    }
    return true;
  };

  const returnToTime = message => {
    hideResult();
    openStep('time', { focus: true, scroll: true });
    showStepError('time', message);
  };

  const checkSchedule = () => {
    if (document.hidden) return;
    showTimeHints();
    const { date, time } = getBooking();
    // Готову заявку чіпаємо, лише якщо сам час візиту вже минув. Поки людина
    // пише контакти, теж не перериваємо: про час скаже кнопка наприкінці.
    if (isResultPending()) {
      if (getTimeIssue(date, time) === 'past') returnToTime(dropStaleTime());
      return;
    }
    if (!refreshSchedule() || getOpenStep() !== 'time') return;
    const message = dropStaleTime();
    if (message) showStepError('time', message);
  };

  dropStaleTime();
  refreshSchedule();
  showTimeHints();
  document.addEventListener('visibilitychange', checkSchedule);
  setInterval(checkSchedule, 60 * 1000);

  // ---------- Вибір ----------

  // Дотик або клік веде далі сам. Стрілки на клавіатурі — ні, щоб фокус не тікав.
  let lastPointerTime = 0;
  const isPointer = () => Date.now() - lastPointerTime < 700;
  formRef.addEventListener('pointerup', () => {
    lastPointerTime = Date.now();
  });

  const pickDate = date => {
    const hours = getTimes(date);
    if (!hours.length) {
      refreshSchedule();
      updateBooking({ date: '', time: '' });
      showStepError('time', texts.booking.dayTaken);
      return;
    }
    const { time } = getBooking();
    const isTimeFree =
      time === ANY_TIME || hours.some(hour => formatHour(hour) === time);
    updateBooking({ date, time: isTimeFree ? time : '' });
    timesStatusRef.textContent = texts.calendar.timesOnDay(
      hours.length,
      formatLongDate(date)
    );
    // На телефоні години лежать нижче календаря: показуємо їх одразу
    if (isPointer()) timesRef.scrollIntoView({ block: 'nearest' });
  };

  formRef.addEventListener('change', ({ target: { name, value } }) => {
    if (name === 'service') {
      showStepError('service', '');
      updateBooking({ service: value });
      if (isPointer()) goNext('service');
    }
    if (name === 'date') {
      showStepError('time', '');
      pickDate(value);
    }
    if (name === 'time') {
      showStepError('time', '');
      updateBooking({ time: value });
      if (isPointer()) goNext('time');
    }
  });

  soonestRef.addEventListener('click', () => {
    const isChanged = refreshSchedule();
    const soonest = getSoonest();
    if (!soonest) return;
    if (isChanged) {
      showStepError('time', texts.booking.timeMoved(soonest.text));
      return;
    }
    updateBooking({ date: soonest.date, time: soonest.time });
    goNext('time');
  });

  // Клієнт прийшов із карти чи цін
  document.addEventListener('booking:continue', () => {
    hideResult();
    openStep(getCurrentStep(), { focus: true });
    scrollToElement(formRef);
  });

  // Після перезавантаження відкриваємо крок, на якому зупинилися
  openStep(getCurrentStep());

  // ---------- Контакти ----------

  const validators = [
    [
      fields.name,
      () => (fields.name.value.trim() ? '' : texts.booking.nameError),
    ],
    [fields.phone, () => parsePhone(fields.phone.value).error ?? ''],
    [
      fields.consent,
      () => (fields.consent.checked ? '' : texts.booking.consentError),
    ],
  ];

  const checkField = (fieldRef, getError) => {
    const message = getError();
    const errorRef = document.getElementById(
      fieldRef.getAttribute('aria-describedby')
    );
    errorRef.textContent = message;
    errorRef.hidden = !message;
    if (message) fieldRef.setAttribute('aria-invalid', 'true');
    else fieldRef.removeAttribute('aria-invalid');
    return !message;
  };

  validators.forEach(([fieldRef, getError]) => {
    fieldRef.addEventListener('input', () => {
      if (fieldRef.hasAttribute('aria-invalid')) checkField(fieldRef, getError);
    });
  });

  fields.phone.addEventListener('blur', () => {
    const { phone } = parsePhone(fields.phone.value);
    if (phone) fields.phone.value = formatPhone(phone);
  });

  // ---------- Відправлення ----------

  onResultEdit(isDone => {
    hideResult();
    openStep(isDone ? 'service' : 'contact', { focus: true, scroll: true });
  });

  onResultDone(() => {
    fields.comment.value = '';
    resetBooking();
  });

  const deliver = async request => {
    submitRef.disabled = true;
    submitRef.textContent = texts.booking.sending;
    try {
      await sendRequest(request);
      showResult('sent', request);
    } catch {
      showResult('failed', request);
    } finally {
      submitRef.disabled = false;
      submitRef.textContent = submitText;
    }
  };

  formRef.addEventListener('submit', event => {
    event.preventDefault();
    if (submitRef.disabled) return;

    // Enter на першому чи другому кроці веде далі, а не показує помилку
    const openName = getOpenStep();
    if (openName && openName !== 'contact') {
      goNext(openName);
      return;
    }

    const message = dropStaleTime();
    if (message) {
      refreshSchedule();
      returnToTime(message);
      return;
    }

    const step = getCurrentStep();
    if (step !== 'contact') {
      openStep(step, { focus: true, scroll: true });
      showStepError(step, getStepError(step));
      return;
    }

    const invalid = validators.filter(
      ([fieldRef, getError]) => !checkField(fieldRef, getError)
    );
    if (invalid.length) {
      openStep('contact');
      invalid[0][0].focus();
      return;
    }
    const request = createRequest();
    if (!hasEndpoint()) {
      openEmail(request);
      return;
    }
    // Приховане поле заповнюють боти, зрідка — менеджер паролів. Тому заявку
    // не губимо, а лише позначаємо.
    if (fields.extra.value) request.suspicious = true;
    deliver(request);
  });
}
