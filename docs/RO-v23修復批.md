# RO PocketNT 實機測試 v23

v22 偶爾頓、沒找到怪物。

## 查證

- 怪本來就在：prontera 波利 53,54（生成點 50,50 旁），
  巡邏半徑 3、AOI 半徑 14。但只有 1 隻，城內其餘
  是 NPC；走路中 AOI 不刷新（索引停起點、到達才
  refresh），走過怪區也看不到怪，到達才一次冒出。
- 偶爾頓：walk_current 無條件落後一格，連點改向時
  src 比畫面位置後退一格，頓一下再追上。

## v23 改什麼

- 生成點怪群：50,50 周圍波利 x4+瘋兔+綠棉蟲
  （46,53/54,46/45,45/56,56），進圖就看得到可打。
- 走路中每 0.8 秒同步索引到插值格並刷新 AOI，
  途中怪/NPC 即時補 spawn。
- walk_current 取最近格（過半步算到下一格）。
- diag v23、`?v=23`（修 v22 bat 誤寫 ?v=21），
  聊天 `[server] RO v23`。driver 沿用 v21 publish。

## 步驟

1. 關所有舊 server 視窗，v23 解壓新資料夾。
2. GRF 放 `mudlib/www/ro-resources/data.grf`，開 start-ro.bat。
3. 瀏覽器 `http://127.0.0.1:18080/ro/?v=23`，hero/secret。
4. 進圖 50,50 周圍應有波利群，點怪攻擊；
   走遠路連續改點看偶爾頓是否減少。

## 已驗證 / 未驗證

- 已驗證：driver 測試 7080/7080、45 檔（spawn 數
  45->49 斷言同步）；zip 內 diag v23/怪群/walk_aoi
  在包、GRF 0 個。
- 未驗證：PocketNT 實機手感與怪顯示。未 push。
