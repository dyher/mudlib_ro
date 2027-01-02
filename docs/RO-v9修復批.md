# RO v9 修復批（2027-01-02）

## 實機證據（v8）

PocketNT prontera 渲染成功（櫻花樹、小地圖 50,50、Hero 面板），浮層 send `0x35f`、recv 仍 `0x86`，角色無法移動。

## 根因（查證）

不是自己/他人路徑判定：`mmorpg_aoi` 本來排除自己，`broadcast_aoi_others` 不送自己；浮層的 `0x86` 是怪移動廣播。本機 wsproxy 模擬全鏈（全新種子 Hero 50,50）`0x0087` 有送出。

真根因是 driver `pos6` 欄位編碼錯誤：舊實作把 pos6 當「兩個 pos3 拼接」，但 RO 移動座標是 WBUFPOS2 打包（x/y/dx/dy 各 10 bits 跨 byte 交錯，尾 byte subcell nibbles），roBrowser `readPos2` 照此解。舊編碼 50,50->52,52 的 bytes `0c 83 20 0d 03 40` 被 client 解成 src 50,50、dst 3,259，`findRoute` 失敗不移動。roundtrip 測試 encode/decode 同錯自洽，所以一直沒抓到——wire 形狀必須對照 client 解碼、不能只驗 roundtrip。

順帶查到 tick 時鐘不一致：`on_ro_tick` echo client 的 clientTime（進圖後經過毫秒），client 把它當 server tick 同步，與移動封包 `ro_tick_ms`（Unix 毫秒）不同軸。

## 修改清單（工作樹，未 commit 未 push）

1. `src/NeolithSharp/Efuns/ProtocolEfuns.cs`（driver 通用協定引擎）：pos6 encode/decode 改 WBUFPOS2 打包，subcell 預設 8,8（mapping 可給 subx/suby）。影響 0x0087/0x0086/0x09fe 全部移動封包；舊 lib 若依賴錯誤 pos6 形狀會變（本樹僅 ro 移動使用，屬修正非相容保留）。
2. `mudlib/adm/daemons/map_d.lpc`：`on_ro_tick` 回 `ro_tick_ms()` server tick。
3. `mudlib/www/ro/index.html`：diag v9，recv 0x86/0x87 顯示 pos2 解出的 src->dst，send 0x35f/0x85 顯示 dest；Config.js `?v=9`。
4. `mudlib/tests/mmorpg_packetver.lpc`：pos6 wire bytes 斷言（50,50->52,52 = `0c 83 20 d0 34 88`）+10 checks。

## 驗證

- driver 測試 **7060/7060**（45 檔全過，SDK 重建 Host 跑；原 7050）。
- wsproxy 模擬全鏈（全新種子存檔 /tmp 複本）：login 0x0ac4 → char list 381B → select 0x0ac5 → map enter → MOVE2 50,50->52,52 回 `0x0087` 12B `8700........0c8320d03488`，pos2 解出 50,50->52,52 subcell 8,8；連續 48,48/55,45/50,55 皆回 0x87，怪 0x86 同步正確打包，server log `[map] move` 依序可見，server 已停（timeout）。
- 測試包 `RO-PocketNT-test-v9.zip`：win-x64 driver 本批重建（193 檔）、mudlib 與 v8 差 3 檔（map_d/index.html/mmorpg_packetver 測試）＋start-ro.bat＋測試步驟.md；包內 GRF 0 個。

## 誠實保留

- 真瀏覽器移動手感未校準，待 PocketNT 實機判讀（浮層應 `send 0x35f dest=..` → `recv 0x87 src->dst`）。
- server 地圖 100x100 合成格 vs 真 prontera 312x392，點遠處被拒，座標系對齊下一關。
- 黑畫面根因未證實（WebGL context 閒置回收 vs GRF 載入），靠 diag 證據。
- 未 push；roBrowser bundle 散布形狀照舊等實機測完。
