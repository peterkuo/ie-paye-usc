'use strict';

const APP_LANGS = ['en'];

const messages = {
  en: {
    name: 'English',
    appTitle: 'IE PAYE, USC & PRSI Calc',
    pastTitle: 'Version history',
    pastCurrent: 'Current version',
    pastHint: 'Open a fixed version in a new tab with separate settings, or download its HTML file. Your current app stays unchanged.',
    openPast: 'Open',
    savePast: 'Download',
    pastAll: 'Show all versions',
    pastLoading: 'Loading…',
    pastEmpty: 'No earlier versions available.',
    pastUnavailable: 'Connect to the internet and reopen version history to retry.',
    language: 'Language',
    auto: 'Automatic',
    help: 'Help & Irish Tax Rules',
    close: 'Close',
    installApple: 'In Safari, tap Share → Add to Home Screen → Add.',
    installAndroid: 'In Chrome, open the ⋮ menu and choose Install or Add to Home screen. Follow the prompts.',
    download: 'Download offline HTML',
    browserUpdates: 'Your browser checks for updates when you open this page.',
    updates: 'To update this installed app, select “Check for updates and install”. The new version takes effect next time you open it.',
    downloadHelp: 'Save the current version as an offline HTML file. This does not update the installed app. Download again for a newer version.',
    fixedVersion: 'The HTML file never updates itself, even online. Download it again for a newer version.',
    author: 'TaiOne sounds like Taiwan. If these little tools make your day a bit easier, I hope they’ll bring Taiwan a little closer to your heart.',
    feedback: 'Report issue / suggestion / wish',
    moreApps: 'More apps by TaiOne ↗',
    moreAppsAria: 'More apps by TaiOne (opens in a new tab)',
    share: 'Share',
    shareCopied: 'Link copied.',
    shareFailed: 'Unable to share or copy the link.',
    clear: 'Clear',
    reset: 'Reset',
    undo: 'Undo',
    checkUpdate: 'Check for updates and install',
    checking: 'Checking…',
    latest: 'Already up to date.',
    updated: 'Update saved. It will apply next time you open the app.',
    updateFailed: 'Update failed. Try again when online.',
    tabInputs: 'Calculator',
    tabPayslip: 'Payslip & Tax Math',
    reviewDueNotice: 'Tax rates shown are for Ireland Budget 2025–2026 (review due {date}). Please verify latest Revenue.ie announcements; calculation remains open.',
    grossSectionTitle: 'Gross Salary',
    grossInputLabel: 'Annual Gross Salary (EUR)',
    inputFreqLabel: 'Input as',
    freqAnnual: 'Annual',
    freqMonthly: 'Monthly',
    freqFortnightly: 'Bi-weekly',
    freqWeekly: 'Weekly',
    loadSample: 'Sample €55k',
    profileSectionTitle: 'Tax Profile (Ireland)',
    taxYearLabel: 'Tax Year / Budget',
    year2026: '2026 (Budget 2026)',
    year2025: '2025 (Budget 2025)',
    statusLabel: 'Civil Status & 20% Cut-off',
    statusSingle: 'Single (€44k)',
    statusSingleParent: 'Single Parent (€48k)',
    statusMarriedOne: 'Married 1-Inc (€53k)',
    statusMarriedTwo: 'Married 2-Inc (€53k)',
    prsiLabel: 'PRSI Class A Rate',
    prsi435: '4.35% (Oct 26+)',
    prsi42: '4.2% (Oct 25–Sep 26)',
    prsi41: '4.1% (Jan–Sep 25)',
    prsi0: '0% (Exempt)',
    reliefsSummary: 'Credits, Pension & USC Reliefs (Optional)',
    pensionLabel: 'Pension Contribution (% of gross)',
    pensionHint: 'Reduces PAYE taxable income only (not USC or PRSI).',
    extraCreditsLabel: 'Extra Annual Tax Credits (EUR)',
    extraCreditsHint: 'e.g. Rent Tax Credit (€1,000 single / €2,000 married) or flat-rate expenses.',
    customSrcopLabel: 'Custom 20% Rate Band (EUR, blank = standard)',
    medicalCardLabel: 'Full Medical Card or Age 70+ (2% max USC if income ≤ €60,000)',
    prsiTaperLabel: 'Apply PRSI Class A weekly credit (€352–€424/wk taper)',
    heroNetLabel: 'Estimated Net Take-Home',
    kpiEffective: 'Effective Tax',
    kpiMarginal: 'Marginal Rate',
    kpiCredits: 'Tax Credits',
    legendNet: 'Net',
    legendPaye: 'PAYE',
    legendUsc: 'USC',
    legendPrsi: 'PRSI',
    legendPension: 'Pension',
    payslipTitle: 'Payslip Breakdown',
    colItem: 'Component',
    colAnnual: 'Annual',
    colMonthly: 'Monthly',
    colWeekly: 'Weekly',
    rowGross: 'Gross Pay',
    rowPension: 'Pension (Pre-tax)',
    rowPaye: 'PAYE Income Tax',
    rowUsc: 'USC',
    rowPrsi: 'PRSI Class A',
    rowTotalTax: 'Total Tax & PRSI',
    rowNet: 'Net Take-Home',
    mathTitle: 'Band & Credit Math',
    copySummary: 'Copy summary',
    printA4: 'Print / A4',
    exportCsv: 'CSV',
    summaryCopied: 'Payslip summary copied.',
    csvExported: 'CSV downloaded.',
    sampleLoaded: 'Loaded €55,000 sample.',
    resetDone: 'Reset to €55,000 default.',
    clearedDone: 'Salary cleared to €0.',
    pendingTitle: 'Calculation paused',
    pendingBody: 'Fix the highlighted input field to update take-home pay, breakdown, and exports.',
    summaryPaused: 'Fix input',
    grossRangeHint: 'Range: €0 to €1,000,000 (up to 2 decimals).',
    errGrossRange: 'Enter €0 to €1,000,000 (max 2 decimals).',
    errPensionRange: 'Enter 0% to 40% (max 1 decimal).',
    errExtraCreditsRange: 'Enter €0 to €50,000 (max 2 decimals).',
    errCustomSrcopRange: 'Enter €0 to €1,000,000 or leave blank for standard.',
    disclaimerShort: 'For estimation only · Not formal tax or legal advice · Based on Ireland Budget 2025–2026 (Revenue Commissioners & Dept. of Social Protection).',
    rulesHeading: 'Ireland 2025–2026 Rules & Sources',
    rulesBody1: 'PAYE: 20% standard rate up to €44,000 (Single), €48,000 (Single Parent), or €53,000 (Married 1-Income / 2-Income cap), and 40% above. Default credits include €2,000 Personal + €2,000 Employee PAYE Credit (€1,900 SPCCC for Single Parent; €4,000 Personal for Married 1-Income).',
    rulesBody2: 'USC: Exempt if gross ≤ €13,000. Otherwise 0.5% to €12,012; 2% to €28,700 (2026) or €27,382 (2025); 3% to €70,044; 8% above. PRSI Class A: €0 up to €352/wk, tapered credit €352.01–€424/wk, then 4.1% / 4.2% / 4.35% depending on effective period.',
    disclaimerHeading: 'Disclaimer & Applicable Region',
    disclaimerBody: 'Applicable to Republic of Ireland (IE) PAYE employment income only. Provided strictly for local estimation and planning; this does not constitute formal tax, payroll, or legal advice. Source: Revenue Commissioners (revenue.ie) & Dept. of Social Protection (gov.ie), Tax Years 2025–2026.'
  }
};

function matchLanguage(tag) {
  if (!tag) return;
  const base = String(tag).toLowerCase().replaceAll('_', '-').split('-')[0];
  if (Object.hasOwn(messages, base)) return base;
}

function detectLanguage(preferences, language) {
  const primary = preferences?.[0] || language;
  return matchLanguage(primary) || 'en';
}


/* taione-share-result-i18n */
;(function(){
  var _sr = {"en":{"shareResult":"Share Result","shareCopied":"Result & link copied"},"zh-TW":{"shareResult":"分享結果","shareCopied":"已複製試算結果與連結"},"zh-HK":{"shareResult":"分享結果","shareCopied":"已複製試算結果與連結"},"zh-CN":{"shareResult":"分享结果","shareCopied":"已复制试算结果与链接"},"ja":{"shareResult":"結果を共有","shareCopied":"試算結果とリンクをコピーしました"},"ko":{"shareResult":"결과 공유","shareCopied":"계산 결과와 링크를 복사했습니다"},"de":{"shareResult":"Ergebnis teilen","shareCopied":"Ergebnis & Link kopiert"},"fr":{"shareResult":"Partager le résultat","shareCopied":"Résultat et lien copiés"},"es":{"shareResult":"Compartir resultado","shareCopied":"Resultado y enlace copiados"},"pt":{"shareResult":"Compartilhar resultado","shareCopied":"Resultado e link copiados"},"it":{"shareResult":"Condividi risultato","shareCopied":"Risultato e link copiati"},"nl":{"shareResult":"Resultaat delen","shareCopied":"Resultaat en link gekopieerd"},"sv":{"shareResult":"Dela resultat","shareCopied":"Resultat och länk kopierade"},"da":{"shareResult":"Del resultat","shareCopied":"Resultat og link kopieret"},"nb":{"shareResult":"Del resultat","shareCopied":"Resultat og lenke kopiert"},"no":{"shareResult":"Del resultat","shareCopied":"Resultat og lenke kopiert"},"pl":{"shareResult":"Udostępnij wynik","shareCopied":"Skopiowano wynik i link"},"ar":{"shareResult":"مشاركة النتيجة","shareCopied":"تم نسخ النتيجة والرابط"},"hi":{"shareResult":"परिणाम साझा करें","shareCopied":"परिणाम और लिंक कॉपी किए गए"},"id":{"shareResult":"Bagikan Hasil","shareCopied":"Hasil & tautan disalin"},"ms":{"shareResult":"Kongsi Hasil","shareCopied":"Hasil & pautan disalin"},"th":{"shareResult":"แชร์ผลลัพธ์","shareCopied":"คัดลอกผลลัพธ์และลิงก์แล้ว"},"vi":{"shareResult":"Chia sẻ kết quả","shareCopied":"Đã sao chép kết quả và liên kết"},"fil":{"shareResult":"Ibahagi ang Resulta","shareCopied":"Nakopya ang resulta at link"},"ru":{"shareResult":"Поделиться","shareCopied":"Результат и ссылка скопированы"},"tr":{"shareResult":"Sonucu Paylaş","shareCopied":"Sonuç ve bağlantı kopyalandı"},"bn":{"shareResult":"ফলাফল শেয়ার করুন","shareCopied":"ফলাফল ও লিঙ্ক কপি হয়েছে"}};
  if (typeof messages === 'object' && messages) {
    for (var _k in messages) {
      if (!Object.prototype.hasOwnProperty.call(messages, _k)) continue;
      var _src = _sr[_k] || _sr[_k.split('-')[0]] || _sr.en;
      var _o = messages[_k];
      if (!_o || typeof _o !== 'object') continue;
      var _add = {};
      if (!_o.shareResult) _add.shareResult = _src.shareResult;
      if (!_o.shareCopied) _add.shareCopied = _src.shareCopied;
      if (Object.keys(_add).length) {
        if (Object.isExtensible(_o)) Object.assign(_o, _add);
        else if (Object.isExtensible(messages)) messages[_k] = Object.freeze(Object.assign({}, _o, _add));
      }
    }
  }
})();
if (typeof module !== 'undefined') module.exports = { APP_LANGS, messages, matchLanguage, detectLanguage };
