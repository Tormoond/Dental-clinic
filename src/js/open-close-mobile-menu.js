import { texts } from './texts';

const mobileMenuRef = document.querySelector('.js-mobile-menu');
const openMenuRef = document.querySelector('.js-open-menu');
const menuLabelRef = document.querySelector('.js-menu-label');
const desktop = window.matchMedia('(min-width: 1280px)');

if (mobileMenuRef && openMenuRef) {
  // Без скрипту кнопка не працює, тому показуємо її лише тепер
  openMenuRef.classList.add('is-ready');

  const outsideRefs = document.querySelectorAll(
    'main, .footer, .js-mobile-bar'
  );

  const toggleMenu = isOpen => {
    mobileMenuRef.hidden = !isOpen;
    openMenuRef.setAttribute('aria-expanded', String(isOpen));
    if (menuLabelRef) {
      menuLabelRef.textContent = isOpen ? texts.menu.close : texts.menu.open;
    }
    document.body.classList.toggle('is-locked', isOpen);
    outsideRefs.forEach(ref => {
      ref.inert = isOpen;
    });
  };

  openMenuRef.addEventListener('click', () => toggleMenu(mobileMenuRef.hidden));

  // Будь-яке посилання закриває меню, також логотип і кнопка в шапці.
  // Фаза захоплення: блокування знімаємо до того, як сторінка почне гортатися.
  document.addEventListener(
    'click',
    event => {
      const isLink = event.target.closest('a');
      if (isLink && !mobileMenuRef.hidden) toggleMenu(false);
    },
    true
  );

  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !mobileMenuRef.hidden) {
      toggleMenu(false);
      openMenuRef.focus();
    }
  });

  desktop.addEventListener('change', () => toggleMenu(false));
}
