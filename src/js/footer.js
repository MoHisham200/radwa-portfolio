// Footer as end titles: slowly rolling credits, a running timecode, a moving strip of film,
// a breathing projector beam, REWIND to the top, then the pages, contacts and credit line.
import { site } from '../data/site.js';
import { work } from '../data/work.js';
import { projects } from '../data/projects.js';
import { h } from './dom.js';
import { contactLinks, fullName, outside } from './parts.js';
import { motionAllowed, motionPaused, setPaused } from './scroll.js';
import { logo } from './header.js';
import { smooth } from './smooth.js';
import { timecode } from './fx.js';

// One pass of the credits: her name, her roles, then the work.
const roll = () => h('div', { class: 'ft-roll-set' },
  h('p', { class: 'ft-roll-name' }, fullName),
  site.ribbons.roles.map((role) => h('p', { class: 'ft-roll-role' }, role)),
  h('p', { class: 'ft-roll-head' }, work.heading),
  projects.map((p) => h('p', { class: 'ft-roll-work' }, p.name)));

export function footer() {
  const toggle = h('button', { type: 'button', class: 'ft-toggle', 'aria-pressed': 'false' }, site.ui.pauseMotion);
  toggle.addEventListener('click', () => {
    setPaused(!motionPaused());
    toggle.setAttribute('aria-pressed', String(motionPaused()));
    toggle.textContent = motionPaused() ? site.ui.resumeMotion : site.ui.pauseMotion;
  });
  const rewind = h('button', { type: 'button', class: 'ft-rewind' }, `${site.ui.rewind} ↑`);
  rewind.addEventListener('click', () => smooth.rewind());
  const clock = h('span', { class: 'ft-clock', 'aria-hidden': 'true' }, timecode(0));
  // The second pass makes the loop seamless; it is hidden from screen readers.
  const twin = roll();
  twin.setAttribute('aria-hidden', 'true');
  const credits = h('div', { class: 'ft-window' }, h('div', { class: 'ft-roll' }, roll(), twin));

  const links = (items, label) => h('nav', { class: 'ft-nav', 'aria-label': label },
    h('ul', {}, items.map((item) => h('li', {}, item))));

  const element = h('footer', { class: 'footer' },
    h('i', { class: 'ft-beam', 'aria-hidden': 'true' }),
    h('i', { class: 'ft-strip', 'aria-hidden': 'true' }),
    h('div', { class: 'wrap' },
      h('p', { class: 'ft-signoff' }, h('span', {}, site.sections.signOff), clock),
      credits,
      h('div', { class: 'ft-grid' },
        h('div', { class: 'ft-brand' },
          h('a', { class: 'ft-logo', href: '#home', 'aria-label': `${fullName}, ${site.ui.homeLink}` }, logo('dark', { loading: 'lazy' })),
          h('p', {}, site.client.title)),
        links(site.nav.map((item) => h('a', { href: `#${item.route}` }, item.label)), site.ui.menu),
        links(contactLinks().map((link) => h('a', { href: link.href, ...outside(link) }, link.name)), site.ui.contactLines)),
      h('div', { class: 'ft-rewind-row' }, rewind),
      h('div', { class: 'ft-bottom' },
        h('p', { class: 'ft-credit' }, `© ${fullName}`),
        toggle)));

  // The timecode runs and the credits roll only while the footer is on screen.
  let timer;
  let seconds = 0;
  new IntersectionObserver(([entry]) => {
    element.classList.toggle('rolling', entry.isIntersecting);
    clearInterval(timer);
    if (entry.isIntersecting) timer = setInterval(() => {
      if (!motionAllowed() || document.hidden) return;
      seconds += 1 / 12;
      clock.textContent = timecode(seconds);
    }, 1000 / 12);
  }).observe(element);

  return { element };
}
