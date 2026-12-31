'use strict';
// Auto-generated calculator-kit descriptor payload for classic script & CommonJS adapters.
(function (root) {
  const descriptor = Object.freeze({
  "schemaVersion": "1.0.0",
  "id": "ie-paye-usc",
  "revision": "1.0.0",
  "mode": "production",
  "templates": [
    "A"
  ],
  "crossPeriodPolicy": "eventDate",
  "LAW_META": {
    "region": "IE",
    "jurisdiction": "IE-National",
    "taxYear": "2026",
    "effectiveFrom": "2026-01-01",
    "effectiveTo": "2026-12-31",
    "reviewDue": "2027-01-15",
    "authority": "Office of the Revenue Commissioners & Dept. of Social Protection (Ireland)",
    "officialUrl": "https://www.revenue.ie/en/personal-tax-credits-reliefs-and-exemptions/tax-relief-charts/index.aspx",
    "checkedAt": "2026-12-31",
    "timeZone": "Europe/Dublin",
    "sources": [
      "Revenue.ie — Tax Rates, Bands and Reliefs 2026 (20% €44,000 Single Cut-Off, €2,000 Personal + €2,000 PAYE Credits)",
      "Revenue.ie — Universal Social Charge (USC) 2026 Rates (€28,700 2% Ceiling) & Class A PRSI 2026 (4.2% -> 4.35% Oct 1)",
      "Budget 2025 historical table preserved for cross-year comparison (USC 2% ceiling €27,382; PRSI 4.1% Jan–Sep 2025)"
    ],
    "exclusions": [
      "Excludes BIK (company car), bursaries, self-employed Schedule D / Class S PRSI, dividends, and rental income"
    ],
    "assumptions": [
      "Employee PAYE income in Republic of Ireland (EUR), rounded half-up to integer euro cents; pension relief reduces PAYE taxable pay only, not USC or PRSI"
    ]
  },
  "ruleSets": [
    {
      "id": "ie-budget-2025",
      "from": "2025-01-01",
      "toExclusive": "2026-01-01",
      "paramsRef": "ie2025"
    },
    {
      "id": "ie-budget-2026",
      "from": "2026-01-01",
      "toExclusive": "2027-01-01",
      "paramsRef": "ie2026"
    }
  ],
  "format": {
    "currency": "EUR",
    "moneyDigits": 2,
    "decimal": ".",
    "group": ",",
    "date": "YYYY-MM-DD",
    "rounding": "HALF_UP"
  },
  "inputs": [
    {
      "id": "grossAnnualSalaryEur",
      "type": "money",
      "min": "0",
      "max": "100000000",
      "default": "55000",
      "allowGrouping": true,
      "privacy": "private",
      "required": true
    },
    {
      "id": "status",
      "type": "enum",
      "options": [
        "single",
        "singleParent",
        "marriedOne",
        "marriedTwo"
      ],
      "default": "single",
      "privacy": "private",
      "required": true
    },
    {
      "id": "prsiRatePct",
      "type": "enum",
      "options": [
        "4.35",
        "4.2",
        "4.1",
        "0"
      ],
      "default": "4.35",
      "privacy": "private",
      "required": true
    },
    {
      "id": "pensionPct",
      "type": "decimal",
      "scale": 1,
      "min": "0",
      "max": "400",
      "default": "0",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "extraCreditsEur",
      "type": "money",
      "min": "0",
      "max": "5000000",
      "default": "0",
      "allowGrouping": true,
      "privacy": "private",
      "required": true
    },
    {
      "id": "customSrcopEur",
      "type": "money",
      "min": "0",
      "max": "100000000",
      "default": "",
      "emptyValue": "-1",
      "allowGrouping": true,
      "privacy": "private",
      "required": false
    },
    {
      "id": "medicalCard",
      "type": "boolean",
      "default": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "prsiTaperCredit",
      "type": "boolean",
      "default": true,
      "privacy": "private",
      "required": true
    }
  ],
  "presets": [
    {
      "id": "sample-55k",
      "kind": "synthetic",
      "values": {
        "grossAnnualSalaryEur": "55000",
        "status": "single",
        "prsiRatePct": "4.35",
        "pensionPct": "0",
        "extraCreditsEur": "0",
        "customSrcopEur": "",
        "medicalCard": false,
        "prsiTaperCredit": true
      }
    },
    {
      "id": "cutoff-44k",
      "kind": "synthetic",
      "values": {
        "grossAnnualSalaryEur": "44000",
        "status": "single",
        "prsiRatePct": "4.2",
        "pensionPct": "0",
        "extraCreditsEur": "0",
        "customSrcopEur": "",
        "medicalCard": false,
        "prsiTaperCredit": true
      }
    },
    {
      "id": "higher-80k",
      "kind": "synthetic",
      "values": {
        "grossAnnualSalaryEur": "80000",
        "status": "single",
        "prsiRatePct": "4.35",
        "pensionPct": "0",
        "extraCreditsEur": "0",
        "customSrcopEur": "",
        "medicalCard": false,
        "prsiTaperCredit": true
      }
    }
  ],
  "params": {
    "ie2025": {
      "yearId": "2025",
      "stdRateBps": "2000",
      "highRateBps": "4000",
      "uscExemptionCents": "1300000",
      "uscReducedCeilingCents": "6000000",
      "uscBands": [
        {
          "upTo": "1201200",
          "rateNum": "50"
        },
        {
          "upTo": "2738200",
          "rateNum": "200"
        },
        {
          "upTo": "7004400",
          "rateNum": "300"
        },
        {
          "upTo": null,
          "rateNum": "800"
        }
      ],
      "uscReducedBands": [
        {
          "upTo": "1201200",
          "rateNum": "50"
        },
        {
          "upTo": null,
          "rateNum": "200"
        }
      ],
      "statusTable": {
        "single": {
          "srcopCents": "4400000",
          "personalCreditCents": "200000",
          "employeeCreditCents": "200000",
          "spcccCents": "0",
          "baseCreditsCents": "400000"
        },
        "singleParent": {
          "srcopCents": "4800000",
          "personalCreditCents": "200000",
          "employeeCreditCents": "200000",
          "spcccCents": "190000",
          "baseCreditsCents": "590000"
        },
        "marriedOne": {
          "srcopCents": "5300000",
          "personalCreditCents": "400000",
          "employeeCreditCents": "200000",
          "spcccCents": "0",
          "baseCreditsCents": "600000"
        },
        "marriedTwo": {
          "srcopCents": "5300000",
          "personalCreditCents": "200000",
          "employeeCreditCents": "200000",
          "spcccCents": "0",
          "baseCreditsCents": "400000"
        }
      },
      "prsiTable": {
        "0": {
          "bps": "0"
        },
        "4.35": {
          "bps": "435"
        },
        "4.2": {
          "bps": "420"
        },
        "4.1": {
          "bps": "410"
        }
      },
      "prsiA0WeeklyLimitCents": "35200",
      "prsiAxWeeklyLimitCents": "42400",
      "prsiAxExcessBaseCents": "35201",
      "prsiAxMaxCreditCents": "1200"
    },
    "ie2026": {
      "yearId": "2026",
      "stdRateBps": "2000",
      "highRateBps": "4000",
      "uscExemptionCents": "1300000",
      "uscReducedCeilingCents": "6000000",
      "uscBands": [
        {
          "upTo": "1201200",
          "rateNum": "50"
        },
        {
          "upTo": "2870000",
          "rateNum": "200"
        },
        {
          "upTo": "7004400",
          "rateNum": "300"
        },
        {
          "upTo": null,
          "rateNum": "800"
        }
      ],
      "uscReducedBands": [
        {
          "upTo": "1201200",
          "rateNum": "50"
        },
        {
          "upTo": null,
          "rateNum": "200"
        }
      ],
      "statusTable": {
        "single": {
          "srcopCents": "4400000",
          "personalCreditCents": "200000",
          "employeeCreditCents": "200000",
          "spcccCents": "0",
          "baseCreditsCents": "400000"
        },
        "singleParent": {
          "srcopCents": "4800000",
          "personalCreditCents": "200000",
          "employeeCreditCents": "200000",
          "spcccCents": "190000",
          "baseCreditsCents": "590000"
        },
        "marriedOne": {
          "srcopCents": "5300000",
          "personalCreditCents": "400000",
          "employeeCreditCents": "200000",
          "spcccCents": "0",
          "baseCreditsCents": "600000"
        },
        "marriedTwo": {
          "srcopCents": "5300000",
          "personalCreditCents": "200000",
          "employeeCreditCents": "200000",
          "spcccCents": "0",
          "baseCreditsCents": "400000"
        }
      },
      "prsiTable": {
        "0": {
          "bps": "0"
        },
        "4.35": {
          "bps": "435"
        },
        "4.2": {
          "bps": "420"
        },
        "4.1": {
          "bps": "410"
        }
      },
      "prsiA0WeeklyLimitCents": "35200",
      "prsiAxWeeklyLimitCents": "42400",
      "prsiAxExcessBaseCents": "35201",
      "prsiAxMaxCreditCents": "1200"
    }
  },
  "nodes": [
    {
      "id": "grossCents",
      "op": "round.clamp",
      "args": [
        "$in.grossAnnualSalaryEur"
      ],
      "hardMin": {
        "minor": "0"
      },
      "hardMax": {
        "minor": "100000000"
      },
      "errorField": "grossAnnualSalaryEur"
    },
    {
      "id": "pensionTenths",
      "op": "round.clamp",
      "args": [
        "$in.pensionPct"
      ],
      "hardMin": {
        "int": "0"
      },
      "hardMax": {
        "int": "400"
      },
      "errorField": "pensionPct"
    },
    {
      "id": "pensionBps",
      "op": "math.mul",
      "args": [
        "$n.pensionTenths",
        {
          "int": "10"
        }
      ]
    },
    {
      "id": "pensionCents",
      "op": "math.mulDivRound",
      "args": [
        "$n.grossCents",
        "$n.pensionBps",
        {
          "int": "10000"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "rawPayeTaxableCents",
      "op": "math.sub",
      "args": [
        "$n.grossCents",
        "$n.pensionCents"
      ]
    },
    {
      "id": "payeTaxableCents",
      "op": "math.max",
      "args": [
        {
          "minor": "0"
        },
        "$n.rawPayeTaxableCents"
      ]
    },
    {
      "id": "statusSrcopCents",
      "op": "lookup.exact",
      "args": [
        "$p.statusTable",
        "$in.status"
      ],
      "field": "srcopCents"
    },
    {
      "id": "baseCreditsCents",
      "op": "lookup.exact",
      "args": [
        "$p.statusTable",
        "$in.status"
      ],
      "field": "baseCreditsCents"
    },
    {
      "id": "extraCreditsCents",
      "op": "round.clamp",
      "args": [
        "$in.extraCreditsEur"
      ],
      "hardMin": {
        "minor": "0"
      },
      "hardMax": {
        "minor": "5000000"
      },
      "errorField": "extraCreditsEur"
    },
    {
      "id": "hasCustomSrcop",
      "op": "logic.gte",
      "args": [
        "$in.customSrcopEur",
        {
          "minor": "0"
        }
      ],
      "errorField": "customSrcopEur"
    },
    {
      "id": "srcopCents",
      "op": "logic.if",
      "args": [
        "$n.hasCustomSrcop",
        "$in.customSrcopEur",
        "$n.statusSrcopCents"
      ],
      "errorField": "customSrcopEur"
    },
    {
      "id": "stdTaxableCents",
      "op": "math.min",
      "args": [
        "$n.payeTaxableCents",
        "$n.srcopCents"
      ]
    },
    {
      "id": "rawHighTaxableCents",
      "op": "math.sub",
      "args": [
        "$n.payeTaxableCents",
        "$n.srcopCents"
      ]
    },
    {
      "id": "highTaxableCents",
      "op": "math.max",
      "args": [
        {
          "minor": "0"
        },
        "$n.rawHighTaxableCents"
      ]
    },
    {
      "id": "payeStdCents",
      "op": "math.mulDivRound",
      "args": [
        "$n.stdTaxableCents",
        "$p.stdRateBps",
        {
          "int": "10000"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "payeHighCents",
      "op": "math.mulDivRound",
      "args": [
        "$n.highTaxableCents",
        "$p.highRateBps",
        {
          "int": "10000"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "grossPayeCents",
      "op": "math.add",
      "args": [
        "$n.payeStdCents",
        "$n.payeHighCents"
      ]
    },
    {
      "id": "totalCreditsCents",
      "op": "math.add",
      "args": [
        "$n.baseCreditsCents",
        "$n.extraCreditsCents"
      ]
    },
    {
      "id": "rawNetPayeCents",
      "op": "math.sub",
      "args": [
        "$n.grossPayeCents",
        "$n.totalCreditsCents"
      ]
    },
    {
      "id": "payeCents",
      "op": "math.max",
      "args": [
        {
          "minor": "0"
        },
        "$n.rawNetPayeCents"
      ]
    },
    {
      "id": "rawUnusedCreditsCents",
      "op": "math.sub",
      "args": [
        "$n.totalCreditsCents",
        "$n.grossPayeCents"
      ]
    },
    {
      "id": "unusedCreditsCents",
      "op": "math.max",
      "args": [
        {
          "minor": "0"
        },
        "$n.rawUnusedCreditsCents"
      ]
    },
    {
      "id": "isUscExempt",
      "op": "logic.lte",
      "args": [
        "$n.grossCents",
        "$p.uscExemptionCents"
      ]
    },
    {
      "id": "isWithinUscReducedCeiling",
      "op": "logic.lte",
      "args": [
        "$n.grossCents",
        "$p.uscReducedCeilingCents"
      ]
    },
    {
      "id": "isUscReducedActive",
      "op": "logic.and",
      "args": [
        "$in.medicalCard",
        "$n.isWithinUscReducedCeiling"
      ]
    },
    {
      "id": "isUscReduced",
      "op": "logic.and",
      "args": [
        {
          "literal": true
        },
        "$n.isUscReducedActive"
      ]
    },
    {
      "id": "notUscExempt",
      "op": "logic.not",
      "args": [
        "$n.isUscExempt"
      ]
    },
    {
      "id": "uscReducedApplied",
      "op": "logic.and",
      "args": [
        "$n.notUscExempt",
        "$n.isUscReduced"
      ]
    },
    {
      "id": "uscStandardCalc",
      "op": "tier.progressive",
      "args": [
        "$n.grossCents",
        "$p.uscBands"
      ],
      "rateDenominator": 10000,
      "roundAt": "perTier",
      "rounding": "HALF_UP"
    },
    {
      "id": "uscReducedCalc",
      "op": "tier.progressive",
      "args": [
        "$n.grossCents",
        "$p.uscReducedBands"
      ],
      "rateDenominator": 10000,
      "roundAt": "perTier",
      "rounding": "HALF_UP"
    },
    {
      "id": "uscNonExemptCents",
      "op": "logic.if",
      "args": [
        "$n.uscReducedApplied",
        "$n.uscReducedCalc",
        "$n.uscStandardCalc"
      ]
    },
    {
      "id": "uscCents",
      "op": "logic.if",
      "args": [
        "$n.isUscExempt",
        {
          "minor": "0"
        },
        "$n.uscNonExemptCents"
      ]
    },
    {
      "id": "uscNonExemptMarginalBps",
      "op": "logic.if",
      "args": [
        "$n.uscReducedApplied",
        "$n.uscReducedCalc.marginalRateNum",
        "$n.uscStandardCalc.marginalRateNum"
      ]
    },
    {
      "id": "uscMarginalBps",
      "op": "logic.if",
      "args": [
        "$n.isUscExempt",
        {
          "int": "0"
        },
        "$n.uscNonExemptMarginalBps"
      ]
    },
    {
      "id": "uscActiveBreakdown",
      "op": "logic.if",
      "args": [
        "$n.uscReducedApplied",
        "$n.uscReducedCalc.breakdown",
        "$n.uscStandardCalc.breakdown"
      ]
    },
    {
      "id": "prsiBps",
      "op": "lookup.exact",
      "args": [
        "$p.prsiTable",
        "$in.prsiRatePct"
      ],
      "field": "bps"
    },
    {
      "id": "isPrsiBpsZero",
      "op": "logic.eq",
      "args": [
        "$n.prsiBps",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "isGrossZero",
      "op": "logic.lte",
      "args": [
        "$n.grossCents",
        {
          "minor": "0"
        }
      ]
    },
    {
      "id": "isPrsiExempt",
      "op": "logic.or",
      "args": [
        "$n.isPrsiBpsZero",
        "$n.isGrossZero"
      ]
    },
    {
      "id": "notPrsiExempt",
      "op": "logic.not",
      "args": [
        "$n.isPrsiExempt"
      ]
    },
    {
      "id": "weeklyGrossCents",
      "op": "math.divRound",
      "args": [
        "$n.grossCents",
        {
          "int": "52"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "isWeeklyA0Limit",
      "op": "logic.lte",
      "args": [
        "$n.weeklyGrossCents",
        "$p.prsiA0WeeklyLimitCents"
      ]
    },
    {
      "id": "isPrsiA0",
      "op": "logic.and",
      "args": [
        "$n.notPrsiExempt",
        "$n.isWeeklyA0Limit"
      ]
    },
    {
      "id": "notPrsiA0",
      "op": "logic.not",
      "args": [
        "$n.isPrsiA0"
      ]
    },
    {
      "id": "isWeeklyAxLimit",
      "op": "logic.lte",
      "args": [
        "$n.weeklyGrossCents",
        "$p.prsiAxWeeklyLimitCents"
      ]
    },
    {
      "id": "isPrsiAx",
      "op": "logic.and",
      "args": [
        "$n.notPrsiExempt",
        "$n.notPrsiA0",
        "$in.prsiTaperCredit",
        "$n.isWeeklyAxLimit"
      ]
    },
    {
      "id": "weeklyGrossPrsiCents",
      "op": "math.mulDivRound",
      "args": [
        "$n.weeklyGrossCents",
        "$n.prsiBps",
        {
          "int": "10000"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "rawAxExcessCents",
      "op": "math.sub",
      "args": [
        "$n.weeklyGrossCents",
        "$p.prsiAxExcessBaseCents"
      ]
    },
    {
      "id": "axExcessCents",
      "op": "math.max",
      "args": [
        {
          "minor": "0"
        },
        "$n.rawAxExcessCents"
      ]
    },
    {
      "id": "axCreditReductionCents",
      "op": "math.divRound",
      "args": [
        "$n.axExcessCents",
        {
          "int": "6"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "rawAxWeeklyCreditCents",
      "op": "math.sub",
      "args": [
        "$p.prsiAxMaxCreditCents",
        "$n.axCreditReductionCents"
      ]
    },
    {
      "id": "axWeeklyCreditCents",
      "op": "math.max",
      "args": [
        {
          "minor": "0"
        },
        "$n.rawAxWeeklyCreditCents"
      ]
    },
    {
      "id": "rawWeeklyNetPrsiCents",
      "op": "math.sub",
      "args": [
        "$n.weeklyGrossPrsiCents",
        "$n.axWeeklyCreditCents"
      ]
    },
    {
      "id": "weeklyNetPrsiCents",
      "op": "math.max",
      "args": [
        {
          "minor": "0"
        },
        "$n.rawWeeklyNetPrsiCents"
      ]
    },
    {
      "id": "prsiAxAnnualCents",
      "op": "math.mul",
      "args": [
        "$n.weeklyNetPrsiCents",
        {
          "int": "52"
        }
      ]
    },
    {
      "id": "prsiA1AnnualCents",
      "op": "math.mulDivRound",
      "args": [
        "$n.grossCents",
        "$n.prsiBps",
        {
          "int": "10000"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "prsiNonA0Cents",
      "op": "logic.if",
      "args": [
        "$n.isPrsiAx",
        "$n.prsiAxAnnualCents",
        "$n.prsiA1AnnualCents"
      ]
    },
    {
      "id": "prsiNonExemptCents",
      "op": "logic.if",
      "args": [
        "$n.isPrsiA0",
        {
          "minor": "0"
        },
        "$n.prsiNonA0Cents"
      ]
    },
    {
      "id": "prsiCents",
      "op": "logic.if",
      "args": [
        "$n.isPrsiExempt",
        {
          "minor": "0"
        },
        "$n.prsiNonExemptCents"
      ]
    },
    {
      "id": "prsiWeeklyCreditCents",
      "op": "logic.if",
      "args": [
        "$n.isPrsiAx",
        "$n.axWeeklyCreditCents",
        {
          "minor": "0"
        }
      ]
    },
    {
      "id": "prsiSubclassNonA0",
      "op": "logic.if",
      "args": [
        "$n.isPrsiAx",
        {
          "literal": "AX"
        },
        {
          "literal": "A1"
        }
      ]
    },
    {
      "id": "prsiSubclassNonExempt",
      "op": "logic.if",
      "args": [
        "$n.isPrsiA0",
        {
          "literal": "A0"
        },
        "$n.prsiSubclassNonA0"
      ]
    },
    {
      "id": "prsiSubclass",
      "op": "logic.if",
      "args": [
        "$n.isPrsiExempt",
        {
          "literal": "Exempt"
        },
        "$n.prsiSubclassNonExempt"
      ]
    },
    {
      "id": "prsiMarginalNonExemptBps",
      "op": "logic.if",
      "args": [
        "$n.isPrsiA0",
        {
          "int": "0"
        },
        "$n.prsiBps"
      ]
    },
    {
      "id": "prsiMarginalBps",
      "op": "logic.if",
      "args": [
        "$n.isPrsiExempt",
        {
          "int": "0"
        },
        "$n.prsiMarginalNonExemptBps"
      ]
    },
    {
      "id": "taxSub1",
      "op": "math.add",
      "args": [
        "$n.payeCents",
        "$n.uscCents"
      ]
    },
    {
      "id": "totalTaxCents",
      "op": "math.add",
      "args": [
        "$n.taxSub1",
        "$n.prsiCents"
      ]
    },
    {
      "id": "totalDeductionsCents",
      "op": "math.add",
      "args": [
        "$n.totalTaxCents",
        "$n.pensionCents"
      ]
    },
    {
      "id": "rawNetAnnualCents",
      "op": "math.sub",
      "args": [
        "$n.grossCents",
        "$n.totalDeductionsCents"
      ]
    },
    {
      "id": "netAnnualCents",
      "op": "math.max",
      "args": [
        {
          "minor": "0"
        },
        "$n.rawNetAnnualCents"
      ]
    },
    {
      "id": "isPayeZero",
      "op": "logic.eq",
      "args": [
        "$n.payeCents",
        {
          "minor": "0"
        }
      ]
    },
    {
      "id": "isGrossPayeBelowCredits",
      "op": "logic.lt",
      "args": [
        "$n.grossPayeCents",
        "$n.totalCreditsCents"
      ]
    },
    {
      "id": "isPayeShieldedByCredits",
      "op": "logic.and",
      "args": [
        "$n.isPayeZero",
        "$n.isGrossPayeBelowCredits"
      ]
    },
    {
      "id": "isPayeAboveSrcop",
      "op": "logic.gt",
      "args": [
        "$n.payeTaxableCents",
        "$n.srcopCents"
      ]
    },
    {
      "id": "payeUnshieldedMarginalBps",
      "op": "logic.if",
      "args": [
        "$n.isPayeAboveSrcop",
        "$p.highRateBps",
        "$p.stdRateBps"
      ]
    },
    {
      "id": "payeMarginalBps",
      "op": "logic.if",
      "args": [
        "$n.isPayeShieldedByCredits",
        {
          "int": "0"
        },
        "$n.payeUnshieldedMarginalBps"
      ]
    },
    {
      "id": "marginalSub1",
      "op": "math.add",
      "args": [
        "$n.payeMarginalBps",
        "$n.uscMarginalBps"
      ]
    },
    {
      "id": "marginalSumBps",
      "op": "math.add",
      "args": [
        "$n.marginalSub1",
        "$n.prsiMarginalBps"
      ]
    },
    {
      "id": "isGrossPositive",
      "op": "logic.gt",
      "args": [
        "$n.grossCents",
        {
          "minor": "0"
        }
      ]
    },
    {
      "id": "marginalRateBps",
      "op": "logic.if",
      "args": [
        "$n.isGrossPositive",
        "$n.marginalSumBps",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "effRateDivisor",
      "op": "logic.if",
      "args": [
        "$n.isGrossPositive",
        "$n.grossCents",
        {
          "minor": "1"
        }
      ]
    },
    {
      "id": "rawEffRateBps",
      "op": "math.mulDivRound",
      "args": [
        "$n.totalTaxCents",
        {
          "int": "10000"
        },
        "$n.effRateDivisor"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "effectiveTaxRateBps",
      "op": "logic.if",
      "args": [
        "$n.isGrossPositive",
        "$n.rawEffRateBps",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "monthlyGrossCents",
      "op": "math.divRound",
      "args": [
        "$n.grossCents",
        {
          "int": "12"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "monthlyPensionCents",
      "op": "math.divRound",
      "args": [
        "$n.pensionCents",
        {
          "int": "12"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "monthlyPayeCents",
      "op": "math.divRound",
      "args": [
        "$n.payeCents",
        {
          "int": "12"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "monthlyUscCents",
      "op": "math.divRound",
      "args": [
        "$n.uscCents",
        {
          "int": "12"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "monthlyPrsiCents",
      "op": "math.divRound",
      "args": [
        "$n.prsiCents",
        {
          "int": "12"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "monthlyDedSub1",
      "op": "math.add",
      "args": [
        "$n.monthlyPensionCents",
        "$n.monthlyPayeCents"
      ]
    },
    {
      "id": "monthlyDedSub2",
      "op": "math.add",
      "args": [
        "$n.monthlyUscCents",
        "$n.monthlyPrsiCents"
      ]
    },
    {
      "id": "monthlyTotalDeductionsCents",
      "op": "math.add",
      "args": [
        "$n.monthlyDedSub1",
        "$n.monthlyDedSub2"
      ]
    },
    {
      "id": "rawMonthlyNetCents",
      "op": "math.sub",
      "args": [
        "$n.monthlyGrossCents",
        "$n.monthlyTotalDeductionsCents"
      ]
    },
    {
      "id": "monthlyNetCents",
      "op": "math.max",
      "args": [
        {
          "minor": "0"
        },
        "$n.rawMonthlyNetCents"
      ]
    },
    {
      "id": "fortnightlyGrossCents",
      "op": "math.divRound",
      "args": [
        "$n.grossCents",
        {
          "int": "26"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "fortnightlyPensionCents",
      "op": "math.divRound",
      "args": [
        "$n.pensionCents",
        {
          "int": "26"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "fortnightlyPayeCents",
      "op": "math.divRound",
      "args": [
        "$n.payeCents",
        {
          "int": "26"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "fortnightlyUscCents",
      "op": "math.divRound",
      "args": [
        "$n.uscCents",
        {
          "int": "26"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "fortnightlyPrsiCents",
      "op": "math.divRound",
      "args": [
        "$n.prsiCents",
        {
          "int": "26"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "fortnightlyDedSub1",
      "op": "math.add",
      "args": [
        "$n.fortnightlyPensionCents",
        "$n.fortnightlyPayeCents"
      ]
    },
    {
      "id": "fortnightlyDedSub2",
      "op": "math.add",
      "args": [
        "$n.fortnightlyUscCents",
        "$n.fortnightlyPrsiCents"
      ]
    },
    {
      "id": "fortnightlyTotalDeductionsCents",
      "op": "math.add",
      "args": [
        "$n.fortnightlyDedSub1",
        "$n.fortnightlyDedSub2"
      ]
    },
    {
      "id": "rawFortnightlyNetCents",
      "op": "math.sub",
      "args": [
        "$n.fortnightlyGrossCents",
        "$n.fortnightlyTotalDeductionsCents"
      ]
    },
    {
      "id": "fortnightlyNetCents",
      "op": "math.max",
      "args": [
        {
          "minor": "0"
        },
        "$n.rawFortnightlyNetCents"
      ]
    },
    {
      "id": "weeklyPensionCents",
      "op": "math.divRound",
      "args": [
        "$n.pensionCents",
        {
          "int": "52"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "weeklyPayeCents",
      "op": "math.divRound",
      "args": [
        "$n.payeCents",
        {
          "int": "52"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "weeklyUscCents",
      "op": "math.divRound",
      "args": [
        "$n.uscCents",
        {
          "int": "52"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "weeklyPrsiCents",
      "op": "math.divRound",
      "args": [
        "$n.prsiCents",
        {
          "int": "52"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "weeklyDedSub1",
      "op": "math.add",
      "args": [
        "$n.weeklyPensionCents",
        "$n.weeklyPayeCents"
      ]
    },
    {
      "id": "weeklyDedSub2",
      "op": "math.add",
      "args": [
        "$n.weeklyUscCents",
        "$n.weeklyPrsiCents"
      ]
    },
    {
      "id": "weeklyTotalDeductionsCents",
      "op": "math.add",
      "args": [
        "$n.weeklyDedSub1",
        "$n.weeklyDedSub2"
      ]
    },
    {
      "id": "rawWeeklyNetCents",
      "op": "math.sub",
      "args": [
        "$n.weeklyGrossCents",
        "$n.weeklyTotalDeductionsCents"
      ]
    },
    {
      "id": "weeklyNetCents",
      "op": "math.max",
      "args": [
        {
          "minor": "0"
        },
        "$n.rawWeeklyNetCents"
      ]
    }
  ],
  "outputs": [
    {
      "id": "grossCents",
      "ref": "$n.grossCents",
      "type": "money"
    },
    {
      "id": "pensionCents",
      "ref": "$n.pensionCents",
      "type": "money"
    },
    {
      "id": "payeTaxableCents",
      "ref": "$n.payeTaxableCents",
      "type": "money"
    },
    {
      "id": "srcopCents",
      "ref": "$n.srcopCents",
      "type": "money"
    },
    {
      "id": "stdTaxableCents",
      "ref": "$n.stdTaxableCents",
      "type": "money"
    },
    {
      "id": "highTaxableCents",
      "ref": "$n.highTaxableCents",
      "type": "money"
    },
    {
      "id": "payeStdCents",
      "ref": "$n.payeStdCents",
      "type": "money"
    },
    {
      "id": "payeHighCents",
      "ref": "$n.payeHighCents",
      "type": "money"
    },
    {
      "id": "grossPayeCents",
      "ref": "$n.grossPayeCents",
      "type": "money"
    },
    {
      "id": "baseCreditsCents",
      "ref": "$n.baseCreditsCents",
      "type": "money"
    },
    {
      "id": "extraCreditsCents",
      "ref": "$n.extraCreditsCents",
      "type": "money"
    },
    {
      "id": "totalCreditsCents",
      "ref": "$n.totalCreditsCents",
      "type": "money"
    },
    {
      "id": "unusedCreditsCents",
      "ref": "$n.unusedCreditsCents",
      "type": "money"
    },
    {
      "id": "netPayeCents",
      "ref": "$n.payeCents",
      "type": "money"
    },
    {
      "id": "uscCents",
      "ref": "$n.uscCents",
      "type": "money"
    },
    {
      "id": "uscExempt",
      "ref": "$n.isUscExempt",
      "type": "boolean"
    },
    {
      "id": "uscReduced",
      "ref": "$n.uscReducedApplied",
      "type": "boolean"
    },
    {
      "id": "uscMarginalBps",
      "ref": "$n.uscMarginalBps",
      "type": "integer",
      "unit": "bps"
    },
    {
      "id": "uscBreakdown",
      "ref": "$n.uscActiveBreakdown",
      "type": "breakdown"
    },
    {
      "id": "prsiCents",
      "ref": "$n.prsiCents",
      "type": "money"
    },
    {
      "id": "prsiWeeklyGrossCents",
      "ref": "$n.weeklyGrossCents",
      "type": "money"
    },
    {
      "id": "prsiWeeklyCreditCents",
      "ref": "$n.prsiWeeklyCreditCents",
      "type": "money"
    },
    {
      "id": "prsiSubclass",
      "ref": "$n.prsiSubclass",
      "type": "string"
    },
    {
      "id": "prsiMarginalBps",
      "ref": "$n.prsiMarginalBps",
      "type": "integer",
      "unit": "bps"
    },
    {
      "id": "payeMarginalBps",
      "ref": "$n.payeMarginalBps",
      "type": "integer",
      "unit": "bps"
    },
    {
      "id": "marginalRateBps",
      "ref": "$n.marginalRateBps",
      "type": "integer",
      "unit": "bps"
    },
    {
      "id": "effectiveTaxRateBps",
      "ref": "$n.effectiveTaxRateBps",
      "type": "integer",
      "unit": "bps"
    },
    {
      "id": "totalTaxCents",
      "ref": "$n.totalTaxCents",
      "type": "money"
    },
    {
      "id": "totalDeductionsCents",
      "ref": "$n.totalDeductionsCents",
      "type": "money"
    },
    {
      "id": "netAnnualCents",
      "ref": "$n.netAnnualCents",
      "type": "money"
    },
    {
      "id": "monthlyGrossCents",
      "ref": "$n.monthlyGrossCents",
      "type": "money"
    },
    {
      "id": "monthlyPensionCents",
      "ref": "$n.monthlyPensionCents",
      "type": "money"
    },
    {
      "id": "monthlyPayeCents",
      "ref": "$n.monthlyPayeCents",
      "type": "money"
    },
    {
      "id": "monthlyUscCents",
      "ref": "$n.monthlyUscCents",
      "type": "money"
    },
    {
      "id": "monthlyPrsiCents",
      "ref": "$n.monthlyPrsiCents",
      "type": "money"
    },
    {
      "id": "monthlyTotalDeductionsCents",
      "ref": "$n.monthlyTotalDeductionsCents",
      "type": "money"
    },
    {
      "id": "monthlyNetCents",
      "ref": "$n.monthlyNetCents",
      "type": "money"
    },
    {
      "id": "fortnightlyGrossCents",
      "ref": "$n.fortnightlyGrossCents",
      "type": "money"
    },
    {
      "id": "fortnightlyPensionCents",
      "ref": "$n.fortnightlyPensionCents",
      "type": "money"
    },
    {
      "id": "fortnightlyPayeCents",
      "ref": "$n.fortnightlyPayeCents",
      "type": "money"
    },
    {
      "id": "fortnightlyUscCents",
      "ref": "$n.fortnightlyUscCents",
      "type": "money"
    },
    {
      "id": "fortnightlyPrsiCents",
      "ref": "$n.fortnightlyPrsiCents",
      "type": "money"
    },
    {
      "id": "fortnightlyTotalDeductionsCents",
      "ref": "$n.fortnightlyTotalDeductionsCents",
      "type": "money"
    },
    {
      "id": "fortnightlyNetCents",
      "ref": "$n.fortnightlyNetCents",
      "type": "money"
    },
    {
      "id": "weeklyPensionCents",
      "ref": "$n.weeklyPensionCents",
      "type": "money"
    },
    {
      "id": "weeklyPayeCents",
      "ref": "$n.weeklyPayeCents",
      "type": "money"
    },
    {
      "id": "weeklyUscCents",
      "ref": "$n.weeklyUscCents",
      "type": "money"
    },
    {
      "id": "weeklyPrsiCents",
      "ref": "$n.weeklyPrsiCents",
      "type": "money"
    },
    {
      "id": "weeklyTotalDeductionsCents",
      "ref": "$n.weeklyTotalDeductionsCents",
      "type": "money"
    },
    {
      "id": "weeklyNetCents",
      "ref": "$n.weeklyNetCents",
      "type": "money"
    }
  ],
  "layout": {
    "blocks": [
      {
        "type": "header"
      },
      {
        "type": "quickInputs"
      },
      {
        "type": "kpi",
        "refs": [
          "netAnnualCents",
          "effectiveTaxRateBps",
          "marginalRateBps",
          "totalCreditsCents"
        ]
      },
      {
        "type": "breakdown"
      },
      {
        "type": "actions"
      },
      {
        "type": "sources"
      }
    ],
    "mobileTabs": [
      "input",
      "result"
    ]
  },
  "privacy": {
    "storage": "optIn",
    "share": "none",
    "shareFields": [],
    "allowSensitiveShare": false
  },
  "oracles": {
    "manifest": "tools/oracles/index.json",
    "required": [
      "IE-SPOT-1-12K-2026",
      "IE-SPOT-2-20K-2026",
      "IE-SPOT-3-44K-2026",
      "IE-SPOT-4-60K-2026",
      "IE-SPOT-5-80K-2026",
      "IE-SAMPLE-55K-2026",
      "IE-2025-55K-4P1",
      "IE-SINGLE-PARENT-50K-2026",
      "IE-MARRIED-ONE-70K-2026",
      "IE-PENSION-10PCT-60K-2026",
      "IE-MEDICAL-CARD-50K-2026",
      "IE-CUSTOM-SRCOP-EXTRA-CREDITS-2026",
      "IE-PRSI-AX-19760-4P2",
      "IE-USC-EXEMPTION-EXACT-13000"
    ]
  },
  "acceptance": {
    "capabilities": [
      "amount",
      "boundary",
      "field"
    ],
    "print": true,
    "offline": true
  }
});
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = descriptor;
  } else {
    root.CalculatorDescriptor = descriptor;
  }
})(typeof globalThis !== 'undefined' ? globalThis : (typeof self !== 'undefined' ? self : this));
