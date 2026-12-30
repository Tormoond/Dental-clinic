// Розмітка календаря та годин. Радіокнопки рідні, тому працюють і з клавіатури.
import {
  ANY_TIME,
  formatDate,
  formatHour,
  formatLongDate,
  getCalendar,
  getKyivNow,
  getTimes,
} from './clinic-time';
import { texts } from './texts';

const GROUPS = [
  { title: texts.calendar.morning, from: 0, to: 12 },
  { title: texts.calendar.afternoon, from: 12, to: 17 },
  { title: texts.calendar.evening, from: 17, to: 24 },
];

export const renderDays = selected => {
  const today = getKyivNow().key;
  let month = '';
  return getCalendar()
    .map(({ key, isOpen }) => {
      const label = formatLongDate(key);
      const day = Number(key.slice(8));
      const currentMonth = key.slice(0, 7);
      const isNewMonth = month !== '' && currentMonth !== month;
      month = currentMonth;
      const markText =
        (key === today && texts.calendar.todayShort) ||
        (isNewMonth && formatDate(key, { month: 'short' })) ||
        '';
      const mark = markText
        ? `<span class="booking-day-mark" aria-hidden="true">${markText}</span>`
        : '';
      const markClass = markText ? ' has-mark' : '';

      if (!isOpen) {
        return `<span class="booking-day is-closed${markClass}" aria-hidden="true">${mark}${day}</span>`;
      }
      return `<label class="booking-day${markClass}">
        <input type="radio" name="date" value="${key}" aria-label="${label}"${key === selected ? ' checked' : ''} />
        ${mark}<span aria-hidden="true">${day}</span>
      </label>`;
    })
    .join('');
};

export const getMonthTitle = () => {
  const days = getCalendar();
  // Рік додаємо самі: українською Intl дописує до нього «р.»
  const [first, last] = [days[0], days[days.length - 1]].map(({ key }) => ({
    month: formatDate(key, { month: 'long' }),
    year: key.slice(0, 4),
  }));
  const end = `${last.month} ${last.year}`;
  if (first.month === last.month) return end;
  const start =
    first.year === last.year ? first.month : `${first.month} ${first.year}`;
  return texts.time.monthRange(start, end);
};

export const renderTimes = (date, selected) => {
  if (!date) return `<p class="booking-hint">${texts.calendar.pickDay}</p>`;

  const times = getTimes(date);
  if (!times.length) return '';

  // Кому байдуже, тому не треба вибирати з дванадцяти годин
  const anyTime = `<label class="booking-time booking-time-any">
      <input type="radio" name="time" value="${ANY_TIME}"${selected === ANY_TIME ? ' checked' : ''} />
      <span>${texts.calendar.anyTimeOption}</span>
    </label>`;

  const groups = GROUPS.map(({ title, from, to }) => {
    const hours = times.filter(hour => hour >= from && hour < to);
    if (!hours.length) return '';
    const items = hours
      .map(formatHour)
      .map(
        time => `<label class="booking-time">
          <input type="radio" name="time" value="${time}"${time === selected ? ' checked' : ''} />
          <span>${time}</span>
        </label>`
      )
      .join('');
    return `<div class="booking-times-group" role="radiogroup" aria-label="${texts.calendar.timeGroup(title)}">
      <p class="booking-times-title">${title}</p>
      <div class="booking-times-list">${items}</div>
    </div>`;
  }).join('');

  return anyTime + groups;
};
