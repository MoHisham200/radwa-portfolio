// CORE SKILLS as a stack of title cards (About). The top card can be dragged sideways and
// thrown; it then goes to the back and the deck loops. Previous / Next and the arrow keys do
// the same. Screen readers get the whole list at once; the cards themselves are decoration.
import { gsap, ScrollTrigger } from './smooth.js';
import { Draggable } from 'gsap/Draggable';
import { InertiaPlugin } from 'gsap/InertiaPlugin';
import { motionAllowed } from './scroll.js';
import { time } from './motion-tokens.js';
import { h } from './dom.js';

gsap.registerPlugin(Draggable, InertiaPlugin);

const pad = (n) => String(n).padStart(2, '0');
const s = (ms) => ms / 1000;
const tones = ['burgundy', 'green', 'black', 'light'];
// Where each place in the stack sits: the top card, then two peeking behind it; the rest wait unseen.
const slots = [
  { x: 0, y: 0, rotation: 0, opacity: 1 },
  { x: 12, y: -12, rotation: 3.2, opacity: 1 },
  { x: -10, y: -22, rotation: -2.6, opacity: 1 },
];
const slot = (p) => (p < slots.length ? slots[p] : { ...slots[slots.length - 1], opacity: 0 });
const FAST = 700; // px per second: a flick this quick throws the card whatever the distance

export function skillDeck({ skills, perCard, label, hint, prev, next }) {
  const groups = [];
  for (let i = 0; i < skills.length; i += perCard) groups.push(skills.slice(i, i + perCard));
  const total = groups.length;

  const cards = groups.map((group, c) => {
    const tone = tones[c % tones.length];
    return h('div', { class: `sk-card sk-${tone}${tone === 'light' ? '' : ' sk-dark'}` },
      h('div', { class: 'sk-face' },
        h('p', { class: 'sk-count' }, `${pad(c + 1)} / ${pad(total)}`),
        h('ol', { class: 'sk-list' }, group.map((skill, i) =>
          h('li', {}, h('span', { class: 'sk-num' }, pad(c * perCard + i + 1)), h('span', { class: 'sk-name' }, skill))))));
  });
  const stage = h('div', { class: 'sk-stage', 'aria-hidden': 'true' }, cards);
  const hintEl = h('p', { class: 'sk-hint', id: 'sk-hint', 'data-fade': '' }, hint);
  const deck = h('div', { class: 'sk-deck', tabindex: '0', role: 'group', 'aria-label': label, 'aria-describedby': 'sk-hint' }, stage);
  const counter = h('p', { class: 'sk-counter', 'aria-live': 'polite' });
  const prevBtn = h('button', { type: 'button', class: 'sk-btn sk-prev' }, prev);
  const nextBtn = h('button', { type: 'button', class: 'sk-btn sk-next' }, next);
  const controls = h('div', { class: 'sk-controls' }, prevBtn, counter, nextBtn);
  // Every skill, in order, for screen readers.
  const list = h('ol', { class: 'sr-only' }, skills.map((skill) => h('li', {}, skill)));

  let order = cards.map((_, i) => i); // order[0] is the top card
  let busy = null; // the running change; finished at once if another one is asked for
  let trigger = null;

  const top = () => cards[order[0]];
  const show = () => { counter.textContent = `${pad(order[0] + 1)} / ${pad(total)}`; };
  // zIndex is only set, never animated.
  const stack = () => order.forEach((c, p) => { gsap.set(cards[c], { zIndex: total - p }); cards[c].classList.toggle('is-top', p === 0); });
  const place = (instant, except) => order.forEach((c, p) => {
    if (cards[c] === except) return;
    if (instant) gsap.set(cards[c], slot(p));
    else gsap.to(cards[c], { ...slot(p), duration: s(time.deckSettle), ease: 'power3.out', overwrite: 'auto' });
  });
  let drags = [];
  const settle = () => { stack(); drags.forEach((d, i) => (i === order[0] ? d.enable() : d.disable())); show(); busy = null; };
  const finish = () => { if (busy) busy.progress(1); };

  // Reduced motion: nothing is thrown; the cards change under a soft fade.
  function fadeTo(change) {
    busy = gsap.timeline({ onComplete: () => { busy = null; } })
      .to(stage, { opacity: 0, duration: s(time.deckFade) / 2, ease: 'power1.out' })
      .call(() => { change(); place(true); settle(); })
      .to(stage, { opacity: 1, duration: s(time.deckFade) / 2, ease: 'power1.in' });
  }

  // The top card leaves to one side and goes to the back of the deck.
  function forward(dir = -1, speed = 0) {
    finish();
    if (!motionAllowed()) { fadeTo(() => order.push(order.shift())); return; }
    const card = top();
    const spin = gsap.utils.clamp(10, 24, 13 + Math.abs(speed) / 180);
    order.push(order.shift());
    drags.forEach((d) => d.disable());
    place(false, card);
    show();
    const back = slot(total - 1);
    busy = gsap.timeline({ onComplete: settle })
      .to(card, { x: dir * card.offsetWidth * 1.3, y: -16, rotation: dir * spin, duration: s(time.deckThrow), ease: 'power2.out' }, 0)
      .to(card, { opacity: 0, duration: s(time.deckThrow) * 0.6, ease: 'power1.in' }, s(time.deckThrow) * 0.35)
      .call(stack)
      .set(card, { ...back, opacity: 0 })
      .to(card, { opacity: back.opacity, duration: s(time.deckFade), ease: 'power1.out' });
  }

  // The card at the back returns to the top, from the side cards leave by.
  function backward() {
    finish();
    if (!motionAllowed()) { fadeTo(() => order.unshift(order.pop())); return; }
    order.unshift(order.pop());
    const card = top();
    stack();
    drags.forEach((d) => d.disable());
    gsap.set(card, { x: -card.offsetWidth * 1.3, y: -16, rotation: -14, opacity: 0 });
    place(false, card);
    show();
    busy = gsap.timeline({ onComplete: settle })
      .to(card, { ...slots[0], opacity: 1, duration: s(time.deckThrow) * 1.2, ease: 'power3.out' }, 0);
  }

  // Made once the deck is on the page.
  const makeDrags = () => cards.map((card) => Draggable.create(card, {
    type: 'x',
    cursor: 'grab',
    activeCursor: 'grabbing',
    allowNativeTouchScrolling: true, // a vertical swipe still scrolls the page
    minimumMovement: 6,
    zIndexBoost: false,
    onPress() { finish(); InertiaPlugin.track(card, 'x'); deck.classList.add('dragging'); },
    onRelease() { deck.classList.remove('dragging'); },
    onDrag() { gsap.set(card, { rotation: this.x * 0.045 }); },
    onDragEnd() {
      const speed = InertiaPlugin.getVelocity(card, 'x') || 0;
      InertiaPlugin.untrack(card);
      if (Math.abs(this.x) > card.offsetWidth * 0.28 || Math.abs(speed) > FAST) {
        const dir = Math.sign(Math.abs(speed) > FAST ? speed : this.x) || -1;
        if (!motionAllowed()) gsap.set(card, slots[0]);
        forward(dir, speed);
      } else if (motionAllowed()) gsap.to(card, { ...slots[0], duration: s(time.deckReturn), ease: 'power3.out' });
      else gsap.set(card, slots[0]);
    },
  })[0]);

  prevBtn.addEventListener('click', backward);
  nextBtn.addEventListener('click', () => forward(-1));
  deck.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowRight') { event.preventDefault(); forward(-1); }
    if (event.key === 'ArrowLeft') { event.preventDefault(); backward(); }
  });

  place(true);
  settle();

  // When the deck comes into view, the cards are dealt into the stack one after another (once).
  // If motion is switched off before the deal, the cards simply appear.
  const still = () => { if (!motionAllowed()) { trigger?.kill(); finish(); place(true); } };
  function mount() {
    drags = makeDrags();
    settle();
    window.addEventListener('motionchange', still);
    if (!motionAllowed()) return;
    const shown = order.slice(0, slots.length);
    gsap.set(shown.map((c) => cards[c]), { opacity: 0 });
    trigger = ScrollTrigger.create({ trigger: stage, start: 'top 85%', once: true, onEnter: () => {
      if (!motionAllowed()) { place(true); return; }
      [...shown].reverse().forEach((c, i) => gsap.fromTo(cards[c], // the back card first, the top card last
        { x: -60, y: 80, rotation: -8, opacity: 0 },
        { ...slot(order.indexOf(c)), duration: s(time.deckDeal), delay: i * s(time.deckDealStagger), ease: 'power3.out' }));
    } });
  }

  const destroy = () => {
    window.removeEventListener('motionchange', still);
    trigger?.kill();
    busy?.kill();
    drags.forEach((d) => d.kill());
    cards.forEach((card) => { gsap.killTweensOf(card); InertiaPlugin.untrack(card); });
  };

  return { hint: hintEl, deck, controls, list, mount, destroy };
}
