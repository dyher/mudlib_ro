# RO v13 修復批（2027-01-02，診斷包）

## 實機證據（v12）

diag v12 send 0x35f dest=54,55 多次，recv 只有怪移動 0x86、無自己移動 0x87，角色 50,50 不動；連線活著（0x86 持續到）。v9–v11 driver 舊版打包錯誤已在 v12 修正（dll md5 不同、含 `[http] stream start`），實機仍不動。本機 wsproxy 模擬全鏈 move 皆回 0x87。server log 使用者尚未提供，根因未證實，本批是診斷包：把每個判讀分界都印出來，同時修掉最吻合的候選路徑。

## 候選根因（未證實，形狀吻合）

- `map_d on_move` 成功路徑舊順序：log → `mmorpg_entity_move` → `account_d update_char`（persist 落盤）→ `send_self_move` 0x87 → broadcast。persist 若在 PocketNT 拋錯（路徑/權限/檔案鎖），`CallFunctionSafe` 吞例外，ack 永遠不送；連線活著、怪 0x86 持續、自己不動，形狀吻合。
- `no_player` 路徑 return 無 ack 也吻合（duplicate enter/stale conn）。
- unknown cmd 會 `protocol_error` 斷線，實機連線活著，所以不是它；但 log 要能證實。
- diag 浮層只印每 WS frame 第一個 cmd，coalesced frame 內 0x87 會被藏。

## 修改清單（工作樹，未 commit 未 push）

1. `mudlib/adm/daemons/map_d.lpc`
   - `on_ro_move` 入口無條件 log：`[map] ro move in conn= dest= players= known=`。
   - `on_move` 成功路徑 ack 先送（`send_self_move` + broadcast 在 persist 之前）；persist/warp_at/do_warp/check_touch 用 catch 包住，錯誤印 `[map] move persist error ... err=` 等，不再吃 ack。
   - `no_player`/`dead`（及 no_entity 自癒失敗）也回 ack（src=dst=dest 或現位置），不靜默。
2. `src/NeolithSharp/Efuns/TransportEfuns.cs` `DispatchBytes`
   - env `NEOLITH_PACKET_LOG=1` 時每封包印 `[pkt] conn= kind= cmd= handler=`。
   - protocol_error 一律 Console log `[pkt] protocol_error conn= kind= bytes= head= err=`，不只送 LPC on_error。
   - bat 設定 `NEOLITH_PACKET_LOG=1`。
3. `mudlib/www/ro/index.html` diag v13：recv frame 掃描全部已知 cmd（`scan=[87@0 86@12]`，掃描可能在 payload 內誤報，含 87 或未知 cmd 時附 hex 前 48 bytes 核對）、send/recv 計數（send#/recv#）、`Config.js?v=13` 防快取。

## 本機驗證

- driver 測試 **7060/7060**（45 檔，基線維持）。
- wsproxy 全鏈模擬（替代 port、NEOLITH_PACKET_LOG=1）：login 0x0ac4（224B）→ char 0x006b（381B）→ select 0x0ac5 char_id=150001 → map 0x0073 → load-end → move 0x035f dest=54,55 回 0x0087（pos6 50,50→54,55，12B）。log 依序：`[pkt] cmd=0x35f handler=on_ro_move` → `[map] ro move in conn=4 dest=54,55 players=1 known=1` → `[map] move Hero 50,50 -> 54,55`。
- persist 失敗模擬（進圖後把 data/accounts.o 換成目錄，save_object 必拋；本機 root 下 chmod 擋不住寫入，故用此形狀）：move 54,55 ack 照送 0x0087（pos6 50,50→54,55），log 印 `[map] move persist error Hero ... err=Access to the path ... is denied`。舊順序下此形狀即 ack 被吃。
- unknown cmd（0x9999 len=5）：log 印 `[pkt] protocol_error conn=5 kind=wsproxy bytes=5 head=0x9999 err=mmorpg_proto: unknown cmd 39321` 並斷線。附帶查證：unknown cmd 若 len 欄是垃圾大值，引擎會等齊 bytes 才拋，不立即斷線（既有行為，未改）。
- 測試包 `RO-PocketNT-test-v13.zip`：38MB、401 檔（zip 456 entries 含目錄）、SHA256 `72d7a8046d2985fe9a26c72ca364eba50c78d047da216ce7863a9ef723f11d78`；win-x64 driver 重新 publish 193 檔，Core dll md5 `f1cdd068…` 與 v12 `2390b7f6…` 不同、含 `[pkt]`/`NEOLITH_PACKET_LOG` 字串；GRF 0 個、無存檔/log；bat ASCII+CRLF、明寫先關舊 server、截圖需含 server 視窗 [pkt]/[map] 行與浮層；包內 map_d/index.html md5 與工作樹一致。

## 判讀對照表（實機截圖）

| 看到 | 結論 |
|---|---|
| 浮層有 send 0x35f，server 無 `[pkt] cmd=0x35f` | 封包沒到 server |
| 有 `[pkt] cmd=0x35f`，無 `[map] ro move in` | handler 問題 |
| `[map] move refused reason=...` | 拒絕原因即答案 |
| 有 `[map] move`，浮層 scan 無 87@ | ack 路徑問題 |
| `[map] move persist error` 且角色有動 | persist 拋錯證實，ack 先送已繞過 |
| `[pkt] protocol_error head=...` | unknown cmd 斷線 |

## 誠實保留

- 根因未證實：persist 拋錯只是形狀最吻合的候選，v13 實機截圖（server [pkt]/[map] 行 + diag v13 浮層）才能判讀；若角色直接能動且無 persist error，根因在別處被 ack 先送/拒絕 ack 順帶繞過，仍需 log 對照。
- PocketNT 實機待測；先關舊 server 視窗，網址 `?v=13`。
- 黑畫面根因、座標系 100x100 vs prontera 312x392 未校準。
- 未 push、未散布 GRF。
