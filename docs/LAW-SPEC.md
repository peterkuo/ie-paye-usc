# LAW-SPEC: Ireland Revenue 2026 PAYE Income Tax, USC & PRSI (`ie-paye-usc`)

## 1. Metadata & Effective Window
- **App Slug**: `ie-paye-usc`
- **Jurisdiction**: Ireland (IE — Office of the Revenue Commissioners & DSP)
- **Statute / Scheme**: Budget 2026 — PAYE (20% up to €44,000 Single / 40% Above, €4,000 Standard Credits), 2026 USC (0.5%/2% to €28,700/3% to €70,044/8%, €13,000 Exemption), & Class A PRSI (4.2% Jan–Sep / 4.35% From Oct 1, 2026)
- **Active Law Window**: `2026-01-01` to `2026-12-31`
- **Review Due (`reviewDue`)**: `2027-01-15`
- **Currency & Rounding**: EUR (€); rounded half-up to 2 decimal places (`r2`).
- **R0 Status**: `R0-VERIFIED`

## 2. Official Primary Sources
| ID | Authority | Document / Page | Official URL |
|---|---|---|---|
| S1 | Office of the Revenue Commissioners (Revenue.ie) | Tax Rates, Bands and Reliefs 2026 (20% €44,000 Single Cut-Off, €2,000 Personal + €2,000 PAYE Credits) | https://www.revenue.ie/en/personal-tax-credits-reliefs-and-exemptions/tax-relief-charts/index.aspx |
| S2 | Office of the Revenue Commissioners (Revenue.ie) | Universal Social Charge (USC) 2026 Rates (€28,700 2% Ceiling) & Class A PRSI 2026 (4.2% -> 4.35% Oct 1) | https://www.revenue.ie/en/jobs-and-pensions/usc/standard-rates-and-thresholds-of-usc.aspx |

## 3. Statutory Parameters, Rules & Exact Formula

### 3.1 Input Fields & Cross-Field Guards
| Field | Type | Range / Enum | Default | Guard / Validation Rule |
|---|---|---|---|---|
| `grossAnnualSalaryEur` | number | `>= 0` | `50000` | Annual gross PAYE employment income in EUR (single individual, Class A PRSI). |
| `prsiRatePct` | number | `4.2` \| `4.35` | `4.2` | Class A employee PRSI (`4.2%` Jan–Sep 2026; `4.35%` effective `2026-10-01`; `0%` if weekly pay `<= €352`). |

### 3.2 Core Statutory Constants (2026 Single PAYE Employee, S1, S2)
1. **PAYE Income Tax (S1)**: `20%` up to **`€44,000`**, `40%` above `€44,000`; minus **`€4,000`** standard credits (`€2,000` Personal + `€2,000` Employee/PAYE), floored at `€0`.
2. **2026 USC (S2)**:
   - Exempt (`€0`) if `grossAnnualSalaryEur <= €13,000`.
   - If `> €13,000`, charged from first euro: `0–€12,012`: **`0.5%`** (`€60.06`); `€12,012–€28,700`: **`2.0%`** (`€333.76`, cum `€393.82`); `€28,700–€70,044`: **`3.0%`** (`€1,240.32`, cum `€1,634.14`); `> €70,044`: **`8.0%`**.
3. **2026 Class A Employee PRSI (S2)**: `4.2%` (Jan–Sep 2026) / `4.35%` (from Oct 1, 2026) on gross salary (when `> €352/wk`).

### 3.3 Exact Calculation Algorithm
```text
grossPaye = min(gross, 44000) * 0.20 + max(0, gross - 44000) * 0.40
netPayeEur = round2(max(0, grossPaye - 4000))
uscEur = (gross <= 13000) ? 0 : round2(progressiveUsc2026(gross))
prsiEur = round2(gross * (prsiRatePct / 100))
netAnnualEur = round2(gross - netPayeEur - uscEur - prsiEur)
```

## 4. Independent Ground-Truth Spot Checks (5 Cases)
1. **Case 1 (Gross €12,000 <= €13k -> PAYE €0, USC €0)**: `grossAnnualSalaryEur=12000, netPayeEur=0, uscEur=0` (S1, S2).
2. **Case 2 (Gross €20,000 -> PAYE 20k×20% - 4k = €0; USC 60.06 + 7,988×2% = €219.82)**: `grossAnnualSalaryEur=20000, netPayeEur=0, uscEur=219.82` (S1, S2).
3. **Case 3 (Gross €44,000 exact cut-off -> PAYE 8,800 - 4,000 = €4,800; USC 393.82 + 15,300×3% = €852.82)**: `grossAnnualSalaryEur=44000, netPayeEur=4800, uscEur=852.82` (S1, S2).
4. **Case 4 (Gross €60,000 -> PAYE 8,800 + 6,400 - 4,000 = €11,200; USC 393.82 + 31,300×3% = €1,332.82; PRSI @ 4.2% = €2,520)**: `grossAnnualSalaryEur=60000, prsiRatePct=4.2, netPayeEur=11200, uscEur=1332.82, prsiEur=2520` (S1, S2).
5. **Case 5 (Gross €80,000 -> PAYE €19,200; USC 1,634.14 + 9,956×8% = €2,430.62; PRSI @ 4.35% = €3,480)**: `grossAnnualSalaryEur=80000, prsiRatePct=4.35, netPayeEur=19200, uscEur=2430.62, prsiEur=3480` (S2).

## 5. Uncertainties & Open Questions
- None.

## 6. Change Verification Gate Log
| Date | Verified By | Status | Summary | Sources Checked |
|---|---|---|---|---|
| 2026-12-31 | codex-law-backfill | `verified-enacted-in-force` | Verified Ireland Budget 2026 PAYE (€44,000 single band), 2026 USC (€28,700 2% ceiling), and Class A PRSI (4.2%/4.35%) across 5 independent spot checks before runtime audit. | S1, S2 |
| 2026-12-31 | codex-law-backfill | `verified-enacted-in-force` | R0 read-only runtime audit confirmed MATCH across all 5 spot checks (calc.js and app.js default to 2026 €44k band, €4k credits, USC €13k/€28.7k, PRSI 4.2%/4.35%); upgraded to R0-VERIFIED. | S1, S2 |
