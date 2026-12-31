import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { runInNewContext } from 'node:vm';
import { fixedHTML } from './history.mjs';
import { offlineHTML } from './offline.mjs';
import { isAllowedPreviewFile } from './preview.mjs';
import { validateDirectoryNames } from './directory-names.mjs';

const { APP_LANGS, messages, detectLanguage } = createRequire(import.meta.url)('../locales.js');
const calc = createRequire(import.meta.url)('../calc.js');
const read = file => readFileSync(file, 'utf8').replaceAll('\r\n', '\n');

test('manual update instructions require a visible update control', () => {
  const page = read('index.html');
  assert.match(page, /id="update"[^>]*hidden[^>]*>[^<]*<\/button>\s*<p data-text="browserUpdates"/);
  assert.match(read('style.css'), /#update\[hidden\]\s*\{\s*display:\s*none/);
  assert.match(page, /id="offline"[\s\S]*?<\/a>\s*<p data-text="downloadHelp"/);
  assert.doesNotMatch(read('offline.html'), /data-text="(?:updates|browserUpdates|downloadHelp)"/);
});

test('(A) IE region-locked Beta UI supports en with safe fallback and hidden #language (R127)', () => {
  assert.deepEqual(APP_LANGS, ['en']);
  assert.deepEqual(Object.keys(messages).sort(), ['en']);
  for (const [lang, t] of Object.entries(messages)) {
    assert.equal(detectLanguage([lang]), lang);
    for (const field of Object.keys(messages.en)) assert.ok(t[field]?.trim(), lang + ' ' + field);
    for (const [, field] of read('index.html').matchAll(/data-text="([^"]+)"/g)) assert.ok(t[field], lang + ' ' + field);
  }
  assert.equal(detectLanguage(['en-IE', 'ga']), 'en');
  assert.equal(detectLanguage(['zh-TW', 'en']), 'en');
  assert.equal(detectLanguage([], 'fr-FR'), 'en');
  const page = read('index.html');
  assert.match(page, /<html\b[^>]*data-region="IE"/);
  assert.doesNotMatch(page.match(/<header\b[\s\S]*?<\/header>/i)[0], /id="language"/);
  assert.match(page, /class="lang-row"\s+hidden/);
});

test('LAW_META & Budget 2025-2026 PAYE, USC, PRSI calculation accuracy and integer-cent conservation', () => {
  assert.equal(calc.LAW_META.region, 'IE');
  assert.equal(calc.LAW_META.taxYear, '2026');
  assert.equal(calc.LAW_META.effectiveFrom, '2026-01-01');
  assert.equal(calc.LAW_META.reviewDue, '2027-01-15');
  assert.ok(calc.LAW_META.authority && calc.LAW_META.officialUrl);
  assert.equal(calc.isReviewDue('2027-01-14T23:59:59Z'), false);
  assert.equal(calc.isReviewDue('2027-01-15T00:00:00Z'), true);

  // Single EUR 55,000 in 2026 (PRSI 4.35%):
  // PAYE: 20% * 44,000 = 8,800 + 40% * 11,000 = 4,400 => 13,200 - 4,000 credits = 9,200.00
  // USC 2026: 0.5% * 12,012 (60.06) + 2% * 16,688 (333.76) + 3% * 26,300 (789.00) = 1,182.82
  // PRSI 4.35%: 55,000 * 4.35% = 2,392.50
  const s55 = calc.calculateTakeHome({ taxYear: '2026', status: 'single', prsiKey: '4.35', annualGrossCents: 5_500_000 });
  assert.equal(s55.payeCents, 920_000);
  assert.equal(s55.uscCents, 118_282);
  assert.equal(s55.prsi.prsiCents, 239_250);
  assert.equal(s55.netCents + s55.payeCents + s55.uscCents + s55.prsi.prsiCents + s55.pensionCents, s55.grossCents);

  // 2025 USC band comparison (€27,382 ceiling vs €28,700 in 2026)
  const y25 = calc.calculateTakeHome({ taxYear: '2025', status: 'single', prsiKey: '4.1', annualGrossCents: 5_500_000 });
  // 2025 USC: 60.06 + 2%*(27382-12012=15370 => 307.40) + 3%*(55000-27382=27618 => 828.54) = 1,196.00
  assert.equal(y25.uscCents, 119_600);
  assert.equal(y25.prsi.prsiCents, 225_500);

  // USC exemption <= €13,000 and PRSI A0 exemption <= €352/wk (€18,304/yr)
  const low = calc.calculateTakeHome({ taxYear: '2026', status: 'single', prsiKey: '4.35', annualGrossCents: 1_300_000 });
  assert.equal(low.uscCents, 0);
  assert.equal(low.usc.exempt, true);
  assert.equal(low.prsi.prsiCents, 0);
  assert.equal(low.prsi.subclass, 'A0');
  assert.equal(low.payeCents, 0);

  // PRSI AX tapered credit (€380/wk = €19,760/yr)
  const ax = calc.calculateTakeHome({ taxYear: '2026', status: 'single', prsiKey: '4.2', annualGrossCents: 38000 * 52, prsiTaperCredit: true });
  assert.equal(ax.prsi.subclass, 'AX');
  assert.ok(ax.prsi.weeklyCreditCents > 0);
  assert.equal(ax.netCents + ax.payeCents + ax.uscCents + ax.prsi.prsiCents, ax.grossCents);

  // Pension reduces PAYE only, not USC or PRSI
  const pen = calc.calculateTakeHome({ taxYear: '2026', status: 'single', prsiKey: '4.35', annualGrossCents: 6_000_000, pensionPct: 10 });
  const noPen = calc.calculateTakeHome({ taxYear: '2026', status: 'single', prsiKey: '4.35', annualGrossCents: 6_000_000, pensionPct: 0 });
  assert.equal(pen.pensionCents, 600_000);
  assert.equal(pen.uscCents, noPen.uscCents);
  assert.equal(pen.prsi.prsiCents, noPen.prsi.prsiCents);
  assert.ok(pen.payeCents < noPen.payeCents);
  assert.equal(pen.netCents + pen.payeCents + pen.uscCents + pen.prsi.prsiCents + pen.pensionCents, pen.grossCents);

  // Higher earner 8% USC over €70,044 + Medical Card 2% cap <= €60,000
  const high = calc.calculateTakeHome({ taxYear: '2026', status: 'single', prsiKey: '4.35', annualGrossCents: 10_000_000 });
  assert.equal(high.uscMarginalPct, 8);
  const med = calc.calculateTakeHome({ taxYear: '2026', status: 'single', prsiKey: '4.35', annualGrossCents: 5_000_000, medicalCard: true });
  assert.equal(med.usc.reduced, true);
  assert.equal(med.uscMarginalPct, 2);

  // Period conservation & zero/negative boundaries
  for (const periodKey of ['annual', 'monthly', 'fortnightly', 'weekly']) {
    const p = s55.periods[periodKey];
    assert.equal(p.netCents + p.payeCents + p.uscCents + p.prsiCents + p.pensionCents, p.grossCents);
  }
  assert.equal(calc.eurosToCents('invalid', 123), 123);
  assert.equal(calc.clampCents(-500), 0);
});

test('one portable file with same version and full license', () => {
  const html = read('offline.html');
  assert.equal(html, offlineHTML(), 'Rebuild with node tools/offline.mjs');
  assert.ok(html.includes(read('LICENSE').trimEnd()));
  const release = read('version.js').trim().match(/^const RELEASE = '(v(?:\d{3}|[1-9]\d{3,}))';$/)?.[1];
  assert.ok(release, 'Unrecognized version.js');
  assert.ok(html.includes(read('version.js').trim()));
  const homeUrlRe = /^https:\/\/peterkuo\.github\.io\/webApps\/?$/;
  const feedbackUrlRe = /^https:\/\/peterkuo\.github\.io\/webApps\/feedback\/\?/;
  const staticHtml = html
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, m => m.slice(0, m.indexOf('>') + 1))
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, '');
  const badRefs = [];
  for (const m of staticHtml.matchAll(/<([a-zA-Z][\w:-]*)\b([^>]*)>/g)) {
    const tag = m[1].toLowerCase();
    for (const am of m[2].matchAll(/\b(href|src)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+))/gi)) {
      const val = (am[2] ?? am[3] ?? am[4] ?? '').trim();
      if (!val || val.startsWith('#') || val.startsWith('data:') || val.startsWith('blob:')) continue;
      if (tag === 'a' && am[1].toLowerCase() === 'href' && (homeUrlRe.test(val) || feedbackUrlRe.test(val))) continue;
      badRefs.push(`${tag}[${am[1]}=${val}]`);
    }
  }
  assert.deepEqual(badRefs, [], 'Unexpected external/local href or src in offline.html');
  assert.doesNotMatch(staticHtml, /google-site-verification/i);
  assert.doesNotMatch(html, /goatcounter/i);
  assert.match(html, /id="moreApps" href="https:\/\/peterkuo\.github\.io\/webApps\/" target="_blank" rel="noopener noreferrer"/);
  assert.match(html, /id="feedback" href="https:\/\/peterkuo\.github\.io\/webApps\/feedback\/\?app=ie-paye-usc(?:&amp;v=v\d{3,})?&amp;lang=en"/);
  const indexHtml = read('index.html');
  const fbVerMatch = /https:\/\/peterkuo\.github\.io\/webApps\/feedback\/\?[^"'<>]*?(?:\?|&amp;|&)v=(v\d{3,})/.exec(indexHtml);
  if (fbVerMatch) assert.equal(fbVerMatch[1], release, 'feedback ?v= must match version.js (R142)');
  assert.match(indexHtml, /<dialog\b[^>]*aria-labelledby="guide"[\s\S]*?id="moreApps"[\s\S]*?<\/dialog>/);
  assert.doesNotMatch(indexHtml.replace(/<dialog\b[\s\S]*?<\/dialog>/, ''), /id="moreApps"|https:\/\/peterkuo\.github\.io\/webApps\//);
  assert.doesNotMatch(read('style.css'), /@import\b|url\(/i);
  assert.match(indexHtml, /href="\.\/offline\.html" download=/);
});

test('keyboard shortcuts trigger the download link', () => {
  let keydown, calls = 0;
  runInNewContext(read('download.js'), {
    document: {
      addEventListener(type, fn) { if (type === 'keydown') keydown = fn; },
      getElementById(id) { assert.equal(id, 'offline'); return { click() { calls++; } }; }
    }
  });
  for (const [ctrlKey, metaKey] of [[false, true], [true, false], [false, false]]) {
    keydown({ ctrlKey, metaKey, key: 's', cancelable: true, preventDefault() {} });
  }
  assert.equal(calls, 2);
});

test('cache and home screen assets are local', () => {
  const files = new Set();
  const self = { registration: { scope: 'https://example.org/project/' }, addEventListener() {} };
  runInNewContext(read('sw.js') + '\nfor (const f of files) seen.add(f);',
    { self, seen: files, importScripts() {}, RELEASE: 'test' });
  for (const f of files) assert.ok(f.startsWith('./') && existsSync(f), f);
  for (const [, url] of read('index.html').matchAll(/(?:href|src)="(\.\/[^"]+)"/g)) assert.ok(files.has(url), url);
  const manifest = JSON.parse(read('manifest.webmanifest'));
  assert.equal(manifest.scope, './');
  assert.equal(manifest.start_url, './');
  for (const icon of manifest.icons) assert.ok(files.has(icon.src), icon.src);
});

test('Help distinguishes browser and installed updates from fixed offline files', () => {
  const page = read('index.html');
  const file = read('offline.html');
  assert.match(page, /id="update".*data-text="checkUpdate"/);
  assert.match(page, /id="update"[\s\S]*?data-text="browserUpdates"[\s\S]*?id="offline"[\s\S]*?data-text="downloadHelp"/);
  assert.match(file, /data-text="fixedVersion"/);
  assert.doesNotMatch(file, /data-text="updates"|serviceWorker|location\.reload|id="offline"|id="update"|\bfetch\(/);
  for (const t of Object.values(messages)) {
    for (const key of ['checking', 'latest', 'updated', 'updateFailed', 'checkUpdate']) assert.ok(t[key]?.trim());
    assert.ok(t.updates.includes(t.checkUpdate) && t.downloadHelp.includes('HTML'));
    assert.ok(t.updates && t.browserUpdates && t.updates !== t.browserUpdates && t.fixedVersion.includes('HTML'));
  }
  assert.match(page, /<dialog\b(?:(?!<\/dialog>)[\s\S])*id="update"/);
});

test('a download keeps the blank HTML for the displayed release', async () => {
  const file = read('offline.html');
  for (const match of [true, false]) {
    const link = { href: './offline.html' };
    const urls = [];
    runInNewContext(read('version.js') + '\n' + read('download.js'), {
      document: { getElementById: () => link, addEventListener() {} },
      installedMode: true, window: { caches: {} }, navigator: { serviceWorker: { ready: Promise.resolve({ scope: 'https://example.org/app/' }) } },
      caches: {
        match: async (url, options) => {
          assert.equal(options.cacheName, 'webapp:https://example.org/app/:manual');
          return new Response(match ? file : file.replace(read('version.js').trim(), "const RELEASE = 'other';"));
        }
      },
      URL: { createObjectURL(blob) { urls.push(blob); return 'blob:snapshot'; } }
    });
    await new Promise(resolve => setImmediate(resolve));
    assert.equal(link.href, match ? 'blob:snapshot' : './offline.html');
    if (match) assert.equal(await urls[0].text(), file);
  }
});

test('opening and worker replacement keep the installed release until a manual request', async () => {
  const events = {}, calls = [], replies = [];
  let online = 2, installed = 2;
  const version = n => new Response("const RELEASE = 'v00" + n + "';");
  const cache = {
    match: async () => version(installed),
    addAll: async requests => {
      calls.push('install');
      assert.ok(requests.length > 5);
      if (online === 4) throw Error('incomplete download');
      installed = online;
    }
  };
  const self = {
    registration: { scope: 'https://example.org/app/' },
    addEventListener(type, fn) { events[type] = fn; }, skipWaiting() {}, clients: { claim() {} }
  };
  runInNewContext(read('sw.js'), {
    self, Request: class {},
    caches: { open: async () => cache, keys: async () => ['webapp:https://example.org/other/:manual'] },
    fetch: async url => { calls.push(url); return version(online); }
  });
  let ready;
  const event = { waitUntil(p) { ready = p; }, ports: [{ postMessage: n => replies.push(n) }] };
  for (const stage of ['install', 'activate']) {
    events[stage](event);
    await ready;
  }
  assert.deepEqual(calls, []);
  for (online of [2, 3, 4]) {
    events.message({ ...event, data: 'check-and-update' });
    await ready;
  }
  assert.deepEqual(calls, ['./version.js', './version.js', 'install', './version.js', 'install']);
  assert.deepEqual(replies, [2, 3, null]);
  assert.equal(installed, 3);
});

test('only a click checks for updates and work in progress prevents a reload', async () => {
  for (const busy of [false, true]) {
    let checks = 0, reloads = 0;
    const hint = { dataset: { text: 'browserUpdates' } };
    const elements = { update: {}, updateStatus: { dataset: {} }, language: { addEventListener() {} } };
    const document = {
      documentElement: { lang: 'en' }, visibilityState: 'visible',
      getElementById: id => elements[id], querySelector: q => q === '[data-text="browserUpdates"]' ? hint : q === 'dialog' ? { open: true } : null
    };
    const active = {
      postMessage(message, [port]) {
        assert.equal(message, 'check-and-update');
        checks++;
        port.postMessage(10);
      }
    };
    const navigator = { standalone: true, serviceWorker: { controller: active, register: async () => ({}), ready: Promise.resolve({ active }) } };
    runInNewContext(read('site.js'), {
      document, navigator, messages, RELEASE: 'v009', count: busy ? 1 : 0,
      matchLanguage: () => null, URLSearchParams, MessageChannel, setTimeout, clearTimeout,
      location: { protocol: 'https:', search: '', reload: () => reloads++ }
    });
    assert.equal(hint.dataset.text, 'updates');
    assert.equal(hint.textContent, messages.en.updates);
    assert.equal(checks, 0);
    await elements.update.onclick();
    assert.equal(checks, 1);
    assert.equal(reloads, busy ? 0 : 1);
    assert.equal(elements.updateStatus.textContent, messages.en.updated);
  }
});

test('reserve extra space below the top inset', () => {
  assert.match(read('index.html'), /viewport-fit=cover/);
  const css = read('style.css');
  assert.match(css, /calc\(env\(safe-area-inset-top,\s*0px\) \+ var\(--top-gap\)\)/);
  assert.match(css, /--top-gap:\s*[1-9]\d*px/);
});

test('localized public directory names cover all 18 languages', () => {
  const names = JSON.parse(read('tools/directory-names.json'));
  assert.equal(Object.keys(names).length, 18);
  validateDirectoryNames(names, 'ie-paye-usc');
});

test('browser launches advance independently from installed windows, including offline retries', async () => {
  const scope = 'https://example.org/app/';
  const events = {}, state = { manual: 1, browser: 1 };
  let online = 2, checks = 0, broken = false;
  const version = n => new Response("const RELEASE = 'v00" + n + "';");
  const mode = key => key.split(':').at(-1);
  const caches = {
    open: async key => ({
      match: async () => version(state[mode(key)]),
      addAll: async () => { if (broken) throw Error('offline'); state[mode(key)] = online; }
    }),
    match: async (file, { cacheName }) => new Response('<head></head><script src="./app.js"></script>' + state[mode(cacheName)])
  };
  const self = { registration: { scope }, addEventListener(k, fn) { events[k] = fn; } };
  runInNewContext(read('sw.js'), {
    self, caches, Request: class {}, Response, URL, setTimeout, clearTimeout,
    fetch: async () => { checks++; return version(online); }
  });
  async function open(search) {
    let result;
    events.fetch({ request: { url: scope + search, mode: 'navigate', method: 'GET' }, respondWith(p) { result = p; } });
    return (await result).text();
  }
  assert.match(await open('?lang=en'), /navigator.standalone/);
  assert.match(await open('?__launch=installed'), /__assets=installed.*1$/);
  assert.equal(checks, 0);
  assert.match(await open('?__launch=browser'), /__assets=browser.*2$/);
  assert.equal(checks, 1);
  online = 3; broken = true;
  assert.match(await open('?__launch=browser'), /__assets=browser.*2$/);
  assert.equal(checks, 2);
  broken = false;
  assert.match(await open('?__launch=installed'), /__assets=installed.*1$/);
  assert.equal(checks, 2);
  assert.match(await open('?__launch=browser'), /__assets=browser.*3$/);
  assert.deepEqual(state, { manual: 1, browser: 3 });
});

test('one public GoatCounter visit, isolated from private URLs and offline use', () => {
  const entry = 'https://peterkuo.github.io/ie-paye-usc/';
  const code = read('site.js').split('// Count public page visits only.')[1].split('// End page count.')[0];
  function simulate(url, online = true, frame = false) {
    const hits = [], handlers = new Set();
    const document = {
      visibilityState: 'hidden', title: 'private',
      addEventListener: (_, fn) => handlers.add(fn),
      removeEventListener: (_, fn) => handlers.delete(fn)
    };
    const self = {};
    runInNewContext(code.slice(code.indexOf('\n')), {
      location: new URL(url), navigator: { onLine: online }, window: { self, top: frame ? {} : self },
      document, fetch: (u, options) => { hits.push([new URL(u), options]); return Promise.reject(Error('blocked')); }
    });
    assert.equal(hits.length, 0);
    document.visibilityState = 'visible';
    for (let i = 0; i < 2; i++) for (const fn of handlers) fn();
    return hits;
  }
  for (const suffix of ['?lang=en&room=private#private', 'index.html']) {
    const hits = simulate(entry + suffix);
    assert.equal(hits.length, 1);
    const [[u, options]] = hits;
    assert.equal(u.origin + u.pathname, 'https://taione.goatcounter.com/count');
    assert.deepEqual([...u.searchParams.keys()], ['p', 't', 'rnd']);
    assert.equal(u.searchParams.get('p'), '/ie-paye-usc/');
    assert.equal(u.searchParams.get('t'), 'ie-paye-usc');
    assert.equal(options.credentials, 'omit');
    assert.equal(options.referrerPolicy, 'origin');
  }
  for (const addr of ['file:///ie-paye-usc/index.html', 'http://localhost/ie-paye-usc/',
    'https://example.org/ie-paye-usc/', entry + 'other.html', entry + 'offline.html', entry + 'nested/']) {
    assert.equal(simulate(addr).length, 0);
  }
  assert.equal(simulate(entry, false).length, 0);
  assert.equal(simulate(entry, true, true).length, 0);
});

test('history stays on demand, separate from offline files and automatic upgrades', () => {
  const page = read('index.html'), worker = read('sw.js');
  assert.match(page, /<dialog\b[^>]*aria-labelledby="guide"[\s\S]*?id="versions"[\s\S]*?<\/dialog>/);
  assert.match(page, /src="\.\/versions\.js"/);
  assert.ok(worker.includes("'./versions.js'"));
  assert.doesNotMatch(worker, /\.\/history\//);
  assert.doesNotMatch(read('offline.html'), /id="versions"|\.\/history\/|src="\.\/versions\.js"/);
  for (const t of Object.values(messages)) {
    for (const key of ['pastTitle', 'pastCurrent', 'pastHint', 'openPast', 'savePast', 'pastAll',
      'pastLoading', 'pastEmpty', 'pastUnavailable']) assert.ok(t[key]?.trim(), key);
  }
});

test('archive index is complete, newest first, with isolated, fixed, licensed copies', () => {
  const rows = JSON.parse(read('history/index.json'));
  const blocked = JSON.parse(read('tools/blocked-versions.json'));
  assert.ok(Array.isArray(rows) && Array.isArray(blocked));
  const files = ['index.json'];
  let previous = Infinity;
  for (const version of blocked) assert.match(version, /^v\d{3,}$/);
  for (const { version, date, commit } of rows) {
    assert.match(version, /^v\d{3,}$/);
    assert.ok(!blocked.includes(version), version + ' is blocked');
    assert.match(date, /^\d{4}-\d{2}-\d{2}$/);
    assert.match(commit, /^[0-9a-f]{40}$/);
    const number = Number(version.slice(1));
    assert.ok(number > 0 && number < previous);
    previous = number;
    const file = version + '.html';
    files.push(file);
    const html = read('history/' + file);
    assert.ok(html.includes("const RELEASE = '" + version + "';"));
    assert.match(html, /Content-Security-Policy.*default-src 'none'/);
    assert.match(html, /MIT License/);
    assert.doesNotMatch(html, /serviceWorker|goatcounter|sessionStorage|\bfetch\s*\(/i);
    for (const call of html.matchAll(/(?:localStorage\.\w+|indexedDB\.open)\((.*)/g)) {
      assert.ok(call[1].startsWith("'archive:ie-paye-usc:" + version + ":' + "), file);
    }
  }
  assert.deepEqual(readdirSync('history').sort(), files.sort());
});

test('archive builder refuses networked, unlicensed or unsupported storage copies', () => {
  const html = read('offline.html'), license = read('LICENSE');
  const version = html.match(/const RELEASE = '(v\d+)';/)[1];
  assert.match(fixedHTML(html, version, license), /Content-Security-Policy/);
  assert.throws(() => fixedHTML(html.replace('</body>', '<script>fetch(url)</script></body>'), version, license));
  assert.throws(() => fixedHTML(html, version, ''));
  assert.throws(() => fixedHTML(html.replace('</body>', '<script>localStorage.clear()</script></body>'), version, license));
});

test('preview server allows every local asset referenced by index.html and sw.js', () => {
  const files = new Set();
  const self = { registration: { scope: 'https://example.org/project/' }, addEventListener() {} };
  runInNewContext(read('sw.js') + '\nfor (const f of files) seen.add(f);',
    { self, seen: files, importScripts() {}, RELEASE: 'test' });
  for (const [, url] of read('index.html').matchAll(/(?:href|src)="(\.\/[^"]+)"/g)) files.add(url);
  for (const f of files) {
    if (f === './') continue;
    const rel = f.replace(/^\.\//, '');
    assert.ok(isAllowedPreviewFile(rel), 'preview.mjs must allow ' + rel);
  }
});

test('interactive controls with ids in index.html are wired in scripts', () => {
  const html = read('index.html');
  const scripts = readdirSync('.').filter(f => f.endsWith('.js') && f !== 'sw.js').map(read).join('\n');
  const dialogFormCloseIds = new Set(
    [...html.matchAll(/<form[^>]*method="dialog"[^>]*>[\s\S]*?<\/form>/gi)]
      .flatMap(m => [...m[0].matchAll(/<button\b[^>]*\bid="([^"]+)"/gi)].map(b => b[1]))
  );
  for (const [, tag, id] of html.matchAll(/<(button|select|input)\b[^>]*\bid="([^"]+)"/gi)) {
    if (dialogFormCloseIds.has(id)) continue;
    const escaped = id.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const wired = new RegExp(`(['"\`#])${escaped}\\b`).test(scripts);
    assert.ok(wired, `Orphan <${tag} id="${id}"> in index.html is never referenced by any script`);
  }
});

test('strict validation blocks invalid drafts without silent clamping (IE-PAYE-USC-P1-001)', () => {
  const base = {
    taxYear: '2026', status: 'single', prsiKey: '4.35', period: 'monthly',
    grossAnnualSalaryEur: '55000', pensionPct: '0', extraCreditsEur: '0',
    customSrcopEur: '', medicalCard: false, prsiTaperCredit: true
  };
  assert.equal(calc.evaluateStrict(base).ok, true);
  assert.equal(calc.evaluateStrict({ ...base, grossAnnualSalaryEur: '0' }).result.netCents, 0);
  assert.equal(calc.evaluateStrict({ ...base, grossAnnualSalaryEur: '55,000.00' }).result.netCents, 4_222_468);
  assert.equal(calc.evaluateStrict({ ...base, grossAnnualSalaryEur: '1000000' }).ok, true);
  for (const badGross of ['', '-500', '9999999999', '1000000.01', '55000.123', '12x3', '1,23']) {
    const res = calc.evaluateStrict({ ...base, grossAnnualSalaryEur: badGross });
    assert.equal(res.ok, false, `Expected reject for gross="${badGross}"`);
    assert.equal(res.actionsAllowed, false);
    assert.equal(res.errorField, 'grossAnnualSalaryEur');
  }
  for (const badPension of ['', '-1', '40.1', '5.55']) {
    const res = calc.evaluateStrict({ ...base, pensionPct: badPension });
    assert.equal(res.ok, false, `Expected reject for pension="${badPension}"`);
    assert.equal(res.errorField, 'pensionPct');
  }
  for (const badExtra of ['', '-10', '50000.01']) {
    const res = calc.evaluateStrict({ ...base, extraCreditsEur: badExtra });
    assert.equal(res.ok, false, `Expected reject for extraCredits="${badExtra}"`);
    assert.equal(res.errorField, 'extraCreditsEur');
  }
  for (const badCustom of ['-1', '1000000.01']) {
    const res = calc.evaluateStrict({ ...base, customSrcopEur: badCustom });
    assert.equal(res.ok, false, `Expected reject for customSrcop="${badCustom}"`);
    assert.equal(res.errorField, 'customSrcopEur');
  }
  assert.equal(calc.evaluateStrict({ ...base, customSrcopEur: '0' }).result.payeCents, 1_800_000);
});

test('non-destructive state v1 <-> v2 migration, corrupt/future v2 preservation, and rollback round-trip', () => {
  const mem = () => {
    const map = new Map();
    return {
      getItem: k => (map.has(k) ? map.get(k) : null),
      setItem: (k, v) => map.set(k, String(v)),
      removeItem: k => map.delete(k),
      map
    };
  };
  const s = mem();
  const initialV1 = {
    taxYear: '2025', status: 'marriedOne', prsiKey: '4.1', period: 'weekly',
    annualGrossCents: 6_850_050, pensionPct: 7.5, extraCreditsCents: 100_000,
    medicalCard: true, prsiTaperCredit: false, customSrcopCents: 5_000_000
  };
  s.setItem(calc.STORAGE_KEYS.stateV1, JSON.stringify(initialV1));
  const mig1 = calc.loadPersistedState(s, calc.normalizeConfig({}));
  assert.equal(mig1.status, 'migrated');
  assert.deepEqual(mig1.config, initialV1);
  assert.equal(s.getItem(calc.STORAGE_KEYS.stateV1), JSON.stringify(initialV1));

  // Mutate on v2, verify lossless mirror to v1, simulate rollback to v1, edit on v1, re-upgrade to v2
  const editedV2 = { ...mig1.config, taxYear: '2026', prsiKey: '4.35', annualGrossCents: 7_200_000 };
  assert.equal(calc.savePersistedState(s, editedV2, 2, false), true);
  s.removeItem(calc.STORAGE_KEYS.stateV2);
  const rolledBackV1 = JSON.parse(s.getItem(calc.STORAGE_KEYS.stateV1));
  assert.deepEqual(rolledBackV1, editedV2);
  const v1PostRollback = { ...rolledBackV1, extraCreditsCents: 200_000 };
  s.setItem(calc.STORAGE_KEYS.stateV1, JSON.stringify(v1PostRollback));
  const mig2 = calc.loadPersistedState(s, calc.normalizeConfig({}));
  assert.equal(mig2.status, 'migrated');
  assert.deepEqual(mig2.config, v1PostRollback);

  // Corrupt v2 & future v2 must be preserved untouched
  const cStore = mem();
  cStore.setItem(calc.STORAGE_KEYS.stateV1, JSON.stringify(initialV1));
  cStore.setItem(calc.STORAGE_KEYS.stateV2, '{corrupt');
  const cRes = calc.loadPersistedState(cStore, calc.normalizeConfig({}));
  assert.equal(cRes.status, 'corrupt-v2-preserved');
  assert.equal(cRes.preserveV2, true);
  assert.equal(cStore.getItem(calc.STORAGE_KEYS.stateV2), '{corrupt');

  const fStore = mem();
  const futureDoc = JSON.stringify({ schemaVersion: 99, revision: 1, state: {} });
  fStore.setItem(calc.STORAGE_KEYS.stateV2, futureDoc);
  const fRes = calc.loadPersistedState(fStore, calc.normalizeConfig({}));
  assert.equal(fRes.status, 'unsupported-future-schema-preserved');
  assert.equal(fRes.preserveV2, true);
  assert.equal(calc.savePersistedState(fStore, editedV2, 2, fRes.preserveV2), false);
  assert.equal(fStore.getItem(calc.STORAGE_KEYS.stateV2), futureDoc);
});
