# RO v26 修復批：持續攻擊＋全面審計

## 根因

roBrowser 點怪固定送 action=7（持續攻擊），server 只打
一下不排程，使用者要一直點。原版 RO 點一次持續打到
目標死。

## 修復

- on_attack action=7 設定 auto_target/token；命中、未命中、
  走近後以 ASPD 間隔（(200-ASPD)*20ms，下限 140ms）
  call_out 下一擊。
- 取消條件：手動點地移動、目標死亡/換圖、玩家死亡、
  action!=7 單擊。walk-to 走 on_move 不誤取消。
- 全面審計文件 docs/RO全面審計-20270102.md：分母 225 支
  定義/101 handler/193 未實作長度表，缺口批次排序。

## 驗證

driver 測試 7084/7084、45 檔。實機待測：點波利一次
持續攻擊出傷害到死亡；點地移動停止攻擊。
