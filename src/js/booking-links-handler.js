// Посилання «Записатися» веде не на початок секції, а до першого незаповненого кроку.
import { updateBooking } from './booking-state';

const continueBooking = event => {
  event.preventDefault();
  // Щоб «Назад» повертало до цін, а не закривало сайт
  if (window.location.hash !== '#booking') {
    window.history.pushState(null, '', '#booking');
  }
  document.dispatchEvent(new CustomEvent('booking:continue'));
};

document.querySelectorAll('[data-book-service]').forEach(ref => {
  ref.addEventListener('click', event => {
    updateBooking({ service: ref.dataset.bookService });
    continueBooking(event);
  });
});

document.querySelectorAll('.js-tooth-book').forEach(ref => {
  ref.addEventListener('click', continueBooking);
});
