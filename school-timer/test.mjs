import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

const here = dirname(fileURLToPath(import.meta.url));
const html = readFileSync(join(here, 'index.html'), 'utf8');
const script = html.match(/<script>([\s\S]*?)<\/script>/)[1];

const fakeElement = () => ({
  textContent: '',
  className: '',
  value: '',
  addEventListener() {},
  appendChild() {},
  focus() {},
});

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
// process can exit. Pass timeElement to exercise render() directly.
const loadPage = ({ storage = makeStorage(), timeElement = null, elements = {} } = {}) => {
  const ctx = vm.createContext({
    document: {
      body: fakeElement(),
      createElement: () => fakeElement(),
      getElementById: (id) => {
        if (id === 'time') return timeElement;
        return id in elements ? elements[id] : fakeElement();
      },
    },
    localStorage: storage,
    setInterval: () => 0,
  });
  vm.runInContext(
    script +
      '\n;this.api = { targetFor, formatRemaining, bandFor, render, parseTarget, loadTarget, saveTarget, loadSecondTarget, saveSecondTarget, parsePreset, applyPreset, addPreset, DEFAULT_TARGET };',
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

test('E01-REQ-06: controls are time inputs, the preset text box and selector, and buttons with no start/pause/stop/reset', () => {
  const buttons = html.match(/<button[^>]*>[^<]*<\/button>/gi) ?? [];
  assert.equal(buttons.length, 3);
  for (const b of buttons) assert.doesNotMatch(b, /\b(start|pause|stop|reset)\b/i);
  for (const input of html.match(/<input[^>]*>/gi)) assert.match(input, /type="time"|id="preset-text"/);
  assert.equal((html.match(/<select[\s>]/gi) ?? []).length, 1);
  assert.match(html, /<select id="preset-select"/);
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

test('E02-REQ-04: each panel takes its band from its own target', () => {
  const top = fakeElement();
  const topTime = fakeElement();
  const bottom = fakeElement();
  const bottomTime = fakeElement();
  const page = loadPage({
    storage: makeStorage({ 'schoolTimer.target': '08:30', 'schoolTimer.target2': '09:00' }),
    timeElement: topTime,
    elements: { top, bottom, 'time-2': bottomTime },
  });
  // 8:25 is 5 minutes before the top target (yellow) and 35 minutes before the bottom one (green).
  page.render(at(8, 25, 0));
  assert.equal(top.className, 'panel yellow');
  assert.equal(topTime.textContent, '0:05:00');
  assert.equal(bottom.className, 'panel green');
  assert.equal(bottomTime.textContent, '0:35:00');
});

test('E02-REQ-06: the second target is restored from storage and stays unset when absent', () => {
  const storage = makeStorage({ 'schoolTimer.target2': '09:45' });
  assert.equal(hm(loadPage({ storage }).loadSecondTarget()), '9:45');
  assert.equal(loadPage({ storage: makeStorage() }).loadSecondTarget(), null);
  assert.equal(loadPage({ storage: makeStorage({}, { throws: true }) }).loadSecondTarget(), null);
});

test('E02-REQ-07: removing the second target clears its storage key', () => {
  const storage = makeStorage({ 'schoolTimer.target2': '09:45' });
  loadPage({ storage }).saveSecondTarget(null);
  assert.equal('schoolTimer.target2' in storage.data, false);
  assert.doesNotThrow(() => loadPage({ storage: makeStorage({}, { throws: true }) }).saveSecondTarget(null));
});

test('E02-REQ-09: an unnamed single timer gets default thresholds', () => {
  const { parsePreset } = loadPage();
  const preset = parsePreset('8:30');
  assert.equal(preset.name, null);
  assert.equal(JSON.stringify(preset.timers), '[{"hour":8,"minute":30,"yellow":10,"red":5}]');
});

test('E02-REQ-09 and E02-REQ-11: a named two-timer preset fills an omitted red value', () => {
  const { parsePreset } = loadPage();
  const preset = parsePreset('Bedtime / 21:00,30 / 21:30,15,1');
  assert.equal(preset.name, 'Bedtime');
  assert.equal(
    JSON.stringify(preset.timers),
    '[{"hour":21,"minute":0,"yellow":30,"red":5},{"hour":21,"minute":30,"yellow":15,"red":1}]',
  );
});

test('E02-REQ-12: invalid preset text is refused with an error and no timers', () => {
  const { parsePreset } = loadPage();
  for (const bad of [
    'Bedtime / 21:60',
    'Bedtime / 21:00,30.5,1',
    'Bedtime / 21:00,3,5',
    'A / 08:00 / 09:00 / 10:00',
    '21:00,abc',
    'Bedtime',
    '   ',
  ]) {
    const result = parsePreset(bad);
    assert.ok(result.error, `expected an error for ${JSON.stringify(bad)}`);
    assert.equal(result.timers, undefined);
  }
});

test('E02-REQ-05: bandFor uses the given yellow and red minutes', () => {
  const min = 60 * 1000;
  assert.equal(bandFor(20 * min, 30, 1), 'yellow');
  assert.equal(bandFor(30 * min, 30, 1), 'green');
  assert.equal(bandFor(0.5 * min, 30, 1), 'red');
});

test('E02-REQ-13: a one-timer preset hides the second timer and keeps its stored target', () => {
  const storage = makeStorage({ 'schoolTimer.target2': '09:45', 'schoolTimer.secondShown': '1' });
  const page = loadPage({ storage });
  page.applyPreset(page.parsePreset('8:30'));
  assert.equal(storage.data['schoolTimer.secondShown'], '0');
  assert.equal(storage.data['schoolTimer.target2'], '09:45');
  assert.equal(storage.data['schoolTimer.target'], '08:30');
});

test('E02-REQ-10 and E02-REQ-06: a two-timer preset sets both timers and survives a reload', () => {
  const storage = makeStorage();
  const page = loadPage({ storage });
  page.applyPreset(page.parsePreset('Bedtime / 21:00,30,1 / 21:30,15,1'));
  assert.equal(storage.data['schoolTimer.target'], '21:00');
  assert.equal(storage.data['schoolTimer.target2'], '21:30');
  assert.equal(storage.data['schoolTimer.secondShown'], '1');
  assert.equal(
    storage.data['schoolTimer.bands'],
    '[{"yellow":30,"red":1},{"yellow":15,"red":1}]',
  );

  const top = fakeElement();
  const bottom = fakeElement();
  const reloaded = loadPage({
    storage,
    timeElement: fakeElement(),
    elements: { top, bottom, 'time-2': fakeElement() },
  });
  reloaded.render(at(20, 50, 0));
  assert.equal(top.className, 'panel yellow');
  assert.equal(bottom.className, 'panel green');
});

test('E02-REQ-09: a typed name that already exists replaces that preset; an unnamed one is added', () => {
  const storage = makeStorage();
  const page = loadPage({ storage });
  page.addPreset(page.parsePreset('Bedtime / 21:00'));
  page.addPreset(page.parsePreset('Bedtime / 22:00'));
  page.addPreset(page.parsePreset('8:30'));
  const saved = JSON.parse(storage.data['schoolTimer.presets']);
  assert.equal(saved.length, 2);
  assert.equal(saved[0].timers[0].hour, 22);
  assert.equal(saved[1].name, null);
});
