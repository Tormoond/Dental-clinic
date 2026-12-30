// Те саме людськими словами: для кроків, талона, листа й останнього екрана.
import { ANY_TIME, formatLongDate } from './clinic-time';
import { texts } from './texts';

export const getServiceLabel = service =>
  document.querySelector(`[name="service"][value="${service}"]`)?.dataset
    .label ?? '';

export const getToothName = tooth =>
  document.querySelector(`[data-tooth="${tooth}"]`)?.dataset.name ?? '';

// Номер зуба потрібен лікареві, а не пацієнтові, тому він є лише в заявці
export const getToothText = ({ tooth }) =>
  tooth ? `${getToothName(tooth)} ${texts.request.tooth(tooth)}` : '';

export const getTimeText = time =>
  time === ANY_TIME ? texts.calendar.anyTime : time;

export const getDayText = date => (date ? formatLongDate(date) : '');

export const getReasonText = ({ service }, toothText) =>
  [getServiceLabel(service), toothText.toLowerCase()]
    .filter(Boolean)
    .join(': ');

export const getWhenText = ({ date, time }) =>
  [getDayText(date), getTimeText(time)].filter(Boolean).join(', ');

export const getRequestRows = ({ reason, when, name, phone, comment }) =>
  [
    [texts.request.reason, reason],
    [texts.request.time, when],
    [texts.request.name, name],
    [texts.request.phone, phone],
    [texts.request.comment, comment],
  ].filter(([, value]) => value);
