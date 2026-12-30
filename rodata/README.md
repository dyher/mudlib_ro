# rodata：rAthena 原始資料無痛轉移（db/conf 最小版已接線）

這是 RO mudlib 的 `rodata/` 資料夾。設計想法很簡單：習慣 rAthena 做法的開服者，
把自己手邊 rAthena 的 `db/`、`conf/`、`npc/` 三個資料夾放進來，
不用先轉格式、不用學 LPC，就能接上 LithosNet 的 RO lib。

> 狀態（2026-12-30 最小版）：**db／conf 已接線**（adm/daemons/rodata_d.lpc）。
> 開機自動偵測 `db/item_db.yml`、`db/mob_db.yml`、`db/skill_db.yml`、
> `db/quest_db.yml` 與 `conf/battle/battle.conf`（或 `conf/battle.conf`），
> 原始層唯讀、解析成 LPC mapping 快取；`addon/` 同名檔為 ES2 擴充層，
> 同 id 覆蓋並在 log 明說。rodata 空著時行為與接線前相同（範例資料）。
> npc/ 腳本仍等腳本橋；conf 只接 battle 一檔，conf/import 差分存在時差分優先。

## 放法（目標形狀）

```
mudlib/rodata/
├─ db/      ← 放 rAthena 的 db/ 內容（物品、怪物、技能等資料表）
├─ conf/    ← 放 rAthena 的 conf/ 內容（伺服器設定）
└─ npc/     ← 放 rAthena 的 npc/ 內容（NPC 腳本，見下方保留說明）
```

- 資源自備：本 repo 不附 rAthena 資料，請用你自己取得的版本。
- 版本要配：封包版本（目前 packetver 20211103）與資料版本要一起對，
  新版 db 配舊 packetver 會出怪事；解析器落地時啟動檢查會擋下明顯不配的組合。
- 更新上游：之後換資料夾就是更新，不必手改 LPC 裡的數值。

## 三層設計

1. **原始層（唯讀）**：`rodata/db`、`rodata/conf`、`rodata/npc` 是開服者的原始檔，
   server 只讀、不改寫。習慣 rAthena 的人零學習成本。
2. **產生層（快取，已落地最小版）**：server 啟動時把 db／conf 解析成 LPC mapping 快取
   （就是目前手寫進 LPC 的那些值，改成自動產生），附來源檔案與版本標記；
   原始檔變了就重新產生，不怕與上游脫鉤。
3. **ES2 擴充層（覆蓋，已落地 addon 形狀）**：新增地圖／物品／裝備／技能／職業，
   用 ES2 形狀寫 LPC 物件，優先序高於 rodata；同 id 衝突時擴充層贏，
   並在啟動 log 明說覆蓋了哪幾筆，不默默吃掉。

## 誠實保留

- **偵測範圍有限**：只認上方已知檔名；其他 db 表（refine、status 等）與 conf 檔未接，版本配對檢查未做。
- **npc 腳本要等腳本橋**：`npc/` 是腳本執行，不是資料解析；
  要等 rAthena 風格腳本前端自行實現（mapping 先行）才算真的無痛，本批不假裝。
- **授權邊界**：rAthena 為 GPL-3.0。本專案借形狀、不借源碼：
  解析器將自行實現，rodata 內容由開服者自備，不隨 repo 散布。
- **現有 LPC 值未動**：在產生層落地前，RO lib 仍以現有 LPC 內的設定值運作。
