# mudlib_ro（RO mudlib）

**以 [LithosNet](https://github.com/dyher/LithosNet) driver 為地基的 RO 形狀 mudlib，ES2 扁平佈局，LPC 寫遊戲邏輯。**

本倉庫只放 RO 遊戲內容（mudlib）；driver 本體在 LithosNet 倉庫。想自己寫 MMORPG 的人請直接看 driver，不必被 RO 內容捆綁；想玩 RO 的人下載本倉庫 Release 的即玩包（lib＋driver 跨平台二進制）解壓即玩。

## 內容

- Login / Char / Map 三伺服器同 driver，`NEOLITH_PROTOCOL=ro` 對齊真 RO client 協定（packetver 預設 20211103），demo 自有協定可切換。
- 112 職業、特性素質、技能/任務/組隊/公會/倉庫/交易/露天/郵件/拍賣/寵物/城戰，封包族逐族對齊 rAthena 形狀。
- www 頁遊：driver 內嵌 HTTP + WebSocket，開瀏覽器即玩；內建 roBrowser wsProxy（白名單形狀，非 open proxy）。
- 倍率與旋鈕走 conf/import 差分檔，升級不衝突；新手範例庫在 `mudlib/examples/`。
- rAthena / Hercules / auriga 的 db、npc 資源可直接匯入，欄位對映是 LPC 設定。

## 快速開始

下載 Release 即玩包（對應平台），解壓後：

```bash
./neolith-sharp -f mudlib/config.mmorpg
# login 16900 / char 16121 / map 15121
# 瀏覽器開 http://127.0.0.1:18080/ 玩 www 版
```

Android：安裝即玩包 APK，開 App 按「啟動伺服器」。mudlib 首次啟動解壓到 App 目錄，可直接改；也可指定自己的 mudlib 資料夾與 config。

示範帳號 `hero` / `secret`（GM 等級，**正式營運前務必移除或改密碼**）。

第一次開服完整步驟（改倍率、加 NPC、匯入 rAthena 資源）見 driver 倉庫 `docs/第一次開服.md`。

## 驗收數字（誠實版）

- rAthena 對齊審計（真樹/真表分母、可重跑 `tools/compat_audit.py`）：npc 指令加權覆蓋 99.96%、bonus 加權認識 97.5%、SC 加權真結算 75.0%（剩餘多為視覺特效與技能名假陽性，不灌水）。
- 官方 rAthena npc 整樹載入開機：1,138 檔、解析率 99.97%。

## 誠實保留

- 真 RO client / 真 roBrowser + 真 GRF 的完整實機驗證仍在進行；協定以模擬 client e2e 全流程驗證為準，欄位佈局有推斷成分處已在文件標明。
- GRF/SPR-ACT 等原廠資源需自備，本 repo 不附。
- 公式多為 rAthena 形狀近似並逐項校準中；地圖為程式生成骨架地形，非原廠 GAT。

## 授權與權利聲明

自寫程式碼採 MIT 授權。RO 相關名稱與原廠資源權利屬原權利方，本專案為非商業學習復刻；資源包不在 MIT 授權範圍內，權利方有意見可聯繫維護者配合下架或調整。

## roBrowser 整合（www/ro/）

開服後瀏覽器開 `http://127.0.0.1:18080/ro/`，設定已預填（127.0.0.1:16900、packetver 20211103、wsProxy ws://127.0.0.1:5999/、封包混淆關），幾乎不用改。GRF 自備放入 `www/ro-resources/`，載入順序改 `www/ro/data.ini`（數字小先載入、後面覆蓋前面，官方在前、自製在後，像以前 RO 客戶端的 DATA.INI）。細節見 `www/ro/README.md`。

誠實保留：roBrowser 本體 bundle 尚未打包進 `www/ro/`（目前是整合頁＋預填設定＋資源狀態檢查，打包需 vite build，列下一批）；真 GRF 渲染未實機校準，data.ini 覆蓋順序僅以假檔 smoke 驗證。本 repo 不附原廠 GRF。
