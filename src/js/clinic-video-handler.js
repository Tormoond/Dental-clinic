// Відео після головного екрана: грає лише тоді, коли його видно.
import { texts } from './texts';

const mediaRef = document.querySelector('.js-clinic-media');
const videoRef = document.querySelector('.js-clinic-video');
const buttonRef = document.querySelector('.js-clinic-video-button');

if (mediaRef && videoRef && buttonRef) {
  // Хто просив менше руху, вмикає відео сам
  let isWanted = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let isVisible = false;

  const showButton = () => {
    mediaRef.classList.toggle('is-paused', !isWanted);
    buttonRef.setAttribute(
      'aria-label',
      isWanted ? texts.video.pause : texts.video.play
    );
  };

  const update = async () => {
    if (!isWanted || !isVisible) {
      videoRef.pause();
      return;
    }
    try {
      await videoRef.play();
    } catch (error) {
      // AbortError: відео вже зникло з екрана. Інше — браузер заборонив
      // автозапуск (наприклад, економія заряду), тож лишаємо кнопку «грати».
      if (error.name === 'AbortError') return;
      isWanted = false;
      showButton();
    }
  };

  buttonRef.addEventListener('click', () => {
    isWanted = !isWanted;
    // Натиснули кнопку — отже, відео на екрані
    if (isWanted) isVisible = true;
    showButton();
    update();
  });

  showButton();
  buttonRef.hidden = false;

  new IntersectionObserver(
    ([{ isIntersecting }]) => {
      isVisible = isIntersecting;
      update();
    },
    { threshold: 0.25 }
  ).observe(videoRef);
}
