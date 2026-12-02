// One Instagram carousel post that reads right to left (made in Arabic): slide 1 sits on the
// right and is seen first, "next" moves toward the left. A scroll-snap track: finger swipe,
// mouse drag, arrow buttons below the pictures, arrow keys, and a counter. Nothing is cropped.
import { site } from '../data/site.js';
import { h } from './dom.js';
import { picture } from './parts.js';

const pad = (n) => String(n).padStart(2, '0');
const motionOn = () => document.documentElement.classList.contains('motion');

export function storyCarousel(items, name) {
  const total = items.length;
  const text = site.projectPage;
  const slides = items.map((item, i) => h('li', { class: 'sc-slide', 'data-index': i },
    h('div', { class: 'sc-frame', style: `--r:${item.w / item.h}` },
      picture(item, `${name} ${text.carouselSlide} ${i + 1}`, { draggable: 'false', sizes: '(max-width: 48rem) 80vw, 28rem' }))));
  const track = h('ul', { class: 'sc-track', tabindex: '0', dir: 'rtl', 'aria-label': `${name} ${text.carouselLabel.toLowerCase()}` }, slides);
  // The bar is right to left too: "previous" on the right, "next" on the left.
  const previous = h('button', { type: 'button', class: 'car-arrow', 'aria-label': site.social.previous }, '→');
  const next = h('button', { type: 'button', class: 'car-arrow', 'aria-label': site.social.next }, '←');
  const position = h('p', { class: 'car-position sc-position', 'aria-live': 'polite' });

  // The slides in view are found by an observer, never by reading scroll positions.
  const visible = new Set();
  const show = () => {
    const seen = [...visible].sort((a, b) => a - b);
    if (!seen.length) return;
    position.textContent = `${pad(seen[0] + 1)} / ${pad(total)}`;
    previous.disabled = seen.includes(0);
    next.disabled = seen.includes(total - 1);
  };
  const lead = () => Math.min(...visible);
  const go = (i) => {
    const slide = slides[Math.max(0, Math.min(total - 1, i))];
    // Measured only on a press: how far the slide's right edge is from the track's.
    const delta = slide.getBoundingClientRect().right - track.getBoundingClientRect().right;
    track.scrollBy({ left: delta, behavior: motionOn() ? 'smooth' : 'instant' });
  };
  previous.addEventListener('click', () => go(lead() - 1));
  next.addEventListener('click', () => go(lead() + 1));
  track.addEventListener('keydown', (event) => {
    const step = { ArrowLeft: 1, ArrowRight: -1 }[event.key];
    if (!step) return;
    event.preventDefault();
    go(lead() + step);
  });
  const watcher = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      const i = Number(entry.target.dataset.index);
      if (entry.isIntersecting && entry.intersectionRatio >= 0.6) visible.add(i);
      else visible.delete(i);
    });
    show();
  }, { root: track, threshold: [0.6] });
  slides.forEach((slide) => watcher.observe(slide));
  position.textContent = `${pad(1)} / ${pad(total)}`;
  previous.disabled = true;

  // Mouse drag (touch swipes natively). Dragging to the right brings the next slide in.
  let drag = null;
  track.addEventListener('pointerdown', (event) => {
    if (event.pointerType === 'mouse' && event.button === 0) drag = { x: event.clientX, left: track.scrollLeft, from: visible.size ? lead() : 0, moved: false };
  });
  track.addEventListener('pointermove', (event) => {
    if (!drag) return;
    const dx = event.clientX - drag.x;
    if (!drag.moved && Math.abs(dx) < 8) return;
    if (!drag.moved) track.setPointerCapture(event.pointerId);
    drag.moved = true;
    track.classList.add('dragging');
    track.scrollLeft = drag.left - dx;
  });
  const release = (event) => {
    if (!drag) return;
    const { x, from, moved } = drag;
    drag = null;
    if (!moved) return;
    track.classList.remove('dragging');
    const dx = event.clientX - x;
    go(from + (Math.abs(dx) > 60 ? (dx > 0 ? 1 : -1) : 0));
  };
  track.addEventListener('pointerup', release);
  track.addEventListener('pointercancel', release);

  const element = h('div', { class: 'story-carousel' },
    h('div', { class: 'sc-stage' }, track),
    total > 1 ? h('div', { class: 'car-bar sc-bar' }, previous, position, next) : null);
  return { element, destroy: () => watcher.disconnect() };
}
