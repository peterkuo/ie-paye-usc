'use strict';

const el = id => document.getElementById(id);
const langStorageKey = STORAGE_KEYS.lang;
const language = el('language');
const dialog = document.querySelector('dialog');
const toast = el('toast');
const toastText = el('toastText');
const undoBtn = el('undoBtn');

let toastTimer = 0;
let pendingUndo = null;

function showToast(message, undoHandler = null, durationMs = 2400) {
  if (!toast) return;
  clearTimeout(toastTimer);
  pendingUndo = typeof undoHandler === 'function' ? undoHandler : null;
  if (toastText) toastText.textContent = String(message ?? '');
  else toast.textContent = String(message ?? '');
  if (undoBtn) undoBtn.hidden = !pendingUndo;

  if (typeof toast.showPopover === 'function') {
    try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
    try { toast.showPopover(); } catch {}
  }
  toast.classList.add('show');
  toastTimer = setTimeout(() => {
    toast.classList.remove('show');
    pendingUndo = null;
    if (undoBtn) undoBtn.hidden = true;
    if (typeof toast.hidePopover === 'function') {
      try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
    }
  }, pendingUndo ? 4200 : durationMs);
}

if (undoBtn) {
  undoBtn.onclick = () => {
    const fn = pendingUndo;
    pendingUndo = null;
    clearTimeout(toastTimer);
    toast.classList.remove('show');
    undoBtn.hidden = true;
    if (typeof toast.hidePopover === 'function') {
      try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
    }
    if (fn) fn();
  };
}

let choice = matchLanguage(new URLSearchParams(location.search).get('lang'));
try { choice ||= matchLanguage(localStorage.getItem(langStorageKey)); } catch {}
if (el('version')) el('version').textContent = RELEASE;
if (language) {
  language.add(new Option('', 'auto'));
  for (const [code, text] of Object.entries(messages)) language.add(new Option(text.name, code));
}

function getDict() {
  const code = choice || detectLanguage(navigator.languages, navigator.language);
  return { code, t: messages[code] || messages.en };
}

function translate() {
  const { code, t } = getDict();
  document.documentElement.lang = code;
  document.documentElement.dir = code === 'ar' ? 'rtl' : 'ltr';
  if (language) {
    if (language.options[0]) language.options[0].textContent = t.auto;
    language.value = choice || 'auto';
  }
  for (const id of ['language', 'help', 'close']) {
    const node = el(id);
    if (node && t[id]) node.setAttribute('aria-label', t[id]);
  }
  for (const node of document.querySelectorAll('[data-text]')) {
    const key = node.dataset.text;
    if (t[key] !== undefined) node.textContent = t[key];
  }
  const moreApps = el('moreApps');
  if (moreApps) moreApps.setAttribute('aria-label', t.moreAppsAria);
  const fb = el('feedback');
  if (fb) {
    const ver = typeof RELEASE === 'string' ? RELEASE : '';
    const params = new URLSearchParams({ app: 'ie-paye-usc', v: ver, lang: code });
    fb.setAttribute('href', 'https://peterkuo.github.io/webApps/feedback/?' + params.toString());
  }
  updateLawReviewBanner(t);
}

if (language) {
  language.onchange = () => {
    choice = matchLanguage(language.value);
    try {
      if (choice) localStorage.setItem(langStorageKey, choice);
      else localStorage.removeItem(langStorageKey);
    } catch {}
    if (location.protocol !== 'file:') {
      const url = new URL(location.href);
      url.searchParams.delete('lang');
      history.replaceState(null, '', url);
    }
    translate();
  };
}

window.addEventListener('languagechange', () => { if (!choice) translate(); });
el('help').onclick = () => dialog.showModal();

const shareBtn = el('share');
if (shareBtn) {
  shareBtn.onclick = async () => {
    const { t } = getDict();
    const url = /^https?:$/.test(location.protocol) ? location.origin + location.pathname : '';
    const title = document.title;
    const summary = url ? `${title} — ${url}` : title;
    if (typeof navigator.share === 'function') {
      try {
        await navigator.share(url ? { title, text: title, url } : { title, text: title });
        return;
      } catch (err) {
        if (err && err.name === 'AbortError') return;
      }
    }
    await copyPlainText(summary, t.shareCopied, t.shareFailed);
  };
}

async function copyPlainText(text, okMsg, failMsg) {
  if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
    try {
      await navigator.clipboard.writeText(text);
      showToast(okMsg);
      return true;
    } catch {}
  }
  try {
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.append(area);
    area.select();
    const ok = document.execCommand('copy');
    area.remove();
    showToast(ok ? okMsg : failMsg);
    return ok;
  } catch {
    showToast(failMsg);
    return false;
  }
}

function updateLawReviewBanner(t) {
  const banner = el('lawReviewBanner');
  const textNode = el('lawReviewText');
  if (!banner || !textNode) return;
  const due = isReviewDue(new Date());
  banner.hidden = !due;
  if (due) {
    textNode.textContent = String(t.reviewDueNotice || '').replace('{date}', LAW_META.reviewDue);
  }
}

// Formatting helpers
const eurFmt = new Intl.NumberFormat('en-IE', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const eurWholeFmt = new Intl.NumberFormat('en-IE', { maximumFractionDigits: 0 });

function formatEur(cents) {
  return '€' + eurFmt.format((cents || 0) / 100);
}

function formatEurCompact(cents) {
  return '€' + eurWholeFmt.format(Math.round((cents || 0) / 100));
}

function csvSafeCell(value) {
  const str = String(value ?? '');
  const guarded = /^[=+\-@\t\r]/.test(str) ? "'" + str : str;
  return '"' + guarded.replaceAll('"', '""') + '"';
}

// Safe non-destructive storage adapter (isolated for history.mjs fixedHTML compatibility)
function getStorageAdapter() {
  return {
    getItem: k => { try { return localStorage.getItem(k); } catch { return null; } },
    setItem: (k, v) => { try { localStorage.setItem(k, v); } catch {} },
    removeItem: k => { try { localStorage.removeItem(k); } catch {} }
  };
}

function defaultState() {
  return normalizeConfig({
    taxYear: '2026',
    status: 'single',
    prsiKey: '4.35',
    period: 'monthly',
    annualGrossCents: DEFAULT_ANNUAL_CENTS,
    pensionPct: 0,
    extraCreditsCents: 0,
    medicalCard: false,
    prsiTaperCredit: true,
    customSrcopCents: null
  });
}

const storageAdapter = getStorageAdapter();
const loaded = loadPersistedState(storageAdapter, defaultState());
let state = loaded.config;
let storageRevision = loaded.revision;
const preserveExistingV2 = Boolean(loaded.preserveV2);
let drafts = cfgToDrafts(state);
let activeMobileTab = 'inputs';
let latestResult = calculateTakeHome(state);
let actionsAllowed = true;

const FIELD_UI = [
  { key: 'grossAnnualSalaryEur', inputId: 'grossInput', boxId: 'grossInputBox', errId: 'grossInputError', msgKey: 'errGrossRange' },
  { key: 'pensionPct', inputId: 'pensionInput', boxId: 'pensionInputBox', errId: 'pensionInputError', msgKey: 'errPensionRange' },
  { key: 'extraCreditsEur', inputId: 'extraCreditsInput', boxId: 'extraCreditsInputBox', errId: 'extraCreditsInputError', msgKey: 'errExtraCreditsRange' },
  { key: 'customSrcopEur', inputId: 'customSrcopInput', boxId: 'customSrcopInputBox', errId: 'customSrcopInputError', msgKey: 'errCustomSrcopRange' }
];

function syncInputsFromState() {
  drafts = cfgToDrafts(state);
  if (el('grossInput')) el('grossInput').value = drafts.grossAnnualSalaryEur;
  if (el('pensionInput')) el('pensionInput').value = drafts.pensionPct;
  if (el('extraCreditsInput')) el('extraCreditsInput').value = drafts.extraCreditsEur;
  if (el('customSrcopInput')) el('customSrcopInput').value = drafts.customSrcopEur;
  if (el('medicalCardToggle')) el('medicalCardToggle').checked = Boolean(state.medicalCard);
  if (el('prsiTaperToggle')) el('prsiTaperToggle').checked = Boolean(state.prsiTaperCredit);
}

function updateFieldErrors(errorsByField, t) {
  for (const meta of FIELD_UI) {
    const input = el(meta.inputId);
    const box = el(meta.boxId);
    const err = el(meta.errId);
    const hasErr = Boolean(errorsByField[meta.key]);
    if (box) box.classList.toggle('is-invalid', hasErr);
    if (input) {
      if (hasErr) {
        input.setAttribute('aria-invalid', 'true');
        input.setAttribute('aria-errormessage', meta.errId);
      } else {
        input.removeAttribute('aria-invalid');
        input.removeAttribute('aria-errormessage');
      }
    }
    if (err) {
      err.hidden = !hasErr;
      err.textContent = hasErr ? `⚠ ${t[meta.msgKey]}` : '';
    }
  }
}

function setResultActionsEnabled(enabled) {
  actionsAllowed = Boolean(enabled);
  for (const id of ['copySummaryBtn', 'printBtn', 'csvBtn']) {
    const btn = el(id);
    if (btn) btn.disabled = !actionsAllowed;
  }
}

function renderToggles(activeGrossCents) {
  for (const btn of document.querySelectorAll('[data-year]')) {
    btn.setAttribute('aria-pressed', String(btn.dataset.year === state.taxYear));
  }
  for (const btn of document.querySelectorAll('[data-status]')) {
    btn.setAttribute('aria-pressed', String(btn.dataset.status === state.status));
  }
  for (const btn of document.querySelectorAll('[data-prsi]')) {
    btn.setAttribute('aria-pressed', String(btn.dataset.prsi === state.prsiKey));
  }
  for (const btn of document.querySelectorAll('[data-period]')) {
    btn.setAttribute('aria-pressed', String(btn.dataset.period === state.period));
  }
  for (const btn of document.querySelectorAll('[data-preset]')) {
    const presetCents = Number(btn.dataset.preset) * 100;
    btn.classList.toggle('is-active', activeGrossCents !== null && presetCents === activeGrossCents);
  }
}

function renderPending(errorsByField, t) {
  latestResult = null;
  updateFieldErrors(errorsByField, t);
  renderToggles(null);
  setResultActionsEnabled(false);

  if (el('pendingNotice')) el('pendingNotice').hidden = false;
  if (el('heroCard')) el('heroCard').hidden = true;
  if (el('payslipSheet')) el('payslipSheet').hidden = true;

  el('mobileNetMonthly').textContent = t.summaryPaused;
  el('mobileNetAnnual').textContent = '—';
  el('mobileEffRate').textContent = '—';
}

function render() {
  const { t } = getDict();
  const checked = evaluateStrict({
    taxYear: state.taxYear,
    status: state.status,
    prsiKey: state.prsiKey,
    period: state.period,
    grossAnnualSalaryEur: drafts.grossAnnualSalaryEur,
    pensionPct: drafts.pensionPct,
    extraCreditsEur: drafts.extraCreditsEur,
    customSrcopEur: drafts.customSrcopEur,
    medicalCard: state.medicalCard,
    prsiTaperCredit: state.prsiTaperCredit
  });

  if (!checked.ok) {
    renderPending(checked.errorsByField, t);
    return;
  }

  state = checked.config;
  const res = checked.result;
  latestResult = res;

  storageRevision += 1;
  savePersistedState(storageAdapter, state, storageRevision, preserveExistingV2);

  updateFieldErrors({}, t);
  setResultActionsEnabled(true);
  if (el('pendingNotice')) el('pendingNotice').hidden = true;
  if (el('heroCard')) el('heroCard').hidden = false;
  if (el('payslipSheet')) el('payslipSheet').hidden = false;

  renderToggles(state.annualGrossCents);

  // Hero & mobile summary
  const periodMap = { annual: 'yr', monthly: 'mo', fortnightly: '2wk', weekly: 'wk' };
  const suffix = periodMap[state.period] || 'mo';
  el('heroNetOutput').textContent = `${formatEur(res.activePeriod.netCents)} / ${suffix}`;
  el('heroSubLine').textContent = `${formatEur(res.periods.annual.netCents)} / yr · ${formatEur(res.periods.monthly.netCents)} / mo · ${formatEur(res.periods.weekly.netCents)} / wk`;

  el('mobileNetMonthly').textContent = `${formatEur(res.periods.monthly.netCents)} / mo`;
  el('mobileNetAnnual').textContent = `${formatEurCompact(res.periods.annual.netCents)} / yr`;
  el('mobileEffRate').textContent = `${res.effectiveTaxRatePct.toFixed(1)}% tax`;

  // Proportional bar
  const g = res.grossCents || 1;
  const pct = c => (res.grossCents > 0 ? (c / g) * 100 : 0);
  const pNet = res.grossCents > 0 ? pct(res.netCents) : 100;
  const pPaye = pct(res.payeCents);
  const pUsc = pct(res.uscCents);
  const pPrsi = pct(res.prsi.prsiCents);
  const pPension = pct(res.pensionCents);

  el('barNet').style.width = `${pNet.toFixed(2)}%`;
  el('barPaye').style.width = `${pPaye.toFixed(2)}%`;
  el('barUsc').style.width = `${pUsc.toFixed(2)}%`;
  el('barPrsi').style.width = `${pPrsi.toFixed(2)}%`;
  el('barPension').style.width = `${pPension.toFixed(2)}%`;

  el('pctNet').textContent = `${pNet.toFixed(1)}%`;
  el('pctPaye').textContent = `${pPaye.toFixed(1)}%`;
  el('pctUsc').textContent = `${pUsc.toFixed(1)}%`;
  el('pctPrsi').textContent = `${pPrsi.toFixed(1)}%`;
  el('pctPension').textContent = `${pPension.toFixed(1)}%`;
  el('legendPensionWrap').hidden = res.pensionCents <= 0;

  // KPIs
  el('kpiEffectiveVal').textContent = `${res.effectiveTaxRatePct.toFixed(1)}%`;
  el('kpiMarginalVal').textContent = `${res.marginalRatePct.toFixed(2).replace(/\.?0+$/, '')}%`;
  el('kpiCreditsVal').textContent = formatEurCompact(res.totalCreditsCents);
  el('activeBandPill').textContent = `${res.yearCfg.id} · 20% to ${formatEurCompact(res.srcopCents)}`;

  // Breakdown table
  const { annual, monthly, weekly } = res.periods;
  el('tblGrossAnnual').textContent = formatEur(annual.grossCents);
  el('tblGrossMonthly').textContent = formatEur(monthly.grossCents);
  el('tblGrossWeekly').textContent = formatEur(weekly.grossCents);

  el('rowPensionTr').hidden = res.pensionCents <= 0;
  el('tblPensionAnnual').textContent = `−${formatEur(annual.pensionCents)}`;
  el('tblPensionMonthly').textContent = `−${formatEur(monthly.pensionCents)}`;
  el('tblPensionWeekly').textContent = `−${formatEur(weekly.pensionCents)}`;

  el('tblPayeAnnual').textContent = `−${formatEur(annual.payeCents)}`;
  el('tblPayeMonthly').textContent = `−${formatEur(monthly.payeCents)}`;
  el('tblPayeWeekly').textContent = `−${formatEur(weekly.payeCents)}`;

  el('tblUscAnnual').textContent = `−${formatEur(annual.uscCents)}`;
  el('tblUscMonthly').textContent = `−${formatEur(monthly.uscCents)}`;
  el('tblUscWeekly').textContent = `−${formatEur(weekly.uscCents)}`;

  el('tblPrsiAnnual').textContent = `−${formatEur(annual.prsiCents)}`;
  el('tblPrsiMonthly').textContent = `−${formatEur(monthly.prsiCents)}`;
  el('tblPrsiWeekly').textContent = `−${formatEur(weekly.prsiCents)}`;

  el('tblNetAnnual').textContent = formatEur(annual.netCents);
  el('tblNetMonthly').textContent = formatEur(monthly.netCents);
  el('tblNetWeekly').textContent = formatEur(weekly.netCents);

  // Math details
  const mathItems = [];
  if (res.pensionCents > 0) {
    mathItems.push(`Pension relief: ${state.pensionPct}% (${formatEur(res.pensionCents)}) → PAYE taxable ${formatEur(res.payeTaxableCents)}`);
  }
  mathItems.push(
    `PAYE: 20% on ${formatEur(res.stdTaxableCents)} (${formatEur(res.payeStdCents)})` +
    (res.highTaxableCents > 0 ? ` + 40% on ${formatEur(res.highTaxableCents)} (${formatEur(res.payeHighCents)})` : '') +
    ` − ${formatEur(res.totalCreditsCents)} credits = ${formatEur(res.payeCents)}`
  );
  if (res.usc.exempt) {
    mathItems.push(`USC: Exempt (annual gross ≤ €13,000)`);
  } else {
    const uscParts = res.usc.bands.map(b => `${b.rateLabel} (${formatEur(b.taxCents)})`).join(' + ');
    mathItems.push(`USC${res.usc.reduced ? ' (Reduced ≤ 2%)' : ''}: ${uscParts} = ${formatEur(res.usc.uscCents)}`);
  }
  mathItems.push(
    `PRSI Class ${res.prsi.subclass} (${res.prsiRate.pctLabel}): ` +
    (res.prsi.subclass === 'A0'
      ? `€0.00 (weekly ${formatEur(res.prsi.weeklyGrossCents)} ≤ €352/wk)`
      : res.prsi.subclass === 'AX'
        ? `${formatEur(res.prsi.prsiCents)} (tapered credit ${formatEur(res.prsi.weeklyCreditCents)}/wk)`
        : `${formatEur(res.prsi.prsiCents)}`)
  );

  const mathList = el('mathList');
  mathList.replaceChildren(...mathItems.map(line => {
    const li = document.createElement('li');
    li.textContent = line;
    return li;
  }));

  // Print metadata
  const statusLabel = {
    single: t.statusSingle,
    singleParent: t.statusSingleParent,
    marriedOne: t.statusMarriedOne,
    marriedTwo: t.statusMarriedTwo
  }[state.status];
  el('printProfileLine').textContent = `${res.yearCfg.label} · ${statusLabel} · PRSI Class A ${res.prsiRate.pctLabel} · ${LAW_META.authority}`;
}

function setMobileTab(tab) {
  activeMobileTab = tab === 'payslip' ? 'payslip' : 'inputs';
  const isInputs = activeMobileTab === 'inputs';
  el('tabInputs').setAttribute('aria-selected', String(isInputs));
  el('tabPayslip').setAttribute('aria-selected', String(!isInputs));
  el('panelInputs').classList.toggle('is-active', isInputs);
  el('panelPayslip').classList.toggle('is-active', !isInputs);
}

// Event wiring
el('tabInputs').onclick = () => setMobileTab('inputs');
el('tabPayslip').onclick = () => setMobileTab('payslip');

el('grossInput').oninput = e => {
  drafts.grossAnnualSalaryEur = e.target.value;
  render();
};

el('pensionInput').oninput = e => {
  drafts.pensionPct = e.target.value;
  render();
};

el('extraCreditsInput').oninput = e => {
  drafts.extraCreditsEur = e.target.value;
  render();
};

el('customSrcopInput').oninput = e => {
  drafts.customSrcopEur = e.target.value;
  render();
};

el('medicalCardToggle').onchange = e => {
  state.medicalCard = Boolean(e.target.checked);
  render();
};

el('prsiTaperToggle').onchange = e => {
  state.prsiTaperCredit = Boolean(e.target.checked);
  render();
};

for (const btn of document.querySelectorAll('[data-preset]')) {
  btn.onclick = () => {
    state.annualGrossCents = Number(btn.dataset.preset) * 100;
    drafts.grossAnnualSalaryEur = centsToEurInput(state.annualGrossCents);
    if (el('grossInput')) el('grossInput').value = drafts.grossAnnualSalaryEur;
    render();
  };
}

for (const btn of document.querySelectorAll('[data-year]')) {
  btn.onclick = () => {
    state.taxYear = btn.dataset.year;
    if (state.taxYear === '2025' && state.prsiKey === '4.35') state.prsiKey = '4.1';
    if (state.taxYear === '2026' && state.prsiKey === '4.1') state.prsiKey = '4.35';
    render();
  };
}

for (const btn of document.querySelectorAll('[data-status]')) {
  btn.onclick = () => {
    state.status = btn.dataset.status;
    render();
  };
}

for (const btn of document.querySelectorAll('[data-prsi]')) {
  btn.onclick = () => {
    state.prsiKey = btn.dataset.prsi;
    render();
  };
}

for (const btn of document.querySelectorAll('[data-period]')) {
  btn.onclick = () => {
    state.period = btn.dataset.period;
    render();
  };
}

el('sampleBtn').onclick = () => {
  const prev = { ...state };
  const prevDrafts = { ...drafts };
  const { t } = getDict();
  state.annualGrossCents = DEFAULT_ANNUAL_CENTS;
  syncInputsFromState();
  render();
  showToast(t.sampleLoaded, () => {
    state = prev;
    drafts = prevDrafts;
    if (el('grossInput')) el('grossInput').value = drafts.grossAnnualSalaryEur;
    if (el('pensionInput')) el('pensionInput').value = drafts.pensionPct;
    if (el('extraCreditsInput')) el('extraCreditsInput').value = drafts.extraCreditsEur;
    if (el('customSrcopInput')) el('customSrcopInput').value = drafts.customSrcopEur;
    if (el('medicalCardToggle')) el('medicalCardToggle').checked = Boolean(state.medicalCard);
    if (el('prsiTaperToggle')) el('prsiTaperToggle').checked = Boolean(state.prsiTaperCredit);
    render();
  });
};

el('clearGrossBtn').onclick = () => {
  const prev = { ...state };
  const prevDrafts = { ...drafts };
  const { t } = getDict();
  state.annualGrossCents = 0;
  drafts.grossAnnualSalaryEur = '0';
  if (el('grossInput')) el('grossInput').value = '0';
  render();
  showToast(t.clearedDone, () => {
    state = prev;
    drafts = prevDrafts;
    if (el('grossInput')) el('grossInput').value = drafts.grossAnnualSalaryEur;
    render();
  });
};

el('resetBtn').onclick = () => {
  const prev = { ...state };
  const prevDrafts = { ...drafts };
  const { t } = getDict();
  state = defaultState();
  syncInputsFromState();
  render();
  showToast(t.resetDone, () => {
    state = prev;
    drafts = prevDrafts;
    if (el('grossInput')) el('grossInput').value = drafts.grossAnnualSalaryEur;
    if (el('pensionInput')) el('pensionInput').value = drafts.pensionPct;
    if (el('extraCreditsInput')) el('extraCreditsInput').value = drafts.extraCreditsEur;
    if (el('customSrcopInput')) el('customSrcopInput').value = drafts.customSrcopEur;
    if (el('medicalCardToggle')) el('medicalCardToggle').checked = Boolean(state.medicalCard);
    if (el('prsiTaperToggle')) el('prsiTaperToggle').checked = Boolean(state.prsiTaperCredit);
    render();
  });
};

el('copySummaryBtn').onclick = async () => {
  if (!actionsAllowed || !latestResult) return;
  const { t } = getDict();
  const r = latestResult;
  const lines = [
    `Ireland PAYE, USC & PRSI Estimate (${r.yearCfg.label})`,
    `Gross Annual: ${formatEur(r.periods.annual.grossCents)}`,
    r.pensionCents > 0 ? `Pension: -${formatEur(r.periods.annual.pensionCents)}` : null,
    `PAYE: -${formatEur(r.periods.annual.payeCents)} (Credits: ${formatEur(r.totalCreditsCents)})`,
    `USC: -${formatEur(r.periods.annual.uscCents)}`,
    `PRSI Class ${r.prsi.subclass} (${r.prsiRate.pctLabel}): -${formatEur(r.periods.annual.prsiCents)}`,
    `Net Annual: ${formatEur(r.periods.annual.netCents)}`,
    `Net Monthly: ${formatEur(r.periods.monthly.netCents)} | Net Weekly: ${formatEur(r.periods.weekly.netCents)}`,
    `Effective Tax: ${r.effectiveTaxRatePct.toFixed(1)}% | Marginal: ${r.marginalRatePct.toFixed(2).replace(/\.?0+$/, '')}%`,
    `Reference only · Revenue.ie / Gov.ie`
  ].filter(Boolean);
  await copyPlainText(lines.join('\n'), t.summaryCopied, t.shareFailed);
};

el('printBtn').onclick = () => {
  if (!actionsAllowed || !latestResult) return;
  window.print();
};

el('csvBtn').onclick = () => {
  if (!actionsAllowed || !latestResult) return;
  const { t } = getDict();
  const r = latestResult;
  const rows = [
    ['Component', 'Annual (EUR)', 'Monthly (EUR)', 'Weekly (EUR)'],
    ['Gross Pay', (r.periods.annual.grossCents / 100).toFixed(2), (r.periods.monthly.grossCents / 100).toFixed(2), (r.periods.weekly.grossCents / 100).toFixed(2)],
    ['Pension (Pre-tax)', (-r.periods.annual.pensionCents / 100).toFixed(2), (-r.periods.monthly.pensionCents / 100).toFixed(2), (-r.periods.weekly.pensionCents / 100).toFixed(2)],
    ['PAYE Income Tax', (-r.periods.annual.payeCents / 100).toFixed(2), (-r.periods.monthly.payeCents / 100).toFixed(2), (-r.periods.weekly.payeCents / 100).toFixed(2)],
    ['USC', (-r.periods.annual.uscCents / 100).toFixed(2), (-r.periods.monthly.uscCents / 100).toFixed(2), (-r.periods.weekly.uscCents / 100).toFixed(2)],
    ['PRSI Class A', (-r.periods.annual.prsiCents / 100).toFixed(2), (-r.periods.monthly.prsiCents / 100).toFixed(2), (-r.periods.weekly.prsiCents / 100).toFixed(2)],
    ['Net Take-Home', (r.periods.annual.netCents / 100).toFixed(2), (r.periods.monthly.netCents / 100).toFixed(2), (r.periods.weekly.netCents / 100).toFixed(2)],
    ['Tax Year', r.yearCfg.label, 'Authority', LAW_META.authority]
  ];
  const csv = '\uFEFF' + rows.map(row => row.map(csvSafeCell).join(',')).join('\r\n') + '\r\n';
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.setAttribute('href', url);
  a.setAttribute('download', `ie-paye-usc-${r.yearCfg.id}.csv`);
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  showToast(t.csvExported);
};

translate();
syncInputsFromState();
render();

/* taione-share-result-v1 */
;(function () {
  if (typeof document === 'undefined' || typeof window === 'undefined') return;
  function getFields() {
    var form = document.querySelector('main form') || document.querySelector('form') || document.querySelector('main') || document.body;
    if (!form) return [];
    var out = [];
    var nodes = form.querySelectorAll('input, select');
    for (var i = 0; i < nodes.length; i++) {
      var el = nodes[i];
      if (!el.id || el.id === 'langSelect' || el.id === 'manualCopyArea' || el.id === 'manualCopyInput') continue;
      if (el.type === 'hidden' || el.type === 'file' || el.type === 'button' || el.type === 'submit' || el.type === 'reset') continue;
      out.push(el);
    }
    return out;
  }
  function encodeState() {
    var fields = getFields();
    var obj = {};
    for (var i = 0; i < fields.length; i++) {
      var el = fields[i];
      if (el.type === 'checkbox') obj[el.id] = el.checked ? 1 : 0;
      else if (el.type === 'radio') { if (el.checked) obj[el.id] = 1; }
      else if (el.value !== '') obj[el.id] = el.value;
    }
    try { return encodeURIComponent(JSON.stringify(obj)); } catch (_) { return ''; }
  }
  function applyHashState() {
    var h = location.hash || '';
    if (h.indexOf('#s=') !== 0) return;
    var raw = h.slice(3);
    if (!raw || raw.length > 4096) return;
    var data;
    try { data = JSON.parse(decodeURIComponent(raw)); } catch (_) { return; }
    if (!data || typeof data !== 'object' || Array.isArray(data)) return;
    var fields = getFields();
    var changed = false;
    for (var i = 0; i < fields.length; i++) {
      var el = fields[i];
      if (!Object.prototype.hasOwnProperty.call(data, el.id)) continue;
      var val = data[el.id];
      if (el.type === 'checkbox') {
        el.checked = Boolean(val);
        el.dispatchEvent(new Event('change', { bubbles: true }));
        changed = true;
      } else if (el.type === 'radio') {
        if (val) { el.checked = true; el.dispatchEvent(new Event('change', { bubbles: true })); changed = true; }
      } else if (typeof val === 'string' || typeof val === 'number') {
        el.value = String(val);
        el.dispatchEvent(new Event(el.tagName === 'SELECT' ? 'change' : 'input', { bubbles: true }));
        changed = true;
      }
    }
    if (changed && typeof window.recalc === 'function') { try { window.recalc(); } catch (_) {} }
  }
  function buildSummary() {
    var lines = [document.title || 'TaiOne'];
    for (var i = 0; i < 4; i++) {
      var v = document.getElementById('kpi' + i + 'Val');
      if (!v) continue;
      var txt = (v.textContent || '').trim();
      if (!txt || txt === '—' || txt === '-') continue;
      var card = v.closest('.kpi, .kpi-card, .metric, div');
      var lblEl = card ? card.querySelector('.kpi-label, .label, dt, small, span') : null;
      var lbl = lblEl && lblEl !== v ? (lblEl.textContent || '').trim() : '';
      lines.push(lbl ? (lbl + ': ' + txt) : txt);
    }
    if (lines.length === 1) {
      var dts = document.querySelectorAll('main dt');
      for (var j = 0; j < Math.min(4, dts.length); j++) {
        var dd = dts[j].nextElementSibling;
        if (dd && dd.tagName === 'DD' && (dd.textContent || '').trim() && (dd.textContent || '').trim() !== '—') {
          lines.push((dts[j].textContent || '').trim() + ': ' + (dd.textContent || '').trim());
        }
      }
    }
    var isHttp = /^https?:$/.test(location.protocol);
    var url = '';
    if (isHttp) {
      var enc = encodeState();
      url = location.origin + location.pathname + (location.search || '') + (enc ? '#s=' + enc : '');
      lines.push(url);
    }
    return { title: document.title || 'TaiOne', text: lines.join('\n'), url: url };
  }
  function getMsg(key, fallback) {
    var lang = document.documentElement.lang || 'en';
    var M = (typeof messages === 'object' && messages) ? messages : (window.messages || null);
    if (M) {
      var d = M[lang] || M[lang.split('-')[0]] || M.en;
      if (d && d[key]) return d[key];
    }
    return fallback;
  }
  function initShareResult() {
    applyHashState();
    var btn = document.getElementById('shareResultBtn');
    if (!btn) return;
    var copyBtn = document.getElementById('copyBtn');
    if (copyBtn && typeof MutationObserver !== 'undefined') {
      btn.disabled = !!copyBtn.disabled;
      new MutationObserver(function () { btn.disabled = !!copyBtn.disabled; })
        .observe(copyBtn, { attributes: true, attributeFilter: ['disabled'] });
    }
    btn.addEventListener('click', function () {
      var payload = buildSummary();
      if (navigator.share) {
        var shareData = payload.url ? { title: payload.title, text: payload.text, url: payload.url } : { title: payload.title, text: payload.text };
        navigator.share(shareData).catch(function (err) {
          if (err && err.name === 'AbortError') return;
          fallbackCopy(payload.text, btn);
        });
        return;
      }
      fallbackCopy(payload.text, btn);
    });
  }
  function fallbackCopy(text, btn) {
    var orig = btn.textContent;
    var okMsg = getMsg('shareCopied', 'Copied');
    var showOk = function () {
      btn.textContent = okMsg;
      setTimeout(function () { btn.textContent = getMsg('shareResult', orig); }, 1800);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(showOk).catch(function () { showManual(text); });
    } else {
      showManual(text);
    }
  }
  function showManual(text) {
    var box = document.getElementById('manualCopyBox');
    var area = document.getElementById('manualCopyArea') || document.getElementById('manualCopyInput');
    if (box && area) {
      area.value = text;
      box.hidden = false;
      area.focus();
      area.select();
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(initShareResult, 0); });
  else setTimeout(initShareResult, 0);
})();
