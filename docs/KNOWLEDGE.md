# big-text-board 專案知識庫

> 最後壓縮日期：2026-12-25（R2 四層升級與壓縮）
> 本檔為 `big-text-board` 專案專屬知識（純標準 Markdown、隨專案 Git 保存，換任何 AI 皆可無痛接手；壓縮後 ≤ 150 行，不抄錄全域共通規範）。完整規則見 `../webapp-kit/docs/KNOWLEDGE.md`。

## ⚠️ 待裁決衝突／待確認是否過時

- R076（本專案提出：R042 全螢幕無頂列專案例外 App 之 `by TaiOne` 署名位置）與 R045（R042 連結納入離線與封存白名單）待共通規範正式拍板。

## 🎯 第一層：願景、憲法與真人原話（神聖不可動區）

> 僅在使用者明確拍板後才可增修或廢止；壓縮時不得自動刪除或改寫。任何 AI 接手前必先完整閱讀此區。

### 專案願景與「為什麼要做」
- 讓長輩、聽障者或在吵雜環境中的人，打開就能用最大字體面對面溝通；免註冊、零外部依賴、18 語系且可完全離線使用。

### 🏛️ 不可動憲法原則
- **最高優先是讓看不清小字的長者看清楚。** 介面文字、提示與按鈕標籤都要盡量大。已輸入的對話文字最重要，應以能完整顯示的最大字級盡量填滿螢幕。不可為了裝飾、留白、次要提示或共用版型縮小對話文字。
- 輸入時依鍵盤上方可見範圍放大。收起鍵盤、旋轉螢幕或改字後，依新的可用空間重新放大。文字不可被裁切或遮擋。超長內容保留捲動閱讀，避免縮成長者看不清的小字。
- 面對面大字溝通優先，全螢幕深色、字盡量放大、輸入與換句不跳動，主畫面極簡無額外提示條。
- 沿用 v027 大字提示、配色與右下問號（展示時隱藏），版號接在空白提示末尾（頂部版號專案例外）。
- 不使用 `webkitSpeechRecognition`，改依賴作業系統原生鍵盤聽寫（WebKit Bug #317741）。
- 文字、最近紀錄（最多 20）與常用句（最多 30）僅存本機；私密模式不寫入草稿與新對話，保留舊儲存鍵且不回填私密草稿。
- 離線單檔與歷史封存不得序列化即時 DOM，不含統計、外部依賴與個人資料；保留 MIT 全文、peterkuo 與 TaiOne 署名及歷史版資料隔離。
- 正式站僅在前景連線時送固定路徑 GoatCounter 計數，排除參數、片段、輸入與離線檔。

### 🗣️ 真人關鍵原話摘錄（原汁原味保留，公開專案不含個資）
> 這個 app，ui 的字要盡量大。充滿螢幕。因為使用者是老人，就是看不清楚才要大字。
>
> 要讓已輸入的字，最大的顯現在螢幕上

- `2026-12-25`：「不影響流程的幕後穩定性由 AI 直接決定」（授權 R053／R037／R034／工具列高度拍板並維持穩定性）

## 💡 第二層：給人看的技術真相與決策依據（消滅 AI 黑盒）

> 用白話記錄「AI 知道、但真人未必清楚」的平台限制、隱藏假設、技術取捨代價與未來升級選項。

- `2026-12-20`｜為何放棄瀏覽器語音辨識｜iOS Safari 的 `webkitSpeechRecognition` 第二次啟動會靜默失去麥克風（WebKit Bug #317741），改用系統鍵盤聽寫最穩；代價是可用性取決於各人鍵盤與系統設定。
- `2026-12-20`｜雙快取隔離（`browser` vs `manual`）｜瀏覽器分頁與 `?from=webApps` 清單入口每次開會自動更新；主畫面安裝版只在「？」手動按更新後下次開啟套用。代價是舊分頁不會即時理解新設定，共用裝置建議先關舊分頁。
- `2026-12-20`｜離線單檔永遠固定版本｜`bigTextBoard.html` 不連網、無 Service Worker、不自動更新；想用新版須重新下載。
- `2026-12-20`｜歷史版 `archive:` 前綴隔離｜`tools/history.mjs` 會自動改寫所有 `localStorage.getItem/setItem/removeItem(` 加上版本前綴，因此程式嚴禁使用 `localStorage.clear()`。
- `2026-12-25`｜工具列 `.btn` 維持 `36px`（對照全系列 `44px`）｜刻意保留主畫面最大垂直大字空間；但常用／最近面板與「？」視窗內所有互動控制項（含 `summary`、`tab`、`add-input`）皆已拉齊 ≥ `44px`。
- `2026-12-25`｜`localStorage` 與 `schemaVersion`｜所有讀寫包 `try/catch` 並過濾損毀或非字串陣列元素（`v032` 新增 `bigTextBoard.schemaVersion = 1`），避免無痕模式、配額滿或損毀 JSON 造成白屏，同時原封保留舊鍵。
- `2026-12-25`｜私密草稿切回後仍不回存｜屬預期防護：`privateDraft` 須清空或換句才解除，避免原本的私密內容被意外寫回本機。

## ⭐ 第三層：核心決策與踩坑解法（按重要度排序）

### 關鍵決策（為何這樣做）
- `2026-12-20`｜18 語系與安裝名稱｜涵蓋 18 語系（含 `bn/`、阿拉伯文 RTL），`tools/home.mjs` 同步 18 份 manifest 與 `tools/directory-names.json`；網址 `?lang=` 優先且不覆寫手動偏好。
- `2026-12-25`｜R042 署名與連結（v030）｜「？」標題列顯示不可點擊、可選取之 `vXXX by TaiOne`（`#appVersion` 僅存版號），底部放置 18 語系 `#moreApps` 指向 `webApps`；離線建置精準白名單單一 `SHARE_URL` 與 `#moreApps`。
- `2026-12-25`｜R053／R037／R034 定案（v031）｜分享鈕置「？」頂端（只分享乾淨正式網址，不帶板面文字）；`from=webApps` 導向 `browser` 快取並清參數；`#instructions` 用 4 段 `guideSteps` 安全 DOM 粗體渲染，保留 `guide` 相容 18 份介紹頁。
- `2026-12-25`｜R2 規範升級、UI 打磨與 CI（v032）｜補齊共用 CSS Design Tokens（`--bg/--surface/--ink/--accent/--line/--radius/--tap-min`）、`prefers-reduced-motion`、`og:image`、全域錯誤逃生出口 `#errorBanner`（18 語系自包含、僅移除 6 個已知鍵）、`schemaVersion` 與陣列防禦過濾、分享成功改用 1.8s 不擠動版面之 `#shareToast`、`?` 快捷鍵開說明（輸入框內停用）、面板控制項 ≥ 44px、`.github/workflows/verify.yml`＋`tools/smoke.mjs` CI。

### 踩坑與解法（防重踩）
- `2026-12-20`｜iOS「完成」收鍵盤穿透｜`dismissKeyboard()` 暫設 `readOnly = true` 並以 `ignoreFocusUntil` (450ms) 防穿透，320ms 後恢復。
- `2026-12-20`｜編輯時「清除」按兩次或誤點「復原」（v029）｜編輯中用 `pointerdown` + `preventDefault()` 立即清除，並於 `touchend` 阻擋合成 click 誤觸復原；展示態仍靠 `click` 清除。
- `2026-12-20`｜下拉常用句與瀏覽器下拉重整衝突｜維持 `overscroll-behavior-y: none` + `{ passive: false }` `touchmove` 攔截；`.toolbar-dock` 維持 `position: absolute` 置於追蹤 `visualViewport.height` 的 `.app` 內。
- `2026-12-25`｜`<dialog>` top-layer 遮擋 Toast｜`showModal()` 開啟的對話框位於瀏覽器 top layer，外部 `position: fixed` 會被遮住；將 `#shareToast` 放在 `#appGuide` 內用 `position: fixed`，既浮在最上層又不擠動版面。
- `2026-12-25`｜`<details><summary>` 設 `display: flex` 隱藏三角箭頭｜改用 `display: list-item` 搭配 `min-height: var(--tap-min)`，同時保留原生展開箭頭與 44px 觸控高度。
- `2026-12-25`｜`.btn:hover` 與 `.btn.primary` 權重相同導致主按鈕無 hover｜新增 `.btn.primary:hover { background: #ffffff; }`。

## 📥 第四層：近期討論收件區（待壓縮）

（已於 2026-12-25 `v032` 壓縮整理完畢，目前無待壓縮項目）
