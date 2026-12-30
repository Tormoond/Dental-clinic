// Три кроки форми: відкритий лише один, решта показує відповідь.
import { getBooking } from './booking-state';
import { revealElement } from './scroll';
import { texts } from './texts';

const stepRefs = [...document.querySelectorAll('.js-booking-step')];

export const getStep = name =>
  stepRefs.find(stepRef => stepRef.dataset.step === name);

export const getStepError = name => {
  const { service, date, time } = getBooking();
  if (name === 'service' && !service) return texts.booking.chooseService;
  if (name === 'time' && !date) return texts.booking.chooseDay;
  if (name === 'time' && !time) return texts.booking.chooseTime;
  return '';
};

export const showStepError = (name, message) => {
  const errorRef = getStep(name).querySelector('.js-step-error');
  errorRef.textContent = message;
  errorRef.hidden = !message;
};

export const getOpenStep = () =>
  stepRefs.find(ref => ref.classList.contains('is-open'))?.dataset.step ?? '';

export const openStep = (name, { focus = false, scroll = false } = {}) => {
  stepRefs.forEach(stepRef => {
    const isOpen = stepRef.dataset.step === name;
    const buttonRef = stepRef.querySelector('.js-step-button');
    stepRef.classList.toggle('is-open', isOpen);
    stepRef.querySelector('.booking-step-body').hidden = !isOpen;
    buttonRef.setAttribute('aria-expanded', String(isOpen));
    if (isOpen && focus) buttonRef.focus({ preventScroll: true });
    // Прокручуємо до першого кроку: видно, що вже вибрано і де це змінити
    if (isOpen && scroll) revealElement(stepRef, stepRefs[0]);
  });
};

export const goNext = name => {
  const message = getStepError(name);
  showStepError(name, message);
  if (message) return;
  const nextRef = stepRefs[stepRefs.indexOf(getStep(name)) + 1];
  if (nextRef) openStep(nextRef.dataset.step, { focus: true, scroll: true });
};

// Перший незаповнений крок, а якщо все готово — контакти
export const getCurrentStep = () =>
  stepRefs.map(ref => ref.dataset.step).find(getStepError) ?? 'contact';

export const showStepAnswers = answers => {
  stepRefs.forEach(stepRef => {
    const { step } = stepRef.dataset;
    stepRef.querySelector('.js-step-answer').textContent = answers[step] ?? '';
    stepRef.classList.toggle(
      'is-done',
      step !== 'contact' && !getStepError(step)
    );
  });
};

stepRefs.forEach(stepRef => {
  const { step } = stepRef.dataset;
  stepRef.querySelector('.js-step-button').addEventListener('click', () => {
    openStep(getOpenStep() === step ? '' : step);
  });
  stepRef
    .querySelector('.js-step-next')
    ?.addEventListener('click', () => goNext(step));
});
