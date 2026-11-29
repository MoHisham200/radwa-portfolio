// Starts the moving strips on a page (the engine is ribbon.js). A strip is any
// ".words-line" element that carries its own settings in element.words.
import { ribbon } from './ribbon.js';
import { h } from './dom.js';

export function mountStrips(root) {
  const stops = [];
  // A strip is only filled when the visitor gets near it: far-off strips cost nothing
  // while the page opens. CSS reserves their height, so nothing jumps.
  const builders = new Map();
  const near = new IntersectionObserver((entries) => entries.forEach((entry) => {
    if (!entry.isIntersecting) return;
    near.unobserve(entry.target);
    builders.get(entry.target)?.();
    builders.delete(entry.target);
  }), { rootMargin: '600px 0px' });
  stops.push(() => near.disconnect());

  root.querySelectorAll('.words-line').forEach((line) => {
    builders.set(line, () => {
      const { speed, direction, makeSet } = line.words;
      stops.push(ribbon(line.querySelector('.words-window'), line.querySelector('.words-track'), makeSet, { speed, direction, hover: 0.18 }));
    });
    near.observe(line);
  });
  return () => stops.forEach((stop) => stop());
}

// A thin band of words that runs on the same engine as every strip on the site.
export function band(items, { cls = '', direction = 1, speed = 30 } = {}) {
  const line = h('div', { class: 'words-line words-ticker' },
    h('ul', { class: 'words-still' }, items.map((text) => h('li', {}, text))),
    h('div', { class: 'words-window', 'aria-hidden': 'true' }, h('div', { class: 'words-track' })));
  line.words = {
    speed,
    direction,
    makeSet: () => h('div', { class: 'words-set' }, items.map((text) => [h('span', { class: 'ticker-item' }, text), h('i', { class: 'ticker-sep' })])),
  };
  return h('div', { class: `home-ticker ${cls}` }, line);
}
