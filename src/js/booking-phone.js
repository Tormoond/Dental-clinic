// Розбір телефону. Повертає { phone } або { error } з підказкою, що виправити.
import { texts } from './texts';

// Невидимі знаки та довгі тире, які телефони додають під час копіювання
const clean = value =>
  value
    .normalize('NFKC')
    .replace(/[\u200B-\u200F\u202A-\u202E\u2060-\u2069\uFEFF]/g, '')
    .replace(/[\u2010-\u2015\u2212]/g, '-')
    .trim();

const toInternational = text => {
  const digits = text.replace(/\D/g, '').replace(/^3800(\d{9})$/, '380$1');
  if (digits.startsWith('00')) return digits.slice(2); // 00380…
  if (text.startsWith('+')) return digits;
  if (/^80\d{9}$/.test(digits)) return `3${digits}`; // 8 067…
  if (/^0\d{9}$/.test(digits)) return `38${digits}`; // 067…
  if (/^[3-79]\d{8}$/.test(digits)) return `380${digits}`; // 67… без нуля
  return digits;
};

export const parsePhone = value => {
  const text = clean(value);
  if (!text) return { error: texts.phone.empty };
  if (/[^\d\s()+./-]/.test(text)) {
    return { error: texts.phone.digits };
  }

  const digits = toInternational(text);
  if (/^380[3-79]\d{8}$/.test(digits)) return { phone: `+${digits}` };

  const hasCode = text.startsWith('+') || text.startsWith('00');
  const isForeign = hasCode && !digits.startsWith('380');
  if (isForeign && /^[1-9]\d{7,14}$/.test(digits))
    return { phone: `+${digits}` };

  if (text.replace(/\D/g, '').length < 9) {
    return { error: texts.phone.short };
  }
  return { error: texts.phone.wrong };
};

export const formatPhone = phone =>
  phone.replace(/^\+380(\d{2})(\d{3})(\d{2})(\d{2})$/, '+380 $1 $2 $3 $4');
