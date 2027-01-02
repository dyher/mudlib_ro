# RO v28 修復批：bat 按鍵就關

## 查證

v27 start-ro.bat 的 pause 在 driver 之後。截圖已到 pause，
代表 driver 已退出且沒印 log；按任意鍵關窗是 pause 本身形狀。
本機同 mudlib 起 server 正常 boot（prontera 312x392、怪群 spawn），
實機退出原因未證實（舊 server 佔 port / PocketNT exe 崩潰皆可能，
截圖無 FATAL 行）。

## 修復

- bat 啟動前檢查 cd / exe / config，缺檔印 FAILED 停留。
- driver 退出印 exit code 再 pause，錯誤停留截圖判讀。
- diag v28、聊天 [server] RO v28、?v=28。

## 判讀

關舊 server、解壓新資料夾放 GRF 開 bat。正常應印 boot log
不出現 pause；若退出截 exit code 與上方行。
