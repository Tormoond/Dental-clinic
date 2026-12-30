import { readFileSync } from 'node:fs';
import { defineConfig } from 'vite';
import glob from 'glob';
import injectHTML from 'vite-plugin-html-inject';
import FullReload from 'vite-plugin-full-reload';

// Сайт відкриваємо саме в Google Chrome — окремим вікном, а не всередині редактора
const CHROME =
  { win32: 'chrome', darwin: 'google chrome' }[process.platform] ??
  'google-chrome';

const escapeText = text =>
  text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');

// «з», «у», «й» не лишаються самі в кінці рядка
const keepPrepositions = text =>
  text.replace(/(?<=^|[\s(«])([А-ЯІЇЄа-яіїє]) /g, '$1\u00a0');

// Розмітка для обох мов одна, а тексти лежать у src/lang: {{ hero.title }} стає
// рядком тією мовою, яка вказана в <html lang>. Забутий текст зупиняє збірку.
const injectTexts = () => ({
  name: 'inject-texts',
  transformIndexHtml: {
    order: 'pre',
    handler(html) {
      const lang = html.match(/<html lang="(\w+)"/)[1];
      const texts = JSON.parse(readFileSync(`src/lang/${lang}.json`, 'utf8'));
      return html.replace(
        /("?){{\s*(\w+)\.(\w+)\s*}}/g,
        (_, quote, section, name) => {
          const text = texts[section]?.[name];
          if (!text) {
            throw new Error(`Немає ${section}.${name} у src/lang/${lang}.json`);
          }
          // В атрибутах пробіли лишаємо звичайними: звідти їх бере лист
          const isPlain = quote || section === 'head';
          return quote + escapeText(isPlain ? text : keepPrepositions(text));
        }
      );
    },
  },
});

export default defineConfig(({ command }) => {
  if (command === 'serve') process.env.BROWSER = CHROME;
  return {
    define: {
      [command === 'serve' ? 'global' : '_global']: {},
    },
    root: 'src',
    server: { open: true }, // npm run dev одразу відкриває сайт
    preview: { open: true },
    build: {
      sourcemap: true,
      // icons.svg має лишатися файлом: вбудований data: ламає <use href="…#icon">
      assetsInlineLimit: 0,
      rollupOptions: {
        input: glob.sync('./src/*.html'),
        output: {
          manualChunks(id) {
            if (id.includes('node_modules')) {
              return 'vendor';
            }
          },
          // Хеш у назві, як у Watch-Shop: після оновлення сайту браузер не візьме
          // старий скрипт із кешу
          entryFileNames: 'assets/[name]-[hash].js',
        },
      },
      outDir: '../dist',
      emptyOutDir: true,
    },
    plugins: [
      injectHTML(),
      injectTexts(),
      FullReload(['./src/**/**.html', './src/lang/*.json']),
    ],
  };
});
