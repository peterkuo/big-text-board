# 大字對話板交接

## 目前狀態（2026-12-20）

- 原工作目錄與獨立 Git 歷史持續使用。公開 [peterkuo/big-text-board](https://github.com/peterkuo/big-text-board) 由 main 根目錄部署到 https://peterkuo.github.io/big-text-board/ 。本次開工前 GitHub 與本機 HEAD 同為 266c51f，這筆交接提交與 c619300 的 v027 發布只差文件。Pages 最近一筆部署也對應 266c51f。正式站繁中入口回應 200，首頁與修改前原始碼一致。
- 本次核准提交並發布預覽版 v028，封存正式 v027，不再加一。實際部署結果以 GitHub Pages 最新成功部署、線上 version.js、首頁與下載檔為準。
- 已同步共用庫 AGENTS.md、publishing.md、開工說明、範本及測試。所有新舊 App 在首次預覽前先編號，發布沿用。舊專案逐案銜接。不重新初始化或搬動專案。下次接手先看 AGENTS.md 與最新 Git 差異。

## 已確認設計

- 手持裝置優先、桌面可用。極簡深色自動大字，手機用原生鍵盤聽寫。依 iPhone 回饋恢復 v027 的大字提示、配色、間距、按鈕比例與右下問號。版號附在提示文字末尾，展示不佔版面。移除下拉時的提示條。量測空白文字時避開右下問號，鍵盤改變可視高度時重新排版。保留鍵盤防穿透、視窗高度偵測及中段下滑。桌面用 F2 或問號開啟常用與最近。
- 清除後 6 秒內可復原，開始新訊息或切換隱私時取消。清空最近需確認。Esc 先關閉面板，避免輸入法組字及關閉說明時誤清。自訂句與最近沿用既有儲存鍵，常用最多 30、最近最多 20。
- 預設本機保留草稿與最近紀錄。啟用不記錄對話後移除已存草稿，當前文字仍可展示。先前紀錄隱藏而不刪除，重開仍維持此設定。切回記錄時不回存私密草稿，清除或換句後恢復。常用句始終獨立保存。舊版或尚未重新載入的分頁不會理解新偏好。使用共用裝置時先關閉舊分頁。
- 語言優先順序為網址、手動選擇、瀏覽器第一語言、英文。自動不沿用次選。介面與安裝名稱涵蓋 18 語系，阿拉伯文 RTL。網址切換不覆寫偏好。舊有 17 個介紹頁路徑保留，新增 bn/。搜尋標籤維持原專案設定，19 個網站地圖入口。Google 擁有權、提交與收錄未查後台。

## 原始碼、快取與建置

主程式和 APP_VERSION 在 index.html。主站固定路徑 GoatCounter，不記輸入或參數，介紹頁已移除舊腳本。未向統計後台製造驗收流量。詳見 RIGHTS.md。使用原本專案的 Git 隱私設定。

- 先核對 origin/main。預覽前執行 `node tools/home.mjs`、`node tools/prepare-preview.mjs`、`node --test`。第一步同步 18 份安裝檔與 tools/directory-names.json，第二步按最後推送版號準備本輪編號，呼叫 tools/offline.mjs 產生 bigTextBoard.html 和 version.js。保留產物。授權修改時先同步 index.html 內的 MIT 全文。
- 共用庫的 catalog.local 已登記 bigTextBoard。服務未啟動時執行 `node ../webapp-kit/tools/catalog.mjs`。執行 `node ../webapp-kit/tools/catalog.mjs --refresh` 後開啟 http://127.0.0.1:4417/bigTextBoard/?lang=zh-TW 。發布前 Local 預覽 v028，正式版與公開 webApps 為 v027。這次發布流程同步兩份清單，驗收須確認兩者均列 v028。區網 HTTP 可測介面，離線快取應用 localhost 或正式 HTTPS 驗收。
- sw.js 分 browser 與 manual 快取。一般分頁自動查版，localhost 另允許同版預覽。安裝版只透過問號手動更新，下次開啟套用。舊 worker 遺漏下載檔時僅補同版內容。Ctrl+S、⌘S 與問號讀取同一份固定 HTML，檢查版號，禁止使用即時 DOM。下載不含統計、外部依賴與使用者資料。
- versions.js 按需取 history/index.json，預設顯示最近三版，支援展開、開啟與下載。發布前已有 v001 至 v026，本次由發布工具加入 v027，早期歷史重整對照保留在 tools/history.mjs。舊版語音辨識停用，使用獨立儲存區。新封存沿用對應提交的乾淨單檔。重大風險填入 tools/blocked-versions.json 並移除已上線檔案及索引。保留歷史版原授權。

## 發布與剩餘事項

獲准後才檢閱差異、選擇性暫存、檢查並提交。核對 GitHub CLI、main、origin、相鄰 webApps 乾淨且與遠端同步、共用清單服務執行中。從乾淨 main 執行 `node tools/publish.mjs`，核對上次 Pages 部署與已預覽的版號後封存、測試、推送並同步公開目錄與 Local。若已推送只需補驗收或目錄，重試同一提交。以 `git rev-parse HEAD` 和 `git ls-remote origin refs/heads/main` 比對提交，核對正式站 version.js、畫面、下載與目錄。本次發布另核對 GitHub About 的英文用途、支援平台及正式網址。

## 驗收紀錄

- Node 24 測試 12 項通過。含語言、網站地圖、安裝名稱、離線檔、私密草稿、當前與歷史版資料隔離、更新模式、失敗保留舊快取與統計範圍。另以 266c51f 原始檔在記憶體試建 v027 封存，含 MIT 與隔離鍵。
- v028 再驗證 18 語系 × 9 組模擬可視高度共 162 組，未見提示裁切。390×844 繁中提示初始字級 99px、可視高度縮為 426px 後 63px，最下方版號避開問號。下滑沒有小字提示並可選句。此為 Edge 改變 visualViewport.height 的模擬，無法代表 Safari 原生虛擬鍵盤。
- Windows Edge 模擬 12 組視窗與 18 語系，216 組檢查語言、安裝名稱、說明橫向溢出與提示高度。另測鍵盤、滑鼠、觸控下滑、復原與逾時、清空取消、隱私切換、最近與常用、RTL、網址優先、切回自動、調整視窗、歷史 3/26 筆及 v026 資料隔離。
- Edge Ctrl+S、模擬 Meta+S 與問號取得相同檔案。空資料夾、乾淨環境斷網 file:// 可輸入、切孟加拉文及重載，無額外請求。另模擬分頁升到 v028、安裝版保留 v027，手動更新後保留進度，離線可下載。舊 v027 有文字時點問號會因失焦而隱藏，模擬測試以程式觸發舊版問號。候選版已修正，實際點擊通過。
- 待驗證 iPhone、iPad Safari、Android 手機與平板 Chrome 的直橫向、瀏海與手勢區、虛擬鍵盤、聽寫、長時間握持、安裝名稱及圖示、舊快取交接和離線重開。Mac 實體鍵盤 ⌘S、母語校對、GoatCounter 後台收件和搜尋收錄仍待驗。
