# RO v10 修復批（2027-01-02）

## 實機證據（v9）

diag v9：send `0x35f dest=55,51` 多次，recv 只有怪移動 `0x86`，無自己移動 `0x87`，角色無法移動。

## 查證

- 55,51 在 server prontera 100x100 合成格不是 blocked（`#` 在 x=60 牆、y=50 有缺口），50,50→55,51 路徑通；存檔位置與 client 50,50 一致時本機 wsproxy 模擬連送五次皆回 `0x87`，log `[map] move` 依序。
- 拒絕路徑（blocked/no_path/sc_no_move）本來就回 `0x87` src=dst 停住；完全無 0x87 只剩靜默返回：`!players[conn]`、dead、或 `!mmorpg_entity_pos`。
- 重複進圖重現：同一角色 A 連線進圖、B 連線再進圖、關 A，B 送 dest=55,51 recv 空、server 無 move log。根因是 `on_disconnect` 無 stale 守衛：舊連線清理把新連線實體自空間索引移除並刪 `conn_of`，之後 `on_move` 撞 `!pos` 靜默返回。重新整理頁面/重連即觸發，與實機形狀一致（實機是否正是此路徑未證實，v10 log 可判讀）。

## 修改清單（工作樹，未 commit 未 push）

1. `mudlib/adm/daemons/map_d.lpc` `on_disconnect`：stale 守衛，`conn_of[char_id] != conn` 只清該 conn 紀錄，log `stale disconnect ignored`，不碰實體/存檔/交易/倉庫。
2. `on_map_enter`：同角色舊連線存在時 log `duplicate enter ... closing old` 並踢舊連線（其 disconnect 走 stale 守衛）。
3. `on_move`：每條拒絕路徑 log `move refused reason=no_player/dead/sc_no_move/no_entity/blocked/no_path` 帶 conn/dest/地圖；blocked 與 no_path 分開判；no_entity 自癒重掛生成點、修 `conn_of`，再走本次移動。
4. `mudlib/www/ro/index.html`：diag v10、Config.js `?v=10` 防快取。
5. driver 未改（純 LPC），沿用 v9 重建版。

## 驗證

- driver 測試 **7060/7060**（45 檔全過，SDK 重建 Host 跑）。
- wsproxy 模擬重複進圖：修前 B 移動 recv `[]`；修後 recv `0x87:12`，log 依序 `duplicate enter old_conn=3 new_conn=6` → `stale disconnect ignored conn=3 current_conn=6` → `move Hero 50,50 -> 55,51`。
- blocked 目的地 60,51：回 `0x87` 停住，log `move refused reason=blocked Hero 50,50 -> 60,51`。
- 一般全鏈連續移動五次 dest=55,51 皆回 `0x87`。
- 測試包 `RO-PocketNT-test-v10.zip`：與 v9 差 map_d/index.html/start-ro.bat/測試步驟 4 檔，包內 GRF 0 個、無存檔/log；bat 明寫先關舊 server 視窗（舊程序佔 port 時新版 bind 失敗、實際跑的仍是舊版，本機驗證時實際踩到）。

## 誠實保留

- 實機 v9 是否正是 stale disconnect 路徑未證實；v10 log 的 duplicate/stale/move refused reason 可直接判讀。
- 真瀏覽器移動手感未校準，待 PocketNT 實機（浮層 diag v10，`send dest=55,51` → `recv 0x87 50,50->55,51`）。
- server 地圖 100x100 合成格 vs 真 prontera 312x392，點遠處仍被拒（log 印 reason），座標系對齊下一關。
- 黑畫面根因未證實。
- 未 push；roBrowser bundle 散布形狀照舊等實機測完。
