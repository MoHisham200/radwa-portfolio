// Shown for unknown links: a quiet title card on black.
import { site } from '../../data/site.js';
import { h } from '../dom.js';

export function notFound() {
  return {
    title: site.sections.notFound,
    nodes: [
      h('section', { class: 'nf' },
        h('p', { class: 'nf-kicker' }, site.broadcast.standBy),
        h('h1', { class: 'nf-title' }, site.sections.notFound),
        h('a', { class: 'nf-home', href: '#home' }, site.nav[0].label)),
    ],
  };
}
