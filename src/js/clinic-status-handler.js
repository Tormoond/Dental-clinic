import { getClinicStatus } from './clinic-time';

const statusRefs = document.querySelectorAll('.js-clinic-status');

const showStatus = () => {
  const { text } = getClinicStatus();
  statusRefs.forEach(ref => {
    ref.textContent = text;
  });
};

if (statusRefs.length) {
  showStatus();
  setInterval(showStatus, 60 * 1000);
}
