const initialized = new WeakSet();

export function initFeaturedCarousel(carousel, wide, reduced) {
  if (initialized.has(carousel)) return;
  const track = carousel.querySelector('.featured-track');
  const windowElement = carousel.querySelector('.featured-window');
  const cards = Array.from(carousel.querySelectorAll('[data-featured-card]'));
  if (!track || !windowElement || cards.length < 3) return;
  initialized.add(carousel);
  const angle = 360 / cards.length;
  const depth = Math.round(167 / Math.tan(Math.PI / cards.length));
  track.style.setProperty('--cylinder-depth', `${depth}px`);
  cards.forEach((card, index) => card.style.setProperty('--cylinder-angle', `${angle * index}deg`));
  let turn = 0;
  let origin;
  const activate = () => {
    const enabled = wide.matches && !reduced();
    carousel.toggleAttribute('data-cylinder-ready', enabled);
    track.style.setProperty('--cylinder-turn', `${-turn * angle}deg`);
    const selected = (turn % cards.length + cards.length) % cards.length;
    cards.forEach((card, index) => card.toggleAttribute('inert', enabled && selected !== index));
    const status = carousel.querySelector('[data-carousel-status]');
    if (status) status.textContent = enabled ? `${selected + 1} / ${cards.length}` : '';
  };
  const rotate = (direction) => { turn += direction; activate(); };
  carousel.addEventListener('click', (event) => {
    const button = event.target.closest('[data-carousel-step]');
    if (button && carousel.hasAttribute('data-cylinder-ready')) rotate(Number(button.dataset.carouselStep));
  });
  carousel.addEventListener('keydown', (event) => {
    if (!carousel.hasAttribute('data-cylinder-ready') || !['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
    if (track.contains(document.activeElement)) windowElement.focus();
    event.preventDefault();
    rotate(event.key === 'ArrowRight' ? 1 : -1);
  });
  windowElement.addEventListener('pointerdown', (event) => {
    if (carousel.hasAttribute('data-cylinder-ready') && event.button === 0 && !event.target.closest('a, button')) origin = event.clientX;
  });
  windowElement.addEventListener('pointerup', (event) => {
    if (origin !== undefined && Math.abs(event.clientX - origin) > 35) rotate(event.clientX < origin ? 1 : -1);
    origin = undefined;
  });
  windowElement.addEventListener('pointercancel', () => { origin = undefined; });
  document.addEventListener('unipath-motion-change', activate);
  activate();
}
