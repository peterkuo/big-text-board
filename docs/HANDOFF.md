# 大字對話板交接

## 接手總覽（2026-12-20）

- **目前版本與分支**：`main` 乾淨且與 `origin/main` 同步於 `c619300`（**`v027`**，下一版請用 `v028`）。
- **正式站與外部服務**：
  - 正式站：`https://peterkuo.github.io/big-text-board/`（GitHub repo：`peterkuo/big-text-board`，MIT License）
  - SEO / 驗證：17 語系落地頁（`<lang>/index.html`）、`robots.txt`、`sitemap.xml` 皆已上線；Google Search Console `<meta>` 驗證已埋入 `index.html`。
  - 瀏覽統計：`taione.goatcounter.com`（詳見下方 `v025`，僅於正式站線上頂層頁計數，不帶私人參數）。
- **Git 與開發規範**：
  - 本專案本地 `git config` 已鎖定為 GitHub 隱私信箱 `peterkuo <785511+peterkuo@users.noreply.github.com>`，**勿改回個人信箱**。
  - 架構與 iPhone/Android 避坑規則（禁用 iOS `webkitSpeechRecognition`、`dismissKeyboard()` 防穿透、`visualViewport` 偵測鍵盤、中段下滑防下拉重整等）見根目錄 `AGENTS.md`。
  - 常用指令：執行全部測試 `node --test tests/`；重建 18 份安裝檔 `node tools/home.mjs`；從乾淨 `main` 發布與封存歷史版 `node tools/publish.mjs`。
- **目前待辦／待實機驗證**：
  - iPhone / iPad / Android 實機驗證：`v027` 舊快取補檔、`v026` 歷史版本選單與單檔下載、`v024` 瀏覽器自動更新 vs 主畫面手動更新切換。
  - Google Search Console 提交 `sitemap.xml` 後持續確認 17 語系收錄狀態。

## v027 快取補檔

- 舊背景程式可能已更新頁面和版號，卻未快取新增的 versions.js。啟用和開啟時檢查已保存的頁面，只補回缺少的歷史選單腳本。保留主畫面手動更新、既有版號和偏好，斷網時維持原快取。舊版清單與檔案仍按需取得。
- 測試涵蓋舊快取換版、安裝版維持原版與斷網重開，實機待驗證。

## v026 歷史版本

- 「？」歷史版本按需顯示最近三個舊版，可展開全部，在新分頁開啟或下載固定 HTML。偏好按版本隔離，已安裝版維持原更新方式。
- v001–v018 的部署提交早於 Git 歷史重整，已逐版比對 index.html 物件，保留原部署識別碼及目前可追溯的對照。早期語音辨識停用，維持本機文字操作，暫存的復原內容也依版本分隔。尚未使用版號時的部署不另編版號。
- history/index.json 記錄實際推送或部署的版本、日期與來源提交。首批回補僅收錄可確認版號的版本。同版多次部署取最後一次。
- 從乾淨 main 執行 node tools/publish.mjs，先核對上次部署。封存工具 tools/history.mjs 依原提交產生單檔，保留授權，不含使用者資料，不更新或追蹤。重大風險版填入 tools/blocked-versions.json 並移除索引及檔案。驗收新舊版開啟、離線、偏好隔離及目錄同步，實機觸控與主畫面仍待確認。

## v025 正式站瀏覽統計

- 使用 taione 的 GoatCounter，限定正式站 /big-text-board/ 及其 index.html。線上頂層頁面可見時只計一次，僅傳固定路徑、固定標題及隨機防快取值。不載入第三方統計腳本。此設定取代先前統計相關紀錄，搜尋驗證維持原狀。
- 執行 node --test tests/page-view.test.mjs 檢查私人參數隔離及離線、預覽、其他路徑不計數。發布時另核對正式請求，後台收件須獨立確認。

## v024 依開啟方式更新

- 一般分頁在開啟或重載時自動查版，主畫面與獨立安裝版保留舊有 manual 快取，只有從說明按「檢查更新並安裝」才更新。browser 快取獨立，整批取得成功才換版。離線沿用可用快取，下載的 HTML 維持原版。此規則取代下方舊版兩種方式都手動更新的紀錄。
- 沿用首頁內的 APP_VERSION。舊版 Service Worker 尚未交接時，可能需要再開啟一次。實機待測 iPhone、iPad、Android 手機與平板，特別是主畫面與瀏覽器交替開啟。
- 本機驗證通過 Node 測試 3 項。Edge 手機尺寸模擬以先前 Git 版建立快取，再切換新版，確認一般分頁自動升級、模擬主畫面保留原版、手動更新後兩種模式均可離線重開。

### 先前紀錄

- 本次發布目標 v023，分支 main。已驗證 18 份安裝檔及 Edge 本機繁中預填「大字對話板」。Node 測試 2 項通過。 上線後核對公開目錄、正式快取與本機清單。

## 主畫面預設名稱

- 依既有介面語言選擇安裝名稱，保留繁簡中文代碼對應。 名稱沿用公開目錄，啟動位置不隨語言改變。
- 更新 index.html 的 homeNames 或圖示後執行 node tools/home.mjs，重建 18 份安裝檔。 sw.js 快取各語系安裝檔。 統計腳本僅在連線的正式站載入，避免離線檔等候外部資源。
- 本機共用清單已刷新。Edge 手機尺寸模擬驗證 Apple 名稱、瀏覽器解析的安裝檔、語言切換和斷網重開。另測 file:// 離線開啟。 iPhone、iPad 及 Android 的實機新增、圖示文字與啟動仍待驗證。既有圖示不保證自動改名。本次主畫面名稱更新列入 v023，沿用 https://peterkuo.github.io/big-text-board/ 的 main 根目錄部署。

第 22 版依 webapp-kit 的 publishing.md 補零為 v022。這是同一版的格式修正，下一次內容更新為 v023。主分支 main，公開專案 peterkuo/big-text-board，正式站 https://peterkuo.github.io/big-text-board/ 。專案沿用單檔 HTML，操作與技術限制見 AGENTS.md。

- index.html 的預設提示、各語系的輸入提示與問號視窗要用同一版號。空白提示量測時保留完整的括號與版號寬度，使用者打字時沿用原有的大字演算法。
- sw.js 保留手動更新。v22 快取收到 v022 時，允許手動安裝一次，不回退到短版號。舊頁面用數值比較，可能顯示「已是最新版」，重開才看到補零。自行保存的單檔不會更新。
- 測試指令為 `node --test tests/version.test.mjs`。在 Edge 模擬 17 語系、5 組手機和平板尺寸，確認括號與版號可見。以暫存伺服器模擬 v22 手動更新後斷網重開，驗證 v022 及原文字保留。iOS、Android 實機與主畫面待測。
- 共用測試清單與 webApps 的網頁、離線快照、即時核對以三位數顯示。發布前各自檢查 Git 狀態。此專案無自動發布工具，v022 補零已完成，主畫面名稱更新遞增至 v023，另核對正式頁面與公開清單的版號。
