# RO v11 修復批（2027-01-02）

## 實機證據（v10）

- 09:32、09:33、09:37 多次 `[health] 軟故障：主迴圈 10 秒無心跳（探針間隔 5 秒）`。
- 使用者回報 v10 還是動不了。主迴圈卡住時封包處理同步停滯，移動請求不會被處理，兩症狀同源候選。

## 查證

- 健康探針在主迴圈每圈結束才 `Beat()`；一圈超過 10 秒即軟故障。
- HTTP 靜態服務 `ProcessHttp` 在 transport poll 內同步串流整檔：64KB 分塊但 while 迴圈送完整個檔案才返回，socket WouldBlock 時 `RawSend` 以 `Poll(30_000_000)` 等可寫。GRF 超過 2GB 時，瀏覽器載入 GRF 的整個下載期間主迴圈不轉，登入/移動封包與心跳全停。這是 v3 修「整檔進記憶體」時留下的同步形狀：不爆記憶體，但堵迴圈。
- NPC timer、AOI、存檔未找到 10 秒級同步證據；本批先修已證實的同步串流，並加階段診斷，下次軟故障 log 直接印卡在哪個階段。

## 修改清單（工作樹，未 commit 未 push）

1. `src/NeolithSharp/Efuns/TransportEfuns.cs`：HTTP 回應改非阻塞串流狀態機。每條連線保存 header/FileStream/剩餘 bytes，`PumpHttp` 每圈最多送 4MB 且最多 5ms，socket WouldBlock 直接返回下一圈續傳，不 Poll 等待；未送出 bytes 倒回檔案位置不丟資料。301/404/405/416/Range/HEAD 同走佇列。30 秒無進展斷線並 log path 與 sent/total；大檔開始 log `[http] stream start path= bytes=`。例外只斷該連線。
2. `src/NeolithSharp/Driver/HealthMonitor.cs`：記錄主迴圈目前 phase 與 detail；軟故障 log 加 `phase= phase_age= detail=`。跨執行緒無法安全抓主執行緒堆疊，階段+明細是可攜等價證據。
3. `src/NeolithSharp/Driver/EventLoop.cs`：poll/callout/heartbeat/flush 階段標記；單圈 >=1 秒 log `[health] slow tick ...ms poll=...ms phase= detail=`，NPC timer/AOI/存檔若卡住會落在 callout/poll 階段現形。
4. `mudlib/www/ro/index.html`：diag v11、Config.js `?v=11` 防快取。移動修復（v9 pos6、v10 stale 守衛）全含。

## 驗證

- driver 測試 **7060/7060**（45 檔全過，SDK 重建 Host 跑）。
- 本機替代埠全鏈模擬：512MB 假 GRF 慢速下載並停滯不讀（socket 緩衝塞滿）期間，login 0x0ac4 → char list 381B → select → map enter 557B → load-end → move dest=12,12 回 `0x87`，server log `[map] move Hero 10,10 -> 12,12`，全程無 `[health]` 軟故障。修前形狀下同一情境主迴圈會堵在串流迴圈。
- 測試包 `RO-PocketNT-test-v11.zip`：win-x64 多檔 driver 本批重建、包內 GRF 0 個、無存檔/log，bat `?v=11`。

## 誠實保留

- 實機 v10 軟故障是否正是 GRF 下載堵迴圈未證實（時間點與形狀吻合）；v11 若再軟故障，log 的 phase/detail 直接判讀，slow tick log 印耗時。
- 真瀏覽器移動手感未校準，待 PocketNT 實機（浮層 diag v11，點地 `send dest=` → `recv 0x87`，server 印 `[map] move` 或 `move refused reason=`）。
- InteractiveSession 的 ServeHttp（telnet/ws 入口的靜態服務）仍是同步串流，RO www 走 transport http 不受影響；同坑待後續統一。
- server 地圖 100x100 合成格 vs 真 prontera 312x392，座標系對齊下一關；黑畫面根因未證實。
- 未 push；roBrowser bundle 散布形狀照舊等實機測完。
