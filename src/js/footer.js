// Footer: the logo, the pages, the contact lines that exist, Pause motion and a credits line.
import { site } from '../data/site.js';
import { h } from './dom.js';
import { contactLinks, fullName, outside } from './parts.js';
import { motionPaused, setPaused } from './scroll.js';
import { logo } from './header.js';

export function footer() {
  const toggle = h('button', { type: 'button', class: 'ft-toggle', 'aria-pressed': 'false' }, site.ui.pauseMotion);
  toggle.addEventListener('click', () => {
    setPaused(!motionPaused());
    toggle.setAttribute('aria-pressed', String(motionPaused()));
    toggle.textContent = motionPaused() ? site.ui.resumeMotion : site.ui.pauseMotion;
  });

  const links = (items, label) => h('nav', { class: 'ft-nav', 'aria-label': label },
    h('ul', {}, items.map((item) => h('li', {}, item))));

  const element = h('footer', { class: 'footer' },
    h('div', { class: 'wrap' },
      h('p', { class: 'ft-signoff' }, site.sections.signOff),
      h('div', { class: 'ft-grid' },
        h('div', { class: 'ft-brand' },
          h('a', { class: 'ft-logo', href: '#home', 'aria-label': `${fullName}, ${site.ui.homeLink}` }, logo('full', { loading: 'lazy' })),
          h('p', {}, site.client.title)),
        links(site.nav.map((item) => h('a', { href: `#${item.route}` }, item.label)), site.ui.menu),
        links(contactLinks().map((link) => h('a', { href: link.href, ...outside(link) }, link.name)), site.ui.contactLines)),
      h('div', { class: 'ft-bottom' },
        h('p', { class: 'ft-credit' }, `© ${fullName}`),
        toggle)));

  return { element };
}
