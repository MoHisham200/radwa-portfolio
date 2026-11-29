// A swipeable reel of designs, one whole picture at a time: arrows, keyboard, finger or
// mouse drag. Pressing a picture opens it in the viewer.
import { site } from '../data/site.js';
import { h } from './dom.js';
import { picture } from './parts.js';

const pad = (n) => String(n).padStart(2, '0');
const motionOn = () => document.documentElement.classList.contains('motion');

// The frame takes the most common shape among the pictures; any other shape sits whole on black.
const frameRatio = (items) => {
  const count = new Map();
  items.forEach((item) => {
    const key = (item.w / item.h).toFixed(3);
    count.set(key, (count.get(key) ?? 0) + 1);
  });
  return Number([...count].sort((a, b) => b[1] - a[1])[0][0]);
};

export function carousel(items, name, onOpen) {
  const total = items.length;
  const slides = items.map((item, i) => h('li', { class: 'car-slide', 'data-index': i },
    h('button', { type: 'button', class: 'car-open', 'aria-label': `${name} ${site.ui.design} ${i + 1}` },
      picture(item, '', { draggable: 'false', sizes: '(max-width: 40rem) 92vw, 34rem' }))));
  const track = h('ul', { class: 'car-track', tabindex: '0', 'aria-label': `${name}, ${site.social.designs}` }, slides);
  const arrow = (cls, word, sign) => h('button', { type: 'button', class: `car-arrow ${cls}`, 'aria-label': word }, sign);
  const back = arrow('car-back', site.social.previous, '←');
  const forward = arrow('car-forward', site.social.next, '→');
  const position = h('p', { class: 'car-position', 'aria-live': 'polite' });

  let index = 0;
  const show = (i) => {
    index = i;
    position.textContent = `${pad(i + 1)} / ${pad(total)}`;
    back.disabled = i === 0;
    forward.disabled = i === total - 1;
  };
  const go = (i) => {
    const to = Math.max(0, Math.min(total - 1, i));
    track.scrollTo({ left: to * track.clientWidth, behavior: motionOn() ? 'smooth' : 'instant' });
  };
  back.addEventListener('click', () => go(index - 1));
  forward.addEventListener('click', () => go(index + 1));
  track.addEventListener('keydown', (event) => {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
    if (!step) return;
    event.preventDefault();
    go(index + step);
  });
  // The slide in view is found by an observer, not by reading scroll positions.
  const seen = new IntersectionObserver((entries) => entries.forEach((entry) => {
    if (entry.isIntersecting && entry.intersectionRatio >= 0.6) show(Number(entry.target.dataset.index));
  }), { root: track, threshold: 0.6 });
  slides.forEach((slide) => seen.observe(slide));
  show(0);

  // Mouse drag (touch swipes natively). A drag never counts as a press.
  let drag = null;
  let dragged = false;
  track.addEventListener('pointerdown', (event) => {
    dragged = false;
    if (event.pointerType === 'mouse' && event.button === 0) drag = { x: event.clientX, left: track.scrollLeft, from: index };
  });
  track.addEventListener('pointermove', (event) => {
    if (!drag) return;
    const dx = event.clientX - drag.x;
    if (!dragged && Math.abs(dx) < 8) return;
    if (!dragged) track.setPointerCapture(event.pointerId);
    dragged = true;
    track.classList.add('dragging');
    track.scrollLeft = drag.left - dx;
  });
  const release = (event) => {
    if (!drag) return;
    const { x, from } = drag;
    drag = null;
    if (!dragged) return;
    const dx = event.clientX - x;
    track.classList.remove('dragging');
    go(from + (Math.abs(dx) > 60 ? (dx < 0 ? 1 : -1) : 0));
  };
  track.addEventListener('pointerup', release);
  track.addEventListener('pointercancel', release);
  slides.forEach((slide, i) => slide.firstChild.addEventListener('click', () => {
    if (!dragged) onOpen(i, slide.firstChild);
    dragged = false;
  }));

  return h('div', { class: 'carousel', style: `--ratio:${frameRatio(items)}` },
    h('div', { class: 'car-stage' }, track),
    total > 1 ? h('div', { class: 'car-bar' }, back, position, forward) : null);
}
