// The ink circle: a loose, hand-drawn burgundy ring around one word, like the swirl in the
// RADWA logo. The ring is an absolutely placed SVG, so the words never move. It draws itself
// once when its text comes into view (an IntersectionObserver, no scroll listeners); with
// reduced motion it simply stays drawn. Reusable: markWords() builds the text, inkArrow() a matching
// arrow, inkMarks() runs them.
import { gsap } from './smooth.js';
import { motionAllowed } from './scroll.js';
import { time } from './motion-tokens.js';

const NS = 'http://www.w3.org/2000/svg';
// Two slightly different loose ovals, tilted, each ending a little past where it began.
const SHAPES = [
  'M 52 20 C 90 6, 160 10, 186 34 C 204 56, 170 88, 104 90 C 44 92, 8 70, 12 42 C 16 18, 70 6, 128 12',
  'M 150 14 C 104 2, 34 14, 16 44 C 2 70, 52 94, 112 90 C 172 86, 200 58, 184 32 C 170 10, 120 6, 74 16',
];

function ring(n) {
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('class', 'ink-ring');
  svg.setAttribute('viewBox', '0 0 200 100');
  svg.setAttribute('preserveAspectRatio', 'none');
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('focusable', 'false');
  const path = document.createElementNS(NS, 'path');
  path.setAttribute('class', 'ink-path');
  path.setAttribute('d', SHAPES[n % SHAPES.length]);
  path.setAttribute('pathLength', '1');
  svg.append(path);
  return svg;
}

// Splits a sentence into text and marked words (found whole, ignoring case, in sentence order).
// The copy itself is never changed: every character stays where it was.
export function markWords(text, words = []) {
  const lower = text.toLowerCase();
  const isLetter = (char) => char !== undefined && char.toLowerCase() !== char.toUpperCase();
  const found = [];
  words.forEach((word) => {
    for (let at = lower.indexOf(word.toLowerCase()); at !== -1; at = lower.indexOf(word.toLowerCase(), at + 1)) {
      if (!isLetter(text[at - 1]) && !isLetter(text[at + word.length])) { found.push({ at, end: at + word.length }); break; }
    }
  });
  found.sort((x, y) => x.at - y.at);
  const nodes = [];
  let from = 0;
  found.forEach(({ at, end }, n) => {
    if (at < from) return;
    if (at > from) nodes.push(text.slice(from, at));
    const mark = document.createElement('span');
    mark.className = 'ink-word';
    mark.dataset.ink = String(n);
    mark.append(text.slice(at, end), ring(n));
    nodes.push(mark);
    from = end;
  });
  if (from < text.length) nodes.push(text.slice(from));
  return nodes;
}

// A hand-drawn arrow in the same ink as the ring. It comes as a pair (a wide curve for large
// screens, a short vertical one for phones) and sits where the CSS places it, so it never moves
// text. Its stroke is burgundy where the page is light and the brighter burgundy where it is dark:
// `dark` is the share (0 to 1) of its height that lies over a dark area, counted from the top.
// The shaft draws first, then the head.
let arrows = 0;
const ARROWS = {
  wide: { box: '0 0 640 96', shaft: 'M 600 4 C 600 46, 320 34, 320 86', head: 'M 309 72 C 313 78, 317 83, 320 89 C 324 82, 328 77, 333 71' },
  tall: { box: '0 0 60 96', shaft: 'M 34 4 C 27 32, 37 58, 30 86', head: 'M 19 74 C 23 80, 27 85, 30 90 C 34 84, 38 79, 42 73' },
};

export function inkArrow({ dark = 0 } = {}) {
  const make = (kind) => {
    const { box, shaft, head } = ARROWS[kind];
    const id = `ink-arrow-${arrows++}`;
    const svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('class', `ink-arrow ink-arrow-${kind}`);
    svg.setAttribute('viewBox', box);
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('focusable', 'false');
    const gradient = document.createElementNS(NS, 'linearGradient');
    gradient.setAttribute('id', id);
    gradient.setAttribute('gradientUnits', 'userSpaceOnUse');
    gradient.setAttribute('x1', '0');
    gradient.setAttribute('x2', '0');
    gradient.setAttribute('y1', '0');
    gradient.setAttribute('y2', '96');
    [['ink-stop-dark', dark], ['ink-stop-light', dark]].forEach(([cls, at]) => {
      const stop = document.createElementNS(NS, 'stop');
      stop.setAttribute('class', cls);
      stop.setAttribute('offset', String(at));
      gradient.append(stop);
    });
    const defs = document.createElementNS(NS, 'defs');
    defs.append(gradient);
    svg.append(defs);
    [['ink-shaft', shaft], ['ink-head', head]].forEach(([cls, d]) => {
      const path = document.createElementNS(NS, 'path');
      path.setAttribute('class', `ink-path ${cls}`);
      path.setAttribute('d', d);
      path.setAttribute('pathLength', '1');
      path.style.stroke = `url(#${id})`;
      svg.append(path);
    });
    return svg;
  };
  const wrap = document.createElement('span');
  wrap.className = 'ink-arrows';
  wrap.append(make('wide'), make('tall'));
  return wrap;
}

// Draws the arrows and rings inside `root` as they enter the screen. An arrow draws first (shaft,
// then head); a ring waits until the arrow in the same root is done, then draws, later ones after it.
export function inkMarks(root, { delay = 0 } = {}) {
  const words = [...root.querySelectorAll('.ink-word')];
  const arrowList = [...root.querySelectorAll('.ink-arrow')];
  if ((!words.length && !arrowList.length) || !motionAllowed()) return () => {};
  const all = [...root.querySelectorAll('.ink-path')];
  all.forEach((path) => gsap.set(path, { strokeDashoffset: 1 }));
  const drawn = [];
  const timers = [];
  let release = () => {};
  const gate = arrowList.length ? new Promise((resolve) => { release = resolve; }) : Promise.resolve();
  const inkTime = time.inkArrow + time.inkHead;
  const observer = new IntersectionObserver((entries) => entries.forEach((entry) => {
    if (!entry.isIntersecting) return;
    observer.unobserve(entry.target);
    const target = entry.target;
    if (target.classList.contains('ink-arrow')) {
      const timeline = gsap.timeline({ delay: delay / 1000, onComplete: release });
      timeline.to(target.querySelector('.ink-shaft'), { strokeDashoffset: 0, duration: time.inkArrow / 1000, ease: 'power2.inOut' })
        .to(target.querySelector('.ink-head'), { strokeDashoffset: 0, duration: time.inkHead / 1000, ease: 'power1.out' });
      drawn.push(timeline);
      return;
    }
    // A ring never waits forever: if its arrow was scrolled past, it draws after a short moment.
    const fallback = new Promise((resolve) => timers.push(setTimeout(resolve, inkTime + 1200)));
    Promise.race([gate, fallback]).then(() => drawn.push(gsap.to(target.querySelector('.ink-path'), {
      strokeDashoffset: 0, duration: time.inkDraw / 1000, delay: delay / 1000 + Number(target.dataset.ink) * (time.inkStagger / 1000), ease: 'power2.inOut' })));
  }), { threshold: 0.6 });
  [...arrowList, ...words].forEach((item) => observer.observe(item));
  const stop = () => {
    observer.disconnect();
    timers.forEach(clearTimeout);
    drawn.forEach((tween) => tween.kill());
  };
  const settle = () => {
    if (motionAllowed()) return;
    stop();
    all.forEach((path) => gsap.set(path, { strokeDashoffset: 0 }));
  };
  window.addEventListener('motionchange', settle);
  return () => {
    stop();
    window.removeEventListener('motionchange', settle);
  };
}
