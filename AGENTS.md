# 大字對話板協作規則

本專案是獨立的舊專案。先讀相鄰 webapp-kit 的 AGENTS.md、design.md、languages.md、legal.md、publishing.md，再讀 README.md、docs/HANDOFF.md 和目前工作區差異。使用繁體中文（台灣），先討論，確認實作後才動工。預覽後另外確認 Git 與 GH。未取得同意不暫存、提交、推送或發布。

## 已確認的產品決定

每次開工先讀 [專案憲法與使用者原話](docs/KNOWLEDGE.md) 第一層。長者閱讀優先。**大字顯示、排版與鍵盤收合以 v029 為準，未經使用者明確同意不得改變。** 涉及這三項或控制列時，依[交接紀錄](docs/HANDOFF.md)對照 v029 驗收。

- 用於與長輩、聽障者或在吵雜環境中面對面溝通。iPhone、iPad、Android 手機及平板優先，保留電腦操作。全螢幕深色，字盡量放大，輸入、修正及換句不要跳動。主畫面維持極簡。
- 沿用原 v027 大字提示、顏色與排列。版號接在空白提示末尾，問號在右下角，展示時隱藏。這是頂部版號的專案例外。下滑叫出面板，全程不另顯示小字提示。完成只在手機虛擬鍵盤開啟時出現，展示僅留會淡化的清除。清除後短暫允許復原。
- 問號內放語言、隱私、操作與安裝說明、離線下載、歷史版本、更新與署名。常用與最近支援中段下滑、問號入口及 F2。Esc 優先關閉浮層，組字期間不要清除。
- 文字、最近紀錄與常用句限本機。私密模式不保存草稿和新對話，既有最近紀錄隱藏，常用句分開保存。保留舊儲存鍵，不回填私密內容。下載不得序列化目前頁面。

## 架構與驗收

- 主程式、樣式、18 語系、版號與安裝名稱在 index.html。versions.js 負責線上歷史清單，sw.js 管理兩種快取。保留語系介紹頁、網站地圖和原有驗證標籤。離線建置以標記去除網站專用區段。
- 先核對 origin/main，預覽前執行 `node tools/prepare-preview.mjs`，再測試和刷新 Local。發布時使用已預覽的版號。建置、測試及預覽見 README。維護 MIT 全文、原權利人、TaiOne 純文字署名和臺灣寄語。自動產物跟來源一起檢查。歷史版保留各版授權與資料隔離。
- 只有核准發布時才使用 tools/publish.mjs。保留此儲存庫的 Git 隱私身分，不改全域設定。正式部署與兩份目錄須分開核對。實機、模擬、未測項目分開記錄。

## 原專案手持裝置避坑紀錄

These behaviors were battle-tested on real iPhone Safari & Android Chrome devices:

1. **Do NOT use `webkitSpeechRecognition` on iOS Safari.**
   - iOS Safari suffers from WebKit Bug #317741 where the 2nd recognition session silently loses hardware microphone access (URL bar shows mic icon, iOS status bar has no orange dot, `onresult` never fires).
   - Instead, rely on the OS-native keyboard dictation microphone (iOS bottom-right 🎙️ / Android Gboard 🎙️), subject to device settings and OS availability.
2. **Keep `dismissKeyboard()` for the `Done` button on iOS.**
   - On iOS Safari, calling only `board.blur()` often fails to dismiss the keyboard during active IME/dictation, and hiding `btnDone` on `pointerdown` causes a ghost `click` to fall through to `#board` underneath and immediately re-open the keyboard.
   - `dismissKeyboard()` temporarily sets `board.readOnly = true`, blurs `board`, and enforces an `ignoreFocusUntil` (450ms) guard before restoring `readOnly = false` (320ms).
3. **Keep `pointerdown` + `e.preventDefault()` on `btnClear` (while editing).**
   - Waiting for `click` while the iOS keyboard is open triggers `blur` first, shifting the toolbar down before `click` completes and forcing the user to tap twice.
4. **Keep `overscroll-behavior-y: none` + `{ passive: false }` `touchmove` interception.**
   - Prevents Safari/Chrome pull-to-refresh from colliding with the mid-screen swipe-down phrases gesture.
5. **Keep `.toolbar-dock` as `position: absolute` inside `.app` (whose height tracks `window.visualViewport.height`).**
   - Ensures the floating toolbar sits cleanly right above the virtual keyboard on mobile without wasting vertical space.

---


維護「大字顯示與收鍵盤」前、送驗與交付前，先讀 [知識庫第一層](docs/KNOWLEDGE.md) 的 `keep-big-text-board` 及原決議。依 [驗收索引](tools/test-profile.json) 與前版獨立封存比對。缺件、衝突或改變真人取捨時，暫停相關自動改寫及放行，保留原始證據。 執行 `node --test tests/constitution.test.mjs`。指紋異動須核對前一份獨立封存與取代授權，不得為使測試通過而重建。
