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
  }],
  packetver: 20211103,
  // GRF 從 www/ro-resources/ 載入，順序由 www/ro/data.ini 決定
  remoteClient: "../ro-resources/",
  skipServerList: true,
};
