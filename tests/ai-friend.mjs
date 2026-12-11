// Fern (dist/ai-friend.js): off everywhere except the local helper, and harmless when the helper says no.
// Run: node --test tests/ai-friend.mjs   (no browser needed; a tiny stand-in page is used)
import test from 'node:test';
import assert from 'node:assert/strict';
import { shouldTry, start, buildFern } from '../dist/ai-friend.js';

const loc = href => new URL(href);

class Node {
  constructor(tag) { this.tag = tag; this.kids = []; this.attrs = {}; this.listeners = {}; this.hidden = false; this.parent = null; }
  append(...ns) { for (const n of ns) { if (typeof n === 'object') n.parent = this; this.kids.push(n); } }
  insertBefore(n, ref) { n.parent = this; const i = this.kids.indexOf(ref); this.kids.splice(i < 0 ? this.kids.length : i, 0, n); }
  remove() { if (this.parent) this.parent.kids = this.parent.kids.filter(k => k !== this); }
  setAttribute(k, v) { this.attrs[k] = String(v); }
  getAttribute(k) { return this.attrs[k]; }
  addEventListener(t, f) { (this.listeners[t] ||= []).push(f); }
  focus() {}
  all() { return [this, ...this.kids.flatMap(k => (k instanceof Node ? k.all() : []))]; }
  get text() { return this.all().map(n => n.textContent || '').join(' '); }
}

function fakeDoc() {
  const doc = { head: new Node('head'), body: new Node('body') };
  const actions = new Node('div'); actions.className = 'top-actions';
  const settings = new Node('button'); settings.id = 'settingsButton'; actions.append(settings);
  const place = new Node('h1'); place.id = 'placeTitle'; place.textContent = 'The   Pond';
  doc.body.append(actions, place);
  doc.createElement = tag => new Node(tag);
  doc.getElementById = id => [...doc.head.all(), ...doc.body.all()].find(n => n.id === id) || null;
  doc.querySelector = sel => doc.body.all().find(n => sel === '.' + n.className) || null;
  return { doc, actions, settings };
}

const untouchable = new Proxy({}, { get() { throw new Error('the page was touched'); } });

test('Fern is tried only on the local helper address', () => {
  assert.equal(shouldTry(loc('http://127.0.0.1:8765/')), true);
  assert.equal(shouldTry(loc('http://localhost:8765/index.html')), true);
  for (const href of ['https://moonj74-glitch.github.io/living-earth/', 'file:///C:/game/index.html',
    'http://192.168.1.4:8765/', 'https://127.0.0.1:8765/', 'http://127.0.0.1.evil.example/', 'http://example.com/']) {
    assert.equal(shouldTry(loc(href)), false, href);
  }
  assert.equal(shouldTry(undefined), false);
});

test('anywhere else: no request and the page is untouched', async () => {
  let calls = 0;
  const out = await start({ location: loc('https://moonj74-glitch.github.io/living-earth/') }, untouchable, () => { calls++; });
  assert.equal(out, null);
  assert.equal(calls, 0);
});

test('a local server that is not the helper: one quiet status check, nothing added', async () => {
  for (const reply of [{ ok: false, status: 404 }, { ok: true, json: async () => ({ ready: false }) },
    { ok: true, json: async () => { throw new Error('html'); } }, null]) {
    const seen = [];
    const out = await start({ location: loc('http://localhost:8123/index.html') }, untouchable,
      async url => { seen.push(url); if (!reply) throw new Error('refused'); return reply; });
    assert.equal(out, null);
    assert.deepEqual(seen, ['/ai-friend/status']);
  }
});

test('with the helper: a button beside Settings and a closed panel', async () => {
  const { doc, actions, settings } = fakeDoc();
  const out = await start({ location: loc('http://127.0.0.1:8765/') }, doc,
    async () => ({ ok: true, json: async () => ({ ready: true, name: 'Fern', token: 'tok' }) }));
  assert.ok(out);
  assert.equal(actions.kids.indexOf(out.button) + 1, actions.kids.indexOf(settings));
  assert.equal(out.panel.hidden, true);
  assert.match(out.panel.text, /computer helper, not a person/);
  assert.match(out.panel.text, /grown-up you trust/);
  out.button.listeners.click[0]();
  assert.equal(out.panel.hidden, false);
  out.button.listeners.click[0]();
  assert.equal(out.panel.hidden, true);
});

test('asking sends only the message, recent turns and the place, with the token; replies are plain text', async () => {
  const { doc } = fakeDoc();
  const sent = [];
  const fetchFn = async (url, opts) => {
    sent.push({ url, opts });
    return { ok: true, json: async () => ({ reply: '<img src=x onerror=alert(1)> Frogs sing!' }) };
  };
  const ui = buildFern(doc, { token: 'tok', name: 'Fern' }, fetchFn, () => 'The Pond');
  const input = doc.getElementById('fernInput');
  const form = doc.getElementById('fernForm');
  input.value = '  What   do frogs eat?  ';
  await form.listeners.submit[0]({ preventDefault() {} });
  assert.equal(sent.length, 1);
  const { url, opts } = sent[0];
  assert.equal(url, '/ai-friend/ask');
  assert.equal(opts.method, 'POST');
  assert.equal(opts.headers['X-AI-Friend-Token'], 'tok');
  assert.deepEqual(JSON.parse(opts.body), { message: 'What do frogs eat?', history: [], place: 'The Pond' });
  // The reply is shown as text, never as page markup.
  const lines = ui.panel.all().filter(n => String(n.className).startsWith('fern-line'));
  assert.equal(lines.at(-1).textContent, '<img src=x onerror=alert(1)> Frogs sing!');
  assert.equal(lines.some(n => 'innerHTML' in n), false);
  input.value = 'And toads?';
  await form.listeners.submit[0]({ preventDefault() {} });
  assert.deepEqual(JSON.parse(sent[1].opts.body).history, [
    { from: 'child', text: 'What do frogs eat?' }, { from: 'fern', text: '<img src=x onerror=alert(1)> Frogs sing!' }]);
});

test('a failed ask shows a friendly line and never throws', async () => {
  const { doc } = fakeDoc();
  const ui = buildFern(doc, { token: 'tok' }, async () => { throw new Error('offline'); }, () => '');
  doc.getElementById('fernInput').value = 'hello';
  await doc.getElementById('fernForm').listeners.submit[0]({ preventDefault() {} });
  assert.match(ui.panel.text, /can't hear you right now/);
});

test('keys typed in the panel never reach the game', () => {
  const { doc } = fakeDoc();
  const ui = buildFern(doc, { token: 'tok' }, async () => ({ ok: false }), () => '');
  let stopped = 0;
  for (const key of ['w', 'e', ' ']) ui.panel.listeners.keydown[0]({ key, stopPropagation() { stopped++; } });
  assert.equal(stopped, 3);
  ui.panel.hidden = false;
  ui.panel.listeners.keydown[0]({ key: 'Escape', stopPropagation() {} });
  assert.equal(ui.panel.hidden, true);
});

test('the input is limited to 300 characters', () => {
  const { doc } = fakeDoc();
  buildFern(doc, { token: 'tok' }, async () => ({ ok: false }), () => '');
  assert.equal(doc.getElementById('fernInput').maxLength, 300);
});
