# RO PocketNT 實機測試 v18

v17 實機：滑鼠移 NPC 無對話圖標、點了沒反應；南門兩圖來回傳送；還沒法測攻擊。

## 根因

- NPC/怪 object_type 全送 1（client TYPE_DISGUISED）。client EntityControl 只對 TYPE_NPC=6 給 TALK 圖標並送 CZ_CONTACTNPC、只對 TYPE_MOB=5 給 ATTACK 圖標並送攻擊。舊註解誤寫 1=NPC/怪、2=寵物。
- warp 來回：落點距回程 warp 8 格，排隊點擊/續走路徑掃到回程 warp 即再傳送，無冷卻。

## v18 改什麼

1. `ro_object_type`：NPC/商店/script/warp 特效=6、怪=5、寵物=7、玩家=0。
2. warp 成功後 3 秒免疫路徑 warp 觸發，落點先站穩再走。
3. 攻擊怪：prontera 波利 53,54、原野落點附近波利/綠棉蟲（v17 已有），type=5 後可點攻擊。
4. diag v18，`?v=18` 防快取。

## 步驟

1. 先關舊 server，自備 GRF 放 `mudlib/www/ro-resources/data.grf`。
2. PocketNT 開 `start-ro.bat`，瀏覽器 `http://127.0.0.1:18080/ro/?v=18`，hero/secret 選 Hero。
3. 50,50 附近滑鼠移 NPC 應出對話圖標、點出對話/商店；點波利應攻擊（log `[map] attack`）；南門 warp 後不來回跳。

## 已驗證 / 未驗證

- 已驗證：driver 測試 7080/7080、45 檔；object_type 對照 client Entity TYPE_* 與 EntityControl 分派。
- 未驗證：PocketNT 實機圖標/點選/攻擊手感、warp 冷卻手感。未 push、GRF 0 個。
