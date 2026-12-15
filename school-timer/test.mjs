import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

const here = dirname(fileURLToPath(import.meta.url));
const html = readFileSync(join(here, 'index.html'), 'utf8');
const script = html.match(/<script>([\s\S]*?)<\/script>/)[1];

const fakeElement = () => {
  const listeners = {};
  return {
    textContent: '',
    className: '',
    value: '',
    listeners,
    addEventListener(type, fn) {
      (listeners[type] ??= []).push(fn);
    },
    attributes: {},
    setAttribute(name, value) {
      this.attributes[name] = String(value);
    },
    appendChild() {},
    focus() {},
  };
};
const fire = (el, type) => (el.listeners[type] ?? []).forEach((fn) => fn());

// Stub localStorage. With throws=true every access throws, like a blocked store.
const makeStorage = (initial = {}, { throws = false } = {}) => {
  const data = { ...initial };
  const guard = () => {
    if (throws) throw new Error('storage blocked');
  };
  return {
    data,
    getItem: (key) => {
      guard();
      return key in data ? data[key] : null;
    },
    setItem: (key, value) => {
      guard();
      data[key] = String(value);
    },
    removeItem: (key) => {
      guard();
      delete data[key];
    },
  };
};

// The stub document returns null for #time unless timeElement is given. With
// null, the page's bootstrap does not start the interval timer and the test
// process can exit. Pass timeElement to exercise render() directly, and
// elements to supply the panel elements by id.
const loadPage = ({ storage = makeStorage(), timeElement = null, elements = {} } = {}) => {
  const ctx = vm.createContext({
    document: {
      body: fakeElement(),
      getElementById: (id) => {
        if (id === 'time') return timeElement;
        return id in elements ? elements[id] : fakeElement();
      },
      createElement: () => fakeElement(),
    },
    localStorage: storage,
    setInterval: () => 0,
  });
  vm.runInContext(
    script +
      '\n;this.api = { targetFor, formatRemaining, bandFor, render, parseTarget, parseMinutes, loadTarget, saveTarget, loadSecondTarget, saveSecondTarget, loadBands, saveBands, loadPresets, selectPreset, savePreset, deletePreset, syncControls, DEFAULT_TARGET };',
    ctx,
  );
  return ctx.api;
};

const { targetFor, formatRemaining, bandFor, DEFAULT_TARGET } = loadPage();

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

test('E01-REQ-06: no start, pause, stop, or reset controls', () => {
  const buttons = html.match(/<button[^>]*>[^<]*<\/button>/gi) ?? [];
  assert.equal(buttons.length, 3);
  for (const b of buttons) assert.doesNotMatch(b.match(/>([^<]*)<\/button>/i)[1], /start|pause|stop|reset/i);
  assert.doesNotMatch(html, /<(textarea|a)[\s>]/i);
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
  assert.match(html, /\.panel\.late\s*\{[^}]*animation:/);
});

// Compare as "HH:MM" strings: objects made inside the vm context have a
// different prototype, so strict deepEqual would fail on them.
const hm = (t) => (t ? `${t.hour}:${t.minute}` : null);

test('E01-REQ-10: parseTarget accepts HH:MM and rejects anything else', () => {
  const { parseTarget } = loadPage();
  assert.equal(hm(parseTarget('08:15')), '8:15');
  assert.equal(hm(parseTarget('00:00')), '0:0');
  assert.equal(hm(parseTarget('23:59')), '23:59');
  for (const bad of ['25:99', '24:00', '08:60', '8:15', '08:5', '', 'abc', null]) {
    assert.equal(parseTarget(bad), null, `expected null for ${JSON.stringify(bad)}`);
  }
});

test('E01-REQ-10: loadTarget returns the stored target, or 8:30 when nothing valid is stored', () => {
  const key = 'schoolTimer.target';
  assert.equal(hm(loadPage({ storage: makeStorage() }).loadTarget()), '8:30');
  assert.equal(hm(loadPage({ storage: makeStorage({ [key]: '08:15' }) }).loadTarget()), '8:15');
  assert.equal(hm(loadPage({ storage: makeStorage({ [key]: '25:99' }) }).loadTarget()), '8:30');
  assert.equal(hm(loadPage({ storage: makeStorage({}, { throws: true }) }).loadTarget()), '8:30');
});

test('E01-REQ-10: saveTarget writes zero-padded HH:MM and does not throw when storage fails', () => {
  const storage = makeStorage();
  loadPage({ storage }).saveTarget({ hour: 8, minute: 5 });
  assert.equal(storage.data['schoolTimer.target'], '08:05');
  const blocked = loadPage({ storage: makeStorage({}, { throws: true }) });
  assert.doesNotThrow(() => blocked.saveTarget({ hour: 8, minute: 5 }));
});

test('E01-REQ-09: render uses the loaded target and recomputes the reading for it', () => {
  const timeElement = fakeElement();
  const page = loadPage({
    storage: makeStorage({ 'schoolTimer.target': '08:15' }),
    timeElement,
  });
  page.render(at(7, 0));
  assert.equal(timeElement.textContent, '1:15:00');
});

const fakePanels = () => ({
  elements: { top: fakeElement(), bottom: fakeElement(), 'time-2': fakeElement() },
});

test('E02-REQ-04: each panel takes its band from its own target', () => {
  const { elements } = fakePanels();
  const topTime = fakeElement();
  const page = loadPage({
    storage: makeStorage({ 'schoolTimer.target': '08:30', 'schoolTimer.target2': '09:00' }),
    timeElement: topTime,
    elements,
  });
  // 8:25 is 5 minutes before the top target (yellow) and 35 minutes before the bottom one (green).
  page.render(at(8, 25, 0));
  assert.equal(elements.top.className, 'panel yellow');
  assert.equal(topTime.textContent, '0:05:00');
  assert.equal(elements.bottom.className, 'panel green');
  assert.equal(elements['time-2'].textContent, '0:35:00');
});

test('E02-REQ-06: the second target is restored from storage and stays unset when absent', () => {
  const storage = makeStorage({ 'schoolTimer.target2': '09:45' });
  assert.equal(hm(loadPage({ storage }).loadSecondTarget()), '9:45');
  assert.equal(loadPage({ storage: makeStorage() }).loadSecondTarget(), null);
  assert.equal(loadPage({ storage: makeStorage({}, { throws: true }) }).loadSecondTarget(), null);
});

test('E02-REQ-07: with no second target, render leaves the bottom panel alone', () => {
  const { elements } = fakePanels();
  const page = loadPage({ storage: makeStorage(), timeElement: fakeElement(), elements });
  page.render(at(8, 0, 0));
  assert.equal(elements.bottom.className, '');
});

test('E02-REQ-07: removing the second target clears its storage key', () => {
  const storage = makeStorage({ 'schoolTimer.target2': '09:45' });
  loadPage({ storage }).saveSecondTarget(null);
  assert.equal('schoolTimer.target2' in storage.data, false);
  assert.doesNotThrow(() => loadPage({ storage: makeStorage({}, { throws: true }) }).saveSecondTarget(null));
});

const MIN = 60000;
const plain = (v) => JSON.parse(JSON.stringify(v));
const twoTimerPreset = {
  name: 'Winter',
  timers: [
    { hour: 8, minute: 30, yellow: 15, red: 5 },
    { hour: 9, minute: 0 },
  ],
};
const oneTimerPreset = { name: 'Short', timers: [{ hour: 7, minute: 45, yellow: 20, red: 8 }] };
const presetStorage = (extra = {}) =>
  makeStorage({
    'schoolTimer.presets': JSON.stringify([twoTimerPreset, oneTimerPreset]),
    ...extra,
  });

test('E02-REQ-11: parseMinutes accepts whole minutes and rejects anything else', () => {
  const { parseMinutes } = loadPage();
  assert.equal(parseMinutes('10'), 10);
  assert.equal(parseMinutes(' 0 '), 0);
  assert.equal(parseMinutes('1.5'), null);
  assert.equal(parseMinutes('-3'), null);
  assert.equal(parseMinutes(''), null);
  assert.equal(parseMinutes('1000'), null);
});

test('E02-REQ-11: bands default to 10 and 5 minutes when nothing valid is stored', () => {
  const page = loadPage({ storage: makeStorage({ 'schoolTimer.bands': '{"top":{"yellow":"x"}}' }) });
  const bands = page.loadBands();
  assert.deepEqual(plain(bands.top), { yellow: 10, red: 5 });
  assert.deepEqual(plain(bands.second), { yellow: 10, red: 5 });
});

test('E02-REQ-11: bandFor uses custom thresholds in whole minutes', () => {
  assert.equal(bandFor(12 * MIN, 15, 5), 'yellow');
  assert.equal(bandFor(4 * MIN, 15, 5), 'red');
  assert.equal(bandFor(15 * MIN, 15, 5), 'green');
});

test('E02-REQ-11: yellow below red skips yellow without error, going from green to red', () => {
  const bands = [];
  for (let m = 1; m <= 20; m++) bands.push(bandFor(m * MIN, 5, 10));
  assert.equal(bands.includes('yellow'), false);
  assert.equal(bandFor(7 * MIN, 5, 10), 'green');
  assert.equal(bandFor(3 * MIN, 5, 10), 'red');
});

test('E02-REQ-06: a stored second-timer-shown flag without a second target keeps the bottom panel hidden', () => {
  const elements = { bottom: fakeElement(), 'timer-2-toggle': fakeElement() };
  loadPage({
    storage: makeStorage({ 'schoolTimer.secondShown': 'true' }),
    timeElement: fakeElement(),
    elements,
  });
  assert.equal(elements.bottom.hidden, true);
  assert.equal(elements['timer-2-toggle'].attributes['aria-pressed'], 'false');
});

test('E02-REQ-08: selecting a two-timer preset loads both timers, thresholds, and shows the second', () => {
  const storage = presetStorage();
  const page = loadPage({ storage, timeElement: fakeElement() });
  assert.equal(page.selectPreset('Winter'), true);
  assert.equal(storage.data['schoolTimer.target'], '08:30');
  assert.equal(storage.data['schoolTimer.target2'], '09:00');
  assert.equal(storage.data['schoolTimer.secondShown'], 'true');
  assert.equal(storage.data['schoolTimer.selectedPreset'], 'Winter');
  assert.deepEqual(plain(page.loadBands().top), { yellow: 15, red: 5 });
  assert.deepEqual(plain(page.loadBands().second), { yellow: 10, red: 5 });
});

test('E02-REQ-08: selecting a one-timer preset hides the second timer but keeps its stored target', () => {
  const storage = presetStorage({ 'schoolTimer.target2': '09:45', 'schoolTimer.secondShown': 'true' });
  loadPage({ storage, timeElement: fakeElement() }).selectPreset('Short');
  assert.equal(storage.data['schoolTimer.target'], '07:45');
  assert.equal(storage.data['schoolTimer.secondShown'], 'false');
  assert.equal(storage.data['schoolTimer.target2'], '09:45');
});

test('E02-REQ-08: an unknown preset name is rejected and leaves storage unchanged', () => {
  const storage = presetStorage({ 'schoolTimer.target': '08:30' });
  assert.equal(loadPage({ storage }).selectPreset('Missing'), false);
  assert.equal(storage.data['schoolTimer.target'], '08:30');
  assert.equal('schoolTimer.selectedPreset' in storage.data, false);
});

test('E02-REQ-08: malformed presets are dropped when loading', () => {
  const storage = makeStorage({
    'schoolTimer.presets': JSON.stringify([
      { name: '', timers: [{ hour: 8, minute: 0 }] },
      { name: 'Three', timers: [{ hour: 8, minute: 0 }, { hour: 9, minute: 0 }, { hour: 10, minute: 0 }] },
      { name: 'BadTime', timers: [{ hour: 25, minute: 0 }] },
      { name: 'Good', timers: [{ hour: 8, minute: 0 }] },
    ]),
  });
  assert.deepEqual(plain(loadPage({ storage }).loadPresets().map((p) => p.name)), ['Good']);
  assert.deepEqual(plain(loadPage({ storage: makeStorage({ 'schoolTimer.presets': 'nope' }) }).loadPresets()), []);
});

test('E02-REQ-08: the name box shows the selected preset and clears with an empty selection', () => {
  const nameBox = fakeElement();
  const storage = presetStorage();
  const page = loadPage({ storage, timeElement: fakeElement(), elements: { 'preset-name': nameBox } });
  page.selectPreset('Winter');
  assert.equal(nameBox.value, 'Winter');
  page.selectPreset('');
  assert.equal(nameBox.value, '');
  assert.equal(storage.data['schoolTimer.selectedPreset'], '');
});

test('E02-REQ-13: typing a name clears the preset selection and keeps the typed text', () => {
  const nameBox = fakeElement();
  const presetSelect = fakeElement();
  const storage = presetStorage({ 'schoolTimer.selectedPreset': 'Winter' });
  loadPage({ storage, timeElement: fakeElement(), elements: { 'preset-name': nameBox, 'preset-select': presetSelect } });
  assert.equal(nameBox.value, 'Winter');
  nameBox.value = 'Bedtime';
  fire(nameBox, 'input');
  assert.equal(presetSelect.value, '');
  assert.equal(storage.data['schoolTimer.selectedPreset'], '');
  assert.equal(nameBox.value, 'Bedtime');
});

test('E02-REQ-13: changing a threshold clears the preset selection and keeps the typed name', () => {
  const nameBox = fakeElement();
  const presetSelect = fakeElement();
  const yellow = fakeElement();
  const storage = presetStorage({ 'schoolTimer.selectedPreset': 'Winter' });
  loadPage({
    storage,
    timeElement: fakeElement(),
    elements: { 'preset-name': nameBox, 'preset-select': presetSelect, 'yellow-input': yellow },
  });
  nameBox.value = 'Winter';
  yellow.value = '12';
  fire(yellow, 'change');
  assert.equal(presetSelect.value, '');
  assert.equal(storage.data['schoolTimer.selectedPreset'], '');
  assert.equal(nameBox.value, 'Winter');
  assert.equal(storage.data['schoolTimer.bands'].includes('"yellow":12'), true);
});

test('E02-REQ-14: saving two timers stores both targets and thresholds, and reload restores them', () => {
  const storage = makeStorage({
    'schoolTimer.target': '07:15',
    'schoolTimer.target2': '09:00',
    'schoolTimer.secondShown': 'true',
    'schoolTimer.bands': JSON.stringify({ top: { yellow: 12, red: 4 }, second: { yellow: 8, red: 3 } }),
  });
  assert.equal(loadPage({ storage }).savePreset('Morning'), true);
  const saved = loadPage({ storage }).loadPresets().find((p) => p.name === 'Morning');
  assert.deepEqual(plain(saved.timers), [
    { hour: 7, minute: 15, bands: { yellow: 12, red: 4 } },
    { hour: 9, minute: 0, bands: { yellow: 8, red: 3 } },
  ]);
  assert.equal(storage.data['schoolTimer.selectedPreset'], 'Morning');
});

test('E02-REQ-14: while the second timer is hidden a save keeps only the top timer, and a same-name save overwrites', () => {
  const storage = presetStorage({
    'schoolTimer.target': '07:15',
    'schoolTimer.target2': '09:45',
    'schoolTimer.secondShown': 'false',
  });
  loadPage({ storage }).savePreset('Short');
  const presets = loadPage({ storage }).loadPresets();
  assert.equal(presets.filter((p) => p.name === 'Short').length, 1);
  assert.equal(presets.find((p) => p.name === 'Short').timers.length, 1);
  assert.equal(presets.find((p) => p.name === 'Short').timers[0].hour, 7);
  assert.equal(presets.find((p) => p.name === 'Winter').timers.length, 2);
});

test('E02-REQ-12: an empty or blank name saves nothing', () => {
  const storage = presetStorage();
  const before = storage.data['schoolTimer.presets'];
  assert.equal(loadPage({ storage }).savePreset(''), false);
  assert.equal(loadPage({ storage }).savePreset('   '), false);
  assert.equal(storage.data['schoolTimer.presets'], before);
});

test('E02-REQ-12: the saved name is trimmed', () => {
  const storage = presetStorage();
  assert.equal(loadPage({ storage }).savePreset('  Bedtime  '), true);
  assert.equal(loadPage({ storage }).loadPresets().some((p) => p.name === 'Bedtime'), true);
  assert.equal(storage.data['schoolTimer.selectedPreset'], 'Bedtime');
});

test('E02-REQ-16: deleting the selected preset removes it, clears the selection, and survives reload', () => {
  const storage = presetStorage({ 'schoolTimer.selectedPreset': 'Winter' });
  loadPage({ storage }).deletePreset('Winter');
  assert.deepEqual(plain(loadPage({ storage }).loadPresets().map((p) => p.name)), ['Short']);
  assert.equal(storage.data['schoolTimer.selectedPreset'], '');
});

test('E02-REQ-06: Timer #2 shows the bottom timer with the top target and reports it pressed', () => {
  const toggle = fakeElement();
  const storage = makeStorage({ 'schoolTimer.target': '07:45' });
  loadPage({ storage, timeElement: fakeElement(), elements: { 'timer-2-toggle': toggle } });
  assert.equal(toggle.attributes['aria-pressed'], 'false');
  fire(toggle, 'click');
  assert.equal(storage.data['schoolTimer.target2'], '07:45');
  assert.equal(storage.data['schoolTimer.secondShown'], 'true');
  assert.equal(toggle.attributes['aria-pressed'], 'true');
});

test('E02-REQ-06: Timer #2 hides the bottom timer, clears its target, and reports it unpressed', () => {
  const toggle = fakeElement();
  const storage = makeStorage({ 'schoolTimer.target2': '09:00', 'schoolTimer.secondShown': 'true' });
  loadPage({ storage, timeElement: fakeElement(), elements: { 'timer-2-toggle': toggle } });
  assert.equal(toggle.attributes['aria-pressed'], 'true');
  fire(toggle, 'click');
  assert.equal('schoolTimer.target2' in storage.data, false);
  assert.equal(storage.data['schoolTimer.secondShown'], 'false');
  assert.equal(toggle.attributes['aria-pressed'], 'false');
});
