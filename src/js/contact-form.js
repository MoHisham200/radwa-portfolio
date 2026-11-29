// The contact form: sends through Web3Forms with fetch, without leaving the page.
// Endpoint, access key and every word come from src/data/site.js.
// While there is no access key, the letter is handed to the visitor's email app instead.
import { site } from '../data/site.js';
import { h } from './dom.js';

const TIMEOUT = 15000;
const REPEAT_BLOCK = 60000;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function letterForm() {
  const f = site.callPage.form;
  const control = (tag, id, attrs) => h(tag, { id, ...attrs });
  const name = control('input', 'f-name', { name: 'name', type: 'text', autocomplete: 'name', maxlength: '80', required: true });
  const email = control('input', 'f-email', { name: 'email', type: 'email', autocomplete: 'email', inputmode: 'email', maxlength: '120', required: true });
  const message = control('textarea', 'f-message', { name: 'message', rows: '6', maxlength: '2000', required: true });
  // Honeypot: people never see it; form-filling bots tend to tick it.
  const trap = h('input', { type: 'checkbox', name: 'botcheck', class: 'trap', tabindex: '-1', autocomplete: 'off', 'aria-hidden': 'true' });

  const field = (id, title, input) => h('div', { class: 'field' },
    h('label', { for: id }, title), input, h('p', { class: 'field-error', id: `${id}-error` }));

  const rules = [
    [name, () => name.value.trim().length > 0, f.nameError],
    [email, () => EMAIL.test(email.value.trim()), f.emailError],
    [message, () => message.value.trim().length >= 10, f.messageError],
  ];
  const check = ([input, valid, errorText]) => {
    const ok = valid();
    const error = input.parentElement.querySelector('.field-error');
    error.textContent = ok ? '' : errorText;
    input.setAttribute('aria-invalid', String(!ok));
    if (ok) input.removeAttribute('aria-describedby');
    else input.setAttribute('aria-describedby', error.id);
    return ok;
  };
  rules.forEach((rule) => rule[0].addEventListener('input', () => {
    if (rule[0].getAttribute('aria-invalid') === 'true') check(rule);
  }));

  const submit = h('button', { type: 'submit', class: 'ct-btn ct-btn-solid form-send' },
    h('span', { class: 'form-spin', 'aria-hidden': 'true' }),
    h('span', { class: 'send-word' }, f.send));
  const live = h('p', { class: 'form-live', role: 'status' });
  const panel = h('div', { class: 'form-panel', hidden: true, tabindex: '-1' });

  const form = h('form', { class: 'call-form', novalidate: true },
    h('h2', { class: 'ct-kicker' }, f.title),
    h('div', { class: 'form-fields' },
      field('f-name', f.name, name),
      field('f-email', f.email, email),
      field('f-message', f.message, message),
      trap, submit,
      h('p', { class: 'meta form-note' }, f.note)),
    panel, live);

  const mailto = () => {
    const body = `${message.value.trim()}\n\n${name.value.trim()}\n${email.value.trim()}`;
    return `mailto:${site.contact.email}?subject=${encodeURIComponent(site.form.subject)}&body=${encodeURIComponent(body)}`;
  };

  function showPanel(state, title, text, actions) {
    form.dataset.state = state;
    panel.replaceChildren(
      h('p', { class: 'form-stamp' }, title),
      h('p', { class: 'form-text' }, text),
      h('div', { class: 'form-actions' }, actions));
    panel.hidden = false;
    live.textContent = `${title}. ${text}`;
    panel.focus({ preventScroll: true });
  }
  const back = (word, reset) => {
    const button = h('button', { type: 'button', class: 'ct-btn' }, word);
    button.addEventListener('click', () => {
      if (reset) form.reset();
      panel.hidden = true;
      form.dataset.state = 'idle';
      live.textContent = '';
      name.focus();
    });
    return button;
  };
  const mailButton = () => h('a', { class: 'ct-btn ct-btn-solid', href: mailto() }, f.mailButton);

  let sending = false;
  let lastSent = { key: '', at: 0 };

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (sending) return;
    const failed = rules.filter((rule) => !check(rule));
    if (failed.length) {
      live.textContent = '';
      failed[0][0].focus();
      return;
    }
    const { endpoint, accessKey, subject } = site.form;
    if (!accessKey) {
      showPanel('offline', f.offlineTitle, f.offlineText, [mailButton(), back(f.back)]);
      return;
    }
    const fingerprint = [email.value, message.value].join('|').trim().toLowerCase();
    if (fingerprint === lastSent.key && Date.now() - lastSent.at < REPEAT_BLOCK) {
      showPanel('duplicate', f.sentTitle, f.duplicateText, [back(f.another, true)]);
      return;
    }
    // A filled honeypot means a bot: answer politely and send nothing.
    if (trap.checked) {
      showPanel('sent', f.sentTitle, f.sentText, [back(f.another, true)]);
      return;
    }

    sending = true;
    form.dataset.state = 'sending';
    submit.disabled = true;
    submit.querySelector('.send-word').textContent = f.sending;
    live.textContent = f.sending;
    const abort = new AbortController();
    const timer = setTimeout(() => abort.abort(), TIMEOUT);
    const started = Date.now();
    let ok;
    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          access_key: accessKey,
          subject,
          from_name: name.value.trim(),
          name: name.value.trim(),
          email: email.value.trim(),
          message: message.value.trim(),
          botcheck: false,
        }),
        signal: abort.signal,
      });
      const result = await response.json().catch(() => null);
      // Only the service's own "success: true" counts as sent.
      ok = response.ok && result?.success === true;
    } catch {
      ok = false;
    }
    clearTimeout(timer);
    // Keep the sending state long enough to be seen.
    await new Promise((resolve) => setTimeout(resolve, Math.max(0, 900 - (Date.now() - started))));
    sending = false;
    submit.disabled = false;
    submit.querySelector('.send-word').textContent = f.send;
    if (ok) {
      lastSent = { key: fingerprint, at: Date.now() };
      showPanel('sent', f.sentTitle, f.sentText, [back(f.another, true)]);
    } else {
      showPanel('error', f.failTitle, f.failText, [mailButton(), back(f.retry)]);
    }
  });

  return form;
}
