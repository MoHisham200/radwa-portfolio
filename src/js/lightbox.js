// A quiet full-screen viewer for designs: arrows, keyboard, swipe, Esc and the Back button.
// The picture is always shown whole.
import { site } from '../data/site.js';
import { h } from './dom.js';
import { picture } from './parts.js';
import { motionAllowed } from './scroll.js';
import { time } from './motion-tokens.js';

const pad = (n) => String(n).padStart(2, '0');

// items: media pictures; nameOf(i) describes picture i.
export function lightbox(items, nameOf) {
  const button = (cls, label, sign) => h('button', { type: 'button', class: `lb-btn ${cls}`, 'aria-label': label }, sign);
  const close = button('lb-close', site.social.close, '×');
  const previous = button('lb-prev', site.social.previous, '←');
  const next = button('lb-next', site.social.next, '→');
  const stage = h('div', { class: 'lb-stage' });
  const count = h('p', { class: 'lb-count', 'aria-live': 'polite' });
  const element = h('dialog', { class: 'lb', 'aria-label': site.projectPage.viewDesign },
    h('div', { class: 'lb-top' }, count, close),
    stage,
    h('div', { class: 'lb-nav' }, previous, next));

  let index = 0;
  let opener = null;

  function show(to) {
    index = (to + items.length) % items.length;
    const image = picture(items[index], nameOf(index), { loading: 'eager', sizes: '100vw', draggable: 'false' });
    stage.replaceChildren(image);
    count.textContent = `${pad(index + 1)} / ${pad(items.length)}`;
    if (motionAllowed()) image.animate([{ opacity: 0 }, { opacity: 1 }], { duration: time.hover * 1.6, easing: 'ease-out' });
    // The neighbours are fetched ahead, so the arrows answer at once.
    [index + 1, index - 1].forEach((i) => picture(items[(i + items.length) % items.length], '', { loading: 'eager', sizes: '100vw' }));
  }

  function shut(fromHistory = false) {
    if (!element.open) return;
    element.close();
    stage.replaceChildren();
    document.documentElement.style.overflow = '';
    if (!fromHistory && history.state?.lightbox) history.back();
    if (!fromHistory) opener?.focus({ preventScroll: true });
  }

  close.addEventListener('click', () => shut());
  previous.addEventListener('click', () => show(index - 1));
  next.addEventListener('click', () => show(index + 1));
  element.addEventListener('cancel', (event) => { event.preventDefault(); shut(); });
  // A click on the dark surround closes; a click on the picture does nothing.
  element.addEventListener('click', (event) => { if (event.target === element || event.target === stage) shut(); });
  element.addEventListener('keydown', (event) => {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
    if (!step) return;
    event.preventDefault();
    show(index + step);
  });
  let startX = null;
  stage.addEventListener('pointerdown', (event) => { if (event.pointerType !== 'mouse') startX = event.clientX; });
  stage.addEventListener('pointerup', (event) => {
    if (startX === null) return;
    const dx = event.clientX - startX;
    startX = null;
    if (Math.abs(dx) > 50) show(index + (dx < 0 ? 1 : -1));
  });
  const back = () => shut(true);
  window.addEventListener('popstate', back);

  return {
    element,
    open(i, from) {
      opener = from;
      show(i);
      element.showModal();
      document.documentElement.style.overflow = 'hidden';
      history.pushState({ lightbox: true }, '');
      close.focus();
    },
    destroy() {
      shut(true);
      window.removeEventListener('popstate', back);
    },
  };
}
