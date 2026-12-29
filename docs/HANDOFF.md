# 大字對話板交接

## v041 說明、更新與驗收

- 使用者指定從 v040 出發，只補第一類與第四類。這次明確允許加回分享、作者署名、作品清單、分段說明、清單入口自動更新、資料版本與錯誤復原。未授權改變 v029 大字顯示、排版、鍵盤收合、按鈕熱區、提示色與面板順序。既有第一層原文與指紋保留。
- 本工具屬個人即時工具，分享只放在「？」頂端，僅送出本工具名稱和固定網址。分享取消不複製，拒絕剪貼簿時顯示可選取的網址。錯誤對話框的重設限於語言與資料版本，保留私密設定及對話資料。
- 執行 `node --test` 和安裝 Playwright Chromium 後的 `node tools/smoke.mjs`。後者會斷網實開含中文和空格路徑的單檔、檢查首個可見文字框、18 語系說明、分享、復原與重新啟動，再測兩個分頁。正式站核對 `node tools/smoke.mjs --url https://peterkuo.github.io/big-text-board/`。產品理念見 [PRODUCT-STORY.md](PRODUCT-STORY.md)。
- 手機模擬不代表 iPhone 實機。實機另驗主畫面更新、原生分享取消、鍵盤與語音輸入。既有 v040 記錄中的功能限制以本次明確核准的範圍為準。

## v040 · 大字顯示與收鍵盤（定案追溯）

只補定案依據與驗收索引，未變更產品。見 [知識庫第一層](KNOWLEDGE.md) 的 `keep-big-text-board` 與 [驗收範圍](../tools/test-profile.json)。相關修改先對照原例、邊界和恢復步驟。裝置能力另驗，索引不代表實機通過。


## 長者閱讀優先（專案憲法）

先讀 [專案憲法與使用者原話](KNOWLEDGE.md) 第一層。凡改動可能影響字級、排版、鍵盤或操作列，對照 [v029 封存版](../history/v029.html) 與 Git `d46e761:index.html` 驗收。

1. 在 iPhone 主畫面安裝版確認版號，直向、橫向都檢查初始大字提示、末尾版號和操作鍵是否完整。
2. 輸入「好」按「完成」，等鍵盤動畫結束後確認字仍完整、置中、放大且持續可見。再點回輸入確認原文仍在。另測從系統鍵盤直接收起。若閃一下消失、被遮住或停在小字，判定未通過。
3. 比對短句、多行、刪回單字及旋轉後的排版，確認鍵盤開啟和收起時都依可用空間放大，超長內容能捲動閱讀。主畫面實機、Safari 分頁與模擬結果分開記錄，未測實機就標示待驗。

## v040 以完整 v029 為底，只加回三項功能

- 收尾狀態（2026-12-29）：正式版 `6572147`，GitHub Pages 與自動驗收通過。已模擬 v039 手動更新、離線重開 v040。本機清單已更新，公開清單已投遞 #249，收尾時仍待同步。使用者回報 iPhone 主畫面顯示應已恢復正常，本輪結案。未逐項確認橫向、系統收鍵盤和長時間防熄屏。
- 後續維護以 v040 為起點，保留 v029 的核心。執行 `node --test` 比對封存版，再從 [本機預覽](http://127.0.0.1:4417/big-text-board/) 與 [正式站](https://peterkuo.github.io/big-text-board/) 核對版號。若問題再現，先確認啟動方式、文字及鍵盤狀態，保留實機對照再決定如何處理。
- 真人指定並授權 Git、GH。取自 v029 正式提交 `f443a02`，保留原樣式、初始提示、輸入框、字級演算法、鍵盤收合、面板順序和原生清空確認。sw.js、versions.js 與離線建置沿用 v029。版本封存、測試與發布仍使用現行流程。後續請勿自行套回 v030～v039 其他功能或量測修正。
- 僅加回展示時請求防熄屏、面板內刪除常用句與清空最近紀錄後五秒內可復原，以及跨分頁寫入保護。復原保留後續新增資料，關閉面板或切換私密設定取消復原。原本清除對話後的六秒復原獨立保留。
- 17 項 Node 測試通過，新增 v029 樣式與核心程式原文比對。Edge 桌機及手機模擬兩頁預開、同時新增、刪除、另一頁再新增、復原、重載及清空最近後復原通過。WebKit 與 Edge 中，390×844 的「好」及 320×693 的「搞什麼」按完成後各自與原版文字區截圖一致。模擬防熄屏請求及釋放通過。

## v039 主畫面大字量測備援

- 使用者提供 v038 實機照片，鍵盤開啟時大字提示裁切或縮到最小，按完成後「搞什麼」貼頂且太小。已授權 v039 量測修正與 Git、GH。照片能確認症狀，尚無實機量測值可證明成因。
- 保留 v029 可見版面、字級規則與鍵盤流程。隱藏量測區移至視窗原點，和輸入框使用一致的文字縮放。捲動尺寸異常時，改用自然排版高度與文字範圍的下緣、寬度。煙霧測試加入提示和「搞什麼」的寬高異常、字級和置中檢查。
- WebKit 模擬 320×693、頂部留 72px、鍵盤上方 291px，提示 37px，完成後三字正常 150px，注入量測高度 0 或 99999 時 147px。檢視截圖文字完整，長文能捲動、刪回單字會放大。390×844 正常量測下，Edge 和 WebKit 的「好」完成後 367px，文字區截圖各自與 v029 相同。Node 16 項及 Edge 桌機手機煙霧測試通過。iPhone 主畫面仍須實機複驗三張照片的情境。

## v038 回復 v029 的大字顯示與鍵盤處理

- 使用者確認 iPhone 主畫面 v037 輸入「好」按完成後閃一下消失，指定 v029 為基準，授權 v038 Git 與 GH。v029（d46e761）與 v035（865f950）的 fitText、syncViewportHeight、dismissKeyboard 完全相同。以 v035 的 index.html 換版號，保留常用句同步、隱私、喚醒鎖與桌機 F2 提示。
- 恢復 v029 輸入框、提示排版、380px 上限與安全餘量。收鍵盤後高度 100%、頂端歸零。保留原本量測容許的水平 1px 誤差。後續調整先與 v029 比對，不以模擬取代 iPhone 主畫面實機確認。
- Windows WebKit、Edge 模擬 390×844 主畫面點完成，收鍵盤時刻意保留 132px 偏移，兩引擎皆回到頂端，提示 99px，單字「好」367px，文字框截圖各自與 v029 一致。直向單字 scrollWidth 比 clientWidth 多 1px，檢視截圖字形完整。另測直橫向、長文捲動、刪字放大及離線版兩引擎 × 18 語系 × 4 尺寸 × 6 組內容。Node 16 項及 Edge 桌機、手機煙霧測試通過。iPhone 實際鍵盤、主畫面閃字成因與修復效果待驗。

## v037 主畫面文字放大

- 使用者回報 iPhone 加入主畫面後文字沒有放大，指定 v037 直接 Git 與 GH。模擬 v036 文字框持續多報 1px 會從單字 371px 退到 24px，尚未確認實機成因。
- 改用獨立文字區塊量自然行高，再以原生文字框確認。必要時先增加高度，嚴格搜尋失敗且最小字仍只差 1px 時，才對該方向容許誤差。主畫面回前景、字型就緒、旋轉及失焦時重測，保留長文捲動。smoke 加入寬高各多報 1px 的提示及單字回歸測試。
- Node 16 項與 Edge 桌機手機煙霧測試通過。Windows WebKit、Edge 模擬主畫面五種尺寸，含鍵盤縮放、短句、多行、尾端換行、長文與單像素誤差。390×844 WebKit 繁中提示 108px，「好」在可視高度 447px 時 291px，恢復後 369px。離線版兩引擎各 18 語系 × 4 尺寸 × 6 組內容，未見文字框溢出。iPhone 主畫面實機、實際注音鍵盤與安全區仍待驗。

## v036 大字與完整顯示

- 真人指定 v036 並授權提交與發布。原正式版 v034，本機已提交 v035 跨頁常用句修正，接續為 v036。若正式站仍為 v034，僅封存已上線的 v034。Git 與實際部署以最新紀錄為準。
- 用同款原生文字框測量，自動搜尋可容納的最大整數字級，並核對畫面文字框。移除 380px 上限。可見高度獨立於鍵盤判斷，保留安全區、底部操作鍵和問號。超長文字保留 24px 下限與捲動。
- Windows Edge 模擬 18 語系 × 12 組視窗 × 6 組內容，1296 組未見文字框溢出或超出可視區。390×844 繁中提示 107px，縮至 744px 時提示及末行完整。離線單檔「吃飯了嗎」在鍵盤模擬高度 412px 時 138px，收起後 184px，9000 字可捲動，刪回單字後恢復。Node 16 項通過，Edge 桌機和手機煙霧測試通過。實機 iPhone Safari 鍵盤、聽寫、縮放及瀏海仍待確認。

## v033 依 REVIEW.md 完成 Top 3 與關鍵問題修繕（2026-12-26）

- **目前進度**：已完成 `v033` 實作、單元測試、穩定性靜態與煙霧測試，並提交推送至 `origin/main`（`webApps` 公開清單透過 `directory-queue` 排程／留待總控統一同步）。
- **本版變更（v033）**：
  - **常用／最近面板 `#sheet` 拇指友善化與刪除防呆（Top 1 + R098/R099）**：
    - 保留「從螢幕中段下滑」開啟手勢與向上滑關閉手勢，將 `.sheet-controls`（`#addCommonForm` 與 `.sheet-header` 分頁／清空／關閉列）移至 `.phrase-list` 下方貼靠拇指熱區。
    - 常用句 `✕` 刪除改為在面板內顯示 5 秒可點「復原」的 `#sheetToast`；新增超過 30 句上限時亦於 `#sheetToast` 溫和提示不再靜默截斷。
    - `#btnClearRecent` 移除瀏覽器原生 `confirm()`，改為行內二次點擊確認（3.5 秒自動取消），清空後同樣提供 5 秒 `#sheetToast` 復原。
  - **「？」視窗 `#appGuide` 兩層瘦身與去工程師腔（Top 2）**：
    - 第一屏聚焦高頻項目：強調區隔之 `#shareApp`、語言切換、圓角撥動開關風格之 `#privacy`、`#phrases` 與精簡為 2 行的加粗 `#instructions`（保留原 `I18N[*].guide` 與 18 份介紹頁相容）。
    - 將安裝教學、檢查更新、無網路備份檔（去除 `HTML` 術語，觸控裝置隱藏 `Ctrl+S / ⌘S`）、白話統計說明（去除 `· GoatCounter` 字樣）、`versions.js` 歷史版本、署名與 MIT 條款統一收進單一 `<details id="guideMore">`。
  - **展示態 `WakeLock` 與主畫面微調（Top 3 + R100）**：
    - 進入 `.presenting` 狀態自動請求 `navigator.wakeLock` 防止展示中途熄屏（離開展示態或切出前景自動釋放，不支援時靜默降級）。
    - 工具列 `.toolbar .btn` 維持 `36px` 視覺高度並以透明 `::before` 外擴觸控熱區達 `44px`、`gap` 增至 `10px`；展示態下 `#btnClear` 改為低干擾中性半透明色。
    - 18 語系 `placeholderDesktop` 全數補上 `F2` 常用句提示，並同步補齊 `guideMore`、`phraseRemoved`、`phraseLimit`、`recentCleared` 與更新後之 `emptyCommon`／`download`／`guideSteps`。
  - **版本與建置**：`node tools/prepare-preview.mjs` 編為 `v033` 並重建 `version.js` 與離線單檔 `bigTextBoard.html`。
- **已驗證（v033）**：
  - `node --test`：**15/15 通過**（新增 `v033` 面板順序、無原生 `confirm()`、Toast 復原、`#guideMore`、2 行 `guideSteps`、`F2` 提示與 `wakeLock` 回歸測試）。
  - `stability-lint big-text-board`：**0 error(s), 0 warn(s)**。
  - `stability-smoke big-text-board`：**5/5 gates 通過**。
- **待實機驗證**：iPhone/iPad Safari 與 Android Chrome 單手拇指操作 `#sheet` 底部控制列、WakeLock 實機常亮、原生虛擬鍵盤收合與聽寫。

## v032 R2 規範升級、UI 打磨、CI 與發布（2026-12-25）

- **目前進度**：已完成 `v032`（對齊 `webapp-kit` `d6540e5` 四層知識庫、防禦性前端、系列 Design Tokens、微互動契約、UI 細節打磨、GitHub Actions CI），已封存上一版 `v031`（`35d7711`）至 `history/v031.html`，待執行提交與推送 `origin/main`（`webApps` 公開清單留待協調者統一批次同步，本輪未修改）。
- **本版變更（v032）**：
  - **四層 `docs/KNOWLEDGE.md`**：對齊範本重整為四層（願景／憲法／真人原話 → 給人看的技術真相 → 核心決策與踩坑 → 近期收件區），保留所有既有原則、原話與避坑紀錄（≤ 150 行）。
  - **防禦性前端與穩健性**：
    - `STORAGE_KEYS.schema = 'bigTextBoard.schemaVersion'`（`SCHEMA_VERSION = 1`），`loadList()` 新增字串與空白過濾、依類別限制上限（最近 20／常用 30），損毀 JSON 與非字串元素安全降級不拋錯。
    - 新增全域 `window.error` / `unhandledrejection` 逃生出口 `#errorBanner`（獨立於主腳本、18 語系翻譯、忽略 `AbortError` 與 `ResizeObserver loop`、僅透過 `localStorage.removeItem` 清除 6 個已知鍵，相容 `history.mjs` 隔離）。
    - 嚴格零外部執行期依賴（Zero CDN Drift），離線建置精準白名單維持不變。
  - **系列一致性、微互動與 UI 打磨**：
    - `:root` 對齊共用 Design Tokens：`--bg`、`--surface`、`--ink`、`--accent`、`--line`、`--radius`、`--tap-min: 44px`，保留 v027 深色閱讀器色系（`--muted` 微調至 `0.42` 改善大字提示可讀性 ≥ 3.1:1）。
    - 補齊 `@media (prefers-reduced-motion: reduce)` 與 `<meta property="og:image" content="https://peterkuo.github.io/big-text-board/icons/board-512.png" />`（離線／封存建置自動剝除）。
    - R053 分享鈕（沿用「？」頂端位置、僅分享乾淨正式網址）成功複製改用浮動不擠動版面之 `#shareToast`（置於 `<dialog>` 內確保 top-layer 可見、1.8 秒自動淡出）；剪貼簿被拒時於 `#shareStatus` 顯示可一鍵全選的 `<bdi class="share-url-copy">`。
    - 補齊 `?` 快捷鍵開說明（焦點在輸入框／面板開啟／組字中／組合鍵時停用），與既有 `Esc`、`F2`、`Ctrl/⌘+S` 一致。
    - 常用／最近面板之 `.tab`、`.btn.sm`、`.add-input` 與 `#appGuide summary` 全數達 `44px` 觸控高度；補齊 `.btn.primary:hover`、`.phrase-btn:hover`、`.icon-btn:hover`、`.add-input:focus`、`#appHelp` 毛玻璃襯底與按壓縮放回饋（工具列 `.btn` 依 v031 決議維持 `36px` 保留最大大字空間）。
  - **CI 與煙霧測試**：新增 `.github/workflows/verify.yml`（執行 `node --test`、Playwright `tools/smoke.mjs` 與公開站部署後 `--url` 檢查）與 Silent-on-Pass 之 `tools/smoke.mjs`。
  - **歷史封存與離線建置**：`node tools/prepare-preview.mjs` 編為 `v032` 並重建 `bigTextBoard.html`、`version.js`；`node tools/history.mjs 35d77111036f6f183e8ab99c83f2e9b33dde5713` 封存 `v031` 並更新 `history/index.json`。
- **已驗證（v032）**：
  - `node --test`：**14/14 通過**（新增 R2 Tokens／`prefers-reduced-motion`／`og:image`／`#errorBanner`／`#shareToast`／`schemaVersion`／`?` 快捷鍵／損毀 JSON 防護測試）。
  - 無頭 Edge CDP 煙霧測試（暫存腳本已刪）：桌面 `1280x800`、手機 `390x844`（`zh-TW`＋`ar` RTL）及離線單檔 `file://bigTextBoard.html` 均 0 `console.error`、0 `pageerror`、0 HTTP≥400、0 外部請求、0 水平溢位；驗證無重複 `id`、`?` 快捷鍵（輸入框內停用／外部開啟）、草稿重整還原＋`schemaVersion=1`、清除／復原、R053 分享 Toast 0px 位移與 1.8s 淡出及剪貼簿拒絶退回、損毀 JSON 與非字串元素安全降級、面板控制項 ≥ 44px、`#errorBanner` 顯示／關閉、`history/index.json` 頂筆為 `v031`。
- **下一步**：協調者統一批次同步 `webApps` 公開清單至 `v032`；實機驗證 iPhone/iPad Safari 與 Android Chrome（含 R053 原生分享 Toast、R037 清單入口更新、R034 閱讀排版、面板 44px 觸控、錯誤逃生出口與系統 `prefers-reduced-motion`）。

## v031 實作、發布與收尾（2026-12-25）

- **目前進度**：已完成 `v031` 實作、自動化驗證、本機提交與發布至 GitHub Pages。
- **本版變更（v031）**：
  - **R053 分享按鈕**：歸類「純個人即時工具」，於「？」說明視窗頂端（標題列下方第一個操作）新增 18 語系分享鈕 `#shareApp`（高度 44px），優先呼叫原生 `navigator.share`，失敗時依序退回剪貼簿複製與可選取網址提示；**只分享乾淨正式網址 `https://peterkuo.github.io/big-text-board/`，絕不帶入目前輸入內容或網址參數**。
  - **R037 清單入口 `from=webApps`**：`sw.js` 與 `index.html` 辨認 `?from=webApps` 改走 `browser` 快取、設定 `window.__fromWebApps = true`、移除 URL 中的 `from=webApps` 與 `__launch`（保留 `?lang=`），絕不觸碰個別主畫面安裝版快取；`tests/update-modes.test.mjs` 新增對應回歸測試。
  - **R034 說明分段與重點粗體**：`#instructions` 改為 4 段主題段落搭配 `<strong>` 標示關鍵動作（以 DOM API 安全渲染，18 語系全覆蓋），保留既有 `guide` 欄位與 18 份 SEO 介紹頁相容性。
  - **離線與版號**：`tools/offline.mjs` 與 `tests/board.test.mjs` 精準白名單單一 `SHARE_URL` 與 `#moreApps`；經 `node tools/prepare-preview.mjs` 編為 `v031` 並重建 `bigTextBoard.html` 與 `version.js`。
  - **工具列 `.btn` 高度**：維持 `36px`，保留最大垂直大字空間。
- **已驗證（v031）**：
  - `node --test`：**13/13 通過**（含 R037 `from=webApps` 測試與 R053/R042 離線白名單測試）。
  - 無頭 Chrome CDP：桌面 `1280x800` 與手機 `390x844` 均 0 `console.error`、0 `pageerror`、0 失敗請求、水平溢位 0；驗證 `?from=webApps&lang=zh-TW` 清除 `from` 並保留 `lang`、R053 分享只帶乾淨網址不洩露板面文字、18 語系手機寬度「？」4 段粗體說明 0 溢位、`localStorage` 重整還原、`file://` 離線單檔皆通過。
- **下一步**：實機驗證 iPhone/iPad Safari 與 Android Chrome（含 R053 原生分享、R037 清單入口更新、R034 閱讀排版）；若終端直連 `github.io` 逾時，連線恢復後於 `webapp-kit` 補跑 `node tools/publish-app.mjs big-text-board --sync`。

## v030 階段收尾與發布（2026-12-25）

- **目前進度**：已完成 `v030` R042 修補、離線與測試白名單、專案知識庫建檔、自動化驗收，並已向共通規範登記提案 **R076**（事件 `#2748`：R042 全螢幕無頂列專案例外 App 之 `by TaiOne` 署名位置）。本版依使用者授權提交並發布至 GitHub Pages 及同步兩份清單。
- **已修補項目**：
  - 補齊 **R042**：於「？」標題列版號後同一行顯示不可點擊、可選取之 `v030 by TaiOne`（`#appVersion` 維持純版號 `v030`，署名略淡 `#9c9ca6` 保持對比）；於「？」頁尾最後新增 18 語系原生連結 `#moreApps` 指向 `https://peterkuo.github.io/webApps/`（`target="_blank" rel="noopener noreferrer"`，含「另開新分頁」`aria-label`，觸控高度 ≥ 44px）。
  - 依 R042 與 R045 提案方向更新 `tools/offline.mjs` 與 `tests/board.test.mjs`，僅精準白名單單一 `id="moreApps"` 公開清單連結，其餘 `https?:` 與外部依賴仍嚴格阻擋。
  - 執行 `node tools/prepare-preview.mjs` 編為 `v030` 並同步重建 `bigTextBoard.html` 與 `version.js`。
  - 建立 `docs/KNOWLEDGE.md` 專案知識庫（整理既有憲法原則、關鍵決策、踩坑解法與待確認項目）。
- **怎麼測試**：
  - 單元測試：`node --test`（**13/13 通過**）。
  - 靜態與無頭瀏覽器（Edge CDP）：桌面 `1280x800` 與手機 `390x844` 均 0 `console.error`、0 `pageerror`、0 失敗請求、水平溢位 0、`?` 與清除鍵可見；驗證輸入、R042、常用句新增與選取、清除與 6 秒復原、私密模式防漏、`F2`/`Escape`、清空私密草稿後重整 `localStorage` 還原；18 語系手機寬度「？」視窗 0 溢位且 `v030 by TaiOne` 單行、`moreApps` 高度 ≥ 44px；`file://` 離線單檔與歷史清單（最近 3 筆、`active: v030`）正常。
  - 本機預覽：`node ../webapp-kit/tools/catalog.mjs --refresh` 後開啟 `http://127.0.0.1:4417/bigTextBoard/?lang=zh-TW`。
- **已知限制與待實機項目**：
  - iPhone/iPad Safari 與 Android 手機/平板 Chrome 的直橫向、安全區、原生虛擬鍵盤收合（含編輯中清除／復原防穿透）、聽寫、主畫面安裝名稱與離線快取更新、Mac 實體鍵盤 `⌘S`、母語校對、GoatCounter 後台收件與搜尋收錄仍待實機／後台確認。
- **下一步（待下次討論確認）**：
  1. **R053 分享按鈕配置**：建議歸類為「純個人即時工具」，置於「？」說明頁頂端顯眼處（不加主畫面按鈕），僅分享乾淨正式網址，絕不帶入目前輸入內容。
  2. **R037 清單入口 `from=webApps`**：目前 `sw.js` 僅辨認並清除 `__launch=browser`，尚未接入 `from=webApps`。
  3. **R076 / R042 空白大字提示版號專案例外複核**與 **R045 提案定案後對齊**。
  4. **R034 說明文字分段與重點粗體**：目前 `#instructions` 為單段 `t.guide`，若改分段加粗須同步更新 18 份語系介紹頁。
  5. **工具列 `.btn` 觸控高度**：目前為 `36px`，是否調高至 `44px` 涉及極簡比例取捨。
- **規範人工比對說明**：無 `.webapp-kit` 基準（舊專案），已人工比對 `webapp-kit` 共用 `AGENTS.md`、`design.md`、`languages.md`、`legal.md`、`publishing.md` 與 `dispatch`/`audit` 狀態。

## v029 更新說明（R030）

- 「？」把更新與下載說明各自放在對應操作旁。另存目前版本不會更新主畫面版。區網 HTTP 無 Service Worker 時不顯示手動更新指示。保留既有更新機制，依本輪授權提交及發布，手機實測待確認。

## 目前狀態（2026-12-20）

- [大字對話板正式站](https://peterkuo.github.io/big-text-board/) 已部署 v028，main 與 GitHub 均為 27bcf0c。公開 webApps v040（94afe56）列出 v028，webapp-kit 共用規範已本機提交 fec084a。
- v029 最初僅核准本機實作及預覽，後續已核准隨更新說明一併發布。v028 在 Edge 模擬觸控中，編輯時按下清除會立刻清空，但放開後瀏覽器合成的 click 可能落在復原上。v029 保留原有 pointerdown 清除與焦點處理，已清除時在 touchend 阻止合成點擊。展示狀態仍靠 click 清除，復原可立即點。請用 iPhone Safari 驗證鍵盤開啟時的清除及復原，再確認是否存檔發布。
- 已同步共用庫 AGENTS.md、publishing.md、開工說明、範本及測試。所有新舊 App 在首次預覽前先編號，發布沿用。舊專案逐案銜接。不重新初始化或搬動專案。下次接手先看 AGENTS.md 與最新 Git 差異。

## 已確認設計

- 手持裝置優先、桌面可用。極簡深色自動大字，手機用原生鍵盤聽寫。依 iPhone 回饋恢復 v027 的大字提示、配色、間距、按鈕比例與右下問號。版號附在提示文字末尾，展示不佔版面。移除下拉時的提示條。量測空白文字時避開右下問號，鍵盤改變可視高度時重新排版。保留鍵盤防穿透、視窗高度偵測及中段下滑。桌面用 F2 或問號開啟常用與最近。
- 清除後 6 秒內可復原，開始新訊息或切換隱私時取消。清空最近需確認。Esc 先關閉面板，避免輸入法組字及關閉說明時誤清。自訂句與最近沿用既有儲存鍵，常用最多 30、最近最多 20。
- 預設本機保留草稿與最近紀錄。啟用不記錄對話後移除已存草稿，當前文字仍可展示。先前紀錄隱藏而不刪除，重開仍維持此設定。切回記錄時不回存私密草稿，清除或換句後恢復。常用句始終獨立保存。舊版或尚未重新載入的分頁不會理解新偏好。使用共用裝置時先關閉舊分頁。
- 語言優先順序為網址、手動選擇、瀏覽器第一語言、英文。自動不沿用次選。介面與安裝名稱涵蓋 18 語系，阿拉伯文 RTL。網址切換不覆寫偏好。舊有 17 個介紹頁路徑保留，新增 bn/。搜尋標籤維持原專案設定，19 個網站地圖入口。Google 擁有權、提交與收錄未查後台。

## 原始碼、快取與建置

主程式和 APP_VERSION 在 index.html。主站固定路徑 GoatCounter，不記輸入或參數，介紹頁已移除舊腳本。未向統計後台製造驗收流量。詳見 RIGHTS.md。使用原本專案的 Git 隱私設定。

- 先核對 origin/main。預覽前執行 `node tools/home.mjs`、`node tools/prepare-preview.mjs`、`node --test`。第一步同步 18 份安裝檔與 tools/directory-names.json，第二步按最後推送版號準備本輪編號，呼叫 tools/offline.mjs 產生 bigTextBoard.html 和 version.js。保留產物。授權修改時先同步 index.html 內的 MIT 全文。
- 共用庫的 catalog.local 已登記 bigTextBoard。服務未啟動時執行 `node ../webapp-kit/tools/catalog.mjs`。執行 `node ../webapp-kit/tools/catalog.mjs --refresh` 後開啟 http://127.0.0.1:4417/bigTextBoard/?lang=zh-TW 。Local 預覽 v029，正式版與公開 webApps 列 v028。區網 HTTP 可測介面，離線快取應用 localhost 或正式 HTTPS 驗收。
- sw.js 分 browser 與 manual 快取。一般分頁自動查版，localhost 另允許同版預覽。安裝版只透過問號手動更新，下次開啟套用。舊 worker 遺漏下載檔時僅補同版內容。Ctrl+S、⌘S 與問號讀取同一份固定 HTML，檢查版號，禁止使用即時 DOM。下載不含統計、外部依賴與使用者資料。
- versions.js 按需取 history/index.json，預設顯示最近三版，支援展開、開啟與下載。已封存 v001 至 v027，下一次發布再封存 v028，早期歷史重整對照保留在 tools/history.mjs。舊版語音辨識停用，使用獨立儲存區。新封存沿用對應提交的乾淨單檔。重大風險填入 tools/blocked-versions.json 並移除已上線檔案及索引。保留歷史版原授權。

## 發布與剩餘事項

獲准後才檢閱差異、選擇性暫存、檢查並提交。核對 GitHub CLI、main、origin、相鄰 webApps 乾淨且與遠端同步、共用清單服務執行中。從乾淨 main 執行 `node tools/publish.mjs`，核對上次 Pages 部署與已預覽的版號後封存、測試、推送並同步公開目錄與 Local。若已推送只需補驗收或目錄，重試同一提交。以 `git rev-parse HEAD` 和 `git ls-remote origin refs/heads/main` 比對提交，核對正式站 version.js、畫面、下載與目錄。本次發布另核對 GitHub About 的英文用途、支援平台及正式網址。

## 驗收紀錄

- v029 的 Node 24 測試 13 項通過，新增觸控清除與展示模式的回歸測試。Edge 模擬 8 組手機和平板視窗（含橫向、縮小可視高度及 file://），兩種模式的清除和立即復原均通過。另通過 6 秒逾時、桌面滑鼠、Esc 與 Enter，區網預覽顯示 v029。
- v028 正式首頁與下載、歷史 v027、版本和快取檔與發布內容相符。Edge 驗證展示時清除、復原、離線重開、27 筆歷史及下載。編輯時的觸控問題如上。公開目錄核對 18 語系、離線檔，模擬目錄 v039 快取自動更新至 v040 通過。
- v028 Node 24 測試 12 項通過。含語言、網站地圖、安裝名稱、離線檔、私密草稿、當前與歷史版資料隔離、更新模式、失敗保留舊快取與統計範圍。另以 266c51f 原始檔在記憶體試建 v027 封存，含 MIT 與隔離鍵。
- v028 再驗證 18 語系 × 9 組模擬可視高度共 162 組，未見提示裁切。390×844 繁中提示初始字級 99px、可視高度縮為 426px 後 63px，最下方版號避開問號。下滑沒有小字提示並可選句。此為 Edge 改變 visualViewport.height 的模擬，無法代表 Safari 原生虛擬鍵盤。
- Windows Edge 模擬 12 組視窗與 18 語系，216 組檢查語言、安裝名稱、說明橫向溢出與提示高度。另測鍵盤、滑鼠、觸控下滑、復原與逾時、清空取消、隱私切換、最近與常用、RTL、網址優先、切回自動、調整視窗、歷史 3/26 筆及 v026 資料隔離。
- Edge Ctrl+S、模擬 Meta+S 與問號取得相同檔案。空資料夾、乾淨環境斷網 file:// 可輸入、切孟加拉文及重載，無額外請求。另模擬分頁升到 v028、安裝版保留 v027，手動更新後保留進度，離線可下載。舊 v027 有文字時點問號會因失焦而隱藏，模擬測試以程式觸發舊版問號。候選版已修正，實際點擊通過。
- 待驗證 iPhone、iPad Safari、Android 手機與平板 Chrome 的直橫向、瀏海與手勢區、虛擬鍵盤、聽寫、長時間握持、安裝名稱及圖示、舊快取交接和離線重開。Mac 實體鍵盤 ⌘S、母語校對、GoatCounter 後台收件和搜尋收錄仍待驗。
