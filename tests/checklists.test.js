const { test } = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const path = require('node:path');

// Exercise the checklist component without loading the access gate or real page data.
const source = fs.readFileSync(path.join(__dirname, '../docs/assets/site.js'), 'utf8');
const component = source.slice(source.indexOf('const CHECK_KEY'), source.indexOf("document.addEventListener('DOMContentLoaded'"));
function fixture(saved) {
  let value = saved;
  const classes = new Set();
  const li = {
    attrs: {}, events: {},
    classList: {
      add: k => classes.add(k), contains: k => classes.has(k),
      toggle(k) { if (classes.has(k)) { classes.delete(k); return false; } classes.add(k); return true; }
    },
    setAttribute(k,v) { this.attrs[k] = v; },
    addEventListener(k,fn) { this.events[k] = fn; },
  };
  const progress = { setAttribute() {}, classList: { toggle() {} } };
  const list = { querySelectorAll: () => [li], parentNode: { insertBefore() {} } };
  const context = {
    currentPage: () => 'study.html',
    localStorage: { getItem: () => value },
    storageSet: (_store, _key, next) => { value = next; },
    document: { querySelectorAll: () => [list], createElement: () => progress },
  };
  vm.runInNewContext(component + '\ninitChecklists();', context);
  return { li, read: () => JSON.parse(value) };
}
test('invalid storage root recovers and persists the checked item', () => {
  for (const saved of ['"broken"', 'true', '42', '[]', '{bad']) {
    const f = fixture(saved);
    f.li.events.click();
    assert.equal(f.li.attrs['aria-checked'], 'true');
    assert.deepEqual(f.read(), { 'study.html': { '0:0': true } });
  }
});
test('invalid page state recovers without losing other pages', () => {
  for (const state of ['bad', true, 1, [], null]) {
    const f = fixture(JSON.stringify({ 'study.html': state, 'other.html': { '0:0': true } }));
    f.li.events.click();
    assert.deepEqual(f.read(), { 'study.html': { '0:0': true }, 'other.html': { '0:0': true } });
  }
});
test('only boolean true restores a checked item and toggle persists', () => {
  const malformed = fixture(JSON.stringify({ 'study.html': { '0:0': 'false' } }));
  assert.equal(malformed.li.attrs['aria-checked'], 'false');
  const valid = fixture(JSON.stringify({ 'study.html': { '0:0': true } }));
  assert.equal(valid.li.attrs['aria-checked'], 'true');
  valid.li.events.click();
  assert.deepEqual(valid.read(), { 'study.html': {} });
});
