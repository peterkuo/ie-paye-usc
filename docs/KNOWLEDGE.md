# ie-paye-usc 專案知識庫

> 最後壓縮日期：2027-01-01
> 本檔為 `ie-paye-usc` 專案專屬知識（純標準 Markdown、隨專案 Git 保存；≤ 150 行）。

## ⚠️ 待裁決衝突／待確認是否過時

（目前無）

## 🎯 第一層：願景、憲法與真人原話（神聖不可動區）

### 專案願景與「為什麼要做」
- 為在愛爾蘭工作與報稅的使用者提供 100% 離線、零上傳、可立即打開查核 Budget 2025–2026 PAYE、USC 與 PRSI Class A 實領薪資與邊際稅率的安靜工具。

### 🏛️ 不可動憲法原則
- **地區法規精準口徑**：全金額以整數歐分運算，`net + paye + usc + prsi + pension === gross` 零尾差守恆；養老金僅扣減 PAYE 課稅所得，不扣減 USC 與 PRSI。
- **隱私與極簡**：屬個人敏感試算工具，零上傳、`#share` 收進「？」彈窗頂端、`#moreApps` 僅置「？」彈窗底部；Beta 期採單語 `en` 並依 R127 隱藏 `#language`。

### 🗣️ 真人關鍵原話摘錄
- `2026-12-27`：「真人比評審團更貴。減少真人的介入」（出廠前由內部硬防線與獨立唯讀評審團 2.1 閉環達 ≥ 90 分後再交付）。

## 💡 第二層：給人看的技術真相與決策依據（消滅 AI 黑盒）

- `2026-12-27`｜**Budget 2025 vs 2026 與 PRSI 分期切換**｜愛爾蘭 2025–2026 兩年間 PAYE 稅階（Single €44k / 20% / 40%）與個人／受僱抵稅額（各 €2,000）未變，但 USC 2% 上限由 €27,382（2025）調升至 €28,700（2026），且 PRSI Class A 依生效日分三段調升（4.1% → 4.2% → 2026-10 起 4.35%）。為免單一常數誤導跨期核對，UI 直接提供 2025/2026 切換與 PRSI 費率膠囊，並實作 €352/wk 免徵與 €352.01–€424/wk 漸減抵免。
- `2026-12-27`｜**`offline.html` 外連白名單與 `LAW_META.officialUrl`**｜`verify.mjs` 嚴禁 `offline.html` 出現 `webApps` 主頁與 `feedback` 以外之 `<a href>`。因此官方參考網址存於 `calc.js` 機器可讀常數 `LAW_META.officialUrl`，畫面與說明彈窗則以純文字呈現主管機關與網域（`revenue.ie` / `gov.ie`），兼顧離線安全與法規可追溯性。

## ⭐ 第三層：核心決策與踩坑解法

### 關鍵決策
- `2027-01-01`｜**`calculator-kit` 單一引擎同位取代（v002）**｜以 `tools/calculator-kit/descriptor.json` 雙年 `ruleSets`（`ie-budget-2025`／`ie-budget-2026`）與 14 組獨立 Oracle 編譯產出 `calc-kit.js`、`calc-descriptor.js`；`calc.js` 退為薄 UMD 轉接層並保留既有相容匯出介面。儲存採 `ie-paye-usc-state-v2` 並保留／雙寫無損 `ie-paye-usc.state.v1` 投影以支援安全回退，遇損毀或未來高版 `v2` 則保留原鍵不動。
- `2027-01-01`｜**`LAW_META` 對齊 `docs/LAW-SPEC.md`（R0-VERIFIED）**｜舊碼 `reviewDue: '2027-01-01'`、`taxYear: '2025-2026'` 已同步為雙核定案 `reviewDue: '2027-01-15'`、`taxYear: '2026'`、`timeZone: 'Europe/Dublin'`；2025 歷史期別保留於 `ruleSets` 切換。
- `2026-12-27`｜**桌機雙欄一屏＋手機 2 分頁吸頂摘要**｜桌機 `1280×800` 左輸入右結果一屏收盡（`shRatio ≈ 1.01`）；手機 `< 860px` 採吸頂 `.mobile-summary`（雙行 `nowrap` 防斷行）＋ 2 分頁（Calculator / Payslip & Tax Math），使改參數時不必切頁就能即時看見月領與有效稅率變化。

### 踩坑與解法
- `2027-01-01`｜**非必填數值欄 `emptyValue: "-1"` 仍可攔截負數輸入**｜`customSrcopEur`（`required: false`, `min: "0"`, `emptyValue: "-1"`）於留空時回傳 `-1n` 以選用標準稅階，但使用者手打 `"-500"` 或超上限時，`parseStrictInputNumber` 仍會回傳無效狀態並經 DAG 傳遞讓 `actionsAllowed: false`、`errorField: 'customSrcopEur'`。
- `2027-01-01`｜**`history.mjs` 禁止裸 `localStorage` vs `stability-lint` 要求 `setItem` 包 `try/catch`**｜`history.mjs` 只會改寫 `localStorage.(getItem|setItem|removeItem)(`；若寫 `typeof localStorage === 'undefined'` 會擋封存。解法：直接於 adapter 內逐一包裹 `try { localStorage.setItem(k, v); } catch {}`（不出現裸 `localStorage`），同時通過封存隔離與 `stability-lint --strict` 0 warn。`[promote:family]`
- `2026-12-27`｜**R161 `@media print` 下 `[hidden]` 遭 `display: flex` 覆寫**｜將 R105 限縮於 `@media screen` 後，`.review-banner { display: flex }` 與 `.alloc-legend span { display: inline-flex }` 在列印時會蓋過原生 `[hidden]` 印出空白黃條。解法：本案分頁切換改用 `.is-active` 而不靠 `[hidden]`，因此在 `@media print` 補回 `[hidden] { display: none !important; }`，兩全其美。`[promote:family]`
- `2026-12-27`｜**`verify.mjs` 檢核 `&amp;v=v001` 與 `directory-names.json`**｜範本 `verify.mjs` 預設檢查 18 語 `messages` 與無 `&v=` 之 `feedback` 連結；Beta 單語 `(A)` 類須改驗 `APP_LANGS = ['en']`、獨立檢核 18 語 `directory-names.json`，並允許 `feedback` 連結帶 `&amp;v=v\d{3,}`。

### 🚫 故意不做／已否決方案
- `2026-12-27`｜不做 BIK（公司車）、Bursary 或多筆股利／房租副業綜合報稅計算，守住 80/20 PAYE 薪資主線。

## 📥 第四層：近期討論收件區

（2026-12-27 已初次整理完畢，無待壓縮項目）
