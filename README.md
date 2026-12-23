# T13 量測完成看板與統計白話報告

## 簡介

本專案是 115 智慧雨林人才培育計畫的技術痛點方案 T13，對應痛點 3（到站生理量測與異常追蹤）、痛點 8（照顧計畫與成效呈現）、痛點 11（運動數據判讀與成效轉譯）。系統依當日出席名單產出量測完成看板：已量測、超出護理師設定範圍者標示「異常待複測」（建議休息 15 分鐘後複測）、未量測者標示「待補量」；同時對血壓／耳溫等量測數據與運動指標做描述統計與前後測比較（平均數、標準差、變化率），再轉譯為家屬與評鑑委員看得懂的白話成效報告草稿。

> ⚠️ **重要聲明：本報告為統計趨勢整理與白話轉譯草稿，僅供追蹤提醒參考，不構成醫療診斷；須由護理師／社工審閱確認。** 異常範圍由護理師設定，系統僅提示「待複測」與「趨勢說明」，不做醫療診斷。

## 檔案說明

| 檔案 | 說明 |
| --- | --- |
| `src/vitalsDashboard.js` | 核心邏輯（零依賴，ES Module）：`buildMeasurementBoard`（量測完成看板）、`computePrePostStats`（前後測描述統計）、`generatePlainLanguageReport`（白話成效報告）、`buildDashboardHtml`（產出單頁 HTML 看板） |
| `scripts/runDemo.js` | 示範程式：以 5 位長輩示範名單（Case_A01–A05）與示範量測值執行核心邏輯，匯出 JSON 與 HTML 看板 |
| `package.json` | 專案設定（`type: module`，零依賴；`npm run demo` 執行示範） |
| `index.html` | 瀏覽器版：核心邏輯改寫為瀏覽器可直接開啟的互動頁面，可輸入量測值與前後測數據即時產生看板與白話報告，無須 Node.js |
| `data/exports/2026-12-09_T13量測看板與白話報告.json` | 示範執行產出的看板與白話報告 JSON（2026-12-09） |
| `data/exports/vitals_dashboard.html` | 示範執行產出的單頁互動式 HTML 量測看板（靜態匯出檔，由 `buildDashboardHtml` 產生） |
| `docs/程式及步驟.md` | 原始程式及步驟說明文件 |

## 使用方式 / 安裝步驟

本專案為純軟體 Node.js 專案，**零依賴**，無須安裝任何套件，只需 Node.js 18 以上版本。

```bash
# 1. 確認 Node.js 版本（需 18+）
node --version

# 2. 執行示範程式
node scripts/runDemo.js
# 或
npm run demo
```

執行後會在終端機印出量測完成看板與白話成效報告，並將結果匯出至：

- `data/exports/2026-12-09_T13量測看板與白話報告.json`
- `data/exports/vitals_dashboard.html`（用瀏覽器開啟即可查看看板）

### 瀏覽器版（無須 Node.js）

直接用瀏覽器開啟 repo 根目錄的 `index.html`，即可在頁面上輸入量測值（收縮壓／舒張壓／耳溫）與前後測數據，按下按鈕即時產生看板與白話報告。所有運算都在瀏覽器本機進行，不會上傳資料。

### 自行代入資料

修改 `scripts/runDemo.js` 中的 `roster`（當日出席名單）、`todayRecords`（量測紀錄，`{ caseId, sbp, dbp, temp }`）與前後測陣列，或直接在程式中呼叫 `src/vitalsDashboard.js` 的函式；異常判斷基準可透過 `buildMeasurementBoard` 的第三個參數 `thresholds` 調整（預設收縮壓上限 140 mmHg、耳溫上限 37.5°C），**基準須由護理師設定**。

## 技術棧

- **語言：** JavaScript（ES Module）
- **執行環境：** Node.js 18+（`node:fs`、`node:path` 僅用於示範匯出）
- **依賴：** 無（零依賴）
- **瀏覽器版：** 純 HTML + CSS + JavaScript，無框架、無外部資源，資料僅在瀏覽器本機處理
- **輸出格式：** JSON、單頁 HTML 看板

## 展示與下載

- 線上展示（GitHub Pages）：https://tsengmo.github.io/t13-measurement-dashboard-report/
- 下載最新版（APK／EXE）：https://github.com/tsengmo/t13-measurement-dashboard-report/releases/latest
