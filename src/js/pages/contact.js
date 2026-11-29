// Contact: a black opening with a light film grain, then her contact lines set like closing
// credits beside the letter form.
import { site } from '../../data/site.js';
import { h } from '../dom.js';
import { contactLinks, outside } from '../parts.js';
import { grainTile } from '../intro.js';
import { letterForm } from '../contact-form.js';
import { contactMotion } from '../contact-motion.js';

const text = site.callPage;
// The order asked for; anything without a value (such as Instagram for now) is not listed.
const order = ['email', 'whatsapp', 'phone', 'linkedin', 'instagram'];

// Headlines arrive word by word; each word sits in a mask it rises out of.
const split = (tag, cls, words) => h(tag, { class: cls, 'data-split-words': '' }, words.split(' ').flatMap((word, i, all) => [
  h('span', { class: 'split-mask' }, h('span', { class: 'split-word' }, word)), i < all.length - 1 ? ' ' : '']));

function opening() {
  const grain = h('i', { class: 'ct-grain', 'aria-hidden': 'true' });
  grain.style.backgroundImage = `url(${grainTile()})`;
  return h('header', { class: 'ct-hero' },
    grain,
    h('div', { class: 'wrap' },
      split('h1', 'ct-title', text.headline),
      h('p', { class: 'ct-intro', 'data-fade': '' }, text.intro)));
}

// Copies the address; where copying is blocked, the address is selected instead.
function copyButton(address, valueElement, status) {
  const button = h('button', { type: 'button', class: 'ct-copy' }, text.copy);
  button.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(address);
      status.textContent = text.copyDone;
    } catch {
      getSelection().selectAllChildren(valueElement);
      status.textContent = text.copyBlocked;
    }
  });
  return button;
}

function credits() {
  const status = h('p', { class: 'ct-status', role: 'status' });
  const links = contactLinks().sort((a, b) => order.indexOf(a.key) - order.indexOf(b.key));
  const items = links.map((link) => {
    // A long address may only break right after the @.
    const [user, host] = link.text.split('@');
    const value = h('span', { class: 'ct-value' }, host ? [`${user}@`, h('wbr'), host] : link.text);
    return h('li', { 'data-fade': '' },
      h('a', { class: 'ct-link', href: link.href, ...outside(link) },
        h('span', { class: 'ct-label' }, link.name),
        value,
        h('span', { class: 'ct-arrow', 'aria-hidden': 'true' }, link.external ? '↗' : '→')),
      link.key === 'email' && copyButton(link.text, value, status));
  });
  return h('div', {},
    h('h2', { class: 'sr-only' }, site.ui.contactLines),
    h('ul', { class: 'ct-credits' }, items),
    status);
}

export function contact() {
  return {
    title: site.nav.find((item) => item.route === 'contact').label,
    nodes: [
      opening(),
      h('section', { class: 'ct-body' },
        h('div', { class: 'wrap ct-grid' },
          credits(),
          h('div', { 'data-fade': '' }, letterForm()))),
    ],
    mount: (view) => contactMotion(view),
  };
}
