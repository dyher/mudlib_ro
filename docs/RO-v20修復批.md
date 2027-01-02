# RO PocketNT 實機測試 v20

v19 實機完全沒變、和 v18 一樣。本機查證：v19 包確實有改
（與 v18 差 5 檔，diag v19 在包內），新程序全鏈實測光圈
0x011f、攻擊 walk-to + 0x008a 都通。沒變的形狀是連到舊
server：port 被舊視窗佔住時新版 bind 失敗只 log 一行、程序
還活著像正常 server；或覆蓋舊資料夾時 www 已更新（diag
新版）但 LPC 還在舊程序記憶體。

## v20 改什麼

1. 啟動失敗（bind 被佔）印 [FATAL] 大字警告並直接結束程序。
2. 進圖聊天欄印 `[server] RO v20`，server log 印
   `server=RO v20`。diag v20 是 www 版號、聊天是 server
   版號，兩者都要 v20。
3. diag v20，`?v=20` 防快取。v19 光圈/攻擊修復全含。

## 步驟（重要）

1. 先關掉所有舊 RO server 視窗。
2. v20 解壓到新資料夾，不要覆蓋舊資料夾。
3. 自備 GRF 放 `mudlib/www/ro-resources/data.grf`。
4. PocketNT 開 `start-ro.bat`。若印 [FATAL] 表示舊 server
   還在跑，先關舊視窗再開。
5. 瀏覽器 `http://127.0.0.1:18080/ro/?v=20`，hero/secret
   選 Hero。聊天欄應出現 `[server] RO v20`，浮層 diag v20。
6. 南門傳送點應有光圈；點波利/瘋兔應走近攻擊出傷害數字
   （log `[map] attack walk-to`）。

## 已驗證 / 未驗證

- 已驗證：driver 測試 7080/7080、45 檔；本機全鏈攻擊
  walk-to + 0x008a、南門 0x011f 光圈封包；第二實例 bind
  失敗印 [FATAL] 並 exit 1。
- 未驗證：PocketNT 實機光圈外觀、攻擊手感。未 push、GRF 0 個。
