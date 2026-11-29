// About: a short hero, WORK EXPERIENCE as a vertical reel of credits, EDUCATION, CORE SKILLS,
// BEHIND THE SCENES on black, her teaching report and the letter, then two ways onward.
import { site } from '../../data/site.js';
import { about as page } from '../../data/about.js';
import { media } from '../../data/media.js';
import { photos } from '../config.js';
import { h } from '../dom.js';
import { fullName, picture } from '../parts.js';
import { aboutMotion } from '../about-motion.js';

// Headlines arrive word by word; each word sits in a mask it rises out of.
const split = (tag, cls, text) => h(tag, { class: cls, 'data-split-words': '' }, text.split(' ').flatMap((word, i, all) => [
  h('span', { class: 'split-mask' }, h('span', { class: 'split-word' }, word)), i < all.length - 1 ? ' ' : '']));
const kicker = (text) => h('p', { class: 'ab-kicker', 'data-fade': '' }, text);
const heading = (text) => split('h2', 'ab-title', text);

function hero() {
  const frame = h('figure', { class: 'ab-portrait' },
    h('div', { class: 'ab-portrait-picture' },
      picture(media.brand[photos.profile], `${site.ui.portraitOf} ${fullName}`, { loading: 'eager', fetchpriority: 'high', sizes: '(max-width: 56rem) 70vw, 22rem' }),
      h('i', { class: 'ab-tint', 'aria-hidden': 'true' })),
    h('figcaption', {}, `${site.broadcast.photo} · ${fullName}`));
  const element = h('section', { class: 'ab-hero' },
    h('div', { class: 'wrap ab-hero-grid' },
      frame,
      h('div', { class: 'ab-hero-text' },
        kicker(site.sections.profile),
        // Her own sentence is the page's headline.
        split('h1', 'ab-intro', site.story.paragraphs[0]))));
  return { element, frame };
}

function experience() {
  const line = h('i', { class: 'ab-line', 'aria-hidden': 'true' });
  const element = h('section', { class: 'ab-section' },
    h('div', { class: 'wrap' },
      heading(page.experienceTitle),
      h('div', { class: 'ab-timeline' },
        line,
        h('ol', {}, page.experience.map((job) =>
          h('li', { class: 'ab-job', 'data-fade': '' },
            h('p', { class: 'ab-period' }, job.period),
            h('div', {},
              h('h3', { class: 'ab-company' }, job.company),
              h('p', { class: 'ab-role' }, job.role),
              h('p', { class: 'ab-text' }, job.text))))))));
  return { element, line };
}

const education = () =>
  h('section', { class: 'ab-section ab-ruled' },
    h('div', { class: 'wrap ab-columns' },
      heading(page.educationTitle),
      h('div', { class: 'ab-degree', 'data-fade': '' },
        h('h3', {}, page.education.degree),
        h('p', {}, page.education.school),
        h('p', { class: 'ab-period' }, page.education.year))));

const skills = () =>
  h('section', { class: 'ab-section ab-ruled' },
    h('div', { class: 'wrap ab-columns' },
      heading(page.skillsTitle),
      h('ul', { class: 'ab-skills', 'data-fade': '' }, page.skills.map((skill) => h('li', {}, skill)))));

// Each still keeps its own shape and is never shown larger than its resolution allows.
const still = (key, alt, cls) =>
  h('figure', { class: `ab-still ${cls}`, 'data-fade': '' },
    picture(media.brand[key], alt, { sizes: '(max-width: 56rem) 92vw, 40rem' }));

const behind = () =>
  h('section', { class: 'ab-section ab-dark' },
    h('div', { class: 'wrap' },
      heading(page.behindTitle),
      h('div', { class: 'ab-gallery' },
        still(photos.onSet, site.ui.onSetPhoto, 'ab-still-wide'),
        still(photos.teaching, site.ui.teamPhoto, 'ab-still-tall'))));

function report() {
  const { teaching, sections } = site;
  return h('section', { class: 'ab-section' },
    h('div', { class: 'wrap ab-columns' },
      h('div', {}, kicker(sections.specialReport), heading(teaching.title)),
      h('div', { class: 'ab-prose' },
        h('p', { class: 'ab-lead', 'data-fade': '' }, teaching.lead),
        teaching.paragraphs.map((text) => h('p', { 'data-fade': '' }, text)))));
}

// The Turkish participant's message, word for word.
const letters = () =>
  h('section', { class: 'ab-section ab-ruled' },
    h('div', { class: 'wrap ab-letter' },
      h('h2', { class: 'ab-kicker', 'data-fade': '' }, site.sections.letters),
      site.letters.items.map((letter) =>
        h('figure', { 'data-fade': '' },
          h('blockquote', {}, h('p', {}, letter.text)),
          h('figcaption', {}, letter.sender)))));

const closing = () =>
  h('section', { class: 'ab-section ab-dark ab-closing' },
    h('div', { class: 'wrap', 'data-fade': '' },
      h('a', { class: 'ab-btn ab-btn-solid', href: '#work' }, site.hero.viewWork),
      h('a', { class: 'ab-btn', href: '#contact' }, page.contactButton)));

export function about() {
  const top = hero();
  const jobs = experience();
  return {
    title: site.sections.profile,
    nodes: [top.element, jobs.element, education(), skills(), behind(), report(), letters(), closing()],
    mount: (view) => aboutMotion(view, { portrait: top.frame, line: jobs.line }),
  };
}
