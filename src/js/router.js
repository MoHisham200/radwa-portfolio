// Hash router with themed transitions between pages.
import './motion-tokens.js';
import { site } from '../data/site.js';
import { projects } from '../data/projects.js';
import { h } from './dom.js';
import { motionAllowed, mountMotion } from './scroll.js';
import { watchVideos } from './embeds.js';
import { footer } from './footer.js';
import { intro } from './intro.js';
import { header } from './header.js';
import { createTransition } from './transition.js';
import { preload } from './preload.js';
import { mountStrips } from './ticker.js';
import { smooth } from './smooth.js';
import { initFx, mountFx } from './fx.js';
import { home } from './pages/home.js';
import { work } from './pages/work.js';
import { results } from './pages/results.js';
import { project } from './pages/project.js';
import { about } from './pages/about.js';
import { contact } from './pages/contact.js';
import { notFound } from './pages/not-found.js';

const pages = { home, work, results, about, contact };
const description = document.querySelector('meta[name="description"]');
const defaultDescription = description?.getAttribute('content');
const nav = header();
const main = h('main', { id: 'main', tabindex: '-1' });
const foot = footer();
const transition = createTransition();
const skip = h('a', { class: 'skip', href: '#main' }, site.ui.skipToContent);
document.body.append(skip, nav.element, main, foot.element, transition.element);

// The skip link moves focus without touching the route.
skip.addEventListener('click', (event) => {
  event.preventDefault();
  main.focus();
});

let cleanups = [];

const routeName = () => decodeURIComponent(location.hash.slice(1)) || 'home';

const entryFor = (route) => projects.find((p) => p.slug === route);

function render() {
  const route = routeName();
  const entry = entryFor(route);
  const page = entry ? project(entry) : (pages[route] ?? notFound)();
  cleanups.forEach((clean) => clean());
  const view = h('div', { class: 'view' }, page.nodes);
  main.replaceChildren(view);
  smooth.toTop();
  description?.setAttribute('content', page.description ?? defaultDescription);
  document.title = route === 'home' ? page.title : `${page.title} · ${site.hero.masthead}`;
  cleanups = [mountMotion(view), mountStrips(view), watchVideos(view), page.mount?.(view), mountFx(view), page.destroy].filter(Boolean);
  const stage = view.querySelector('.hero');
  return () => stage?.classList.add('on-stage');
}

function go() {
  const route = routeName();
  // The header answers at once, before the page itself changes.
  nav.setCurrent(entryFor(route) ? 'work' : route);
  if (!motionAllowed()) {
    transition.cancel();
    render()();
    main.focus({ preventScroll: true });
    return;
  }
  preload.warm(route);
  let play = () => {};
  transition.play({
    target: main,
    swap: () => {
      play = render();
      main.focus({ preventScroll: true });
    },
    onReveal: () => play(),
  });
}

// The router sets the scroll position itself. Left to the browser, Back and Forward
// would scroll the old page while it is still on screen.
history.scrollRestoration = 'manual';
window.addEventListener('hashchange', go);

// The page is built first, underneath the intro, so nothing is left to load afterwards.
nav.setCurrent(entryFor(routeName()) ? 'work' : routeName());
const play = render();
preload.start();
smooth.start();
initFx();
// The intro plays on every load. "?intro=0" is only for testing.
const arrive = () => requestAnimationFrame(() => { play(); nav.enter(); });
if (new URLSearchParams(location.search).get('intro') === '0') arrive();
else intro({ behind: [skip, nav.element, main, foot.element], onDone: arrive });
