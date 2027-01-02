# RO v14 修復批（2027-01-02，移動失同步根因）

## 實機證據（v13）

diag v13 send 0x35f dest=53,55/54,47 多次、send 0x360 tick 多次，recv 只有怪移動 0x86；server log `[pkt]` 依序 login 0x64 → char 0x65 → select 0x66 → map enter 0x436 → load-end 0x7d，之後停在 announce/timer，**0x360 與 0x35f 完全沒進 server**。連線活著（0x86 持續到）。

## 根因（本機重現證實）

roBrowser 進圖 load-end（0x007d）後立刻自動送兩支封包（MapEngine onMapLoaded）：

1. `CZ.PC_CASH_POINT_ITEMLIST` 0x08c9，固定 len 2（Session.requestCashShop 預設 true）
2. `CZ.BLOCKING_PLAY_CANCEL` 0x0447，固定 len 2（packetver >= 20130320 無條件）

兩者都不在 server `ro_map` 封包表。協定引擎對 unknown cmd 以變長封包 framing：len 欄在 offset 2，讀到的正是下一支封包的 cmd bytes（0x47 0x04 → len=1095）。buffer 永遠湊不滿 1095，之後所有 tick/move 都被當這支假封包的 payload 吞掉：不 dispatch、不 protocol_error、連線不斷，S2C 怪移動照常。形狀與實機 log 完全吻合。

排除項：wsproxy 轉發小封包（本機同路徑重現與修復）、packet_keys 混淆（Config `packetKeys: false`，login/char/map enter 明文全通）、WS frame 合併/分片（修復後 coalesced 單 frame 與逐 byte 分片 frame 都回 ack）。

同形狀缺口盤點：roBrowser 會送的 CZ 共 284 支名稱，對照 server 表缺 178 支固定/變長定義，另加版本塊（20211103）與雙 cmd 形狀（STATUS_CHANGE 0x00bb/0x0b24）等，任一支被送出都會同樣靜默失同步（如快捷鍵變更 0x02ba、使用物品 0x0439、屬性配點 0x00bb）。另抓到 0x014d 長度定義錯誤（表內 6、client 送 2，type 欄在 0x014f）。

## 修改清單（工作樹，未 commit 未 push）

1. `mudlib/adm/daemons/packetver_d.lpc`
   - CZ 長度表補齊 **193 支**（長度照 client build 20211103 形狀，變長支皆確認有 len 欄寫入）；未實作玩法 handler `on_ro_unimplemented`。
   - 特殊接線：0x0082 離開 → `on_ro_request_quit`、0x0439 USE_ITEM2 → `on_ro_use_item`、0x0366 地面技能 → `on_ro_use_skill_ground`、0x0364/0x0365 倉庫存取 → deposit/withdraw、0x0369 問名 → `on_ro_reqname`、0x014f 公會選單 type → `on_ro_guild_menu`。
   - 0x014d 修正 len 6 → 2（fields 清空，handler 預設回基本資訊）。
   - 生成表與既有條件定義重複的郵件六支（0x09e8/0x09ec/0x09ef/0x0a6e/0x0ac0/0x0ac1）已剔除，不覆寫既有 handler/fields（測試抓到後修正）。
2. `mudlib/adm/daemons/map_d.lpc`：新增 `on_ro_unimplemented`，每 cmd 開機後只 log 一次 `[map] ro unimplemented cmd=0x.. (ignored, framing only)`。
3. `src/NeolithSharp/Efuns/ProtocolEfuns.cs`：新增 `SessionPending`（buffered/head cmd/expected/known）供失同步診斷。
4. `src/NeolithSharp/Efuns/TransportEfuns.cs`：`DispatchBytes` 在 feed 無封包解出且 buffer 有殘 bytes 時印 `[pkt] waiting conn= kind= buffered= head=0x.. known= need=..`；unknown head 立即印、known head 卡滿 5 秒才印，正常分片不刷屏（NEOLITH_PACKET_LOG=1 時）。
5. `mudlib/www/ro/index.html`：diag v14、`Config.js?v=14` 防快取。
6. `mudlib/tests/mmorpg_packetver.lpc`：0x014d 改 len 2 斷言；新增 v14 回歸段（load-end+0x08c9+0x0447+tick+move+快捷鍵+配點+move coalesced 一包餵入，8 支全 dispatch、座標對位）、0x014f/0x0439 斷言。

## 本機驗證

- 修復前重現：wsproxy 全鏈照真 client 順序（login → char → select → map enter2 → load-end → 0x08c9 → 0x0447 → tick → move×3 夾快捷鍵/使用物品），server log 停在 load-end、無任何後續 `[pkt]`、recv 無 0x87，與實機一致。
- 修復後同腳本：`[pkt]` 依序 0x7d → 0x8c9 → 0x447 → 0x360 → 0x35f → `[map] move Hero 10,10 -> 54,55`，三次移動皆回 0x0087；coalesced 單一 WS frame 與逐 byte 分片 frame 兩形狀亦皆回 ack。
- driver 測試 **7077/7077**（45 檔，原 7060，+17）。
- 測試包 `RO-PocketNT-test-v14.zip`：39,090,820 bytes、400 檔、SHA256 `583a3227bb52141f613a0c331947fde7768a0ca171763a33551946de998725ad`；win-x64 driver 重新 publish 193 檔，Core dll md5 `aec1ee93…` 與 v13 `f1cdd068…` 不同、含 `[pkt] waiting` 字串（v13 無）；zip 內驗證 diag v14、packetver 含 0x08c9、bat `?v=14`、GRF 0 個、無存檔/log（modernuo 為既有 fixture）；bat ASCII+CRLF。
- 本機測試動到的 mudlib/data 存檔已還原備份，server 已停。

## 判讀（實機）

預期：log 出現 0x8c9/0x447 的 `[pkt]` 與 unimplemented log 一次，點地後 `[pkt] cmd=0x35f` → `[map] move`，角色走動、浮層 recv 0x87。若仍卡，`[pkt] waiting ... head=0x..` 的 head 就是新卡點 cmd。

## 誠實保留

- PocketNT 實機待測；先關舊 server 視窗，網址 `?v=14`。
- 未實作 CZ 只保證 framing 不失同步，玩法本身（商城、快捷鍵儲存、屬性配點、好友/公會多數操作等）未實作，log 明說 ignored。
- 長度表照 roBrowser build 形狀補齊，未逐支對真 client 校準；packetver 非 20211103 時部分長度可能不同（表以 20211103 為準）。
- 黑畫面根因、座標系 100x100 vs prontera 312x392 未校準（點遠處被拒看 move refused reason）。
- 未 push、未散布 GRF。
