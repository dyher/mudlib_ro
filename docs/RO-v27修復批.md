# RO v27 修復批：受擊血量即時更新

## 根因

怪物攻擊扣血後只廣播 0x008a（傷害數字），沒有送
ZC_PAR_CHANGE（0x00b0 var 5 HP）。client 左上狀態欄與
血條吃 PAR_CHANGE，沒送就不更新，直到下次 send_status
（進圖/升級/用道具）才跳。

## 修復

- mob_attack_player 扣血後 send_status（ro 模式）。
- 同形狀兩處一併補：PvP 受擊、SC 週期掉血（中毒等）。

## 驗證

driver 測試 7084/7084、45 檔。實機待測：被怪打左上
HP 與血條即時下降。
