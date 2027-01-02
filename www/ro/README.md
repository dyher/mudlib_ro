# RO lib 整合 roBrowser 說明

開服後瀏覽器開 `http://127.0.0.1:18080/ro/` 就能用，設定已預填、幾乎不用改。
roBrowser 本體（Online.js 與兩個 worker）已打包在本資料夾，不用另外下載或建置。

## 預填設定（www/ro/Config.js）

- 伺服器 127.0.0.1、login port 16900
- packetver 20211103（對齊 driver 預設）
- wsProxy ws://127.0.0.1:5999/（driver 內建白名單）
- 封包混淆關（packetKeys: false）

## 放 GRF（兩步）

1. 把自備的 GRF 檔案放到 `www/ro-resources/` 資料夾。
2. 打開 `www/ro/data.ini`，確認檔名和順序：

```ini
[Data]
0=data.grf
1=rdata.grf
2=custom.grf
```

規則像以前 RO 客戶端的 DATA.INI：數字越小越先載入，後載入的同名檔案覆蓋先載入的。所以官方 GRF 放前面、自製 GRF 放後面，自製就會覆蓋官方。想加自己的 GRF 就多加一行、數字往後排。data.ini 裡寫了但資料夾裡沒有的 GRF 會自動跳過，只放 data.grf 也能開。

開頁面時整合頁會依 data.ini 自動從 `www/ro-resources/` 載入 GRF 並直接進 roBrowser，不用拖放。完全沒放 GRF 時，頁面會提示並提供拖放方式進入（roBrowser 原本的 Intro 畫面）。

注意：GRF 是整檔下載進瀏覽器記憶體再讀取，官方 data.grf 這種大檔第一次載入會等一段時間、也吃記憶體，這是目前形狀的代價。

## 授權邊界

- LithosNet driver 與本 mudlib 本體：MIT。
- 本資料夾的 roBrowser 元件（Online.js、ThreadEventHandler.js、PathFindingWorker.js）：GPL-3.0，全文見同資料夾 `LICENSE`。原始碼在 fork https://github.com/dyher/roBrowserLegacy （base commit 3930dd1，含 LithosNet 的 GRF 預載小補丁，見該 repo 的 `src/Engine/GameEngine.js`）。
- 兩者經 WebSocket（wsProxy）通訊，是獨立程式的聚合（mere aggregation）：mudlib 不因附帶 roBrowser 而變成 GPL，roBrowser 元件本身維持 GPL-3.0，散布時須附 LICENSE 並提供對應原始碼（上方 fork 連結）。
- 本專案不附原廠 GRF，資源權利屬原權利方，請自備合法取得的檔案。

## 誠實保留

- 真 GRF 渲染未實機校準：順序邏輯已用假檔 smoke 驗證（後者覆蓋前者），bundle 靜態檔可由 driver www 服務載入，但真 roBrowser + 真 GRF 的完整畫面與登入流程需瀏覽器實機測試。
- GRF 整檔進瀏覽器記憶體，大檔載入時間與記憶體用量未實測；私服自訂加密 GRF 不支援，請用官方未加密 GRF。
- BGM、System 等散檔資源未處理，remoteClient 目前只指向 `www/ro-resources/` 作散檔後備路徑。
