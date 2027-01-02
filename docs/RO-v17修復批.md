# RO PocketNT 實機測試 v17

v16 走路大致沒問題。新問題：地圖上沒有 NPC 可測試、走到下一張圖走不回去、沒有怪物可測試攻擊；補充要有傳送點特效。v17 修三個根因，待實機判讀。

## 根因

- NPC 不顯示：商店/script NPC 只在 npc_d 表裡，從未掛進空間索引，client 進圖 AOI 掃不到。且移動時沒有 AOI 差異更新，走進 NPC/怪區也不補 spawn。
- 走不回去：warp 只查移動終點是否在觸發區（span 2 格），點過 warp 區走到對面不觸發。
- 沒怪可打：原野怪座標還是 100x100 合成格（prt_fild08 怪在 45,85 一帶），warp 落點已縮放到真尺寸 200,360，附近沒怪。

## v17 改什麼

1. NPC 實體化：商店（NAID 900001+序）、script NPC（910001+序）掛進空間索引，sprite/方向/名字照 npc 資料，點選走既有 CZ_CONTACTNPC 對話/商店流程。
2. 傳送點特效：每個 warp 點掛 sprite 45（RO warp portal 形狀）實體，點它等同使用 warp。
3. AOI 差異更新：移動後新進視野送 spawn、離開送 vanish。
4. warp 路徑觸發：掃 A* 路徑每一格，踏入 warp 區即傳送，雙向都通。
5. 原野怪/script 座標縮放到真地圖尺寸；南門落點 200,360 附近加波利/綠棉蟲供攻擊測試。攻擊 log 印目標與拒絕原因。
6. diag 浮層升 v17，Config `?v=17` 防快取。

## 步驟（就三步）

1. **先關掉舊版 server 視窗**。自備官方 GRF 放 `mudlib/www/ro-resources/data.grf`。
2. PocketNT 開 `start-ro.bat`。
3. 瀏覽器開 `http://127.0.0.1:18080/ro/?v=17`，hero / secret，選 Hero 進圖。浮層應是 diag v17。

## 預期看到

- 普隆德拉 50,50 附近有商店/嚮導等 NPC 與名牌，點 NPC 出對話/商店選單；波利在 53,54 附近可點攻擊（server log `[map] attack Hero -> 2001 (Poring)`）。
- 南門（156,31）有傳送點特效，往南點過門即 warp 到原野；原野落點附近有波利可打，往北點回門口即 warp 回普隆德拉。
- 若 NPC 還是不顯示，截圖浮層 + server `[map] npc entities on prontera` 行。

## 已驗證 / 未驗證

- 已驗證：driver 測試 7080/7080（45 檔）；本機 TCP 全鏈 login→char→map，移動到 50,50 收到 21 個 NPC/怪 spawn、攻擊波利回 0x008a、南門路徑跨越 warp 到 prt_fild08、北返路徑跨越 warp 回 prontera。
- 未驗證：PocketNT 實機 NPC sprite/名牌/傳送特效外觀與點選手感；逐格 gat 阻擋未對齊（同 v16）；driver dll 與 v16 相同（本批只改 mudlib LPC、npc 資料與 www）。
- 未 push、未散布 GRF。
