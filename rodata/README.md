# rodata：rAthena 原始資料無痛轉移（db/conf/npc 已接線）

這是 RO mudlib 的 `rodata/` 資料夾。設計想法很簡單：習慣 rAthena 做法的開服者，
把自己手邊 rAthena 的 `db/`、`conf/`、`npc/` 三個資料夾放進來，
不用先轉格式、不用學 LPC，就能接上 LithosNet 的 RO lib。

> 狀態（2026-12-31 npc 接線批）：**db／conf／npc 已接線**
> （adm/daemons/rodata_d.lpc），resource_d 已支援的 kind 全接：
>
> - YAML：`db/item_db.yml`、`db/mob_db.yml`、`db/skill_db.yml`、
>   `db/skill_tree.yml`（或 `skill_tree_db.yml`）、`db/quest_db.yml`
> - 舊式 txt：`db/item_db.txt`（僅在 `item_db.yml` 缺席時啟用；
>   兩者並存時 yml 勝出、txt 跳過並在 log 明說）
> - Hercules .conf：`db/{item,mob,skill,quest}_db.conf` 與
>   `db/skill_tree.conf`（次選 `db/re/`、`db/pre-re/`，依
>   Renewal/Prerenewal mode 排序）；與 YAML 並存時依 load_all
>   既有順序 conf 後載覆寫同 id，log 會提醒混樹
> - conf：`conf/battle/` 下已知分檔（battle/exp/drops/monster/
>   player/skill/status/items/party/pet/homunc/guild/feature/
>   misc/client/gm）合併解析，或 `conf/battle.conf` 單檔形狀
>
> 原始層唯讀、解析成 LPC mapping 快取；`addon/` 同名檔為 ES2
> 擴充層，同 id／同職業／同 conf key 覆蓋並在 log 明說
> （battle conf 的 addon 是 `addon/battle.conf`）。
> - npc：`npc/scripts_*.conf` 清單存在時照清單（`npc: <path>`
>   行），否則遞迴掃 `npc/**/*.txt`；偵測到檔案時停用內建
>   範例 npc，逐檔載入並經 script_d 編譯執行（OnInit／對話／
>   事件同內建形狀）。`addon/npc/` 同相對路徑檔取代原始檔、
>   獨有 .txt 追加，覆蓋與新增都在 log 明說；清單指到不存在
>   的檔逐檔跳過，`delnpc:` 未支援會 log 明說。
>
> rodata 空著時行為與接線前相同（範例資料）。
> conf/import 差分存在時差分優先。

## 放法（目標形狀）

```
mudlib/rodata/
├─ db/      ← 放 rAthena 的 db/ 內容（物品、怪物、技能等資料表）
├─ conf/    ← 放 rAthena 的 conf/ 內容（伺服器設定）
├─ npc/     ← 放 rAthena 的 npc/ 內容（NPC 腳本）
└─ addon/   ← ES2 擴充層（與 db/conf/npc 同名檔，覆蓋原始層）
```

- 資源自備：本 repo 不附 rAthena 資料，請用你自己取得的版本。
- 版本要配：封包版本（目前 packetver 20211103）與資料版本要一起對，
  新版 db 配舊 packetver 會出怪事；版本配對檢查尚未實作（見誠實保留）。
- 更新上游：之後換資料夾就是更新，不必手改 LPC 裡的數值。

## 三層設計

1. **原始層（唯讀）**：`rodata/db`、`rodata/conf`、`rodata/npc` 是開服者的原始檔，
   server 只讀、不改寫。習慣 rAthena 的人零學習成本。
2. **產生層（快取，已落地）**：server 啟動時把 db／conf 解析成 LPC mapping 快取
   （就是目前手寫進 LPC 的那些值，改成自動產生），附來源檔案與版本標記；
   原始檔變了就重新產生，不怕與上游脫鉤。
3. **ES2 擴充層（覆蓋，已落地 addon 形狀）**：新增地圖／物品／裝備／技能／職業，
   用 ES2 形狀寫 LPC 物件，優先序高於 rodata；同 id 衝突時擴充層贏，
   並在啟動 log 明說覆蓋了哪幾筆，不默默吃掉。

## 誠實保留

- **沒有消費者的表未接**：refine_db、status、job_stats、exp 等表
  目前沒有 daemon 讀它們（精煉/經驗公式仍是 LPC 內建值），
  偵測了也只是假裝支援，所以不接；等對應 daemon 落地再逐表接上。
- **npc 相容程度**：接線走既有 npc_d header 解析（warp/shop/
  cashshop/monster/script/function）與 script_d 指令子集；
  duplicate、mapflag 等未知 header 型別計數跳過，未支援指令
  載入時回報、執行期 error（見 docs/COMPAT-rAthena.md）。
  同名 NPC 重複定義時第一隻勝出（npc_d 既有語意），後續
  同名 script 仍載入編譯但以名稱查詢不到；addon 同名「檔」
  取代可避開這一層。`delnpc:` 未支援。
- **版本配對檢查未做**：packetver 與資料版本不配時不會被擋下，請自行對齊。
- **真樹未實測**：只用假 fixture 驗證接線；真 rAthena／Hercules
  整樹匯入的欄位覆蓋與效能未在本批驗證。
- **授權邊界**：rAthena 為 GPL-3.0。本專案借形狀、不借源碼：
  解析器自行實現，rodata 內容由開服者自備，不隨 repo 散布。
- **現有 LPC 值未動**：rodata 空著時，RO lib 仍以現有 LPC 內的設定值運作。
