# RO PocketNT 實機測試 v24

v23 攻擊無動作無傷害數字、怪物死亡。

## 根因

- 自己在 client 的 GID 是 account_id（2000001），server
  0x008a attacker_id 送 char_id（150001）。client
  onEntityAction 查無攻擊者整包丟棄：無動作、無傷害
  數字；怪照死（vanish target 是怪 id）。
- 0x008a type dead 送 8，client 解讀為多重攻擊
  （DMG_MULTI_HIT），死亡應走 vanish reason 1。
- 經驗 0x07f6 len 13，client NOTIFY_EXP len 14
  （AID/amount/varID/expType），且 AID 送 char_id。
- 地面掉落 0x009d item_id 寬度舊形 H/len17，client
  >=20181121 為 I/len19；spawn_ground_drop 直接
  mmorpg_broadcast 0x00a1 繞過 ro 翻譯，ro 下
  0x00a1 是 ITEM_DISAPPEAR，missing field 掉落不顯示。

## v24 改什麼

- ro_gid()：PC entity 統一 account_id，套 spawn/
  vanish/move/act/chat；怪/NPC/地面原值。
- 0x008a type 固定 0；經驗 len14 + AID；掉落
  len19 + broadcast_core 走翻譯。
- diag v24、`?v=24`、聊天 `[server] RO v24`；
  driver 沿用 v21 publish。

## 步驟

1. 關所有舊 server 視窗，v24 解壓新資料夾。
2. GRF 放 `mudlib/www/ro-resources/data.grf`，開 start-ro.bat。
3. 瀏覽器 `http://127.0.0.1:18080/ro/?v=24`，hero/secret。
4. 進圖點波利：應有攻擊動作、傷害數字、死亡、
   經驗訊息、地面掉落。

## 已驗證 / 未驗證

- 已驗證：driver 測試 7082/7082、45 檔；本機 TCP
  全鏈 login→char→map→攻擊波利，0x008a attacker
  =2000001 damage 24、vanish reason1、經驗 base142
  job38、掉落 Jellopy item909 地面封包 len19；
  zip 內 diag v24/ro_gid 在包、GRF 0 個。
- 未驗證：PocketNT 實機動作/數字外觀。未 push。
