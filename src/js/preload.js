// Fetches what the next pages need while the browser is idle, so a page change never waits.
import { projects } from '../data/projects.js';
import { media } from '../data/media.js';
import { coverOf, picture } from './parts.js';

const done = new Set();
const keep = []; // holding references keeps the fetched media warm

const saving = () => Boolean(navigator.connection?.saveData);

function image(item) {
  if (saving() || done.has(item.src)) return;
  done.add(item.src);
  const el = picture(item, '', { loading: 'eager' });
  keep.push(el);
}

const idle = window.requestIdleCallback ?? ((run) => setTimeout(run, 300));

const afterLoad = (run) => {
  const later = () => setTimeout(() => idle(run), 4000);
  if (document.readyState === 'complete') later();
  else window.addEventListener('load', later, { once: true });
};

function start() {
  afterLoad(() => {
    Object.entries(media.brand).filter(([key]) => key !== 'teaching-team').forEach(([, item]) => image(item));
    projects.forEach((p) => image(coverOf(p.slug)));
  });
  // Hovering or focusing a project link warms up its first designs.
  const hover = (event) => {
    const slug = event.target.closest?.('a[href^="#"]')?.getAttribute('href').slice(1);
    if (slug) warm(slug);
  };
  document.addEventListener('pointerover', hover, { passive: true });
  document.addEventListener('focusin', hover);
}

// Called the moment a page change starts, so the next page's pictures load behind the cover.
function warm(route) {
  if (media.projects[route]) media.projects[route].images.slice(0, 3).forEach(image);
}

export const preload = { start, warm };
