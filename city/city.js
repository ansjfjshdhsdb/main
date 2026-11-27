// Old shared links point to the handbook on the root URL.
const galleryLink = location.hash === '#gallery';
const hasHandbookQuery = [...new URLSearchParams(location.search).keys()].some(key => !/^(utm_|gclid$|fbclid$)/i.test(key));
if (!galleryLink && (location.hash || hasHandbookQuery)) {
  location.replace('./guide.html' + location.search + location.hash);
} else {
  const reel = document.querySelector('.reel');
  const buttons = [...reel.querySelectorAll('.filmstrip button')];
  const scenes = reel.querySelectorAll('[data-scene]');
  const captions = reel.querySelectorAll('.caption');
  let current = 0;

  function select(index) {
    current = (index + buttons.length) % buttons.length;
    buttons.forEach((button, i) => {
      const active = i === current;
      button.setAttribute('aria-pressed', String(active));
      scenes[i].classList.toggle('active', active);
      scenes[i].setAttribute('aria-hidden', String(!active));
      captions[i].hidden = !active;
    });
  }

  if (galleryLink) select(1);
  buttons.forEach((button, i) => button.addEventListener('click', () => select(i)));
  reel.addEventListener('keydown', event => {
    if (!event.target.closest('.filmstrip') || !['ArrowRight', 'ArrowLeft'].includes(event.key)) return;
    event.preventDefault();
    select(current + (event.key === 'ArrowRight' ? 1 : -1));
    buttons[current].focus();
  });

  let start = null;
  reel.addEventListener('pointerdown', event => {
    if (event.isPrimary && !event.target.closest('button,a')) start = { x: event.clientX, y: event.clientY };
  });
  reel.addEventListener('pointercancel', () => { start = null; });
  reel.addEventListener('pointerup', event => {
    if (!start) return;
    const dx = event.clientX - start.x;
    const dy = event.clientY - start.y;
    start = null;
    if (Math.abs(dx) > 42 && Math.abs(dx) > Math.abs(dy) * 1.4) select(current + (dx < 0 ? 1 : -1));
  });

  const networks = document.querySelector('.networks');
  document.addEventListener('click', event => {
    if (!networks.contains(event.target)) networks.open = false;
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && networks.open) {
      networks.open = false;
      networks.querySelector('summary').focus();
    }
  });
}
