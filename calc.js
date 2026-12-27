'use strict';

// Ireland Budget 2025-2026 PAYE, USC & PRSI Class A calculation engine.
// All monetary amounts are stored and computed in integer euro cents (1 EUR = 100 cents).

const LAW_META = Object.freeze({
  region: 'IE',
  taxYear: '2025-2026',
  effectiveFrom: '2025-01-01',
  reviewDue: '2027-01-01',
  authority: 'Revenue Commissioners & Dept. of Social Protection (Ireland)',
  officialUrl: 'https://www.revenue.ie/en/personal-tax-credits-reliefs-and-exemptions/tax-relief-charts/index.aspx'
});

const MAX_ANNUAL_CENTS = 100_000_000; // EUR 1,000,000.00
const DEFAULT_ANNUAL_CENTS = 5_500_000; // EUR 55,000.00

const TAX_YEARS = Object.freeze({
  '2026': Object.freeze({
    id: '2026',
    label: 'Budget 2026',
    stdRatePct: 20,
    highRatePct: 40,
    uscExemptionCents: 1_300_000,
    uscReducedCeilingCents: 6_000_000,
    uscBands: Object.freeze([
      Object.freeze({ limitCents: 1_201_200, rateBps: 50, rateLabel: '0.5%' }),
      Object.freeze({ limitCents: 2_870_000, rateBps: 200, rateLabel: '2%' }),
      Object.freeze({ limitCents: 7_004_400, rateBps: 300, rateLabel: '3%' }),
      Object.freeze({ limitCents: Infinity, rateBps: 800, rateLabel: '8%' })
    ])
  }),
  '2025': Object.freeze({
    id: '2025',
    label: 'Budget 2025',
    stdRatePct: 20,
    highRatePct: 40,
    uscExemptionCents: 1_300_000,
    uscReducedCeilingCents: 6_000_000,
    uscBands: Object.freeze([
      Object.freeze({ limitCents: 1_201_200, rateBps: 50, rateLabel: '0.5%' }),
      Object.freeze({ limitCents: 2_738_200, rateBps: 200, rateLabel: '2%' }),
      Object.freeze({ limitCents: 7_004_400, rateBps: 300, rateLabel: '3%' }),
      Object.freeze({ limitCents: Infinity, rateBps: 800, rateLabel: '8%' })
    ])
  })
});

const FILING_STATUSES = Object.freeze({
  single: Object.freeze({
    id: 'single',
    srcopCents: 4_400_000,
    personalCreditCents: 200_000,
    employeeCreditCents: 200_000,
    spcccCents: 0
  }),
  singleParent: Object.freeze({
    id: 'singleParent',
    srcopCents: 4_800_000,
    personalCreditCents: 200_000,
    employeeCreditCents: 200_000,
    spcccCents: 190_000
  }),
  marriedOne: Object.freeze({
    id: 'marriedOne',
    srcopCents: 5_300_000,
    personalCreditCents: 400_000,
    employeeCreditCents: 200_000,
    spcccCents: 0
  }),
  marriedTwo: Object.freeze({
    id: 'marriedTwo',
    srcopCents: 5_300_000,
    personalCreditCents: 200_000,
    employeeCreditCents: 200_000,
    spcccCents: 0
  })
});

const PRSI_RATES = Object.freeze({
  '4.1': Object.freeze({ key: '4.1', bps: 410, pctLabel: '4.1%' }),
  '4.2': Object.freeze({ key: '4.2', bps: 420, pctLabel: '4.2%' }),
  '4.35': Object.freeze({ key: '4.35', bps: 435, pctLabel: '4.35%' }),
  '0': Object.freeze({ key: '0', bps: 0, pctLabel: '0%' })
});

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
  const extraCreditsCents = clampCents(input.extraCreditsCents ?? 0, 0, 5_000_000);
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

function calculateUsc(grossCents, yearCfg, medicalCard) {
  if (grossCents <= yearCfg.uscExemptionCents) {
    return { uscCents: 0, exempt: true, reduced: false, bands: [], marginalBps: 0 };
  }
  const reduced = Boolean(medicalCard && grossCents <= yearCfg.uscReducedCeilingCents);
  const activeBands = reduced
    ? [
        { limitCents: 1_201_200, rateBps: 50, rateLabel: '0.5%' },
        { limitCents: Infinity, rateBps: 200, rateLabel: '2%' }
      ]
    : yearCfg.uscBands;

  let prev = 0;
  let uscCents = 0;
  let marginalBps = 0;
  const bands = [];

  for (const b of activeBands) {
    if (grossCents <= prev) break;
    const upper = Number.isFinite(b.limitCents) ? Math.min(grossCents, b.limitCents) : grossCents;
    const sliceCents = Math.max(0, upper - prev);
    const taxCents = Math.round(sliceCents * b.rateBps / 10000);
    uscCents += taxCents;
    marginalBps = b.rateBps;
    bands.push({
      fromCents: prev,
      toCents: upper,
      rateBps: b.rateBps,
      rateLabel: b.rateLabel,
      sliceCents,
      taxCents
    });
    prev = b.limitCents;
  }

  return { uscCents, exempt: false, reduced, bands, marginalBps };
}

function calculatePrsi(grossCents, prsiRate, taperCreditEnabled) {
  if (prsiRate.bps === 0 || grossCents <= 0) {
    return { prsiCents: 0, weeklyGrossCents: Math.round(grossCents / 52), weeklyCreditCents: 0, subclass: 'Exempt', marginalBps: 0 };
  }
  const weeklyGrossCents = Math.round(grossCents / 52);
  if (weeklyGrossCents <= 35200) {
    return { prsiCents: 0, weeklyGrossCents, weeklyCreditCents: 0, subclass: 'A0', marginalBps: 0 };
  }
  if (taperCreditEnabled && weeklyGrossCents <= 42400) {
    const weeklyGrossPrsi = Math.round(weeklyGrossCents * prsiRate.bps / 10000);
    const excessOver35201 = Math.max(0, weeklyGrossCents - 35201);
    const weeklyCreditCents = Math.max(0, 1200 - Math.round(excessOver35201 / 6));
    const weeklyNetPrsi = Math.max(0, weeklyGrossPrsi - weeklyCreditCents);
    const prsiCents = weeklyNetPrsi * 52;
    return { prsiCents, weeklyGrossCents, weeklyCreditCents, subclass: 'AX', marginalBps: prsiRate.bps };
  }
  const prsiCents = Math.round(grossCents * prsiRate.bps / 10000);
  return { prsiCents, weeklyGrossCents, weeklyCreditCents: 0, subclass: 'A1', marginalBps: prsiRate.bps };
}

function scalePeriod(annual, divisor) {
  if (divisor === 1) return annual;
  const gross = Math.round(annual.grossCents / divisor);
  const pension = Math.round(annual.pensionCents / divisor);
  const paye = Math.round(annual.payeCents / divisor);
  const usc = Math.round(annual.uscCents / divisor);
  const prsi = Math.round(annual.prsiCents / divisor);
  const totalDeductions = pension + paye + usc + prsi;
  const net = Math.max(0, gross - totalDeductions);
  return { grossCents: gross, pensionCents: pension, payeCents: paye, uscCents: usc, prsiCents: prsi, totalDeductionsCents: totalDeductions, netCents: net };
}

function calculateTakeHome(input = {}) {
  const cfg = normalizeConfig(input);
  const yearCfg = TAX_YEARS[cfg.taxYear];
  const statusCfg = FILING_STATUSES[cfg.status];
  const prsiRate = PRSI_RATES[cfg.prsiKey];

  const grossCents = cfg.annualGrossCents;
  const pensionBps = Math.round(cfg.pensionPct * 100);
  const pensionCents = Math.round(grossCents * pensionBps / 10000);
  const payeTaxableCents = Math.max(0, grossCents - pensionCents);

  const srcopCents = cfg.customSrcopCents !== null ? cfg.customSrcopCents : statusCfg.srcopCents;
  const stdTaxableCents = Math.min(payeTaxableCents, srcopCents);
  const highTaxableCents = Math.max(0, payeTaxableCents - srcopCents);
  const payeStdCents = Math.round(stdTaxableCents * yearCfg.stdRatePct / 100);
  const payeHighCents = Math.round(highTaxableCents * yearCfg.highRatePct / 100);
  const grossPayeCents = payeStdCents + payeHighCents;

  const baseCreditsCents = statusCfg.personalCreditCents + statusCfg.employeeCreditCents + statusCfg.spcccCents;
  const totalCreditsCents = baseCreditsCents + cfg.extraCreditsCents;
  const payeCents = Math.max(0, grossPayeCents - totalCreditsCents);
  const unusedCreditsCents = Math.max(0, totalCreditsCents - grossPayeCents);

  const usc = calculateUsc(grossCents, yearCfg, cfg.medicalCard);
  const prsi = calculatePrsi(grossCents, prsiRate, cfg.prsiTaperCredit);

  const totalTaxCents = payeCents + usc.uscCents + prsi.prsiCents;
  const totalDeductionsCents = totalTaxCents + pensionCents;
  const netCents = Math.max(0, grossCents - totalDeductionsCents);

  const payeMarginalBps = payeCents === 0 && grossPayeCents < totalCreditsCents
    ? 0
    : (payeTaxableCents > srcopCents ? 4000 : 2000);
  const marginalRateBps = grossCents > 0 ? payeMarginalBps + usc.marginalBps + prsi.marginalBps : 0;
  const effectiveTaxRatePct = grossCents > 0 ? (totalTaxCents / grossCents) * 100 : 0;

  const annual = {
    grossCents,
    pensionCents,
    payeCents,
    uscCents: usc.uscCents,
    prsiCents: prsi.prsiCents,
    totalDeductionsCents,
    netCents
  };

  const periods = {
    annual,
    monthly: scalePeriod(annual, 12),
    fortnightly: scalePeriod(annual, 26),
    weekly: scalePeriod(annual, 52)
  };

  return {
    config: cfg,
    yearCfg,
    statusCfg,
    prsiRate,
    grossCents,
    pensionCents,
    payeTaxableCents,
    srcopCents,
    stdTaxableCents,
    highTaxableCents,
    payeStdCents,
    payeHighCents,
    grossPayeCents,
    baseCreditsCents,
    extraCreditsCents: cfg.extraCreditsCents,
    totalCreditsCents,
    unusedCreditsCents,
    payeCents,
    uscCents: usc.uscCents,
    usc,
    prsi,
    totalTaxCents,
    totalDeductionsCents,
    netCents,
    effectiveTaxRatePct,
    marginalRatePct: marginalRateBps / 100,
    payeMarginalPct: payeMarginalBps / 100,
    uscMarginalPct: usc.marginalBps / 100,
    prsiMarginalPct: prsi.marginalBps / 100,
    periods,
    activePeriod: periods[cfg.period]
  };
}

if (typeof module !== 'undefined') {
  module.exports = {
    LAW_META,
    MAX_ANNUAL_CENTS,
    DEFAULT_ANNUAL_CENTS,
    TAX_YEARS,
    FILING_STATUSES,
    PRSI_RATES,
    PERIOD_DIVISORS,
    parseUtcDate,
    isReviewDue,
    clampCents,
    eurosToCents,
    normalizeConfig,
    calculateUsc,
    calculatePrsi,
    calculateTakeHome
  };
}
