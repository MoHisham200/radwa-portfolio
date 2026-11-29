// Two floating pills: the logo on the left; Home, Work, About and Contact on the right
// with a quiet sliding marker. On phones the links open as a plain menu that Back closes.
import { site } from '../data/site.js';
import { h } from './dom.js';
import { fullName } from './parts.js';
import { motionAllowed } from './scroll.js';
import { time, ease } from './motion-tokens.js';

// 'small' for the header, 'dark' (light ink) for the black intro and footer.
const logoFiles = { small: ['radwa-logo-small', 320, 110], full: ['radwa-logo', 640, 219], dark: ['radwa-logo-dark', 640, 219] };
export const logo = (size = 'small', attrs = {}) => {
  const [name, width, height] = logoFiles[size];
  return h('img', { src: `${import.meta.env.BASE_URL}img/logo/${name}.webp`, width, height, alt: '', ...attrs });
};

export function header() {
  const ink = h('li', { class: 'nav-ink', 'aria-hidden': 'true' });
  const list = h('ul', { class: 'nav-list', id: 'nav-list' }, ink,
    site.nav.map((item) => h('li', {},
      h('a', { href: `#${item.route}`, 'data-route': item.route }, item.label))));
  const button = h('button', { type: 'button', class: 'menu-btn', 'aria-expanded': 'false', 'aria-controls': 'nav-list' },
    h('span', { class: 'menu-icon', 'aria-hidden': 'true' }, h('i'), h('i')),
    h('span', { class: 'menu-word' }, site.ui.menu));

  const brand = h('a', { class: 'brand pill', href: '#home', 'aria-label': `${fullName}, ${site.ui.homeLink}` }, logo());

  const element = h('header', { class: 'site-header' },
    h('nav', { class: 'header-bar', 'aria-label': 'Main' }, brand, h('div', { class: 'nav-pill pill' }, list, button)));

  // ---------- Sliding marker ----------
  let current = null;
  let placed = null;
  function place(animate) {
    const link = current;
    if (!link || !link.offsetWidth) { ink.classList.remove('shown'); placed = null; return; }
    const next = { x: link.offsetLeft, w: link.offsetWidth };
    ink.style.width = `${next.w}px`;
    ink.style.transform = `translateX(${next.x}px)`;
    ink.classList.add('shown');
    if (animate && placed && motionAllowed() && (Math.abs(placed.x - next.x) > 2)) {
      ink.animate([
        { transform: `translateX(${placed.x}px) scaleX(${placed.w / next.w})` },
        { transform: `translateX(${next.x}px) scaleX(1)` },
      ], { duration: time.hover * 1.5, easing: ease.out });
    }
    placed = next;
  }
  const watcher = new ResizeObserver(() => place(false));
  watcher.observe(list);
  document.fonts.ready.then(() => place(false));

  // ---------- Menu (phones) ----------
  const isOpen = () => list.classList.contains('open');
  const show = (open) => {
    button.setAttribute('aria-expanded', String(open));
    list.classList.toggle('open', open);
  };
  const openMenu = () => {
    show(true);
    // A history entry of its own lets the Back button close the menu.
    history.pushState({ menu: true }, '');
  };
  const closeMenu = () => {
    if (!isOpen()) return;
    show(false);
    if (history.state?.menu) history.back();
  };
  window.addEventListener('popstate', () => show(false));
  button.addEventListener('click', () => (isOpen() ? closeMenu() : openMenu()));
  list.addEventListener('click', (event) => {
    const link = event.target.closest('a');
    if (!link || !isOpen()) return;
    event.preventDefault();
    if (link.getAttribute('href') === (location.hash || '#home')) { closeMenu(); return; }
    show(false);
    // Replace the menu's history entry with the chosen page.
    location.replace(link.getAttribute('href'));
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && isOpen()) { closeMenu(); button.focus(); }
  });
  document.addEventListener('click', (event) => { if (!element.contains(event.target)) closeMenu(); });
  element.addEventListener('focusout', (event) => { if (event.relatedTarget && !element.contains(event.relatedTarget)) closeMenu(); });

  let first = true;
  return {
    element,
    setCurrent(route) {
      show(false);
      current = null;
      list.querySelectorAll('a').forEach((a) => {
        if (a.dataset.route === route) { a.setAttribute('aria-current', 'page'); current = a; }
        else a.removeAttribute('aria-current');
      });
      // Measured at the next frame, when the browser lays the page out anyway: measuring
      // right now would force a layout in the middle of building the page.
      const animate = !first;
      requestAnimationFrame(() => place(animate));
      first = false;
    },
    // Called when the page takes the stage: the marker is measured again.
    enter() { place(false); },
  };
}
