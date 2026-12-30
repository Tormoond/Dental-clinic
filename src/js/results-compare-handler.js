import { texts } from './texts';

const compareRef = document.querySelector('.js-compare');
const rangeRef = document.querySelector('.js-compare-range');

if (compareRef && rangeRef) {
  const showSplit = () => {
    compareRef.style.setProperty('--split', `${rangeRef.value}%`);
    rangeRef.setAttribute(
      'aria-valuetext',
      texts.compare(rangeRef.value, 100 - rangeRef.value)
    );
  };
  rangeRef.addEventListener('input', showSplit);
  showSplit();
}
