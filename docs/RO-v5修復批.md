# RO v5 修復批（2027-01-02）

## 實機證據（v4）

PocketNT log：`[wsproxy] handshake ok target=127.0.0.1:16900 proto=ro_login`、`[login] connect`、`[login] hero ok, account 2000001`，但 client 停在 Please wait，沒有 char 連線（16121）握手。登入成功回包已送出，client 沒進選角。

## 查證結論

逐欄對照 roBrowser（fork src 與 bundle minified 逐段核對一致）與 server 回包：

- 0x0ac4（ACCEPT_LOGIN3，packetver>=20170315）解析：AuthCode/AID/userLevel/lastLoginIP/lastLoginTime(26)/Sex/webAuthToken(17)，ServerList 每筆 160 bytes（ip/port/name20/usercount/state/property/serverAddress128）。server 定義與此完全對齊，總長 224 bytes、變長欄位正確。
- serverAddress 含 `:` 時 client split 覆寫 ip/port；舊回包全零走數值欄位，ip 編碼（127.0.0.1→0x0100007f）與 client reduceRight 算法一致，port=char_port 正確。
- 本機嚴格 WS 模擬（驗 Sec-WebSocket-Accept、mask、frame）收到單一 binary frame、224 bytes、欄位全對。**回包位元組形狀不是卡點**；client 端 handler 未跑／拋錯／未發起 char connect 的證據不足，根因未證實，需實機診斷浮層回答。
- 排除：packetver 設定路徑、DB.getMessage 缺字、BinaryReader 全零欄位、webAuthToken 空字串、BGM.play、login 連線主動關閉。
- headless Chrome 載真 bundle 因 WebGL domain policy 無法啟動，未繞政策。

## 新發現：選角 AID prefix 形狀差（下一關，已修）

server ro_char/ro_map 設 `prefix_bytes=4`（真 client 連線開頭送 4 bytes account_id），但 roBrowser CharEngine 只送 CH_ENTER 17 bytes、MapEngine 只送 CZ_ENTER，**不送 prefix**。舊 server 無條件跳 4 bytes，會吃掉 CH_ENTER 的 cmd 與 AID 低 2 bytes，解析成垃圾斷線——就算過了 Please wait 也會卡選角。

修法：driver 新增 `prefix_auto`（ProtocolEfuns）：串流以已知 cmd 開頭就不跳，否則跳 prefix_bytes；cmd 混淆（packet_keys）時不判定、照舊跳。ro_char/ro_map 啟用。順手把 `mmorpg_session_feed` efun 的複製邏輯改共用 FeedSession（prefix_auto 第一版只改到 internal 路徑、efun 路徑沒跟上，測試抓到）。

## 修改清單（工作樹，未 commit 未 push）

1. `mudlib/adm/daemons/login_d.lpc`：0x0ac4 serverAddress 填 `ip:char_port`、last_ip/last_login 填實值、users=1、送出 log `[login] accept sent 0x0ac4 char=...`。token 仍空（填實值觸發 ShortCut loadFromServer，風險未明，刻意不填）。
2. `mudlib/adm/daemons/char_d.lpc`：0x0ac5 domain 改 `ip:port`。
3. `mudlib/adm/daemons/packetver_d.lpc`：ro_char/ro_map `prefix_auto=1`。
4. `src/NeolithSharp/Efuns/ProtocolEfuns.cs`：prefix_auto 判定＋session_feed 共用 FeedSession。
5. `mudlib/www/ro/Config.js`：`renewal: true`（servers[0] 與全域）、`disableConsole: false` 明示。
6. `mudlib/www/ro/index.html`：診斷浮層 `#lithos-diag`（ws connect/open/recv bytes+cmd/close/error、console.error、window.onerror、unhandledrejection）、Config.js 加 `?v=5` 防快取。
7. `mudlib/tests/mmorpg_packetver.lpc`：0x0ac4 serverAddress 斷言＋無 prefix CH_ENTER 斷言。
8. `docs/efun-詳細-C.md`：prefix_auto 說明。

## 驗證

- driver 測試 **7048/7048**（45 檔全過；原 7041，+7 新斷言）。
- ws 模擬 login→char（替代埠 26900/26121/25121/28080/25999，roBrowser 真形狀 CH_ENTER 無 prefix）：0x0ac4 224 bytes、serverAddress `127.0.0.1:26121`、char 回 AID echo＋0x006b（375 bytes、2 角色），log 依序 handshake ok→accept sent→handshake ok 26121→char list；www `/ro/` 200、浮層與 renewal 在頁面內。
- 測試包 `RO-PocketNT-test-v5.zip`：39,190,252 bytes、401 檔、SHA256 `b1b3443eb280ee7b7e0de1d7a7183c17583d28c2a47f6e6be4dcfbfcb0de06b1`；win-x64 多檔 driver 193 檔（重建含 prefix_auto）、ASCII+CRLF bat 網址 `http://127.0.0.1:18080/ro/?v=5`、包內 GRF 0 個、無存檔/log（modernuo snapshot/journal 為既有 fixture，與 v4 相同）；與 v4 mudlib 差異恰 6 檔。

## 誠實保留

- Please wait 根因未證實：回包形狀本來正確，這批是欄位補官方形狀＋修下一關＋診斷浮層，實機截圖（含浮層與 server log）才知道卡在哪一格。
- 真瀏覽器選角/進圖 WebGL、GRF 大檔記憶體、直式比例未校準。
- 未 push；roBrowser bundle 散布形狀照舊等實機測完。
