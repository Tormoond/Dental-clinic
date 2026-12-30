// Талон «Ваш візит» поруч із формою на планшеті й комп'ютері.
import { WHOLE_MOUTH_SERVICES } from './booking-config';
import { onBookingChange } from './booking-state';
import {
  getDayText,
  getServiceLabel,
  getTimeText,
  getToothName,
} from './booking-summary';
import { texts } from './texts';

const cardRef = document.querySelector('.js-booking-card');

if (cardRef) {
  const serviceRef = cardRef.querySelector('.js-card-service');
  const toothRef = cardRef.querySelector('.js-card-tooth');
  const dateRef = cardRef.querySelector('.js-card-date');
  const timeRef = cardRef.querySelector('.js-card-time');

  const show = (ref, text) => {
    ref.textContent = text || texts.booking.empty;
    ref.classList.toggle('is-empty', !text);
  };

  onBookingChange(booking => {
    show(serviceRef, getServiceLabel(booking.service));
    show(toothRef, getToothName(booking.tooth));
    show(dateRef, getDayText(booking.date));
    show(timeRef, getTimeText(booking.time));
    // Для огляду чи відбілювання зуб не потрібен
    toothRef.parentElement.hidden = WHOLE_MOUTH_SERVICES.includes(
      booking.service
    );
  });
}
