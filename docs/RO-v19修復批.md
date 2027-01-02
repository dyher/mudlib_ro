# RO PocketNT 實機測試 v19

v18 實機：可以對話；傳送點無光圈特效只有傳送門圖標；攻擊波利無攻擊動作與傷害數字；攻擊瘋兔沒反應。

## 查證

- warp sprite 45 只有圖標，地面光圈是技能單位：`ZC_SKILL_ENTRY 0x011f` job=128（UNT_WARPPORTAL，EF_PORTAL2），server 從未送。
- 攻擊距離外靜默拒絕（dist2>25 只寫 log）：瘋兔在 prt_fild08 240,320，離南門落點 200,360 遠，點了沒反應；波利同理，站遠點只被拒、無 0x008a 故無動作無數字。client 未收 `ZC_ATTACK_RANGE 0x013a` 不會自己走近。
- 0x008a 欄位對照 client NOTIFY_ACT 本來對齊（attacker/target/tick/src_speed/dst_speed/damage/div/type/damage2）。

## v19 改什麼

1. warp 實體 spawn 時加送 `0x011f` job=128 visible=1 光圈；離開視野送 `0x0120` 消失。
2. 攻擊距離外自動走近目標旁（on_move）＋1 秒後 attack_retry 再打，log `[map] attack walk-to`。
3. send_status 加送 `0x013a` range=1，client 點怪自己走近。
4. 瘋兔移近南門落點 prt_fild08 203,352（mob id 1063 不變）。
5. diag v19，`?v=19` 防快取。

## 步驟

1. 先關舊 server，自備 GRF 放 `mudlib/www/ro-resources/data.grf`。
2. PocketNT 開 `start-ro.bat`，瀏覽器 `http://127.0.0.1:18080/ro/?v=19`，hero/secret 選 Hero。
3. 南門傳送點應有光圈特效；點波利/瘋兔應走近攻擊，出現攻擊動作與傷害數字（log `[map] attack`）。

## 已驗證 / 未驗證

- 已驗證：driver 測試 7080/7080、45 檔；0x011f/0x013a 欄位對照 client PacketStructure。
- 未驗證：PocketNT 實機光圈外觀、攻擊動作/數字、走近手感。未 push、GRF 0 個。
