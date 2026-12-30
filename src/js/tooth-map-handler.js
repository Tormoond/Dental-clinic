import { onBookingChange, updateBooking } from './booking-state';
import { getToothName } from './booking-summary';
import { texts } from './texts';

const toothMapRef = document.querySelector('.js-tooth-map');

if (toothMapRef) {
  const toothRefs = [...toothMapRef.querySelectorAll('.js-tooth')];
  const emptyRef = document.querySelector('.js-tooth-empty');
  const pickedRef = document.querySelector('.js-tooth-picked');
  const nameRef = document.querySelector('.js-tooth-name');
  const placeRef = document.querySelector('.js-tooth-place');
  const sideRefs = document.querySelectorAll('.js-tooth-side');
  const barRef = document.querySelector('.js-bar-book');

  const pickTooth = toothRef => {
    updateBooking({ tooth: toothRef.dataset.tooth });
  };

  toothMapRef.addEventListener('click', event => {
    const toothRef = event.target.closest('.js-tooth');
    if (!toothRef) return;
    pickTooth(toothRef);
  });

  toothMapRef.addEventListener('keydown', event => {
    const index = toothRefs.indexOf(event.target.closest('.js-tooth'));
    if (index === -1) return;

    const last = toothRefs.length - 1;
    const next = {
      ArrowRight: index === last ? 0 : index + 1,
      ArrowDown: index === last ? 0 : index + 1,
      ArrowLeft: index === 0 ? last : index - 1,
      ArrowUp: index === 0 ? last : index - 1,
      Home: 0,
      End: last,
      ' ': index,
      Enter: index,
    }[event.key];
    if (next === undefined) return;

    event.preventDefault();
    toothRefs[next].focus();
    pickTooth(toothRefs[next]);
  });

  document.querySelectorAll('.js-tooth-clear').forEach(ref => {
    ref.addEventListener('click', () => {
      updateBooking({ tooth: '' });
    });
  });

  onBookingChange(({ tooth }) => {
    toothRefs.forEach((ref, index) => {
      const isPicked = ref.dataset.tooth === tooth;
      ref.setAttribute('aria-checked', String(isPicked));
      // Tab заходить на карту один раз, далі працюють стрілки
      ref.tabIndex = isPicked || (!tooth && index === 0) ? 0 : -1;
    });
    emptyRef.hidden = Boolean(tooth);
    pickedRef.hidden = !tooth;
    // «Верхній правий, 6-й від центру»: сторону пишемо великим, місце — нижче
    const [side, place = ''] = getToothName(tooth).split(', ');
    nameRef.textContent = side;
    placeRef.textContent = place;
    sideRefs.forEach(ref => {
      ref.hidden = Boolean(tooth);
    });
    if (barRef) {
      barRef.textContent = tooth
        ? texts.booking.chooseHour
        : texts.booking.book;
    }
  });
}
