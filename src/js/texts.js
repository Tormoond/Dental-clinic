// Тексти, які показують скрипти. Мову задає <html lang>, самі рядки лежать у
// texts-uk.js і texts-en.js. Тексти розмітки — у src/lang.
import en from './texts-en';
import uk from './texts-uk';

export const texts = document.documentElement.lang === 'en' ? en : uk;
