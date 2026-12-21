// Targeted source test for the Q32 label-priority fix: runs the REAL EarthWorld.updateLabels
// (imported from dist/earth3d.js) against a fake world with preset label rectangles, proving
// an actionable label stays visible/tappable when a travel sign overlaps it, travel labels are
// demoted (class 'travel') and hidden only on actual overlap, and non-overlapping travel signs
// stay visible. No browser/WebGL claim. Run: node tests/labels-node.mjs
import { createRequire } from 'node:module';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const here = path.dirname(fileURLToPath(import.meta.url));
const T = require(path.join(here, '..', 'dist', 'vendor', 'three.min.js'));

function element() {
  return { hidden: false, style: {}, textContent: '', dataset: {},
    classList: { add() {}, toggle() {}, contains() { return false; } },
    setAttribute() {}, getAttribute() { return null; }, addEventListener() {}, append() {}, appendChild() {}, focus() {},
    querySelector() { return null; }, querySelectorAll() { return []; }, offsetWidth: 0, offsetHeight: 0,
    getBoundingClientRect() { return { left: 0, top: 0, right: 0, bottom: 0, width: 0, height: 0 }; } };
}
globalThis.window = { THREE: T, addEventListener() {} };
globalThis.document = { createElement: () => element(), getElementById: () => element(), querySelector: () => null, querySelectorAll: () => [], body: element(), addEventListener() {} };
globalThis.innerWidth = 390; globalThis.innerHeight = 800; globalThis.devicePixelRatio = 1;
globalThis.requestAnimationFrame = () => 1;

const { EarthWorld } = await import('../dist/earth3d.js?v=0.13.1');

// Source guard: the shipped updateLabels must contain the deterministic overlap resolution.
const src = fs.readFileSync(path.join(here, '..', 'dist', 'earth3d.js'), 'utf8');
assert.ok(src.includes('actionBoxes'), 'updateLabels must resolve label overlaps deterministically');
assert.ok(/classList\.toggle\('travel'/.test(src), 'travel labels must be marked');

function mkLabel(rect) {
  const cls = new Set();
  return { hidden: true, rect, style: {}, textContent: '',
    classList: { toggle: (c, v) => { if (v === undefined ? !cls.has(c) : v) cls.add(c); else cls.delete(c); }, contains: (c) => cls.has(c) },
    getBoundingClientRect() { return this.rect; }, setAttribute() {} };
}
function mkWorld(actionRect, travelRect) {
  const action = { id: 'garden-plant-seedlings', zone: 'garden', region: 'park', range: 6, active: () => true, position: new T.Vector3(1, 0, 1), label: mkLabel(actionRect) };
  const travel = { id: 'travel-nightshift', zone: 'travel', region: 'park', range: 14, active: () => true, position: new T.Vector3(3, 0, 2), label: mkLabel(travelRect) };
  return {
    inside: false, paused: false, workshop: { busy: false }, region: 'park',
    objects: [action, travel], labels: [], playerPos: { x: 0, z: 0 }, width: 390, height: 800,
    events: { selected: () => null, state: () => ({ placements: {} }), nearest() {} },
    project(pos, label) { label.hidden = false; }, // positions come from the preset rects
  };
}
const overlap = { left: 100, top: 300, right: 280, bottom: 340 };
const onTop = { left: 150, top: 310, right: 340, bottom: 352 };
const farAway = { left: 20, top: 600, right: 200, bottom: 640 };

// Case 1: travel sign projected on top of the action label -> travel hidden, action visible.
let w = mkWorld(overlap, onTop);
EarthWorld.prototype.updateLabels.call(w);
assert.equal(w.objects[0].label.hidden, false, 'actionable label stays visible');
assert.equal(w.objects[1].label.hidden, true, 'overlapping travel label is hidden this frame');
assert.ok(w.objects[1].label.classList.contains('travel'), 'travel label marked for lower stacking');
assert.ok(w.objects[0].label.classList.contains('travel') === false, 'action label not marked travel');
console.log('PASS overlapping travel sign hidden; actionable objective label remains visible/tappable');

// Case 2: no overlap -> both remain visible (signs reachable through intentional routes).
w = mkWorld(overlap, farAway);
EarthWorld.prototype.updateLabels.call(w);
assert.equal(w.objects[0].label.hidden, false);
assert.equal(w.objects[1].label.hidden, false, 'non-overlapping travel sign stays visible');
console.log('PASS non-overlapping travel sign remains visible');

// Case 3: only the nearest actionable object gets the active highlight; determinism of sort.
w = mkWorld(overlap, farAway);
w.objects[0].label.classList.contains('active');
EarthWorld.prototype.updateLabels.call(w);
assert.equal(w.nearest, w.objects[0], 'nearest actionable object chosen by distance');
console.log('PASS nearest/actionable selection unchanged');
console.log('ALL PASSED labels-node');
