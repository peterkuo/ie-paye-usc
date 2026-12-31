# ie-paye-usc 接手紀錄

## 專案定位與發布狀態

- **專案 Slug**：`ie-paye-usc`
- **顯示名稱**：IE PAYE, USC & PRSI Calc（繁中：愛爾蘭 PAYE 與 USC 實領計算機）
- **地區分類**：**(A) 類硬法規／硬格式地區限定**，`data-region="IE"`（Republic of Ireland）
- **目前版本**：`v001 · Beta`（`version.js` = `'v001'`）
- **語系狀態**：Beta 期單語 `en`（`APP_LANGS = ['en']`），依 R127 隱藏 `#language`；`tools/directory-names.json` 已填齊全部 18 語系名稱並註明愛爾蘭地區。
- **發布狀態**：已完成本機建置、硬防線驗收、評審團 2.1 雙輪閉環與本機乾淨 `git commit`（未建 GitHub 倉／未推送）。**待 GH 發布員統一建倉、推送、啟用 Pages 與投遞 `directory-queue`**。

## 驗收與評審團 2.1 紀錄（2026-12-27）

| 檢查項目 | 結果 | 備註 |
| --- | --- | --- |
| `node tools/icons.mjs` | 通過 | 客製祖母綠 `#1d5c46`＋歐元階梯條紋 PNG 圖示（180/192/512） |
| `node tools/prepare-preview.mjs` | 通過 | 編版 `v001` 並重建 `offline.html` |
| `node --test tools/verify.mjs` | **19/19 通過** | 含 `LAW_META`、`Date.UTC` 逾期比對、Budget 2025/2026、PRSI A0/AX/A1、整數歐分守恆、18 語 `directory-names.json`、離線白名單、SW 快取 |
| `stability-lint.mjs . --strict` | **0 error / 0 warn** | 全數 R105/R110/R127/R130/R161/R170/R190/R196 通過 |
| `stability-smoke.mjs ie-paye-usc` | **8/8 關通過** | 含毀損 `localStorage` 自癒、三視口零溢位、無遮擋與快速點擊測試 |
| **評審團 2.1（Round 1 → Round 2）** | **87 → 94 / 100（通過）** | 第 1 輪發現手機 `.mobile-summary` 折行與 `@media print` 漏 `[hidden]`（2 項 P1）；修繕後第 2 輪複驗 **94/100**、**0 P0 / 0 P1 / 0 P2**、合規全數 Pass |
| 雙端實測尺寸 | 通過 | 桌機 `1280×800`（`sh=803, sw=1265, headerH=44`）；手機 `390×844`（Tab1 `sh=853`, Tab2 `sh=1051`, `sw=390`, `headerH=44`） |

## 18 語系公開清單一句話自然簡介草稿（R040）

- **en**: Calculate Ireland Budget 2025–2026 PAYE, USC, PRSI Class A, and net take-home pay locally offline.
- **zh-TW**: 離線試算愛爾蘭 2025–2026 年度 PAYE 所得稅、USC 社會捐、PRSI A 級與實領薪資。
- **zh-CN**: 离线测算爱尔兰 2025–2026 年度 PAYE 所得税、USC 社会捐、PRSI A 级与实发薪资。
- **ja**: アイルランド 2025–2026 年度の PAYE 所得税・USC・PRSI Class A と手取り給与をオフラインで試算。
- **ko**: 아일랜드 2025–2026 회계연도 PAYE·USC·PRSI A등급 공제 및 실수령 급여를 오프라인으로 계산합니다.
- **es**: Calcula sin conexión tu salario neto en Irlanda (2025–2026) tras PAYE, USC y PRSI Clase A.
- **pt**: Calcule offline o salário líquido na Irlanda (2025–2026) com descontos de PAYE, USC e PRSI Classe A.
- **fr**: Calculez hors ligne votre salaire net en Irlande (2025–2026) après PAYE, USC et PRSI Classe A.
- **de**: Berechnen Sie Ihr irisches Nettogehalt (2025–2026) inklusive PAYE, USC und PRSI Klasse A offline.
- **it**: Calcola offline lo stipendio netto in Irlanda (2025–2026) con PAYE, USC e PRSI Classe A.
- **ru**: Офлайн-расчёт чистой зарплаты в Ирландии (2025–2026) с учётом PAYE, USC и PRSI Class A.
- **tr**: İrlanda 2025–2026 PAYE, USC, PRSI Sınıf A kesintilerini ve net maaşınızı çevrimdışı hesaplayın.
- **ar**: احسب صافي الراتب في أيرلندا (2025–2026) مع ضريبة PAYE وUSC وPRSI الفئة A دون اتصال بالإنترنت.
- **hi**: आयरलैंड बजट 2025–2026 के PAYE, USC और PRSI Class A कटौती के बाद शुद्ध वेतन ऑफ़लाइन गणना करें।
- **bn**: আয়ারল্যান্ড ২০২৫–২০২৬ বাজেটের PAYE, USC ও PRSI Class A বাদে নিট বেতন অফলাইনে হিসাব করুন।
- **id**: Hitung gaji bersih Irlandia (2025–2026) setelah potongan PAYE, USC, dan PRSI Kelas A secara luring.
- **vi**: Tính lương thực nhận tại Ireland (2025–2026) sau khấu trừ PAYE, USC và PRSI Hạng A ngoại tuyến.
- **th**: คำนวณเงินเดือนสุทธิไอร์แลนด์ (2025–2026) หลังหัก PAYE, USC และ PRSI Class A แบบออฟไลน์

## 備註

- 轉正式版摘除 `Beta` 前：補齊 `locales.js` 全 18 語系 UI 與透過 [PERSONA-QA.md](../../webapp-kit/docs/PERSONA-QA.md) 驗貨；年度跨入 `2027-01-01` 後，UI 自動亮起 `#lawReviewBanner` 低調黃條並保持開放試算，屆時更新 `calc.js` Budget 2027 常數與 `LAW_META` 即可。

## GitHub 發布紀錄（GH 發布員）
- **發布時間**：2026-12-27T13:57:22.908Z
- **GitHub 儲存庫**：https://github.com/peterkuo/ie-paye-usc（Public，分支 `main`）
- **Pages 來源**：`main` 根目錄（`/`）
- **正式網址**：https://peterkuo.github.io/ie-paye-usc/
- **發布版號**：v001
- **公關佇列**：已透過 `publish-app.mjs ie-paye-usc --sync --queue` 投遞至 `webApps` 待合批收錄。

## v002 `calculator-kit` 同位取代紀錄（2027-01-01）

- **目前版本**：`v002 · Beta`（`version.js` = `'v002'`，同步 `index.html` `#feedback` `?v=v002`）
- **架構換代**：單一計算核心全面遷入 `calculator-kit`（`tools/calculator-kit/descriptor.json` → `calc-kit.js` / `calc-descriptor.js` / `tools/calculator-kit/calculator-kit.lock.json` / `tools/oracles/index.json` / `tools/batch-profile.json` / `tools/batch-probes.mjs`），`calc.js` 改為零公式重複之 UMD 轉接層並保留全部既有匯出相容介面。
- **法規與 R0 雙核**：`node tools/check-law-spec.mjs ie-paye-usc --require-r0-verified` 通過（`R0-VERIFIED`，2026 Budget + 2025 歷史切換保留）；`LAW_META` 同步 `docs/LAW-SPEC.md`（`taxYear: '2026'`, `effectiveFrom: '2026-01-01'`, `reviewDue: '2027-01-15'`, `timeZone: 'Europe/Dublin'`）。
- **修復問題**：徹底修復 `IE-PAYE-USC-P1-001`（涵蓋 `grossInput`、`pensionInput`、`extraCreditsInput`、`customSrcopInput` 全部 4 欄），移除舊工作樹 ad-hoc capture-phase patch，改由引擎 `parseStrictInputNumber` 與 `actionsAllowed` 撤回結果（顯示 `#pendingNotice` 並禁用 Copy/Print/CSV）、保留原輸入文字與明確錯誤範圍提示、不污染 `localStorage`。
- **Parity Matrix**：身分延續、單語 `en`＋隱藏 `#language`、2025/2026 雙年表、4 種身分、PRSI A0/AX/A1/0%、Pension%、Extra Credits、Custom 20% Band、Medical Card、4 週期、Presets/Sample/Clear/Reset/Undo、Copy/Print(A4)/CSV/`#share`/`#moreApps`/離線單檔與 SW 快取全數 `preserved`；`LAW_META` 對齊 `LAW-SPEC.md`（`corrected`）；嚴格輸入驗證、損毀／未來 v2 保護與輔助字級可讀性（`improved`）。

| 驗收項目 | 結果 | 備註 |
| --- | --- | --- |
| 三方對拍（舊引擎 × 新引擎 × 獨立 Oracle） | **2,200 / 2,200 通過** | 14 Oracle 驗證、8,800 次不變量檢查（0 失敗）、0 退步 / 0 未決差異 |
| 雙向回退演練 & 突變測試 | **通過** | v1→v2→修改→回退 v1→v1 修改→重升 v2 零遺失；3/3 突變 100% 攔截 |
| `node --test tools/verify.mjs` | **21 / 21 通過** | 含新增嚴格驗證與無損遷移／未來高版保護測試 |
| `verify-calc-app.mjs ie-paye-usc --require-law-spec --smoke` | **通過** | R0 雙核、16 檔 byte parity、14 Oracle、R230 7/7、browser policy、`stability-lint --strict` 0 error / 0 warn、`stability-smoke` 8/8 |
| 雙端截圖與評審團 2.1 自評 | **95 / 100（通過）** | 0 P0 / 0 P1 / 0 P2 / 1 P3；桌機 `1280×800`（`sh=811, sw=1265, headerH=44`）、手機 `390×844`（Tab1 `sh=875`, Tab2 `sh=1089`, `sw=390`, `tinyButtons=[]`）、`file://offline.html` 0 console error |
| 無效態與列印媒體驗證 | **通過** | `9999999999` 與 `-500` 均顯示錯誤提示並撤回數字、禁用匯出，點 Sample €55k 立即恢復；`@media print` 保護 `[hidden]` 與 `.field-error`/`.pending-card` |
