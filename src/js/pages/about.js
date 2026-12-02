// About, told as a film: the opening titles, WORK EXPERIENCE on a drawn timeline, EDUCATION,
// CORE SKILLS, THE NUMBERS, BEHIND THE SCENES on a strip of film, then FIELD NOTES
// (her teaching report and the message she received) and two ways onward.
import { site } from '../../data/site.js';
import { about as page } from '../../data/about.js';
import { media } from '../../data/media.js';
import { photos } from '../config.js';
import { h } from '../dom.js';
import { fullName, picture } from '../parts.js';
import { aboutMotion } from '../about-motion.js';
import { storyFrame } from '../story-frame.js';
import { numbers } from '../numbers.js';
import { quotes } from '../quotes.js';
import { band } from '../ticker.js';
import { lightbox } from '../lightbox.js';
import { markWords, inkArrow } from '../ink-mark.js';
import { skillDeck } from '../skill-deck.js';

const pad = (n) => String(n).padStart(2, '0');
// Headlines arrive word by word; each word sits in a mask it rises out of.
const words = (tag, cls, text) => h(tag, { class: cls, 'data-split-words': '' }, text.split(' ').flatMap((word, i, all) => [
  h('span', { class: 'split-mask' }, h('span', { class: 'split-word' }, word)), i < all.length - 1 ? ' ' : '']));
const kicker = (text) => h('p', { class: 'ab-kicker', 'data-fade': '' }, text);
const heading = (text) => words('h2', 'ab-title', text);

function hero() {
  const still = storyFrame({ first: photos.profile, eager: true });
  const element = h('section', { class: 'ab-hero' },
    h('div', { class: 'wrap' },
      h('div', { class: 'ab-opening' },
        kicker(site.sections.profile),
        words('h1', 'ab-name', fullName),
        h('ul', { class: 'ab-roles', 'data-fade': '' }, site.ribbons.roles.map((role) => h('li', {}, role)))),
      h('div', { class: 'ab-hero-grid' },
        still.element,
        // Her own sentence, in her own words.
        h('div', { class: 'ab-hero-text' }, words('p', 'ab-intro', site.story.paragraphs[0])))));
  return { element, still };
}

function experience() {
  const line = h('i', { class: 'ab-line', 'aria-hidden': 'true' });
  const element = h('section', { class: 'ab-section ab-ruled' },
    h('div', { class: 'wrap' },
      heading(page.experienceTitle),
      h('div', { class: 'ab-timeline' },
        line,
        h('ol', {}, page.experience.map((job) =>
          h('li', { class: 'ab-job', 'data-fade': '' },
            h('p', { class: 'ab-period' }, job.period),
            h('div', { class: 'ab-job-body' },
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
        h('p', { class: 'ab-period' }, page.education.year),
        h('h3', {}, page.education.degree),
        h('p', {}, page.education.school))));

// The skills as a deck of title cards, three to a card (skill-deck.js).
function skills() {
  const deck = skillDeck({ skills: page.skills, perCard: page.skillsPerCard, label: page.skillsDeckLabel,
    hint: page.skillsHint, prev: page.skillsPrev, next: page.skillsNext });
  const element = h('section', { class: 'ab-section ab-ruled ab-skills-section' },
    h('div', { class: 'wrap sk' },
      h('div', { class: 'sk-head' }, heading(page.skillsTitle), deck.hint),
      deck.deck, deck.list, deck.controls),
    band(page.skills, { cls: 'home-ticker-thin ab-skills-band', speed: 24 }));
  return { element, mount: deck.mount, destroy: deck.destroy };
}

const figures = () => h('section', { class: 'ab-section ab-figures', 'aria-label': site.sections.numbers }, h('div', { class: 'wrap' }, numbers()));

// A contact sheet: both stills share one height, so the strip has no gaps. Each keeps its
// own shape, and the widths stay small enough for the pictures to remain sharp.
function behind() {
  const shots = [[photos.onSet, site.ui.onSetPhoto], [photos.teaching, site.ui.teamPhoto]];
  const viewer = lightbox(shots.map(([key]) => media.brand[key]), (i) => shots[i][1]);
  const frames = shots.map(([key, alt], i) => {
    const image = media.brand[key];
    const button = h('button', { type: 'button', class: 'ab-cell fx-photo', 'aria-label': alt },
      picture(image, alt, { sizes: '(max-width: 48rem) 88vw, 40rem' }));
    button.addEventListener('click', () => viewer.open(i, button));
    // The team photo comes into exposure on its own (see about-motion.js); the other one rises in.
    return h('figure', { class: 'ab-frame', style: `--r:${(image.w / image.h).toFixed(4)}`, ...(key === photos.teaching ? { 'data-exposure': '' } : { 'data-fade': '' }) },
      button, h('figcaption', {}, `${site.broadcast.scene} ${pad(i + 1)}`));
  });
  const element = h('section', { class: 'ab-section ab-dark' },
    h('div', { class: 'wrap' },
      heading(page.behindTitle),
      h('div', { class: 'ab-sheet' }, frames)),
    viewer.element);
  return { element, destroy: viewer.destroy };
}

// Her teaching report introduces the message that follows it; both are word for word.
function notes() {
  const { teaching, sections, letters } = site;
  const shown = quotes(letters.items);
  const element = h('section', { class: 'ab-section fn' },
    h('div', { class: 'wrap' },
      h('div', { class: 'fn-intro' },
        kicker(sections.letters),
        heading(teaching.title),
        h('p', { class: 'fn-lead', 'data-fade': '' }, teaching.lead),
        teaching.paragraphs.map((text, i) => h('p', { 'data-fade': '' }, i === 0 ? markWords(text, teaching.mark) : text))),
      shown.element));
  return { element, destroy: shown.destroy };
}

const closing = () =>
  h('section', { class: 'ab-section ab-dark ab-closing' },
    h('div', { class: 'wrap', 'data-fade': '' },
      h('a', { class: 'ab-btn ab-btn-solid', href: '#work' }, site.hero.viewWork),
      h('a', { class: 'ab-btn', href: '#contact' }, page.contactButton)));

// An arrow from the team photo (the dark part above) down to the words about the team: drawn
// across the edge between the two parts, taking no room of its own.
const bridge = () => h('div', { class: 'ab-bridge', 'aria-hidden': 'true' }, inkArrow({ dark: 0.54 }));

export function about() {
  const top = hero();
  const jobs = experience();
  const sheet = behind();
  const field = notes();
  const deck = skills();
  return {
    title: site.sections.profile,
    nodes: [top.element, jobs.element, education(), deck.element, figures(), sheet.element, bridge(), field.element, closing()],
    mount: (view) => { deck.mount(); return aboutMotion(view, { frame: top.still.element, counter: top.still.counter, line: jobs.line }); },
    destroy: () => { top.still.destroy(); sheet.destroy(); field.destroy(); deck.destroy(); },
  };
}
