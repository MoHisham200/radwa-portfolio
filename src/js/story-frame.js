// A still on a strip of film: sprocket holes, grain, vignette, a slow push-in, and her three
// portraits dissolving one into the next. Each is shown whole inside the same window.
import { site } from '../data/site.js';
import { media } from '../data/media.js';
import { photos } from './config.js';
import { h } from './dom.js';
import { fullName, picture } from './parts.js';
import { motionAllowed } from './scroll.js';

export function storyFrame({ first = photos.homeStory, eager = false } = {}) {
  const name = `${site.ui.portraitOf} ${fullName}`;
  const keys = [first, ...photos.hero.filter((key) => key !== first)];
  const shots = keys.map((key, i) => picture(media.brand[key], i ? '' : name, { class: `sf-shot ${i ? '' : 'on'}`, loading: eager && !i ? 'eager' : 'lazy', sizes: '(max-width: 56rem) 80vw, 26rem' }));
  const counter = h('span', {}, `${site.homePage.frame} 0001`);
  const element = h('figure', { class: 'story-frame' },
    h('div', { class: 'story-frame-bar', 'aria-hidden': 'true' }, counter, h('span', { class: 'timecode' }, '00:00:00:00')),
    h('div', { class: 'story-frame-picture', 'data-cursor': '' }, shots, h('i', { class: 'sf-grain', 'aria-hidden': 'true' })),
    h('figcaption', { class: 'story-frame-bar' }, `${site.broadcast.photo} · ${fullName}`));

  let index = 0;
  let timer;
  const observer = new IntersectionObserver(([entry]) => {
    element.classList.toggle('rolling', entry.isIntersecting);
    clearInterval(timer);
    if (entry.isIntersecting) timer = setInterval(() => {
      if (!motionAllowed() || document.hidden) return;
      index = (index + 1) % shots.length;
      shots.forEach((shot, i) => {
        shot.classList.toggle('on', i === index);
        shot.setAttribute('alt', i === index ? name : '');
      });
    }, 5200);
  });
  observer.observe(element);

  return {
    element,
    counter,
    destroy() {
      clearInterval(timer);
      observer.disconnect();
    },
  };
}
