// Fern, the optional AI field-guide friend (0.6.2).
// Fern appears only when the game is opened from Jason's own helper program
// (tools/ai-friend) at http://127.0.0.1 or http://localhost. Opened any other way the game
// is exactly as before: this file makes no request, adds nothing to the page and saves nothing.
// The API key stays in the helper. The game sends only what the child types, the last few
// turns and the name of the place on screen. Nothing Fern says is saved.

const LOCAL_HOSTS = new Set(['127.0.0.1', 'localhost']);
const MAX_MESSAGE = 300;
const KEEP_TURNS = 6;
const WAIT_MS = 30000;

export function shouldTry(loc) {
  return !!loc && loc.protocol === 'http:' && LOCAL_HOSTS.has(loc.hostname);
}

async function readStatus(fetchFn) {
  try {
    const r = await fetchFn('/ai-friend/status', { cache: 'no-store', credentials: 'same-origin' });
    if (!r || !r.ok) return null;
    const s = await r.json();
    if (!s || s.ready !== true || typeof s.token !== 'string' || !s.token) return null;
    return s;
  } catch { return null; }
}

const STYLE = `.fern-button{font-size:19px}#fernPanel{position:absolute;right:32px;top:84px;z-index:24;width:min(380px,calc(100vw - 32px));max-height:min(560px,calc(100dvh - 120px));display:flex;flex-direction:column;background:#faf8ef;border:1px solid #fff;border-radius:22px;box-shadow:0 12px 44px #1f3f3430;padding:16px 16px 14px}#fernPanel header{display:flex;align-items:center;gap:10px}#fernPanel header strong{font:400 22px Georgia,serif;color:#234c3f}#fernPanel header small{display:block;font-size:9px;letter-spacing:1.5px;font-weight:900;color:#73917a}#fernPanel header button{margin-left:auto;width:34px;height:34px;border-radius:50%;background:transparent;border:1px solid #dae1d2}.fern-note{font-size:10px;line-height:1.45;color:#6f7f6c;background:#efe6cb;border-radius:10px;padding:8px 10px;margin:10px 0}.fern-log{flex:1;overflow:auto;display:flex;flex-direction:column;gap:8px;min-height:120px;padding:2px}.fern-line{max-width:85%;padding:9px 12px;border-radius:15px;font-size:12px;line-height:1.5;white-space:pre-wrap;overflow-wrap:anywhere}.fern-line.fern{background:#e7eddf;color:#234c3f;align-self:flex-start}.fern-line.child{background:#f8dca8;color:#5d4524;align-self:flex-end}.fern-line.wait{opacity:.6;font-style:italic}#fernForm{display:flex;gap:8px;margin-top:10px}#fernInput{flex:1;min-width:0;border:1px solid #d7dfce;border-radius:14px;padding:10px 12px;font:inherit;font-size:13px;background:#fff}#fernForm button{background:#294f3e;color:#fff;border-radius:14px;padding:0 15px;font-size:12px;font-weight:800}#fernForm button:disabled{opacity:.5}@media(max-width:700px){#fernPanel{right:12px;left:12px;width:auto;top:64px;max-height:calc(100dvh - 240px)}}`;

export function buildFern(doc, status, fetchFn, readPlace) {
  if (doc.getElementById('fernPanel')) return null;
  const name = typeof status.name === 'string' && status.name.length < 20 ? status.name : 'Fern';
  const el = (tag, props = {}, kids = []) => { const n = doc.createElement(tag); Object.assign(n, props); for (const k of kids) n.append(k); return n; };

  const style = el('style', { textContent: STYLE });
  doc.head.append(style);

  const button = el('button', { id: 'fernButton', className: 'icon-button fern-button', type: 'button', title: `Ask ${name}`, textContent: '✿' });
  button.setAttribute('aria-label', `Talk with ${name}, your field-guide friend`);
  button.setAttribute('aria-expanded', 'false');
  const actions = doc.querySelector('.top-actions');
  const settings = doc.getElementById('settingsButton');
  if (actions && settings) actions.insertBefore(button, settings); else (actions || doc.body).append(button);

  const close = el('button', { type: 'button', textContent: '×' });
  close.setAttribute('aria-label', `Close ${name}`);
  const title = el('div', {}, [el('small', { textContent: 'FIELD-GUIDE FRIEND' }), el('strong', { id: 'fernTitle', textContent: name })]);
  const note = el('p', { className: 'fern-note', textContent: `${name} is a computer helper, not a person. Keep your name, address and school private. Feeling hurt or scared? Talk to a grown-up you trust.` });
  const log = el('div', { className: 'fern-log' });
  log.setAttribute('aria-live', 'polite');
  const input = el('input', { id: 'fernInput', type: 'text', maxLength: MAX_MESSAGE, autocomplete: 'off', placeholder: 'Ask about a plant or animal…' });
  input.setAttribute('aria-label', `Your question for ${name}`);
  const send = el('button', { type: 'submit', textContent: 'Ask' });
  const form = el('form', { id: 'fernForm' }, [input, send]);
  const panel = el('section', { id: 'fernPanel', hidden: true }, [el('header', {}, [title, close]), note, log, form]);
  panel.setAttribute('role', 'dialog');
  panel.setAttribute('aria-labelledby', 'fernTitle');
  doc.body.append(panel);

  const turns = [];
  let busy = false;
  const say = (from, text, extra = '') => {
    const line = el('div', { className: `fern-line ${from}${extra ? ' ' + extra : ''}`, textContent: text });
    log.append(line); log.scrollTop = log.scrollHeight; return line;
  };
  say('fern', `Hi, explorer! I'm ${name}. Ask me about the creatures and plants you find.`);

  const open = () => { panel.hidden = false; button.setAttribute('aria-expanded', 'true'); input.focus(); };
  const shut = () => { panel.hidden = true; button.setAttribute('aria-expanded', 'false'); button.focus(); };
  button.addEventListener('click', () => (panel.hidden ? open() : shut()));
  close.addEventListener('click', shut);
  // Typing in the box must never walk the explorer or press the game's E key.
  panel.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Escape') shut(); });
  panel.addEventListener('keyup', e => e.stopPropagation());

  form.addEventListener('submit', async e => {
    e.preventDefault();
    const message = input.value.replace(/\s+/g, ' ').trim().slice(0, MAX_MESSAGE);
    if (!message || busy) return;
    busy = true; send.disabled = true; input.value = '';
    say('child', message);
    const waiting = say('fern', `${name} is thinking…`, 'wait');
    let reply = 'I can\'t hear you right now. Try again in a little while!';
    const stop = typeof AbortController === 'function' ? new AbortController() : null;
    const timer = stop ? setTimeout(() => stop.abort(), WAIT_MS) : null;
    try {
      const r = await fetchFn('/ai-friend/ask', {
        method: 'POST', cache: 'no-store', credentials: 'same-origin', signal: stop?.signal,
        headers: { 'Content-Type': 'application/json', 'X-AI-Friend-Token': status.token },
        body: JSON.stringify({ message, history: turns.slice(-KEEP_TURNS), place: String(readPlace() || '').slice(0, 80) })
      });
      if (r && r.ok) { const data = await r.json(); if (data && typeof data.reply === 'string' && data.reply.trim()) reply = data.reply.trim().slice(0, 800); }
    } catch { /* keep the friendly reply */ }
    if (timer) clearTimeout(timer);
    waiting.remove();
    say('fern', reply);
    turns.push({ from: 'child', text: message }, { from: 'fern', text: reply });
    if (turns.length > KEEP_TURNS * 2) turns.splice(0, turns.length - KEEP_TURNS * 2);
    busy = false; send.disabled = false; input.focus();
  });
  return { button, panel };
}

export async function start(win, doc, fetchFn) {
  if (!shouldTry(win && win.location)) return null;
  const status = await readStatus(fetchFn);
  if (!status) return null;
  const readPlace = () => (doc.getElementById('placeTitle')?.textContent || '').replace(/\s+/g, ' ').trim();
  return buildFern(doc, status, fetchFn, readPlace);
}

if (typeof window !== 'undefined' && typeof document !== 'undefined') {
  start(window, document, (...a) => window.fetch(...a));
}
