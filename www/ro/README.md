# RO lib 整合 roBrowser 說明

開服後瀏覽器開 `http://127.0.0.1:18080/ro/` 就能用，設定已預填、幾乎不用改。

## 預填設定（www/ro/Config.js）

- 伺服器 127.0.0.1、login port 16900
- packetver 20211103（對齊 driver 預設）
- wsProxy ws://127.0.0.1:5999/（driver 內建白名單）
- 封包混淆關（packetKeys: false）

## 放 GRF（兩步）

1. 把自備的 GRF 檔案放到 `www/ro-resources/` 資料夾。
2. 打開 `www/ro/data.ini`，確認檔名和順序：

```ini
[Data]
0=data.grf
1=rdata.grf
2=custom.grf
```

規則像以前 RO 客戶端的 DATA.INI：數字越小越先載入，後載入的同名檔案覆蓋先載入的。所以官方 GRF 放前面、自製 GRF 放後面，自製就會覆蓋官方。想加自己的 GRF 就多加一行、數字往後排。

## 誠實保留

- 本專案不附原廠 GRF，資源權利屬原權利方，請自備合法取得的檔案。
- 真 GRF 渲染未實機校準：順序邏輯已用假檔 smoke 驗證（後者覆蓋前者），但真 roBrowser + 真 GRF 的完整畫面需實機測試。
- roBrowser 本體 bundle 尚未打包進 www/ro/（目前是整合頁＋設定＋資源狀態檢查）；打包需 vite build，列下一批。
