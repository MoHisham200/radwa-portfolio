// The hero set: an old television showing Radwa in black and white with a burgundy touch.
// Photographs and a sentence in her own words dissolve slowly into the next pair.
import { site } from '../data/site.js';
import { media } from '../data/media.js';
import { photos } from './config.js';
import { h } from './dom.js';
import { fullName, picture } from './parts.js';
import { grainTile } from './intro.js';
import { motionAllowed } from './scroll.js';
import { time } from './motion-tokens.js';

export function heroTv() {
  // Her sentences, whole and word for word.
  const lines = [site.meet.intro, site.meet.headline, site.teaching.lead];
  const shots = photos.hero.map((key, i) => picture(media.brand[key], i ? '' : `${site.ui.portraitOf} ${fullName}`,
    { class: `htv-photo ${i ? '' : 'on'}`, loading: i ? 'lazy' : 'eager', sizes: '(max-width: 56rem) 70vw, 22rem' }));
  const quotes = lines.map((line, i) => h('p', { class: `htv-line ${i ? '' : 'on'}`, 'aria-hidden': i ? 'true' : null }, line));
  const grain = h('i', { class: 'htv-grain', 'aria-hidden': 'true' });
  grain.style.backgroundImage = `url(${grainTile()})`;

  // Her sentence sits outside the television, so the set stays short and the picture clear.
  const set = h('div', { class: 'htv-set' },
    h('div', { class: 'htv-bezel' },
      h('div', { class: 'htv-screen' },
        h('div', { class: 'htv-picture' }, shots),
        h('i', { class: 'htv-tint', 'aria-hidden': 'true' }),
        grain,
        h('i', { class: 'htv-lines', 'aria-hidden': 'true' }),
        h('i', { class: 'htv-glass', 'aria-hidden': 'true' }),
        ['htv-shutter htv-shutter-top', 'htv-shutter htv-shutter-bottom', 'htv-beam'].map((cls) => h('i', { class: cls, 'aria-hidden': 'true' })))),
    h('div', { class: 'htv-controls', 'aria-hidden': 'true' }, h('i', { class: 'htv-knob' }), h('i', { class: 'htv-speaker' }), h('i', { class: 'htv-knob' }), h('i', { class: 'htv-lamp' })));
  const element = h('div', { class: 'hero-tv', 'data-enter': 'rise', style: '--d:2' }, set,
    h('div', { class: 'htv-feet', 'aria-hidden': 'true' }, h('i'), h('i')),
    h('div', { class: 'htv-caption' }, quotes));

  let index = 0;
  let timer;
  let visible = false;
  let live = false; // the programme starts only when the visitor can see the page

  const running = () => live && visible && motionAllowed() && !document.hidden;
  function schedule() {
    clearTimeout(timer);
    element.classList.toggle('playing', visible && !document.hidden);
    if (running()) timer = setTimeout(advance, time.heroSlide);
  }
  function advance() {
    index = (index + 1) % shots.length;
    [shots, quotes].forEach((list) => list.forEach((el, i) => el.classList.toggle('on', i === index)));
    quotes.forEach((el, i) => el.setAttribute('aria-hidden', String(i !== index)));
    shots.forEach((el, i) => el.setAttribute('alt', i === index ? `${site.ui.portraitOf} ${fullName}` : ''));
    schedule();
  }

  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    schedule();
  }, { threshold: 0.3 });
  observer.observe(set);
  document.addEventListener('visibilitychange', schedule);
  window.addEventListener('motionchange', schedule);

  return {
    element,
    start() {
      live = true;
      schedule();
    },
    destroy() {
      clearTimeout(timer);
      observer.disconnect();
      document.removeEventListener('visibilitychange', schedule);
      window.removeEventListener('motionchange', schedule);
    },
  };
}
