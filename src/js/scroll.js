const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

const HEADER_SPACE = 80;

// Не смикаємо сторінку, якщо елемент і так увесь на екрані
export const revealElement = (element, anchor = element) => {
  const { top, bottom } = element.getBoundingClientRect();
  if (top < HEADER_SPACE || bottom > window.innerHeight) {
    scrollToElement(anchor);
  }
};

// Відступ під липку шапку заданий у CSS: scroll-padding-top
export const scrollToElement = element => {
  element.scrollIntoView({
    behavior: reducedMotion.matches ? 'auto' : 'smooth',
    block: 'start',
  });
};
