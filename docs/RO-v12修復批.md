# RO v12 修復批（2027-01-02）

## 實機證據（v11）

diag v11：send dest=55,47 / 55,55 多次，recv 只有 0x86（怪移動），無 0x87，無法移動。使用者提供台版官方下載頁 https://ro.gnjoy.com.tw/Download 授權下載測試。

## 台版官方下載盤點

官方下載點更新日期 2026-10-02、檔案大小 4.15GB（搜尋索引原文）；下載按鈕 href 未露出，curl 直連被 Cloudflare challenge 擋（403），找不到現行直連 URL，未下載大檔。要拿直連需真瀏覽器過 Cloudflare 看按鈕 href。使用者手邊 GRF 已能進圖渲染，本批改用本機假 GRF 重現併發形狀。

## 根因：v11 包 driver 是舊版（打包錯誤）

- v9/v10/v11 三包 `driver/NeolithSharp.Core.dll` md5 完全相同（b7241168…），時間戳停在 v9 publish。
- v11 修復字串 `[http] stream start` 在 v11 包 dll 裡不存在（strings -e l 查 0 筆）；win-x64 publish 輸出其實有更新，但打包複製了舊目錄。
- 所以 PocketNT 上跑的還是同步串流 GRF 的舊 driver：GRF 下載堵主迴圈，移動封包沒被處理，health 軟故障與無法移動同源。v11 的本機驗證用的是新 build，所以本機通、實機不通。

## 本機重現（新 driver）

v11 包 mudlib 原樣 + 新 build driver + 2.2GB 假 GRF 下載併發，wsproxy 全鏈：login 0x0ac4 → char 381B → select 0x0ac5 → map 0x0073 → load-end → move 55,55 / 55,47 / 50,50 / 55,55 四次皆回 0x0087，server log `[map] move Hero 50,50 -> 55,55`，GRF 串流 log `[http] stream start`。

## 修改

- 重新 publish win-x64 driver（193 檔）進包，驗證 dll md5 2390b7f6… 與 v11 不同、含 stream start 字串。
- diag v12、bat ?v=12，bat 明寫 v11 打包錯誤。
- mudlib 與 v11 差異僅 index.html diag 版號。

## 驗證

- driver 測試 7060/7060（45 檔）。
- 測試包 RO-PocketNT-test-v12.zip 38MB、456 檔、SHA256 59ad9fe5…a534，GRF 0 個、無存檔/log。

## 誠實保留

- PocketNT 實機移動待測；先關舊 server 視窗。
- 台版官方直連未取得（Cloudflare），未下載 4.15GB 主程式；真 GRF 進圖已由使用者實機證成立。
- 黑畫面根因、座標系 100x100 vs prontera 312x392 未校準。
- 未 push。
