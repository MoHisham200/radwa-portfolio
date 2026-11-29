// Motion switch, word splitting, reveals, counters and off-screen pausing.
// No scroll listeners: IntersectionObserver and requestAnimationFrame only.
import { h } from './dom.js';
import { time } from './motion-tokens.js';

const system = window.matchMedia('(prefers-reduced-motion: reduce)');
let pausedByVisitor = false;

export const motionAllowed = () => !system.matches && !pausedByVisitor;
export const motionPaused = () => pausedByVisitor;

// Weak or data-saving devices keep the essential motion and drop the expensive extras.
const lite = (navigator.deviceMemory ?? 8) <= 4 || (navigator.hardwareConcurrency ?? 8) <= 4 || Boolean(navigator.connection?.saveData);
document.documentElement.classList.toggle('lite', lite);

function apply() {
  document.documentElement.classList.toggle('motion', motionAllowed());
  window.dispatchEvent(new CustomEvent('motionchange'));
}
export function setPaused(value) {
  pausedByVisitor = value;
  apply();
}
system.addEventListener('change', apply);
apply();

function splitWords(el) {
  const words = el.textContent.split(' ');
  el.replaceChildren(...words.flatMap((word, i) => [h('span', { class: 'word', style: `--i:${i}` }, word), i < words.length - 1 ? ' ' : '']));
}

// Counts up to the value, keeping its own format ("04", "1.5", "24").
function countUp(el) {
  const text = el.dataset.count;
  const decimals = (text.split('.')[1] ?? '').length;
  const digits = text.startsWith('0') ? text.length : 0;
  const target = Number(text);
  const start = performance.now();
  const step = (now) => {
    const t = Math.min(1, (now - start) / time.count);
    el.textContent = (target * (1 - (1 - t) ** 3)).toFixed(decimals).padStart(digits, '0');
    if (t < 1) requestAnimationFrame(step);
    else el.textContent = text;
  };
  requestAnimationFrame(step);
}

export function mountMotion(root) {
  root.querySelectorAll('[data-split]').forEach(splitWords);

  const reveal = new IntersectionObserver((entries) => entries.forEach((entry) => {
    if (!entry.isIntersecting) return;
    entry.target.classList.add('in');
    reveal.unobserve(entry.target);
  }), { rootMargin: '0px 0px -8% 0px', threshold: 0.05 });
  root.querySelectorAll('[data-reveal], [data-split]').forEach((el) => reveal.observe(el));

  const counters = new IntersectionObserver((entries) => entries.forEach((entry) => {
    if (!entry.isIntersecting) return;
    counters.unobserve(entry.target);
    if (motionAllowed()) countUp(entry.target);
  }), { threshold: 0.6 });
  root.querySelectorAll('[data-count]').forEach((el) => counters.observe(el));

  // Timecode at 25 fps, driven by animation frames while visible.
  const clock = root.querySelector('.timecode');
  let frame;
  if (clock) {
    const pad = (n) => String(Math.floor(n)).padStart(2, '0');
    const start = performance.now();
    let last = 0;
    const tick = (now) => {
      if (motionAllowed() && now - last > 80) {
        last = now;
        const s = Math.max(0, (now - start) / 1000);
        clock.textContent = `${pad(s / 3600)}:${pad((s / 60) % 60)}:${pad(s % 60)}:${pad((s % 1) * 25)}`;
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
  }

  return () => {
    cancelAnimationFrame(frame);
    reveal.disconnect();
    counters.disconnect();
  };
}
