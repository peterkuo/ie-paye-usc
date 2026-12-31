'use strict';

// Single-engine Ireland Budget 2025-2026 PAYE, USC & PRSI Class A adapter.
// All statutory arithmetic is delegated to CalculatorKit.createCalculatorEngine(CalculatorDescriptor).
// Source of truth: tools/calculator-kit/descriptor.json -> calc-descriptor.js + calc-kit.js.

(function (root, factory) {
  const api = factory(root);
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  } else {
    Object.assign(root, api);
    root.iePayeUscCalc = api;
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, (root) => {
  const CK = (typeof module === 'object' && module.exports)
    ? require('./calc-kit.js')
    : root.CalculatorKit;
  const DESC = (typeof module === 'object' && module.exports)
    ? require('./calc-descriptor.js')
    : root.CalculatorDescriptor;

  if (!CK || !DESC) {
    throw new Error('ie-paye-usc: calc-kit.js and calc-descriptor.js must load before calc.js');
  }

  const engine = CK.createCalculatorEngine(DESC);

  const LAW_META = Object.freeze({
    region: DESC.LAW_META.region,
    taxYear: DESC.LAW_META.taxYear,
    effectiveFrom: DESC.LAW_META.effectiveFrom,
    effectiveTo: DESC.LAW_META.effectiveTo,
    reviewDue: DESC.LAW_META.reviewDue,
    authority: DESC.LAW_META.authority,
    officialUrl: DESC.LAW_META.officialUrl,
    currency: DESC.format.currency,
    timeZone: DESC.LAW_META.timeZone
  });

  const STORAGE_KEYS = Object.freeze({
    stateV1: 'ie-paye-usc.state.v1',
    stateV2: 'ie-paye-usc-state-v2',
    lang: 'ie-paye-usc.language'
  });

  const MAX_ANNUAL_CENTS = 100_000_000; // EUR 1,000,000.00
  const MAX_EXTRA_CREDITS_CENTS = 5_000_000; // EUR 50,000.00
  const DEFAULT_ANNUAL_CENTS = 5_500_000; // EUR 55,000.00

  const TAX_YEAR_DATES = Object.freeze({
    '2025': '2025-06-01',
    '2026': '2026-06-01'
  });

  function formatRateLabel(rateBps) {
    const n = Number(rateBps);
    const pct = n / 100;
    return `${Number.isInteger(pct) ? pct : pct.toFixed(1).replace(/\.0$/, '')}%`;
  }

  function buildTaxYearView(id, label, params) {
    const bands = params.uscBands.map(b => Object.freeze({
      limitCents: b.upTo === null ? Infinity : Number(b.upTo),
      rateBps: Number(b.rateNum),
      rateLabel: formatRateLabel(b.rateNum)
    }));
    return Object.freeze({
      id,
      label,
      stdRatePct: Number(params.stdRateBps) / 100,
      highRatePct: Number(params.highRateBps) / 100,
      uscExemptionCents: Number(params.uscExemptionCents),
      uscReducedCeilingCents: Number(params.uscReducedCeilingCents),
      uscBands: Object.freeze(bands)
    });
  }

  const TAX_YEARS = Object.freeze({
    '2026': buildTaxYearView('2026', 'Budget 2026', DESC.params.ie2026),
    '2025': buildTaxYearView('2025', 'Budget 2025', DESC.params.ie2025)
  });

  const FILING_STATUSES = Object.freeze(
    Object.fromEntries(
      Object.entries(DESC.params.ie2026.statusTable).map(([id, row]) => [
        id,
        Object.freeze({
          id,
          srcopCents: Number(row.srcopCents),
          personalCreditCents: Number(row.personalCreditCents),
          employeeCreditCents: Number(row.employeeCreditCents),
          spcccCents: Number(row.spcccCents)
        })
      ])
    )
  );

  const PRSI_RATES = Object.freeze(
    Object.fromEntries(
      Object.entries(DESC.params.ie2026.prsiTable).map(([key, row]) => [
        key,
        Object.freeze({
          key,
          bps: Number(row.bps),
          pctLabel: `${key}%`
        })
      ])
    )
  );

  const PERIOD_DIVISORS = Object.freeze({
    annual: 1,
    monthly: 12,
    fortnightly: 26,
    weekly: 52
  });

  function parseUtcDate(iso) {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(iso || ''));
    if (!m) return NaN;
    return Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  }

  function isReviewDue(nowInput = new Date()) {
    const d = nowInput instanceof Date ? nowInput : new Date(nowInput);
    if (Number.isNaN(d.getTime())) return false;
    const todayUtc = Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate());
    const dueUtc = parseUtcDate(LAW_META.reviewDue);
    return Number.isFinite(dueUtc) && todayUtc >= dueUtc;
  }

  function clampCents(val, fallback = 0, max = MAX_ANNUAL_CENTS) {
    const n = Number(val);
    if (!Number.isFinite(n)) return fallback;
    return Math.min(max, Math.max(0, Math.round(n)));
  }

  function eurosToCents(eurInput, fallbackCents = 0, maxCents = MAX_ANNUAL_CENTS) {
    if (eurInput === '' || eurInput === null || eurInput === undefined) return fallbackCents;
    const cleaned = String(eurInput).replace(/[€,\s]/g, '');
    if (!cleaned) return fallbackCents;
    const n = Number(cleaned);
    if (!Number.isFinite(n)) return fallbackCents;
    return clampCents(Math.round(n * 100), fallbackCents, maxCents);
  }

  function centsToEurInput(cents) {
    const n = Number(cents);
    if (!Number.isFinite(n) || n === 0) return '0';
    return CK.formatMinorToDecimalString(BigInt(Math.round(n)), 2, '.').replace(/\.00$/, '').replace(/(\.\d)0$/, '$1');
  }

  function tenthsToPctInput(pct) {
    const n = Number(pct);
    if (!Number.isFinite(n) || n === 0) return '0';
    const tenths = Math.round(n * 10);
    return CK.formatMinorToDecimalString(BigInt(tenths), 1, '.').replace(/\.0$/, '');
  }

  function normalizeConfig(input = {}) {
    const taxYear = Object.hasOwn(TAX_YEARS, String(input.taxYear)) ? String(input.taxYear) : '2026';
    const status = Object.hasOwn(FILING_STATUSES, input.status) ? input.status : 'single';
    const prsiKey = Object.hasOwn(PRSI_RATES, String(input.prsiKey)) ? String(input.prsiKey) : '4.35';
    const period = Object.hasOwn(PERIOD_DIVISORS, input.period) ? input.period : 'monthly';
    const annualGrossCents = clampCents(
      input.annualGrossCents !== undefined ? input.annualGrossCents : DEFAULT_ANNUAL_CENTS,
      DEFAULT_ANNUAL_CENTS
    );
    const pensionPct = Math.min(40, Math.max(0, Math.round((Number(input.pensionPct) || 0) * 10) / 10));
    const extraCreditsCents = clampCents(input.extraCreditsCents ?? 0, 0, MAX_EXTRA_CREDITS_CENTS);
    const medicalCard = Boolean(input.medicalCard);
    const prsiTaperCredit = input.prsiTaperCredit === undefined ? true : Boolean(input.prsiTaperCredit);
    const customSrcopCents = input.customSrcopCents !== undefined && input.customSrcopCents !== null && input.customSrcopCents !== ''
      ? clampCents(input.customSrcopCents, FILING_STATUSES[status].srcopCents, MAX_ANNUAL_CENTS)
      : null;
    return {
      taxYear,
      status,
      prsiKey,
      period,
      annualGrossCents,
      pensionPct,
      extraCreditsCents,
      medicalCard,
      prsiTaperCredit,
      customSrcopCents
    };
  }

  function buildUscBandsView(rawBreakdown, uscExempt) {
    if (uscExempt || !Array.isArray(rawBreakdown)) return [];
    const bands = [];
    for (const row of rawBreakdown) {
      const sliceCents = Number(row.taxable);
      if (sliceCents <= 0) continue;
      bands.push({
        fromCents: Number(row.scaledFrom),
        toCents: row.scaledUpTo === null ? Number(row.scaledFrom) + sliceCents : Number(row.scaledUpTo),
        rateBps: Number(row.rateNum),
        rateLabel: formatRateLabel(row.rateNum),
        sliceCents,
        taxCents: Number(row.charge)
      });
    }
    return bands;
  }

  function materializeResult(cfg, evalRes) {
    const out = evalRes.snapshot.outputs;
    const yearCfg = TAX_YEARS[cfg.taxYear];
    const statusCfg = FILING_STATUSES[cfg.status];
    const prsiRate = PRSI_RATES[cfg.prsiKey];

    const annual = {
      grossCents: Number(out.grossCents),
      pensionCents: Number(out.pensionCents),
      payeCents: Number(out.netPayeCents),
      uscCents: Number(out.uscCents),
      prsiCents: Number(out.prsiCents),
      totalDeductionsCents: Number(out.totalDeductionsCents),
      netCents: Number(out.netAnnualCents)
    };
    const monthly = {
      grossCents: Number(out.monthlyGrossCents),
      pensionCents: Number(out.monthlyPensionCents),
      payeCents: Number(out.monthlyPayeCents),
      uscCents: Number(out.monthlyUscCents),
      prsiCents: Number(out.monthlyPrsiCents),
      totalDeductionsCents: Number(out.monthlyTotalDeductionsCents),
      netCents: Number(out.monthlyNetCents)
    };
    const fortnightly = {
      grossCents: Number(out.fortnightlyGrossCents),
      pensionCents: Number(out.fortnightlyPensionCents),
      payeCents: Number(out.fortnightlyPayeCents),
      uscCents: Number(out.fortnightlyUscCents),
      prsiCents: Number(out.fortnightlyPrsiCents),
      totalDeductionsCents: Number(out.fortnightlyTotalDeductionsCents),
      netCents: Number(out.fortnightlyNetCents)
    };
    const weekly = {
      grossCents: Number(out.prsiWeeklyGrossCents),
      pensionCents: Number(out.weeklyPensionCents),
      payeCents: Number(out.weeklyPayeCents),
      uscCents: Number(out.weeklyUscCents),
      prsiCents: Number(out.weeklyPrsiCents),
      totalDeductionsCents: Number(out.weeklyTotalDeductionsCents),
      netCents: Number(out.weeklyNetCents)
    };

    const periods = { annual, monthly, fortnightly, weekly };
    const uscExempt = Boolean(out.uscExempt);
    const uscReduced = Boolean(out.uscReduced);
    const uscMarginalBps = Number(out.uscMarginalBps);
    const usc = {
      uscCents: annual.uscCents,
      exempt: uscExempt,
      reduced: uscReduced,
      bands: buildUscBandsView(out.uscBreakdown, uscExempt),
      marginalBps: uscMarginalBps
    };
    const prsiMarginalBps = Number(out.prsiMarginalBps);
    const prsi = {
      prsiCents: annual.prsiCents,
      weeklyGrossCents: weekly.grossCents,
      weeklyCreditCents: Number(out.prsiWeeklyCreditCents),
      subclass: String(out.prsiSubclass),
      marginalBps: prsiMarginalBps
    };

    const totalTaxCents = Number(out.totalTaxCents);
    const payeMarginalBps = Number(out.payeMarginalBps);
    const marginalRateBps = Number(out.marginalRateBps);
    const effectiveTaxRatePct = annual.grossCents > 0 ? (totalTaxCents / annual.grossCents) * 100 : 0;

    return {
      config: cfg,
      ruleSetId: evalRes.snapshot.ruleSetId,
      evaluationDate: evalRes.snapshot.evaluationDate,
      yearCfg,
      statusCfg,
      prsiRate,
      grossCents: annual.grossCents,
      pensionCents: annual.pensionCents,
      payeTaxableCents: Number(out.payeTaxableCents),
      srcopCents: Number(out.srcopCents),
      stdTaxableCents: Number(out.stdTaxableCents),
      highTaxableCents: Number(out.highTaxableCents),
      payeStdCents: Number(out.payeStdCents),
      payeHighCents: Number(out.payeHighCents),
      grossPayeCents: Number(out.grossPayeCents),
      baseCreditsCents: Number(out.baseCreditsCents),
      extraCreditsCents: Number(out.extraCreditsCents),
      totalCreditsCents: Number(out.totalCreditsCents),
      unusedCreditsCents: Number(out.unusedCreditsCents),
      payeCents: annual.payeCents,
      uscCents: annual.uscCents,
      usc,
      prsi,
      totalTaxCents,
      totalDeductionsCents: annual.totalDeductionsCents,
      netCents: annual.netCents,
      effectiveTaxRatePct,
      effectiveTaxRateBps: Number(out.effectiveTaxRateBps),
      marginalRatePct: marginalRateBps / 100,
      payeMarginalPct: payeMarginalBps / 100,
      uscMarginalPct: uscMarginalBps / 100,
      prsiMarginalPct: prsiMarginalBps / 100,
      periods,
      activePeriod: periods[cfg.period]
    };
  }

  function calculateTakeHome(input = {}) {
    const cfg = normalizeConfig(input);
    const rawInputs = {
      grossAnnualSalaryEur: centsToEurInput(cfg.annualGrossCents),
      status: cfg.status,
      prsiRatePct: cfg.prsiKey,
      pensionPct: tenthsToPctInput(cfg.pensionPct),
      extraCreditsEur: centsToEurInput(cfg.extraCreditsCents),
      customSrcopEur: cfg.customSrcopCents === null ? '' : centsToEurInput(cfg.customSrcopCents),
      medicalCard: cfg.medicalCard,
      prsiTaperCredit: cfg.prsiTaperCredit
    };
    const evalRes = engine.evaluate(rawInputs, { evaluationDate: TAX_YEAR_DATES[cfg.taxYear] });
    if (!evalRes.actionsAllowed) {
      throw new Error(`ie-paye-usc engine evaluation failed: ${evalRes.errorField} ${evalRes.reason}`);
    }
    return materializeResult(cfg, evalRes);
  }

  function calculateUsc(grossCents, yearCfg, medicalCard) {
    const yearId = yearCfg && yearCfg.id && Object.hasOwn(TAX_YEARS, yearCfg.id) ? yearCfg.id : '2026';
    return calculateTakeHome({
      taxYear: yearId,
      annualGrossCents: grossCents,
      medicalCard: Boolean(medicalCard)
    }).usc;
  }

  function calculatePrsi(grossCents, prsiRate, taperCreditEnabled) {
    const key = prsiRate && prsiRate.key && Object.hasOwn(PRSI_RATES, prsiRate.key) ? prsiRate.key : '4.35';
    return calculateTakeHome({
      annualGrossCents: grossCents,
      prsiKey: key,
      prsiTaperCredit: taperCreditEnabled === undefined ? true : Boolean(taperCreditEnabled)
    }).prsi;
  }

  function validateFieldStrict(fieldId, rawValue) {
    const spec = DESC.inputs.find(i => i.id === fieldId);
    if (!spec) return { status: 'invalid', value: null, reason: 'unknown-field' };
    return CK.parseFieldInput(spec, rawValue, DESC.format);
  }

  function evaluateStrict(raw = {}) {
    const taxYear = Object.hasOwn(TAX_YEARS, String(raw.taxYear)) ? String(raw.taxYear) : '2026';
    const status = Object.hasOwn(FILING_STATUSES, raw.status) ? raw.status : 'single';
    const prsiKey = Object.hasOwn(PRSI_RATES, String(raw.prsiKey)) ? String(raw.prsiKey) : '4.35';
    const period = Object.hasOwn(PERIOD_DIVISORS, raw.period) ? raw.period : 'monthly';
    const medicalCard = Boolean(raw.medicalCard);
    const prsiTaperCredit = raw.prsiTaperCredit === undefined ? true : Boolean(raw.prsiTaperCredit);

    const engineInput = {
      grossAnnualSalaryEur: raw.grossAnnualSalaryEur ?? '',
      status,
      prsiRatePct: prsiKey,
      pensionPct: raw.pensionPct ?? '0',
      extraCreditsEur: raw.extraCreditsEur ?? '0',
      customSrcopEur: raw.customSrcopEur ?? '',
      medicalCard,
      prsiTaperCredit
    };

    const errorsByField = {};
    for (const fId of ['grossAnnualSalaryEur', 'pensionPct', 'extraCreditsEur', 'customSrcopEur']) {
      const checked = validateFieldStrict(fId, engineInput[fId]);
      if (checked.status !== 'ok') {
        errorsByField[fId] = checked.reason || checked.status;
      }
    }

    const evalRes = engine.evaluate(engineInput, { evaluationDate: TAX_YEAR_DATES[taxYear] });
    if (!evalRes.actionsAllowed || Object.keys(errorsByField).length > 0) {
      return {
        ok: false,
        actionsAllowed: false,
        errorField: evalRes.errorField || Object.keys(errorsByField)[0] || null,
        reason: evalRes.reason || errorsByField[Object.keys(errorsByField)[0]] || 'invalid-input',
        errorsByField,
        result: null,
        config: null
      };
    }

    const out = evalRes.snapshot.outputs;
    const rawCustom = String(engineInput.customSrcopEur ?? '').trim();
    const cfg = {
      taxYear,
      status,
      prsiKey,
      period,
      annualGrossCents: Number(out.grossCents),
      pensionPct: Number(CK.parseFieldInput(DESC.inputs.find(i => i.id === 'pensionPct'), engineInput.pensionPct, DESC.format).value) / 10,
      extraCreditsCents: Number(out.extraCreditsCents),
      medicalCard,
      prsiTaperCredit,
      customSrcopCents: rawCustom === '' ? null : Number(out.srcopCents)
    };

    return {
      ok: true,
      actionsAllowed: true,
      errorField: null,
      reason: null,
      errorsByField,
      result: materializeResult(cfg, evalRes),
      config: cfg
    };
  }

  function cfgToDrafts(cfg) {
    return {
      grossAnnualSalaryEur: centsToEurInput(cfg.annualGrossCents),
      pensionPct: tenthsToPctInput(cfg.pensionPct),
      extraCreditsEur: centsToEurInput(cfg.extraCreditsCents),
      customSrcopEur: cfg.customSrcopCents === null ? '' : centsToEurInput(cfg.customSrcopCents)
    };
  }

  function buildV2State(cfg, revision = 1) {
    const clean = normalizeConfig(cfg);
    return {
      schemaVersion: 2,
      revision: Number.isInteger(revision) && revision >= 0 ? revision : 1,
      state: {
        taxYear: clean.taxYear,
        status: clean.status,
        prsiKey: clean.prsiKey,
        period: clean.period,
        grossAnnualSalaryEur: centsToEurInput(clean.annualGrossCents),
        pensionPct: tenthsToPctInput(clean.pensionPct),
        extraCreditsEur: centsToEurInput(clean.extraCreditsCents),
        medicalCard: clean.medicalCard,
        prsiTaperCredit: clean.prsiTaperCredit,
        customSrcopEur: clean.customSrcopCents === null ? '' : centsToEurInput(clean.customSrcopCents)
      }
    };
  }

  function isValidStateV2(doc) {
    if (!doc || typeof doc !== 'object' || Array.isArray(doc)) return false;
    if (doc.schemaVersion !== 2) return false;
    if (!Number.isInteger(doc.revision) || doc.revision < 0) return false;
    const s = doc.state;
    if (!s || typeof s !== 'object' || Array.isArray(s)) return false;
    if (!Object.hasOwn(TAX_YEARS, String(s.taxYear))) return false;
    if (!Object.hasOwn(FILING_STATUSES, s.status)) return false;
    if (!Object.hasOwn(PRSI_RATES, String(s.prsiKey))) return false;
    if (!Object.hasOwn(PERIOD_DIVISORS, s.period)) return false;
    if (typeof s.medicalCard !== 'boolean' || typeof s.prsiTaperCredit !== 'boolean') return false;
    return evaluateStrict(s).ok === true;
  }

  function migrateV1ToV2(v1Obj) {
    if (!v1Obj || typeof v1Obj !== 'object' || Array.isArray(v1Obj)) {
      throw new Error('Invalid v1 state object');
    }
    return buildV2State(normalizeConfig(v1Obj), 1);
  }

  function projectV2ToV1(doc) {
    if (!isValidStateV2(doc)) return { lossless: false, v1State: null };
    const checked = evaluateStrict(doc.state);
    if (!checked.ok) return { lossless: false, v1State: null };
    return {
      lossless: true,
      v1State: { ...checked.config }
    };
  }

  function loadPersistedState(storage, defaultCfg) {
    const fallback = normalizeConfig(defaultCfg);
    if (!storage) return { config: fallback, status: 'memory', revision: 0, preserveV2: false };

    let rawV2 = null;
    try {
      rawV2 = storage.getItem(STORAGE_KEYS.stateV2);
    } catch {
      return { config: fallback, status: 'storage-read-error', revision: 0, preserveV2: true };
    }

    if (rawV2 !== null) {
      let parsedV2;
      try {
        parsedV2 = JSON.parse(rawV2);
      } catch {
        return { config: fallback, status: 'corrupt-v2-preserved', revision: 0, preserveV2: true };
      }
      if (typeof parsedV2?.schemaVersion === 'number' && parsedV2.schemaVersion > 2) {
        return { config: fallback, status: 'unsupported-future-schema-preserved', revision: 0, preserveV2: true };
      }
      if (!isValidStateV2(parsedV2)) {
        return { config: fallback, status: 'invalid-v2-preserved', revision: 0, preserveV2: true };
      }
      return {
        config: evaluateStrict(parsedV2.state).config,
        status: 'already-v2',
        revision: parsedV2.revision,
        preserveV2: false
      };
    }

    let rawV1 = null;
    try {
      rawV1 = storage.getItem(STORAGE_KEYS.stateV1);
    } catch {
      return { config: fallback, status: 'storage-read-error', revision: 0, preserveV2: false };
    }
    if (rawV1 === null) {
      return { config: fallback, status: 'empty', revision: 0, preserveV2: false };
    }

    let parsedV1;
    try {
      parsedV1 = JSON.parse(rawV1);
    } catch {
      return { config: fallback, status: 'invalid-v1-preserved', revision: 0, preserveV2: false };
    }
    if (!parsedV1 || typeof parsedV1 !== 'object' || Array.isArray(parsedV1)) {
      return { config: fallback, status: 'invalid-v1-preserved', revision: 0, preserveV2: false };
    }

    const candidateV2 = migrateV1ToV2(parsedV1);
    if (!isValidStateV2(candidateV2)) {
      return { config: fallback, status: 'validation-failed-preserved', revision: 0, preserveV2: false };
    }
    const serialized = JSON.stringify(candidateV2);
    try {
      if (storage.getItem(STORAGE_KEYS.stateV2) === null) {
        storage.setItem(STORAGE_KEYS.stateV2, serialized);
        if (storage.getItem(STORAGE_KEYS.stateV2) === serialized) {
          return {
            config: evaluateStrict(candidateV2.state).config,
            status: 'migrated',
            revision: candidateV2.revision,
            preserveV2: false
          };
        }
      }
    } catch {
      return {
        config: evaluateStrict(candidateV2.state).config,
        status: 'storage-write-error-preserved',
        revision: 0,
        preserveV2: false
      };
    }
    return {
      config: evaluateStrict(candidateV2.state).config,
      status: 'migrated-memory',
      revision: candidateV2.revision,
      preserveV2: false
    };
  }

  function savePersistedState(storage, cfg, nextRevision, preserveV2 = false) {
    if (!storage || preserveV2) return false;
    const v2Doc = buildV2State(cfg, nextRevision);
    const projected = projectV2ToV1(v2Doc);
    try {
      storage.setItem(STORAGE_KEYS.stateV2, JSON.stringify(v2Doc));
      if (projected.lossless) {
        storage.setItem(STORAGE_KEYS.stateV1, JSON.stringify(projected.v1State));
      }
      return true;
    } catch {
      return false;
    }
  }

  return Object.freeze({
    LAW_META,
    STORAGE_KEYS,
    MAX_ANNUAL_CENTS,
    MAX_EXTRA_CREDITS_CENTS,
    DEFAULT_ANNUAL_CENTS,
    TAX_YEAR_DATES,
    TAX_YEARS,
    FILING_STATUSES,
    PRSI_RATES,
    PERIOD_DIVISORS,
    parseUtcDate,
    isReviewDue,
    clampCents,
    eurosToCents,
    centsToEurInput,
    tenthsToPctInput,
    normalizeConfig,
    calculateUsc,
    calculatePrsi,
    calculateTakeHome,
    validateFieldStrict,
    evaluateStrict,
    cfgToDrafts,
    buildV2State,
    isValidStateV2,
    migrateV1ToV2,
    projectV2ToV1,
    loadPersistedState,
    savePersistedState,
    engine
  });
});
