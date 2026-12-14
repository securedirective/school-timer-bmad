import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

const here = dirname(fileURLToPath(import.meta.url));
const html = readFileSync(join(here, 'index.html'), 'utf8');
const script = html.match(/<script>([\s\S]*?)<\/script>/)[1];

// The stub document returns null for #time, so the page's bootstrap does not
// start the interval timer and the test process can exit.
const ctx = vm.createContext({
  document: { getElementById: () => null },
  setInterval: () => 0,
});
vm.runInContext(
  script + '\n;this.api = { targetFor, formatRemaining, bandFor, DEFAULT_TARGET };',
  ctx,
);
const { targetFor, formatRemaining, bandFor, DEFAULT_TARGET } = ctx.api;

// Local-time "now" on a fixed day, so the default 8:30am target is 8:30 that day.
const at = (h, m, s = 0) => new Date(2026, 11, 14, h, m, s);
const defaultTarget = () => targetFor(at(7, 0), DEFAULT_TARGET.hour, DEFAULT_TARGET.minute);
const readingAt = (now) => {
  const target = targetFor(now, DEFAULT_TARGET.hour, DEFAULT_TARGET.minute);
  return formatRemaining(target.getTime() - now.getTime());
};
const bandAt = (now) => {
  const target = targetFor(now, DEFAULT_TARGET.hour, DEFAULT_TARGET.minute);
  return bandFor(target.getTime() - now.getTime());
};

test('E01-REQ-01: green from 10 minutes or more before target', () => {
  assert.equal(bandAt(at(8, 20, 0)), 'green');
  assert.equal(bandAt(at(7, 0, 0)), 'green');
});

test('E01-REQ-02: yellow under 10 minutes and 5 minutes or more before target', () => {
  assert.equal(bandAt(at(8, 20, 1)), 'yellow');
  assert.equal(bandAt(at(8, 25, 0)), 'yellow');
});

test('E01-REQ-03: red under 5 minutes before target', () => {
  assert.equal(bandAt(at(8, 25, 1)), 'red');
  assert.equal(bandAt(at(8, 29, 59)), 'red');
});

test('E01-REQ-04: countdown shows H:MM:SS before target', () => {
  assert.equal(readingAt(at(7, 27, 57)), '1:02:03');
  assert.equal(readingAt(at(8, 29, 59)), '0:00:01');
});

test('E01-REQ-05: reaching the target shows 0:00:00', () => {
  assert.equal(readingAt(at(8, 30, 0)), '0:00:00');
});

test('E01-REQ-06: page has no start, stop, pause or other controls', () => {
  assert.doesNotMatch(html, /<(button|input|select|textarea|a)[\s>]/i);
  assert.doesNotMatch(html, /https?:\/\//);
});

test('E01-REQ-07: default target is 8:30am', () => {
  assert.equal(DEFAULT_TARGET.hour, 8);
  assert.equal(DEFAULT_TARGET.minute, 30);
  assert.equal(defaultTarget().getHours(), 8);
  assert.equal(defaultTarget().getMinutes(), 30);
  assert.equal(defaultTarget().getDate(), 14);
});

test('target date rule: 1 hour past target still uses today, past that uses 23 hours from now', () => {
  assert.equal(targetFor(at(9, 30, 0), 8, 30).getDate(), 14);
  assert.equal(targetFor(at(9, 30, 1), 8, 30).getDate(), 15);
  assert.equal(readingAt(at(9, 30, 1)), '22:59:59');
});

test('E01-REQ-11: 4 minutes 12 seconds past target shows -0:04:12 and counts up', () => {
  assert.equal(readingAt(at(8, 34, 12)), '-0:04:12');
  assert.equal(readingAt(at(8, 34, 13)), '-0:04:13');
});

test('E01-REQ-12: past target uses the flashing late band', () => {
  assert.equal(bandAt(at(8, 34, 12)), 'late');
  assert.match(html, /body\.late\s*\{[^}]*animation:/);
});
