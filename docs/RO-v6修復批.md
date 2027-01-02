# RO v6 修復批（2027-01-02）

## 實機證據（v5）

PocketNT 進選角畫面，跳錯誤框：`CHARACTER_INFO size error!! blockSize : "175", list length: 344, auto-detect...`，9 槽位全空。診斷浮層：`ws recv 224B cmd=0xac4` → connect 16121 → `ws recv 375B cmd=0x8481` → close。0x8481 是 account_id 2000001（0x1E8481）低 2 bytes，375 = 4（AID echo）+ 371（0x006b：表頭 4+3+20 + 紀錄 344）。登入與 char 連線都通，卡在角色紀錄解析。

## 根因

packetver 20211103 的 CHARACTER_INFO 每筆應為 **175 bytes**（roBrowser `PacketVerManager.calculateBlockSize`：20170830 起 exp/jobexp 64-bit +8、20211103 起 hp/maxhp/sp/maxsp 各多 4/4/6/6），server `charinfo_fields()` 每筆只有 **172 bytes**，344 = 172×2 角色，client `length % blockSize != 0` 且 auto-detect 無唯一解（344 的因數不在 knownSize 單一命中），回空清單。

逐欄對照 roBrowser `parseCharList`，少 3 bytes、兩欄：

1. **body**（H，2 bytes）：client 在 head 之後、weapon 之前讀（blockSize>=147）；server 沒有。
2. **haircolor**（B，1 byte）：client 在 CharNum/slot 之後、bIsChangedCharName/rename 之前讀（blockSize>=124 時 CharNum 與 haircolor 各 1 byte）；server 沒有。name 之前的 hair_color（H）對應 client 的 headpalette，位置正確、不是這一欄。

其餘欄位序與寬度逐一對齊（exp/jobexp q、hp/maxhp/sp/maxsp q、name s24、stats 6×B、map s16、delete_date/robe/slotchange/rename_addon I、sex B）。

## 修改清單（工作樹，未 commit 未 push）

1. `mudlib/adm/daemons/packetver_d.lpc`：charinfo_fields 兩分支（>=20211103 與經典）補 `body H`（hair 後）與 `haircolor B`（slot 後），註解明說漏欄後果。經典分支同漏、同步補（紀錄 144→147，同為 knownSize）。
2. `mudlib/adm/daemons/char_d.lpc`：charinfo_record 補 `"body": 0, "haircolor": 0`。
3. `mudlib/tests/mmorpg_packetver.lpc`：紀錄斷言 172→175，rec 補兩欄，新增 body/haircolor roundtrip 斷言（+2 checks）。
4. `mudlib/www/ro/index.html`：診斷浮層改標 diag v6、Config.js `?v=6` 防快取。
5. `docs/協定對齊.md`：CHARACTER_INFO 172→175 bytes 更正。

driver 本批未改（純 LPC 形狀），測試包 driver 沿用 v5 重建版（含 prefix_auto）。

## 驗證

- driver 測試 **7050/7050**（45 檔全過；v5 為 7048，+2 新斷言）。注意 `~/.tools/neolith-sharp.dll` 為舊 shim，本批以 SDK 重建 Host（0 warning 0 error）跑測試。
- ws 模擬 login→char（替代埠 26900/26121/25121/28080/25999，roBrowser 真形狀 CH_ENTER 無 prefix）：0x0ac4 224 bytes、char 回 AID echo＋0x006b 共 **381 bytes**（v5 為 375，+3×2 角色）、len 欄位 377、list length **350 = 175×2**、name 欄位對位 Hero/Knight；www `/ro/` 200；server 已停。
- 測試包 `RO-PocketNT-test-v6.zip`：39,189,968 bytes、401 檔、SHA256 `f3d95bfad13ca8d02263b789fb05e8869afc50c24fe6aa9bc1413449381afe53`，bat 網址 `http://127.0.0.1:18080/ro/?v=6`，與 v5 差異：mudlib 4 檔（char_d/packetver_d/mmorpg_packetver/index.html）＋start-ro.bat＋測試步驟.md；包內 GRF 0 個。

## 誠實保留

- 真瀏覽器選角顯示、點選進圖（map 15121 連線、CZ_ENTER、WebGL 渲染）未校準，下一關。
- body/haircolor 值固定 0（角色存檔無此欄），外觀正確性未驗證。
- 未 push；roBrowser bundle 散布形狀照舊等實機測完。
