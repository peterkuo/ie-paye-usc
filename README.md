# IE PAYE, USC & PRSI Calc

An offline-first Ireland (Budget 2025–2026) PAYE, Universal Social Charge (USC), and PRSI Class A take-home salary calculator for phones, tablets, and desktops.

- **PAYE Income Tax**: 20% standard rate up to €44,000 (Single), €48,000 (Single Parent), or €53,000 (Married 1-Income / 2-Income cap), and 40% above, with €2,000 Personal + €2,000 Employee Tax Credits (€1,900 SPCCC for Single Parent; €4,000 Personal for Married 1-Income) and optional extra credits.
- **USC**: Exemption for annual gross income ≤ €13,000; 0.5% / 2% / 3% / 8% bands for both Budget 2026 (€28,700 2% cap) and Budget 2025 (€27,382 2% cap), plus optional Medical Card / Age 70+ 2% reduced cap (≤ €60,000).
- **PRSI Class A**: Supports 4.1% (Jan–Sep 2025), 4.2% (Oct 2025–Sep 2026), 4.35% (Oct 2026+), or 0% exempt, including the €352/wk exemption and €352.01–€424/wk tapered PRSI credit.
- **Local & Private**: Exact integer euro-cent arithmetic, instant summary copy, A4 print layout, and formula-safe UTF-8 BOM CSV export. No uploads, no ads, no external runtime dependencies.

## Page views

On the official site, [GoatCounter](https://www.goatcounter.com/help/privacy) counts online page visits under the fixed path `/ie-paye-usc/`. The request uses a fixed title and a random cache buster. It excludes URL parameters, fragments, user input and actions. Local previews, offline launches and downloaded files skip counting.

## Updates and offline use

Browser tabs check for a new release each time you open or reload the page. An installed app keeps a separate copy. Use **? → Check for updates and install** in the installed app to upgrade it. Both modes can use their last complete copy offline.

With the page focused, use Ctrl+S, ⌘S or **? → Download offline HTML** to save a standalone portable HTML copy.

## Development

Use Node.js 22.15+ or 24+ and Git. Run from the project root:

```sh
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node tools/preview.mjs
```

## Author and license

I write under the pen name TaiOne, which sounds like Taiwan. If these little tools make your day a bit easier, I hope they’ll bring Taiwan a little closer to your heart.

[MIT License](LICENSE) · [Handoff](docs/HANDOFF.md)
