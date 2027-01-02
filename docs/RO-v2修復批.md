# RO v2 修復批（2027-01-02）

## 實機回報

RO PocketNT v1 停在「LithosNet RO／讀取 data.ini 中…」不動。截圖網址為 `127.0.0.1:18080/ro`（無尾斜線）。

## 根因

伺服器對目錄無尾斜線（`/ro`）直接回 `index.html`、不轉址。瀏覽器以 `/` 為 base 解析頁面相對路徑，`./Config.js` 與 module 的 `./grf-order.js` 都變成根目錄路徑 404，module 根本沒執行，畫面停在 HTML 初始文字「讀取 data.ini 中…」，沒有任何錯誤提示。AO `/client` 曾是 404，2026-12-31 改成直接回 index.html 修好 404，但留下相對路徑解析這個坑。

另外整合頁本身也缺防呆：`fetch('./data.ini')` 不查 HTTP 狀態、無逾時，GRF 下載卡住也無逾時。

## 修復（三層）

1. 伺服器 `TransportEfuns.ProcessHttp` 與 `InteractiveSession.ServeHttp`：目錄無尾斜線回 301 轉址到尾斜線路徑，query 保留，路徑仍 canonicalise 在 www root 內。
2. 整合頁 `mudlib/www/ro/index.html`：base 正規化（`/ro`、`/ro/`、`/ro/index.html` 同目錄），Config.js / grf-order.js / data.ini / Online.js / ro-resources 全走 base 動態載入，不再用 `./`。
3. 不無限停留：data.ini 10 秒逾時加 HTTP 狀態檢查、GRF 連線 15 秒與下載停滯 30 秒逾時、8 秒看門狗（module 載入失敗也顯示自救）；失敗或無 GRF 顯示繁中提示、拖放框、選檔、重新整理按鈕。拖放/選檔 GRF 直接進預載清單，grfList 反轉同 data.ini 覆蓋規則。

## 驗證

- driver 測試 7041/7041、45 檔全過（重建後實跑；注意 `.tools` 舊 Core dll 會讓新修復看似沒生效，測試前要同步 Core dll）。
- smoke 10 pass / 0 fail（base 正規化、data.ini 解析、無 `./` 載入、看門狗/逾時/提示存在）。
- RO 模式替代埠（www 18180）實測：`/ro` 301→`/ro/`、`/ro?v=2` 301 保留 query、跟隨轉址 200、`/ro/data.ini` 200、無 GRF 時 `/ro-resources/data.grf` 404、假 GRF 1MB 下載 200。測後 server 已停。

## 測試包

`dist-pocketnt-ro/RO-PocketNT-test-v2.zip`：win-x64 多檔 driver（本批重建，含 301 修復）、mudlib 含新整合頁、ASCII+CRLF bat、無 GRF/存檔/log。未 push。

## 誠實保留

真 GRF 渲染、roBrowser 登入進圖 WebGL、GRF 大檔載入與記憶體、PocketNT 直式比例仍未實機校準；拖放 GRF 預載 DOM 未瀏覽器實測。bundle 未推形狀不變，等實機測完。
