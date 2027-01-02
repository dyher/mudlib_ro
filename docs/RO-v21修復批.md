# RO PocketNT 實機測試 v21

v20 實機感覺一樣、本機移動 lag 卡頓、走一下頓一下爆衝。
查證嫌疑（形狀吻合、實機未證實單一根因）：

1. 主迴圈固定 Sleep(10)，Windows/PocketNT 睡眠粒度約
   15ms，ack 延遲 15-25ms 抖動。
2. 每步移動 update_char 全量落盤（save_object + journal
   全帳號 append，snapshot_every=64 定期全量 snapshot）。
3. NEOLITH_PACKET_LOG=1 每封包 console 一行 + 移動逐筆
   log，PocketNT/Prism console 寫入慢。
4. GRF 串流每圈預算 4MB/5ms 餓遊戲封包。

## v21 改什麼

- 主迴圈自適應睡眠：有事件睡 1ms、閒置睡 5ms
  （EventLoop.Run 同形狀）。
- 位置落盤節流 5 秒；warp/disconnect 強制 persist 不變。
- 移動成功不逐筆 log（拒絕仍 log）；bat 封包 log 預設關。
- GRF 串流預算 1MB/2ms。
- diag v21、`?v=21`，聊天 `[server] RO v21`。

## 步驟

1. 關所有舊 server 視窗，v21 解壓新資料夾。
2. GRF 放 `mudlib/www/ro-resources/data.grf`，開 start-ro.bat。
3. 瀏覽器 `http://127.0.0.1:18080/ro/?v=21`，hero/secret。
4. 連續點擊走遠路，看頓挫/爆衝是否改善；南門光圈、
   點波利攻擊照舊。

## 已驗證 / 未驗證

- 已驗證：driver 測試 7080/7080、45 檔；win-x64 driver
  重新 publish（Core dll md5 與 v20 不同）。
- 未驗證：PocketNT 實機手感、光圈外觀。未 push、GRF 0 個。
