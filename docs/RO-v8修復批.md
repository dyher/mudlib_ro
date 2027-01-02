# RO v8 修復批（2027-01-02）

## 實機證據（v7）

PocketNT 進地圖成功（Hero Lv.10 Swordman、Status 面板、浮層 map 連線收 0x86/0x8d），但無法移動，長時間沒使用畫面黑。

## 查證結論

移動請求沒壞：20211103 roBrowser `MovementController.requestMovePrimitive` 送 `CZ_REQUEST_MOVE2 (0x035f, len 5, packed dest)`，server `packetver_d.lpc` 有定義、`on_ro_move`/`on_move` 有跑。

卡點在移動回包形狀，兩處：

1. 自己移動 server 以 `broadcast_aoi`（含自己）送 `ZC_NOTIFY_MOVE (0x0086)`，且 `ro_translate` 把 src 以 dst 代（src=dst）。roBrowser 自己移動走 `ZC_NOTIFY_PLAYERMOVE (0x0087, len 12, tick+pos6)` 的 `onPlayerMove`→`walkTo(src,dst)`；收到 0x0086 同格不動。
2. tick 送 `time()` 秒，client 以毫秒解讀 `moveStartTime` 並 `syncServerTime`，時間軸錯位。

另查現代 cmd 缺口：20211103 點地轉向 `0x0361`、撿物 `0x0362`、問名 `0x0368`、攻擊 `0x0437`、技能 `0x0438`、地面技能 `0x0af4` 在 server 封包表未定義，unknown=error 會斷線（同 v7 char ping 形狀）。

黑畫面根因未證實：截圖 UI DOM 面板在、canvas 黑、浮層仍收封包，連線活著；可能是 WebGL context 閒置被 PocketNT/Edge 回收，或 GRF 地圖載入/渲染問題。v8 加診斷證據，不假裝修好。

座標系落差（誠實保留）：server 地圖 100x100 合成格、prontera spawn 50,50（存檔位置優先，模擬 Hero 在 10,10）；真 prontera 312x392。點真地圖遠處座標超出 server 格會被拒絕，v8 log 印座標供判讀，座標系對齊下一關。

## 修改清單（工作樹，未 commit 未 push）

1. `mudlib/adm/daemons/packetver_d.lpc`：定義 `0x0087` NOTIFY_PLAYERMOVE（len 12，tick I + move pos6）；補現代別名 `0x0361` 轉向、`0x0362` 撿物、`0x0368` 問名、`0x0437` 攻擊、`0x0438` 技能、`0x0af4` 地面技能（len 11，roBrowser build 形狀）。
2. `mudlib/adm/daemons/map_d.lpc`：`ro_tick_ms()`（time_ns/1e6）、`send_self_move()`（ro 走 0x0087、demo 走舊形狀）；`on_move` 自己送 0x0087 真 src->dst、他人 `broadcast_aoi_others` 0x0086 真 src->dst、拒絕送 src=dst 停住，log `[map] move`/`move refused` 帶座標；`ro_translate` 0x0086 用真 src、毫秒 tick；戰鬥/spawn tick 同改毫秒；`on_ro_change_direction` 空 handler。
3. `mudlib/www/ro/index.html`：diag v8 加 ws send cmd、webglcontextlost/restored、visibilitychange、canvas 尺寸；Config.js `?v=8` 防快取。

driver 本批未改（純 LPC + 整合頁），測試包 driver 沿用 v7 重建版。

## 驗證

- driver 測試 **7050/7050**（45 檔全過，SDK 重建 Host 跑）。
- TCP 模擬全鏈：login 0x0ac4 224B → char list 381B → ping+select 0x0ac5 156B → map ENTER2 0x0073 起 557B → load-end+轉向 0x0361+問名 0x0368 不斷線 → MOVE2 10,10->12,12 回 **0x0087 12B**（src 10,10、dst 12,12、毫秒 tick）→ 點 156,196 拒絕回 src=dst 12,12 → REQUEST_TIME2 回 0x007f；server log `[map] move Hero 10,10 -> 12,12`、`move refused Hero 12,12 -> 156,196`。模擬存檔已還原、server 已停。
- 測試包 `RO-PocketNT-test-v8.zip`：與 v7 差 mudlib 3 檔（packetver_d/map_d/index.html）＋start-ro.bat＋測試步驟.md；包內 GRF 0 個、無存檔/log。

## 誠實保留

- 黑畫面根因未證實（WebGL context 閒置回收 vs GRF 地圖載入/渲染），靠 diag v8 浮層 webglcontextlost/visibility/ERR 證據判讀。
- 真地圖座標系未對齊：server 100x100 合成格 vs 真 prontera 312x392，點遠處被拒；先點角色附近測移動。
- 真瀏覽器移動手感、直式比例未校準；unknown=error 仍脆，其餘現代 cmd 靠浮層逐支補。
- 未 push；roBrowser bundle 散布形狀照舊等實機測完。
