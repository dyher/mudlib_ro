// LithosNet RO lib 預填設定：開服就能用，幾乎不用改
// packetver 20211103、wsProxy 5999、混淆關，皆已對齊 driver 預設
window.ROConfig = {
  servers: [{
    display: "LithosNet",
    desc: "LithosNet driver RO mudlib",
    address: "127.0.0.1",
    port: 16900,
    version: 55,
    langtype: 0,
    packetver: 20211103,
    socketProxy: "ws://127.0.0.1:5999/",
    packetKeys: false,
    forceUseAddress: true,
    // 20211103 是 renewal 世代（官方 demo 的 RE server 同形狀）；
    // 以前漏填，client 以 pre-renewal 解析部分封包結構與 UI 版本。
    renewal: true,
  }],
  packetver: 20211103,
  renewal: true,
  // 診斷（v5）：主控台不要被 ConsoleManager 關掉，packetDump 與
  // [Network] handler failed 錯誤才看得見。
  disableConsole: false,
  // 診斷（v4）：packetDump 把收發封包印到瀏覽器主控台
  // （F12 Console），卡 Please wait 時看有沒有送出登入封包、
  // 有沒有收到回應。只多 console 輸出、不改封包行為；
  // 正式玩嫌吵改回 false。
  packetDump: true,
  // GRF 從 www/ro-resources/ 載入，順序由 www/ro/data.ini 決定
  remoteClient: "../ro-resources/",
  skipServerList: true,
};
