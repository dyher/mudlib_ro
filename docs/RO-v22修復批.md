# RO PocketNT 實機測試 v22

v21 實機還是頓一下暴衝。

## 查證

- tick 同步排除：ro_tick_ms 為 epoch ms，0x007f 與
  0x0087 同軸，client syncServerTime 形狀正常。
- 真形狀問題：server 瞬移終點，client 沿路徑動畫走
  （150ms/格）。連續點擊時新 ack src=前一終點，遠在
  畫面位置前方，角色暴衝跳過去；warp/AOI/check_touch
  也在點擊當下以終點觸發，不等走完。
- diag 浮層逐封包 DOM 重繪 + 全 frame cmd 掃描，
  手機上搶 WebGL 幀時間。

## v22 改什麼

- server 走路插值（照 rAthena 形狀）：記路徑+起走
  tick，位置以 150ms/格（斜向 212）插值；新移動
  src 取目前格並同步空間索引。
- warp/refresh_aoi/check_touch 改到達才觸發
  （walk_arrive，walk_token 防中途改點誤觸）。
- diag DOM 更新節流 250ms、cmd 掃描上限 256 bytes。
- diag v22、`?v=22`，聊天 `[server] RO v22`。
  driver 未改（沿用 v21 publish）。

## 步驟

1. 關所有舊 server 視窗，v22 解壓新資料夾。
2. GRF 放 `mudlib/www/ro-resources/data.grf`，開 start-ro.bat。
3. 瀏覽器 `http://127.0.0.1:18080/ro/?v=22`，hero/secret。
4. 走遠路中途連續改點方向，看暴衝是否消失；
   南門光圈走到才傳送、點波利攻擊照舊。

## 已驗證 / 未驗證

- 已驗證：driver 測試 7080/7080、45 檔；zip 內
  walk_current/diag v22 在包、GRF 0 個。
- 未驗證：PocketNT 實機手感（單次點擊的幀頓挫若
  仍在，屬手機 WebGL 幀率，下一嫌疑）。未 push。
