# RO v3 修復批（2027-01-02）

## 實機回報

RO PocketNT v2 放真 GRF 後 server 崩潰：`Unhandled exception. System.IO.IOException: The file is too long. This operation is limited to supporting files less than 2 gigabytes in size.`，堆疊在 `TransportEfuns.ProcessHttp` 的 `File.ReadAllBytes`。

## 根因

靜態檔案服務整檔 `File.ReadAllBytes` 進記憶體。官方 data.grf 超過 2GB，.NET 直接拋 IOException，且 ProcessHttp 無捕捉，例外一路掛掉整個 server。`InteractiveSession.ServeHttp` 同形狀同坑。

## 修復

兩處 HTTP handler 同修：

1. 串流傳輸：`FileStream` 64KB 分塊讀寫，大檔不整檔進記憶體；非阻塞 socket 遇 WouldBlock 等可寫續傳（30 秒逾時）。
2. `Content-Length` 用 `FileInfo.Length`（64 位元），HEAD 不讀檔身。
3. Range 支援：單段 `bytes=start-end` / `start-` / `-suffix` 回 206 + `Content-Range`，無效回 416，皆帶 `Accept-Ranges: bytes`，瀏覽器可分段/續傳。
4. 例外不掛 server：串流例外只斷該連線並記 NotifyError；Poll 呼叫 ProcessHttp 再包一層捕捉。

## 驗證

- driver 測試 7041/7041、45 檔全過（重建後同步 Core dll 實跑）。
- 2.2GB 假 GRF（sparse，2,306,867,202 bytes）替代埠實測：HEAD 200 Content-Length 2306867202；Range 尾段 `-12` 206 內容正確；Range `0-12` 206 內容正確；無效 Range 416；全檔串流下載 5MB 後中斷，server 存活、data.ini 200。測後假 GRF 已刪、server 已停。

## 測試包

`dist-pocketnt-ro/RO-PocketNT-test-v3.zip`：win-x64 多檔 driver（本批重建含串流修復）、mudlib 含 v2 整合頁、ASCII+CRLF bat、無 GRF/存檔/log。未 push。

## 誠實保留

server 端不再崩，但瀏覽器端 roBrowser 仍把 GRF 載入記憶體解析，超大 GRF 在 PocketNT/Edge 的記憶體與載入時間未實機校準；真 GRF 登入進圖 WebGL 仍待實機。bundle 未推形狀不變。
