# RO v7 修復批（2027-01-02）

## 實機證據（v6）

PocketNT 選角成功顯示 Hero / Knight，點選後卡 Please wait；診斷浮層停在 `ws recv 381B cmd=0x8481`（char list），沒 connect map 15121、沒收到選角回包。

## 根因（本機對照組證實）

選角回包本身沒壞：packetver 20211103 走 `HC_NOTIFY_ZONESVR2 (0x0ac5)`，156 bytes，欄位 char_id / map s16（prontera.gat）/ ip / port / domain s128（"127.0.0.1:15121"），逐欄對照 roBrowser `PacketStructure.js` NOTIFY_ZONESVR2 與 `CharEngine.onReceiveMapInfo` 完全對齊；本機 TCP 模擬不送 ping 時 select 正常回 0x0ac5。

真正的卡點是 **char 階段 keepalive ping**：roBrowser `CharEngine.onConnectionAccepted` 以 `Network.setPing` 每 10 秒送 `CZ_PING (0x0187, len 6, account_id)`。server `packetver_d.lpc` char 表未定義 0x0187，`base_config` 的 unknown 策略為 `"error"`，driver `TransportEfuns.DispatchBytes` 收到未知 cmd 拋 protocol_error 並斷開 char 連線。之後使用者點選角色送出的 `CH_SELECT_CHAR (0x0066)` 無連線可去，client 卡 Please wait。選角畫面停留超過 10 秒必中（截圖時間差亦吻合）。

對照組（修復前）：模擬 char 連線送 ping 後再 select，select 無回應、連線已斷；不送 ping 則 0x0ac5 正常。根因證實，非推斷。

## 修改清單（工作樹，未 commit 未 push）

1. `mudlib/adm/daemons/packetver_d.lpc`：char 表補 `0x0187`（len 6，handler `on_ping`，account_id I）；map 表補下一關同形狀坑——`CZ_ENTER2 0x0436`（len 23，20210630+ 尾端 unknown I，欄位命名對齊 CZ_ENTER 共用 `on_map_enter`）、`CZ_REQUEST_TIME2 0x0360`（len 6，map ping，同 `on_ro_tick`）、`CZ_PING_LIVE 0x0b1c` / `ZC_PING_LIVE 0x0b1d`（len 2）。
2. `mudlib/adm/daemons/char_d.lpc`：`on_ping` 空 handler（無回覆、無 log 防刷屏）；`send_zonesvr` ro 分支加選角 log `[char] select char=... -> <map>.gat map_port=...`。
3. `mudlib/adm/daemons/map_d.lpc`：`on_ro_ping_live` 回 0x0b1d。
4. `mudlib/www/ro/index.html`：診斷浮層改標 diag v7、Config.js `?v=7` 防快取。

driver 本批未改（純 LPC 封包表），測試包 driver 沿用 v5/v6 重建版。

## 驗證

- driver 測試 **7050/7050**（45 檔全過，SDK 重建 Host 跑）。
- TCP 模擬全鏈（roBrowser 真形狀）：login 0x0ac4 224B → char list 381B → ping ×2 → select 回 **0x0ac5 156B**（gid 150001、prontera.gat、port 15121、domain 127.0.0.1:15121）→ map ENTER2 回 0x0073 起共 557B（狀態/技能/背包等）→ REQUEST_TIME2 回 0x007f → PING_LIVE 回 0x0b1d → load-end 回 84B；server log `[char] select`、`[map] Hero entered prontera` 依序可見，server 已停。
- 測試包 `RO-PocketNT-test-v7.zip`：與 v6 差異 mudlib 4 檔（packetver_d/char_d/map_d/index.html）＋start-ro.bat＋測試步驟.md；包內 GRF 0 個、無存檔/log。

## 誠實保留

- 真瀏覽器進圖 WebGL 渲染、GRF 地圖載入、直式比例未校準，下一關。
- unknown=error 策略本身仍脆：client 之後送任何未定義封包（移動/攻擊等現代 cmd 族）仍會斷線，靠實機浮層逐支補定義；未改策略是因為未知長度無法 framing、硬吞會 desync。
- 未 push；roBrowser bundle 散布形狀照舊等實機測完。
