// FIELD NOTES: messages shown one at a time as large quotes that dissolve into each other.
// With a single message there is nothing to switch, so it simply stays.
import { h } from './dom.js';
import { motionAllowed } from './scroll.js';

export function quotes(items) {
  const slides = items.map((item, i) => h('figure', { class: `fn-quote ${i ? '' : 'on'}`, 'aria-hidden': i ? 'true' : null },
    h('span', { class: 'fn-mark', 'aria-hidden': 'true' }, '“'),
    h('blockquote', {}, h('p', {}, item.text)),
    h('figcaption', {}, item.sender)));
  let index = 0;
  const show = (to) => {
    index = (to + slides.length) % slides.length;
    slides.forEach((slide, i) => {
      slide.classList.toggle('on', i === index);
      slide.setAttribute('aria-hidden', String(i !== index));
      dots[i]?.setAttribute('aria-current', String(i === index));
    });
  };
  const dots = slides.length > 1
    ? items.map((item, i) => h('button', { type: 'button', class: 'fn-dot', 'aria-label': `${item.sender} ${i + 1}`, 'aria-current': String(!i) }))
    : [];
  dots.forEach((dot, i) => dot.addEventListener('click', () => show(i)));
  const element = h('div', { class: 'fn-quotes', 'data-fade': '' }, h('div', { class: 'fn-stage' }, slides), dots.length ? h('div', { class: 'fn-dots' }, dots) : null);
  const timer = slides.length > 1 ? setInterval(() => {
    if (motionAllowed() && !document.hidden && !element.matches(':hover, :focus-within')) show(index + 1);
  }, 9000) : null;
  return { element, destroy: () => clearInterval(timer) };
}
