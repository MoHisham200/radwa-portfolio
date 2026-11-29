// One engine for every moving strip (film and words): an endless loop that
// - drifts at its own pace, speeds up and reverses with the page scroll,
// - eases to a stop (or a crawl) under the mouse,
// - can be dragged and flung with mouse or finger without blocking vertical page scroll,
// - sleeps while off screen and stays still when motion is off.
// The drift is a browser (Web Animations) transform, so it runs off the main thread.
// Script only changes its speed: ten times a second while cruising, every frame while the
// speed is changing. Sizes are read by a ResizeObserver, never on scroll.
import { motionAllowed } from './scroll.js';

const live = new Set();
const CRUISE_STEP = 100; // ms between checks while nothing is changing
const LOOPS = 1000; // start far into the endless animation so it can also run backwards
let frame = 0;
let timer = 0;
let lastTime = 0;
let lastScroll = 0;
let scrollSpeed = 0; // px per second, smoothed

function loop() {
  frame = 0;
  timer = 0;
  const now = performance.now();
  const dt = Math.min(0.12, Math.max(0.001, (now - lastTime) / 1000));
  lastTime = now;
  const y = window.scrollY;
  const raw = (y - lastScroll) / dt;
  lastScroll = y;
  // Jumps (page changes) are not scrolling.
  scrollSpeed += ((Math.abs(raw) > 9000 ? 0 : raw) - scrollSpeed) * (1 - Math.exp(-dt * 8));
  let changing = Math.abs(raw) > 1 && Math.abs(raw) <= 9000;
  live.forEach((ribbon) => { changing = ribbon.step(dt, scrollSpeed) || changing; });
  if (!live.size) return;
  if (changing) frame = requestAnimationFrame(loop);
  else timer = setTimeout(loop, CRUISE_STEP);
}
function wake() {
  if (frame || timer || !live.size) return;
  lastTime = performance.now();
  lastScroll = window.scrollY;
  scrollSpeed = 0;
  frame = requestAnimationFrame(loop);
}

const clamp = (v, low, high) => Math.max(low, Math.min(high, v));
const wrap = (v, size) => ((v % size) + size) % size;

// viewport: clips and receives input. track: moved. makeSet(): one full copy of the content.
export function ribbon(viewport, track, makeSet, { speed = 40, direction = 1, boost = 0.7, hover = 0, onMove, onTap } = {}) {
  let setWidth = 0;
  let width = 0;
  let offset = 0;
  let velocity = speed * direction;
  let hovering = false;
  let holdUntil = 0;
  let drag = null;
  let swallowClick = false;
  let shown = false;
  let drift = null; // the endless animation: one loop moves exactly one set
  let period = 0; // ms for one loop at the strip's own speed
  let rate = 0;

  track.replaceChildren(makeSet(0));

  // Where the strip is now, in pixels within one set (no layout is read).
  const position = () => (drift ? (wrap(drift.currentTime ?? 0, period) / period) * setWidth : 0);

  const setRate = (next) => {
    if (!drift) return;
    if (!next) {
      if (drift.playState !== 'paused') drift.pause();
    } else {
      // Running backwards must never reach the very start of the animation.
      if (next < 0 && drift.currentTime < period * 10) drift.currentTime += period * LOOPS;
      if (drift.playState === 'paused') { drift.playbackRate = next; drift.play(); }
      else if (Math.abs(next - rate) > 0.015) drift.updatePlaybackRate(next);
      else return;
    }
    rate = next;
  };

  // Places the strip at `offset` (drag and first layout).
  const paint = () => {
    if (!setWidth || !drift) return;
    const x = wrap(offset, setWidth);
    drift.currentTime = period * LOOPS + (x / setWidth) * period;
    onMove?.(x, setWidth, width);
  };

  // Enough copies to cover the viewport plus one full set, so the loop never shows a gap.
  const measure = () => {
    width = viewport.clientWidth;
    const first = track.firstElementChild;
    // offsetWidth is the layout width: unaffected by the strip's tilt or scale.
    const next = first ? first.offsetWidth : 0;
    if (!next || !width) return;
    const needed = Math.ceil(width / next) + 2;
    while (track.children.length < needed) track.append(makeSet(track.children.length));
    while (track.children.length > needed) track.lastElementChild.remove();
    if (next !== setWidth) {
      if (drift) offset = position();
      setWidth = next;
      period = (setWidth / speed) * 1000;
      drift?.cancel();
      drift = track.animate([{ transform: 'translate3d(0, 0, 0)' }, { transform: `translate3d(${-setWidth}px, 0, 0)` }], { duration: period, iterations: Infinity, easing: 'linear' });
      drift.pause();
      rate = 0;
      paint();
    } else onMove?.(position(), setWidth, width);
  };
  const sizes = new ResizeObserver(measure);
  sizes.observe(viewport);
  sizes.observe(track.firstElementChild);

  const instance = {
    step(dt, scroll) {
      if (!drift || drag) return Boolean(drag);
      const still = !motionAllowed();
      const factor = still ? 0 : hovering ? hover : performance.now() < holdUntil ? 0 : 1;
      // Scrolling down hurries the strip along; scrolling up turns it round.
      const push = clamp(scroll * boost, -520, 520) * direction;
      const target = (speed * direction + push) * factor;
      velocity += (target - velocity) * (1 - Math.exp(-dt * (Math.abs(velocity) > 260 ? 2.2 : 4.5)));
      if (still) velocity = 0;
      const moving = Math.abs(velocity) >= 0.4;
      setRate(moving ? velocity / speed : 0);
      onMove?.(position(), setWidth, width);
      return Math.abs(target - velocity) > 6;
    },
  };

  const visibility = new IntersectionObserver(([entry]) => {
    shown = entry.isIntersecting;
    viewport.classList.toggle('running', shown);
    if (shown) { live.add(instance); wake(); }
    else { live.delete(instance); setRate(0); }
  }, { rootMargin: '80px 0px' });
  visibility.observe(viewport);

  const down = (event) => {
    if (event.button > 0) return;
    drag = { id: event.pointerId, x: event.clientX, y: event.clientY, start: offset, moved: false, lastX: event.clientX, lastT: event.timeStamp, fling: 0 };
  };
  const move = (event) => {
    if (!drag || event.pointerId !== drag.id) return;
    const dx = event.clientX - drag.x;
    if (!drag.moved) {
      if (Math.abs(dx) < 7 || Math.abs(event.clientY - drag.y) > Math.abs(dx)) return;
      drag.moved = true;
      viewport.classList.add('dragging');
      // Take over from where the strip is at this moment.
      drag.start = position();
      setRate(0);
    }
    offset = drag.start - dx;
    const dt = Math.max(8, event.timeStamp - drag.lastT);
    drag.fling = drag.fling * 0.4 + (-(event.clientX - drag.lastX) / dt) * 1000 * 0.6;
    drag.lastX = event.clientX;
    drag.lastT = event.timeStamp;
    paint();
  };
  const up = (event) => {
    if (!drag || event.pointerId !== drag.id) return;
    if (drag.moved) {
      velocity = clamp(drag.fling, -2600, 2600);
      swallowClick = true;
      setTimeout(() => { swallowClick = false; }, 0);
      if (shown) wake();
    }
    drag = null;
    viewport.classList.remove('dragging');
  };
  const enter = (event) => { if (event.pointerType === 'mouse') hovering = true; };
  const leave = () => { hovering = false; };
  const click = (event) => {
    if (swallowClick) { event.preventDefault(); event.stopPropagation(); return; }
    // A tap gives touch visitors what hover gives mouse users: a short stop and a reaction.
    holdUntil = performance.now() + 1400;
    onTap?.(event);
  };

  viewport.addEventListener('pointerdown', down);
  window.addEventListener('pointermove', move, { passive: true });
  window.addEventListener('pointerup', up);
  window.addEventListener('pointercancel', up);
  viewport.addEventListener('pointerenter', enter);
  viewport.addEventListener('pointerleave', leave);
  viewport.addEventListener('click', click, true);

  return () => {
    live.delete(instance);
    drift?.cancel();
    sizes.disconnect();
    visibility.disconnect();
    window.removeEventListener('pointermove', move);
    window.removeEventListener('pointerup', up);
    window.removeEventListener('pointercancel', up);
  };
}
