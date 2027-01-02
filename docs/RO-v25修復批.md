# RO PocketNT 實機測試 v25

v24 攻擊通了，但玩家死亡點「回 savepoint」沒反應。

## 根因

- server 復活成功送 ZC_RESTART_ACK（0x00b3）type 0，
  client 解讀 type 0 為「等 10 秒」拒絕、type 1 為
  回選角；savepoint 重生本來就不該送這支。
- 缺 ZC_RESURRECTION（0x0148）：client 靠這支解除
  DEAD 動作與死亡選單（Escape.resetMenu 只在此
  handler 呼叫）。沒送，傳送過去仍躺著、選單不關，
  看起來完全沒反應。

## v25 改什麼

- 復活成功：先送 0x0148（AID + type 1，須在傳送前，
  同圖傳送後實體查無 handler 會 return），再送
  0x0091 傳送結果與狀態；不送 RESTART_ACK。
- 復活拒絕（未死亡等）才回 RESTART_ACK type 0。
- 死亡時補送 HP 0 狀態同步。
- diag v25、`?v=25`、聊天 `[server] RO v25`；
  driver 沿用 v21 publish（只改 LPC/www）。

## 步驟

1. 關所有舊 server 視窗，v25 解壓新資料夾。
2. GRF 放 `mudlib/www/ro-resources/data.grf`，開 start-ro.bat。
3. 瀏覽器 `http://127.0.0.1:18080/ro/?v=25`，hero/secret。
4. 進圖被怪打死，點「回 savepoint」：應站起來傳送
   回重生點、死亡選單關閉、HP 回滿可走動。

## 已驗證 / 未驗證

- 已驗證：driver 測試 7084/7084、45 檔；本機 TCP
  全鏈 login→char→map→死亡→CZ_RESTART type 0，
  回包首支 0x0148 AID=2000001 type=1、接 0x0091
  prontera 50,50、狀態 HP 100，無 RESTART_ACK；
  zip 內 diag v25/0x0148 在包、GRF 0 個。
- 未驗證：PocketNT 實機死亡選單外觀。未 push。
