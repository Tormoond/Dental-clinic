// Нижня панель на телефоні: ховаємо її над формою та футером, де є свої кнопки.
const mobileBarRef = document.querySelector('.js-mobile-bar');
const quietRefs = document.querySelectorAll('.js-booking-area, .footer');

if (mobileBarRef && 'IntersectionObserver' in window) {
  const visible = new Set();
  const observer = new IntersectionObserver(
    entries => {
      entries.forEach(({ target, isIntersecting }) => {
        if (isIntersecting) visible.add(target);
        else visible.delete(target);
      });
      mobileBarRef.classList.toggle('is-hidden', visible.size > 0);
    },
    { rootMargin: '0px 0px -30% 0px' }
  );
  quietRefs.forEach(ref => observer.observe(ref));
}
