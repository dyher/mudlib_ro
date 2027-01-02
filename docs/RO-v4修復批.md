# RO v4 修復批（2027-01-02）

## 實機回報

RO PocketNT v3 放真 GRF 載入進登入畫面，輸入帳密後卡 Please wait；server log 只有 Quest Guide OnTimer2000 公告刷屏，沒看到登入連線。已查：Config.js servers[0] address 127.0.0.1 port 16900 version 55 langtype 0 packetver 20211103 socketProxy ws://127.0.0.1:5999/ packetKeys false forceUseAddress true、skipServerList true；roBrowser WebSocket.js 組 ws://127.0.0.1:5999/127.0.0.1:16900，與 boot.lpc wsproxy routes 白名單一致；本機模擬 ws 登入成功（101、CA_LOGIN 0x0064 55B hero/secret、回 0x0ac4、log [login] connect/hero ok）。登入鏈模擬通，真瀏覽器未連或被刷屏淹沒——v4 是診斷批，先讓連線在 log 上看得見。

## 根因（可見性）

wsproxy forbidden/bad handshake 在 handler 設定前就斷線，on_disconnect 不觸發、driver 也不印 log，真瀏覽器連不上時 server 端完全無痕；同時 Quest Guide 每 2 秒 announce 加 [script] event log 加 [map] announce log 三行刷屏，就算登入 log 有出現也會被淹沒。

## 修復

1. wsproxy 握手 log（`TransportEfuns.ProcessWsHandshake`，driver 通用）：成功印 `[wsproxy] handshake ok target=.. proto=.. conn=.. remote=..`、白名單外印 `[wsproxy] forbidden target=.. (not in whitelist, N routes)`、無 Sec-WebSocket-Key/表頭過大印 `[wsproxy] bad handshake: ..`；path/target 去控制字元並截斷防 log 注入。login/char/map connect log 保留。
2. Quest Guide 降噪三層：npc_sample OnTimer2000 計時照跳、公告改 30 跳一次（約 60 秒）；script_d OnTimer 成功 log 只記第 1 次與每 30 次（附累計數，error/suspended 照記）；map_d 公告（broadcast_all_chat/broadcast_map_chat/announce_area）無收件人不寫 log。
3. Config 開 packetDump（`mudlib/www/ro/Config.js`）：bundle 內確認 `M.get("packetDump", false)` 且 ROConfig 全鍵進 Config store；瀏覽器 F12 主控台印收發封包，只多 console 輸出，嫌吵改回 false。

## 驗證

- driver 測試 7041/7041、45 檔全過（config.neolith；注意 config.mmorpg 不啟用 compat efuns，compat_dhzg 會誤報）。
- ws 模擬完整 login→char 兩段（替代埠 login 26900/char 26121/ws 25999，roBrowser 形狀 target）：forbidden 403、bad handshake 400，兩者皆印 log；login 101 後 CA_LOGIN 回 0x0ac4（224B，char 127.0.0.1:26121）；char 101 後 4 bytes account_id prefix 加 CH_ENTER（0x0065）回 account_id echo 加 0x006b 角色列表；log 依序 handshake ok（ro_login）→ [login] hero ok → handshake ok（ro_char）→ [char] char list。模擬期間 Quest Guide OnTimer log 1 行、公告 log 0 行。

## 測試包

`dist-pocketnt-ro/RO-PocketNT-test-v4.zip`（401 檔，與 v3 同形狀）：win-x64 多檔 driver（本批重建含握手 log，dll 內字串已驗）、mudlib 與 v3 包只差 4 個修復檔（map_d/script_d/npc_sample/Config.js）、ASCII+CRLF bat v4、繁中測試步驟含卡 Please wait 時的 log 對照表、無 GRF/存檔/log。未 push。

## 誠實保留

真瀏覽器（PocketNT/Edge）登入是否連進 wsproxy 仍未校準，這批靠實機 log 回答：無 [wsproxy] 行＝瀏覽器沒連到 5999；forbidden＝client 組的 target 與白名單不符；到 [char] char list 還卡＝client 渲染/解析問題。真 GRF 渲染、進圖 WebGL、GRF 載入記憶體、直式比例同樣待實機。bundle 未推形狀不變。
