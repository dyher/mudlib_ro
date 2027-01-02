# RO PocketNT 實機測試 v15

跳過 v14，測 v15。v14 實機 server move log 有、client recv 0x87（58,55->53,48），但角色走不了。v15 修 spawn 封包對齊等三個真 bug，待實機判讀是否就是移動根因。

## 調查結論（已排除 / 新發現）

- 地圖可行走格：Hercules prontera.mcache 查 50,50、55,51、58,55、53,48 皆可行走；用 roBrowser fork 的 PathFinding.search 模擬 50,50→55,51、58,55→53,48、50,50→53,48 皆有路徑。不是 gat 擋路。
- tick 時間軸：截圖 0x87 hex tick 差約 614ms，形狀正常；server tick 是 epoch ms 截斷 uint32，client syncServerTime 算術模擬可對齊。不是 tick。
- speed：client walk.speed 預設 150，但 server 從未送 SPEED 狀態覆寫（v15 補送）。
- **真 bug：現代 spawn 欄位與 client 解析錯位。** server `modern_spawn_fields` 的 shield 為 H（2 bytes）且位置在 head_bottom 後，client（packetver ≥20181121）讀 shield 為 Long（4 bytes）；尾段缺 state byte、max_hp/hp 順序與 client 不同、缺尾端 name。錯位使 spawn 的 PosDir/state/hp 全解成垃圾。且自己也會收到自己的 spawn（同 GID），client entity.set 覆寫自己位置/狀態。
- spawn cmd 對映反了：server move=0x09fe、new=0x09fd，client 0x09fd=MOVEENTRY11、0x09fe=NEWENTRY11。
- 座標系：server 合成格 100x100 vs 真 prontera 312x392 未對齊（生成點 50,50 非中央 156,196），本批未動，屬後續收尾項。

## v15 改什麼

1. spawn 欄位逐欄對齊 client 解析形狀：shield 改 I 並移到 weapon 後（≥20181121）、move 形 tick 插在 head_bottom 後、stand 形尾段補 state byte、hp/max_hp 順序依形別、尾端補 name 變長字串，三形皆 len -1。
2. spawn cmd 對映修正：move=0x09fd、new=0x09fe、stand=0x09ff。
3. ro 模式自己不收自己的 spawn（demo www 維持含自己）；進圖/傳送/復活三處走 broadcast_self_spawn。
4. send_status 補送 SPEED（var_id 0 = 150 ms/格）。
5. diag 浮層升 v15，掃描加 spawn cmd 0x9fd/0x9fe/0x9ff。

## 步驟（就三步）

1. **先關掉舊版 server 視窗**（舊版佔著 port，新版起不來或連到舊版）。自備官方 GRF 放 `mudlib/www/ro-resources/data.grf`。
2. PocketNT 開 `start-ro.bat`。
3. 瀏覽器開 `http://127.0.0.1:18080/ro/?v=15`，hero / secret，選 Hero 進圖點地移動。浮層應是 diag v15。

## 預期看到

- 點地後角色真的走動，浮層 recv 0x87，server log `[map] move Hero ...`。
- 周圍 NPC/怪位置與名牌正確（spawn 對齊後 PosDir/name 不再是垃圾）。
- 若還是不能動，截圖兩樣都要入鏡：server 視窗 `[pkt]`/`[map]` 行 + 瀏覽器 diag v15 浮層。下一嫌疑是 client Session.Entity.objecttype 未設 TYPE_PC 使 walkTo 不進 WALK 狀態（未證實，需浮層/證據判讀）。

## 已驗證 / 未驗證

- 已驗證：driver 測試 7078/7078（45 檔）；spawn 三形 encode/decode roundtrip 與 name 斷言；gat 可行走與 client 尋路模擬有路徑。
- 未驗證：v15 實機移動（等 PocketNT 實測）；spawn 錯位是否為自己不走的直接根因未證實；座標系 100x100 vs 312x392 未對齊；driver dll 與 v14 相同（本批只改 mudlib LPC 與 www）。
